import React, { lazy, Suspense, useMemo } from 'react';
import { computeRelationships } from '../domain/relationships';
import type { LoadRepositoryDetails } from '../services/github/repositoryDetails';
import type { LoadRepositoryEvidence } from '../services/github/repositoryEvidence';
import type { AnalysisState } from '../features/analysis/useAnalysis';
import { ChangesView } from '../features/history/ChangesView';
import { NetworkView } from '../features/network/NetworkView';
import { ProfileView } from '../features/profile/ProfileView';
import { RepositoriesView } from '../features/repositories/RepositoriesView';
import type { Language, WorkspaceTexts } from '../i18n/translations';
import type { ThemeMode } from '../types/github';
import { LoadErrorBoundary } from './LoadErrorBoundary';
import { routeHash, type View as ViewName } from './route';
import { useWorkspaceTexts } from './useWorkspaceTexts';

const ObservationHistory = lazy(() => import('../features/history/ObservationHistory').then((module) => ({ default: module.ObservationHistory })));
const RepositoryDetailsDialog = lazy(() => import('../features/repositories/RepositoryDetailsDialog').then((module) => ({ default: module.RepositoryDetailsDialog })));

interface ResultViewProps {
  view: ViewName;
  result: Extract<AnalysisState, { status: 'success' }>;
  onSaveBaseline: () => void;
  loadRepositoryDetails: LoadRepositoryDetails;
  loadRepositoryEvidence: LoadRepositoryEvidence;
  localDataRevision: number;
  theme: ThemeMode;
  lang: Language;
}

/** Loaded separately from the start page, and so are its texts. */
export const ResultView: React.FC<ResultViewProps> = (props) => {
  const t = useWorkspaceTexts(props.lang);
  return t ? <View {...props} t={t} /> : <div className="min-h-svh" />;
};

const View: React.FC<ResultViewProps & { t: WorkspaceTexts }> = ({ view, result: { analysis, history, isDemo }, onSaveBaseline, loadRepositoryDetails, loadRepositoryEvidence, localDataRevision, theme, lang, t }) => {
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
      return (
        <RepositoriesView
          repos={analysis.repos}
          login={login}
          renderDetails={isDemo ? undefined : (repository, onClose) => (
            <LoadErrorBoundary t={t}>
              <Suspense>
                <RepositoryDetailsDialog repository={repository} loadDetails={loadRepositoryDetails} loadEvidence={loadRepositoryEvidence} onClose={onClose} lang={lang} t={t} />
              </Suspense>
            </LoadErrorBoundary>
          )}
          lang={lang}
          t={t}
        />
      );
    case 'profile': {
      const linkTo = (target: ViewName): string => routeHash(isDemo ? { kind: 'demo', view: target } : { kind: 'profile', login, view: target });
      const links = { network: linkTo('network'), repositories: linkTo('repositories'), changes: linkTo('changes') };
      return <ProfileView analysis={analysis} isDemo={isDemo} links={links} theme={theme} lang={lang} t={t} />;
    }
  }
};
