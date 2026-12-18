import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Settings } from 'lucide-react';
import { computeRelationships } from '../domain/relationships';
import { AnalysisForm } from '../features/analysis/AnalysisForm';
import { AnalysisProgressPanel } from '../features/analysis/AnalysisProgressPanel';
import { CompletenessNotice } from '../features/analysis/CompletenessNotice';
import { errorText } from '../features/analysis/errorText';
import { RateLimitBanner } from '../features/analysis/RateLimitBanner';
import { RawView } from '../features/analysis/RawView';
import { useAnalysis } from '../features/analysis/useAnalysis';
import { SnapshotDiffBanner } from '../features/history/SnapshotDiffBanner';
import { NetworkSection } from '../features/network/NetworkSection';
import { ProfileSection } from '../features/profile/ProfileSection';
import { RepositorySection } from '../features/repositories/RepositorySection';
import { SettingsModal } from '../features/settings/SettingsModal';
import { usePreferences } from '../features/settings/usePreferences';
import { translations } from '../i18n/translations';
import { GithubIcon } from '../shared/components/GithubIcon';
import { Notice } from '../shared/components/Notice';
import { addRecentSearch, loadRecentSearches, loadUsername, removeRecentSearch, saveUsername } from '../storage/preferences';
import type { ActiveTab } from '../types/github';
import { APP_VERSION } from '../version';
import { readUrlState, removeRawParam } from './urlState';

export type StartupNotice = 'credential_link' | 'legacy_token';

const scrollTo = (id: string): void => document.getElementById(id)?.scrollIntoView({ block: 'start' });

export const Dashboard: React.FC<{ startupNotices?: StartupNotice[] }> = ({ startupNotices = [] }) => {
  const { theme, setTheme, lang, setLang } = usePreferences();
  const t = translations[lang];

  const [initialUrl] = useState(() => readUrlState(window.location.search));
  const [isRaw, setIsRaw] = useState(initialUrl.raw);
  const [username, setUsername] = useState(() => initialUrl.username || (loadUsername() ?? ''));
  const [remember, setRemember] = useState(() => !initialUrl.username && loadUsername() !== null);
  // Lives in memory only. Never write it to storage, the URL or an export.
  const [token, setToken] = useState('');
  const [recentSearches, setRecentSearches] = useState(loadRecentSearches);
  const [notices, setNotices] = useState(startupNotices);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('unfollowers');
  const [isNetworkOpen, setIsNetworkOpen] = useState(true);
  const [isReposOpen, setIsReposOpen] = useState(true);

  const { state, run, cancel, saveBaseline } = useAnalysis();

  useEffect(() => {
    if (initialUrl.username) {
      void run(initialUrl.username, '', ({ profile }) => setRecentSearches(addRecentSearch(profile.login)));
    }
  }, [initialUrl, run]);

  const analyze = (nextToken = token): void => {
    void run(username, nextToken, ({ profile }) => {
      setRecentSearches(addRecentSearch(profile.login));
      saveUsername(remember ? profile.login : null);
    });
  };

  const applyToken = (nextToken: string): void => {
    setToken(nextToken);
    analyze(nextToken);
  };

  const analysis = state.status === 'success' ? state.analysis : null;
  const relationships = useMemo(() => analysis && computeRelationships(analysis.followers, analysis.following), [analysis]);

  const openNetwork = (tab: ActiveTab): void => {
    setActiveTab(tab);
    setIsNetworkOpen(true);
    scrollTo('network-section');
  };
  const openRepositories = (): void => {
    setIsReposOpen(true);
    scrollTo('repositories-section');
  };

  if (isRaw) {
    return (
      <RawView
        state={state}
        t={t}
        onExit={() => {
          removeRawParam();
          setIsRaw(false);
        }}
      />
    );
  }

  const error = state.status === 'error' ? state.error : null;
  const resetAt = error ? error.resetAt : (analysis?.rateLimitResetAt ?? null);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <header className="border-b border-slate-200 dark:border-slate-800/80 pb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950">
            <GithubIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                WhoDis<span className="text-cyan-700 dark:text-cyan-400">{t.heroTitleSuffix}</span>
              </h1>
              <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                v{APP_VERSION}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 hidden sm:block mt-0.5">{t.heroSubtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsSettingsOpen(true)}
          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100"
        >
          <Settings className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span>{t.settingsTitle}</span>
        </button>
      </header>

      <main className="space-y-6">
        {notices.map((notice) => (
          <Notice key={notice} dismissLabel={t.closeBtn} onDismiss={() => setNotices(notices.filter((entry) => entry !== notice))}>
            <p>{notice === 'credential_link' ? t.credentialLinkIgnored : t.legacyTokenRemoved}</p>
          </Notice>
        ))}

        <AnalysisForm
          username={username}
          onUsernameChange={setUsername}
          token={token}
          onTokenChange={setToken}
          remember={remember}
          onRememberChange={(next) => {
            setRemember(next);
            if (!next) saveUsername(null);
          }}
          recentSearches={recentSearches}
          onRemoveRecent={(login) => setRecentSearches(removeRecentSearch(login))}
          loading={state.status === 'loading'}
          onSubmit={() => analyze()}
          t={t}
        >
          {state.status === 'loading' && <AnalysisProgressPanel progress={state.progress} onCancel={cancel} t={t} />}
        </AnalysisForm>

        {resetAt !== null && <RateLimitBanner key={resetAt} resetTimestamp={resetAt} onRetry={() => analyze()} onApplyPat={applyToken} t={t} />}

        {state.status === 'error' && resetAt === null && (
          <section
            role="alert"
            className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded-xl p-4 flex items-start gap-3.5 text-rose-800 dark:text-rose-300"
          >
            <div className="p-1.5 bg-rose-100 dark:bg-rose-900/40 rounded-md text-rose-600 dark:text-rose-400 shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-0.5">
              <h2 className="font-semibold text-sm text-rose-900 dark:text-rose-200">{errorText(state.error, state.username, t).title}</h2>
              <p className="text-xs leading-relaxed">{errorText(state.error, state.username, t).message}</p>
            </div>
          </section>
        )}

        {state.status === 'success' && analysis && relationships && (
          <>
            <CompletenessNotice analysis={analysis} t={t} />
            {state.history.baseline === 'skipped_partial' && (
              <Notice>
                <p>{t.snapshotSkippedPartial}</p>
              </Notice>
            )}
            {state.history.baseline === 'storage_failed' && (
              <Notice>
                <p>{t.storageFailed}</p>
              </Notice>
            )}
            <ProfileSection
              analysis={analysis}
              relationships={relationships}
              theme={theme}
              lang={lang}
              t={t}
              onOpenNetwork={openNetwork}
              onOpenRepositories={openRepositories}
            />
            {state.history.diff && (
              <SnapshotDiffBanner
                diff={state.history.diff}
                activeTab={activeTab}
                onSelectTab={openNetwork}
                onSaveBaseline={saveBaseline}
                isBaselineSaved={state.history.baseline === 'saved'}
                t={t}
              />
            )}
            <NetworkSection
              analysis={analysis}
              relationships={relationships}
              diff={state.history.diff}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              isOpen={isNetworkOpen}
              onToggle={() => setIsNetworkOpen((open) => !open)}
              t={t}
            />
            <RepositorySection
              repos={analysis.repos.items}
              username={analysis.profile.login}
              isOpen={isReposOpen}
              onToggle={() => setIsReposOpen((open) => !open)}
              t={t}
            />
          </>
        )}
      </main>

      <footer className="text-center py-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
        <p>
          WhoDisGit <span className="font-mono font-semibold">v{APP_VERSION}</span> &copy; {new Date().getFullYear()} · {t.footerRights}
        </p>
        <p className="text-[11px]">{t.footerPrivacy}</p>
      </footer>

      {isSettingsOpen && (
        <SettingsModal
          onClose={() => setIsSettingsOpen(false)}
          theme={theme}
          onThemeChange={setTheme}
          lang={lang}
          onLanguageChange={setLang}
          onLocalDataDeleted={() => {
            setRecentSearches([]);
            setRemember(false);
          }}
        />
      )}
    </div>
  );
};
