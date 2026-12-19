import { describe, expect, it } from 'vitest';
import type { HistoryDataset, HistoryObservation } from './history';
import { compareLists, historyIntervals } from './historyChanges';
import type { Identity } from './relationships';

const people = (...ids: number[]): Identity[] => ids.map((id) => ({ id, login: `user${id}` }));
const list = (items: Identity[], confidence: HistoryDataset<Identity>['confidence'] = 'verified'): HistoryDataset<Identity> => ({
  items, confidence, expectedCount: items.length, collectedAt: '2026-12-01T12:00:00.000Z', reachedEnd: true, warnings: [],
});
const seen = (day: string, followers = list([]), following = list([])): HistoryObservation => ({
  version: 1, subjectId: 9, login: 'octo', captureId: day, capturedAt: `2026-12-${day}T12:00:00.000Z`, origin: 'live', profile: null, followers, following, repos: null,
});
const spans = (observations: HistoryObservation[], baselineId: string | null): string[] =>
  historyIntervals(observations, baselineId).map(({ kind, from, to }) => `${kind} ${from.captureId}-${to.captureId}`);

describe('compareLists', () => {
  it('finds who was added and removed', () => {
    expect(compareLists(list(people(1, 2)), list(people(2, 3)))).toEqual({ added: people(3), removed: people(1) });
    expect(compareLists(list([]), list([]))).toEqual({ added: [], removed: [] });
    expect(compareLists(list(people(1)), list([]))).toEqual({ added: [], removed: people(1) });
  });

  it('follows the account and not its name', () => {
    expect(compareLists(list([{ id: 1, login: 'before' }]), list([{ id: 1, login: 'after' }]))).toEqual({ added: [], removed: [] });
    // Someone else took the name.
    expect(compareLists(list([{ id: 1, login: 'name' }]), list([{ id: 2, login: 'name' }]))).toEqual({ added: [{ id: 2, login: 'name' }], removed: [{ id: 1, login: 'name' }] });
  });

  it.each(['partial', 'unconfirmed'] as const)('claims nothing when one list is %s', (confidence) => {
    expect(compareLists(list(people(1), confidence), list(people(2)))).toBeNull();
    expect(compareLists(list(people(1)), list(people(2), confidence))).toBeNull();
  });
});

describe('historyIntervals', () => {
  const days = ['03', '01', '07', '05'].map((day) => seen(day));

  it('starts at the baseline, then goes back step by step', () => {
    expect(spans(days, '03')).toEqual(['baseline 03-07', 'step 05-07', 'step 03-05', 'step 01-03']);
  });

  it('covers the whole period without a baseline', () => {
    expect(spans(days, null)).toEqual(['whole 01-07', 'step 05-07', 'step 03-05', 'step 01-03']);
    expect(spans(days, 'deleted')[0]).toBe('whole 01-07');
  });

  it('lists no interval twice, and none without an end', () => {
    expect(spans(days, '05')).toEqual(['baseline 05-07', 'step 03-05', 'step 01-03']);
    expect(spans(days, '07')).toEqual(['step 05-07', 'step 03-05', 'step 01-03']);
    expect(spans([seen('01'), seen('02')], '01')).toEqual(['baseline 01-02']);
    expect(spans([seen('01')], '01')).toEqual([]);
    expect(spans([], null)).toEqual([]);
  });

  it('keeps what it knows around an incomplete observation', () => {
    const [longest, later, earlier] = historyIntervals([seen('01', list(people(1))), seen('02', list(people(1), 'partial'), list(people(5))), seen('03', list(people(1, 2)))], '01');
    expect(longest.followers).toEqual({ added: people(2), removed: [] });
    expect([later.followers, earlier.followers]).toEqual([null, null]);
    expect(later.following).toEqual({ added: [], removed: people(5) });
  });

  it('does not see what was undone in between', () => {
    const [longest, later, earlier] = historyIntervals([seen('01', list(people(1))), seen('02', list([])), seen('03', list(people(1)))], '01');
    expect(longest.followers).toEqual({ added: [], removed: [] });
    expect(later.followers).toEqual({ added: people(1), removed: [] });
    expect(earlier.followers).toEqual({ added: [], removed: people(1) });
  });
});
