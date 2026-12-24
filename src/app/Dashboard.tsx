import React, { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnalysisProgressPanel } from '../features/analysis/AnalysisProgressPanel';
import { CompletenessNotice } from '../features/analysis/CompletenessNotice';
import { errorText } from '../features/analysis/errorText';
import { savedQuota } from '../features/analysis/quota';
import { RateLimitBanner } from '../features/analysis/RateLimitBanner';
import { RawView } from '../features/analysis/RawView';
import { useAnalysis, type AnalysisError, type AnalysisState } from '../features/analysis/useAnalysis';
import { demoAnalysis, demoDiff } from '../features/demo/demoProfile';
import { Landing } from '../features/landing/Landing';
import { SettingsModal } from '../features/settings/SettingsModal';
import { usePreferences } from '../features/settings/usePreferences';
import { loadWorkspaceTexts, type TranslationSchema } from '../i18n/translations';
import { Button } from '../shared/components/Button';
import { Notice } from '../shared/components/Notice';
import { transitionPage } from '../shared/motion';
import { addRecentSearch, loadRecentSearches, loadUsername, removeRecentSearch, saveUsername } from '../storage/preferences';
import { APP_VERSION } from '../version';
import { LoadErrorBoundary } from './LoadErrorBoundary';
import { ProfileHeading, viewLabels } from './ProfileHeading';
import { parseRoute, pushRoute, type Route } from './route';
import { readUrlState, removeRawParam } from './urlState';
import { edgeClass, WorkspaceHeader } from './WorkspaceHeader';

const importResultView = () => import('./ResultView');
const ComparisonPage = lazy(() => import('./ComparisonPage').then((module) => ({ default: module.ComparisonPage })));
const ResultView = lazy(() => importResultView().then((module) => ({ default: module.ResultView })));

export type StartupNotice = 'credential_link' | 'legacy_token';

const SOURCE_URL = 'https://github.com/AtaCanYmc/WhoDisGit';

const isSameLogin = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

/** Errors that can pass without a change by the user. */
const RETRYABLE: AnalysisError['kind'][] = ['network', 'server', 'http', 'invalid_response', 'unexpected'];

/** One message per step, not per page. Errors are announced by their own message. */
function announcement(state: AnalysisState, t: TranslationSchema): string {
  if (state.status === 'success') return state.isDemo ? '' : t.analysisReady(state.username);
  if (state.status !== 'loading') return '';
  const { progress } = state;
  return progress.stage === 'lists' && progress.waitingMs ? t.waitingForLimit(Math.ceil(progress.waitingMs / 1000)) : t.analysisStarted(state.username);
}

export const Dashboard: React.FC<{ startupNotices?: StartupNotice[] }> = ({ startupNotices = [] }) => {
  const { theme, themeChoice, setThemeChoice, lang, setLang, hasLanguageFailed, t } = usePreferences();

  const [initialRoute] = useState(() => parseRoute(window.location));
  const initialLogin = initialRoute.kind === 'profile' ? initialRoute.login : '';
  const [route, setRoute] = useState<Route>(initialRoute);
  const [isRaw, setIsRaw] = useState(() => readUrlState(window.location.search).raw);
  const [username, setUsername] = useState(() => initialLogin || (loadUsername() ?? ''));
  const [remember, setRemember] = useState(() => !initialLogin && loadUsername() !== null);
  // Lives in memory only. Never write it to storage, the URL or an export.
  const [token, setToken] = useState('');
  const [recentSearches, setRecentSearches] = useState(loadRecentSearches);
  const [notices, setNotices] = useState(startupNotices);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [localDataRevision, setLocalDataRevision] = useState(0);

  const { state, run, cancel, showDemo, saveBaseline, loadRepositoryDetails, loadRepositoryEvidence, clientFor } = useAnalysis();
  const analysis = state.status === 'success' ? state.analysis : null;
  const isHome = route.kind === 'home';
  const mainRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const load = useCallback(
    (login: string, withToken: string, shouldRemember = false): void => {
      // Requested together with the data, so the two do not wait for each other. A failure shows up when it is rendered.
      importResultView().catch(() => undefined);
      void run(login, withToken, ({ profile }) => {
        setRecentSearches(addRecentSearch(profile.login));
        if (shouldRemember) saveUsername(profile.login);
      });
    },
    [run],
  );

  // Before the first paint. Otherwise an empty page shows the footer for a moment, and the footer jumps.
  useLayoutEffect(() => {
    if (initialRoute.kind === 'profile') load(initialRoute.login, '');
    if (initialRoute.kind === 'demo') showDemo(demoAnalysis, demoDiff);
  }, [initialRoute, load, showDemo]);

  // Early, so that a result does not wait for its texts. A failure shows up when it is rendered.
  useLayoutEffect(() => {
    if (!isHome) loadWorkspaceTexts(lang).catch(() => undefined);
  }, [isHome, lang]);

  // Back, forward and links between views. No dependency list: the handler needs the current state.
  useEffect(() => {
    const follow = (): void => {
      const next = parseRoute(window.location);
      setRoute(next);
      if (next.kind === 'home' || next.kind === 'compare') cancel();
      if (next.kind === 'demo' && route.kind !== 'demo') showDemo(demoAnalysis, demoDiff);
      if (next.kind === 'profile' && !(route.kind === 'profile' && isSameLogin(next.login, route.login))) {
        setUsername(next.login);
        load(next.login, token);
      }
    };
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  });

  const go = (next: Route): void => {
    pushRoute(next);
    setRoute(next);
  };

  const analyze = (nextToken = token): void => {
    const login = username.trim().replace(/^@/, '');
    const isRepeat = route.kind === 'profile' && isSameLogin(route.login, login);
    const start = (): void => {
      if (login) go({ kind: 'profile', login, view: isRepeat ? route.view : 'network' });
      if (!remember) saveUsername(null);
      mainRef.current?.focus({ preventScroll: true });
      load(login, nextToken, remember);
    };
    if (isHome) transitionPage(start);
    else start();
  };

  const openDemo = (): void =>
    transitionPage(() => {
      showDemo(demoAnalysis, demoDiff);
      go({ kind: 'demo', view: 'network' });
    });
  const goHome = (): void =>
    transitionPage(() => {
      cancel();
      go({ kind: 'home' });
    });

  const applyToken = (nextToken: string): void => {
    setToken(nextToken);
    analyze(nextToken);
  };

  // The pressed button is gone after a switch between start page, comparison and workspace, so focus starts over.
  const page = isHome || route.kind === 'compare' ? route.kind : 'workspace';
  const previousPage = useRef(page);
  useEffect(() => {
    if (previousPage.current === page) return;
    previousPage.current = page;
    if (isHome) document.getElementById('github-username')?.focus({ preventScroll: true });
    else mainRef.current?.focus({ preventScroll: true });
  }, [isHome, page]);

  const view = 'view' in route ? route.view : route.kind;
  const previousView = useRef(view);
  useEffect(() => {
    if (previousView.current !== view) document.documentElement.scrollTop = 0;
    previousView.current = view;
  }, [view]);

  // Moves to the result, but never away from a field someone is using.
  useEffect(() => {
    if (analysis && [null, document.body, mainRef.current].includes(document.activeElement as HTMLElement | null)) {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [analysis]);

  const comparedTitle = route.kind === 'compare' && route.logins.every(Boolean) ? `${route.logins.join(', ')} | WhoDisGit` : t.pageTitle;
  const title = analysis && 'view' in route ? `${analysis.profile.login}: ${viewLabels(t)[route.view]} | WhoDisGit` : comparedTitle;
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.pageDescription);
  }, [title, t]);

  if (isRaw) {
    return (
      <RawView
        state={state}
        lang={lang}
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

  const rateLimitBanner = resetAt !== null && (
    <RateLimitBanner isBlocking={analysis === null} key={resetAt} resetTimestamp={resetAt} saved={analysis && savedQuota(analysis)} onRetry={() => analyze()} onApplyPat={applyToken} lang={lang} t={t} />
  );

  return (
    <>
      {/* Always in the document, because screen readers miss a status that appears together with its text. */}
      <p role="status" className="sr-only">
        {announcement(state, t)}
      </p>
      {isHome ? (
        <Landing {...fields} lang={lang} onOpenDemo={openDemo} onOpenSettings={() => setIsSettingsOpen(true)}>
          {notices.length > 0 && noticeList}
        </Landing>
      ) : (
        <>
          <WorkspaceHeader {...fields} loading={state.status === 'loading'} onGoHome={goHome} onOpenSettings={() => setIsSettingsOpen(true)} />
          <main ref={mainRef} tabIndex={-1} className={`${edgeClass} min-h-[70svh] space-y-8 py-8 outline-none`}>
            {noticeList}

            {isDemo && (
              <Notice tone="info">
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                  <p>{t.demoNotice}</p>
                  <Button onClick={goHome}>{t.demoExit}</Button>
                </div>
              </Notice>
            )}

            {state.status === 'loading' && <AnalysisProgressPanel username={state.username} progress={state.progress} onCancel={goHome} t={t} />}

            {state.status === 'error' && <h1 className="type-headline text-title wrap-anywhere">{state.username || 'WhoDisGit'}</h1>}
            {state.status === 'error' && rateLimitBanner}

            {state.status === 'error' && resetAt === null && (
              <Notice tone="bad" role="alert" title={errorText(state.error, state.username, lang, t).title}>
                <p>{errorText(state.error, state.username, lang, t).message}</p>
                {RETRYABLE.includes(state.error.kind) && (
                  <Button onClick={() => analyze()} className="mt-2">
                    {t.rateLimitRetryBtn}
                  </Button>
                )}
              </Notice>
            )}

            {route.kind === 'compare' && (
              <LoadErrorBoundary t={t}>
                <Suspense fallback={<div className="min-h-svh" />}>
                  <ComparisonPage logins={route.logins} token={token} clientFor={clientFor} onCompare={(logins) => go({ kind: 'compare', logins })} lang={lang} />
                </Suspense>
              </LoadErrorBoundary>
            )}

            {state.status === 'success' && 'view' in route && (
              <>
                <ProfileHeading analysis={state.analysis} isDemo={isDemo} theme={theme} route={route} headingRef={headingRef} lang={lang} t={t} />
                {rateLimitBanner}
                <CompletenessNotice analysis={state.analysis} lang={lang} t={t} />
                <LoadErrorBoundary t={t}>
                  {/* Keeps the footer out of the first screen, so that nothing visible jumps. */}
                  <Suspense fallback={<div className="min-h-svh" />}>
                    <ResultView view={route.view} result={state} onSaveBaseline={saveBaseline} loadRepositoryDetails={loadRepositoryDetails} loadRepositoryEvidence={loadRepositoryEvidence} localDataRevision={localDataRevision} theme={theme} lang={lang} />
                  </Suspense>
                </LoadErrorBoundary>
              </>
            )}
          </main>
        </>
      )}

      <footer className="border-t border-line text-note text-muted">
        <div className={`space-y-1 py-6 ${isHome ? 'px-[clamp(1rem,4vw,4rem)]' : edgeClass}`}>
        <p>
          WhoDisGit v{APP_VERSION} &copy; {new Date().getFullYear()}. {t.footerRights}
        </p>
        <p>{t.footerPrivacy}</p>
        <p className="flex flex-wrap gap-x-5">
          <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-6 items-center underline underline-offset-4 hover:no-underline">
            {t.sourceCode}
          </a>
          {/* Written by the build, see vite.config.ts. */}
          <a href="licenses.txt" className="inline-flex min-h-6 items-center underline underline-offset-4 hover:no-underline">
            {t.licenses}
          </a>
        </p>
        </div>
      </footer>

      {isSettingsOpen && (
        <SettingsModal
          onClose={() => setIsSettingsOpen(false)}
          themeChoice={themeChoice}
          onThemeChange={setThemeChoice}
          lang={lang}
          onLanguageChange={setLang}
          hasLanguageFailed={hasLanguageFailed}
          t={t}
          onHistoryChanged={() => setLocalDataRevision((revision) => revision + 1)}
          onLocalDataDeleted={() => {
            setRecentSearches([]);
            setRemember(false);
          }}
        />
      )}
    </>
  );
};
