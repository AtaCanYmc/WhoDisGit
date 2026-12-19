// Deterministic, fictional data for design screenshots. No entry refers to a real GitHub account.
import '../prototypes/data.js';

const { owner, login, repos: REPOS } = globalThis.DEMO;
export const OWNER = owner;
export { login };
export const user = (id) => ({ id, login: login(id), avatar_url: `https://avatars.githubusercontent.com/u/${id}`, html_url: `https://github.com/${login(id)}` });
const range = (from, count) => Array.from({ length: count }, (_, index) => user(from + index));

// 248 followers (1-248), 186 following (137-322): 112 mutual, 136 fans, 74 not following back.
export const followers = range(1, 248);
export const following = range(137, 186);

export const repos = REPOS.map(([name, description, stars, forks, language, year, kind], index) => ({
  id: index + 1, name, full_name: `${OWNER}/${name}`, description, html_url: `https://github.com/${OWNER}/${name}`,
  stargazers_count: stars, forks_count: forks, language, fork: kind === 'fork', archived: kind === 'archived',
  created_at: `${year}-03-01T00:00:00Z`, updated_at: `${Math.min(year + 2, 2026)}-06-01T00:00:00Z`,
}));

export const profile = {
  ...user(9999), login: OWNER, name: 'Demo Cartographer', html_url: `https://github.com/${OWNER}`,
  bio: 'Fictional profile used for design work. Maps, clocks and small tools.', location: 'Nowhere, 0° N 0° E', company: null, blog: '',
  followers: followers.length, following: following.length, public_repos: repos.length, public_gists: 7, created_at: '2015-02-11T00:00:00Z',
};

const avatar = (id) => {
  const hue = ['#8a5a3c', '#4f7f78', '#6b6257', '#7a6a3a', '#54708a', '#8c4b3a'][id % 6];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${hue}"/><text x="20" y="26" font-family="sans-serif" font-size="16" fill="#fff" text-anchor="middle">${login(id)[0].toUpperCase()}</text></svg>`;
};

/** Answers every non-local request. `mode` selects a product state. */
export async function serveFakeGithub(page, mode = 'ok') {
  await page.route(/^https?:\/\/(?!localhost)/, async (route) => {
    const url = new URL(route.request().url());
    const remaining = mode === 'partial' ? 3 : 4000;
    const headers = {
      'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': '*',
      'x-ratelimit-remaining': String(mode === 'limited' ? 0 : remaining), 'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 1800),
    };
    if (url.hostname === 'avatars.githubusercontent.com') return route.fulfill({ contentType: 'image/svg+xml', body: avatar(Number(url.pathname.split('/').pop())) });
    if (url.hostname !== 'api.github.com') return route.abort();
    if (mode === 'broken') return route.fulfill({ headers, body: 'not JSON' });
    if (mode === 'limited') return route.fulfill({ status: 403, headers, json: { message: 'API rate limit exceeded' } });
    const [, , name, list] = url.pathname.split('/');
    if (name !== OWNER) return route.fulfill({ status: 404, headers, json: { message: 'Not Found' } });
    if (!list) return route.fulfill({ headers, json: profile });
    if (mode === 'loading' && url.searchParams.get('page') === '2') return undefined; // Never answers.
    const items = { followers, following, repos }[list];
    const current = Number(url.searchParams.get('page'));
    const last = Math.ceil(items.length / 100);
    const link = (target, rel) => `<https://api.github.com${url.pathname}?per_page=100&page=${target}>; rel="${rel}"`;
    if (current < last) headers.link = `${link(current + 1, 'next')}, ${link(last, 'last')}`;
    return route.fulfill({ headers, json: items.slice((current - 1) * 100, current * 100) });
  });
}
