import { useState } from 'react';
import type { TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { Button } from '../../shared/components/Button';
import { Notice } from '../../shared/components/Notice';

export function HistoryCapture({ analysis, t }: { analysis: Analysis; t: TranslationSchema }) {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error' | 'full'>('idle');

  const save = async () => {
    setStatus('saving');
    try {
      const { captureHistory } = await import('../../storage/historyOperations');
      await captureHistory(analysis);
      setStatus('saved');
    } catch (error) {
      setStatus(error instanceof DOMException && error.name === 'QuotaExceededError' ? 'full' : 'error');
    }
  };

  return (
    <section className="space-y-3 border-t border-line pt-6">
      <h2 className="text-body font-semibold">{t.historyCaptureTitle}</h2>
      <p className="max-w-prose text-small text-muted">{t.historyCaptureDescription}</p>
      <Button disabled={status === 'saving'} onClick={() => void save()}>{status === 'saving' ? t.historySaving : t.historySave}</Button>
      {status === 'saved' && <Notice tone="good">{t.historySaved}</Notice>}
      {(status === 'error' || status === 'full') && <Notice tone="bad" role="alert">{status === 'full' ? t.historyFull : t.storageFailed}</Notice>}
    </section>
  );
}
