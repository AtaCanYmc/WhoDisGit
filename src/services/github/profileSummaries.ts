import type { Dataset } from '../../domain/dataset';
import type { GithubRepo, GithubUser } from '../../types/github';
import { sharePages } from './budget';
import type { GithubClient } from './client';
import { collectDataset } from './collectDataset';
import { parseRepo, parseUser } from './schema';

/** What a comparison needs. Followers and followed accounts are not read, only their counts. */
export interface ProfileSummary {
  profile: GithubUser;
  profileCollectedAt: string;
  repos: Dataset<GithubRepo>;
  /** Unix seconds, set when the quota prevented a full result. */
  rateLimitResetAt: number | null;
}

/**
 * Reads several profiles with one client, so that they share its quota. Each promise settles on its own: one profile
 * can fail or be cancelled without the others. Repositories wait until every profile has settled, because the quota
 * can only be split when all sizes are known.
 */
export function loadProfileSummaries(client: GithubClient, requests: { login: string; signal: AbortSignal }[], now = () => new Date()): Promise<ProfileSummary>[] {
  const profiles = requests.map(async ({ login, signal }) => {
    const { data } = await client.get(`/users/${encodeURIComponent(login)}`, { signal });
    return { profile: parseUser(data), profileCollectedAt: now().toISOString() };
  });
  const plan = Promise.allSettled(profiles).then((results) => {
    const quota = client.rateLimit();
    // A profile that failed or was cancelled takes nothing from the others.
    const read = results.map((result, index) => (result.status === 'fulfilled' && !requests[index].signal.aborted ? result.value.profile : null));
    // The client sends equal requests only once, so the same account twice needs the pages of one.
    const firstOf = read.map((profile) => read.findIndex((other) => other?.id === profile?.id));
    const shares = sharePages(read.map((profile, index) => (profile && firstOf[index] === index ? profile.public_repos : 0)), quota?.remaining ?? null);
    return { quota, budgets: firstOf.map((first) => shares[first]) };
  });
  return requests.map(async ({ signal }, index) => {
    const read = await profiles[index];
    const { quota, budgets } = await plan;
    signal.throwIfAborted();
    const { dataset, rateLimitResetAt } = await collectDataset(client, {
      path: `/users/${encodeURIComponent(read.profile.login)}/repos?type=owner&sort=updated`,
      parseItem: parseRepo,
      budget: budgets[index],
      expectedCount: read.profile.public_repos,
      quota,
      now,
      signal,
    });
    return { ...read, repos: dataset, rateLimitResetAt };
  });
}
