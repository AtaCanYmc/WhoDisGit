import type React from 'react';
import { Check, CircleHelp, Minus } from 'lucide-react';
import { computeRepoMetrics } from '../../domain/analytics';
import { isComplete } from '../../domain/dataset';
import { fullYears, profileChecklist, reachedMilestones, type ChecklistField, type MilestoneKind } from '../../domain/profileEvidence';
import type { Language, WorkspaceTexts } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { formatNumber } from '../../shared/format';

const ICONS = { public: Check, empty: Minus, unknown: CircleHelp };

/** Which public fields are filled in, and which round numbers are reached. Both are facts and not a score. */
export const ProfileEvidence: React.FC<{ analysis: Analysis; lang: Language; t: WorkspaceTexts }> = ({ analysis: { profile, profileCollectedAt, repos }, lang, t }) => {
  const checklist = profileChecklist(profile);
  const isKnown = isComplete(repos) || repos.items.length > 0;
  const milestones = reachedMilestones({
    followers: profile.followers,
    repositories: profile.public_repos,
    stars: isKnown ? computeRepoMetrics(repos.items).totalStars : null,
    languages: isKnown ? new Set(repos.items.map(({ language }) => language).filter(Boolean)).size : null,
    years: fullYears(profile.created_at, profileCollectedAt),
  });
  const fields: Record<ChecklistField, string> = { name: t.columnName, bio: t.checklistBio, location: t.profileLocation, company: t.profileCompany, blog: t.profileWebsite };
  const states = { public: t.checklistPublic, empty: t.checklistEmpty, unknown: t.unknown };
  const kinds: Record<MilestoneKind, string> = { followers: t.metricFollowers, repositories: t.metricRepos, stars: t.metricTotalStars, languages: t.milestoneLanguages, years: t.milestoneYears };

  return (
    <div className="grid gap-x-14 gap-y-10 wide:grid-cols-2">
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="type-wide text-heading font-semibold">{t.checklistTitle}</h2>
          <p className="max-w-prose text-small text-muted">{t.checklistExplain}</p>
        </div>
        <ul aria-label={t.checklistTitle} className="border-t border-line">
          {checklist.map(({ field, state }) => {
            const Icon = ICONS[state];
            return (
              <li key={field} className="flex items-center gap-3 border-b border-line py-2.5">
                <Icon className={`size-4 shrink-0 ${state === 'public' ? 'text-good' : 'text-muted'}`} strokeWidth={1.75} aria-hidden="true" />
                <span className="flex-1">{fields[field]}</span>
                <span className="text-small text-muted">{states[state]}</span>
              </li>
            );
          })}
        </ul>
      </section>
      {milestones.length > 0 && (
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="type-wide text-heading font-semibold">{t.milestoneTitle}</h2>
            <p className="max-w-prose text-small text-muted">{t.milestoneExplain}</p>
          </div>
          <ul aria-label={t.milestoneTitle} className="flex flex-wrap gap-2">
            {milestones.map(({ kind, threshold }) => (
              <li key={kind} className="rounded-xs border border-line-strong px-3 py-1.5 text-small">
                {kinds[kind]} <span className="type-data font-semibold">{formatNumber(threshold, lang)}+</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
