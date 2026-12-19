import { newestFirst, type HistoryObservation, type RepositoryObservation } from './history';

export const GROWTH_PERIODS = ['day', 'week', 'month'] as const;
export type GrowthPeriod = (typeof GROWTH_PERIODS)[number];
export const GROWTH_METRICS = ['followers', 'following', 'repositories', 'stars', 'forks'] as const;
export type GrowthMetric = (typeof GROWTH_METRICS)[number];

export interface GrowthPoint {
  kind: 'point';
  /** First moment of the period, in UTC. */
  start: number;
  observedAt: string;
  value: number;
  /** Null when the period before has no count. */
  change: number | null;
  /** Null also when the earlier count is zero. */
  percent: number | null;
}

/** Periods in a row without a known count. */
export interface GrowthGap {
  kind: 'gap';
  periods: number;
}

const DAY = 86_400_000;

/** Numbers periods so that neighbors differ by one. Weeks start on Monday, and 1 January 1970 was a Thursday. */
function periodIndex(time: number, period: GrowthPeriod): number {
  if (period === 'day') return Math.floor(time / DAY);
  if (period === 'week') return Math.floor((time / DAY + 3) / 7);
  const date = new Date(time);
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

function periodStart(index: number, period: GrowthPeriod): number {
  if (period === 'day') return index * DAY;
  if (period === 'week') return (index * 7 - 3) * DAY;
  return Date.UTC(Math.floor(index / 12), index % 12);
}

/** Null when the count is not known, which is never the same as zero. */
export function metricValue({ profile, followers, following, repos }: HistoryObservation, metric: GrowthMetric): number | null {
  const total = (count: (repo: RepositoryObservation) => number | null): number | null =>
    repos?.confidence === 'verified' ? repos.items.reduce<number | null>((sum, repo) => (sum === null || count(repo) === null ? null : sum + count(repo)!), 0) : null;
  // The counter of the profile is exact even when the list is incomplete. Copied baselines have only lists.
  switch (metric) {
    case 'followers':
      return profile?.followers ?? (followers.confidence === 'verified' ? followers.items.length : null);
    case 'following':
      return profile?.following ?? (following.confidence === 'verified' ? following.items.length : null);
    case 'repositories':
      return profile?.publicRepos ?? null;
    case 'stars':
      return total((repo) => repo.stars);
    case 'forks':
      return total((repo) => repo.forks);
  }
}

/**
 * One point per period, oldest first: its last observation with a known count. Nothing is estimated. A period without
 * one becomes part of a gap, and the point after a gap has no change.
 */
export function growthSeries(observations: readonly HistoryObservation[], metric: GrowthMetric, period: GrowthPeriod): (GrowthPoint | GrowthGap)[] {
  const last = new Map<number, { observedAt: string; value: number }>();
  for (const observation of newestFirst(observations).reverse()) {
    const value = metricValue(observation, metric);
    if (value !== null) last.set(periodIndex(Date.parse(observation.capturedAt), period), { observedAt: observation.capturedAt, value });
  }
  const series: (GrowthPoint | GrowthGap)[] = [];
  let previous: { index: number; value: number } | null = null;
  for (const [index, { observedAt, value }] of last) {
    const missing: number = previous ? index - previous.index - 1 : 0;
    if (missing > 0) series.push({ kind: 'gap', periods: missing });
    const change: number | null = previous && missing === 0 ? value - previous.value : null;
    series.push({ kind: 'point', start: periodStart(index, period), observedAt, value, change, percent: change !== null && previous!.value > 0 ? (change / previous!.value) * 100 : null });
    previous = { index, value };
  }
  return series;
}

export interface ChangesSince {
  capturedAt: string;
  changes: Record<GrowthMetric, number | null>;
}

/** Compares with the baseline, or with the oldest observation. Null when none is older than the current one. */
export function changesSince(current: HistoryObservation, observations: readonly HistoryObservation[], baselineId: string | null): ChangesSince | null {
  const older = newestFirst(observations).filter(({ capturedAt }) => capturedAt < current.capturedAt);
  const reference = older.find(({ captureId }) => captureId === baselineId) ?? older.at(-1);
  if (!reference) return null;
  const change = (metric: GrowthMetric): number | null => {
    const [before, after] = [metricValue(reference, metric), metricValue(current, metric)];
    return before === null || after === null ? null : after - before;
  };
  return {
    capturedAt: reference.capturedAt,
    changes: { followers: change('followers'), following: change('following'), repositories: change('repositories'), stars: change('stars'), forks: change('forks') },
  };
}
