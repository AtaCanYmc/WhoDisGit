import type { GithubRepo } from '../../types/github';
import type { GithubClient } from './client';
import { GithubApiError } from './errors';
import { parseRepo } from './schema';

export interface RepositoryDetails {
  repository: GithubRepo;
  defaultBranch: string | null;
  pushedAt: string | null;
  collectedAt: string;
}

/** Reads exactly one selected public repository through the existing session client. */
export async function getRepositoryDetails(client: GithubClient, owner: string, selected: GithubRepo, signal: AbortSignal): Promise<RepositoryDetails> {
  const { data } = await client.get(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(selected.name)}`, { signal });
  const repository = parseRepo(data);
  const fields = data as Record<string, unknown>;
  if (repository.id !== selected.id || fields.private === true) throw new GithubApiError('invalid_response');

  return {
    repository,
    defaultBranch: typeof fields.default_branch === 'string' ? fields.default_branch : null,
    pushedAt: typeof fields.pushed_at === 'string' && Number.isFinite(Date.parse(fields.pushed_at)) ? fields.pushed_at : null,
    collectedAt: new Date().toISOString(),
  };
}

export type LoadRepositoryDetails = (repository: GithubRepo, signal: AbortSignal) => Promise<RepositoryDetails>;
