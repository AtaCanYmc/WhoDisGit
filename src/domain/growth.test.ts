import { describe, expect, it } from 'vitest';
import { changesSince, growthSeries, metricValue, type GrowthPeriod } from './growth';
import type { HistoryDataset, HistoryObservation, RepositoryObservation } from './history';

const list = <T,>(items: T[], confidence: HistoryDataset<T>['confidence'] = 'verified'): HistoryDataset<T> => ({
  items, confidence, expectedCount: items.length, collectedAt: '2026-01-01T00:00:00.000Z', reachedEnd: true, warnings: [],
});
const repo = (id: number, stars: number, forks: number | null): RepositoryObservation => ({ id, name: `repo${id}`, stars, forks, language: null, fork: false, archived: false, createdAt: null });
const seen = (capturedAt: string, followers: number, more: Partial<HistoryObservation> = {}): HistoryObservation => ({
  version: 1, subjectId: 9, login: 'octo', captureId: capturedAt, capturedAt, origin: 'live',
  profile: { followers, following: 4, publicRepos: 2, collectedAt: capturedAt }, followers: list([]), following: list([]), repos: list([repo(1, 5, 1), repo(2, 3, 2)]), ...more,
});
const rows = (period: GrowthPeriod, ...observations: HistoryObservation[]) =>
  growthSeries(observations, 'followers', period).map((row) => (row.kind === 'gap' ? `gap ${row.periods}` : `${new Date(row.start).toISOString().slice(0, 10)} ${row.value} ${row.change} ${row.percent}`));

describe('growthSeries', () => {
  it('splits days at midnight UTC and takes the last observation of each', () => {
    expect(rows('day', seen('2026-03-02T00:00:00.000Z', 30), seen('2026-03-01T08:00:00.000Z', 10), seen('2026-03-01T23:59:59.999Z', 20))).toEqual(['2026-03-01 20 null null', '2026-03-02 30 10 50']);
  });

  it('starts weeks on Monday', () => {
    // 1 March 2026 is a Sunday.
    expect(rows('week', seen('2026-03-01T23:59:59.999Z', 10), seen('2026-03-02T00:00:00.000Z', 11), seen('2026-03-08T23:00:00.000Z', 9))).toEqual(['2026-02-23 10 null null', '2026-03-02 9 -1 -10']);
  });

  it('goes from December to January, and keeps the last day of a leap month', () => {
    expect(rows('month', seen('2027-12-31T23:59:59.999Z', 10), seen('2028-01-01T00:00:00.000Z', 10), seen('2028-02-29T12:00:00.000Z', 5))).toEqual(['2027-12-01 10 null null', '2028-01-01 10 0 0', '2028-02-01 5 -5 -50']);
  });

  it('shows missing periods as a gap and claims no change over it', () => {
    const observations = [seen('2026-03-01T12:00:00.000Z', 10), seen('2026-03-05T12:00:00.000Z', 14), seen('2026-03-06T12:00:00.000Z', 15)];
    expect(rows('day', ...observations)).toEqual(['2026-03-01 10 null null', 'gap 3', '2026-03-05 14 null null', `2026-03-06 15 1 ${(1 / 14) * 100}`]);
    expect(rows('month', ...observations)).toEqual(['2026-03-01 15 null null']);
  });

  it('has no percentage for a start at zero', () => {
    expect(rows('day', seen('2026-03-01T12:00:00.000Z', 0), seen('2026-03-02T12:00:00.000Z', 7))).toEqual(['2026-03-01 0 null null', '2026-03-02 7 7 null']);
    expect(rows('day')).toEqual([]);
  });

  it('skips an observation without a known count, and uses an earlier one of the same period', () => {
    const unknown = { profile: null, followers: list([{ id: 1, login: 'a' }], 'partial') };
    expect(rows('day', seen('2026-03-01T12:00:00.000Z', 3), seen('2026-03-01T18:00:00.000Z', 0, unknown), seen('2026-03-02T12:00:00.000Z', 0, unknown), seen('2026-03-03T12:00:00.000Z', 5))).toEqual(['2026-03-01 3 null null', 'gap 1', '2026-03-03 5 null null']);
  });
});

describe('metricValue', () => {
  const day = '2026-03-01T12:00:00.000Z';
  it('adds up repositories only when all of them are known', () => {
    expect(metricValue(seen(day, 1), 'stars')).toBe(8);
    expect(metricValue(seen(day, 1), 'forks')).toBe(3);
    expect(metricValue(seen(day, 1, { repos: list([repo(1, 5, null), repo(2, 1, 1)]) }), 'forks')).toBeNull();
    expect(metricValue(seen(day, 1, { repos: list([repo(1, 5, 1)], 'partial') }), 'stars')).toBeNull();
    expect(metricValue(seen(day, 1, { repos: null }), 'stars')).toBeNull();
    expect(metricValue(seen(day, 1, { repos: list([]) }), 'stars')).toBe(0);
  });

  it('counts a verified list when there is no profile', () => {
    const copied = seen(day, 0, { profile: null, followers: list([{ id: 1, login: 'a' }]), following: list([], 'unconfirmed') });
    expect((['followers', 'following', 'repositories'] as const).map((metric) => metricValue(copied, metric))).toEqual([1, null, null]);
    expect((['followers', 'following', 'repositories'] as const).map((metric) => metricValue(seen(day, 7), metric))).toEqual([7, 4, 2]);
  });
});

describe('changesSince', () => {
  const observations = [seen('2026-03-01T12:00:00.000Z', 10), seen('2026-03-03T12:00:00.000Z', 12), seen('2026-03-09T12:00:00.000Z', 99)];
  const current = seen('2026-03-05T12:00:00.000Z', 15, { repos: null });

  it('starts at the baseline, or else at the oldest observation', () => {
    expect(changesSince(current, observations, observations[1].captureId)).toMatchObject({ capturedAt: '2026-03-03T12:00:00.000Z', changes: { followers: 3, following: 0 } });
    expect(changesSince(current, observations, null)).toMatchObject({ capturedAt: '2026-03-01T12:00:00.000Z', changes: { followers: 5 } });
    expect(changesSince(current, observations, observations[2].captureId)?.changes.followers).toBe(5);
  });

  it('keeps unknown counts unknown, and needs something older', () => {
    expect(changesSince(current, observations, null)?.changes.stars).toBeNull();
    expect(changesSince(current, [observations[2], current], current.captureId)).toBeNull();
    expect(changesSince(current, [], null)).toBeNull();
  });
});
