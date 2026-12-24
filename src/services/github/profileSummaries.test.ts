import { describe, expect, it, vi } from 'vitest';
import { makeRepo, makeUser, pageResponse, quotaHeaders } from '../../test/fakeGithub';
import { sharePages } from './budget';
import { createGithubClient } from './client';
import { loadProfileSummaries } from './profileSummaries';

const allowed = (counts: number[], remaining: number | null): number[] => sharePages(counts, remaining).map(({ allowedPages }) => allowedPages);

describe('sharePages', () => {
  it('gives each list its pages and one spare page while the quota is large enough', () => {
    expect(allowed([250, 0, 100], 60)).toEqual([4, 0, 2]);
    expect(allowed([250, 100], null)).toEqual([Infinity, Infinity]);
  });

  it('splits a small quota evenly, and passes on what a short list does not need', () => {
    expect(allowed([5000, 5000], 21)).toEqual([10, 11]);
    expect(allowed([5000, 100], 20)).toEqual([18, 2]);
    expect(allowed([100, 5000], 20)).toEqual([2, 18]);
    expect(allowed([5000, 100], 0)).toEqual([0, 0]);
  });
});

describe('loadProfileSummaries', () => {
  const setup = (sizes: Record<string, number>, remaining = 4000, profileOf?: (login: string) => Response | Promise<Response> | undefined) => {
    const paths: string[] = [];
    const send = vi.fn(async (input: unknown, init?: RequestInit) => {
      const url = new URL(String(input));
      const [, , login, list] = url.pathname.split('/');
      paths.push(`${login}${list ? ` ${url.searchParams.get('page')}` : ''}`);
      const id = Object.keys(sizes).indexOf(login) + 1;
      if (list) return pageResponse(url.href, Array.from({ length: sizes[login] }, (_, index) => makeRepo(id * 10_000 + index)), remaining);
      const own = await profileOf?.(login);
      init?.signal?.throwIfAborted();
      return own ?? Response.json({ ...makeUser(id, login), followers: 1, following: 1, public_repos: sizes[login] }, { headers: quotaHeaders(remaining) });
    });
    const client = createGithubClient({ fetch: send as unknown as typeof fetch, sleep: async () => {} });
    return { client, paths };
  };
  const load = (client: ReturnType<typeof createGithubClient>, ...requests: [string, AbortSignal?][]) => loadProfileSummaries(client, requests.map(([login, signal = new AbortController().signal]) => ({ login, signal })));

  it('reads profiles and repositories, but no follower lists', async () => {
    const { client, paths } = setup({ a: 150, b: 0 });
    const [a, b] = await Promise.all(load(client, ['a'], ['b']));
    expect(a.repos).toMatchObject({ status: 'complete', fetchedCount: 150 });
    expect(b.repos).toMatchObject({ status: 'complete', fetchedCount: 0 });
    expect(paths.sort()).toEqual(['a', 'a 1', 'a 2', 'b']);
  });

  it('shares one quota, so that neither side uses up the other one', async () => {
    const { client, paths } = setup({ a: 900, b: 900 }, 8);
    const [a, b] = await Promise.all(load(client, ['a'], ['b']));
    for (const { repos, rateLimitResetAt } of [a, b]) {
      expect(repos.status).toBe('partial');
      expect(repos.fetchedCount).toBeGreaterThan(0);
      expect(rateLimitResetAt).not.toBeNull();
    }
    expect(paths.length).toBeLessThanOrEqual(2 + 8);
  });

  it('keeps one result when the other profile fails', async () => {
    const { client } = setup({ a: 1, b: 1 }, 4000, (login) => (login === 'a' ? new Response('{}', { status: 404 }) : undefined));
    const [a, b] = await Promise.allSettled(load(client, ['a'], ['b']));
    expect(a).toMatchObject({ status: 'rejected', reason: { kind: 'not_found' } });
    expect(b).toMatchObject({ status: 'fulfilled', value: { repos: { fetchedCount: 1 } } });
  });

  it('goes on with one side when the other is cancelled', async () => {
    const controller = new AbortController();
    const { client, paths } = setup({ a: 1, b: 1 }, 4000, (login) => (login === 'a' ? new Promise(() => {}) : undefined));
    const [a, b] = load(client, ['a', controller.signal], ['b']);
    controller.abort();
    await expect(a).rejects.toMatchObject({ name: 'AbortError' });
    expect((await b).repos.fetchedCount).toBe(1);
    expect(paths).not.toContain('a 1');
  });

  it('does not split the quota when both names are the same account', async () => {
    const { client, paths } = setup({ a: 900 }, 9);
    const both = await Promise.all(load(client, ['a'], ['a']));
    expect(both.map(({ repos }) => [repos.status, repos.fetchedCount])).toEqual([['complete', 900], ['complete', 900]]);
    expect(paths).toHaveLength(1 + 9);
  });

  it('asks only once when both names are the same', async () => {
    const { client, paths } = setup({ a: 1 });
    const [first, second] = await Promise.all(load(client, ['a'], ['a']));
    expect(first.profile.id).toBe(second.profile.id);
    expect(paths).toEqual(['a', 'a 1']);
  });
});
