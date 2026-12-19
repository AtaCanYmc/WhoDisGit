import { HISTORY_VERSION, serializeHistory, type HistoryDataset, type HistoryObservation } from '../domain/history';
import type { Dataset } from '../domain/dataset';
import type { Analysis } from '../services/github/analyzeProfile';
import { writeHistory } from './historyDatabase';
import { baselineMigrationData, parseHistoryFile } from './historyFile';

export { clearHistory, readHistory, writeHistory } from './historyDatabase';
export { parseHistoryFile, serializeHistory } from './historyFile';

function collection<T, R>(dataset: Dataset<T>, project: (item: T) => R): HistoryDataset<R> {
  return {
    items: dataset.items.map(project), expectedCount: dataset.expectedCount, collectedAt: dataset.collectedAt,
    reachedEnd: dataset.reachedEnd, confidence: dataset.confidence, warnings: dataset.warnings,
  };
}

export function historyObservation(analysis: Analysis): HistoryObservation {
  const { profile, profileCollectedAt, followers, following, repos } = analysis;
  const capturedAt = [profileCollectedAt, followers.collectedAt, following.collectedAt, repos.collectedAt].sort().at(-1)!;
  return {
    version: HISTORY_VERSION, subjectId: profile.id, login: profile.login,
    captureId: `live:${profileCollectedAt}:${capturedAt}`, capturedAt, origin: 'live',
    profile: { followers: profile.followers, following: profile.following, publicRepos: profile.public_repos, collectedAt: profileCollectedAt },
    followers: collection(followers, ({ id, login }) => ({ id, login })),
    following: collection(following, ({ id, login }) => ({ id, login })),
    repos: collection(repos, (repo) => ({
      id: repo.id, name: repo.name, stars: repo.stargazers_count, forks: repo.forks_count ?? null,
      language: repo.language ?? null, fork: repo.fork ?? null, archived: repo.archived ?? null,
      createdAt: repo.created_at ? new Date(repo.created_at).toISOString() : null,
    })),
  };
}

/** Explicit capture also migrates compatible fixed baselines in the same transaction. */
export async function captureHistory(analysis: Analysis): Promise<void> {
  const current = historyObservation(analysis);
  const migration = baselineMigrationData();
  const baselines = migration.baselines.some((baseline) => baseline.subjectId === current.subjectId)
    ? migration.baselines
    : [...migration.baselines, { subjectId: current.subjectId, captureId: current.captureId }];
  const parsed = parseHistoryFile(serializeHistory({ observations: [...migration.observations, current], baselines }));
  if (!parsed.ok) throw new DOMException('Invalid observation or capacity reached.', parsed.reason === 'too_large' ? 'QuotaExceededError' : 'DataError');
  await writeHistory(parsed.data, { keepExistingPins: true });
}
