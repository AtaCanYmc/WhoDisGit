import { HISTORY_VERSION, serializeHistory, type HistoryData, type HistoryDataset, type HistoryObservation, type HistorySubject } from '../domain/history';
import type { Dataset } from '../domain/dataset';
import type { Analysis } from '../services/github/analyzeProfile';
import { readSubjectHistory, writeHistory } from './historyDatabase';
import { baselineMigrationData, parseHistoryFile } from './historyFile';

export { clearHistory, deleteObservations, pinBaseline, readHistory, readSubjectHistory, writeHistory } from './historyDatabase';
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

/**
 * The first capture of an account also copies its older fixed baseline. Later ones do not, so that an observation
 * the user has deleted stays deleted.
 */
export async function captureHistory(analysis: Analysis): Promise<void> {
  const current = historyObservation(analysis);
  const { subjectId, captureId } = current;
  let data: HistoryData = { observations: [current], baselines: [] };
  if ((await readSubjectHistory(subjectId)).observations.length === 0) {
    const migration = baselineMigrationData();
    const isOwn = (id: HistorySubject): boolean => id === subjectId || id === `legacy:${current.login.toLowerCase()}`;
    // A baseline that this analysis has just created has nothing to add.
    const copied = migration.observations.filter((item) => isOwn(item.subjectId) && item.capturedAt !== analysis.followers.collectedAt);
    const baselines = copied.map((item) => ({ subjectId: item.subjectId, captureId: item.captureId }));
    if (!copied.some((item) => item.subjectId === subjectId)) baselines.push({ subjectId, captureId });
    data = { observations: [...copied, current], baselines };
  }
  const parsed = parseHistoryFile(serializeHistory(data));
  if (!parsed.ok) throw new DOMException('Invalid observation or capacity reached.', parsed.reason === 'too_large' ? 'QuotaExceededError' : 'DataError');
  await writeHistory(parsed.data, { keepExistingPins: true });
}
