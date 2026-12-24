/** Raise this when a check or its weight changes, so that two results are only compared under the same rules. */
export const HEALTH_VERSION = 1;
export const PUSH_THRESHOLDS = [90, 180, 365] as const;
export type PushThreshold = (typeof PUSH_THRESHOLDS)[number];
export const DEFAULT_PUSH_THRESHOLD: PushThreshold = 180;

const DAY_MS = 86_400_000;

export const HEALTH_CHECKS = ['active', 'push', 'readme', 'license'] as const;
export type HealthCheck = (typeof HEALTH_CHECKS)[number];
export type CheckState = 'met' | 'unmet' | 'unknown';

/** Undefined always means that GitHub did not say, or was not asked. */
export interface HealthFacts {
  archived?: boolean;
  disabled?: boolean;
  /** Null: nothing was ever pushed. */
  pushedAt?: string | null;
  hasReadme?: boolean;
  hasLicense?: boolean;
}

export interface RepositoryHealth {
  checks: Record<HealthCheck, CheckState>;
  /** How many of the equally weighted checks are met. Null while one of them is unknown. */
  met: number | null;
}

const stateOf = (value: boolean | undefined): CheckState => (value === undefined ? 'unknown' : value ? 'met' : 'unmet');

function isActive({ archived, disabled }: HealthFacts): boolean | undefined {
  if (archived || disabled) return false;
  return archived === false && disabled === false ? true : undefined;
}

function isPushRecent(pushedAt: string | null | undefined, at: string, days: number): boolean | undefined {
  if (pushedAt === null) return false;
  const age = Date.parse(at) - Date.parse(pushedAt ?? '');
  return Number.isNaN(age) ? undefined : age <= days * DAY_MS;
}

/** Checks public signs of maintenance at the time the facts were read. It says nothing about quality or security. */
export function repositoryHealth(facts: HealthFacts, at: string, pushThreshold: number): RepositoryHealth {
  const checks: Record<HealthCheck, CheckState> = {
    active: stateOf(isActive(facts)),
    push: stateOf(isPushRecent(facts.pushedAt, at, pushThreshold)),
    readme: stateOf(facts.hasReadme),
    license: stateOf(facts.hasLicense),
  };
  const states = Object.values(checks);
  return { checks, met: states.includes('unknown') ? null : states.filter((state) => state === 'met').length };
}
