import { describe, expect, it } from 'vitest';
import { makeRepo, makeUser, makeUsers } from '../test/fakeGithub';
import type { GithubSimpleUser } from '../types/github';
import { availableYears, computeRepoMetrics, filterAndSortRepos, type RepoFilter } from './analytics';
import { createDataset, type Dataset } from './dataset';
import { computeRelationships, difference, filterAndSortUsers } from './relationships';

const now = '2026-01-01T00:00:00.000Z';
const complete = <T>(items: T[]): Dataset<T> => createDataset({ items, reachedEnd: true, expectedCount: items.length, collectedAt: now });
const partial = <T>(items: T[]): Dataset<T> => createDataset({ items, reachedEnd: false, expectedCount: null, collectedAt: now });
const logins = (users: GithubSimpleUser[] | null): string[] | null => users && users.map((user) => user.login);

describe('createDataset', () => {
  it('is complete without warnings when counts agree', () => {
    expect(complete([1, 2])).toMatchObject({ status: 'complete', fetchedCount: 2, warnings: [] });
  });
  it('is partial when pagination stopped early', () => {
    expect(partial([1]).status).toBe('partial');
  });
  it('reports a small shortfall as unconfirmed', () => {
    const dataset = createDataset({ items: makeUsers(1, 96), reachedEnd: true, expectedCount: 100, collectedAt: now });
    expect(dataset).toMatchObject({ status: 'partial', confidence: 'unconfirmed', reachedEnd: true });
    expect(dataset.warnings).toEqual([{ kind: 'count_mismatch', expected: 100, fetched: 96 }]);
  });
  it('treats a large shortfall as partial even if the last page was reached', () => {
    expect(createDataset({ items: makeUsers(1, 90), reachedEnd: true, expectedCount: 100, collectedAt: now }).status).toBe('partial');
  });
  it('does not confirm excess items because accounts change during a run', () => {
    expect(createDataset({ items: [1, 2], reachedEnd: true, expectedCount: 1, collectedAt: now }).status).toBe('partial');
  });
});

describe('identity matching', () => {
  it('recognises a renamed user by ID', () => {
    expect(difference([makeUser(7, 'old-name')], [makeUser(7, 'new-name')])).toEqual([]);
  });
  it('does not match a login that now belongs to someone else', () => {
    expect(difference([makeUser(7, 'taken')], [makeUser(8, 'taken')])).toHaveLength(1);
  });
  it('falls back to a case-insensitive login when either side has no ID', () => {
    expect(difference([makeUser(0, 'Octo')], [makeUser(8, 'octo')])).toEqual([]);
    expect(difference([makeUser(8, 'OCTO')], [makeUser(0, 'octo')])).toEqual([]);
    expect(difference([makeUser(0, 'other')], [makeUser(8, 'octo')])).toHaveLength(1);
  });
});

describe('computeRelationships', () => {
  const [a, b, c] = makeUsers(1, 3);
  it('partitions complete lists', () => {
    const result = computeRelationships(complete([a, b]), complete([b, c]));
    expect(logins(result.notFollowingBack)).toEqual(['user3']);
    expect(logins(result.fans)).toEqual(['user1']);
    expect(logins(result.mutuals)).toEqual(['user2']);
    expect(result.mutualsComplete).toBe(true);
  });
  it('withholds absences when a completed page sequence disagrees with the counter', () => {
    const mismatched = createDataset({ items: [a], reachedEnd: true, expectedCount: 2, collectedAt: now });
    const result = computeRelationships(mismatched, complete([a, b]));
    expect(result.notFollowingBack).toBeNull();
    expect(result.mutuals).toEqual([a]);
    expect(result.mutualsComplete).toBe(false);
  });
  it('handles an empty profile', () => {
    expect(computeRelationships(complete([]), complete([]))).toEqual({ notFollowingBack: [], fans: [], mutuals: [], mutualsComplete: true });
  });
  it('never accuses anyone of not following back from a partial follower list', () => {
    const result = computeRelationships(partial([a]), complete([b, c]));
    expect(result.notFollowingBack).toBeNull();
    expect(logins(result.fans)).toEqual(['user1']);
    expect(result.mutualsComplete).toBe(false);
  });
  it('withholds fans when the following list is partial', () => {
    const result = computeRelationships(complete([a, b]), partial([b]));
    expect(result.fans).toBeNull();
    expect(result.notFollowingBack).toEqual([]);
  });
  it('processes 50,000 by 50,000 users without quadratic blow-up', () => {
    const result = computeRelationships(complete(makeUsers(1, 50_000)), complete(makeUsers(25_001, 50_000)));
    expect(result.mutuals).toHaveLength(25_000);
    expect(result.notFollowingBack).toHaveLength(25_000);
  }, 5_000);
});

describe('filterAndSortUsers', () => {
  const users = [makeUser(1, 'beta'), makeUser(2, 'Alpha'), makeUser(3, 'gamma')];
  it('searches case-insensitively and sorts both ways without mutating', () => {
    expect(logins(filterAndSortUsers(users, '', 'asc'))).toEqual(['Alpha', 'beta', 'gamma']);
    expect(logins(filterAndSortUsers(users, '', 'desc'))).toEqual(['gamma', 'beta', 'Alpha']);
    expect(logins(filterAndSortUsers(users, ' ALP ', 'asc'))).toEqual(['Alpha']);
    expect(users[0].login).toBe('beta');
  });
});

describe('repository analytics', () => {
  const repos = [
    makeRepo(1, { name: 'zeta', stargazers_count: 5, forks_count: 1, language: 'Go', created_at: '2021-06-01T00:00:00Z', updated_at: '2022-06-01T00:00:00Z' }),
    makeRepo(2, { name: 'alpha', stargazers_count: 10, forks_count: undefined, language: 'Rust', fork: true, description: 'A tool' }),
    makeRepo(3, { name: 'mid', stargazers_count: 0, forks_count: 9, language: 'Rust', created_at: undefined, updated_at: '2025-06-01T00:00:00Z' }),
    makeRepo(4, { name: 'bare', stargazers_count: 2, language: null, created_at: undefined, updated_at: undefined }),
  ];
  const filter: RepoFilter = { search: '', minStars: 0, createdYear: 'all', sortBy: 'stars' };
  const names = (overrides: Partial<RepoFilter>): string[] => filterAndSortRepos(repos, { ...filter, ...overrides }).map((repo) => repo.name);

  it('aggregates totals', () => {
    expect(computeRepoMetrics(repos)).toEqual({ totalStars: 17, totalForks: null, sources: 3, forked: 1, topLanguage: { language: 'Rust', count: 2 } });
    expect(computeRepoMetrics([]).topLanguage).toBeNull();
    expect(computeRepoMetrics([makeRepo(5, { fork: undefined })])).toMatchObject({ sources: null, forked: null });
    expect(computeRepoMetrics([makeRepo(6, { forks_count: 0 })]).totalForks).toBe(0);
  });
  it('sorts by every criterion', () => {
    expect(names({ sortBy: 'stars' })).toEqual(['alpha', 'zeta', 'bare', 'mid']);
    expect(names({ sortBy: 'forks' })[0]).toBe('mid');
    expect(names({ sortBy: 'updated' })).toEqual(['mid', 'alpha', 'zeta', 'bare']);
    expect(names({ sortBy: 'name' })).toEqual(['alpha', 'bare', 'mid', 'zeta']);
  });
  it('filters by text, stars and year', () => {
    expect(names({ search: 'TOOL' })).toEqual(['alpha']);
    expect(names({ minStars: 5 })).toEqual(['alpha', 'zeta']);
    expect(names({ createdYear: '2021' })).toEqual(['zeta']);
    expect(availableYears(repos)).toEqual(['2021', '2020']);
  });
});
