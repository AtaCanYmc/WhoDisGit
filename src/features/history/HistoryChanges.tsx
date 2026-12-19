import { useMemo, useState } from 'react';
import type { HistoryObservation } from '../../domain/history';
import { between, historyIntervals, type HistoryInterval, type ListChange } from '../../domain/historyChanges';
import { toSimpleUser } from '../../domain/snapshots';
import type { Language, TranslationSchema } from '../../i18n/translations';
import { Button } from '../../shared/components/Button';
import { Select } from '../../shared/components/Field';
import { formatChange, formatNumber } from '../../shared/format';
import { AccountBrowser, type AccountGroup } from '../accounts/AccountBrowser';
import { RepositoryHistory } from './RepositoryHistory';

interface HistoryChangesProps {
  /** Newest first. */
  observations: readonly HistoryObservation[];
  baselineId: string | null;
  login: string;
  lang: Language;
  t: TranslationSchema;
}

const SHOWN_AT_FIRST = 6;
const HOUR = 3_600_000;
const keyOf = ({ from, to }: Pick<HistoryInterval, 'from' | 'to'>): string => `${from.captureId} ${to.captureId}`;

/** Days, or hours and minutes for observations that are close together. */
function duration({ from, to }: HistoryInterval, lang: Language): string {
  const ms = Date.parse(to.capturedAt) - Date.parse(from.capturedAt);
  const [value, unit] = ms >= 24 * HOUR ? [ms / (24 * HOUR), 'day'] : ms >= HOUR ? [ms / HOUR, 'hour'] : [Math.max(ms / 60_000, 1), 'minute'];
  return new Intl.NumberFormat(lang, { style: 'unit', unit, unitDisplay: 'long', maximumFractionDigits: 0 }).format(Math.floor(value));
}

/** Accounts and repositories that changed between two observations, and a timeline to choose them from. */
export function HistoryChanges({ observations, baselineId, login, lang, t }: HistoryChangesProps) {
  const intervals = useMemo(() => historyIntervals(observations, baselineId), [observations, baselineId]);
  const [chosen, setChosen] = useState<{ fromId: string; toId: string } | null>(null);
  const [groupId, setGroupId] = useState('history-new-followers');
  const [showAll, setShowAll] = useState(false);
  const selected = useMemo(() => {
    const from = observations.find(({ captureId }) => captureId === chosen?.fromId);
    const to = observations.find(({ captureId }) => captureId === chosen?.toId);
    // A chosen observation may have been deleted.
    if (!from || !to) return intervals[0];
    return intervals.find((interval) => interval.from === from && interval.to === to) ?? between('chosen', from, to);
  }, [observations, intervals, chosen]);
  /** An end that is not newer than the new start moves to the newest observation. */
  const chooseStart = (fromId: string): void => {
    const newer = observations.slice(0, observations.findIndex(({ captureId }) => captureId === fromId));
    setChosen({ fromId, toId: (newer.includes(selected.to) ? selected.to : observations[0]).captureId });
  };
  const dateFormat = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' });
  const dateOf = ({ capturedAt }: HistoryObservation): string => dateFormat.format(new Date(capturedAt));

  const groups = useMemo((): AccountGroup[] => {
    if (!selected) return [];
    const group = (id: string, label: string, change: ListChange, side: 'added' | 'removed'): AccountGroup => ({
      id,
      label,
      users: change && change[side].map(toSimpleUser),
      isComplete: change !== null,
    });
    return [
      group('history-new-followers', t.snapshotTabGained, selected.followers, 'added'),
      group('history-lost-followers', t.snapshotTabLost, selected.followers, 'removed'),
      group('history-newly-followed', t.historyNewlyFollowed, selected.following, 'added'),
      group('history-no-longer-followed', t.historyNoLongerFollowed, selected.following, 'removed'),
    ];
  }, [selected, t]);

  const summary = (label: string, change: string | null) => (
    <span className="whitespace-nowrap">
      {label}: {change === null ? t.unknown : <span className="type-data font-semibold text-ink">{change}</span>}
    </span>
  );

  const listSummary = (change: ListChange): string | null => change && `+${formatNumber(change.added.length, lang)} −${formatNumber(change.removed.length, lang)}`;
  const starsOf = ({ repos }: HistoryInterval): string | null => (repos?.stars == null ? null : formatChange(repos.stars, lang));

  const option = (observation: HistoryObservation) => <option key={observation.captureId} value={observation.captureId}>{dateOf(observation)}</option>;

  return (
    <section className="space-y-6 border-t border-line pt-6">
      <div className="space-y-2">
        <h2 className="type-wide text-heading font-semibold">{t.historyChangesTitle}</h2>
        <p className="max-w-prose text-small text-muted">{selected ? t.historyChangesExplain : t.historyNeedsTwo}</p>
      </div>
      {selected && (
        <>
          <div className="space-y-3">
            <ol aria-label={t.historyChangesTitle} className="border-t border-line-strong">
              {(showAll ? intervals : intervals.slice(0, SHOWN_AT_FIRST)).map((interval) => (
                <li key={keyOf(interval)}>
                  <button
                    type="button"
                    aria-pressed={interval === selected}
                    onClick={() => setChosen({ fromId: interval.from.captureId, toId: interval.to.captureId })}
                    className="flex min-h-12 w-full flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line py-2.5 text-left text-small hover:border-ink aria-pressed:border-b-2 aria-pressed:border-ink aria-pressed:pb-[calc(var(--spacing)*2.5-1px)] aria-pressed:font-semibold"
                  >
                    <span>
                      {interval.kind !== 'step' && <span className="block font-semibold">{interval.kind === 'baseline' ? t.historySinceBaseline : t.historyWholePeriod}</span>}
                      <time dateTime={interval.from.capturedAt}>{dateOf(interval.from)}</time> – <time dateTime={interval.to.capturedAt}>{dateOf(interval.to)}</time>{' '}
                      <span className="font-normal text-muted">({duration(interval, lang)})</span>
                    </span>
                    <span className="flex flex-wrap gap-x-5 font-normal text-muted">
                      {summary(t.metricFollowers, listSummary(interval.followers))}
                      {summary(t.metricFollowing, listSummary(interval.following))}
                      {summary(t.columnStars, starsOf(interval))}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            {!showAll && intervals.length > SHOWN_AT_FIRST && <Button onClick={() => setShowAll(true)}>{t.historyShowAll(formatNumber(intervals.length, lang))}</Button>}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-small">
            <span aria-hidden="true">{t.historyCompare}</span>
            <Select aria-label={t.historyCompareFrom} value={selected.from.captureId} onChange={(event) => chooseStart(event.target.value)}>
              {observations.slice(1).map(option)}
            </Select>
            <span aria-hidden="true">–</span>
            <Select aria-label={t.historyCompareTo} value={selected.to.captureId} onChange={(event) => setChosen({ fromId: selected.from.captureId, toId: event.target.value })}>
              {observations.slice(0, observations.indexOf(selected.from)).map(option)}
            </Select>
          </div>
          <AccountBrowser title={`${t.historyChangesTitle}: ${dateOf(selected.from)} – ${dateOf(selected.to)}`} groups={groups} login={login} selectedId={groupId} onSelect={setGroupId} lang={lang} t={t}>
            {(!selected.followers || !selected.following) && <p className="text-small text-warn">{t.historyChangesUnknown}</p>}
          </AccountBrowser>
          <RepositoryHistory changes={selected.repos} login={login} lang={lang} t={t} />
        </>
      )}
    </section>
  );
}
