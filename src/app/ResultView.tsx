import React, { useMemo } from 'react';
import { computeRelationships } from '../domain/relationships';
import type { LoadRepositoryDetails } from '../services/github/repositoryDetails';
import type { AnalysisState } from '../features/analysis/useAnalysis';
import { ChangesView } from '../features/history/ChangesView';
import { NetworkView } from '../features/network/NetworkView';
import { ProfileView } from '../features/profile/ProfileView';
import { RepositoriesView } from '../features/repositories/RepositoriesView';
import type { Language, TranslationSchema } from '../i18n/translations';
import type { ThemeMode } from '../types/github';
import type { View } from './route';

interface ResultViewProps {
  view: View;
  result: Extract<AnalysisState, { status: 'success' }>;
  onSaveBaseline: () => void;
  loadRepositoryDetails: LoadRepositoryDetails;
  theme: ThemeMode;
  lang: Language;
  t: TranslationSchema;
}

/** Loaded separately from the start page. */
export const ResultView: React.FC<ResultViewProps> = ({ view, result: { analysis, history, isDemo }, onSaveBaseline, loadRepositoryDetails, theme, lang, t }) => {
  const relationships = useMemo(() => computeRelationships(analysis.followers, analysis.following), [analysis]);
  const { login } = analysis.profile;
  switch (view) {
    case 'network':
      return <NetworkView analysis={analysis} relationships={relationships} lang={lang} t={t} />;
    case 'changes':
      return <ChangesView history={history} login={login} onSaveBaseline={isDemo ? null : onSaveBaseline} lang={lang} t={t} />;
    case 'repositories':
      return <RepositoriesView repos={analysis.repos} login={login} loadDetails={isDemo ? undefined : loadRepositoryDetails} lang={lang} t={t} />;
    case 'profile':
      return <ProfileView analysis={analysis} theme={theme} lang={lang} t={t} />;
  }
};
