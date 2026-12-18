import type React from 'react';
import type { TranslationSchema } from '../../i18n/translations';
import type { AnalysisProgress } from '../../services/github/analyzeProfile';
import { Button } from '../../shared/components/Button';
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
          <div role="status" className="text-small tabular-nums">
            {lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
        <Button onClick={onCancel}>{t.cancelBtn}</Button>
      </div>
      <ProgressBar percent={percent} label={t.analyzingBtn} />
    </div>
  );
};
