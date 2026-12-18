import { PAGE_SIZE } from '../../services/github/pagination';
import type { Analysis } from '../../services/github/analyzeProfile';

export interface SavedQuota {
  /** For all lists, including the ones that were loaded. */
  required: number;
  available: number;
}

/**
 * Requests that were left over because the lists would not have fitted. Null when the quota was really used up,
 * which calls for a different message.
 */
export function savedQuota({ followers, following, repos }: Pick<Analysis, 'followers' | 'following' | 'repos'>): SavedQuota | null {
  const datasets = [followers, following, repos];
  const warnings = datasets.flatMap((dataset) => dataset.warnings);
  if (warnings.some((warning) => warning.kind === 'request_failed' && ['rate_limited', 'secondary_rate_limited'].includes(warning.reason))) return null;
  const available = warnings.find((warning) => warning.kind === 'budget_exceeded')?.availableRequests ?? 0;
  const required = datasets.reduce((sum, dataset) => sum + Math.ceil((dataset.expectedCount ?? 0) / PAGE_SIZE), 0);
  return available > 0 ? { required, available } : null;
}
