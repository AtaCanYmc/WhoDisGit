import { useEffect, useState } from 'react';
import type { Language, WorkspaceTexts } from '../../i18n/translations';
import { GithubApiError } from '../../services/github/errors';
import type { LoadRepositoryDetails, RepositoryDetails } from '../../services/github/repositoryDetails';
import type { LoadRepositoryEvidence } from '../../services/github/repositoryEvidence';
import { Button } from '../../shared/components/Button';
import { Dialog } from '../../shared/components/Dialog';
import { Notice } from '../../shared/components/Notice';
import { formatNumber } from '../../shared/format';
import type { GithubRepo } from '../../types/github';
import { errorText } from '../analysis/errorText';
import { RepositoryHealthPanel } from './RepositoryHealthPanel';

type DetailState = { status: 'loading' } | { status: 'success'; details: RepositoryDetails } | { status: 'error'; error: GithubApiError };

export function RepositoryDetailsDialog({ repository, loadDetails, loadEvidence, onClose, lang, t }: {
  repository: GithubRepo;
  loadDetails: LoadRepositoryDetails;
  loadEvidence: LoadRepositoryEvidence;
  onClose: () => void;
  lang: Language;
  t: WorkspaceTexts;
}) {
  const [state, setState] = useState<DetailState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void loadDetails(repository, controller.signal).then(
      (details) => {
        if (!controller.signal.aborted) setState({ status: 'success', details });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setState({ status: 'error', error: error instanceof GithubApiError ? error : new GithubApiError('invalid_response') });
      },
    );
    return () => controller.abort();
  }, [repository, loadDetails, attempt]);

  const stamp = (value: string) => new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  const errorMessage = state.status === 'error'
    ? state.error.kind === 'not_found' ? t.repoDetailsUnavailable : errorText(state.error, repository.name, lang, t).message
    : null;

  return (
    <Dialog labelledBy="repository-details-title" onClose={onClose}>
      <h2 id="repository-details-title" className="type-headline text-heading wrap-anywhere">{repository.name}</h2>
      {state.status === 'loading' && <p role="status">{t.repoDetailsLoading}</p>}
      {state.status === 'error' && (
        <Notice tone="bad" role="alert">
          <p>{errorMessage}</p>
          <Button onClick={() => { setState({ status: 'loading' }); setAttempt((value) => value + 1); }}>{t.repoDetailsRetry}</Button>
        </Notice>
      )}
      {state.status === 'success' && (
        <div className="space-y-4">
          <p role="status" className="text-small text-ink">{t.collectedAt(stamp(state.details.collectedAt))}</p>
          <dl className="grid grid-cols-2 gap-3">
            <dt>{t.repoDefaultBranch}</dt><dd className="wrap-anywhere">{state.details.defaultBranch ?? t.unknown}</dd>
            <dt>{t.repoLastPush}</dt><dd>{state.details.pushedAt ? stamp(state.details.pushedAt) : state.details.pushedAt === null ? t.healthNoPush : t.unknown}</dd>
            <dt>{t.columnStars}</dt><dd>{formatNumber(state.details.repository.stargazers_count, lang)}</dd>
            <dt>{t.columnForks}</dt><dd>{state.details.repository.forks_count === undefined ? t.unknown : formatNumber(state.details.repository.forks_count, lang)}</dd>
          </dl>
          <RepositoryHealthPanel repository={repository} details={state.details} loadEvidence={loadEvidence} lang={lang} t={t} />
        </div>
      )}
      <Button onClick={onClose}>{state.status === 'loading' ? t.cancelBtn : t.closeBtn}</Button>
    </Dialog>
  );
}
