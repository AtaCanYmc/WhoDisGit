import { migrateLegacySnapshot, parseSnapshot, type NetworkSnapshot } from '../domain/snapshots';
import { listKeys, readJson, writeItem } from './browserStorage';

// Logins cannot contain "_" in this position, so v2 keys never collide with legacy ones.
const PREFIX = 'whodisgit_snapshot_v2_';
const LEGACY_PREFIX = 'whodisgit_snapshot_';

/**
 * Finds the baseline by user ID, so it survives a rename. Falls back to the 1.x
 * entry stored under the login, which is left in place to keep rollback possible.
 */
export function loadBaseline(userId: number, login: string): NetworkSnapshot | null {
  const current = parseSnapshot(readJson(PREFIX + userId));
  if (current?.userId === userId) return current;
  return migrateLegacySnapshot(readJson(LEGACY_PREFIX + login.toLowerCase()));
}

/** Returns false when the browser refuses the write, for example when storage is full. */
export const saveBaseline = (snapshot: NetworkSnapshot): boolean =>
  snapshot.userId !== null && writeItem(PREFIX + snapshot.userId, JSON.stringify(snapshot));

export const listBaselines = (): NetworkSnapshot[] =>
  listKeys(PREFIX)
    .map((key) => {
      const snapshot = parseSnapshot(readJson(key));
      return snapshot && snapshot.userId !== null && key === PREFIX + snapshot.userId ? snapshot : null;
    })
    .filter((snapshot) => snapshot !== null);

export const listLegacyBaselines = (): NetworkSnapshot[] =>
  listKeys(LEGACY_PREFIX)
    .filter((key) => !key.startsWith(PREFIX))
    .map((key) => {
      const snapshot = migrateLegacySnapshot(readJson(key));
      return snapshot && key === LEGACY_PREFIX + snapshot.login.toLowerCase() ? snapshot : null;
    })
    .filter((snapshot) => snapshot !== null);
