import { expect, it } from 'vitest';
import { newestFirst, olderThanNewest, type HistoryObservation } from './history';

const days = ['2026-12-03', '2026-12-01', '2026-12-04', '2026-12-02'].map((day) => ({ captureId: day, capturedAt: `${day}T12:00:00.000Z` }) as HistoryObservation);
const ids = (observations: HistoryObservation[]): string[] => observations.map(({ captureId }) => captureId);

it('lists the newest observation first', () => {
  expect(ids(newestFirst(days))).toEqual(['2026-12-04', '2026-12-03', '2026-12-02', '2026-12-01']);
});

it('finds the observations that go when only the newest stay, but never the baseline', () => {
  expect(ids(olderThanNewest(days, 2, null))).toEqual(['2026-12-02', '2026-12-01']);
  expect(ids(olderThanNewest(days, 2, '2026-12-01'))).toEqual(['2026-12-02']);
  expect(olderThanNewest(days, 4, null)).toEqual([]);
});
