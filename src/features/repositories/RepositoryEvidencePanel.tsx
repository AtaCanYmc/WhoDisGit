import { useEffect, useRef, useState } from 'react';
import type { Language, WorkspaceTexts } from '../../i18n/translations';
import { GithubApiError } from '../../services/github/errors';
import type { Evidence, LicenseFacts, LoadRepositoryEvidence, ReadmeFacts, RepositoryEvidence } from '../../services/github/repositoryEvidence';
import { Button } from '../../shared/components/Button';
import { Notice } from '../../shared/components/Notice';
import { formatNumber } from '../../shared/format';
import type { GithubRepo } from '../../types/github';
import { errorText } from '../analysis/errorText';

type State = { status: 'idle' } | { status: 'loading' } | { status: 'success'; evidence: RepositoryEvidence } | { status: 'error'; error: GithubApiError };

/** Asks GitHub for two more facts, only after a click. */
export function RepositoryEvidencePanel({ repository, loadEvidence, lang, t }: { repository: GithubRepo; loadEvidence: LoadRepositoryEvidence; lang: Language; t: WorkspaceTexts }) {
  const [state, setState] = useState<State>({ status: 'idle' });
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);

  const check = (): void => {
    if (state.status === 'loading') return;
    const { signal } = (controller.current = new AbortController());
    setState({ status: 'loading' });
    loadEvidence(repository, signal).then(
      (evidence) => {
        if (!signal.aborted) setState({ status: 'success', evidence });
      },
      (error: unknown) => {
        if (!signal.aborted) setState({ status: 'error', error: error instanceof GithubApiError ? error : new GithubApiError('invalid_response') });
      },
    );
  };

  const evidence = state.status === 'success' ? state.evidence : null;
  const failure = state.status === 'error' ? state.error : [evidence?.readme, evidence?.license].find((part) => part?.state === 'unknown')?.error;
  const text = <T,>(part: Evidence<T>, found: (facts: T) => string): string => (part.state === 'found' ? found(part.facts) : part.state === 'missing' ? t.evidenceMissing : t.unknown);
  const readmeText = ({ bytes, outline }: ReadmeFacts): string => {
    if (bytes === 0) return t.evidenceEmpty;
    const size = new Intl.NumberFormat(lang, { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 1 }).format(Math.max(0.1, bytes / 1000));
    return outline ? t.evidenceOutline(size, formatNumber(outline.headings, lang), formatNumber(outline.codeBlocks, lang)) : t.evidenceUnread(size);
  };
  const licenseText = ({ name }: LicenseFacts): string => name ?? t.evidenceUnrecognized;

  return (
    <section aria-labelledby="repository-evidence-title" className="space-y-4 border-t border-line pt-6">
      <div className="space-y-1">
        <h3 id="repository-evidence-title" className="font-semibold">{t.evidenceTitle}</h3>
        <p className="text-small text-muted">{t.evidenceExplain}</p>
      </div>
      <div role="status">
        {state.status === 'loading' && <p className="text-small">{t.evidenceLoading}</p>}
        {evidence && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3">
            <dt>{t.evidenceReadme}</dt><dd>{text(evidence.readme, readmeText)}</dd>
            <dt>{t.evidenceLicense}</dt><dd className="wrap-anywhere">{text(evidence.license, licenseText)}</dd>
          </dl>
        )}
      </div>
      {failure && <Notice tone="bad" role="alert"><p>{errorText(failure, repository.name, lang, t).message}</p></Notice>}
      {/* The button stays while loading, so that the focus is not lost. */}
      <Button aria-disabled={state.status === 'loading'} onClick={check}>{t.evidenceCheck}</Button>
    </section>
  );
}
