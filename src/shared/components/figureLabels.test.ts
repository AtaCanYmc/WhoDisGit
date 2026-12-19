import { describe, expect, it } from 'vitest';
import { layoutConjunction, REGIONS } from '../../domain/conjunction';
import { EDGE, nameBox, placeDiscLabel, placeName, type Box } from './figureLabels';

const plan = layoutConjunction({ fans: 136, mutual: 112, following: 74 })!;
const unit = 2;
const frame: Box = { x: -120, y: -120, width: plan.width + 240, height: plan.height + 240 };
const labels = [...placeDiscLabel(plan.followers, 'followers', 'Followers: 248', unit).covers, ...placeDiscLabel(plan.following, 'following', 'Followed: 186', unit).covers];
const isCovered = ({ x, y, width, height }: Box): boolean =>
  labels.some((label) => Math.hypot(label.x - Math.max(x, Math.min(label.x, x + width)), label.y - Math.max(y, Math.min(label.y, y + height))) < label.r);

describe('placeName', () => {
  it.each(['ada', 'argon-wright-276'])('keeps "%s" in the frame and off both labels for every mark', (name) => {
    for (const mark of REGIONS.flatMap((region) => plan.regions[region].marks)) {
      const box = nameBox(name, unit, placeName(mark, name, unit, frame, labels));
      expect(isCovered(box)).toBe(false);
      expect(box.x).toBeGreaterThanOrEqual(frame.x);
      expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width);
      expect(box.y).toBeGreaterThanOrEqual(frame.y);
    }
  });

  it('keeps its usual place when nothing is in the way', () => {
    expect(placeName({ x: 300, y: 400 }, 'ada', 1, frame, [])).toEqual({ x: 318, y: 384, anchor: 'start' });
  });
});

describe('placeDiscLabel', () => {
  it('stands outside of the disc and its ring', () => {
    const { covers, isCurved } = placeDiscLabel(plan.followers, 'followers', 'Followers: 248', unit);
    expect(isCurved).toBe(true);
    for (const { x, y } of covers) expect(Math.hypot(x - plan.followers.x, y - plan.followers.y)).toBeGreaterThan(plan.followers.r + EDGE);
  });

  it('is straight on a disc that is too small for the text', () => {
    expect(placeDiscLabel({ x: 0, y: 0, r: 10 }, 'following', 'Followed: 1', unit).isCurved).toBe(false);
  });
});
