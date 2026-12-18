import { expect, it } from 'vitest';
import { createDataset, type DatasetWarning } from '../../domain/dataset';
import { savedQuota } from './quota';

const dataset = (...warnings: DatasetWarning[]) => createDataset<never>({ items: [], reachedEnd: false, expectedCount: 2010, collectedAt: '', warnings });
const skipped = (availableRequests: number): DatasetWarning => ({ kind: 'budget_exceeded', requiredRequests: 21, availableRequests });

it('compares what all lists need with what was left', () => {
  expect(savedQuota({ followers: dataset(), following: dataset(skipped(42)), repos: dataset(skipped(42)) })).toEqual({ required: 63, available: 42 });
});

it('reports nothing when the limit was really reached', () => {
  expect(savedQuota({ followers: dataset(skipped(0)), following: dataset(), repos: dataset() })).toBeNull();
  expect(savedQuota({ followers: dataset(skipped(42)), following: dataset({ kind: 'request_failed', reason: 'rate_limited' }), repos: dataset() })).toBeNull();
  expect(savedQuota({ followers: dataset(), following: dataset(), repos: dataset() })).toBeNull();
});
