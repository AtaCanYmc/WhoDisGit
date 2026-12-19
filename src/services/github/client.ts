import { GithubApiError } from './errors';
import { parseLinkHeader, parseRateLimit, parseRetryAfter, type PageLinks, type RateLimit } from './headers';

import { createRequestBudget, resourceFamily, type ResourceFamily } from './requestBudget';

export const GITHUB_API_ORIGIN = 'https://api.github.com';

const MAX_CONCURRENT_REQUESTS = 4;
const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 30_000;
const BACKOFF_BASE_MS = 500;
const BACKOFF_MAX_MS = 8_000;
/** Longer secondary-limit waits are handed to the user instead of blocking. */
const MAX_LIMIT_WAIT_MS = 60_000;
const MAX_CACHE_ENTRIES = 300;

export interface ApiResponse {
  data: unknown;
  links: PageLinks;
}

export interface RequestOptions {
  signal?: AbortSignal;
  /** Called when a secondary rate limit forces a pause. */
  onWait?: (milliseconds: number) => void;
  /** False: the response is not kept in the ETag cache, for example because it holds the text of a file. */
  keep?: boolean;
}

export interface GithubClient {
  get(pathOrUrl: string, options?: RequestOptions): Promise<ApiResponse>;
  /** Most recent quota reported by GitHub, or null before the first response. */
  rateLimit(family?: ResourceFamily): RateLimit | null;
}

export interface ClientOptions {
  token?: string;
  fetch?: typeof fetch;
  now?: () => number;
  random?: () => number;
  sleep?: (milliseconds: number, signal: AbortSignal) => Promise<void>;
}

export function abortableSleep(milliseconds: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(abortError());
    const onAbort = (): void => {
      clearTimeout(timer);
      reject(abortError());
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, milliseconds);
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

const abortError = (): DOMException => new DOMException('The request was cancelled.', 'AbortError');

/** Resolves against the API origin and refuses anything else, including URLs taken from Link headers. */
export function resolveApiUrl(pathOrUrl: string): string {
  const url = new URL(pathOrUrl, GITHUB_API_ORIGIN);
  if (url.origin !== GITHUB_API_ORIGIN || url.username || url.password) throw new GithubApiError('invalid_response');
  return url.href;
}

interface InFlight {
  promise: Promise<ApiResponse>;
  controller: AbortController;
  consumers: number;
  keep: boolean;
  waitListeners: Set<(milliseconds: number) => void>;
}

/** One client per token: its ETag cache and quota must never cross identities. */
export function createGithubClient(options: ClientOptions = {}): GithubClient {
  const { now = Date.now, random = Math.random, sleep = abortableSleep } = options;
  const send = options.fetch ?? ((input, init) => globalThis.fetch(input, init));
  const token = options.token?.trim().replace(/^(?:bearer|token)\s+/i, '') ?? '';
  const cache = new Map<string, ApiResponse & { etag: string }>();
  const inFlight = new Map<string, InFlight>();
  const queue: (() => void)[] = [];
  let active = 0;
  const budget = createRequestBudget(now);
  let pausedUntil = 0;

  async function withSlot<T>(task: () => Promise<T>): Promise<T> {
    if (active < MAX_CONCURRENT_REQUESTS) active++;
    else await new Promise<void>((resolve) => queue.push(resolve));
    try {
      return await task();
    } finally {
      const next = queue.shift();
      if (next) next();
      else active--;
    }
  }

  function remember(url: string, etag: string | null, response: ApiResponse): void {
    cache.delete(url);
    if (!etag) return;
    cache.set(url, { ...response, etag });
    if (cache.size > MAX_CACHE_ENTRIES) cache.delete(cache.keys().next().value!);
  }

  async function attempt(url: string, signal: AbortSignal, keep: boolean): Promise<ApiResponse> {
    const cached = cache.get(url);
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (cached) headers['If-None-Match'] = cached.etag;

    const finishBudget = budget.reserve(resourceFamily(url));
    let response: Response;
    let body: string;
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), REQUEST_TIMEOUT_MS);
    const onAbort = (): void => timeout.abort();
    signal.addEventListener('abort', onAbort, { once: true });
    try {
      response = await send(url, {
        headers,
        signal: timeout.signal,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
      body = await response.text();
    } catch {
      finishBudget();
      if (signal.aborted) throw abortError();
      throw new GithubApiError('network');
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', onAbort);
    }

    finishBudget(response.headers, Boolean(token && response.status === 304));
    if (response.status === 304 && cached) {
      remember(url, cached.etag, { data: cached.data, links: cached.links });
      return { data: cached.data, links: cached.links };
    }
    if (!response.ok) throw toApiError(response, body, now());

    try {
      const result: ApiResponse = { data: JSON.parse(body), links: parseLinkHeader(response.headers.get('link')) };
      if (keep) remember(url, response.headers.get('etag'), result);
      return result;
    } catch {
      throw new GithubApiError('invalid_response', response.status);
    }
  }

  async function request(url: string, entry: InFlight): Promise<ApiResponse> {
    const { signal } = entry.controller;
    for (let attemptNumber = 1; ; attemptNumber++) {
      const pause = pausedUntil - now();
      if (pause > MAX_LIMIT_WAIT_MS) throw new GithubApiError('secondary_rate_limited', null, Math.ceil(pausedUntil / 1000));
      if (pause > 0) await sleep(pause, signal);
      if (signal.aborted) throw abortError();
      try {
        return await attempt(url, signal, entry.keep);
      } catch (error) {
        if (!(error instanceof GithubApiError)) throw error;
        if (error.kind === 'secondary_rate_limited') {
          const wait = Math.max(0, error.resetAt! * 1000 - now());
          pausedUntil = Math.max(pausedUntil, now() + wait);
          if (wait > MAX_LIMIT_WAIT_MS || attemptNumber >= MAX_ATTEMPTS) throw error;
          entry.waitListeners.forEach((listener) => listener(wait));
        } else if (attemptNumber < MAX_ATTEMPTS && (error.kind === 'server' || error.kind === 'network')) {
          // Full jitter keeps parallel pages from retrying in lockstep.
          await sleep(random() * Math.min(BACKOFF_MAX_MS, BACKOFF_BASE_MS * 2 ** (attemptNumber - 1)), signal);
        } else {
          throw error;
        }
      }
    }
  }

  function get(pathOrUrl: string, { signal, onWait, keep = true }: RequestOptions = {}): Promise<ApiResponse> {
    let url: string;
    try {
      url = resolveApiUrl(pathOrUrl);
    } catch (error) {
      return Promise.reject(error);
    }
    if (signal?.aborted) return Promise.reject(abortError());

    let entry = inFlight.get(url);
    if (!entry) {
      const created: InFlight = {
        controller: new AbortController(),
        consumers: 0,
        keep,
        waitListeners: new Set(),
        promise: Promise.resolve({ data: null, links: {} }),
      };
      created.promise = withSlot(() => request(url, created)).finally(() => {
        if (inFlight.get(url) === created) inFlight.delete(url);
      });
      inFlight.set(url, created);
      entry = created;
    }
    const shared = entry;
    shared.consumers++;
    if (onWait) shared.waitListeners.add(onWait);

    return new Promise((resolve, reject) => {
      const onAbort = (): void => {
        if (onWait) shared.waitListeners.delete(onWait);
        // The network request stops only when nobody is waiting for it any more.
        if (--shared.consumers === 0) {
          if (inFlight.get(url) === shared) inFlight.delete(url);
          shared.controller.abort();
        }
        reject(abortError());
      };
      signal?.addEventListener('abort', onAbort, { once: true });
      shared.promise.then(resolve, reject).finally(() => signal?.removeEventListener('abort', onAbort));
    });
  }

  return { get, rateLimit: budget.remaining };
}

function toApiError(response: Response, body: string, now: number): GithubApiError {
  const { status, headers } = response;
  if (status === 404) return new GithubApiError('not_found', status);
  if (status === 401) return new GithubApiError('unauthorized', status);
  if (status === 403 || status === 429) {
    const limit = parseRateLimit(headers);
    const retryAfter = parseRetryAfter(headers.get('retry-after'), now);
    if (retryAfter === null && limit?.remaining === 0) return new GithubApiError('rate_limited', status, limit.resetAt);
    if (retryAfter !== null || status === 429 || /secondary rate limit|abuse detection/i.test(body)) {
      // GitHub asks clients to wait at least a minute when it gives no Retry-After.
      return new GithubApiError('secondary_rate_limited', status, Math.ceil((now + (retryAfter ?? 60_000)) / 1000));
    }
    return new GithubApiError('forbidden', status);
  }
  return new GithubApiError(status >= 500 ? 'server' : 'http', status);
}
