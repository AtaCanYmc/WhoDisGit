import { useMemo, useState } from 'react';
import { GROWTH_METRICS, GROWTH_PERIODS, growthSeries, type GrowthMetric, type GrowthPeriod, type GrowthPoint } from '../../domain/growth';
import type { HistoryObservation } from '../../domain/history';
import type { Language, TranslationSchema } from '../../i18n/translations';
import { Select } from '../../shared/components/Field';
import { formatChange, formatNumber } from '../../shared/format';
import { GrowthChart } from './GrowthChart';

const DAY = 86_400_000;
const headClass = 'border-b border-line-strong py-2 text-left font-medium text-muted not-last:pr-4';
const cellClass = 'border-b border-line py-2.5 align-baseline not-last:pr-4';

/** Counts by day, week or month. All dates are in UTC, as the periods are. */
export function GrowthSection({ observations, lang, t }: { observations: readonly HistoryObservation[]; lang: Language; t: TranslationSchema }) {
  const [metric, setMetric] = useState<GrowthMetric>('followers');
  const [period, setPeriod] = useState<GrowthPeriod>('week');
  const series = useMemo(() => growthSeries(observations, metric, period), [observations, metric, period]);
  const metrics: Record<GrowthMetric, string> = { followers: t.metricFollowers, following: t.metricFollowing, repositories: t.metricRepos, stars: t.metricTotalStars, forks: t.metricTotalForks };
  const periods: Record<GrowthPeriod, string> = { day: t.growthDaily, week: t.growthWeekly, month: t.growthMonthly };

  const utc = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { ...options, timeZone: 'UTC' });
  const day = utc({ dateStyle: 'medium' });
  const periodName = ({ start }: GrowthPoint): string =>
    period === 'month' ? utc({ month: 'long', year: 'numeric' }).format(start) : period === 'week' ? day.formatRange(start, start + 6 * DAY) : day.format(start);
  const observed = utc({ dateStyle: 'medium', timeStyle: 'short' });
  const gap = (count: number): string => t.growthGap(new Intl.NumberFormat(lang, { style: 'unit', unit: period, unitDisplay: 'long' }).format(count));
  const percent = new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 1 });
  const changeOf = ({ change, percent: share }: GrowthPoint): string =>
    change === null ? '—' : `${formatChange(change, lang)}${share === null || change === 0 ? '' : ` (${share > 0 ? '+' : '−'}${percent.format(Math.abs(share) / 100)})`}`;

  return (
    <section className="space-y-5 border-t border-line pt-6">
      <div className="space-y-2">
        <h2 className="type-wide text-heading font-semibold">{t.growthTitle}</h2>
        <p className="max-w-prose text-small text-muted">{t.growthExplain}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Select aria-label={t.growthMetric} value={metric} onChange={(event) => setMetric(event.target.value as GrowthMetric)}>
          {GROWTH_METRICS.map((value) => <option key={value} value={value}>{metrics[value]}</option>)}
        </Select>
        <Select aria-label={t.growthPeriod} value={period} onChange={(event) => setPeriod(event.target.value as GrowthPeriod)}>
          {GROWTH_PERIODS.map((value) => <option key={value} value={value}>{periods[value]}</option>)}
        </Select>
      </div>
      {series.length === 0 && <p className="text-small text-muted">{t.growthNone}</p>}
      {series.length > 1 && <GrowthChart series={series} label={`${t.growthTitle}: ${metrics[metric]}, ${periods[period]}`} formatDate={(iso) => day.format(new Date(iso))} lang={lang} />}
      {series.length > 0 && (
        <table className="w-full border-collapse text-small">
          <caption className="sr-only">{`${metrics[metric]}, ${periods[period]}`}</caption>
          <thead>
            <tr>
              <th scope="col" className={headClass}>{t.growthPeriod}</th>
              <th scope="col" className={`${headClass} text-right`}>{metrics[metric]}</th>
              <th scope="col" className={`${headClass} text-right`}>{t.growthChange}</th>
            </tr>
          </thead>
          <tbody>
            {[...series].reverse().map((row, index) =>
              row.kind === 'gap' ? (
                <tr key={`gap ${index}`}>
                  <td colSpan={3} className={`${cellClass} text-muted`}>{gap(row.periods)}</td>
                </tr>
              ) : (
                <tr key={row.start}>
                  <th scope="row" className={`${cellClass} text-left font-semibold`}>
                    {periodName(row)}
                    <span className="block text-note font-normal text-muted">{t.growthObserved(observed.format(new Date(row.observedAt)))}</span>
                  </th>
                  <td className={`${cellClass} type-data text-right`}>{formatNumber(row.value, lang)}</td>
                  <td className={`${cellClass} type-data text-right`}>{changeOf(row)}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      )}
    </section>
  );
}
