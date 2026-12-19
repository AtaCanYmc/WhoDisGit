// @vitest-environment jsdom
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { HistoryData, HistoryObservation } from '../domain/history';
import type { NetworkSnapshot } from '../domain/snapshots';
import { MAX_HISTORY_BYTES } from '../domain/history';
import { readHistory, writeHistory } from './historyDatabase';
import { migrateBaselines, parseHistoryFile, serializeHistory } from './historyFile';
import { saveBaseline } from './snapshotStore';

const date = '2026-12-19T12:00:00.000Z';
const collection = { expectedCount: 1, collectedAt: date, reachedEnd: true, confidence: 'verified' as const, warnings: [] };
const record: HistoryObservation = {
  version: 1, subjectId: 9, login: 'octo', captureId: 'capture-a', capturedAt: date, origin: 'live',
  profile: { followers: 1, following: 1, publicRepos: 1, collectedAt: date },
  followers: { items: [{ id: 1, login: 'ann' }], ...collection },
  following: { items: [{ id: 2, login: 'bob' }], ...collection },
  repos: { items: [{ id: 3, name: 'repo', stars: 1, forks: null, language: 'Go', fork: false, archived: null, createdAt: date }], ...collection },
};
const data: HistoryData = { observations: [record], baselines: [{ subjectId: 9, captureId: 'capture-a' }] };
const snapshot: NetworkSnapshot = {
  version: 2, userId: 9, login: 'octo', capturedAt: date, completeness: 'complete', followers: [{ id: 1, login: 'ann' }], following: [],
};
const file = (overrides: object) => JSON.stringify({ ...JSON.parse(serializeHistory(data)), ...overrides });

beforeEach(() => vi.stubGlobal('indexedDB', new IDBFactory()));
afterEach(() => vi.unstubAllGlobals());

describe('history file', () => {
  it('round-trips, preserves unknown values and removes unrecognized fields', () => {
    const input = file({ observations: [{ ...record, token: 'secret', followers: { ...record.followers, items: [{ id: 1, login: 'ann', token: 'secret' }] } }] });
    expect(parseHistoryFile(input)).toEqual({ ok: true, data });
    expect(parseHistoryFile(serializeHistory(data))).toEqual({ ok: true, data });
  });

  it.each([
    '', 'null', '{}', file({ version: 2 }), file({ observations: null }), file({ observations: [record, record] }),
    file({ baselines: [{ subjectId: 9, captureId: 'missing' }] }),
    file({ baselines: [data.baselines[0], data.baselines[0]] }),
    ...[
      { subjectId: 'wrong' }, { version: 3 }, { login: '<script>' }, { origin: 'other' }, { origin: 'legacy' },
      { captureId: '/' }, { capturedAt: 'tomorrow' }, { capturedAt: '2025-01-01T00:00:00.000Z' },
      { profile: null }, { profile: { followers: 4, following: 1, publicRepos: 1, collectedAt: date } },
      { followers: { ...record.followers, items: [{ id: -1, login: 'ann' }] } },
      { followers: { ...record.followers, items: [{ id: 1, login: 'ann' }, { id: 1, login: 'other' }] } },
      { followers: { ...record.followers, expectedCount: 2 } }, { followers: { ...record.followers, confidence: 'bogus' } },
      { followers: { ...record.followers, reachedEnd: false } }, { followers: { ...record.followers, warnings: [{ kind: 'unknown' }] } },
      { repos: { ...record.repos!, items: [{ ...record.repos!.items[0], name: '../secret' }] } },
      { repos: { ...record.repos!, items: [{ ...record.repos!.items[0], archived: 'false' }] } },
    ].map((overrides) => file({ observations: [{ ...record, ...overrides }] })),
  ])('rejects malformed or inconsistent input', (input) => {
    expect(parseHistoryFile(input)).toEqual({ ok: false, reason: 'invalid' });
  });

  it('enforces the actual UTF-8 byte limit', () => {
    expect(parseHistoryFile('x'.repeat(MAX_HISTORY_BYTES + 1))).toEqual({ ok: false, reason: 'too_large' });
    expect(parseHistoryFile('界'.repeat(MAX_HISTORY_BYTES / 2))).toEqual({ ok: false, reason: 'too_large' });
  });

  it('keeps partial provenance and can merge an imported file idempotently', async () => {
    const partial = {
      ...record, followers: { ...record.followers, confidence: 'partial' as const, reachedEnd: false, warnings: [
        { kind: 'count_mismatch' as const, expected: 1, fetched: 0 },
        { kind: 'budget_exceeded' as const, requiredRequests: 1, availableRequests: null },
        { kind: 'request_failed' as const, reason: 'rate_limited' },
      ] },
    };
    const input = { ...data, observations: [partial] };
    const parsed = parseHistoryFile(serializeHistory(input));
    expect(parsed).toEqual({ ok: true, data: input });
    if (!parsed.ok) throw new Error('Invalid fixture.');
    await writeHistory(parsed.data);
    await writeHistory(parsed.data);
    expect(await readHistory()).toEqual(input);
  });
});

describe('baseline migration', () => {
  it('copies v2 and unversioned snapshots without deleting originals or inventing data', async () => {
    saveBaseline(snapshot);
    const old = JSON.stringify({ timestamp: date, username: 'other', followers: [{ login: 'unknown-id' }], following: [] });
    localStorage.setItem('whodisgit_snapshot_other', old);
    await migrateBaselines();
    await migrateBaselines();
    const history = await readHistory();
    expect(history.observations).toHaveLength(2);
    expect(history.observations).toEqual(expect.arrayContaining([
      expect.objectContaining({ subjectId: 9, profile: null, repos: null, followers: expect.objectContaining({ confidence: 'unconfirmed', expectedCount: null }) }),
      expect.objectContaining({ subjectId: 'legacy:other', origin: 'legacy', followers: expect.objectContaining({ items: [{ id: 0, login: 'unknown-id' }] }) }),
    ]));
    expect(history.baselines).toHaveLength(2);
    expect(localStorage.getItem('whodisgit_snapshot_other')).toBe(old);
    expect(localStorage.getItem('whodisgit_snapshot_v2_9')).not.toBeNull();
    expect(parseHistoryFile(serializeHistory(history))).toMatchObject({ ok: true });
  });

  it('preserves verified evidence and an existing pinned baseline after the old baseline changes', async () => {
    saveBaseline({ ...snapshot, verifiedCounts: true });
    await migrateBaselines();
    const before = await readHistory();
    expect(before.observations[0].followers).toMatchObject({ expectedCount: 1, confidence: 'verified', reachedEnd: true });
    saveBaseline({ ...snapshot, capturedAt: '2026-12-20T00:00:00.000Z' });
    await migrateBaselines();
    const after = await readHistory();
    expect(after.observations).toHaveLength(2);
    expect(after.baselines).toEqual(before.baselines);
  });

  it('ignores corrupt keys and does not create observations when there is no valid baseline', async () => {
    localStorage.setItem('whodisgit_snapshot_bad', '{}');
    localStorage.setItem('whodisgit_snapshot_v2_8', JSON.stringify(snapshot));
    await migrateBaselines();
    expect(await readHistory()).toEqual({ observations: [], baselines: [] });
  });
});
