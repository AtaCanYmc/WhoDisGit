import type React from 'react';
import { RefreshCw } from 'lucide-react';
import type { TranslationSchema } from '../../i18n/translations';
import type { AnalysisProgress } from '../../services/github/analyzeProfile';

interface Props {
  progress: AnalysisProgress;
  onCancel: () => void;
  t: TranslationSchema;
}

export const AnalysisProgressPanel: React.FC<Props> = ({ progress, onCancel, t }) => {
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
    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 font-mono" role="status">
          <RefreshCw className="w-3.5 h-3.5 mt-0.5 animate-spin motion-reduce:animate-none text-slate-500" aria-hidden="true" />
          <div>
            {lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          {t.cancelBtn}
        </button>
      </div>
      <div
        role="progressbar"
        aria-label={t.analyzingBtn}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden"
      >
        <div className="bg-slate-900 dark:bg-slate-100 h-full transition-[width] motion-reduce:transition-none" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
};
