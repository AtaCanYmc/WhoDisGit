/** Why a dataset is not, or may not be, the full picture. */
export type DatasetWarning =
  | { kind: 'request_failed'; reason: string }
  | { kind: 'budget_exceeded'; requiredRequests: number; availableRequests: number | null }
  | { kind: 'count_mismatch'; expected: number; fetched: number };

export interface Dataset<T> {
  items: T[];
  status: 'complete' | 'partial';
  reachedEnd: boolean;
  confidence: 'verified' | 'unconfirmed' | 'partial';
  fetchedCount: number;
  /** Count reported by the profile endpoint, or null when unknown. */
  expectedCount: number | null;
  collectedAt: string;
  warnings: DatasetWarning[];
}

interface DatasetInput<T> {
  items: T[];
  /** True only when pagination reached the last page without an error. */
  reachedEnd: boolean;
  expectedCount: number | null;
  collectedAt: string;
  warnings?: DatasetWarning[];
}

export function createDataset<T>({ items, reachedEnd, expectedCount, collectedAt, warnings = [] }: DatasetInput<T>): Dataset<T> {
  const fetchedCount = items.length;
  const allWarnings = [...warnings];

  if (reachedEnd && expectedCount !== null && fetchedCount !== expectedCount) {
    allWarnings.push({ kind: 'count_mismatch', expected: expectedCount, fetched: fetchedCount });
  }

  const confidence = !reachedEnd ? 'partial' : expectedCount === fetchedCount && allWarnings.length === 0 ? 'verified' : 'unconfirmed';
  return {
    items,
    reachedEnd,
    confidence,
    status: confidence === 'verified' ? 'complete' : 'partial',
    fetchedCount,
    expectedCount,
    collectedAt,
    warnings: allWarnings,
  };
}

export const isComplete = (dataset: Dataset<unknown>): boolean => dataset.confidence === 'verified';
