import { createSnapshot, diffSnapshot, type SnapshotDiff } from '../../domain/snapshots';
import type { Analysis } from '../../services/github/analyzeProfile';
import { loadBaseline, saveBaseline } from '../../storage/snapshotStore';

export type BaselineStatus =
  | 'saved' // this analysis is the stored baseline
  | 'compared' // an earlier baseline exists and was left untouched
  | 'skipped_partial'
  | 'storage_failed';

export interface HistoryState {
  diff: SnapshotDiff | null;
  baseline: BaselineStatus;
}

export function storeAsBaseline({ profile, followers, following }: Analysis): BaselineStatus {
  const snapshot = createSnapshot(profile, followers, following);
  if (!snapshot) return 'skipped_partial';
  return saveBaseline(snapshot) ? 'saved' : 'storage_failed';
}

/** The first complete analysis becomes the baseline. Later ones compare against it. */
export function compareWithBaseline(analysis: Analysis): HistoryState {
  const previous = loadBaseline(analysis.profile.id, analysis.profile.login);
  if (!previous) return { diff: null, baseline: storeAsBaseline(analysis) };
  const diff = diffSnapshot(previous, analysis.followers);
  return { diff, baseline: diff ? 'compared' : 'skipped_partial' };
}
