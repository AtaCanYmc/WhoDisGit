import { describe, expect, it } from 'vitest';
import { makeUser, makeUsers } from '../test/fakeGithub';
import { createDataset } from './dataset';
import {
  createSnapshot, diffSnapshot, isValidLogin, MAX_IMPORT_BYTES, migrateLegacySnapshot, parseSnapshot, parseSnapshotFile, serializeSnapshots, toSimpleUser,
  type NetworkSnapshot,
} from './snapshots';

const now = '2026-01-01T00:00:00.000Z';
const dataset = (items = makeUsers(1, 2), reachedEnd = true) => createDataset({ items, reachedEnd, expectedCount: items.length, collectedAt: now });
const snapshot = (overrides: Partial<NetworkSnapshot> = {}): NetworkSnapshot => ({
  version: 2, userId: 9, login: 'octo', capturedAt: now, completeness: 'complete', verifiedCounts: true, followers: [{ id: 1, login: 'user1' }], following: [], ...overrides,
});

describe('createSnapshot', () => {
  it('refuses partial data on either side', () => {
    expect(createSnapshot(makeUser(9), dataset([], false), dataset())).toBeNull();
    expect(createSnapshot(makeUser(9), dataset(), dataset([], false))).toBeNull();
  });
  it('stores identities only', () => {
    expect(createSnapshot(makeUser(9, 'octo'), dataset(makeUsers(1, 1)), dataset([]))).toEqual(snapshot());
  });
});

describe('diffSnapshot', () => {
  it('reports gains and losses', () => {
    const diff = diffSnapshot(snapshot(), dataset([makeUser(2)]));
    expect(diff?.lostFollowers).toEqual([makeUser(1)]);
    expect(diff?.newFollowers).toEqual([makeUser(2)]);
    expect(diff?.baselineVerified).toBe(true);
  });
  it('does not report a rename as a loss', () => {
    expect(diffSnapshot(snapshot(), dataset([makeUser(1, 'renamed')]))).toMatchObject({ lostFollowers: [], newFollowers: [] });
  });
  it('refuses to diff against a partial list', () => {
    expect(diffSnapshot(snapshot(), dataset([], false))).toBeNull();
  });
  it('flags old v2 baselines even when previously marked complete', () => {
    expect(diffSnapshot(snapshot({ verifiedCounts: undefined }), dataset())?.baselineVerified).toBe(false);
  });
  it('blocks snapshots and changes with a counter mismatch', () => {
    const mismatch = createDataset({ items: [makeUser(1)], reachedEnd: true, expectedCount: 2, collectedAt: now });
    expect(createSnapshot(makeUser(9), mismatch, dataset())).toBeNull();
    expect(diffSnapshot(snapshot(), mismatch)).toBeNull();
  });
  it('flags baselines of unknown completeness', () => {
    expect(diffSnapshot(snapshot({ completeness: 'unknown' }), dataset())?.baselineVerified).toBe(false);
  });
});

describe('legacy migration', () => {
  const legacy = { timestamp: now, username: 'octo', followers: [makeUser(1)], following: [{ login: 'no-id' }] };
  it('converts a 1.x baseline and marks its completeness unknown', () => {
    expect(migrateLegacySnapshot(legacy)).toEqual(snapshot({ userId: null, completeness: 'unknown', verifiedCounts: undefined, following: [{ id: 0, login: 'no-id' }] }));
  });
  it.each([null, 'text', [], {}, { ...legacy, followers: 'x' }, { ...legacy, timestamp: 'yesterday' }])('rejects %j', (value) => {
    expect(migrateLegacySnapshot(value)).toBeNull();
  });
});

describe('parseSnapshot', () => {
  it('drops unknown fields, so credentials cannot ride along', () => {
    const parsed = parseSnapshot({ ...snapshot(), token: 'ghp_secret', followers: [{ id: 1, login: 'user1', pat: 'ghp_secret' }] });
    expect(parsed).toEqual(snapshot());
  });
  it.each([
    { version: 1 }, { userId: -1 }, { userId: '9' }, { completeness: 'yes' }, { login: '<script>' }, { capturedAt: 5 },
    { followers: [null] }, { followers: [{ id: 1, login: '../evil' }] }, { following: undefined },
  ])('rejects %j', (overrides) => {
    expect(parseSnapshot({ ...snapshot(), ...overrides })).toBeNull();
  });
});

describe('snapshot files', () => {
  it('round-trips', () => {
    expect(parseSnapshotFile(serializeSnapshots([snapshot()]))).toEqual({ ok: true, snapshots: [snapshot()] });
  });
  it.each([
    'not json', 'null', '[]', '{}',
    JSON.stringify({ format: 'whodisgit-snapshots', version: 99, snapshots: [snapshot()] }),
    serializeSnapshots([]),
    serializeSnapshots([snapshot(), snapshot({ login: '' })]),
    serializeSnapshots([snapshot({ userId: null })]),
  ])('rejects %s', (text) => {
    expect(parseSnapshotFile(text)).toEqual({ ok: false, reason: 'invalid' });
  });
  it('rejects oversized input before parsing it', () => {
    expect(parseSnapshotFile(' '.repeat(MAX_IMPORT_BYTES + 1))).toEqual({ ok: false, reason: 'too_large' });
  });
});

it('validates logins', () => {
  expect(['octocat', 'a-b', 'trailing-', 'emu_corp'].every(isValidLogin)).toBe(true);
  expect(['', '-a', 'a b', 'a/b', 'a"', 5, null].some(isValidLogin)).toBe(false);
});

it('derives an avatar for users without an ID', () => {
  expect(toSimpleUser({ id: 0, login: 'octo' }).avatar_url).toBe('https://avatars.githubusercontent.com/octo');
});
