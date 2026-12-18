import React, { useState } from 'react';
import { Activity, ExternalLink } from 'lucide-react';
import type { TranslationSchema } from '../../i18n/translations';
import type { ThemeMode } from '../../types/github';

/** The image comes from a third party, so it loads only after the user agrees. Mount with key={login}. */
export const ContributionChart: React.FC<{ login: string; theme: ThemeMode; t: TranslationSchema }> = ({ login, theme, t }) => {
  const [accepted, setAccepted] = useState(false);
  return (
    <div className="p-4 sm:p-5 bg-slate-50/60 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 rounded-xl space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-md bg-cyan-100 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400">
            <Activity className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight">{t.commitActivityTitle}</h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">{t.commitActivitySubtitle}</p>
          </div>
        </div>
        <a
          href={`https://github.com/${encodeURIComponent(login)}?tab=overview`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors self-start sm:self-auto"
        >
          <span>{t.viewOnGithub}</span>
          <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </a>
      </div>

      {accepted ? (
        <div className="overflow-x-auto py-2 px-1 bg-white/60 dark:bg-slate-900/40 rounded-lg border border-slate-200/60 dark:border-slate-800/80" tabIndex={0} role="group" aria-label={t.commitActivityTitle}>
          <img
            src={`https://ghchart.rshah.org/${theme === 'dark' ? '06b6d4' : '0284c7'}/${encodeURIComponent(login)}`}
            alt={`${t.commitActivityTitle}: ${login}`}
            referrerPolicy="no-referrer"
            className="w-full min-w-[650px] max-h-[140px] object-contain mx-auto select-none"
          />
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-600 dark:text-slate-400">{t.chartNotice}</p>
          <button
            type="button"
            onClick={() => setAccepted(true)}
            className="shrink-0 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {t.chartLoad}
          </button>
        </div>
      )}
    </div>
  );
};
