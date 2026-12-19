import type { ApiResponse, GithubClient, RequestOptions } from './client';
import { GithubApiError, isAbortError } from './errors';
import { parseList } from './schema';

export const PAGE_SIZE = 100;

export interface PageProgress {
  done: number;
  total: number;
}

export interface PagedOptions<T> extends RequestOptions {
  parseItem: (item: unknown) => T;
  maxPages?: number;
  onPage?: (progress: PageProgress) => void;
}

export interface PagedResult<T> {
  items: T[];
  /** True only when the final page, one without a `next` link, was read. */
  reachedEnd: boolean;
  /** Pages that GitHub reported, when known. */
  totalPages: number;
  error: GithubApiError | null;
}

const pageNumber = (url: string | undefined): number => Number(url && new URL(url).searchParams.get('page')) || 0;

/**
 * Walks a paginated endpoint using Link headers. Page length is never used to
 * detect the end, because GitHub may return short pages mid-list.
 * A failure keeps the pages already read and is reported in `error`;
 * cancellation rejects instead.
 */
export async function fetchAllPages<T extends { id: number }>(
  client: GithubClient,
  path: string,
  { parseItem, maxPages = Infinity, onPage, signal, onWait }: PagedOptions<T>,
): Promise<PagedResult<T>> {
  const pages = new Map<number, T[]>();
  const siblings = new AbortController();
  const abortSiblings = (): void => siblings.abort();
  signal?.addEventListener('abort', abortSiblings, { once: true });
  let totalPages = 1;
  let reachedEnd = false;
  let error: GithubApiError | null = null;

  const read = async (url: string, page: number): Promise<ApiResponse> => {
    const response = await client.get(url, { signal: siblings.signal, onWait });
    pages.set(page, parseList(response.data, parseItem));
    // Before the first report, or one page of one would look finished.
    if (page === 1) totalPages = Math.max(1, pageNumber(response.links.last));
    onPage?.({ done: pages.size, total: Math.max(totalPages, pages.size) });
    return response;
  };

  try {
    if (signal?.aborted) siblings.abort();
    const separator = path.includes('?') ? '&' : '?';
    const first = await read(`${path}${separator}per_page=${PAGE_SIZE}&page=1`, 1);
    let tail = first;

    if (first.links.last && totalPages > 1) {
      const lastUrl = first.links.last;
      const until = Math.min(totalPages, maxPages);
      const responses = await Promise.all(
        Array.from({ length: until - 1 }, (_, index) => {
          const url = new URL(lastUrl);
          url.searchParams.set('page', String(index + 2));
          return read(url.href, index + 2).catch((reason: unknown) => {
            // Remember the first real failure before the siblings report aborts.
            if (reason instanceof GithubApiError) error ??= reason;
            siblings.abort();
            throw reason;
          });
        }),
      );
      tail = responses.at(-1) ?? first;
    }

    // Covers lists that grew meanwhile and endpoints that omit `last`.
    let page = Math.max(...pages.keys());
    while (tail.links.next && page < maxPages) {
      page++;
      totalPages = Math.max(totalPages, page);
      tail = await read(tail.links.next, page);
    }
    reachedEnd = !tail.links.next;
  } catch (reason) {
    if (signal?.aborted) throw reason;
    if (reason instanceof GithubApiError) error ??= reason;
    else if (!isAbortError(reason) || !error) throw reason;
  } finally {
    signal?.removeEventListener('abort', abortSiblings);
  }

  // Entries shift between pages when the list changes mid-read, so drop repeats.
  const unique = new Map<number, T>();
  for (const page of [...pages.keys()].sort((a, b) => a - b)) {
    for (const item of pages.get(page)!) if (!unique.has(item.id)) unique.set(item.id, item);
  }
  return { items: [...unique.values()], reachedEnd, totalPages, error };
}
