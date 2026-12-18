import { PAGE_SIZE } from './pagination';

export type DatasetName = 'followers' | 'following' | 'repos';
export type ExpectedCounts = Record<DatasetName, number>;

export interface DatasetBudget {
  requiredPages: number;
  /** Pages this dataset may request. Infinity when GitHub reported no quota. */
  allowedPages: number;
}

/**
 * Splits the remaining quota before any list is requested. A follower list that
 * cannot finish is useless for relationships, so it is skipped rather than
 * allowed to drain the quota. A partial repository list is still worth showing.
 */
export function planRequests(expected: ExpectedCounts, remaining: number | null): Record<DatasetName, DatasetBudget> {
  let available = remaining ?? Infinity;
  const plan = (name: DatasetName, allowPartial: boolean): DatasetBudget => {
    const requiredPages = Math.ceil(expected[name] / PAGE_SIZE);
    const fits = requiredPages <= available;
    const granted = fits ? requiredPages : allowPartial ? available : 0;
    available -= granted;
    // One spare page absorbs growth since the profile was read, if quota allows.
    const spare = fits && granted > 0 && available > 0 ? 1 : 0;
    available -= spare;
    return { requiredPages, allowedPages: remaining === null ? Infinity : granted + spare };
  };
  return { followers: plan('followers', false), following: plan('following', false), repos: plan('repos', true) };
}
