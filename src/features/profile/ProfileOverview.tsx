import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { computeRepoMetrics } from '../../domain/analytics';
import { isComplete } from '../../domain/dataset';
import { changesSince, type ChangesSince, type GrowthMetric } from '../../domain/growth';
import type { Language, TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { formatChange, formatCount } from '../../shared/format';

export type ViewLinks = Record<'network' | 'repositories' | 'changes', string>;

interface ProfileOverviewProps {
  analysis: Analysis;
  /** The demo has no history. */
  isDemo: boolean;
  links: ViewLinks;
  lang: Language;
  t: TranslationSchema;
}

const linkClass = 'underline decoration-line-strong underline-offset-4 hover:text-accent hover:decoration-current';

/** The main counts, when they were read, and how they changed since a saved observation. */
export const ProfileOverview: React.FC<ProfileOverviewProps> = ({ analysis, isDemo, links, lang, t }) => {
  const { profile, repos } = analysis;
  const [since, setSince] = useState<ChangesSince | null>(null);

  useEffect(() => {
    if (isDemo) return;
    let isCurrent = true;
    // Without readable history there is nothing to compare. The Changes view says why.
    import('../../storage/historyOperations')
      .then(async ({ historyObservation, readSubjectHistory }) => {
        const { observations, baselineId } = await readSubjectHistory(profile.id);
        if (isCurrent) setSince(changesSince(historyObservation(analysis), observations, baselineId));
      })
      .catch(() => isCurrent && setSince(null));
    return () => {
      isCurrent = false;
    };
  }, [analysis, isDemo, profile.id]);

  const metrics = useMemo(() => computeRepoMetrics(repos.items), [repos]);
  const exact = isComplete(repos);
  const ofRepos = (value: number | null): string => (value === null || (!exact && repos.items.length === 0) ? t.unknown : formatCount(value, lang, exact));
  const counts: [GrowthMetric, string, string, string][] = [
    ['followers', t.metricFollowers, formatCount(profile.followers, lang), links.network],
    ['following', t.metricFollowing, formatCount(profile.following, lang), links.network],
    ['repositories', t.metricRepos, formatCount(profile.public_repos, lang), links.repositories],
    ['stars', t.metricTotalStars, ofRepos(metrics.totalStars), links.repositories],
    ['forks', t.metricTotalForks, ofRepos(metrics.totalForks), links.repositories],
  ];
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' });
  const [first, last] = [analysis.profileCollectedAt, repos.collectedAt].sort().map((value) => new Date(value));

  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:flex sm:flex-wrap sm:gap-x-14">
        {counts.map(([metric, label, value, href]) => (
          <div key={metric}>
            <dt className="text-small text-muted">
              <a href={href} className={`${linkClass} inline-flex min-h-6 items-center`}>{label}</a>
            </dt>
            <dd>
              <span className="type-data text-title font-medium">{value}</span>
              {since?.changes[metric] != null && <span className="type-data block text-small text-muted">{formatChange(since.changes[metric], lang)}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-small text-muted">
        {t.collectedAt(date.formatRange(first, last))}
        {since && (
          <>
            {'. '}
            {t.overviewSince(date.format(new Date(since.capturedAt)))} <a href={links.changes} className={`${linkClass} text-ink`}>{t.growthTitle}</a>
          </>
        )}
      </p>
      {!exact && <p className="text-small text-warn">{t.partialTitle}: {t.metricRepos}</p>}
    </div>
  );
};
