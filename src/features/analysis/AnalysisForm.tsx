import React, { useState } from 'react';
import { Eye, EyeOff, Key, RefreshCw, Search } from 'lucide-react';
import type { TranslationSchema } from '../../i18n/translations';
import { GithubIcon } from '../../shared/components/GithubIcon';

const TOKEN_URL = 'https://github.com/settings/tokens/new?description=WhoDisGit';
const inputClass =
  'w-full pl-10 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-slate-400 dark:focus:border-slate-600 focus:ring-1 focus:ring-slate-400 transition-all';
const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300';

interface AnalysisFormProps {
  username: string;
  onUsernameChange: (username: string) => void;
  token: string;
  onTokenChange: (token: string) => void;
  remember: boolean;
  onRememberChange: (remember: boolean) => void;
  recentSearches: string[];
  onRemoveRecent: (login: string) => void;
  loading: boolean;
  onSubmit: () => void;
  t: TranslationSchema;
  children?: React.ReactNode;
}

export const AnalysisForm: React.FC<AnalysisFormProps> = ({
  username,
  onUsernameChange,
  token,
  onTokenChange,
  remember,
  onRememberChange,
  recentSearches,
  onRemoveRecent,
  loading,
  onSubmit,
  t,
  children,
}) => {
  const [showToken, setShowToken] = useState(false);
  return (
    <section className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-sm">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        className="space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label htmlFor="github-username" className={labelClass}>
              {t.usernameLabel} <span className="text-rose-600 dark:text-rose-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <GithubIcon />
              </div>
              <input
                id="github-username"
                type="text"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={t.usernamePlaceholder}
                value={username}
                onChange={(event) => onUsernameChange(event.target.value)}
                className={`${inputClass} pr-3.5 font-medium`}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="github-pat" className={labelClass}>
                {t.patLabel} <span className="text-slate-500 dark:text-slate-400 text-[11px] font-normal normal-case">{t.patOptional}</span>
              </label>
              <a
                href={TOKEN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-cyan-700 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
              >
                <Key className="w-3 h-3" aria-hidden="true" /> {t.patCreateToken}
              </a>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Key className="w-4 h-4" aria-hidden="true" />
              </div>
              <input
                id="github-pat"
                type={showToken ? 'text' : 'password'}
                autoComplete="off"
                spellCheck={false}
                placeholder={t.patPlaceholder}
                value={token}
                onChange={(event) => onTokenChange(event.target.value)}
                className={`${inputClass} pr-10 font-mono`}
              />
              <button
                type="button"
                onClick={() => setShowToken((shown) => !shown)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                aria-label={showToken ? t.hideToken : t.showToken}
              >
                {showToken ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>

        {recentSearches.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">{t.recentSearches}</span>
            {recentSearches.map((login) => (
              <span
                key={login}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-md text-xs text-slate-700 dark:text-slate-300 font-mono"
              >
                <button type="button" onClick={() => onUsernameChange(login)} className="hover:text-cyan-700 dark:hover:text-cyan-400 cursor-pointer">
                  @{login}
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveRecent(login)}
                  className="text-slate-500 dark:text-slate-400 hover:text-rose-600 rounded cursor-pointer leading-none"
                  aria-label={t.removeRecent(login)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800/80">
          <div className="w-full sm:w-auto space-y-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => onRememberChange(event.target.checked)}
                aria-describedby="remember-info"
                className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-slate-900 focus:ring-slate-400 bg-white dark:bg-slate-950"
              />
              <span className="text-xs text-slate-700 dark:text-slate-300">{t.rememberMe}</span>
            </label>
            <p id="remember-info" className="text-[11px] text-slate-600 dark:text-slate-400 max-w-md">
              {t.rememberInfoTooltip}
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-white dark:text-slate-950 text-sm font-semibold rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Search className="w-4 h-4" aria-hidden="true" />}
            <span>{loading ? t.analyzingBtn : t.analyzeBtn}</span>
          </button>
        </div>
      </form>
      {children}
    </section>
  );
};
