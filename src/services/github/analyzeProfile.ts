import { createDataset, type Dataset, type DatasetWarning } from '../../domain/dataset';
import type { GithubRepo, GithubSimpleUser, GithubUser } from '../../types/github';
import { planRequests, type DatasetBudget, type DatasetName } from './budget';
import type { GithubClient } from './client';
import { fetchAllPages, type PagedResult, type PageProgress } from './pagination';
import { parseRepo, parseSimpleUser, parseUser } from './schema';

export interface Analysis {
  profile: GithubUser;
  profileCollectedAt: string;
  followers: Dataset<GithubSimpleUser>;
  following: Dataset<GithubSimpleUser>;
  repos: Dataset<GithubRepo>;
  /** Unix seconds, set when the quota prevented a full result. */
  rateLimitResetAt: number | null;
}

export type AnalysisProgress =
  | { stage: 'profile' }
  | { stage: 'lists'; pages: Record<DatasetName, PageProgress>; /** Counts from the profile. */ expected: Record<DatasetName, number>; waitingMs: number | null };

interface AnalyzeOptions {
  signal?: AbortSignal;
  onProgress?: (progress: AnalysisProgress) => void;
  now?: () => Date;
}

/** Rejects when the profile cannot be read; later failures yield partial datasets. */
export async function analyzeProfile(
  client: GithubClient,
  username: string,
  { signal, onProgress, now = () => new Date() }: AnalyzeOptions = {},
): Promise<Analysis> {
  onProgress?.({ stage: 'profile' });
  const profile = parseUser((await client.get(`/users/${encodeURIComponent(username)}`, { signal })).data);

  const profileCollectedAt = now().toISOString();
  const expected = { followers: profile.followers, following: profile.following, repos: profile.public_repos };
  const quota = client.rateLimit();
  const plan = planRequests(expected, quota?.remaining ?? null);
  // Only pages that will be requested. A list without enough quota must not look as if it were loading.
  const requested = (name: DatasetName, total = plan[name].requiredPages): number => Math.min(total, plan[name].allowedPages);
  const pages: Record<DatasetName, PageProgress> = {
    followers: { done: 0, total: requested('followers') },
    following: { done: 0, total: requested('following') },
    repos: { done: 0, total: requested('repos') },
  };
  let rateLimitResetAt: number | null = null;
  const report = (waitingMs: number | null = null): void => onProgress?.({ stage: 'lists', pages: { ...pages }, expected, waitingMs });
  report();

  const collect = async <T extends { id: number }>(
    name: DatasetName,
    path: string,
    parseItem: (item: unknown) => T,
  ): Promise<Dataset<T>> => {
    const { requiredPages, allowedPages }: DatasetBudget = plan[name];
    let result: PagedResult<T> = { items: [], reachedEnd: requiredPages === 0, totalPages: 0, error: null };
    if (requiredPages > 0 && allowedPages > 0) {
      result = await fetchAllPages(client, `/users/${encodeURIComponent(profile.login)}${path}`, {
        parseItem,
        maxPages: allowedPages,
        signal,
        onWait: report,
        onPage: (progress) => {
          pages[name] = { done: progress.done, total: requested(name, progress.total) };
          report();
        },
      });
    }

    const warnings: DatasetWarning[] = [];
    if (result.error) {
      warnings.push({ kind: 'request_failed', reason: result.error.kind });
      if (result.error.isRateLimit) rateLimitResetAt = Math.max(rateLimitResetAt ?? 0, result.error.resetAt ?? 0);
    } else if (!result.reachedEnd) {
      warnings.push({ kind: 'budget_exceeded', requiredRequests: requiredPages, availableRequests: quota?.remaining ?? null });
      rateLimitResetAt = Math.max(rateLimitResetAt ?? 0, quota?.resetAt ?? 0);
    }
    return createDataset({
      items: result.items,
      reachedEnd: result.reachedEnd,
      expectedCount: expected[name],
      collectedAt: now().toISOString(),
      warnings,
    });
  };

  const [followers, following, repos] = await Promise.all([
    collect('followers', '/followers', parseSimpleUser),
    collect('following', '/following', parseSimpleUser),
    collect('repos', '/repos?type=owner&sort=updated', parseRepo),
  ]);
  return { profile, profileCollectedAt, followers, following, repos, rateLimitResetAt: rateLimitResetAt || null };
}
