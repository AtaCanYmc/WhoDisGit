import React, { lazy, Suspense, useMemo } from 'react';
import { computeRelationships } from '../domain/relationships';
import type { LoadRepositoryDetails } from '../services/github/repositoryDetails';
import type { AnalysisState } from '../features/analysis/useAnalysis';
import { ChangesView } from '../features/history/ChangesView';
import { NetworkView } from '../features/network/NetworkView';
import { ProfileView } from '../features/profile/ProfileView';
import { RepositoriesView } from '../features/repositories/RepositoriesView';
import type { Language, TranslationSchema } from '../i18n/translations';
import type { ThemeMode } from '../types/github';
import { LoadErrorBoundary } from './LoadErrorBoundary';
import { routeHash, type View } from './route';

const ObservationHistory = lazy(() => import('../features/history/ObservationHistory').then((module) => ({ default: module.ObservationHistory })));

interface ResultViewProps {
  view: View;
  result: Extract<AnalysisState, { status: 'success' }>;
  onSaveBaseline: () => void;
  loadRepositoryDetails: LoadRepositoryDetails;
  localDataRevision: number;
  theme: ThemeMode;
  lang: Language;
  t: TranslationSchema;
}

/** Loaded separately from the start page. */
export const ResultView: React.FC<ResultViewProps> = ({ view, result: { analysis, history, isDemo }, onSaveBaseline, loadRepositoryDetails, localDataRevision, theme, lang, t }) => {
  const relationships = useMemo(() => computeRelationships(analysis.followers, analysis.following), [analysis]);
  const { login } = analysis.profile;
  switch (view) {
    case 'network':
      return <NetworkView analysis={analysis} relationships={relationships} lang={lang} t={t} />;
    case 'changes':
      return (
        <div className="space-y-8">
          <ChangesView history={history} login={login} onSaveBaseline={isDemo ? null : onSaveBaseline} lang={lang} t={t} />
          {!isDemo && (
            <LoadErrorBoundary t={t}>
              <Suspense>
                <ObservationHistory key={localDataRevision} analysis={analysis} lang={lang} t={t} />
              </Suspense>
            </LoadErrorBoundary>
          )}
        </div>
      );
    case 'repositories':
      return <RepositoriesView repos={analysis.repos} login={login} loadDetails={isDemo ? undefined : loadRepositoryDetails} lang={lang} t={t} />;
    case 'profile': {
      const linkTo = (target: View): string => routeHash(isDemo ? { kind: 'demo', view: target } : { kind: 'profile', login, view: target });
      const links = { network: linkTo('network'), repositories: linkTo('repositories'), changes: linkTo('changes') };
      return <ProfileView analysis={analysis} isDemo={isDemo} links={links} theme={theme} lang={lang} t={t} />;
    }
  }
};
