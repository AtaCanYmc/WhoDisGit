import { useCallback, useEffect, useRef, useState } from 'react';
import { analyzeProfile, type Analysis, type AnalysisProgress } from '../../services/github/analyzeProfile';
import { createGithubClient, type GithubClient } from '../../services/github/client';
import { getRepositoryDetails, type LoadRepositoryDetails } from '../../services/github/repositoryDetails';
import { getRepositoryEvidence, type LoadRepositoryEvidence } from '../../services/github/repositoryEvidence';
import { GithubApiError } from '../../services/github/errors';
import type { SnapshotDiff } from '../../domain/snapshots';
import type { GithubRepo } from '../../types/github';
import { compareWithBaseline, storeAsBaseline, type HistoryState } from '../history/compareWithBaseline';

export type AnalysisError = { kind: GithubApiError['kind'] | 'missing_username' | 'unexpected'; status: number | null; resetAt: number | null };

export type AnalysisState =
  | { status: 'idle' }
  | { status: 'loading'; username: string; progress: AnalysisProgress }
  | { status: 'error'; username: string; error: AnalysisError }
  | { status: 'success'; username: string; analysis: Analysis; history: HistoryState; isDemo: boolean };

export interface AnalysisController {
  state: AnalysisState;
  run: (username: string, token: string, onSuccess?: (analysis: Analysis) => void) => Promise<void>;
  cancel: () => void;
  /** Shows prepared data. Sends no request and stores nothing. */
  showDemo: (analysis: Analysis, diff: SnapshotDiff) => void;
  saveBaseline: () => void;
  loadRepositoryDetails: LoadRepositoryDetails;
  loadRepositoryEvidence: LoadRepositoryEvidence;
}

/** Runs one analysis at a time. Starting or cancelling aborts the previous one, so a stale result is never shown. */
export function useAnalysis(): AnalysisController {
  const [state, setState] = useState<AnalysisState>({ status: 'idle' });
  const current = useRef<AbortController | null>(null);
  const clientRef = useRef<{ token: string; client: GithubClient } | null>(null);

  useEffect(() => () => current.current?.abort(), []);

  const run = useCallback<AnalysisController['run']>(async (rawUsername, token, onSuccess) => {
    current.current?.abort();
    const username = rawUsername.trim().replace(/^@/, '');
    if (!username) {
      setState({ status: 'error', username, error: { kind: 'missing_username', status: null, resetAt: null } });
      return;
    }
    const controller = new AbortController();
    current.current = controller;
    const { signal } = controller;

    // Reused between runs so that its ETag cache can spare the quota.
    if (clientRef.current?.token !== token) clientRef.current = { token, client: createGithubClient({ token }) };
    const { client } = clientRef.current;

    setState({ status: 'loading', username, progress: { stage: 'profile' } });
    try {
      const analysis = await analyzeProfile(client, username, {
        signal,
        onProgress: (progress) => {
          if (!signal.aborted) setState({ status: 'loading', username, progress });
        },
      });
      if (signal.aborted) return;
      setState({ status: 'success', username, analysis, history: compareWithBaseline(analysis), isDemo: false });
      onSuccess?.(analysis);
    } catch (reason) {
      if (signal.aborted) return;
      const error: AnalysisError =
        reason instanceof GithubApiError
          ? { kind: reason.kind, status: reason.status, resetAt: reason.resetAt }
          : { kind: 'unexpected', status: null, resetAt: null };
      setState({ status: 'error', username, error });
    }
  }, []);

  const cancel = useCallback(() => {
    current.current?.abort();
    setState({ status: 'idle' });
  }, []);

  const showDemo = useCallback<AnalysisController['showDemo']>((analysis, diff) => {
    current.current?.abort();
    setState({ status: 'success', username: analysis.profile.login, analysis, history: { diff, baseline: 'compared' }, isDemo: true });
  }, []);

  const saveBaseline = useCallback(() => {
    if (state.status !== 'success' || state.isDemo) return;
    setState({ ...state, history: { ...state.history, baseline: storeAsBaseline(state.analysis) } });
  }, [state]);

  /** Reads more about one listed repository with the client of the shown analysis. */
  const readRepository = useCallback(<T,>(read: (client: GithubClient, owner: string, selected: GithubRepo, signal: AbortSignal) => Promise<T>, repository: GithubRepo, signal: AbortSignal): Promise<T> => {
    const client = clientRef.current?.client;
    const session = current.current?.signal;
    if (state.status !== 'success' || state.isDemo || !client || !session || session.aborted) {
      return Promise.reject(new DOMException('The analysis is no longer active.', 'AbortError'));
    }
    const selected = state.analysis.repos.items.find(({ id }) => id === repository.id);
    if (!selected) return Promise.reject(new GithubApiError('invalid_response'));
    return read(client, state.analysis.profile.login, selected, AbortSignal.any([signal, session]));
  }, [state]);
  const loadRepositoryDetails = useCallback<LoadRepositoryDetails>((...args) => readRepository(getRepositoryDetails, ...args), [readRepository]);
  const loadRepositoryEvidence = useCallback<LoadRepositoryEvidence>((...args) => readRepository(getRepositoryEvidence, ...args), [readRepository]);

  return { state, run, cancel, showDemo, saveBaseline, loadRepositoryDetails, loadRepositoryEvidence };
}
