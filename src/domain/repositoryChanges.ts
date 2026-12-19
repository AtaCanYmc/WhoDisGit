import type { HistoryDataset, RepositoryObservation } from './history';

/** Without `before` the repository is new in the list, without `after` it is gone from it. */
export interface RepositoryChange {
  before: RepositoryObservation | null;
  after: RepositoryObservation | null;
  /** Net difference. Null when a count is missing. */
  stars: number | null;
  forks: number | null;
}

export interface RepositoryChanges {
  items: RepositoryChange[];
  /** False when more changes may exist than the ones listed. */
  isComplete: boolean;
  /** Net differences over the repositories in both lists. Null when they cannot be known. */
  stars: number | null;
  forks: number | null;
}

const minus = (after: number | null | undefined, before: number | null | undefined): number | null =>
  after == null || before == null ? null : after - before;
const sum = (values: (number | null)[]): number | null => values.reduce<number | null>((total, value) => (total === null || value === null ? null : total + value), 0);
const byId = (repos: readonly RepositoryObservation[]) => new Map(repos.map((repo) => [repo.id, repo]));
const nameOf = ({ before, after }: RepositoryChange): string => (after ?? before)!.name;

/**
 * Matches repositories by ID, because names change and can be reused. What both lists contain is known even when a list
 * is not verified. That a repository is new or gone is known only when the list without it is verified.
 */
export function compareRepositories(before: HistoryDataset<RepositoryObservation> | null, after: HistoryDataset<RepositoryObservation> | null): RepositoryChanges | null {
  if (!before || !after) return null;
  const old = byId(before.items);
  const current = byId(after.items);
  const change = (from: RepositoryObservation | null, to: RepositoryObservation | null): RepositoryChange => ({
    before: from,
    after: to,
    stars: minus(to?.stars, from?.stars),
    forks: minus(to?.forks, from?.forks),
  });

  const both = [...current.values()].filter(({ id }) => old.has(id)).map((repo) => change(old.get(repo.id)!, repo));
  const added = before.confidence === 'verified' ? [...current.values()].filter(({ id }) => !old.has(id)).map((repo) => change(null, repo)) : [];
  const gone = after.confidence === 'verified' ? [...old.values()].filter(({ id }) => !current.has(id)).map((repo) => change(repo, null)) : [];
  const changed = both
    .filter((item) => item.stars || item.forks || item.before!.name !== item.after!.name)
    .sort((a, b) => Math.abs(b.stars ?? 0) - Math.abs(a.stars ?? 0) || Math.abs(b.forks ?? 0) - Math.abs(a.forks ?? 0) || nameOf(a).localeCompare(nameOf(b)));
  const isComplete = before.confidence === 'verified' && after.confidence === 'verified';
  return {
    items: [...added, ...gone, ...changed],
    isComplete,
    stars: isComplete ? sum(both.map(({ stars }) => stars)) : null,
    forks: isComplete ? sum(both.map(({ forks }) => forks)) : null,
  };
}
