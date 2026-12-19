import type { GithubSimpleUser, GithubUser } from '../types/github';
import { isComplete, type Dataset } from './dataset';
import { difference, type Identity } from './relationships';

export const SNAPSHOT_VERSION = 2;
export const SNAPSHOT_FILE_FORMAT = 'whodisgit-snapshots';
export const MAX_IMPORT_BYTES = 20 * 1024 * 1024;

export interface NetworkSnapshot {
  version: typeof SNAPSHOT_VERSION;
  /** Null only for legacy baselines, which were keyed by login. */
  userId: number | null;
  login: string;
  capturedAt: string;
  /** Legacy baselines never recorded whether every page had been fetched. */
  completeness: 'complete' | 'unknown';
  /** Added to v2 after strict count verification was introduced. */
  verifiedCounts?: true;
  followers: Identity[];
  following: Identity[];
}

export interface SnapshotDiff {
  previousCapturedAt: string;
  newFollowers: GithubSimpleUser[];
  lostFollowers: GithubSimpleUser[];
  /** False when the baseline may have missed people, which inflates "new". */
  baselineVerified: boolean;
}

export const isValidLogin = (value: unknown): value is string =>
  // Trailing hyphens, doubled hyphens and "_shortcode" exist on real legacy and enterprise accounts.
  typeof value === 'string' && /^[a-z\d][a-z\d_-]{0,99}$/i.test(value);

/** Snapshots store only id and login; public URLs are derived from them. */
export const toSimpleUser = ({ id, login }: Identity): GithubSimpleUser => ({
  id,
  login,
  avatar_url: id > 0 ? `https://avatars.githubusercontent.com/u/${id}?v=4` : `https://avatars.githubusercontent.com/${login}`,
  html_url: `https://github.com/${login}`,
});

const toIdentity = ({ id, login }: Identity): Identity => ({ id, login });

/** Returns null when either list is partial: an incomplete list must never become a baseline. */
export function createSnapshot(
  profile: Pick<GithubUser, 'id' | 'login'>,
  followers: Dataset<GithubSimpleUser>,
  following: Dataset<GithubSimpleUser>,
): NetworkSnapshot | null {
  if (!isComplete(followers) || !isComplete(following)) return null;
  return {
    version: SNAPSHOT_VERSION,
    userId: profile.id,
    login: profile.login,
    capturedAt: followers.collectedAt,
    completeness: 'complete',
    verifiedCounts: true,
    followers: followers.items.map(toIdentity),
    following: following.items.map(toIdentity),
  };
}

/** Returns null when the current follower list is partial, since absences would look like losses. */
export function diffSnapshot(previous: NetworkSnapshot, followers: Dataset<GithubSimpleUser>): SnapshotDiff | null {
  if (!isComplete(followers)) return null;
  return {
    previousCapturedAt: previous.capturedAt,
    newFollowers: difference(followers.items, previous.followers),
    lostFollowers: difference(previous.followers, followers.items).map(toSimpleUser),
    baselineVerified: previous.completeness === 'complete' && previous.verifiedCounts === true,
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isUserId = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) > 0;

function parseIdentities(value: unknown): Identity[] | null {
  if (!Array.isArray(value)) return null;
  const users: Identity[] = [];
  for (const item of value) {
    if (!isRecord(item) || !isValidLogin(item.login)) return null;
    users.push({ id: isUserId(item.id) ? item.id : 0, login: item.login });
  }
  return users;
}

const parseTimestamp = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

/** Validates untrusted data and copies only known fields, so nothing extra can ride along. */
export function parseSnapshot(value: unknown): NetworkSnapshot | null {
  if (!isRecord(value) || value.version !== SNAPSHOT_VERSION || !isValidLogin(value.login)) return null;
  const { userId, completeness } = value;
  if (userId !== null && !isUserId(userId)) return null;
  if (completeness !== 'complete' && completeness !== 'unknown') return null;
  const capturedAt = parseTimestamp(value.capturedAt);
  const followers = parseIdentities(value.followers);
  const following = parseIdentities(value.following);
  if (!capturedAt || !followers || !following) return null;
  return { version: SNAPSHOT_VERSION, userId, login: value.login, capturedAt, completeness, followers, following, ...(value.verifiedCounts === true && completeness === 'complete' ? { verifiedCounts: true as const } : {}) };
}

/** Converts the unversioned 1.x baseline ({ timestamp, username, followers, following }). */
export function migrateLegacySnapshot(value: unknown): NetworkSnapshot | null {
  if (!isRecord(value)) return null;
  return parseSnapshot({
    version: SNAPSHOT_VERSION,
    userId: null,
    login: value.username,
    capturedAt: value.timestamp,
    completeness: 'unknown',
    followers: value.followers,
    following: value.following,
  });
}

export function serializeSnapshots(snapshots: readonly NetworkSnapshot[]): string {
  return JSON.stringify({ format: SNAPSHOT_FILE_FORMAT, version: SNAPSHOT_VERSION, snapshots });
}

export type SnapshotImport =
  | { ok: true; snapshots: NetworkSnapshot[] }
  | { ok: false; reason: 'too_large' | 'invalid' };

/** All-or-nothing: one bad entry rejects the file. Imports need a user ID so they can be stored. */
export function parseSnapshotFile(text: string): SnapshotImport {
  if (text.length > MAX_IMPORT_BYTES) return { ok: false, reason: 'too_large' };
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'invalid' };
  }
  if (!isRecord(data) || data.format !== SNAPSHOT_FILE_FORMAT || data.version !== SNAPSHOT_VERSION || !Array.isArray(data.snapshots)) {
    return { ok: false, reason: 'invalid' };
  }
  const snapshots = data.snapshots.map(parseSnapshot);
  if (snapshots.length === 0 || !snapshots.every((s) => s !== null && s.userId !== null)) return { ok: false, reason: 'invalid' };
  const valid = snapshots.filter((s) => s !== null);
  if (new Set(valid.map(({ userId }) => userId)).size !== valid.length) return { ok: false, reason: 'invalid' };
  return { ok: true, snapshots: valid };
}
