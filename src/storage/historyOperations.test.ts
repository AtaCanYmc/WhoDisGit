// @vitest-environment jsdom
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createDataset } from '../domain/dataset';
import { createSnapshot } from '../domain/snapshots';
import type { Analysis } from '../services/github/analyzeProfile';
import { makeRepo, makeUsers } from '../test/fakeGithub';
import { captureHistory, deleteObservations, readHistory, readSubjectHistory } from './historyOperations';
import { saveBaseline } from './snapshotStore';

const id = 9;
const login = 'octo';
const at = (day: string): Analysis => {
  const collectedAt = `2026-12-${day}T12:00:00.000Z`;
  const list = <T>(items: T[]) => createDataset({ items, reachedEnd: true, expectedCount: items.length, collectedAt });
  return {
    profile: { id, login, followers: 3, following: 2, public_repos: 1 } as Analysis['profile'],
    profileCollectedAt: collectedAt,
    followers: list(makeUsers(1, 3)),
    following: list(makeUsers(3, 2)),
    repos: list([makeRepo(1)]),
    rateLimitResetAt: null,
  };
};
const baselineOf = ({ profile, followers, following }: Analysis) => createSnapshot(profile, followers, following)!;

beforeEach(() => vi.stubGlobal('indexedDB', new IDBFactory()));
afterEach(() => vi.unstubAllGlobals());

it('copies the older baseline of this account once, and no other account', async () => {
  saveBaseline(baselineOf(at('01')));
  saveBaseline({ ...baselineOf(at('01')), userId: 77, login: 'someone-else' });
  await captureHistory(at('05'));
  const { observations, baselineId } = await readSubjectHistory(id);
  expect(observations.map(({ origin }) => origin).sort()).toEqual(['live', 'v2']);
  expect(baselineId).toBe('v2:2026-12-01T12:00:00.000Z');
  expect((await readHistory()).observations).toHaveLength(2);
});

it('does not bring back what was deleted', async () => {
  saveBaseline(baselineOf(at('01')));
  await captureHistory(at('05'));
  await deleteObservations(id, ['v2:2026-12-01T12:00:00.000Z']);
  await captureHistory(at('06'));
  const { observations, baselineId } = await readSubjectHistory(id);
  expect(observations.map(({ capturedAt }) => capturedAt.slice(8, 10))).toEqual(['05', '06']);
  expect(baselineId).toBeNull();
});

it('saves one observation when the baseline comes from the same analysis', async () => {
  saveBaseline(baselineOf(at('05')));
  await captureHistory(at('05'));
  await captureHistory(at('05'));
  const { observations, baselineId } = await readSubjectHistory(id);
  expect(observations.map(({ origin }) => origin)).toEqual(['live']);
  expect(baselineId).toBe(observations[0].captureId);
});

it('keeps a baseline without an owner apart from the account with the same name', async () => {
  localStorage.setItem(`whodisgit_snapshot_${login}`, JSON.stringify({ timestamp: '2026-11-01T12:00:00.000Z', username: login, followers: [{ login: 'ann' }], following: [] }));
  await captureHistory(at('05'));
  expect((await readSubjectHistory(id)).observations).toHaveLength(1);
  expect((await readSubjectHistory(`legacy:${login}`)).observations).toHaveLength(1);
});
