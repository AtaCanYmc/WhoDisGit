/**
 * Geometry of the conjunction figure: one disc for followers, one for accounts followed, overlapping by the mutual
 * follows. Disc and overlap areas are proportional to the counts, and each mark is one account.
 * Position inside a region has no meaning.
 */
export type Region = 'fans' | 'mutual' | 'following';
export const REGIONS: readonly Region[] = ['fans', 'mutual', 'following'];

interface Point {
  x: number;
  y: number;
}
export interface Mark extends Point {
  /** Direction seen from the center of its disc, in radians. */
  angle: number;
}
export interface Disc extends Point {
  r: number;
}
export interface ConjunctionPlan {
  width: number;
  height: number;
  followers: Disc;
  following: Disc;
  /** `gap` is the distance between neighboring marks. */
  regions: Record<Region, { marks: Mark[]; gap: number }>;
}

const TAU = Math.PI * 2;
const GOLDEN_ANGLE = 2.399;
export const CONJUNCTION_WIDTH = 1000;

const isInside = (x: number, y: number, { x: cx, y: cy }: Point, r: number): boolean => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

export function lensArea(a: number, b: number, distance: number): number {
  if (distance >= a + b) return 0;
  if (distance <= Math.abs(a - b)) return Math.PI * Math.min(a, b) ** 2;
  const p = Math.acos((distance ** 2 + a * a - b * b) / (2 * distance * a));
  const q = Math.acos((distance ** 2 + b * b - a * a) / (2 * distance * b));
  return a * a * (p - Math.sin(2 * p) / 2) + b * b * (q - Math.sin(2 * q) / 2);
}

/** The largest value for which `test` holds, when it holds below some limit and fails above. */
function bisect(low: number, high: number, test: (value: number) => boolean): number {
  for (let step = 0; step < 40; step++) {
    const middle = (low + high) / 2;
    if (test(middle)) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/** Concentric rows around the disc center, spaced so that exactly `count` marks fit the region. */
function fillRegion(count: number, disc: Disc, unitArea: number, accepts: (x: number, y: number, margin: number) => boolean): { marks: Mark[]; gap: number } {
  if (count === 0) return { marks: [], gap: 0 };
  const placeRows = (gap: number): Mark[] => {
    const marks: Mark[] = [];
    for (let row = 0, radius = disc.r - gap * 0.62; radius > gap * 0.2; row++, radius -= gap) {
      const steps = Math.max(1, Math.round((TAU * radius) / gap));
      for (let step = 0; step < steps; step++) {
        const angle = (step / steps) * TAU + row * GOLDEN_ANGLE;
        const x = disc.x + Math.cos(angle) * radius;
        const y = disc.y + Math.sin(angle) * radius;
        if (accepts(x, y, gap * 0.5)) marks.push({ x, y, angle });
      }
    }
    return marks;
  };
  const ideal = Math.sqrt(unitArea);
  let gap = bisect(ideal * 0.3, ideal * 1.3, (value) => placeRows(value).length >= count);
  let marks = placeRows(gap);
  while (marks.length < count) {
    gap *= 0.985;
    marks = placeRows(gap);
  }
  // Leaves surplus places empty at regular intervals instead of cutting off one side.
  const surplus = marks.length - count;
  const total = marks.length;
  return { marks: marks.filter((_, index) => Math.floor(((index + 1) * surplus) / total) === Math.floor((index * surplus) / total)), gap };
}

/** Null when there is nobody to show. `tilt` turns the axis through both centers, in degrees. */
export function layoutConjunction(counts: Record<Region, number>, tilt = -14): ConjunctionPlan | null {
  const followerCount = counts.fans + counts.mutual;
  const followingCount = counts.following + counts.mutual;
  if (followerCount + followingCount === 0) return null;

  // One account has the area 1 here. The scale follows once the outline is known.
  const a = Math.sqrt(followerCount / Math.PI);
  const b = Math.sqrt(followingCount / Math.PI);
  const distance = counts.mutual === 0 ? (a + b) * 1.06 : bisect(Math.abs(a - b), a + b, (value) => lensArea(a, b, value) > counts.mutual);
  const dx = Math.cos((tilt * Math.PI) / 180) * distance;
  const dy = Math.sin((tilt * Math.PI) / 180) * distance;
  const left = Math.min(-a, dx - b);
  const top = Math.min(-a, dy - b);
  const scale = CONJUNCTION_WIDTH / (Math.max(a, dx + b) - left);

  const followers: Disc = { x: -left * scale, y: -top * scale, r: a * scale };
  const following: Disc = { x: (dx - left) * scale, y: (dy - top) * scale, r: b * scale };
  const unitArea = scale * scale;
  const inFollowers = (x: number, y: number, margin: number): boolean => isInside(x, y, followers, followers.r - margin);
  const inFollowing = (x: number, y: number, margin: number): boolean => isInside(x, y, following, following.r - margin);
  return {
    width: CONJUNCTION_WIDTH,
    height: (Math.max(a, dy + b) - top) * scale,
    followers,
    following,
    regions: {
      fans: fillRegion(counts.fans, followers, unitArea, (x, y, margin) => inFollowers(x, y, margin) && !inFollowing(x, y, -margin)),
      mutual: fillRegion(counts.mutual, following, unitArea, (x, y, margin) => inFollowers(x, y, margin) && inFollowing(x, y, margin)),
      following: fillRegion(counts.following, following, unitArea, (x, y, margin) => inFollowing(x, y, margin) && !inFollowers(x, y, -margin)),
    },
  };
}

export function nearestMark(plan: ConjunctionPlan, x: number, y: number, reach: number): { region: Region; index: number; mark: Mark } | null {
  let nearest: { region: Region; index: number; mark: Mark } | null = null;
  let shortest = reach * reach;
  for (const region of REGIONS) {
    plan.regions[region].marks.forEach((mark, index) => {
      const distance = (mark.x - x) ** 2 + (mark.y - y) ** 2;
      if (distance < shortest) {
        shortest = distance;
        nearest = { region, index, mark };
      }
    });
  }
  return nearest;
}
