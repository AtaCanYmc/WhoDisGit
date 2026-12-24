import type React from 'react';
import { compareLanguages, computeRepoMetrics } from '../../domain/analytics';
import { isComplete } from '../../domain/dataset';
import type { Language, WorkspaceTexts } from '../../i18n/translations';
import type { ProfileSummary } from '../../services/github/profileSummaries';
import { formatCount } from '../../shared/format';

const LANGUAGE_LIMIT = 10;

interface ComparisonTablesProps {
  names: string[];
  /** Null for a side without a result. Its values are unknown. */
  summaries: (ProfileSummary | null)[];
  lang: Language;
  t: WorkspaceTexts;
}

/** The same measures of both profiles next to each other. */
export const ComparisonTables: React.FC<ComparisonTablesProps> = ({ names, summaries, lang, t }) => {
  const month = new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const percent = new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 0 });

  const columns = summaries.map((summary) => {
    if (!summary) return [];
    const { profile, repos } = summary;
    const exact = isComplete(repos);
    // An incomplete list gives lower bounds, and an empty incomplete one gives nothing.
    const fromRepos = (value: number | null): string => formatCount(exact || repos.items.length > 0 ? value : null, lang, exact);
    const metrics = computeRepoMetrics(repos.items);
    const created = Date.parse(profile.created_at ?? '');
    return [
      formatCount(profile.followers, lang),
      formatCount(profile.following, lang),
      Number.isNaN(created) ? '—' : month.format(created),
      formatCount(profile.public_gists, lang),
      formatCount(profile.public_repos, lang),
      fromRepos(metrics.sources),
      fromRepos(metrics.totalStars),
      fromRepos(Math.max(0, ...repos.items.map((repo) => repo.stargazers_count))),
      fromRepos(metrics.totalForks),
    ];
  });
  const labels = [t.metricFollowers, t.metricFollowing, t.metricMemberSince, t.metricGists, t.metricRepos, t.metricSources, t.metricTotalStars, t.compareTopRepo, t.metricTotalForks];

  const languages = compareLanguages(summaries.map((summary) => summary?.repos.items ?? []));
  const languageValue = (count: number, summary: ProfileSummary | null): string => {
    if (!summary) return '—';
    const { repos } = summary;
    // Missing repositories could have this language, and would change every share.
    if (!isComplete(repos)) return formatCount(count || null, lang, false);
    return count > 0 ? `${formatCount(count, lang)} (${percent.format(count / repos.items.length)})` : formatCount(0, lang);
  };

  return (
    <>
      <PairedTable title={t.compareFactsTitle} head={t.compareMeasure} names={names} rows={labels.map((label, row) => ({ label, values: columns.map((column) => column[row] ?? '—') }))} />
      {languages.length > 0 && (
        <div className="space-y-3">
          <PairedTable
            title={t.compareLanguagesTitle}
            head={t.metricPrimaryLang}
            names={names}
            rows={languages.slice(0, LANGUAGE_LIMIT).map(({ language, counts }) => ({ label: language, values: counts.map((count, index) => languageValue(count, summaries[index])) }))}
          />
          <p className="max-w-prose text-small text-muted">
            {languages.length > LANGUAGE_LIMIT && <span className="block">{t.compareMore(formatCount(languages.length - LANGUAGE_LIMIT, lang))}</span>}
            {t.compareLanguagesNote}
          </p>
        </div>
      )}
    </>
  );
};

const PairedTable: React.FC<{ title: string; head: string; names: string[]; rows: { label: string; values: string[] }[] }> = ({ title, head, names, rows }) => (
  <table className="w-full max-w-5xl table-fixed border-collapse text-left">
    <caption className="type-wide pb-4 text-left text-heading font-semibold">{title}</caption>
    <thead>
      <tr className="border-b border-line-strong align-bottom text-small">
        <th scope="col" className="w-2/5 py-2 pr-3 font-normal text-muted">{head}</th>
        {names.map((name, index) => (
          // The position is the identity of a side. Both can have the same name.
          <th key={index} scope="col" className="py-2 pl-3 text-right font-semibold wrap-anywhere">{name}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map(({ label, values }) => (
        <tr key={label} className="border-b border-line align-baseline">
          <th scope="row" className="py-2.5 pr-3 font-normal text-muted hyphens-auto wrap-break-word">{label}</th>
          {values.map((value, index) => (
            <td key={index} className="type-data py-2.5 pl-3 text-right font-semibold">{value}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);
