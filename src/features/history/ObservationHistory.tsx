import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { MAX_HISTORY_PER_SUBJECT, newestFirst, olderThanNewest, type HistoryDataset, type HistoryObservation } from '../../domain/history';
import type { Language, TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { Button } from '../../shared/components/Button';
import { Select } from '../../shared/components/Field';
import { Notice } from '../../shared/components/Notice';
import { formatCount } from '../../shared/format';
import type { SubjectHistory } from '../../storage/historyDatabase';
import { DeleteObservationsDialog } from './DeleteObservationsDialog';
import { GrowthSection } from './GrowthSection';
import { HistoryChanges } from './HistoryChanges';

type Message = { tone: 'good' | 'bad'; text: (t: TranslationSchema) => string };
interface Deletion {
  subject: string;
  observations: HistoryObservation[];
}

const KEEP_CHOICES = [5, 10, 20];
const historyTools = () => import('../../storage/historyOperations');
const isFull = (error: unknown): boolean => error instanceof DOMException && error.name === 'QuotaExceededError';

/** Saves the current analysis as an observation, and manages the saved ones of this account. */
export function ObservationHistory({ analysis, lang, t }: { analysis: Analysis; lang: Language; t: TranslationSchema }) {
  const { id, login } = analysis.profile;
  const [history, setHistory] = useState<SubjectHistory | 'loading' | 'failed'>('loading');
  const [busy, setBusy] = useState<'saving' | 'changing' | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [deletion, setDeletion] = useState<Deletion | null>(null);
  const [keep, setKeep] = useState(KEEP_CHOICES[1]);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const reload = useCallback(
    () => historyTools().then(({ readSubjectHistory }) => readSubjectHistory(id)).then(setHistory, () => setHistory('failed')),
    [id],
  );
  useEffect(() => void reload(), [reload]);

  /** Reads the list again in every case, because another tab may have changed it. */
  const change = async (kind: 'saving' | 'changing', run: (tools: Awaited<ReturnType<typeof historyTools>>) => Promise<void>, success: Message['text'] | null, failure: Message['text']): Promise<void> => {
    setBusy(kind);
    setMessage(null);
    try {
      await run(await historyTools());
      if (success) setMessage({ tone: 'good', text: success });
    } catch (error) {
      setMessage({ tone: 'bad', text: isFull(error) ? (text) => text.historyFull : failure });
    }
    await reload();
    setBusy(null);
  };

  const save = () => change('saving', (tools) => tools.captureHistory(analysis), (text) => text.historySaved, (text) => text.storageFailed);
  const pin = (captureId: string) => change('changing', (tools) => tools.pinBaseline({ subjectId: id, captureId }), null, (text) => text.storageFailed);
  const remove = async ({ observations }: Deletion): Promise<void> => {
    const ids = observations.map(({ captureId }) => captureId);
    await change('changing', (tools) => tools.deleteObservations(id, ids), (text) => text.historyDeleted(ids.length), (text) => text.historyDeleteFailed);
    // The pressed button may be gone. Focus can only move after the dialog has closed, so this does not wait for the next render.
    flushSync(() => setDeletion(null));
    headingRef.current?.focus();
  };

  const isLoaded = typeof history === 'object';
  const observations = useMemo(() => (typeof history === 'object' ? newestFirst(history.observations) : []), [history]);
  const baselineId = isLoaded ? history.baselineId : null;
  const older = olderThanNewest(observations, keep, baselineId);
  const dateFormat = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' });
  const dateOf = ({ capturedAt }: HistoryObservation): string => dateFormat.format(new Date(capturedAt));
  const countOf = (list: HistoryDataset<unknown>): string => formatCount(list.items.length, lang, list.confidence === 'verified');

  return (
    <section className="space-y-6 border-t border-line pt-6">
      <div className="space-y-3">
        <h2 className="text-body font-semibold">{t.historyCaptureTitle}</h2>
        <p className="max-w-prose text-small text-muted">{t.historyCaptureDescription}</p>
        <Button disabled={busy !== null} onClick={() => void save()}>
          {busy === 'saving' ? t.historySaving : t.historySave}
        </Button>
        {message && (
          <Notice tone={message.tone} role={message.tone === 'bad' ? 'alert' : 'status'}>
            {message.text(t)}
          </Notice>
        )}
      </div>

      {history === 'failed' && <p className="text-small text-bad">{t.historyReadFailed}</p>}
      {observations.length > 1 && <GrowthSection observations={observations} lang={lang} t={t} />}
      {observations.length > 0 && <HistoryChanges observations={observations} baselineId={baselineId} login={login} lang={lang} t={t} />}
      {isLoaded && (
        <div className="space-y-3 border-t border-line pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 ref={headingRef} tabIndex={-1} className="text-body font-semibold">
              {t.historyListTitle}
            </h2>
            {observations.length > 0 && <p className="text-small text-muted">{t.historyUsed(observations.length, MAX_HISTORY_PER_SUBJECT)}</p>}
          </div>

          {observations.length === 0 ? (
            <p className="text-small text-muted">{t.historyEmpty}</p>
          ) : (
            <>
              <p className="max-w-prose text-small text-muted">{t.historyBaselineNote}</p>
              <ul aria-label={t.historyListTitle} className="divide-y divide-line border-y border-line">
                {observations.map((observation) => {
                  const { captureId, capturedAt, origin, followers, following, repos } = observation;
                  const isBaseline = captureId === baselineId;
                  const isVerified = [followers, following, repos].every((list) => !list || list.confidence === 'verified');
                  return (
                    <li key={captureId} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 text-small">
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-semibold">
                          <time dateTime={capturedAt}>{dateOf(observation)}</time>
                          {isBaseline && <span className="ml-2 rounded-xs border border-line-strong px-1.5 py-0.5 text-note">{t.historyBaseline}</span>}
                        </p>
                        <p className="flex flex-wrap gap-x-4 text-muted">
                          <span>{t.metricFollowers}: {countOf(followers)}</span>
                          <span>{t.metricFollowing}: {countOf(following)}</span>
                          <span>{t.metricRepos}: {repos ? countOf(repos) : '—'}</span>
                        </p>
                        {origin !== 'live' && <p className="text-muted">{t.historyCopied}</p>}
                        {!isVerified && <p className="text-warn">{t.partialTitle}</p>}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {!isBaseline && (
                          <Button disabled={busy !== null} aria-label={`${t.historyPin}: ${dateOf(observation)}`} onClick={() => void pin(captureId).then(() => headingRef.current?.focus())}>
                            {t.historyPin}
                          </Button>
                        )}
                        <Button
                          variant="quietDanger"
                          disabled={busy !== null}
                          aria-label={`${t.historyDelete}: ${dateOf(observation)}`}
                          onClick={() => setDeletion({ subject: dateOf(observation), observations: [observation] })}
                        >
                          {t.historyDelete}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="flex flex-wrap items-center gap-2 text-small">
                {observations.length > KEEP_CHOICES[0] && (
                  <>
                    <span aria-hidden="true">{t.historyKeepLabel}</span>
                    <Select aria-label={t.historyKeepLabel} value={keep} onChange={(event) => setKeep(Number(event.target.value))}>
                      {KEEP_CHOICES.map((count) => (
                        <option key={count} value={count}>
                          {count}
                        </option>
                      ))}
                    </Select>
                    <Button variant="quietDanger" disabled={busy !== null || older.length === 0} onClick={() => setDeletion({ subject: `@${login}`, observations: older })}>
                      {t.historyKeepBtn}
                    </Button>
                  </>
                )}
                <Button variant="quietDanger" disabled={busy !== null} onClick={() => setDeletion({ subject: `@${login}`, observations })}>
                  {t.historyDeleteAccount}
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {deletion && (
        <DeleteObservationsDialog
          subject={deletion.subject}
          count={deletion.observations.length}
          hasBaseline={deletion.observations.some(({ captureId }) => captureId === baselineId)}
          isBusy={busy !== null}
          onCancel={() => setDeletion(null)}
          onConfirm={() => void remove(deletion)}
          t={t}
        />
      )}
    </section>
  );
}
