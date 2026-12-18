export interface RateLimit {
  remaining: number;
  /** Unix seconds. */
  resetAt: number;
}

const toInteger = (value: string | null): number | null => (value !== null && /^\d+$/.test(value.trim()) ? Number(value) : null);

export function parseRateLimit(headers: Headers): RateLimit | null {
  const remaining = toInteger(headers.get('x-ratelimit-remaining'));
  const resetAt = toInteger(headers.get('x-ratelimit-reset'));
  return remaining === null || resetAt === null ? null : { remaining, resetAt };
}

/** Retry-After is either seconds or an HTTP date. Returns milliseconds. */
export function parseRetryAfter(value: string | null, now: number): number | null {
  if (!value) return null;
  const seconds = toInteger(value);
  if (seconds !== null) return seconds * 1000;
  const date = Date.parse(value);
  return Number.isNaN(date) ? null : Math.max(0, date - now);
}

export interface PageLinks {
  next?: string;
  last?: string;
}

export function parseLinkHeader(value: string | null): PageLinks {
  const links: PageLinks = {};
  for (const [, url, rel] of (value ?? '').matchAll(/<([^>]+)>\s*;[^,]*?rel="?(next|last)"?/g)) {
    links[rel as keyof PageLinks] = url;
  }
  return links;
}
