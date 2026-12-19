import type { Dataset, DatasetWarning } from './dataset';
import type { Identity } from './relationships';

export const HISTORY_VERSION = 1;
export const HISTORY_FORMAT = 'whodisgit-history';
export const MAX_HISTORY_BYTES = 25 * 1024 * 1024;
export const MAX_HISTORY_PER_SUBJECT = 30;
export const MAX_HISTORY_RECORDS = 5_000;

/** Legacy records without a verified owner use an isolated login key. */
export type HistorySubject = number | `legacy:${string}`;

export interface HistoryDataset<T> {
  items: T[];
  expectedCount: number | null;
  collectedAt: string;
  reachedEnd: boolean | null;
  confidence: Dataset<unknown>['confidence'];
  warnings: DatasetWarning[];
}

export interface RepositoryObservation {
  id: number;
  name: string;
  stars: number;
  forks: number | null;
  language: string | null;
  fork: boolean | null;
  archived: boolean | null;
  createdAt: string | null;
}

export interface HistoryObservation {
  version: typeof HISTORY_VERSION;
  subjectId: HistorySubject;
  login: string;
  captureId: string;
  capturedAt: string;
  origin: 'live' | 'v2' | 'legacy';
  profile: { followers: number; following: number; publicRepos: number; collectedAt: string } | null;
  followers: HistoryDataset<Identity>;
  following: HistoryDataset<Identity>;
  repos: HistoryDataset<RepositoryObservation> | null;
}

export interface HistoryBaseline {
  subjectId: HistorySubject;
  captureId: string;
}

export interface HistoryData {
  observations: HistoryObservation[];
  baselines: HistoryBaseline[];
}

export const newestFirst = (observations: readonly HistoryObservation[]): HistoryObservation[] =>
  [...observations].sort((a, b) => b.capturedAt.localeCompare(a.capturedAt) || b.captureId.localeCompare(a.captureId));

/** What goes when only the newest observations stay. The baseline always stays. */
export const olderThanNewest = (observations: readonly HistoryObservation[], keep: number, baselineId: string | null): HistoryObservation[] =>
  newestFirst(observations).slice(keep).filter(({ captureId }) => captureId !== baselineId);

export function serializeHistory(data: HistoryData): string {
  return JSON.stringify({ format: HISTORY_FORMAT, version: HISTORY_VERSION, observations: data.observations, baselines: data.baselines });
}
