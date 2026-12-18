import React, { useMemo, useState } from 'react';
import {
  BookOpen, Building2, Calendar, Code2, ExternalLink, FolderGit2, GitFork, HeartHandshake, Link2, MapPin, Star, UserCheck, Users, UserX,
  type LucideIcon,
} from 'lucide-react';
import { computeRepoMetrics } from '../../domain/analytics';
import { isComplete } from '../../domain/dataset';
import type { Relationships } from '../../domain/relationships';
import type { Language, TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { GithubIcon } from '../../shared/components/GithubIcon';
import { SectionHeader } from '../../shared/components/SectionHeader';
import { toSafeExternalUrl } from '../../shared/security/urls';
import type { ActiveTab, ThemeMode } from '../../types/github';
import { ContributionChart } from './ContributionChart';

const TONES = {
  neutral: { accent: 'text-slate-600 dark:text-slate-400', value: 'text-slate-900 dark:text-slate-100' },
  rose: { accent: 'text-rose-700 dark:text-rose-400', value: 'text-rose-700 dark:text-rose-400' },
  amber: { accent: 'text-amber-700 dark:text-amber-400', value: 'text-slate-900 dark:text-slate-100' },
  emerald: { accent: 'text-emerald-700 dark:text-emerald-400', value: 'text-slate-900 dark:text-slate-100' },
};

interface MetricCardProps {
  label: string;
  description: string;
  value: string | number;
  icon: LucideIcon;
  tone?: keyof typeof TONES;
  onClick: () => void;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, description, value, icon: Icon, tone = 'neutral', onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-100/70 dark:hover:bg-slate-900/90 rounded-lg p-3.5 flex flex-col justify-between text-left transition-colors cursor-pointer"
  >
    <span className={`flex items-center justify-between w-full mb-1.5 ${TONES[tone].accent}`}>
      <span className="text-[10px] font-semibold uppercase tracking-wider">{label}</span>
      <Icon className="w-4 h-4" aria-hidden="true" />
    </span>
    <span className="w-full">
      <span className={`font-mono text-2xl font-bold ${TONES[tone].value}`}>{value}</span>
      <span className="block text-[10px] text-slate-600 dark:text-slate-400 mt-0.5 truncate">{description}</span>
    </span>
  </button>
);

const SmallMetric: React.FC<{ label: string; value: React.ReactNode; icon: LucideIcon; iconClass: string }> = ({ label, value, icon: Icon, iconClass }) => (
  <div className="p-3 bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 rounded-lg flex items-center gap-3">
    <div className={`p-2 rounded-md shrink-0 ${iconClass}`}>
      <Icon className="w-4 h-4" aria-hidden="true" />
    </div>
    <div className="truncate">
      <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">{label}</span>
      <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100 truncate block">{value}</span>
    </div>
  </div>
);

function memberSince(createdAt: string | undefined, lang: Language): string | null {
  const date = new Date(createdAt ?? '');
  if (Number.isNaN(date.getTime())) return null;
  const formatted = new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric' }).format(date);
  const years = new Date().getFullYear() - date.getFullYear();
  return years > 0 ? `${formatted} (${years}y)` : formatted;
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
  const blogUrl = toSafeExternalUrl(profile.blog);
  // Totals over a partial repository list are lower bounds and say so.
  const atLeast = (value: number): string => (isComplete(repos) ? String(value) : `≥ ${value}`);

  return (
    <section id="profile-section" className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-sm space-y-5">
      <SectionHeader
        icon={<img src={profile.avatar_url} alt="" className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 object-cover shrink-0" />}
        title={profile.name || profile.login}
        badge={
          <>
            <span className="text-xs font-mono font-normal text-slate-600 dark:text-slate-400">@{profile.login}</span>
            {profile.hireable && (
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
                Hireable
              </span>
            )}
          </>
        }
        subtitle={t.profileSectionSubtitle}
        isOpen={isOpen}
        onToggle={() => setIsOpen((open) => !open)}
        t={t}
        action={
          <a
            href={toSafeExternalUrl(profile.html_url) ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <GithubIcon className="w-3.5 h-3.5" />
            <span>{t.openGithubProfile}</span>
            <ExternalLink className="w-3 h-3 text-slate-400" aria-hidden="true" />
          </a>
        }
      />

      {isOpen && (
        <div className="space-y-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          {profile.bio && <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed max-w-2xl">{profile.bio}</p>}

          <div className="flex items-center gap-x-4 gap-y-2 flex-wrap text-xs text-slate-600 dark:text-slate-400">
            {profile.location && (
              <span className="inline-flex items-center gap-1.5 truncate">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                {profile.location}
              </span>
            )}
            {profile.company && (
              <span className="inline-flex items-center gap-1.5 truncate">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                {profile.company}
              </span>
            )}
            {profile.blog && blogUrl && (
              <a
                href={blogUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-cyan-700 dark:hover:text-cyan-400 truncate max-w-xs transition-colors"
              >
                <Link2 className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="truncate">{profile.blog.replace(/^https?:\/\//, '')}</span>
              </a>
            )}
            {joined && (
              <span className="inline-flex items-center gap-1.5 truncate">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                {t.metricMemberSince}: {joined}
              </span>
            )}
            <span>{t.collectedAt(new Date(analysis.followers.collectedAt).toLocaleString(lang))}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <MetricCard label={t.metricUnfollowers} description={t.metricUnfollowersDesc} value={relationships.notFollowingBack?.length ?? '—'} icon={UserX} tone="rose" onClick={() => onOpenNetwork('unfollowers')} />
            <MetricCard label={t.metricTotalStars} description={t.metricTotalStarsDesc} value={atLeast(metrics.totalStars)} icon={Star} tone="amber" onClick={onOpenRepositories} />
            <MetricCard label={t.metricFollowers} description={t.metricFollowersDesc} value={profile.followers} icon={Users} onClick={() => onOpenNetwork('fans')} />
            <MetricCard label={t.metricFollowing} description={t.metricFollowingDesc} value={profile.following} icon={UserCheck} onClick={() => onOpenNetwork('following')} />
            <MetricCard label={t.metricMutuals} description={t.metricMutualsDesc} value={relationships.mutualsComplete ? relationships.mutuals.length : `≥ ${relationships.mutuals.length}`} icon={HeartHandshake} tone="emerald" onClick={() => onOpenNetwork('mutuals')} />
            <MetricCard label={t.metricRepos} description={t.metricReposDesc} value={profile.public_repos} icon={BookOpen} onClick={onOpenRepositories} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <SmallMetric label={t.metricTotalForks} value={atLeast(metrics.totalForks)} icon={GitFork} iconClass="bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400" />
            <SmallMetric label={t.metricGists} value={profile.public_gists ?? 0} icon={BookOpen} iconClass="bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400" />
            <SmallMetric label={t.metricPrimaryLang} value={metrics.topLanguage?.language ?? '—'} icon={Code2} iconClass="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400" />
            <SmallMetric label={t.metricSources} value={`${metrics.sources} / ${repos.fetchedCount}`} icon={FolderGit2} iconClass="bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400" />
          </div>

          <ContributionChart key={profile.login} login={profile.login} theme={theme} t={t} />
        </div>
      )}
    </section>
  );
};
