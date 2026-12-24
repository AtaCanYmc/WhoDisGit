import type React from 'react';
import { ComparisonView } from '../features/comparison/ComparisonView';
import { useWorkspaceTexts } from './useWorkspaceTexts';

/** Loaded separately, like its texts. */
export const ComparisonPage: React.FC<Omit<React.ComponentProps<typeof ComparisonView>, 't'>> = (props) => {
  const t = useWorkspaceTexts(props.lang);
  return t ? <ComparisonView {...props} t={t} /> : <div className="min-h-svh" />;
};
