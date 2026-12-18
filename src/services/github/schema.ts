import type { GithubRepo, GithubSimpleUser, GithubUser } from '../../types/github';
import { GithubApiError } from './errors';

type Fields = Record<string, unknown>;

const invalid = (): never => {
  throw new GithubApiError('invalid_response');
};

const fields = (value: unknown): Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Fields) : invalid();
const text = (value: unknown): string => (typeof value === 'string' ? value : invalid());
const count = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) ? value : invalid());
const optionalText = (value: unknown): string | null => (typeof value === 'string' ? value : null);

/** The parsers copy only the fields the app uses, so private fields never reach exports. */
export function parseSimpleUser(value: unknown): GithubSimpleUser {
  const user = fields(value);
  return { id: count(user.id), login: text(user.login), avatar_url: text(user.avatar_url), html_url: text(user.html_url) };
}

export function parseUser(value: unknown): GithubUser {
  const user = fields(value);
  return {
    ...parseSimpleUser(user),
    name: optionalText(user.name),
    bio: optionalText(user.bio),
    location: optionalText(user.location),
    company: optionalText(user.company),
    blog: optionalText(user.blog),
    followers: count(user.followers),
    following: count(user.following),
    public_repos: count(user.public_repos),
    public_gists: typeof user.public_gists === 'number' ? user.public_gists : 0,
    created_at: optionalText(user.created_at) ?? undefined,
    hireable: typeof user.hireable === 'boolean' ? user.hireable : null,
  };
}

export function parseRepo(value: unknown): GithubRepo {
  const repo = fields(value);
  return {
    id: count(repo.id),
    name: text(repo.name),
    full_name: optionalText(repo.full_name) ?? undefined,
    description: optionalText(repo.description),
    html_url: text(repo.html_url),
    stargazers_count: count(repo.stargazers_count),
    forks_count: typeof repo.forks_count === 'number' ? repo.forks_count : 0,
    language: optionalText(repo.language),
    fork: repo.fork === true,
    archived: repo.archived === true,
    created_at: optionalText(repo.created_at) ?? undefined,
    updated_at: optionalText(repo.updated_at) ?? undefined,
  };
}

export const parseList = <T>(value: unknown, parseItem: (item: unknown) => T): T[] =>
  Array.isArray(value) ? value.map(parseItem) : invalid();
