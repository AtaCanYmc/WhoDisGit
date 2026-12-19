import { describe, expect, it } from 'vitest';
import { makeRepo } from '../test/fakeGithub';
import { fullYears, profileChecklist, reachedMilestones } from './profileEvidence';
import { rankRepositories } from './repositoryRanking';

describe('profileChecklist', () => {
  it('tells an empty field from one that GitHub did not send', () => {
    expect(profileChecklist({ name: 'Octo', bio: null, location: '  ', blog: '' }).map(({ field, state }) => `${field} ${state}`)).toEqual(['name public', 'bio empty', 'location empty', 'company unknown', 'blog empty']);
  });
});

describe('reachedMilestones', () => {
  const none = { followers: null, repositories: null, stars: null, languages: null, years: null };
  it('starts exactly at the threshold and shows only the highest', () => {
    expect(reachedMilestones({ ...none, followers: 9, stars: 100 })).toEqual([{ kind: 'stars', threshold: 100 }]);
    expect(reachedMilestones({ ...none, followers: 10, stars: 99, years: 4 })).toEqual([{ kind: 'followers', threshold: 10 }, { kind: 'stars', threshold: 10 }, { kind: 'years', threshold: 1 }]);
  });
  it('claims nothing for unknown values', () => expect(reachedMilestones(none)).toEqual([]));
});

describe('fullYears', () => {
  it('counts a year on its anniversary', () => {
    expect(fullYears('2015-02-11T00:00:00Z', '2025-02-10T23:59:59Z')).toBe(9);
    expect(fullYears('2015-02-11T00:00:00Z', '2025-02-11T00:00:00Z')).toBe(10);
    expect(fullYears(undefined, '2025-02-11T00:00:00Z')).toBeNull();
    expect(fullYears('2025-03-01T00:00:00Z', '2025-02-11T00:00:00Z')).toBe(0);
  });
});

describe('rankRepositories', () => {
  const all = { forks: true, archived: true };
  const names = (...args: Parameters<typeof rankRepositories>) => rankRepositories(...args).items.map(({ repo, rank }) => `${rank} ${repo.name}`);
  const stars = (...values: number[]) => values.map((stargazers_count, index) => makeRepo(index + 1, { stargazers_count }));

  it('gives equal values the same rank, and counts ties that do not fit', () => {
    expect(names(stars(3, 9, 9, 1), 'stars', all)).toEqual(['1 repo2', '1 repo3', '3 repo1', '4 repo4']);
    expect(rankRepositories(stars(5, 2, 2, 2, 1), 'stars', all, 2)).toMatchObject({ items: [{ rank: 1 }, { rank: 2 }], moreTied: 2 });
  });

  it('leaves out forks and archived repositories only when asked, and never unknown ones', () => {
    const repos = [makeRepo(1, { fork: true }), makeRepo(2, { archived: true }), makeRepo(3, { fork: undefined, archived: undefined })];
    expect(names(repos, 'stars', all)).toHaveLength(3);
    expect(names(repos, 'stars', { forks: false, archived: true })).toEqual(['1 repo2', '1 repo3']);
    expect(names(repos, 'stars', { forks: false, archived: false })).toEqual(['1 repo3']);
  });

  it('ranks by the last push, not the last update', () => {
    expect(names([makeRepo(1, { pushed_at: '2025-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' }), makeRepo(2, { pushed_at: '2025-06-01T00:00:00Z' })], 'push', all)).toEqual(['1 repo2', '2 repo1']);
  });

  it('counts unknown values and leaves out zeros', () => {
    expect(rankRepositories([makeRepo(1, { forks_count: undefined }), makeRepo(2, { forks_count: 0 }), makeRepo(3, { forks_count: 2 })], 'forks', all)).toMatchObject({ items: [{ rank: 1 }], unknown: 1, moreTied: 0 });
    expect(rankRepositories([], 'push', all)).toEqual({ items: [], moreTied: 0, unknown: 0 });
  });
});
