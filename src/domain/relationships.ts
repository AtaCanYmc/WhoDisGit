import type { GithubSimpleUser } from '../types/github';
import { isComplete, type Dataset } from './dataset';

export type Identity = Pick<GithubSimpleUser, 'id' | 'login'>;

const hasStableId = (user: Identity): boolean => Number.isSafeInteger(user.id) && user.id > 0;
const loginKey = (user: Identity): string => user.login.toLowerCase();

/**
 * Membership test by numeric GitHub ID. Logins can be renamed and later reused
 * by someone else, so they are compared only when either side has no valid ID.
 */
export function createIdentityMatcher(users: readonly Identity[]): (user: Identity) => boolean {
  const ids = new Set<number>();
  const allLogins = new Set<string>();
  const loginsWithoutId = new Set<string>();
  for (const user of users) {
    allLogins.add(loginKey(user));
    if (hasStableId(user)) ids.add(user.id);
    else loginsWithoutId.add(loginKey(user));
  }
  return (user) =>
    hasStableId(user) ? ids.has(user.id) || loginsWithoutId.has(loginKey(user)) : allLogins.has(loginKey(user));
}

/** Users in `a` that are not in `b`. */
export function difference<T extends Identity>(a: readonly T[], b: readonly Identity[]): T[] {
  const inB = createIdentityMatcher(b);
  return a.filter((user) => !inB(user));
}

export function intersection<T extends Identity>(a: readonly T[], b: readonly Identity[]): T[] {
  const inB = createIdentityMatcher(b);
  return a.filter(inB);
}

/** `null` means the answer cannot be known from the data collected. */
export interface Relationships {
  notFollowingBack: GithubSimpleUser[] | null;
  fans: GithubSimpleUser[] | null;
  mutuals: GithubSimpleUser[];
  /** False when more mutuals may exist than the ones listed. */
  mutualsComplete: boolean;
}

export function computeRelationships(
  followers: Dataset<GithubSimpleUser>,
  following: Dataset<GithubSimpleUser>,
): Relationships {
  return {
    // "X does not follow back" is only provable against every follower.
    notFollowingBack: isComplete(followers) ? difference(following.items, followers.items) : null,
    fans: isComplete(following) ? difference(followers.items, following.items) : null,
    mutuals: intersection(following.items, followers.items),
    mutualsComplete: isComplete(followers) && isComplete(following),
  };
}

export type SortOrder = 'asc' | 'desc';

export function filterAndSortUsers(users: readonly GithubSimpleUser[], search: string, order: SortOrder): GithubSimpleUser[] {
  const query = search.trim().toLowerCase();
  const direction = order === 'asc' ? 1 : -1;
  return users
    .filter((user) => user.login.toLowerCase().includes(query))
    .sort((a, b) => direction * a.login.toLowerCase().localeCompare(b.login.toLowerCase()));
}
