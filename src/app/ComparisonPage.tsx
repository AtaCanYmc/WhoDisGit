import type React from 'react';
import { ComparisonView } from '../features/comparison/ComparisonView';
import { routeHash } from './route';
import { useWorkspaceTexts } from './useWorkspaceTexts';

/** Loaded separately, like its texts. */
export const ComparisonPage: React.FC<Omit<React.ComponentProps<typeof ComparisonView>, 't' | 'link'>> = (props) => {
  const t = useWorkspaceTexts(props.lang);
  // Built from the names, so that nothing else in the current address is copied.
  const link = `${window.location.origin}${window.location.pathname}${routeHash({ kind: 'compare', logins: [...props.logins] })}`;
  return t ? <ComparisonView {...props} link={link} t={t} /> : <div className="min-h-svh" />;
};
