import type { GithubRepo, GithubSimpleUser, GithubUser } from '../../types/github';
import { GithubApiError } from './errors';

type Fields = Record<string, unknown>;

const invalid = (): never => {
  throw new GithubApiError('invalid_response');
};

const fields = (value: unknown): Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Fields) : invalid();
const text = (value: unknown): string => (typeof value === 'string' ? value : invalid());
const optionalCount = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : undefined;
const count = (value: unknown): number => optionalCount(value) ?? invalid();
const id = (value: unknown): number => count(value) || invalid();
const optionalBoolean = (value: unknown): boolean | undefined => typeof value === 'boolean' ? value : undefined;
const optionalDate = (value: unknown): string | undefined =>
  typeof value === 'string' && Number.isFinite(Date.parse(value)) ? value : undefined;
const optionalText = (value: unknown): string | null => (typeof value === 'string' ? value : null);
/** A field that is missing stays undefined, because only null means that the owner left it empty. */
const profileText = (value: unknown): string | null | undefined => (value === undefined ? undefined : optionalText(value));

/** The parsers copy only the fields the app uses, so private fields never reach exports. */
export function parseSimpleUser(value: unknown): GithubSimpleUser {
  const user = fields(value);
  return { id: id(user.id), login: text(user.login), avatar_url: text(user.avatar_url), html_url: text(user.html_url) };
}

export function parseUser(value: unknown): GithubUser {
  const user = fields(value);
  return {
    ...parseSimpleUser(user),
    name: profileText(user.name),
    bio: profileText(user.bio),
    location: profileText(user.location),
    company: profileText(user.company),
    blog: profileText(user.blog),
    followers: count(user.followers),
    following: count(user.following),
    public_repos: count(user.public_repos),
    public_gists: optionalCount(user.public_gists),
    created_at: optionalDate(user.created_at),
    hireable: typeof user.hireable === 'boolean' ? user.hireable : null,
  };
}

export function parseRepo(value: unknown): GithubRepo {
  const repo = fields(value);
  return {
    id: id(repo.id),
    name: text(repo.name),
    full_name: optionalText(repo.full_name) ?? undefined,
    description: optionalText(repo.description),
    html_url: text(repo.html_url),
    stargazers_count: count(repo.stargazers_count),
    forks_count: optionalCount(repo.forks_count),
    language: optionalText(repo.language),
    fork: optionalBoolean(repo.fork),
    archived: optionalBoolean(repo.archived),
    created_at: optionalDate(repo.created_at),
    updated_at: optionalDate(repo.updated_at),
    pushed_at: optionalDate(repo.pushed_at),
  };
}

export const parseList = <T>(value: unknown, parseItem: (item: unknown) => T): T[] =>
  Array.isArray(value) ? value.map(parseItem) : invalid();
