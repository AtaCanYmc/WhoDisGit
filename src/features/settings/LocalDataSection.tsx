import React, { useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { MAX_IMPORT_BYTES, parseSnapshotFile, serializeSnapshots } from '../../domain/snapshots';
import type { TranslationSchema } from '../../i18n/translations';
import { downloadText } from '../../shared/export/download';
import { deleteAllLocalData } from '../../storage/preferences';
import { listBaselines, saveBaseline } from '../../storage/snapshotStore';

const buttonClass =
  'px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100';

type Message = (t: TranslationSchema) => string;

export const LocalDataSection: React.FC<{ onDeleted: () => void; t: TranslationSchema }> = ({ onDeleted, t }) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const [snapshotCount, setSnapshotCount] = useState(() => listBaselines().length);
  const [message, setMessage] = useState<Message | null>(null);
  const [confirming, setConfirming] = useState(false);
  const show = (next: Message): void => setMessage(() => next);

  const importFile = async (file: File): Promise<void> => {
    // Checked before reading, so an oversized file never reaches memory.
    if (file.size > MAX_IMPORT_BYTES) return show((text) => text.importTooLarge);
    const content = await file.text().catch(() => '');
    const result = parseSnapshotFile(content);
    if (!result.ok) return show((text) => (result.reason === 'too_large' ? text.importTooLarge : text.importInvalid));
    const saved = result.snapshots.filter(saveBaseline).length;
    setSnapshotCount(listBaselines().length);
    show((text) => (saved === result.snapshots.length ? text.importSucceeded(saved) : text.storageFailed));
  };

  return (
    <div className="space-y-2.5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">{t.localDataTitle}</h3>
      <p className="text-xs text-slate-600 dark:text-slate-400">{t.localDataDesc}</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={buttonClass}
          disabled={snapshotCount === 0}
          onClick={() => downloadText('whodisgit-snapshots.json', serializeSnapshots(listBaselines()), 'application/json')}
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" /> {t.exportSnapshots}
        </button>
        <button type="button" className={buttonClass} onClick={() => fileInput.current?.click()}>
          <Upload className="w-3.5 h-3.5" aria-hidden="true" /> {t.importSnapshots}
        </button>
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
      </div>

      {confirming ? (
        <div role="alert" className="p-3 rounded-lg border border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 space-y-2.5">
          <p className="text-xs text-rose-800 dark:text-rose-200">{t.deleteLocalDataConfirm}</p>
          <div className="flex gap-2">
            <button type="button" className={buttonClass} onClick={() => setConfirming(false)}>
              {t.cancelBtn}
            </button>
            <button
              type="button"
              className="px-3 py-2 text-xs font-semibold rounded-lg bg-rose-700 hover:bg-rose-800 text-white cursor-pointer"
              onClick={() => {
                deleteAllLocalData();
                setSnapshotCount(0);
                setConfirming(false);
                setMessage(null);
                onDeleted();
              }}
            >
              {t.deleteLocalData}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className={`${buttonClass} !text-rose-700 dark:!text-rose-400`} onClick={() => setConfirming(true)}>
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> {t.deleteLocalData}
        </button>
      )}
      {message && (
        <p role="status" className="text-xs text-slate-700 dark:text-slate-300">
          {message(t)}
        </p>
      )}
    </div>
  );
};
