import React, { useState } from 'react';
import { computeRepoMetrics, filterAndSortRepos } from '../../domain/analytics';
import { layoutConjunction, type Region } from '../../domain/conjunction';
import { computeRelationships } from '../../domain/relationships';
import type { Language, TranslationSchema } from '../../i18n/translations';
import { BrandSymbol } from '../../shared/components/BrandSymbol';
import { Button } from '../../shared/components/Button';
import { ConjunctionFigure, RelationGlyph } from '../../shared/components/ConjunctionFigure';
import { fieldClass } from '../../shared/components/Field';
import { formatNumber } from '../../shared/format';
import type { GithubSimpleUser } from '../../types/github';
import { RecentSearches, RememberField, TokenField, type AnalysisFieldsProps } from '../analysis/fields';
import { demoAnalysis, demoDiff } from '../demo/demoProfile';
import { HeroFigure } from './HeroFigure';

const { notFollowingBack, fans, mutuals } = computeRelationships(demoAnalysis.followers, demoAnalysis.following);
const accounts: Record<Region, GithubSimpleUser[]> = { fans: fans ?? [], mutual: mutuals, following: notFollowingBack ?? [] };
const counts = { fans: accounts.fans.length, mutual: accounts.mutual.length, following: accounts.following.length };
const heroPlan = layoutConjunction(counts, -14);
const platePlan = layoutConjunction(counts, -24);

const largestRepos = filterAndSortRepos(demoAnalysis.repos.items, { search: '', minStars: 1, createdYear: 'all', sortBy: 'stars' }).slice(0, 7);
const totalStars = computeRepoMetrics(demoAnalysis.repos.items).totalStars;
const daysBetween = Math.round((Date.parse(demoAnalysis.followers.collectedAt) - Date.parse(demoDiff.previousCapturedAt)) / 86_400_000);

const sectionClass = 'px-[clamp(1rem,4vw,4rem)] py-18 wide:py-30';
const titleClass = 'type-headline text-title';
const USERNAME_ID = 'github-username';

interface LandingProps extends AnalysisFieldsProps {
  onOpenDemo: () => void;
  onOpenSettings: () => void;
  lang: Language;
  /** Messages about this visit, such as a token removed from the link. */
  children?: React.ReactNode;
}

export const Landing: React.FC<LandingProps> = ({ onOpenDemo, onOpenSettings, lang, children, ...fields }) => {
  const { username, onUsernameChange, onSubmit, t } = fields;
  const number = (value: number): string => formatNumber(value, lang);
  const relationLabels: Record<Region, string> = { mutual: t.tabMutuals, fans: t.tabFans, following: t.tabUnfollowers };
  const figureLabel = t.figureAlt(number(demoAnalysis.followers.fetchedCount), number(demoAnalysis.following.fetchedCount), number(counts.mutual));

  return (
    <div className="relative">
      <header className="absolute inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-[clamp(1rem,4vw,4rem)] pt-6">
        <p className="type-wide flex items-center gap-3 text-heading font-semibold [view-transition-name:brand]">
          <BrandSymbol className="size-9 shrink-0 max-[22.49rem]:hidden" />
          WhoDisGit
        </p>
        <Button onClick={onOpenSettings} className="bg-canvas">
          {t.settingsTitle}
        </Button>
      </header>

      <main>
        <div className="group/hero relative flex flex-col px-[clamp(1rem,4vw,4rem)] pt-22 pb-12 wide:min-h-[min(100svh,67.5rem)]">
          {children && <div className="relative z-10 max-w-2xl space-y-3">{children}</div>}

          {/* Cropped by the edge of the page on purpose. On wide screens it ends above the form. */}
          <div className="max-wide:-mx-[clamp(1rem,4vw,4rem)] max-wide:my-6 max-wide:overflow-clip lying:absolute lying:inset-y-0 lying:right-[calc(-1*env(safe-area-inset-right))] lying:m-0 lying:w-[calc(46%+env(safe-area-inset-right))] wide:absolute wide:inset-0 wide:overflow-clip">
            {heroPlan && (
              <HeroFigure
                plan={heroPlan}
                label={figureLabel}
                describe={(region, index) => `${accounts[region][index].login}: ${relationLabels[region]}`}
                className="max-wide:relative max-wide:left-[7%] max-wide:w-[104%] sm:max-wide:left-[18%] sm:max-wide:w-[84%] lying:left-[6%] lying:mt-18 lying:w-[110%] wide:absolute wide:-right-[4vw] wide:bottom-[29rem] wide:w-[clamp(44rem,104vh,64vw)] wide:origin-bottom-right wide:transition-[scale,translate] wide:group-has-[details[open]]/hero:-translate-x-[calc(23.75rem+8vw)] wide:group-has-[details[open]]/hero:scale-65"
              />
            )}
          </div>

          <div className="pointer-events-none relative mt-auto grid items-end gap-x-12 gap-y-6 *:pointer-events-auto lying:mt-0 lying:w-1/2 lying:gap-y-4 wide:grid-cols-[minmax(0,1fr)_minmax(18.75rem,23.75rem)]">
            <h1 className="type-headline type-halo text-hero wide:pointer-events-none">{t.landingTitle}</h1>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
              }}
              className="space-y-3 bg-canvas wide:pt-6 wide:pl-6"
            >
              <p>{t.landingLead}</p>
              <div className="space-y-2">
                <label htmlFor={USERNAME_ID} className="block text-small font-semibold">
                  {t.usernameLabel}
                </label>
                <input
                  id={USERNAME_ID}
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder={t.usernamePlaceholder}
                  value={username}
                  onChange={(event) => onUsernameChange(event.target.value)}
                  className={`${fieldClass} [view-transition-name:username]`}
                  required
                />
              </div>
              <div className="flex flex-wrap gap-2 *:grow">
                <Button type="submit" variant="primary" size="normal">
                  {t.analyzeBtn}
                </Button>
                <Button size="normal" onClick={onOpenDemo}>
                  {t.openDemo}
                </Button>
              </div>
              <RecentSearches {...fields} />
              <details className="text-small">
                <summary className="min-h-6 text-muted hover:text-ink">{t.landingOptions}</summary>
                <div className="space-y-5 pt-4 pb-2">
                  <TokenField {...fields} />
                  <RememberField {...fields} />
                </div>
              </details>
              <a href="#compare" className="inline-flex min-h-6 items-center text-small underline underline-offset-4 hover:no-underline">{t.compareTitle}</a>
              <p className="text-note text-muted">{t.figureNote}</p>
            </form>
          </div>
        </div>

        <Relations labels={relationLabels} number={number} t={t} />

        <section className={sectionClass}>
          <div className="grid items-end gap-x-18 gap-y-6 wide:grid-cols-[7fr_5fr]">
            <h2 className={titleClass}>{t.starsTitle}</h2>
            <p className="max-w-prose text-muted">{t.starsText}</p>
          </div>
          <StarDiscs number={number} />
          <p className="mt-6 text-small text-muted">{t.starsTotal(number(totalStars), number(demoAnalysis.repos.fetchedCount))}</p>
        </section>

        <Changes number={number} lang={lang} t={t} />

        <section className={`${sectionClass} grid gap-x-18 gap-y-12 wide:grid-cols-[5fr_7fr]`}>
          <h2 className={`${titleClass} self-start wide:sticky wide:top-12`}>{t.factsTitle}</h2>
          <dl className="space-y-10">
            {[
              [t.factDataTitle, t.factDataText],
              [t.factTokenTitle, t.factTokenText],
              [t.factMissingTitle, t.factMissingText],
              [t.factCopyTitle, t.factCopyText],
            ].map(([title, text]) => (
              <div key={title}>
                <dt className="type-wide text-heading font-semibold">{title}</dt>
                <dd className="mt-2 max-w-prose text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={`${sectionClass} space-y-10 bg-surface`}>
          <h2 className="type-headline text-display">{t.closingTitle}</h2>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="normal"
              onClick={() => {
                const field = document.getElementById(USERNAME_ID);
                field?.scrollIntoView({ block: 'center' });
                field?.focus({ preventScroll: true });
              }}
            >
              {t.closingAction}
            </Button>
            <Button size="normal" onClick={onOpenDemo}>
              {t.openDemo}
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
};

type NumberFormat = (value: number) => string;

const Relations: React.FC<{ labels: Record<Region, string>; number: NumberFormat; t: TranslationSchema }> = ({ labels, number, t }) => {
  const [highlight, setHighlight] = useState<Region | null>(null);
  const texts: Record<Region, string> = { mutual: t.relationMutualText, fans: t.relationFansText, following: t.relationFollowingText };
  const followerCount = number(demoAnalysis.followers.fetchedCount);
  const followingCount = number(demoAnalysis.following.fetchedCount);
  return (
    <section className={`${sectionClass} grid items-center gap-x-18 gap-y-10 bg-surface wide:grid-cols-[7fr_5fr]`}>
      <figure className="space-y-4">
        {platePlan && (
          <ConjunctionFigure plan={platePlan} label={t.figureAlt(followerCount, followingCount, number(counts.mutual))} highlight={highlight && [highlight]} className="mx-auto block w-full max-w-3xl" />
        )}
        <figcaption className="mx-auto flex max-w-3xl flex-wrap justify-between gap-x-6 text-small font-semibold">
          <span>{t.followersCount(followerCount)}</span>
          <span>{t.followingCount(followingCount)}</span>
        </figcaption>
      </figure>
      <div>
        <h2 className={titleClass}>{t.relationsTitle}</h2>
        <div className="mt-8 border-t border-line-strong">
          {(['mutual', 'fans', 'following'] as const).map((region) => (
            <button
              key={region}
              type="button"
              aria-pressed={highlight === region}
              onClick={() => setHighlight(highlight === region ? null : region)}
              className="grid w-full grid-cols-[1.25rem_1fr_auto] items-center gap-x-4 gap-y-1 border-b border-line py-4 text-left hover:border-ink aria-pressed:border-ink aria-pressed:shadow-[0_1px_0_var(--ink)]"
            >
              <RelationGlyph region={region} />
              <span className="type-wide text-heading font-semibold">{labels[region]}</span>
              <span className="type-data text-title font-medium">{number(counts[region])}</span>
              <span className="col-span-2 col-start-2 text-small text-muted">{texts[region]}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

/** One dot per star, packed like the seeds of a sunflower, so the area of a disc follows from the count. */
function starField(stars: number): { path: string; radius: number } {
  let path = '';
  for (let index = 0; index < stars; index++) {
    const distance = 10 * Math.sqrt(index + 0.5);
    const angle = index * Math.PI * (3 - Math.sqrt(5));
    path += `M${(Math.cos(angle) * distance).toFixed(1)} ${(Math.sin(angle) * distance).toFixed(1)}h0`;
  }
  return { path, radius: 10 * Math.sqrt(stars) + 6 };
}
const starFields = largestRepos.map((repo) => ({ repo, ...starField(repo.stargazers_count) }));
const radiusSum = starFields.reduce((sum, { radius }) => sum + radius, 0);

const StarDiscs: React.FC<{ number: NumberFormat }> = ({ number }) => (
  <ul className="mt-12 max-wide:space-y-5 wide:flex wide:items-end wide:justify-between wide:gap-4">
    {starFields.map(({ repo, path, radius }) => (
      <li
        key={repo.id}
        className="max-wide:grid max-wide:grid-cols-[minmax(0,24rem)_minmax(6rem,1fr)] max-wide:items-center max-wide:gap-6 wide:w-(--share) wide:min-w-20"
        style={{ '--share': `${(radius / radiusSum) * 100}%`, '--size': `${(radius / starFields[0].radius) * 100}%` } as React.CSSProperties}
      >
        <svg viewBox={`${-radius} ${-radius} ${2 * radius} ${2 * radius}`} aria-hidden="true" className="max-wide:w-(--size) max-wide:justify-self-center wide:w-full">
          <path d={path} className="stroke-measure" strokeWidth={11} strokeLinecap="round" />
        </svg>
        <div className="min-w-0 wide:mt-4">
          <p className="truncate text-small">{repo.name}</p>
          <p className="type-data text-heading font-medium">{number(repo.stargazers_count)}</p>
        </div>
      </li>
    ))}
  </ul>
);

/** Two dates and what is unknown between them. */
const Changes: React.FC<{ number: NumberFormat; lang: Language; t: TranslationSchema }> = ({ number, lang, t }) => {
  const { newFollowers, lostFollowers, previousCapturedAt } = demoDiff;
  const followersNow = demoAnalysis.followers.fetchedCount;
  const ends = [
    { date: previousCapturedAt, followers: followersNow - newFollowers.length + lostFollowers.length },
    { date: demoAnalysis.followers.collectedAt, followers: followersNow },
  ];
  return (
    <section className={`${sectionClass} bg-surface`}>
      <div className="grid items-end gap-x-18 gap-y-6 wide:grid-cols-[7fr_5fr]">
        <h2 className={titleClass}>{t.changesTitle}</h2>
        <p className="max-w-prose text-muted">{t.changesText}</p>
      </div>
      <div className="mt-14 grid gap-y-6 wide:grid-cols-[auto_1fr_auto]">
        {ends.map(({ date, followers }, index) => (
          <div key={date} className={index === 0 ? '' : 'max-wide:order-3 wide:col-start-3 wide:text-right'}>
            <h3 className="type-wide text-heading font-semibold">{new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))}</h3>
            <p className="mt-1">{t.followersCount(number(followers))}</p>
          </div>
        ))}
        <div className="max-wide:order-2 max-wide:border-l-2 max-wide:border-dashed max-wide:border-line-strong max-wide:py-4 max-wide:pl-6 wide:col-start-2 wide:row-start-1 wide:px-10 wide:text-center">
          <p className="wide:mt-3.5 wide:border-t-2 wide:border-dashed wide:border-line-strong wide:pt-4">
            <span className="font-semibold">{t.changesBetween(number(daysBetween))}</span>
            <span className="mt-1 block text-small text-muted">{t.changesBetweenText}</span>
          </p>
          <div className="mt-8 flex flex-wrap gap-x-18 gap-y-6 text-left wide:justify-center">
            {[
              { title: t.changesNew(number(newFollowers.length)), users: newFollowers, color: 'text-good' },
              { title: t.changesLost(number(lostFollowers.length)), users: lostFollowers, color: 'text-bad' },
            ].map(({ title, users, color }) => (
              <div key={title}>
                <h4 className={`font-semibold ${color}`}>{title}</h4>
                <ul className="mt-2 space-y-1 font-mono text-small">
                  {users.map((user) => (
                    <li key={user.id}>{user.login}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-10 text-small text-muted">{t.exampleData}</p>
    </section>
  );
};
