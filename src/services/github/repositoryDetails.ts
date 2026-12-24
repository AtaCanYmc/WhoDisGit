import type { GithubRepo } from '../../types/github';
import type { GithubClient } from './client';
import { GithubApiError } from './errors';
import { parseRepo } from './schema';

export interface RepositoryDetails {
  repository: GithubRepo;
  defaultBranch: string | null;
  /** Null: nothing was ever pushed. Undefined: GitHub did not say. */
  pushedAt: string | null | undefined;
  disabled: boolean | undefined;
  /** GitHub reports a size of zero, also for a short time after the first push. */
  isEmpty: boolean;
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
    pushedAt: fields.pushed_at === null ? null : repository.pushed_at,
    disabled: typeof fields.disabled === 'boolean' ? fields.disabled : undefined,
    isEmpty: fields.size === 0,
    collectedAt: new Date().toISOString(),
  };
}

export type LoadRepositoryDetails = (repository: GithubRepo, signal: AbortSignal) => Promise<RepositoryDetails>;
