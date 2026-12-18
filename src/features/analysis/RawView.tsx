import type React from 'react';
import { computeRepoMetrics } from '../../domain/analytics';
import type { Dataset } from '../../domain/dataset';
import { computeRelationships } from '../../domain/relationships';
import type { TranslationSchema } from '../../i18n/translations';
import { useCopy } from '../../shared/hooks/useCopy';
import { errorText } from './errorText';
import type { AnalysisState } from './useAnalysis';

const describe = ({ status, fetchedCount, expectedCount, collectedAt, warnings }: Dataset<unknown>) => ({
  status,
  fetchedCount,
  expectedCount,
  collectedAt,
  warnings,
});

export function buildRawData(state: AnalysisState, t: TranslationSchema): object {
  switch (state.status) {
    case 'idle':
      return { status: 'idle', message: 'Provide ?username=<github_user>&raw=1 to query or remove raw=1 for dashboard' };
    case 'loading':
      return { status: 'loading', message: 'Fetching data from GitHub API...' };
    case 'error':
      return { status: 'error', code: state.error.status, kind: state.error.kind, ...errorText(state.error, state.username, t) };
    case 'success': {
      const { profile, followers, following, repos } = state.analysis;
      const { notFollowingBack, fans, mutuals } = computeRelationships(followers, following);
      const metrics = computeRepoMetrics(repos.items);
      return {
        status: 'success',
        user: profile,
        // Null means "cannot be known from the data collected", never zero.
        metrics: {
          totalStars: metrics.totalStars,
          totalForks: metrics.totalForks,
          topLanguage: metrics.topLanguage,
          sourcesCount: metrics.sources,
          forksCount: metrics.forked,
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
        repos: repos.items,
      };
    }
  }
}

export const RawView: React.FC<{ state: AnalysisState; onExit: () => void; t: TranslationSchema }> = ({ state, onExit, t }) => {
  const [copied, copy] = useCopy();
  const json = JSON.stringify(buildRawData(state, t), null, 2);
  return (
    <main className="min-h-screen bg-[#0d1117] text-[#c9d1d9] p-4 font-mono text-xs selection:bg-cyan-900 selection:text-white">
      <div className="max-w-5xl mx-auto mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <h1 className="font-semibold text-slate-200">WhoDisGit Raw JSON</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => copy(json, 'raw')}
            className="px-2.5 py-1 text-xs rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
          >
            {copied === 'raw' ? 'Copied JSON!' : 'Copy JSON'}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="px-2.5 py-1 text-xs rounded bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 transition-colors cursor-pointer"
          >
            Switch to Dashboard UI
          </button>
        </div>
      </div>
      <pre className="p-4 bg-[#161b22] border border-slate-800 rounded-lg overflow-x-auto whitespace-pre-wrap leading-relaxed shadow-inner">{json}</pre>
    </main>
  );
};
