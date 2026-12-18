import { describe, expect, it } from 'vitest';
import { layoutConjunction, lensArea, nearestMark, REGIONS } from './conjunction';

describe('layoutConjunction', () => {
  it.each([
    ['a typical profile', { fans: 136, mutual: 112, following: 74 }],
    ['one account', { fans: 1, mutual: 0, following: 0 }],
    ['one mutual account', { fans: 0, mutual: 1, following: 0 }],
    ['only mutuals', { fans: 0, mutual: 60, following: 0 }],
    ['no mutuals', { fans: 40, mutual: 0, following: 25 }],
    ['one list inside the other', { fans: 90, mutual: 30, following: 0 }],
    ['very different sizes', { fans: 3000, mutual: 4, following: 3 }],
  ])('draws one mark per account inside the frame: %s', (_, counts) => {
    const plan = layoutConjunction(counts)!;
    for (const region of REGIONS) expect(plan.regions[region].marks).toHaveLength(counts[region]);
    for (const { x, y } of REGIONS.flatMap((region) => plan.regions[region].marks)) {
      expect(x >= 0 && x <= plan.width && y >= 0 && y <= plan.height).toBe(true);
    }
  });

  it('keeps areas proportional to the counts', () => {
    const { followers, following } = layoutConjunction({ fans: 136, mutual: 112, following: 74 })!;
    const perAccount = (Math.PI * followers.r ** 2) / 248;
    expect((Math.PI * following.r ** 2) / perAccount).toBeCloseTo(186, 6);
    const distance = Math.hypot(followers.x - following.x, followers.y - following.y);
    expect(lensArea(followers.r, following.r, distance) / perAccount).toBeCloseTo(112, 6);
  });

  it('places each mark in its own region', () => {
    const plan = layoutConjunction({ fans: 136, mutual: 112, following: 74 })!;
    const isIn = (disc: typeof plan.followers, mark: { x: number; y: number }) => Math.hypot(mark.x - disc.x, mark.y - disc.y) < disc.r;
    expect(plan.regions.fans.marks.every((mark) => isIn(plan.followers, mark) && !isIn(plan.following, mark))).toBe(true);
    expect(plan.regions.mutual.marks.every((mark) => isIn(plan.followers, mark) && isIn(plan.following, mark))).toBe(true);
    expect(plan.regions.following.marks.every((mark) => !isIn(plan.followers, mark) && isIn(plan.following, mark))).toBe(true);
  });

  it('has nothing to draw without accounts', () => {
    expect(layoutConjunction({ fans: 0, mutual: 0, following: 0 })).toBeNull();
  });
});

it('finds the nearest mark within reach', () => {
  const plan = layoutConjunction({ fans: 5, mutual: 5, following: 5 })!;
  const mark = plan.regions.mutual.marks[3];
  expect(nearestMark(plan, mark.x + 1, mark.y, 20)).toMatchObject({ region: 'mutual', index: 3 });
  expect(nearestMark(plan, -500, -500, 20)).toBeNull();
});
