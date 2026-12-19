import { IDBDatabase, IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { HistoryObservation } from '../domain/history';
import { clearHistory, deleteObservations, HISTORY_DB_NAME, pinBaseline, readHistory, readSubjectHistory, writeHistory } from './historyDatabase';

const date = '2026-12-19T12:00:00.000Z';
const record = (captureId: string): HistoryObservation => ({
  version: 1, subjectId: 9, login: 'octo', captureId, capturedAt: date, origin: 'live',
  profile: { followers: 0, following: 0, publicRepos: 0, collectedAt: date },
  followers: { items: [], expectedCount: 0, collectedAt: date, reachedEnd: true, confidence: 'verified', warnings: [] },
  following: { items: [], expectedCount: 0, collectedAt: date, reachedEnd: true, confidence: 'verified', warnings: [] },
  repos: null,
});

beforeEach(() => vi.stubGlobal('indexedDB', new IDBFactory()));
afterEach(() => vi.unstubAllGlobals());

describe('history database', () => {
  it('creates the versioned schema and safely reopens it', async () => {
    expect(await readHistory()).toEqual({ observations: [], baselines: [] });
    await writeHistory({ observations: [record('a')], baselines: [{ subjectId: 9, captureId: 'a' }] });
    const opened = await new Promise<IDBDatabase>((resolve) => {
      const request = indexedDB.open(HISTORY_DB_NAME);
      request.onsuccess = () => resolve(request.result);
    });
    expect(opened.version).toBe(1);
    expect(Array.from(opened.objectStoreNames)).toEqual(['baselines', 'observations']);
    opened.close();
    expect(await readHistory()).toEqual({ observations: [record('a')], baselines: [{ subjectId: 9, captureId: 'a' }] });
  });

  it('rolls back an interrupted schema upgrade and permits a later retry', async () => {
    const create = IDBDatabase.prototype.createObjectStore;
    const mock = vi.spyOn(IDBDatabase.prototype, 'createObjectStore').mockImplementation(function (this: IDBDatabase, name, options) {
      if (name === 'baselines') throw new DOMException('Disk full', 'QuotaExceededError');
      return create.call(this, name, options);
    });
    await expect(readHistory()).rejects.toMatchObject({ name: 'QuotaExceededError' });
    mock.mockRestore();
    await writeHistory({ observations: [record('a')], baselines: [{ subjectId: 9, captureId: 'a' }] });
    expect((await readHistory()).observations).toEqual([record('a')]);
  });

  it('deduplicates retry IDs even when two tabs capture concurrently', async () => {
    const input = { observations: [record('a')], baselines: [{ subjectId: 9, captureId: 'a' }] };
    await Promise.all([writeHistory(input), writeHistory(input)]);
    expect(await readHistory()).toEqual(input);
  });

  it('rolls back a whole batch on a conflicting ID or a dangling baseline', async () => {
    await writeHistory({ observations: [record('a')], baselines: [] });
    await expect(writeHistory({ observations: [record('b'), { ...record('a'), login: 'other' }], baselines: [] })).rejects.toMatchObject({ name: 'ConstraintError' });
    await expect(writeHistory({ observations: [record('c')], baselines: [{ subjectId: 9, captureId: 'missing' }] })).rejects.toMatchObject({ name: 'ConstraintError' });
    expect(await readHistory()).toEqual({ observations: [record('a')], baselines: [] });
  });

  it('does not silently replace an existing baseline and clears both stores', async () => {
    const input = { observations: [record('a')], baselines: [{ subjectId: 9, captureId: 'a' }] };
    await writeHistory(input);
    await expect(writeHistory({ observations: [record('b')], baselines: [{ subjectId: 9, captureId: 'b' }] })).rejects.toMatchObject({ name: 'ConstraintError' });
    expect(await readHistory()).toEqual(input);
    await clearHistory();
    expect(await readHistory()).toEqual({ observations: [], baselines: [] });
  });

  it('rolls back a batch when a later write fails from quota exhaustion', async () => {
    const add = IDBObjectStore.prototype.add;
    let attempts = 0;
    vi.spyOn(IDBObjectStore.prototype, 'add').mockImplementation(function (this: IDBObjectStore, value, key) {
      if (++attempts === 2) throw new DOMException('Disk full', 'QuotaExceededError');
      return add.call(this, value, key);
    });
    await expect(writeHistory({ observations: [record('a'), record('b')], baselines: [] })).rejects.toMatchObject({ name: 'QuotaExceededError' });
    expect(await readHistory()).toEqual({ observations: [], baselines: [] });
  });

  it('enforces retention capacity without evicting pinned data or partially importing', async () => {
    const observations = Array.from({ length: 30 }, (_, index) => record(`capture-${String(index).padStart(2, '0')}`));
    const input = { observations, baselines: [{ subjectId: 9, captureId: 'capture-00' }] };
    await writeHistory(input);
    await expect(writeHistory({ observations: [record('new')], baselines: [] })).rejects.toMatchObject({ name: 'QuotaExceededError' });
    expect(await readHistory()).toEqual(input);
  });

  it('keeps concurrent deletion and capture transactional across connections', async () => {
    const input = { observations: [record('a')], baselines: [{ subjectId: 9, captureId: 'a' }] };
    await Promise.all([writeHistory(input), clearHistory()]);
    const data = await readHistory();
    expect(data.baselines.every((baseline) => data.observations.some(({ captureId, subjectId }) => captureId === baseline.captureId && subjectId === baseline.subjectId))).toBe(true);
    expect(data.observations.length).toBe(data.baselines.length);
  });

  it('reads, pins and deletes only what belongs to one account', async () => {
    const other = { ...record('a'), subjectId: 10, login: 'other' };
    await writeHistory({ observations: [record('a'), record('b'), other], baselines: [{ subjectId: 9, captureId: 'a' }, { subjectId: 10, captureId: 'a' }] });
    await pinBaseline({ subjectId: 9, captureId: 'b' });
    expect(await readSubjectHistory(9)).toEqual({ observations: [record('a'), record('b')], baselineId: 'b' });

    await deleteObservations(9, ['a', 'not-there']);
    expect(await readSubjectHistory(9)).toEqual({ observations: [record('b')], baselineId: 'b' });
    await deleteObservations(9);
    expect(await readHistory()).toEqual({ observations: [other], baselines: [{ subjectId: 10, captureId: 'a' }] });
  });

  it('removes the pin together with its observation and does not choose another one', async () => {
    await writeHistory({ observations: [record('a'), record('b')], baselines: [{ subjectId: 9, captureId: 'a' }] });
    await deleteObservations(9, ['a']);
    expect(await readSubjectHistory(9)).toEqual({ observations: [record('b')], baselineId: null });
  });

  it('does not pin an observation that another tab has deleted', async () => {
    await writeHistory({ observations: [record('a'), record('b')], baselines: [{ subjectId: 9, captureId: 'a' }] });
    await deleteObservations(9, ['b']);
    await expect(pinBaseline({ subjectId: 9, captureId: 'b' })).rejects.toMatchObject({ name: 'ConstraintError' });
    expect((await readSubjectHistory(9)).baselineId).toBe('a');
  });

  it('keeps everything when a deletion fails halfway', async () => {
    const input = { observations: [record('a'), record('b')], baselines: [{ subjectId: 9, captureId: 'a' }] };
    await writeHistory(input);
    const remove = IDBObjectStore.prototype.delete;
    let attempts = 0;
    const mock = vi.spyOn(IDBObjectStore.prototype, 'delete').mockImplementation(function (this: IDBObjectStore, key) {
      if (++attempts === 2) throw new DOMException('Failed', 'UnknownError');
      return remove.call(this, key);
    });
    await expect(deleteObservations(9)).rejects.toMatchObject({ name: 'UnknownError' });
    mock.mockRestore();
    expect(await readHistory()).toEqual(input);
  });

  it('makes room for a new observation after older ones are deleted', async () => {
    const observations = Array.from({ length: 30 }, (_, index) => record(`capture-${String(index).padStart(2, '0')}`));
    await writeHistory({ observations, baselines: [] });
    await deleteObservations(9, ['capture-00']);
    await writeHistory({ observations: [record('new')], baselines: [] });
    expect((await readSubjectHistory(9)).observations).toHaveLength(30);
  });

  it('reports unavailable storage without writing a partial result', async () => {
    vi.stubGlobal('indexedDB', undefined);
    await expect(writeHistory({ observations: [record('a')], baselines: [] })).rejects.toBeDefined();
  });
});
