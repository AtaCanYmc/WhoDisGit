import React, { useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import { computeRepoMetrics } from '../../domain/analytics';
import { isComplete } from '../../domain/dataset';
import type { Language, WorkspaceTexts } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { buttonClass } from '../../shared/components/Button';
import { GithubIcon } from '../../shared/components/GithubIcon';
import { formatCount } from '../../shared/format';
import { toSafeExternalUrl } from '../../shared/security/urls';
import type { ThemeMode } from '../../types/github';
import { BestRepositories } from './BestRepositories';
import { ContributionChart } from './ContributionChart';
import { ProfileEvidence } from './ProfileEvidence';
import { ProfileOverview, type ViewLinks } from './ProfileOverview';

function memberSince(createdAt: string | undefined, lang: Language): string | null {
  const date = new Date(createdAt ?? '');
  if (Number.isNaN(date.getTime())) return null;
  const formatted = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
  const years = new Date().getFullYear() - date.getFullYear();
  return years > 0 ? `${formatted} (${new Intl.NumberFormat(lang, { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(years)})` : formatted;
}

interface ProfileViewProps {
  analysis: Analysis;
  isDemo: boolean;
  links: ViewLinks;
  theme: ThemeMode;
  lang: Language;
  t: WorkspaceTexts;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ analysis, isDemo, links, theme, lang, t }) => {
  const { profile, repos } = analysis;
  const metrics = useMemo(() => computeRepoMetrics(repos.items), [repos]);
  const exact = isComplete(repos);
  const profileUrl = toSafeExternalUrl(profile.html_url);
  const blogUrl = toSafeExternalUrl(profile.blog);

  const facts: [string, React.ReactNode][] = [
    [t.metricMemberSince, memberSince(profile.created_at, lang)],
    [t.profileLocation, profile.location],
    [t.profileCompany, profile.company],
    [
      t.profileWebsite,
      profile.blog && blogUrl && (
        <a href={blogUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4 hover:no-underline">
          {profile.blog.replace(/^https?:\/\//, '')}
        </a>
      ),
    ],
    [t.metricSources, metrics.sources === null || (!exact && repos.items.length === 0) ? t.unknown : formatCount(metrics.sources, lang, exact)],
    // With missing repositories, another language could be ahead.
    [t.metricPrimaryLang, exact ? metrics.topLanguage?.language : t.unknown],
    [t.metricGists, profile.public_gists === undefined ? t.unknown : formatCount(profile.public_gists, lang)],
  ];

  return (
    <div className="space-y-12">
      <div className="space-y-8">
        {profile.bio && <p className="type-wide max-w-prose text-heading">{profile.bio}</p>}
        <ProfileOverview analysis={analysis} isDemo={isDemo} links={links} lang={lang} t={t} />
        <dl className="grid gap-x-14 wide:grid-cols-2">
          {facts
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label} className="grid grid-cols-[minmax(8rem,2fr)_3fr] gap-x-4 border-b border-line py-3">
                <dt className="text-muted">{label}</dt>
                <dd className="font-semibold wrap-anywhere">{value}</dd>
              </div>
            ))}
        </dl>
        {profileUrl && (
          <a href={profileUrl} target="_blank" rel="noopener noreferrer" className={buttonClass()}>
            <GithubIcon />
            {t.openGithubProfile}
            <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
        )}
      </div>
      {repos.items.length > 0 && <BestRepositories repos={repos} lang={lang} t={t} />}
      <ProfileEvidence analysis={analysis} lang={lang} t={t} />
      {/* The chart service looks the name up on GitHub, so a profile without a GitHub page has no chart. */}
      {profileUrl && <ContributionChart key={profile.login} login={profile.login} theme={theme} t={t} />}
    </div>
  );
};
