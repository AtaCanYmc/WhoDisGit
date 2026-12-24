import type { GithubRepo, RepoSortOption } from '../types/github';

export interface RepoMetrics {
  totalStars: number;
  totalForks: number | null;
  sources: number | null;
  forked: number | null;
  topLanguage: { language: string; count: number } | null;
}

/** Repositories per primary language. Those without one are left out. */
export function countLanguages(repos: readonly GithubRepo[]): Map<string, number> {
  const languages = new Map<string, number>();
  for (const { language } of repos) if (language) languages.set(language, (languages.get(language) ?? 0) + 1);
  return languages;
}

/** Every language of the given lists with its count in each, the most used ones first. */
export function compareLanguages(lists: readonly (readonly GithubRepo[])[]): { language: string; counts: number[] }[] {
  const maps = lists.map(countLanguages);
  const total = ({ counts }: { counts: number[] }): number => counts.reduce((sum, count) => sum + count, 0);
  return [...new Set(maps.flatMap((map) => [...map.keys()]))]
    .map((language) => ({ language, counts: maps.map((map) => map.get(language) ?? 0) }))
    .sort((a, b) => total(b) - total(a) || a.language.localeCompare(b.language));
}

export function computeRepoMetrics(repos: readonly GithubRepo[]): RepoMetrics {
  let totalStars = 0;
  let totalForks = 0;
  let forked = 0;
  for (const repo of repos) {
    totalStars += repo.stargazers_count;
    totalForks += repo.forks_count ?? 0;
    if (repo.fork) forked++;
  }
  let topLanguage: RepoMetrics['topLanguage'] = null;
  for (const [language, count] of countLanguages(repos)) {
    if (!topLanguage || count > topLanguage.count) topLanguage = { language, count };
  }
  const forksKnown = repos.every((repo) => repo.forks_count !== undefined);
  const originsKnown = repos.every((repo) => repo.fork !== undefined);
  return { totalStars, totalForks: forksKnown ? totalForks : null, sources: originsKnown ? repos.length - forked : null, forked: originsKnown ? forked : null, topLanguage };
}

function repoYear(repo: GithubRepo): string | null {
  const year = new Date(repo.created_at ?? '').getUTCFullYear();
  return Number.isNaN(year) ? null : String(year);
}

export function availableYears(repos: readonly GithubRepo[]): string[] {
  const years = new Set(repos.map(repoYear).filter((year) => year !== null));
  return [...years].sort((a, b) => b.localeCompare(a));
}

export interface RepoFilter {
  search: string;
  minStars: number;
  /** Four-digit year, or 'all'. */
  createdYear: string;
  sortBy: RepoSortOption;
}

const time = (value?: string): number => new Date(value || 0).getTime() || 0;

const comparators: Record<RepoSortOption, (a: GithubRepo, b: GithubRepo) => number> = {
  stars: (a, b) => b.stargazers_count - a.stargazers_count,
  forks: (a, b) => (b.forks_count ?? -1) - (a.forks_count ?? -1),
  updated: (a, b) => time(b.updated_at) - time(a.updated_at),
  name: (a, b) => a.name.localeCompare(b.name),
};

export function filterAndSortRepos(repos: readonly GithubRepo[], filter: RepoFilter): GithubRepo[] {
  const query = filter.search.trim().toLowerCase();
  return repos
    .filter(
      (repo) =>
        (repo.name.toLowerCase().includes(query) || (repo.description ?? '').toLowerCase().includes(query)) &&
        repo.stargazers_count >= filter.minStars &&
        (filter.createdYear === 'all' || repoYear(repo) === filter.createdYear),
    )
    .sort(comparators[filter.sortBy]);
}
