import React, { useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { MAX_IMPORT_BYTES, parseSnapshotFile, serializeSnapshots } from '../../domain/snapshots';
import type { TranslationSchema } from '../../i18n/translations';
import { Button } from '../../shared/components/Button';
import { Notice } from '../../shared/components/Notice';
import { downloadText } from '../../shared/export/download';
import { deleteAllLocalData } from '../../storage/preferences';
import { listBaselines, saveBaseline } from '../../storage/snapshotStore';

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
    <div className="space-y-3">
      <h3 className="text-body font-semibold">{t.localDataTitle}</h3>
      <p className="text-small text-muted">{t.localDataDesc}</p>
      <div className="flex flex-wrap gap-1.5">
        <Button
          disabled={snapshotCount === 0}
          onClick={() => downloadText('whodisgit-snapshots.json', serializeSnapshots(listBaselines()), 'application/json')}
        >
          <Download className="size-4" strokeWidth={1.75} aria-hidden="true" /> {t.exportSnapshots}
        </Button>
        <Button onClick={() => fileInput.current?.click()}>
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
        {!confirming && (
          <Button variant="quietDanger" onClick={() => setConfirming(true)}>
            <Trash2 className="size-4" strokeWidth={1.75} aria-hidden="true" /> {t.deleteLocalData}
          </Button>
        )}
      </div>

      {confirming && (
        <Notice tone="bad" role="alert">
          <p>{t.deleteLocalDataConfirm}</p>
          <div className="flex flex-wrap gap-1.5 pt-2">
            <Button onClick={() => setConfirming(false)}>{t.cancelBtn}</Button>
            <Button
              variant="danger"
              onClick={() => {
                deleteAllLocalData();
                setSnapshotCount(0);
                setConfirming(false);
                show((texts) => texts.localDataDeleted);
                onDeleted();
              }}
            >
              {t.deleteLocalData}
            </Button>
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
