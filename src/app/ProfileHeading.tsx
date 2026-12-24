import React, { lazy, Suspense, useState } from 'react';
import { isComplete } from '../domain/dataset';
import type { Language, TranslationSchema } from '../i18n/translations';
import type { Analysis } from '../services/github/analyzeProfile';
import { Button, buttonClass } from '../shared/components/Button';
import type { ThemeMode } from '../types/github';
import { LoadErrorBoundary } from './LoadErrorBoundary';
import type { Route, View } from './route';
import { routeHash, VIEWS } from './route';

const CardDialog = lazy(() => import('../features/card/CardDialog').then((module) => ({ default: module.CardDialog })));

interface ProfileHeadingProps {
  analysis: Analysis;
  isDemo: boolean;
  theme: ThemeMode;
  route: Extract<Route, { view: View }>;
  headingRef: React.Ref<HTMLHeadingElement>;
  lang: Language;
  t: TranslationSchema;
}

export const viewLabels = (t: TranslationSchema): Record<View, string> => ({
  network: t.viewNetwork,
  changes: t.viewChanges,
  repositories: t.viewRepositories,
  profile: t.viewProfile,
});

/** Who was analyzed, how far the data can be trusted, and the views of it. */
export const ProfileHeading: React.FC<ProfileHeadingProps> = ({ analysis, isDemo, theme, route, headingRef, lang, t }) => {
  const [isCardOpen, setIsCardOpen] = useState(false);
  const { profile, followers, following, repos } = analysis;
  const labels = viewLabels(t);
  const collectedAt = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(followers.collectedAt));
  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-x-14 gap-y-4">
        <div className="flex min-w-0 items-center gap-5">
          <img src={profile.avatar_url} alt="" className="size-18 shrink-0 rounded-full bg-raised object-cover max-sm:size-14" />
          <div className="min-w-0">
            <h1 ref={headingRef} tabIndex={-1} className="type-headline text-title wrap-anywhere outline-none">
              {profile.name || profile.login}
            </h1>
            <p className="mt-1.5 flex flex-wrap items-baseline gap-x-4 text-small text-muted">
              <span className="font-mono">@{profile.login}</span>
              {profile.hireable && <span className="text-good">{t.hireable}</span>}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 max-sm:w-full max-sm:justify-between">
          <p className="text-small wide:text-right">
            <span className="block font-semibold">{[followers, following, repos].every(isComplete) ? t.stateComplete : t.partialTitle}</span>
            <span className="text-muted">{t.collectedAt(collectedAt)}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {/* The profile of the demo does not exist on GitHub. */}
            {!isDemo && <a href={routeHash({ kind: 'compare', logins: [profile.login, ''] })} className={buttonClass()}>{t.compareBtn}</a>}
            <Button onClick={() => setIsCardOpen(true)}>{t.cardOpen}</Button>
          </div>
        </div>
      </div>
      {isCardOpen && (
        <LoadErrorBoundary t={t}>
          <Suspense>
            <CardDialog analysis={analysis} isDemo={isDemo} theme={theme} onClose={() => setIsCardOpen(false)} lang={lang} t={t} />
          </Suspense>
        </LoadErrorBoundary>
      )}
      <nav aria-label={t.viewsLabel} className="border-b border-line">
        <ul className="-mb-px flex flex-wrap gap-x-7 max-sm:justify-between max-sm:gap-x-2 max-sm:text-small max-[22.49rem]:text-note">
          {VIEWS.map((view) => (
            <li key={view}>
              <a
                href={routeHash({ ...route, view })}
                aria-current={view === route.view ? 'page' : undefined}
                className="relative flex min-h-11 items-center before:absolute before:inset-y-0 before:-inset-x-1 sm:before:-inset-x-3.5 border-b-2 border-transparent text-muted forced-colors:not-aria-[current]:border-[Canvas] hover:text-ink aria-[current]:border-ink aria-[current]:font-semibold aria-[current]:text-ink"
              >
                {labels[view]}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};
