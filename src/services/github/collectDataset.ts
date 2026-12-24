import { createDataset, type Dataset, type DatasetWarning } from '../../domain/dataset';
import type { DatasetBudget } from './budget';
import type { GithubClient } from './client';
import type { RateLimit } from './headers';
import { fetchAllPages, type PagedOptions, type PagedResult } from './pagination';

interface CollectOptions<T> extends Omit<PagedOptions<T>, 'maxPages'> {
  path: string;
  budget: DatasetBudget;
  expectedCount: number;
  /** The quota that the budget was split from. */
  quota: RateLimit | null;
  now: () => Date;
}

export interface Collected<T> {
  dataset: Dataset<T>;
  /** Unix seconds, set when the quota prevented a full list. */
  rateLimitResetAt: number | null;
}

/** Reads one list within its budget. A failure keeps what was read and yields a partial dataset. */
export async function collectDataset<T extends { id: number }>(client: GithubClient, { path, budget, expectedCount, quota, now, ...paging }: CollectOptions<T>): Promise<Collected<T>> {
  const { requiredPages, allowedPages } = budget;
  let result: PagedResult<T> = { items: [], reachedEnd: requiredPages === 0, totalPages: 0, error: null };
  if (requiredPages > 0 && allowedPages > 0) result = await fetchAllPages(client, path, { ...paging, maxPages: allowedPages });

  const warnings: DatasetWarning[] = [];
  let rateLimitResetAt: number | null = null;
  if (result.error) {
    warnings.push({ kind: 'request_failed', reason: result.error.kind });
    if (result.error.isRateLimit) rateLimitResetAt = result.error.resetAt;
  } else if (!result.reachedEnd) {
    warnings.push({ kind: 'budget_exceeded', requiredRequests: requiredPages, availableRequests: quota?.remaining ?? null });
    rateLimitResetAt = quota?.resetAt ?? null;
  }
  return {
    dataset: createDataset({ items: result.items, reachedEnd: result.reachedEnd, expectedCount, collectedAt: now().toISOString(), warnings }),
    rateLimitResetAt,
  };
}
