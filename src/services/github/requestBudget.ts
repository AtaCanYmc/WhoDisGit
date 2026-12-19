import { GithubApiError } from './errors';
import { parseRateLimit, type RateLimit } from './headers';

export type ResourceFamily = 'core' | 'search' | 'code_search';

export function resourceFamily(url: string): ResourceFamily {
  const path = new URL(url).pathname;
  if (path === '/search/code') return 'code_search';
  return path.startsWith('/search/') ? 'search' : 'core';
}

interface Bucket {
  quota: RateLimit | null;
  pending: number;
}

/** Account for each dispatched attempt across all consumers of a session client. */
export function createRequestBudget(now: () => number) {
  const buckets: Record<ResourceFamily, Bucket> = {
    core: { quota: null, pending: 0 },
    search: { quota: null, pending: 0 },
    code_search: { quota: null, pending: 0 },
  };

  function remaining(family: ResourceFamily = 'core'): RateLimit | null {
    const bucket = buckets[family];
    if (bucket.quota && bucket.quota.resetAt * 1000 <= now()) bucket.quota = null;
    return bucket.quota ? { ...bucket.quota } : null;
  }

  function reserve(family: ResourceFamily): (headers?: Headers, free?: boolean) => void {
    const bucket = buckets[family];
    const quota = remaining(family);
    if (quota?.remaining === 0) throw new GithubApiError('rate_limited', null, quota.resetAt);
    if (quota) bucket.quota = { ...quota, remaining: quota.remaining - 1 };
    bucket.pending++;

    return (headers, free = false) => {
      bucket.pending--;
      const current = remaining(family);
      // Authenticated conditional responses do not consume a primary request.
      if (free && current && current.resetAt === quota?.resetAt) {
        current.remaining++;
        bucket.quota = current;
      }
      if (!headers) return;
      const reportedFamily = headers.get('x-ratelimit-resource');
      if (reportedFamily && reportedFamily !== family) return;
      const reported = parseRateLimit(headers);
      if (!reported || reported.resetAt * 1000 <= now()) return;
      const known = bucket.quota;
      if (known && reported.resetAt < known.resetAt) return;
      if (known?.resetAt === reported.resetAt) {
        // Out-of-order responses must not replenish a window already reserved locally.
        bucket.quota = { ...reported, remaining: Math.min(known.remaining, reported.remaining) };
      } else {
        // Other requests might have been sent before the first quota header arrived.
        bucket.quota = { ...reported, remaining: Math.max(0, reported.remaining - bucket.pending) };
      }
    };
  }

  return { remaining, reserve };
}
