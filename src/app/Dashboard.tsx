import React, { useEffect, useMemo, useRef, useState } from 'react';
import { computeRelationships } from '../domain/relationships';
import { AnalysisForm } from '../features/analysis/AnalysisForm';
import { AnalysisProgressPanel } from '../features/analysis/AnalysisProgressPanel';
import { CompletenessNotice } from '../features/analysis/CompletenessNotice';
import { errorText } from '../features/analysis/errorText';
import { RateLimitBanner } from '../features/analysis/RateLimitBanner';
import { RawView } from '../features/analysis/RawView';
import { useAnalysis } from '../features/analysis/useAnalysis';
import { demoAnalysis, demoDiff } from '../features/demo/demoProfile';
import { SnapshotDiffBanner } from '../features/history/SnapshotDiffBanner';
import { Landing } from '../features/landing/Landing';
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

const SOURCE_URL = 'https://github.com/AtaCanYmc/WhoDisGit';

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

  const { state, run, cancel, showDemo, saveBaseline } = useAnalysis();
  const [isHome, setIsHome] = useState(!initialUrl.username);
  const mainRef = useRef<HTMLElement>(null);

  // The button that was pressed is gone after a change of view, so focus and scroll position start over.
  const previousHome = useRef(isHome);
  useEffect(() => {
    if (previousHome.current === isHome) return;
    previousHome.current = isHome;
    document.documentElement.scrollTop = 0;
    if (isHome) document.getElementById('github-username')?.focus({ preventScroll: true });
    else mainRef.current?.focus({ preventScroll: true });
  }, [isHome]);

  useEffect(() => {
    document.title = t.pageTitle;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.pageDescription);
  }, [t]);

  useEffect(() => {
    if (initialUrl.username) {
      void run(initialUrl.username, '', ({ profile }) => setRecentSearches(addRecentSearch(profile.login)));
    }
  }, [initialUrl, run]);

  const analyze = (nextToken = token): void => {
    setIsHome(false);
    void run(username, nextToken, ({ profile }) => {
      setRecentSearches(addRecentSearch(profile.login));
      saveUsername(remember ? profile.login : null);
    });
  };

  const openDemo = (): void => {
    showDemo(demoAnalysis, demoDiff);
    setActiveTab('unfollowers');
    setIsHome(false);
  };
  const goHome = (): void => {
    cancel();
    setIsHome(true);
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

  const fields = {
    username,
    onUsernameChange: setUsername,
    token,
    onTokenChange: setToken,
    remember,
    onRememberChange: (next: boolean) => {
      setRemember(next);
      if (!next) saveUsername(null);
    },
    recentSearches,
    onRemoveRecent: (login: string) => setRecentSearches(removeRecentSearch(login)),
    onSubmit: () => analyze(),
    t,
  };
  const isDemo = state.status === 'success' && state.isDemo;
  const noticeList = notices.map((notice) => (
    <Notice key={notice} dismissLabel={t.closeBtn} onDismiss={() => setNotices(notices.filter((entry) => entry !== notice))}>
      <p>{notice === 'credential_link' ? t.credentialLinkIgnored : t.legacyTokenRemoved}</p>
    </Notice>
  ));

  return (
    <>
      {isHome ? (
        <Landing {...fields} lang={lang} onOpenDemo={openDemo} onOpenSettings={() => setIsSettingsOpen(true)}>
          {notices.length > 0 && noticeList}
        </Landing>
      ) : (
        <div className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
          <header className="flex items-center justify-between gap-4">
            <div>
              <h1>
                <button type="button" onClick={goHome} title={t.home} className="type-wide flex min-h-9 items-center gap-3 text-heading font-semibold whitespace-nowrap">
                  <BrandSymbol className="size-9 shrink-0 max-[359px]:hidden" />
                  WhoDisGit
                </button>
              </h1>
              <p className="mt-1 text-small text-muted max-sm:hidden">{t.heroSubtitle}</p>
            </div>
            <Button onClick={() => setIsSettingsOpen(true)} className="shrink-0">
              {t.settingsTitle}
            </Button>
          </header>

          <main ref={mainRef} tabIndex={-1} className="space-y-6 outline-none">
            {noticeList}

            {isDemo ? (
              <Notice tone="info" title={t.demoNotice}>
                <Button onClick={goHome} className="mt-2">
                  {t.demoExit}
                </Button>
              </Notice>
            ) : (
              <AnalysisForm {...fields} loading={state.status === 'loading'}>
                {state.status === 'loading' && <AnalysisProgressPanel progress={state.progress} onCancel={cancel} t={t} />}
              </AnalysisForm>
            )}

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
                    onSaveBaseline={isDemo ? null : saveBaseline}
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
        </div>
      )}

      <footer className={`space-y-1 border-t border-line py-6 text-note text-muted ${isHome ? 'px-[clamp(1rem,4vw,4rem)]' : 'mx-auto mt-6 w-[calc(100%-2rem)] max-w-6xl'}`}>
        <p>
          WhoDisGit v{APP_VERSION} &copy; {new Date().getFullYear()}. {t.footerRights}
        </p>
        <p>{t.footerPrivacy}</p>
        <p>
          <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-6 items-center underline underline-offset-4 hover:no-underline">
            {t.sourceCode}
          </a>
        </p>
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
    </>
  );
};
