import React, { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import type { TranslationSchema } from '../../i18n/translations';
import { IconButton } from '../../shared/components/Button';
import { fieldClass } from '../../shared/components/Field';

const TOKEN_URL = 'https://github.com/settings/tokens/new?description=WhoDisGit';

export interface AnalysisFieldsProps {
  username: string;
  onUsernameChange: (username: string) => void;
  token: string;
  onTokenChange: (token: string) => void;
  remember: boolean;
  onRememberChange: (remember: boolean) => void;
  recentSearches: string[];
  onRemoveRecent: (login: string) => void;
  onSubmit: () => void;
  t: TranslationSchema;
}

export const TokenField: React.FC<Pick<AnalysisFieldsProps, 'token' | 'onTokenChange' | 't'>> = ({ token, onTokenChange, t }) => {
  const [showToken, setShowToken] = useState(false);
  return (
    <div className="space-y-2">
      <label htmlFor="github-pat" className="block text-small font-semibold">
        {t.patLabel} <span className="font-normal text-muted">{t.patOptional}</span>
      </label>
      <div className="relative">
        <input
          id="github-pat"
          type={showToken ? 'text' : 'password'}
          autoComplete="off"
          spellCheck={false}
          placeholder={t.patPlaceholder}
          value={token}
          onChange={(event) => onTokenChange(event.target.value)}
          className={`${fieldClass} pr-12 font-mono`}
        />
        <IconButton onClick={() => setShowToken((shown) => !shown)} aria-label={showToken ? t.hideToken : t.showToken} className="absolute top-1 right-1">
          {showToken ? <EyeOff className="size-5" strokeWidth={1.75} aria-hidden="true" /> : <Eye className="size-5" strokeWidth={1.75} aria-hidden="true" />}
        </IconButton>
      </div>
      <a href={TOKEN_URL} target="_blank" rel="noopener noreferrer" className="inline-block min-h-6 text-small text-accent underline underline-offset-4 hover:no-underline">
        {t.patCreateToken}
      </a>
    </div>
  );
};

export const RememberField: React.FC<Pick<AnalysisFieldsProps, 'remember' | 'onRememberChange' | 't'>> = ({ remember, onRememberChange, t }) => (
  <div className="space-y-1">
    <label className="flex min-h-6 cursor-pointer items-center gap-2.5 text-small">
      <input
        type="checkbox"
        checked={remember}
        onChange={(event) => onRememberChange(event.target.checked)}
        aria-describedby="remember-info"
        className="size-5 shrink-0 accent-accent-fill"
      />
      {t.rememberMe}
    </label>
    <p id="remember-info" className="max-w-prose text-note text-muted">
      {t.rememberInfoTooltip}
    </p>
  </div>
);

export const RecentSearches: React.FC<Pick<AnalysisFieldsProps, 'recentSearches' | 'onUsernameChange' | 'onRemoveRecent' | 't'>> = ({
  recentSearches,
  onUsernameChange,
  onRemoveRecent,
  t,
}) =>
  recentSearches.length > 0 && (
    <div className="flex flex-wrap items-center gap-2 text-small">
      <span className="text-muted">{t.recentSearches}</span>
      {recentSearches.map((login) => (
        <span key={login} className="inline-flex min-w-0 items-center rounded-xs border border-line font-mono">
          <button type="button" onClick={() => onUsernameChange(login)} title={login} className="min-h-8 max-w-44 truncate pl-2.5 pointer-coarse:min-h-10 hover:text-accent">
            @{login}
          </button>
          <button
            type="button"
            onClick={() => onRemoveRecent(login)}
            className="inline-flex size-8 shrink-0 pointer-coarse:size-10 items-center justify-center text-muted hover:text-bad"
            aria-label={t.removeRecent(login)}
          >
            <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </span>
      ))}
    </div>
  );
