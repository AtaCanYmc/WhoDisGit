import type { DatasetWarning } from '../domain/dataset';
import { HISTORY_VERSION, type HistoryBaseline, type HistoryData, type HistoryDataset, type HistoryObservation, type HistorySubject, type RepositoryObservation } from '../domain/history';
import type { Identity } from '../domain/relationships';
import { isValidLogin, MAX_IMPORT_BYTES, type NetworkSnapshot } from '../domain/snapshots';
import { readHistory, writeHistory } from './historyDatabase';
import { listBaselines, listLegacyBaselines } from './snapshotStore';

export const HISTORY_FORMAT = 'whodisgit-history';
const MAX_RECORDS = 5_000;
const CAPTURE_ID = /^[A-Za-z0-9:._-]{1,128}$/;
const REPO_NAME = /^[A-Za-z0-9._-]{1,100}$/;
const ERROR_KINDS = ['not_found', 'unauthorized', 'forbidden', 'rate_limited', 'secondary_rate_limited', 'server', 'network', 'invalid_response', 'http'];

function ensure(value: unknown): asserts value {
  if (!value) throw new TypeError('Invalid history file.');
}

function object(value: unknown): Record<string, unknown> {
  ensure(typeof value === 'object' && value !== null && !Array.isArray(value));
  return value as Record<string, unknown>;
}

function list<T>(value: unknown, parse: (item: unknown) => T): T[] {
  ensure(Array.isArray(value));
  return value.map(parse);
}

function count(value: unknown): number {
  ensure(typeof value === 'number' && Number.isSafeInteger(value) && value >= 0);
  return value;
}

function nullable<T>(value: unknown, parse: (input: unknown) => T): T | null {
  return value === null ? null : parse(value);
}

function date(value: unknown): string {
  ensure(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(Date.parse(value)));
  return new Date(value).toISOString();
}

function boolean(value: unknown): boolean {
  ensure(typeof value === 'boolean');
  return value;
}

function subject(value: unknown): HistorySubject {
  if (typeof value === 'number') {
    ensure(count(value) > 0);
    return value;
  }
  ensure(typeof value === 'string' && value.startsWith('legacy:') && isValidLogin(value.slice(7)) && value === value.toLowerCase());
  return value as HistorySubject;
}

function capture(value: unknown): string {
  ensure(typeof value === 'string' && CAPTURE_ID.test(value));
  return value;
}

function identity(value: unknown): Identity {
  const row = object(value);
  ensure(isValidLogin(row.login));
  return { id: count(row.id), login: row.login };
}

function repository(value: unknown): RepositoryObservation {
  const row = object(value);
  ensure(count(row.id) > 0 && typeof row.name === 'string' && REPO_NAME.test(row.name));
  ensure(row.language === null || typeof row.language === 'string' && row.language.length <= 100);
  return {
    id: row.id as number,
    name: row.name,
    stars: count(row.stars),
    forks: nullable(row.forks, count),
    language: row.language as string | null,
    fork: nullable(row.fork, boolean),
    archived: nullable(row.archived, boolean),
    createdAt: nullable(row.createdAt, date),
  };
}

function warning(value: unknown): DatasetWarning {
  const row = object(value);
  switch (row.kind) {
    case 'count_mismatch':
      return { kind: row.kind, expected: count(row.expected), fetched: count(row.fetched) };
    case 'budget_exceeded': {
      return { kind: row.kind, requiredRequests: count(row.requiredRequests), availableRequests: nullable(row.availableRequests, count) };
    }
    case 'request_failed':
      ensure(typeof row.reason === 'string' && ERROR_KINDS.includes(row.reason));
      return { kind: row.kind, reason: row.reason };
    default:
      throw new TypeError('Invalid warning.');
  }
}

const identityKey = (row: Identity | RepositoryObservation): number | string => row.id || ('login' in row ? row.login.toLowerCase() : row.name);
function dataset<T extends Identity | RepositoryObservation>(value: unknown, parse: (item: unknown) => T): HistoryDataset<T> {
  const row = object(value);
  const items = list(row.items, parse);
  ensure(new Set(items.map(identityKey)).size === items.length);
  const expectedCount = nullable(row.expectedCount, count);
  const reachedEnd = nullable(row.reachedEnd, boolean);
  const warnings = list(row.warnings, warning);
  const confidence = row.confidence;
  ensure(confidence === 'verified' || confidence === 'unconfirmed' || confidence === 'partial');
  if (confidence === 'verified') {
    ensure(reachedEnd === true && expectedCount === items.length && warnings.length === 0 && items.every(({ id }) => id > 0));
  }
  return { items, expectedCount, collectedAt: date(row.collectedAt), reachedEnd, confidence, warnings };
}

function profile(value: unknown): HistoryObservation['profile'] {
  if (value === null) return null;
  const row = object(value);
  return { followers: count(row.followers), following: count(row.following), publicRepos: count(row.publicRepos) };
}

function observation(value: unknown): HistoryObservation {
  const row = object(value);
  ensure(row.version === HISTORY_VERSION && isValidLogin(row.login));
  const subjectId = subject(row.subjectId);
  const origin = row.origin;
  ensure(origin === 'live' || origin === 'legacy' || origin === 'v2');
  ensure(typeof subjectId === 'number' ? origin !== 'legacy' : origin === 'legacy' && subjectId === `legacy:${row.login.toLowerCase()}`);
  const capturedAt = date(row.capturedAt);
  const followers = dataset(row.followers, identity);
  const following = dataset(row.following, identity);
  const repos = nullable(row.repos, (value) => dataset(value, repository));
  const facts = profile(row.profile);
  for (const collected of [followers, following, repos]) {
    ensure(!collected || collected.collectedAt <= capturedAt);
  }
  ensure(origin === 'live' ? facts !== null && repos !== null : facts === null && repos === null);
  if (facts && repos) {
    ensure(facts.followers === followers.expectedCount && facts.following === following.expectedCount && facts.publicRepos === repos.expectedCount);
  }
  return { version: HISTORY_VERSION, subjectId, login: row.login, captureId: capture(row.captureId), capturedAt, origin, profile: facts, followers, following, repos };
}

function baseline(value: unknown): HistoryBaseline {
  const row = object(value);
  return { subjectId: subject(row.subjectId), captureId: capture(row.captureId) };
}

const key = (subjectId: HistorySubject, captureId: string) => JSON.stringify([subjectId, captureId]);

export function serializeHistory(data: HistoryData): string {
  return JSON.stringify({ format: HISTORY_FORMAT, version: HISTORY_VERSION, observations: data.observations, baselines: data.baselines });
}

export type HistoryImport = { ok: true; data: HistoryData } | { ok: false; reason: 'invalid' | 'too_large' };

export function parseHistoryFile(text: string): HistoryImport {
  if (text.length > MAX_IMPORT_BYTES || new TextEncoder().encode(text).length > MAX_IMPORT_BYTES) {
    return { ok: false, reason: 'too_large' };
  }
  try {
    const file = object(JSON.parse(text));
    ensure(file.format === HISTORY_FORMAT && file.version === HISTORY_VERSION);
    ensure(Array.isArray(file.observations) && file.observations.length <= MAX_RECORDS);
    const observations = list(file.observations, observation);
    const baselines = list(file.baselines, baseline);
    const keys = new Set(observations.map((item) => key(item.subjectId, item.captureId)));
    ensure(keys.size === observations.length && new Set(baselines.map((item) => item.subjectId)).size === baselines.length);
    ensure(baselines.every((item) => keys.has(key(item.subjectId, item.captureId))));
    return { ok: true, data: { observations, baselines } };
  } catch {
    return { ok: false, reason: 'invalid' };
  }
}

function snapshotObservation(snapshot: NetworkSnapshot): HistoryObservation {
  const subjectId: HistorySubject = snapshot.userId ?? `legacy:${snapshot.login.toLowerCase()}`;
  const origin = snapshot.userId === null ? 'legacy' : 'v2';

  const collection = (items: Identity[]): HistoryDataset<Identity> => {
    const unique = [...new Map(items.map((item) => [identityKey(item), item])).values()];
    const verified = snapshot.verifiedCounts === true && snapshot.completeness === 'complete' && snapshot.userId !== null &&
      unique.length === items.length && unique.every(({ id }) => id > 0);
    return {
      items: unique, expectedCount: verified ? unique.length : null, collectedAt: snapshot.capturedAt,
      reachedEnd: verified ? true : null, confidence: verified ? 'verified' : 'unconfirmed', warnings: [],
    };
  };

  return {
    version: HISTORY_VERSION, subjectId, login: snapshot.login, captureId: `${origin}:${snapshot.capturedAt}`,
    capturedAt: snapshot.capturedAt, origin, profile: null, followers: collection(snapshot.followers),
    following: collection(snapshot.following), repos: null,
  };
}

/** Copies compatible baselines into history once, preserving original keys and local pins. */
export async function migrateBaselines(): Promise<void> {
  const records = [...listBaselines(), ...listLegacyBaselines()].map(snapshotObservation);
  if (records.length === 0) return;
  const existing = await readHistory();
  const pinned = new Set(existing.baselines.map((item) => item.subjectId));
  const baselines = records.filter((item) => !pinned.has(item.subjectId)).map(({ subjectId, captureId }) => ({ subjectId, captureId }));
  await writeHistory({ observations: records, baselines });
}
