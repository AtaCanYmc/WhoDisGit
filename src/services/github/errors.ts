export type GithubErrorKind =
  | 'not_found'
  | 'unauthorized'
  | 'forbidden'
  | 'rate_limited'
  | 'secondary_rate_limited'
  | 'server'
  | 'network'
  | 'invalid_response'
  | 'http';

/** Carries no request data, so a logged or rendered error cannot leak a token. */
export class GithubApiError extends Error {
  constructor(
    readonly kind: GithubErrorKind,
    readonly status: number | null = null,
    /** Unix seconds at which a rate limit lifts. */
    readonly resetAt: number | null = null,
  ) {
    super(`GitHub API error: ${kind}${status ? ` (HTTP ${status})` : ''}`);
    this.name = 'GithubApiError';
  }

  get isRateLimit(): boolean {
    return this.kind === 'rate_limited' || this.kind === 'secondary_rate_limited';
  }
}

export const isAbortError = (error: unknown): boolean => error instanceof Error && error.name === 'AbortError';
