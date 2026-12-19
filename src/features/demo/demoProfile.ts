import { createDataset } from '../../domain/dataset';
import type { SnapshotDiff } from '../../domain/snapshots';
import type { Analysis } from '../../services/github/analyzeProfile';
import type { GithubRepo, GithubSimpleUser } from '../../types/github';

/**
 * A fictional profile. It has no links and no remote images, because a made-up name could belong to a real account
 * and opening the demo must not send a request.
 */
const HEADS = ['orbit', 'lumen', 'cairn', 'ferro', 'quill', 'basalt', 'tidal', 'ember', 'sable', 'nadir', 'umbra', 'cobalt', 'argon', 'fathom', 'lichen', 'onyx'];
const TAILS = ['wright', 'loop', 'stack', 'field', 'byte', 'works', 'craft', 'lane', 'forge', 'script', 'node', 'mark'];
const AVATAR_COLORS = ['#8A5A3C', '#4F7F78', '#6B6257', '#7A6A3A', '#54708A', '#8C4B3A'];

const avatar = (id: number, letter: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${AVATAR_COLORS[id % AVATAR_COLORS.length]}"/><text x="20" y="26" font-family="sans-serif" font-size="16" fill="#fff" text-anchor="middle">${letter}</text></svg>`,
  )}`;

function demoUser(id: number): GithubSimpleUser {
  const login = `${HEADS[(id * 7) % HEADS.length]}-${TAILS[(id * 5) % TAILS.length]}-${id}`;
  return { id, login, avatar_url: avatar(id, login[0].toUpperCase()), html_url: '' };
}
const demoUsers = (from: number, to: number): GithubSimpleUser[] => Array.from({ length: to - from + 1 }, (_, index) => demoUser(from + index));

const REPOS: [name: string, description: string | null, stars: number, forks: number, language: string | null, year: number, kind?: 'fork' | 'archived'][] = [
  ['meridian', 'Plots great-circle routes on static maps.', 1284, 96, 'TypeScript', 2021],
  ['tidepool', 'A small event store for offline-first apps.', 642, 51, 'Rust', 2022],
  ['dotfiles', null, 38, 4, 'Shell', 2017],
  ['sextant', 'Command line helper for reading star charts and correcting clock drift.', 311, 22, 'Go', 2020],
  ['loom-forms', 'Accessible form primitives without a framework.', 207, 18, 'TypeScript', 2023],
  ['almanac', 'Calendar arithmetic with exact rational days.', 96, 9, 'Python', 2019],
  ['react-atlas-fork', 'Kept to test an upstream patch.', 0, 0, 'JavaScript', 2022, 'fork'],
  ['old-observatory', 'First website. Kept for sentimental reasons.', 12, 2, 'HTML', 2015, 'archived'],
  ['parallax', 'Depth estimation experiments.', 74, 11, 'Python', 2024],
  ['contour', 'Marching squares in 200 lines.', 158, 14, 'TypeScript', 2024],
  ['ephemeris', 'Planet positions for any date.', 421, 37, 'Rust', 2018],
  ['notes', null, 3, 0, null, 2016],
];

const COLLECTED_AT = '2026-12-19T09:00:00.000Z';
const complete = <T>(items: T[]) => createDataset({ items, reachedEnd: true, expectedCount: items.length, collectedAt: COLLECTED_AT });

// 248 followers and 186 followed accounts share the 112 IDs from 137 to 248.
const followers = demoUsers(1, 248);
const following = demoUsers(137, 322);
const repos = REPOS.map(
  ([name, description, stars, forks, language, year, kind], index): GithubRepo => ({
    id: index + 1,
    name,
    description,
    html_url: '',
    stargazers_count: stars,
    forks_count: forks,
    language,
    fork: kind === 'fork',
    archived: kind === 'archived',
    created_at: `${year}-03-01T00:00:00Z`,
    updated_at: `${Math.min(year + 2, 2026)}-06-01T00:00:00Z`,
    pushed_at: `${Math.min(year + 2, 2026)}-05-${String(index + 10)}T00:00:00Z`,
  }),
);

export const demoAnalysis: Analysis = {
  profile: {
    id: 9999,
    login: 'demo-cartographer',
    avatar_url: avatar(9999, 'D'),
    html_url: '',
    name: 'Demo Cartographer',
    bio: null,
    location: null,
    company: null,
    blog: null,
    followers: followers.length,
    following: following.length,
    public_repos: repos.length,
    public_gists: 7,
    created_at: '2015-02-11T00:00:00Z',
  },
  profileCollectedAt: COLLECTED_AT,
  followers: complete(followers),
  following: complete(following),
  repos: complete(repos),
  rateLimitResetAt: null,
};

export const demoDiff: SnapshotDiff = {
  previousCapturedAt: '2026-11-02T09:00:00.000Z',
  newFollowers: [12, 90, 201].map(demoUser),
  lostFollowers: [401, 406].map(demoUser),
  baselineVerified: true,
};
