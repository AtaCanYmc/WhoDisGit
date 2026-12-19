import { newestFirst, type HistoryDataset, type HistoryObservation } from './history';
import { difference, type Identity } from './relationships';
import { compareRepositories, type RepositoryChanges } from './repositoryChanges';

/** Null when one of the two lists cannot prove who is missing from it. */
export type ListChange = { added: Identity[]; removed: Identity[] } | null;

/** What differs between two observations. It happened at some time between them, and what was undone in between is not seen. */
export interface HistoryInterval {
  kind: 'baseline' | 'whole' | 'step' | 'chosen';
  from: HistoryObservation;
  to: HistoryObservation;
  followers: ListChange;
  following: ListChange;
  repos: RepositoryChanges | null;
}

const isVerified = (list: HistoryDataset<Identity>): boolean => list.confidence === 'verified';

export function compareLists(before: HistoryDataset<Identity>, after: HistoryDataset<Identity>): ListChange {
  if (!isVerified(before) || !isVerified(after)) return null;
  return { added: difference(after.items, before.items), removed: difference(before.items, after.items) };
}

export const between = (kind: HistoryInterval['kind'], from: HistoryObservation, to: HistoryObservation): HistoryInterval => ({
  kind,
  from,
  to,
  followers: compareLists(from.followers, to.followers),
  following: compareLists(from.following, to.following),
  repos: compareRepositories(from.repos, to.repos),
});

/**
 * The longest interval first, from the baseline or else from the oldest observation, then every step from one observation
 * to the next, newest first. With two observations both are the same, so there is only one.
 */
export function historyIntervals(observations: readonly HistoryObservation[], baselineId: string | null): HistoryInterval[] {
  const sorted = newestFirst(observations);
  if (sorted.length < 2) return [];
  const steps = sorted.slice(1).map((from, index) => between('step', from, sorted[index]));
  const baselineIndex = sorted.findIndex(({ captureId }) => captureId === baselineId);
  if (baselineIndex === 0) return steps; // Nothing is newer than the baseline.
  const start = baselineIndex === -1 ? sorted.length - 1 : baselineIndex;
  const longest = between(baselineIndex === -1 ? 'whole' : 'baseline', sorted[start], sorted[0]);
  return [longest, ...(start === 1 ? steps.slice(1) : steps)];
}
