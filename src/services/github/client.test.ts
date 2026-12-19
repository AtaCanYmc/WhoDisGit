import { describe, expect, it, vi } from 'vitest';
import { quotaHeaders, RESET_AT } from '../../test/fakeGithub';
import { abortableSleep, createGithubClient, resolveApiUrl, type ClientOptions } from './client';
import { GithubApiError } from './errors';
import { parseLinkHeader, parseRateLimit, parseRetryAfter } from './headers';

const NOW = 1_700_000_000_000;
const json = (body: unknown, init: ResponseInit = {}): Response => new Response(JSON.stringify(body), init);

function setup(respond: (url: string, init: RequestInit, call: number) => Response | Promise<Response>, options: ClientOptions = {}) {
  let call = 0;
  let clock = NOW;
  const sleeps: number[] = [];
  const send = vi.fn((url: unknown, init?: RequestInit) => Promise.resolve(respond(String(url), init!, ++call)));
  const client = createGithubClient({
    fetch: send as unknown as typeof fetch,
    now: () => clock,
    random: () => 1,
    sleep: async (ms) => {
      sleeps.push(ms);
      clock += ms;
    },
    ...options,
  });
  return { client, send, sleeps };
}

const headersOf = (send: ReturnType<typeof setup>['send'], call = 0): Record<string, string> => send.mock.calls[call][1]!.headers as Record<string, string>;

/** A request that settles only when aborted, like a slow network. */
const hang = (init: RequestInit): Promise<Response> =>
  new Promise((_, reject) => init.signal!.addEventListener('abort', () => reject(new DOMException('', 'AbortError'))));

describe('origin and credentials', () => {
  it.each(['https://evil.test/x', '//evil.test/x', 'http://api.github.com/x', 'https://api.github.com@evil.test/', 'https://a:b@api.github.com/'])(
    'refuses %s and sends nothing',
    async (url) => {
      const { client, send } = setup(() => json({}), { token: 'secret' });
      await expect(client.get(url)).rejects.toMatchObject({ kind: 'invalid_response' });
      expect(send).not.toHaveBeenCalled();
    },
  );
  it('resolves API paths', () => {
    expect(resolveApiUrl('/users/octo')).toBe('https://api.github.com/users/octo');
  });
  it('normalises the token and omits the header without one', async () => {
    const withToken = setup(() => json({}), { token: ' token abc\n' });
    await withToken.client.get('/a');
    expect(headersOf(withToken.send).Authorization).toBe('Bearer abc');
    expect(withToken.send.mock.calls[0][1]).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer' });
    const anonymous = setup(() => json({}));
    await anonymous.client.get('/a');
    expect(headersOf(anonymous.send)).not.toHaveProperty('Authorization');
  });
  it('never puts the token in an error', async () => {
    const { client } = setup(() => json({}, { status: 401 }), { token: 'ghp_supersecret' });
    const error = await client.get('/a').catch((reason: Error) => reason);
    expect(`${(error as Error).stack} ${JSON.stringify(error)}`).not.toContain('supersecret');
  });
});

describe('error mapping', () => {
  it.each([
    [404, {}, 'not_found'],
    [401, {}, 'unauthorized'],
    [403, {}, 'forbidden'],
    [403, quotaHeaders(10), 'forbidden'],
    [422, {}, 'http'],
  ])('maps %i %j to %s without retrying', async (status, headers, kind) => {
    const { client, send } = setup(() => json({}, { status, headers }));
    await expect(client.get('/a')).rejects.toMatchObject({ kind, status });
    expect(send).toHaveBeenCalledTimes(1);
  });
  it.each([403, 429])('maps %i with an empty quota to the primary limit', async (status) => {
    const { client, send } = setup(() => json({}, { status, headers: quotaHeaders(0) }));
    await expect(client.get('/a')).rejects.toMatchObject({ kind: 'rate_limited', resetAt: RESET_AT, isRateLimit: true });
    expect(send).toHaveBeenCalledTimes(1);
    expect(client.rateLimit()).toEqual({ remaining: 0, resetAt: RESET_AT });
  });
  it('rejects a body that is not JSON', async () => {
    const { client } = setup(() => new Response('<html>'));
    await expect(client.get('/a')).rejects.toMatchObject({ kind: 'invalid_response' });
  });
});

describe('retries', () => {
  it('backs off exponentially on 5xx and recovers', async () => {
    const { client, sleeps } = setup((_, __, call) => (call < 3 ? json({}, { status: 502 }) : json({ ok: 1 })));
    await expect(client.get('/a')).resolves.toMatchObject({ data: { ok: 1 } });
    expect(sleeps).toEqual([500, 1000]);
  });
  it('gives up after three network failures', async () => {
    const { client, send } = setup(() => Promise.reject(new TypeError('offline')));
    await expect(client.get('/a')).rejects.toMatchObject({ kind: 'network' });
    expect(send).toHaveBeenCalledTimes(3);
  });
  it('honours Retry-After and reports the wait', async () => {
    const onWait = vi.fn();
    const { client, sleeps } = setup((_, __, call) => (call === 1 ? json({}, { status: 429, headers: { 'retry-after': '7' } }) : json({})));
    await client.get('/a', { onWait });
    expect(sleeps).toEqual([7000]);
    expect(onWait).toHaveBeenCalledWith(7000);
  });
  it('waits a minute on a secondary limit without Retry-After', async () => {
    const { client, sleeps } = setup((_, __, call) =>
      call === 1 ? json({ message: 'You have exceeded a secondary rate limit' }, { status: 403, headers: quotaHeaders(30) }) : json({}),
    );
    await client.get('/a');
    expect(sleeps).toEqual([60_000]);
  });
  it('surfaces waits that are too long instead of blocking', async () => {
    const { client, send } = setup(() => json({}, { status: 403, headers: { 'retry-after': '3600' } }));
    await expect(client.get('/a')).rejects.toMatchObject({ kind: 'secondary_rate_limited', resetAt: NOW / 1000 + 3600 });
    await expect(client.get('/b')).rejects.toMatchObject({ kind: 'secondary_rate_limited', resetAt: NOW / 1000 + 3600 });
    expect(send).toHaveBeenCalledTimes(1);
  });
});

describe('caching and deduplication', () => {
  it('revalidates with the ETag and reuses the body and links on 304', async () => {
    const link = '<https://api.github.com/a?page=2>; rel="next"';
    const { client, send } = setup((_, __, call) => (call === 1 ? json([1], { headers: { etag: 'W/"1"', link } }) : new Response(null, { status: 304 })));
    const first = await client.get('/a');
    const second = await client.get('/a');
    expect(headersOf(send, 0)).not.toHaveProperty('If-None-Match');
    expect(headersOf(send, 1)['If-None-Match']).toBe('W/"1"');
    expect(second).toEqual(first);
    expect(second.links.next).toContain('page=2');
  });
  it('shares one request between concurrent callers', async () => {
    const { client, send } = setup(() => json({ n: 1 }));
    await Promise.all([client.get('/a'), client.get('/a'), client.get('/a')]);
    expect(send).toHaveBeenCalledTimes(1);
  });
  it('never runs more than four requests at once', async () => {
    let active = 0;
    let peak = 0;
    const { client } = setup(async () => {
      peak = Math.max(peak, ++active);
      await new Promise((resolve) => setTimeout(resolve, 2));
      active--;
      return json({});
    });
    await Promise.all(Array.from({ length: 20 }, (_, index) => client.get(`/${index}`)));
    expect(peak).toBe(4);
  });
});

describe('cancellation', () => {
  it('rejects at once when already aborted', async () => {
    const { client, send } = setup(() => json({}));
    await expect(client.get('/a', { signal: AbortSignal.abort() })).rejects.toMatchObject({ name: 'AbortError' });
    expect(send).not.toHaveBeenCalled();
  });
  it('keeps a shared request alive until its last caller leaves', async () => {
    const signals: AbortSignal[] = [];
    const { client } = setup((_, init) => {
      signals.push(init.signal!);
      return hang(init);
    });
    const [one, two] = [new AbortController(), new AbortController()];
    const results = Promise.allSettled([client.get('/a', { signal: one.signal }), client.get('/a', { signal: two.signal })]);
    await vi.waitFor(() => expect(signals).toHaveLength(1));
    one.abort();
    expect(signals[0].aborted).toBe(false);
    two.abort();
    expect(signals[0].aborted).toBe(true);
    expect((await results).every((result) => result.status === 'rejected')).toBe(true);
  });
  it('interrupts a backoff wait', async () => {
    const controller = new AbortController();
    const sleep = abortableSleep(60_000, controller.signal);
    controller.abort();
    await expect(sleep).rejects.toMatchObject({ name: 'AbortError' });
    await expect(abortableSleep(1, controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
    await expect(abortableSleep(1, new AbortController().signal)).resolves.toBeUndefined();
  });
});

describe('header parsing', () => {
  it('reads Link in any order and tolerates junk', () => {
    expect(parseLinkHeader('<https://x/?page=9>; rel="last", <https://x/?page=2>; rel="next", <https://x/?page=1>; rel="prev"')).toEqual({
      last: 'https://x/?page=9',
      next: 'https://x/?page=2',
    });
    expect(parseLinkHeader('nonsense')).toEqual({});
    expect(parseLinkHeader(null)).toEqual({});
  });
  it('reads Retry-After as seconds or a date', () => {
    expect(parseRetryAfter('3', NOW)).toBe(3000);
    expect(parseRetryAfter(new Date(NOW + 5000).toUTCString(), NOW)).toBe(5000);
    expect(parseRetryAfter('soon', NOW)).toBeNull();
    expect(parseRetryAfter(null, NOW)).toBeNull();
  });
  it('ignores incomplete quota headers', () => {
    expect(parseRateLimit(new Headers({ 'x-ratelimit-remaining': '5' }))).toBeNull();
  });
});

it('describes errors without details', () => {
  expect(new GithubApiError('server', 500).message).toBe('GitHub API error: server (HTTP 500)');
});

describe('shared request budgets', () => {
  it('reserves each concurrent request and does not replenish on out-of-order headers', async () => {
    const { client, send } = setup((_, __, call) => json({}, { headers: quotaHeaders(call === 1 ? 2 : 1) }));
    await client.get('/users/octo');
    const results = await Promise.allSettled([client.get('/a'), client.get('/b'), client.get('/c')]);
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(2);
    expect(results[2]).toMatchObject({ status: 'rejected', reason: { kind: 'rate_limited' } });
    expect(send).toHaveBeenCalledTimes(3);
    expect(client.rateLimit()).toEqual({ remaining: 0, resetAt: RESET_AT });
  });

  it('keeps search and core quotas independent and expires a window', async () => {
    let clock = NOW;
    const resetAt = NOW / 1000 + 10;
    const { client, send } = setup((url) => json({}, { headers: {
      'x-ratelimit-remaining': '0',
      'x-ratelimit-reset': String(clock / 1000 + 10),
      'x-ratelimit-resource': url.includes('/search/') ? 'search' : 'core',
    } }), { now: () => clock });
    await client.get('/search/users?q=octo');
    expect(client.rateLimit()).toBeNull();
    expect(client.rateLimit('search')).toEqual({ remaining: 0, resetAt });
    await expect(client.get('/search/repositories?q=octo')).rejects.toMatchObject({ kind: 'rate_limited' });
    await client.get('/users/octo');
    expect(send).toHaveBeenCalledTimes(2);
    clock += 11_000;
    expect(client.rateLimit()).toBeNull();
    await client.get('/users/another');
    expect(send).toHaveBeenCalledTimes(3);
  });

  it('accounts for retry attempts and releases authenticated 304 reservations', async () => {
    const { client } = setup((_, __, call) => call === 1
      ? json({}, { headers: { ...quotaHeaders(3), etag: '"one"' } })
      : call === 2
        ? new Response(null, { status: 304, headers: quotaHeaders(3) })
        : json({}, { status: 502, headers: quotaHeaders(2) }), { token: 'secret' });
    await client.get('/a');
    await client.get('/a');
    expect(client.rateLimit()?.remaining).toBe(3);
    await expect(client.get('/b')).rejects.toMatchObject({ kind: 'server' });
    expect(client.rateLimit()?.remaining).toBe(0);
  });
});
