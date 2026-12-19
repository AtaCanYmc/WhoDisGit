import type { GithubUser } from '../types/github';

export const CHECKLIST_FIELDS = ['name', 'bio', 'location', 'company', 'blog'] as const;
export type ChecklistField = (typeof CHECKLIST_FIELDS)[number];
/** `unknown`: GitHub's answer did not have the field. */
export type ChecklistState = 'public' | 'empty' | 'unknown';

/** Which optional fields the owner has filled in. It says nothing about the person. */
export const profileChecklist = (profile: Pick<GithubUser, ChecklistField>): { field: ChecklistField; state: ChecklistState }[] =>
  CHECKLIST_FIELDS.map((field) => ({ field, state: profile[field] === undefined ? 'unknown' : profile[field]?.trim() ? 'public' : 'empty' }));

const MILESTONES = {
  followers: [10, 100, 1_000, 10_000, 100_000],
  repositories: [10, 50, 100, 500],
  stars: [10, 100, 1_000, 10_000, 100_000],
  languages: [3, 5, 10],
  years: [1, 5, 10, 15],
} as const;
export type MilestoneKind = keyof typeof MILESTONES;

/** The highest threshold that each value reaches. A lower bound is enough to prove one, and an unknown value has none. */
export const reachedMilestones = (values: Record<MilestoneKind, number | null>): { kind: MilestoneKind; threshold: number }[] =>
  (Object.keys(MILESTONES) as MilestoneKind[]).flatMap((kind) => {
    const value = values[kind];
    const threshold = value === null ? undefined : MILESTONES[kind].filter((step) => value >= step).at(-1);
    return threshold === undefined ? [] : [{ kind, threshold }];
  });

/** Full years between two dates, in UTC. */
export function fullYears(since: string | undefined, until: string): number | null {
  const [from, to] = [new Date(since ?? ''), new Date(until)];
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;
  const years = to.getUTCFullYear() - from.getUTCFullYear();
  const anniversary = new Date(from);
  anniversary.setUTCFullYear(to.getUTCFullYear());
  return Math.max(0, anniversary > to ? years - 1 : years);
}
