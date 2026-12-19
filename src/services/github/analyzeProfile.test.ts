import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { computeRelationships } from '../../domain/relationships';
import { createSnapshot } from '../../domain/snapshots';
import { API, githubHandlers, makeRepo, makeUsers, pageResponse, quotaHeaders, RESET_AT, type Account } from '../../test/fakeGithub';
import { analyzeProfile, type AnalysisProgress } from './analyzeProfile';
import { planRequests } from './budget';
import { createGithubClient } from './client';
import { fetchAllPages } from './pagination';
import { parseList, parseRepo, parseSimpleUser, parseUser } from './schema';

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const client = () => createGithubClient({ sleep: async () => {} });

function serve(account: Account): string[] {
  const log: string[] = [];
  server.use(...githubHandlers(account, log));
  return log;
}

describe('analyzeProfile', () => {
  it('spends a single request on an empty profile', async () => {
    const log = serve({ login: 'empty' });
    const analysis = await analyzeProfile(client(), 'empty');
    expect(log).toEqual(['profile']);
    for (const dataset of [analysis.followers, analysis.following, analysis.repos]) {
      expect(dataset).toMatchObject({ status: 'complete', fetchedCount: 0, warnings: [] });
    }
  });

  it('reads every page of a large network exactly once, in order', async () => {
    const log = serve({ login: 'big', followers: makeUsers(1, 2350), following: makeUsers(2001, 450) });
    const analysis = await analyzeProfile(client(), 'big');
    expect(analysis.followers).toMatchObject({ status: 'complete', fetchedCount: 2350, expectedCount: 2350 });
    expect(analysis.followers.items.map((user) => user.id)).toEqual(makeUsers(1, 2350).map((user) => user.id));
    expect(log).toHaveLength(1 + 24 + 5);
    expect(new Set(log).size).toBe(log.length);
    expect(computeRelationships(analysis.followers, analysis.following).notFollowingBack).toHaveLength(100);
  });

  it('is not capped at 500 repositories', async () => {
    serve({ login: 'prolific', repos: Array.from({ length: 730 }, (_, index) => makeRepo(index + 1)) });
    const { repos } = await analyzeProfile(client(), 'prolific');
    expect(repos).toMatchObject({ status: 'complete', fetchedCount: 730 });
  });

  it('uses the canonical login when the typed case differs', async () => {
    serve({ login: 'OctoCat', followers: makeUsers(1, 1) });
    const { profile, followers } = await analyzeProfile(client(), 'octocat');
    expect(profile.login).toBe('OctoCat');
    expect(followers.fetchedCount).toBe(1);
  });

  it('rejects for an unknown user', async () => {
    serve({ login: 'someone' });
    await expect(analyzeProfile(client(), 'nobody')).rejects.toMatchObject({ kind: 'not_found' });
  });

  it('does not stop at a short page while GitHub reports a next one', async () => {
    serve({ login: 'octo', profile: { followers: 3 } });
    const pages = [makeUsers(1, 1), makeUsers(2, 2)];
    server.use(
      http.get(`${API}/users/octo/followers`, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'));
        const next = page === 1 ? { link: `<${API}/user/1/followers?per_page=100&page=2>; rel="next"` } : undefined;
        return HttpResponse.json(pages[page - 1], { headers: next });
      }),
      http.get(`${API}/user/1/followers`, () => HttpResponse.json(pages[1])),
    );
    expect((await analyzeProfile(client(), 'octo')).followers).toMatchObject({ status: 'complete', fetchedCount: 3 });
  });

  it('keeps pages read before a rate limit, marks them partial and blocks the snapshot', async () => {
    serve({ login: 'octo', followers: makeUsers(1, 300), following: makeUsers(1, 1) });
    server.use(
      http.get(`${API}/users/octo/followers`, ({ request }) =>
        request.url.endsWith('page=1')
          ? pageResponse(request.url, makeUsers(1, 300))
          : HttpResponse.json({}, { status: 403, headers: quotaHeaders(0) }),
      ),
    );
    const analysis = await analyzeProfile(client(), 'octo');
    expect(analysis.followers).toMatchObject({ status: 'partial', fetchedCount: 100, warnings: [{ kind: 'request_failed', reason: 'rate_limited' }] });
    expect(analysis.rateLimitResetAt).toBe(RESET_AT);
    expect(computeRelationships(analysis.followers, analysis.following).notFollowingBack).toBeNull();
    expect(createSnapshot(analysis.profile, analysis.followers, analysis.following)).toBeNull();
  });

  it('reports repository failures instead of showing zero', async () => {
    serve({ login: 'octo', repos: [makeRepo(1)] });
    server.use(http.get(`${API}/users/octo/repos`, () => HttpResponse.json({}, { status: 500 })));
    const { repos, followers, rateLimitResetAt } = await analyzeProfile(client(), 'octo');
    expect(repos).toMatchObject({ status: 'partial', fetchedCount: 0, expectedCount: 1, warnings: [{ kind: 'request_failed', reason: 'server' }] });
    expect(followers.status).toBe('complete');
    expect(rateLimitResetAt).toBeNull();
  });

  it('does not start a follower list the quota cannot finish', async () => {
    const log = serve({ login: 'huge', profile: { followers: 300_000 }, following: makeUsers(1, 5), repos: [makeRepo(1)], remaining: 58 });
    const analysis = await analyzeProfile(client(), 'huge');
    expect(log.sort()).toEqual(['following?page=1', 'profile', 'repos?page=1']);
    expect(analysis.followers).toMatchObject({
      status: 'partial',
      fetchedCount: 0,
      expectedCount: 300_000,
      warnings: [{ kind: 'budget_exceeded', requiredRequests: 3000, availableRequests: 58 }],
    });
    expect(analysis.rateLimitResetAt).toBe(RESET_AT);
  });

  it('reports page progress', async () => {
    serve({ login: 'octo', followers: makeUsers(1, 250) });
    const seen: AnalysisProgress[] = [];
    await analyzeProfile(client(), 'octo', { onProgress: (progress) => seen.push(progress) });
    expect(seen[0]).toEqual({ stage: 'profile' });
    expect(seen.at(-1)).toMatchObject({ pages: { followers: { done: 3, total: 3 } } });
  });

  it('rejects promptly when cancelled mid-run', async () => {
    serve({ login: 'octo', followers: makeUsers(1, 900) });
    const controller = new AbortController();
    const run = analyzeProfile(client(), 'octo', {
      signal: controller.signal,
      onProgress: (progress) => {
        if (progress.stage === 'lists' && progress.pages.followers.done === 1) controller.abort();
      },
    });
    await expect(run).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('fetchAllPages', () => {
  const fake = (get: (url: string) => { data: unknown; links: { next?: string; last?: string } }) => ({
    get: async (url: string) => get(url),
    rateLimit: () => null,
  });
  it.each([5000, 8])('reports progress that never goes back, and only for lists it requests (quota %i)', async (remaining) => {
    server.use(...githubHandlers({ id: 1, login: 'big', followers: makeUsers(1, 650), following: makeUsers(5000, 320), repos: [], remaining }));
    const shares: number[] = [];
    let last: Extract<AnalysisProgress, { stage: 'lists' }> | null = null;
    await analyzeProfile(createGithubClient({ token: '' }), 'big', {
      onProgress: (progress) => {
        if (progress.stage !== 'lists') return;
        last = progress;
        const all = Object.values(progress.pages);
        shares.push(all.reduce((sum, page) => sum + page.done, 0) / all.reduce((sum, page) => sum + page.total, 0));
      },
    });
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
    expect(shares.at(-1)).toBe(1);
    expect(last).toMatchObject({ pages: { following: remaining === 8 ? { done: 0, total: 0 } : { done: 4, total: 4 } } });
  });

  it('drops users repeated because the list shifted between pages', async () => {
    const result = await fetchAllPages(
      fake((url) =>
        url.includes('page=2')
          ? { data: makeUsers(100, 3), links: {} }
          : { data: makeUsers(1, 100), links: { next: `${API}/x?page=2`, last: `${API}/x?page=2` } },
      ),
      '/x',
      { parseItem: parseSimpleUser },
    );
    expect(result.items).toHaveLength(102);
    expect(result.reachedEnd).toBe(true);
  });
  it('stops at the page budget and says the end was not reached', async () => {
    const result = await fetchAllPages(fake(() => ({ data: [], links: { next: `${API}/x?page=2`, last: `${API}/x?page=9` } })), '/x', {
      parseItem: parseSimpleUser,
      maxPages: 1,
    });
    expect(result).toMatchObject({ reachedEnd: false, error: null, totalPages: 9 });
  });
  it('lets programming errors surface', async () => {
    const broken = fake(() => {
      throw new RangeError('bug');
    });
    await expect(fetchAllPages(broken, '/x', { parseItem: parseSimpleUser })).rejects.toThrow('bug');
  });
});

describe('planRequests', () => {
  const pages = (remaining: number | null) => {
    const plan = planRequests({ followers: 1000, following: 100, repos: 500 }, remaining);
    return [plan.followers.allowedPages, plan.following.allowedPages, plan.repos.allowedPages];
  };
  it('grants everything plus a spare page when the quota is ample', () => expect(pages(5000)).toEqual([11, 2, 6]));
  it('does not limit anything when the quota is unknown', () => expect(pages(null)).toEqual([Infinity, Infinity, Infinity]));
  it('gives repositories whatever is left', () => expect(pages(15)).toEqual([11, 2, 2]));
  it('skips a list that cannot finish', () => expect(pages(5)).toEqual([0, 2, 3]));
  it('grants nothing on an empty quota', () => expect(pages(0)).toEqual([0, 0, 0]));
});

describe('schema', () => {
  it('copies only public fields', () => {
    const user = parseUser({ ...makeUsers(1, 1)[0], followers: 1, following: 2, public_repos: 3, plan: { name: 'pro' }, private_gists: 9 });
    expect(user).not.toHaveProperty('plan');
    expect(user).not.toHaveProperty('private_gists');
    expect(user).toMatchObject({ name: undefined, public_gists: undefined, hireable: null });
    // Only null means that the owner left the field empty.
    expect(parseUser({ ...makeUsers(1, 1)[0], followers: 1, following: 2, public_repos: 3, name: null, bio: 'Hi' })).toMatchObject({ name: null, bio: 'Hi', company: undefined });
  });
  it('rejects malformed payloads', () => {
    for (const parse of [() => parseUser({ id: 1 }), () => parseRepo(null), () => parseSimpleUser([]), () => parseList({}, parseRepo)]) {
      expect(parse).toThrow('invalid_response');
    }
  });
  it('fills optional repository fields', () => {
    expect(parseRepo({ id: 1, name: 'a', html_url: 'x', stargazers_count: 0 })).toMatchObject({ forks_count: undefined, language: null, fork: undefined });
  });
  it('preserves real zero and false, and rejects invalid optional fields', () => {
    const base = { id: 1, name: 'a', html_url: 'x', stargazers_count: 0 };
    expect(parseRepo({ ...base, forks_count: 0, fork: false, archived: false })).toMatchObject({ forks_count: 0, fork: false, archived: false });
    expect(parseRepo({ ...base, forks_count: -1, fork: 'false', archived: 1, created_at: 'bad' })).toMatchObject({ forks_count: undefined, fork: undefined, archived: undefined, created_at: undefined });
    expect(() => parseRepo({ ...base, stargazers_count: -1 })).toThrow();
  });

});
