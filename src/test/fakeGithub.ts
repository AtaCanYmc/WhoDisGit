import { http, HttpResponse, type HttpHandler } from 'msw';
import type { GithubRepo, GithubSimpleUser } from '../types/github';

export const API = 'https://api.github.com';

export const makeUser = (id: number, login = `user${id}`): GithubSimpleUser => ({
  id,
  login,
  avatar_url: `https://avatars.githubusercontent.com/u/${id}?v=4`,
  html_url: `https://github.com/${login}`,
});

export const makeUsers = (from: number, count: number): GithubSimpleUser[] =>
  Array.from({ length: count }, (_, index) => makeUser(from + index));

export const makeRepo = (id: number, overrides: Partial<GithubRepo> = {}): GithubRepo => ({
  id,
  name: `repo${id}`,
  full_name: `octo/repo${id}`,
  description: null,
  html_url: `https://github.com/octo/repo${id}`,
  stargazers_count: 1,
  forks_count: 0,
  language: 'TypeScript',
  fork: false,
  archived: false,
  created_at: '2020-06-01T00:00:00Z',
  updated_at: '2024-06-01T00:00:00Z',
  ...overrides,
});

export interface Account {
  id?: number;
  login: string;
  followers?: GithubSimpleUser[];
  following?: GithubSimpleUser[];
  repos?: GithubRepo[];
  /** Overrides for the profile response, for example a wrong follower count. */
  profile?: Record<string, unknown>;
  remaining?: number;
}

export const RESET_AT = 4_102_444_800; // 2100-01-01

export const quotaHeaders = (remaining: number): Record<string, string> => ({
  'x-ratelimit-remaining': String(remaining),
  'x-ratelimit-reset': String(RESET_AT),
});

/** Serves one list page with the Link header GitHub would send. */
export function pageResponse(requestUrl: string, items: unknown[], remaining = 4000): HttpResponse<string> {
  const url = new URL(requestUrl);
  const page = Number(url.searchParams.get('page'));
  const size = Number(url.searchParams.get('per_page'));
  const last = Math.max(1, Math.ceil(items.length / size));
  const link = (target: number, rel: string): string => {
    const next = new URL(url);
    next.searchParams.set('page', String(target));
    return `<${next.href}>; rel="${rel}"`;
  };
  return new HttpResponse(JSON.stringify(items.slice((page - 1) * size, page * size)), {
    headers: { ...quotaHeaders(remaining), ...(page < last ? { link: `${link(page + 1, 'next')}, ${link(last, 'last')}` } : {}) },
  });
}

/** `log` collects each request path so tests can assert on API usage. */
export function githubHandlers(account: Account, log: string[] = []): HttpHandler[] {
  const { id = 1, login, followers = [], following = [], repos = [], profile, remaining = 4000 } = account;
  const list = (name: string, items: unknown[]): HttpHandler =>
    http.get(`${API}/users/${login}/${name}`, ({ request }) => {
      log.push(`${name}?page=${new URL(request.url).searchParams.get('page')}`);
      return pageResponse(request.url, items, remaining);
    });
  return [
    http.get(`${API}/users/:login`, ({ params }) => {
      if (String(params.login).toLowerCase() !== login.toLowerCase()) {
        return HttpResponse.json({ message: 'Not Found' }, { status: 404, headers: quotaHeaders(remaining) });
      }
      log.push('profile');
      return HttpResponse.json(
        {
          ...makeUser(id, login),
          name: null,
          followers: followers.length,
          following: following.length,
          public_repos: repos.length,
          public_gists: 0,
          created_at: '2015-01-01T00:00:00Z',
          ...profile,
        },
        { headers: quotaHeaders(remaining) },
      );
    }),
    list('followers', followers),
    list('following', following),
    list('repos', repos),
  ];
}
