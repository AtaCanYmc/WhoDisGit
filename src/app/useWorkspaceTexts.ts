import { useEffect, useState } from 'react';
import { loadedWorkspaceTexts, loadWorkspaceTexts, type Language, type WorkspaceTexts } from '../i18n/translations';

/** Null while loading. A failure is thrown to the nearest error boundary. */
export function useWorkspaceTexts(lang: Language): WorkspaceTexts | null {
  const [loaded, setLoaded] = useState<{ lang: Language; hasFailed: boolean } | null>(null);
  const t = loadedWorkspaceTexts(lang);
  useEffect(() => {
    if (!t) loadWorkspaceTexts(lang).then(() => setLoaded({ lang, hasFailed: false }), () => setLoaded({ lang, hasFailed: true }));
  }, [lang, t]);
  if (!t && loaded?.hasFailed && loaded.lang === lang) throw new Error('The texts could not be loaded.');
  return t;
}
