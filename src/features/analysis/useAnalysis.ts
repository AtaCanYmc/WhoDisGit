import { useCallback, useEffect, useRef, useState } from 'react';
import { analyzeProfile, type Analysis, type AnalysisProgress } from '../../services/github/analyzeProfile';
import { createGithubClient, type GithubClient } from '../../services/github/client';
import { GithubApiError } from '../../services/github/errors';
import { compareWithBaseline, storeAsBaseline, type HistoryState } from '../history/compareWithBaseline';

export type AnalysisError = { kind: GithubApiError['kind'] | 'missing_username' | 'unexpected'; status: number | null; resetAt: number | null };

export type AnalysisState =
  | { status: 'idle' }
  | { status: 'loading'; username: string; progress: AnalysisProgress }
  | { status: 'error'; username: string; error: AnalysisError }
  | { status: 'success'; username: string; analysis: Analysis; history: HistoryState };

export interface AnalysisController {
  state: AnalysisState;
  run: (username: string, token: string, onSuccess?: (analysis: Analysis) => void) => Promise<void>;
  cancel: () => void;
  saveBaseline: () => void;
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
      setState({ status: 'success', username, analysis, history: compareWithBaseline(analysis) });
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

  const saveBaseline = useCallback(() => {
    if (state.status !== 'success') return;
    setState({ ...state, history: { ...state.history, baseline: storeAsBaseline(state.analysis) } });
  }, [state]);

  return { state, run, cancel, saveBaseline };
}
