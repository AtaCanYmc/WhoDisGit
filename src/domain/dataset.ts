/** Why a dataset is not, or may not be, the full picture. */
export type DatasetWarning =
  | { kind: 'request_failed'; reason: string }
  | { kind: 'budget_exceeded'; requiredRequests: number; availableRequests: number | null }
  | { kind: 'count_mismatch'; expected: number; fetched: number };

export interface Dataset<T> {
  items: T[];
  status: 'complete' | 'partial';
  fetchedCount: number;
  /** Count reported by the profile endpoint, or null when unknown. */
  expectedCount: number | null;
  collectedAt: string;
  warnings: DatasetWarning[];
}

/**
 * GitHub's profile counters can differ slightly from the lists (suspended or
 * just-changed accounts), so a small shortfall is reported but tolerated.
 * This is a heuristic, not a GitHub guarantee.
 */
export const COUNT_TOLERANCE = 0.05;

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
  let complete = reachedEnd;

  if (reachedEnd && expectedCount !== null && fetchedCount !== expectedCount) {
    allWarnings.push({ kind: 'count_mismatch', expected: expectedCount, fetched: fetchedCount });
    if (expectedCount - fetchedCount > Math.ceil(expectedCount * COUNT_TOLERANCE)) complete = false;
  }

  return {
    items,
    status: complete ? 'complete' : 'partial',
    fetchedCount,
    expectedCount,
    collectedAt,
    warnings: allWarnings,
  };
}

export const isComplete = (dataset: Dataset<unknown>): boolean => dataset.status === 'complete';
