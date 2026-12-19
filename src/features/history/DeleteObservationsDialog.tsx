import type React from 'react';
import type { TranslationSchema } from '../../i18n/translations';
import { Button } from '../../shared/components/Button';
import { Dialog } from '../../shared/components/Dialog';

interface DeleteObservationsDialogProps {
  /** The date or the account, so that nobody deletes the wrong one. */
  subject: string;
  count: number;
  hasBaseline?: boolean;
  isBusy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  t: TranslationSchema;
}

export const DeleteObservationsDialog: React.FC<DeleteObservationsDialogProps> = ({ subject, count, hasBaseline, isBusy, onCancel, onConfirm, t }) => (
  <Dialog labelledBy="delete-observations-title" onClose={onCancel}>
    <div className="space-y-2">
      <h2 id="delete-observations-title" className="type-wide text-heading font-semibold">
        {t.historyDeleteTitle}
      </h2>
      <p className="font-semibold wrap-anywhere">{subject}</p>
      <p className="text-small">{t.historyDeleteText(count)}</p>
      {hasBaseline && <p className="text-small text-warn">{t.historyDeletesBaseline}</p>}
    </div>
    <div className="flex flex-wrap justify-end gap-2">
      <Button onClick={onCancel}>{t.cancelBtn}</Button>
      <Button variant="danger" disabled={isBusy} onClick={onConfirm}>
        {t.historyDelete}
      </Button>
    </div>
  </Dialog>
);
