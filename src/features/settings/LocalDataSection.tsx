import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Download, Trash2, Upload } from 'lucide-react';
import { MAX_HISTORY_BYTES, type HistoryObservation, type HistorySubject } from '../../domain/history';
import { MAX_IMPORT_BYTES, parseSnapshotFile, serializeSnapshots } from '../../domain/snapshots';
import type { TranslationSchema } from '../../i18n/translations';
import { Button } from '../../shared/components/Button';
import { Notice } from '../../shared/components/Notice';
import { downloadText } from '../../shared/export/download';
import { deleteAllLocalData } from '../../storage/preferences';
import { DeleteObservationsDialog } from '../history/DeleteObservationsDialog';
import { importBaselines, listBaselines } from '../../storage/snapshotStore';

type Message = (t: TranslationSchema) => string;
interface AccountHistory {
  subjectId: HistorySubject;
  login: string;
  count: number;
}

/** One entry per account, under its most recent name. */
function byAccount(observations: readonly HistoryObservation[]): AccountHistory[] {
  const accounts = new Map<HistorySubject, AccountHistory>();
  for (const { subjectId, login } of [...observations].sort((a, b) => a.capturedAt.localeCompare(b.capturedAt))) {
    accounts.set(subjectId, { subjectId, login, count: (accounts.get(subjectId)?.count ?? 0) + 1 });
  }
  return [...accounts.values()].sort((a, b) => a.login.localeCompare(b.login));
}

const historyTools = () => import('../../storage/historyOperations');

export const LocalDataSection: React.FC<{ onHistoryChanged: () => void; onDeleted: () => void; t: TranslationSchema }> = ({ onHistoryChanged, onDeleted, t }) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const historyInput = useRef<HTMLInputElement>(null);
  const historyRevision = useRef(0);
  const [snapshotCount, setSnapshotCount] = useState(() => listBaselines().length);
  const [accounts, setAccounts] = useState<AccountHistory[]>([]);
  const [deleting, setDeleting] = useState<AccountHistory | null>(null);
  const accountsHeading = useRef<HTMLHeadingElement>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const show = (next: Message): void => setMessage(() => next);

  useEffect(() => {
    let active = true;
    const revision = historyRevision.current;
    void historyTools().then(({ readHistory }) => readHistory()).then(
      (data) => { if (active && revision === historyRevision.current) setAccounts(byAccount(data.observations)); },
      () => undefined,
    );
    return () => { active = false; };
  }, []);

  const importFile = async (file: File): Promise<void> => {
    // Checked before reading, so an oversized file never reaches memory.
    if (file.size > MAX_IMPORT_BYTES) return show((text) => text.importTooLarge);
    setBusy(true);
    try {
      const content = await file.text().catch(() => '');
      const result = parseSnapshotFile(content);
      if (!result.ok) return show((text) => (result.reason === 'too_large' ? text.importTooLarge : text.importInvalid));
      const saved = importBaselines(result.snapshots);
      setSnapshotCount(listBaselines().length);
      show((text) => (saved ? text.importSucceeded(result.snapshots.length) : text.storageFailed));
    } finally {
      setBusy(false);
    }
  };

  const importHistory = async (file: File): Promise<void> => {
    if (file.size > MAX_HISTORY_BYTES) return show((text) => text.importTooLarge);
    historyRevision.current++;
    setBusy(true);
    try {
      const { parseHistoryFile, writeHistory, readHistory } = await historyTools();
      const parsed = parseHistoryFile(await file.text().catch(() => ''));
      if (!parsed.ok) return show((text) => parsed.reason === 'too_large' ? text.importTooLarge : text.importInvalid);
      await writeHistory(parsed.data);
      setAccounts(byAccount((await readHistory()).observations));
      onHistoryChanged();
      show((text) => text.importSucceeded(parsed.data.observations.length));
    } catch (error) {
      show((text) => error instanceof DOMException && error.name === 'ConstraintError' ? text.historyConflict
        : error instanceof DOMException && error.name === 'QuotaExceededError' ? text.historyFull : text.storageFailed);
    } finally {
      setBusy(false);
    }
  };

  const exportHistory = async (): Promise<void> => {
    setBusy(true);
    try {
      const { readHistory, serializeHistory } = await historyTools();
      const data = await readHistory();
      downloadText('whodisgit-history.json', serializeHistory(data), 'application/json');
    } catch {
      show((text) => text.storageFailed);
    } finally {
      setBusy(false);
    }
  };

  const deleteData = async (): Promise<void> => {
    historyRevision.current++;
    setBusy(true);
    const localCleared = deleteAllLocalData();
    let historyCleared = false;
    try {
      const { clearHistory } = await historyTools();
      await clearHistory();
      setAccounts([]);
      historyCleared = true;
    } catch {
      // The user can retry if the database is unavailable.
    }
    setSnapshotCount(listBaselines().length);
    setConfirming(false);
    show((text) => localCleared && historyCleared ? text.localDataDeleted : text.historyDeleteFailed);
    setBusy(false);
    onHistoryChanged();
    onDeleted();
  };

  const deleteAccount = async ({ subjectId, count }: AccountHistory): Promise<void> => {
    historyRevision.current++;
    setBusy(true);
    try {
      const { deleteObservations, readHistory } = await historyTools();
      await deleteObservations(subjectId);
      setAccounts(byAccount((await readHistory()).observations));
      show((text) => text.historyDeleted(count));
      onHistoryChanged();
    } catch {
      show((text) => text.historyDeleteFailed);
    } finally {
      setBusy(false);
      // The pressed button is gone. Focus can only move after the dialog has closed.
      flushSync(() => setDeleting(null));
      (accountsHeading.current ?? fileInput.current)?.focus();
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="text-body font-semibold">{t.localDataTitle}</h3>
      <p className="text-small text-muted">{t.localDataDesc}</p>
      <div className="flex flex-wrap gap-1.5">
        <Button
          disabled={busy || snapshotCount === 0}
          onClick={() => downloadText('whodisgit-snapshots.json', serializeSnapshots(listBaselines()), 'application/json')}
        >
          <Download className="size-4" strokeWidth={1.75} aria-hidden="true" /> {t.exportSnapshots}
        </Button>
        <Button disabled={busy} onClick={() => fileInput.current?.click()}>
          <Upload className="size-4" strokeWidth={1.75} aria-hidden="true" /> {t.importSnapshots}
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          aria-label={t.importSnapshots}
          tabIndex={-1}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void importFile(file);
          }}
        />
        <Button disabled={busy || accounts.length === 0} onClick={() => void exportHistory()}>
          <Download className="size-4" strokeWidth={1.75} aria-hidden="true" /> {t.historyExport}
        </Button>
        <Button disabled={busy} onClick={() => historyInput.current?.click()}>
          <Upload className="size-4" strokeWidth={1.75} aria-hidden="true" /> {t.historyImport}
        </Button>
        <input
          ref={historyInput}
          type="file"
          accept="application/json,.json"
          aria-label={t.historyImport}
          tabIndex={-1}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void importHistory(file);
          }}
        />
        {!confirming && (
          <Button disabled={busy} variant="quietDanger" onClick={() => setConfirming(true)}>
            <Trash2 className="size-4" strokeWidth={1.75} aria-hidden="true" /> {t.deleteLocalData}
          </Button>
        )}
      </div>

      {accounts.length > 0 && (
        <div className="pt-2">
          <h4 ref={accountsHeading} tabIndex={-1} className="text-small font-semibold">
            {t.historyAccounts}
          </h4>
          <ul className="mt-1 divide-y divide-line">
            {accounts.map((account) => (
              <li key={account.subjectId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 text-small">
                <span className="min-w-0">
                  <span className="block font-semibold wrap-anywhere">@{account.login}</span>
                  <span className="text-muted">{typeof account.subjectId === 'string' ? t.historyCopied : t.historyCount(account.count)}</span>
                </span>
                <Button variant="quietDanger" disabled={busy} aria-label={`${t.historyDelete}: @${account.login}`} onClick={() => setDeleting(account)}>
                  {t.historyDelete}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {deleting && (
        <DeleteObservationsDialog subject={`@${deleting.login}`} count={deleting.count} isBusy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void deleteAccount(deleting)} t={t} />
      )}

      {confirming && (
        <Notice tone="bad" role="alert">
          <p>{t.deleteLocalDataConfirm}</p>
          <div className="flex flex-wrap gap-1.5 pt-2">
            <Button disabled={busy} onClick={() => setConfirming(false)}>{t.cancelBtn}</Button>
            <Button disabled={busy} variant="danger" onClick={() => void deleteData()}>{t.deleteLocalData}</Button>
          </div>
        </Notice>
      )}
      {message && (
        <p role="status" className="text-small">
          {message(t)}
        </p>
      )}
    </div>
  );
};
