import { MAX_HISTORY_BYTES, MAX_HISTORY_PER_SUBJECT, MAX_HISTORY_RECORDS, serializeHistory, type HistoryBaseline, type HistoryData, type HistoryObservation, type HistorySubject } from '../domain/history';

export const HISTORY_DB_NAME = 'whodisgit_history';
const DB_VERSION = 1;
const OBSERVATIONS = 'observations';
const BASELINES = 'baselines';

const failure = () => new DOMException('History storage is unavailable.', 'InvalidStateError');

function result<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? failure());
  });
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(HISTORY_DB_NAME, DB_VERSION);
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(failure());
    };
    request.onupgradeneeded = () => {
      if (blocked) {
        request.transaction?.abort();
        return;
      }
      try {
        const db = request.result;
        const observations = db.createObjectStore(OBSERVATIONS, { keyPath: ['subjectId', 'captureId'] });
        observations.createIndex('subjectId', 'subjectId');
        observations.createIndex('capturedAt', 'capturedAt');
        db.createObjectStore(BASELINES, { keyPath: 'subjectId' });
      } catch (error) {
        request.transaction?.abort();
        reject(error);
      }
    };
    request.onerror = () => reject(request.error ?? failure());
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      if (blocked) db.close();
      else resolve(db);
    };
  });
}

/** Await transaction completion, including failures after the final individual request. */
async function transact<T>(mode: IDBTransactionMode, run: (observations: IDBObjectStore, baselines: IDBObjectStore) => Promise<T>): Promise<T> {
  const db = await openDatabase();
  try {
    const transaction = db.transaction([OBSERVATIONS, BASELINES], mode);
    const completion = new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error ?? failure());
    });
    // An abort may occur before the operation's first request settles.
    void completion.catch(() => undefined);
    try {
      const value = await run(transaction.objectStore(OBSERVATIONS), transaction.objectStore(BASELINES));
      await completion;
      return value;
    } catch (error) {
      try { transaction.abort(); } catch { /* It may already be finished or aborted. */ }
      await completion.catch(() => undefined);
      throw error;
    }
  } finally {
    db.close();
  }
}

export function readHistory(): Promise<HistoryData> {
  return transact('readonly', async (observations, baselines) => {
    const [records, refs] = await Promise.all([result(observations.getAll()), result(baselines.getAll())]);
    return { observations: records as HistoryObservation[], baselines: refs as HistoryBaseline[] };
  });
}

/** Repeated capture IDs are idempotent. Conflicting content aborts the entire transaction. */
export function writeHistory(data: HistoryData, { keepExistingPins = false } = {}): Promise<void> {
  return transact('readwrite', async (observations, baselines) => {
    for (const record of data.observations) {
      const key = [record.subjectId, record.captureId];
      const previous = await result(observations.get(key));
      if (previous && JSON.stringify(previous) !== JSON.stringify(record)) {
        throw new DOMException('A capture ID already belongs to different data.', 'ConstraintError');
      }
      if (!previous) await result(observations.add(record));
    }

    for (const baseline of data.baselines) {
      const observation = await result(observations.get([baseline.subjectId, baseline.captureId]));
      if (!observation) throw new DOMException('The selected baseline does not exist.', 'ConstraintError');
      const previous = await result(baselines.get(baseline.subjectId)) as HistoryBaseline | undefined;
      if (previous && previous.captureId !== baseline.captureId && !keepExistingPins) {
        throw new DOMException('A different baseline is already pinned.', 'ConstraintError');
      }
      if (!previous) await result(baselines.add(baseline));
    }

    // Keep an export portable within its import limit, with no silent eviction.
    const [records, refs] = await Promise.all([result(observations.getAll()), result(baselines.getAll())]);
    const history = { observations: records as HistoryObservation[], baselines: refs as HistoryBaseline[] };
    const counts = new Map<HistoryObservation['subjectId'], number>();
    for (const { subjectId } of history.observations) counts.set(subjectId, (counts.get(subjectId) ?? 0) + 1);
    if (records.length > MAX_HISTORY_RECORDS || [...counts.values()].some((count) => count > MAX_HISTORY_PER_SUBJECT) ||
      new TextEncoder().encode(serializeHistory(history)).length > MAX_HISTORY_BYTES) {
      throw new DOMException('History capacity reached.', 'QuotaExceededError');
    }
  });
}

export interface SubjectHistory {
  observations: HistoryObservation[];
  baselineId: string | null;
}

export function readSubjectHistory(subjectId: HistorySubject): Promise<SubjectHistory> {
  return transact('readonly', async (observations, baselines) => {
    const [records, baseline] = await Promise.all([result(observations.index('subjectId').getAll(subjectId)), result(baselines.get(subjectId))]);
    return { observations: records as HistoryObservation[], baselineId: (baseline as HistoryBaseline | undefined)?.captureId ?? null };
  });
}

/** Replaces the baseline. Fails when another tab has deleted the observation. */
export function pinBaseline({ subjectId, captureId }: HistoryBaseline): Promise<void> {
  return transact('readwrite', async (observations, baselines) => {
    if (!(await result(observations.getKey([subjectId, captureId])))) throw new DOMException('The selected baseline does not exist.', 'ConstraintError');
    await result(baselines.put({ subjectId, captureId }));
  });
}

/** Deletes the given observations, or all of the account. A deleted baseline is not replaced by another one. */
export function deleteObservations(subjectId: HistorySubject, captureIds?: readonly string[]): Promise<void> {
  return transact('readwrite', async (observations, baselines) => {
    const keys = captureIds?.map((captureId) => [subjectId, captureId]) ?? (await result(observations.index('subjectId').getAllKeys(subjectId)));
    for (const key of keys) await result(observations.delete(key));
    const baseline = (await result(baselines.get(subjectId))) as HistoryBaseline | undefined;
    if (baseline && !(await result(observations.getKey([subjectId, baseline.captureId])))) await result(baselines.delete(subjectId));
  });
}

/** Clears both stores atomically and leaves no dangling baseline reference. */
export function clearHistory(): Promise<void> {
  return transact('readwrite', async (observations, baselines) => {
    await Promise.all([result(observations.clear()), result(baselines.clear())]);
  });
}
