import type React from 'react';
import { computeRepoMetrics } from '../../domain/analytics';
import type { Dataset } from '../../domain/dataset';
import { computeRelationships } from '../../domain/relationships';
import type { Language, TranslationSchema } from '../../i18n/translations';
import { Button } from '../../shared/components/Button';
import { useCopy } from '../../shared/hooks/useCopy';
import { errorText } from './errorText';
import type { AnalysisState } from './useAnalysis';

const describe = ({ status, reachedEnd, confidence, fetchedCount, expectedCount, collectedAt, warnings }: Dataset<unknown>) => ({
  status,
  reachedEnd,
  confidence,
  fetchedCount,
  expectedCount,
  collectedAt,
  warnings,
});

export function buildRawData(state: AnalysisState, lang: Language, t: TranslationSchema): object {
  switch (state.status) {
    case 'idle':
      return { status: 'idle', message: 'Provide ?username=<github_user>&raw=1 to query or remove raw=1 for dashboard' };
    case 'loading':
      return { status: 'loading', message: 'Fetching data from GitHub API...' };
    case 'error':
      return { status: 'error', code: state.error.status, kind: state.error.kind, ...errorText(state.error, state.username, lang, t) };
    case 'success': {
      const { profile, followers, following, repos } = state.analysis;
      const { notFollowingBack, fans, mutuals } = computeRelationships(followers, following);
      const metrics = computeRepoMetrics(repos.items);
      const hasRepoData = repos.status === 'complete' || repos.items.length > 0;
      return {
        status: 'success',
        user: { ...profile, public_gists: profile.public_gists ?? null, created_at: profile.created_at ?? null },
        // Null means "cannot be known from the data collected", never zero.
        metrics: {
          totalStars: hasRepoData ? metrics.totalStars : null,
          totalForks: hasRepoData ? metrics.totalForks : null,
          topLanguage: repos.status === 'complete' ? metrics.topLanguage : null,
          sourcesCount: hasRepoData ? metrics.sources : null,
          forksCount: hasRepoData ? metrics.forked : null,
          unfollowersCount: notFollowingBack?.length ?? null,
          fansCount: fans?.length ?? null,
          mutualsCount: mutuals.length,
          followingCount: following.fetchedCount,
          followersCount: followers.fetchedCount,
          reposCount: repos.fetchedCount,
        },
        datasets: { followers: describe(followers), following: describe(following), repos: describe(repos) },
        unfollowers: notFollowingBack,
        fans,
        mutuals,
        following: following.items,
        followers: followers.items,
        repos: repos.items.map((repo) => ({ ...repo, forks_count: repo.forks_count ?? null, fork: repo.fork ?? null, archived: repo.archived ?? null, created_at: repo.created_at ?? null, updated_at: repo.updated_at ?? null })),
      };
    }
  }
}

export const RawView: React.FC<{ state: AnalysisState; onExit: () => void; lang: Language; t: TranslationSchema }> = ({ state, onExit, lang, t }) => {
  const [copied, copy] = useCopy();
  const json = JSON.stringify(buildRawData(state, lang, t), null, 2);
  return (
    <main className="mx-auto min-h-screen max-w-6xl space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="type-wide text-heading font-semibold">WhoDisGit Raw JSON</h1>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button onClick={() => copy(json, 'raw')}>{copied === 'raw' ? 'Copied JSON!' : 'Copy JSON'}</Button>
          <Button onClick={onExit}>Switch to Dashboard UI</Button>
        </div>
      </div>
      <pre className="rounded-xs border border-line bg-surface p-4 font-mono text-note wrap-anywhere whitespace-pre-wrap">{json}</pre>
    </main>
  );
};
