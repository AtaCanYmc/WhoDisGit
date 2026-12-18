import type { GithubRepo, RepoSortOption } from '../types/github';

export interface RepoMetrics {
  totalStars: number;
  totalForks: number;
  sources: number;
  forked: number;
  topLanguage: { language: string; count: number } | null;
}

export function computeRepoMetrics(repos: readonly GithubRepo[]): RepoMetrics {
  const languages = new Map<string, number>();
  let totalStars = 0;
  let totalForks = 0;
  let forked = 0;
  for (const repo of repos) {
    totalStars += repo.stargazers_count;
    totalForks += repo.forks_count ?? 0;
    if (repo.fork) forked++;
    if (repo.language) languages.set(repo.language, (languages.get(repo.language) ?? 0) + 1);
  }
  let topLanguage: RepoMetrics['topLanguage'] = null;
  for (const [language, count] of languages) {
    if (!topLanguage || count > topLanguage.count) topLanguage = { language, count };
  }
  return { totalStars, totalForks, sources: repos.length - forked, forked, topLanguage };
}

function repoYear(repo: GithubRepo): string | null {
  const year = new Date(repo.created_at || repo.updated_at || '').getFullYear();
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
  forks: (a, b) => (b.forks_count ?? 0) - (a.forks_count ?? 0),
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
