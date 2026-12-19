import React, { useMemo } from 'react';
import { layoutApart } from '../../domain/conjunction';
import type { TranslationSchema } from '../../i18n/translations';
import type { AnalysisProgress } from '../../services/github/analyzeProfile';
import { PAGE_SIZE } from '../../services/github/pagination';
import { Button } from '../../shared/components/Button';
import { ApartMarks, figureViewBox } from '../../shared/components/ConjunctionFigure';
import { ProgressBar } from '../../shared/components/ProgressBar';

interface Props {
  username: string;
  progress: AnalysisProgress;
  onCancel: () => void;
  t: TranslationSchema;
}

export const AnalysisProgressPanel: React.FC<Props> = ({ username, progress, onCancel, t }) => {
  let lines = [t.fetchingProfile];
  let percent = 0;
  if (progress.stage === 'lists') {
    const { followers, following, repos } = progress.pages;
    const all = [followers, following, repos];
    const total = all.reduce((sum, page) => sum + page.total, 0);
    percent = total ? Math.round((all.reduce((sum, page) => sum + page.done, 0) / total) * 100) : 100;
    lines = progress.waitingMs
      ? [t.waitingForLimit(Math.ceil(progress.waitingMs / 1000))]
      : [
          ...(followers.done < followers.total ? [t.fetchingFollowers(followers.done, followers.total)] : []),
          ...(following.done < following.total ? [t.fetchingFollowing(following.done, following.total)] : []),
          ...(repos.done < repos.total ? [t.calculatingStars] : []),
        ];
  }
  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h1 className="type-headline text-title wrap-anywhere">{username}</h1>
          {/* Not announced, because it changes with every page. Dashboard announces the start and the end.
              Room for three lines, so that the figure below does not move. */}
          <div className="min-h-18 text-small tabular-nums">
            {lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
        <Button onClick={onCancel}>{t.cancelBtn}</Button>
      </div>
      <ProgressBar percent={percent} label={t.analyzingBtn} />
      <LoadingFigure progress={progress} />
    </div>
  );
};

const NOTHING_LOADED = { followers: 0, following: 0 };

/** The lists as they arrive, one mark per account. Decorative: the status text above says the same. */
const LoadingFigure: React.FC<{ progress: AnalysisProgress }> = ({ progress }) => {
  const expected = progress.stage === 'lists' ? progress.expected : null;
  // Two equal rings until the profile says how long the lists are.
  const plan = useMemo(() => layoutApart(expected ?? { followers: 1, following: 1 }), [expected]);
  if (!plan) return null;
  const loaded =
    progress.stage === 'lists'
      ? { followers: progress.pages.followers.done * PAGE_SIZE, following: progress.pages.following.done * PAGE_SIZE }
      : NOTHING_LOADED;
  return (
    <svg viewBox={figureViewBox(plan).join(' ')} fill="none" aria-hidden="true" className="mx-auto block h-[min(48svh,26rem)] w-full max-w-4xl">
      <ApartMarks plan={plan} loaded={loaded} />
    </svg>
  );
};
