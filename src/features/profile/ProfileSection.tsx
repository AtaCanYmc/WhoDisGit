import React, { useMemo, useState } from 'react';
import { Building2, Calendar, ExternalLink, Link2, MapPin, type LucideIcon } from 'lucide-react';
import { computeRepoMetrics } from '../../domain/analytics';
import { isComplete } from '../../domain/dataset';
import type { Relationships } from '../../domain/relationships';
import type { Language, TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { buttonClass } from '../../shared/components/Button';
import { GithubIcon } from '../../shared/components/GithubIcon';
import { Section } from '../../shared/components/Section';
import { formatCount } from '../../shared/format';
import { toSafeExternalUrl } from '../../shared/security/urls';
import type { ActiveTab, ThemeMode } from '../../types/github';
import { ContributionChart } from './ContributionChart';

const MetricButton: React.FC<{ label: string; description: string; value: string; onClick: () => void }> = ({ label, description, value, onClick }) => (
  <button type="button" onClick={onClick} className="flex flex-col bg-surface p-4 text-left transition-colors duration-100 hover:bg-raised focus-visible:-outline-offset-2 motion-reduce:transition-none">
    <span className="text-small font-semibold">{label}</span>
    <span className="type-wide my-1 text-figure font-semibold tabular-nums">{value}</span>
    <span className="mt-auto text-note text-muted">{description}</span>
  </button>
);

const Detail: React.FC<{ icon: LucideIcon; children: React.ReactNode }> = ({ icon: Icon, children }) => (
  <span className="inline-flex max-w-full items-center gap-1.5">
    <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
    <span className="min-w-0 truncate">{children}</span>
  </span>
);

function memberSince(createdAt: string | undefined, lang: Language): string | null {
  const date = new Date(createdAt ?? '');
  if (Number.isNaN(date.getTime())) return null;
  const formatted = new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric' }).format(date);
  const years = new Date().getFullYear() - date.getFullYear();
  return years > 0 ? `${formatted} (${new Intl.NumberFormat(lang, { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(years)})` : formatted;
}

interface ProfileSectionProps {
  analysis: Analysis;
  relationships: Relationships;
  theme: ThemeMode;
  lang: Language;
  t: TranslationSchema;
  onOpenNetwork: (tab: ActiveTab) => void;
  onOpenRepositories: () => void;
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({ analysis, relationships, theme, lang, t, onOpenNetwork, onOpenRepositories }) => {
  const [isOpen, setIsOpen] = useState(true);
  const { profile, repos } = analysis;
  const metrics = useMemo(() => computeRepoMetrics(repos.items), [repos]);
  const joined = memberSince(profile.created_at, lang);
  const profileUrl = toSafeExternalUrl(profile.html_url);
  const blogUrl = toSafeExternalUrl(profile.blog);
  // Totals over a partial repository list are lower bounds and say so.
  const repoTotal = (value: number): string => formatCount(value, lang, isComplete(repos));
  const details = [
    { label: t.metricTotalForks, value: repoTotal(metrics.totalForks) },
    { label: t.metricGists, value: formatCount(profile.public_gists ?? 0, lang) },
    { label: t.metricPrimaryLang, value: metrics.topLanguage?.language ?? '—' },
    { label: t.metricSources, value: `${formatCount(metrics.sources, lang)} / ${formatCount(repos.fetchedCount, lang)}` },
  ];

  return (
    <Section
      id="profile-section"
      image={<img src={profile.avatar_url} alt="" className="size-14 shrink-0 rounded-full bg-raised object-cover" />}
      title={profile.name || profile.login}
      badge={
        <>
          <span className="font-mono text-small font-normal text-muted">@{profile.login}</span>
          {profile.hireable && <span className="text-small font-normal text-good">{t.hireable}</span>}
        </>
      }
      subtitle={t.profileSectionSubtitle}
      isOpen={isOpen}
      onToggle={() => setIsOpen((open) => !open)}
      t={t}
      action={
        profileUrl && (
          <a href={profileUrl} target="_blank" rel="noopener noreferrer" className={`${buttonClass()} max-sm:hidden`}>
            <GithubIcon />
            {t.openGithubProfile}
            <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
        )
      }
    >
      {profile.bio && <p className="max-w-prose">{profile.bio}</p>}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-small text-muted">
        {profile.location && <Detail icon={MapPin}>{profile.location}</Detail>}
        {profile.company && <Detail icon={Building2}>{profile.company}</Detail>}
        {profile.blog && blogUrl && (
          <Detail icon={Link2}>
            <a href={blogUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4 hover:no-underline">
              {profile.blog.replace(/^https?:\/\//, '')}
            </a>
          </Detail>
        )}
        {joined && (
          <Detail icon={Calendar}>
            {t.metricMemberSince}: {joined}
          </Detail>
        )}
        <span>{t.collectedAt(new Date(analysis.followers.collectedAt).toLocaleString(lang))}</span>
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
        <MetricButton label={t.metricUnfollowers} description={t.metricUnfollowersDesc} value={formatCount(relationships.notFollowingBack?.length, lang)} onClick={() => onOpenNetwork('unfollowers')} />
        <MetricButton label={t.metricTotalStars} description={t.metricTotalStarsDesc} value={repoTotal(metrics.totalStars)} onClick={onOpenRepositories} />
        <MetricButton label={t.metricFollowers} description={t.metricFollowersDesc} value={formatCount(profile.followers, lang)} onClick={() => onOpenNetwork('fans')} />
        <MetricButton label={t.metricFollowing} description={t.metricFollowingDesc} value={formatCount(profile.following, lang)} onClick={() => onOpenNetwork('following')} />
        <MetricButton label={t.metricMutuals} description={t.metricMutualsDesc} value={formatCount(relationships.mutuals.length, lang, relationships.mutualsComplete)} onClick={() => onOpenNetwork('mutuals')} />
        <MetricButton label={t.metricRepos} description={t.metricReposDesc} value={formatCount(profile.public_repos, lang)} onClick={onOpenRepositories} />
      </div>

      <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-small text-muted">{label}</dt>
            <dd className="font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      {/* The chart service looks the name up on GitHub, so a profile without a GitHub page has no chart. */}
      {profileUrl && <ContributionChart key={profile.login} login={profile.login} theme={theme} t={t} />}
    </Section>
  );
};
