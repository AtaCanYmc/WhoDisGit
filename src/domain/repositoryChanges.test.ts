import { describe, expect, it } from 'vitest';
import type { HistoryDataset, RepositoryObservation } from './history';
import { compareRepositories } from './repositoryChanges';

const repo = (id: number, stars: number, forks: number | null = 0, name = `repo${id}`): RepositoryObservation => ({
  id, name, stars, forks, language: null, fork: false, archived: false, createdAt: null,
});
const list = (items: RepositoryObservation[], confidence: HistoryDataset<unknown>['confidence'] = 'verified'): HistoryDataset<RepositoryObservation> => ({
  items, confidence, expectedCount: items.length, collectedAt: '2026-12-01T12:00:00.000Z', reachedEnd: true, warnings: [],
});
const summary = (...args: Parameters<typeof compareRepositories>) =>
  compareRepositories(...args)!.items.map(({ before, after, stars, forks }) => [before?.name ?? null, after?.name ?? null, stars, forks]);

describe('compareRepositories', () => {
  it('lists net changes, the largest first, and leaves out what stayed the same', () => {
    const changes = compareRepositories(list([repo(1, 5, 2), repo(2, 9), repo(3, 1)]), list([repo(1, 6, 1), repo(2, 4), repo(3, 1)]))!;
    expect(changes.items.map(({ after, stars, forks }) => [after!.id, stars, forks])).toEqual([[2, -5, 0], [1, 1, -1]]);
    expect(changes).toMatchObject({ isComplete: true, stars: -4, forks: -1 });
  });

  it('follows a repository through a new name, and not a reused name', () => {
    expect(summary(list([repo(1, 5, 0, 'old')]), list([repo(1, 5, 0, 'new')]))).toEqual([['old', 'new', 0, 0]]);
    expect(summary(list([repo(1, 5, 0, 'name')]), list([repo(2, 1, 0, 'name')]))).toEqual([[null, 'name', null, null], ['name', null, null, null]]);
  });

  it('keeps new and gone repositories out of the totals', () => {
    const changes = compareRepositories(list([repo(1, 5), repo(2, 100)]), list([repo(1, 7), repo(3, 50)]))!;
    expect(changes.items).toHaveLength(3);
    expect(changes.stars).toBe(2);
  });

  it('claims only what an incomplete list can prove', () => {
    const before = [repo(1, 5), repo(2, 1)];
    const after = [repo(1, 8), repo(3, 1)];
    const partialAfter = compareRepositories(list(before), list(after, 'partial'))!;
    expect(partialAfter).toMatchObject({ isComplete: false, stars: null, forks: null });
    expect(summary(list(before), list(after, 'partial'))).toEqual([[null, 'repo3', null, null], ['repo1', 'repo1', 3, 0]]);
    expect(summary(list(before, 'unconfirmed'), list(after))).toEqual([['repo2', null, null, null], ['repo1', 'repo1', 3, 0]]);
  });

  it('keeps missing counts and missing lists unknown', () => {
    const changes = compareRepositories(list([repo(1, 5, null), repo(2, 1, 4)]), list([repo(1, 6, 3), repo(2, 1, 5)]))!;
    expect(changes.items.map(({ stars, forks }) => [stars, forks])).toEqual([[1, null], [0, 1]]);
    expect(changes).toMatchObject({ stars: 1, forks: null });
    expect(compareRepositories(null, list([]))).toBeNull();
    expect(compareRepositories(list([]), null)).toBeNull();
    expect(compareRepositories(list([]), list([]))).toEqual({ items: [], isComplete: true, stars: 0, forks: 0 });
  });
});
