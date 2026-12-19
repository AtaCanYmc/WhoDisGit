import type { GithubRepo } from '../types/github';

export const RANKINGS = ['stars', 'forks', 'push'] as const;
export type Ranking = (typeof RANKINGS)[number];

export interface RankedRepository {
  repo: GithubRepo;
  /** Equal values share a rank, and the next rank is skipped. */
  rank: number;
}

export interface RepositoryRanking {
  items: RankedRepository[];
  /** Repositories with the value of the last one that are not in `items`. */
  moreTied: number;
  /** Repositories in scope without a known value. */
  unknown: number;
}

function valueOf(repo: GithubRepo, by: Ranking): number | null {
  if (by === 'stars') return repo.stargazers_count;
  if (by === 'forks') return repo.forks_count ?? null;
  const time = Date.parse(repo.pushed_at ?? '');
  return Number.isNaN(time) ? null : time;
}

/** The first repositories by one value. Those without any star or fork are left out. */
export function rankRepositories(repos: readonly GithubRepo[], by: Ranking, scope: { forks: boolean; archived: boolean }, limit = 5): RepositoryRanking {
  const inScope = repos.filter((repo) => (scope.forks || repo.fork !== true) && (scope.archived || repo.archived !== true));
  const known = inScope
    .map((repo) => ({ repo, value: valueOf(repo, by) }))
    .filter((entry): entry is { repo: GithubRepo; value: number } => entry.value !== null && entry.value > 0)
    .sort((a, b) => b.value - a.value || a.repo.name.localeCompare(b.repo.name));
  const first = known.slice(0, limit);
  return {
    items: first.map(({ repo, value }) => ({ repo, rank: known.findIndex((other) => other.value === value) + 1 })),
    moreTied: known.slice(limit).filter(({ value }) => value === first.at(-1)?.value).length,
    unknown: inScope.filter((repo) => valueOf(repo, by) === null).length,
  };
}
