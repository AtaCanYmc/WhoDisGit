import React, { useEffect, useMemo, useState } from 'react';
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
import { BrandSymbol } from '../shared/components/BrandSymbol';
import { Button } from '../shared/components/Button';
import { Notice } from '../shared/components/Notice';
import { addRecentSearch, loadRecentSearches, loadUsername, removeRecentSearch, saveUsername } from '../storage/preferences';
import type { ActiveTab } from '../types/github';
import { APP_VERSION } from '../version';
import { readUrlState, removeRawParam } from './urlState';

export type StartupNotice = 'credential_link' | 'legacy_token';

const scrollTo = (id: string): void => document.getElementById(id)?.scrollIntoView({ block: 'start' });

export const Dashboard: React.FC<{ startupNotices?: StartupNotice[] }> = ({ startupNotices = [] }) => {
  const { theme, themeChoice, setThemeChoice, lang, setLang } = usePreferences();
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
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <BrandSymbol className="size-9 shrink-0 max-[359px]:hidden" />
          <div>
            <h1 className="type-wide text-heading font-semibold whitespace-nowrap">WhoDisGit</h1>
            <p className="text-small text-muted max-sm:hidden">{t.heroSubtitle}</p>
          </div>
        </div>
        <Button onClick={() => setIsSettingsOpen(true)} className="shrink-0">
          {t.settingsTitle}
        </Button>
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
          <Notice tone="bad" role="alert" title={errorText(state.error, state.username, t).title}>
            <p>{errorText(state.error, state.username, t).message}</p>
          </Notice>
        )}

        {state.status === 'success' && analysis && relationships && (
          <>
            <CompletenessNotice analysis={analysis} lang={lang} t={t} />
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
                onSelectTab={openNetwork}
                onSaveBaseline={saveBaseline}
                isBaselineSaved={state.history.baseline === 'saved'}
                lang={lang}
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
              lang={lang}
              t={t}
            />
            <RepositorySection
              repos={analysis.repos.items}
              username={analysis.profile.login}
              isOpen={isReposOpen}
              onToggle={() => setIsReposOpen((open) => !open)}
              lang={lang}
              t={t}
            />
          </>
        )}
      </main>

      <footer className="space-y-1 border-t border-line py-6 text-note text-muted">
        <p>
          WhoDisGit v{APP_VERSION} &copy; {new Date().getFullYear()}. {t.footerRights}
        </p>
        <p>{t.footerPrivacy}</p>
      </footer>

      {isSettingsOpen && (
        <SettingsModal
          onClose={() => setIsSettingsOpen(false)}
          themeChoice={themeChoice}
          onThemeChange={setThemeChoice}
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
