import { migrateLegacySnapshot, parseSnapshot, parseSnapshotFile, serializeSnapshots, type NetworkSnapshot } from '../domain/snapshots';
import { listKeys, readItem, readJson, writeItem } from './browserStorage';

// Logins cannot contain "_" in this position, so v2 keys never collide with legacy ones.
const PREFIX = 'whodisgit_snapshot_v2_';
const LEGACY_PREFIX = 'whodisgit_snapshot_';
const IMPORTED_KEY = 'whodisgit_imported_baselines_v2';

function importedBaselines(): NetworkSnapshot[] {
  const text = readItem(IMPORTED_KEY);
  if (text === null) return [];
  const parsed = parseSnapshotFile(text);
  return parsed.ok ? parsed.snapshots : [];
}

/**
 * Finds the baseline by user ID, so it survives a rename. Falls back to the 1.x
 * entry stored under the login, which is left in place to keep rollback possible.
 */
export function loadBaseline(userId: number, login: string): NetworkSnapshot | null {
  const imported = importedBaselines().find((snapshot) => snapshot.userId === userId);
  if (imported) return imported;
  const current = parseSnapshot(readJson(PREFIX + userId));
  if (current?.userId === userId) return current;
  return migrateLegacySnapshot(readJson(LEGACY_PREFIX + login.toLowerCase()));
}

/** Returns false when the browser refuses the write, for example when storage is full. */
export function saveBaseline(snapshot: NetworkSnapshot): boolean {
  if (snapshot.userId === null) return false;
  const imported = importedBaselines();
  if (imported.some((entry) => entry.userId === snapshot.userId)) {
    return importBaselines([snapshot]);
  }
  return writeItem(PREFIX + snapshot.userId, JSON.stringify(snapshot));
}

/** Store an entire validated v2 import in one atomic localStorage write. */
export function importBaselines(snapshots: NetworkSnapshot[]): boolean {
  if (snapshots.length === 0 || snapshots.some((snapshot) => snapshot.userId === null)) return false;
  const byId = new Map(importedBaselines().map((snapshot) => [snapshot.userId, snapshot]));
  for (const snapshot of snapshots) byId.set(snapshot.userId, snapshot);
  return writeItem(IMPORTED_KEY, serializeSnapshots([...byId.values()]));
}

export function listBaselines(): NetworkSnapshot[] {
  const snapshots = listKeys(PREFIX)
    .map((key) => {
      const snapshot = parseSnapshot(readJson(key));
      return snapshot && snapshot.userId !== null && key === PREFIX + snapshot.userId ? snapshot : null;
    })
    .filter((snapshot) => snapshot !== null);
  const byId = new Map(snapshots.map((snapshot) => [snapshot.userId, snapshot]));
  for (const imported of importedBaselines()) byId.set(imported.userId, imported);
  return [...byId.values()];
}

export const listLegacyBaselines = (): NetworkSnapshot[] =>
  listKeys(LEGACY_PREFIX)
    .filter((key) => !key.startsWith(PREFIX))
    .map((key) => {
      const snapshot = migrateLegacySnapshot(readJson(key));
      return snapshot && key === LEGACY_PREFIX + snapshot.login.toLowerCase() ? snapshot : null;
    })
    .filter((snapshot) => snapshot !== null);
