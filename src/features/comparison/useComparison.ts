import { useCallback, useEffect, useRef, useState } from 'react';
import type { GithubClient } from '../../services/github/client';
import { loadProfileSummaries, type ProfileSummary } from '../../services/github/profileSummaries';
import { toAnalysisError, type AnalysisError } from '../analysis/useAnalysis';

export type ComparisonSide = { login: string } & (
  | { status: 'loading' }
  | { status: 'cancelled' }
  | { status: 'error'; error: AnalysisError }
  | { status: 'success'; summary: ProfileSummary }
);

export interface ComparisonController {
  /** Empty until something was compared. */
  sides: ComparisonSide[];
  /** Replaces the whole comparison. */
  load: (logins: readonly string[], token: string) => void;
  /** Reads one side again and leaves the others as they are. */
  retry: (index: number, token: string) => void;
  cancel: (index: number) => void;
}

/** Each side has its own result, error and cancellation. All sides use the client of the session, and so its quota. */
export function useComparison(clientFor: (token: string) => GithubClient): ComparisonController {
  const [sides, setSides] = useState<ComparisonSide[]>([]);
  const controllers = useRef<AbortController[]>([]);

  const start = useCallback(
    (targets: { index: number; login: string }[], token: string): void => {
      const requests = targets.map(({ index, login }) => {
        controllers.current[index]?.abort();
        controllers.current[index] = new AbortController();
        return { login, signal: controllers.current[index].signal };
      });
      loadProfileSummaries(clientFor(token), requests).forEach((summary, position) => {
        const { index, login } = targets[position];
        const { signal } = requests[position];
        // An aborted request belongs to an older comparison, or was cancelled.
        const settle = (side: ComparisonSide): void => {
          if (!signal.aborted) setSides((current) => current.with(index, side));
        };
        summary.then(
          (value) => settle({ login, status: 'success', summary: value }),
          (reason: unknown) => settle({ login, status: 'error', error: toAnalysisError(reason) }),
        );
      });
    },
    [clientFor],
  );

  const load = useCallback<ComparisonController['load']>(
    (logins, token) => {
      controllers.current.forEach((controller) => controller.abort());
      setSides(logins.map((login) => ({ login, status: 'loading' })));
      start(logins.map((login, index) => ({ index, login })), token);
    },
    [start],
  );

  const retry = (index: number, token: string): void => {
    const { login } = sides[index];
    setSides(sides.with(index, { login, status: 'loading' }));
    start([{ index, login }], token);
  };

  const cancel = (index: number): void => {
    controllers.current[index].abort();
    setSides(sides.with(index, { login: sides[index].login, status: 'cancelled' }));
  };

  useEffect(() => () => controllers.current.forEach((controller) => controller.abort()), []);

  return { sides, load, retry, cancel };
}
