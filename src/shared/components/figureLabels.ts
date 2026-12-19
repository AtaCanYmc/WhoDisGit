import type { Disc, Mark } from '../../domain/conjunction';

/** Text size of labels in the figure, in pixels at the normal text size of the browser. */
export const LABEL_SIZE = 15;
/** Average width of a letter. A little too much is better than a label that covers another one. */
const LETTER = 0.6;
/** Room for the outer ring of a disc. */
export const EDGE = 12;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface DiscLabelPlace {
  /** A small disc gets a straight label. */
  isCurved: boolean;
  /** Radius of the line that the text stands on. */
  rim: number;
  /** Direction of the middle of a curved text, in radians. */
  middle: number;
  /** Baseline of a straight text. */
  baseline: number;
  /** Circles that together cover the text. */
  covers: Disc[];
}

const textWidth = (text: string, unit: number): number => text.length * LABEL_SIZE * LETTER * unit;

/** `unit` is the number of figure units per pixel. */
export function placeDiscLabel({ x, y, r }: Disc, side: 'followers' | 'following', text: string, unit: number): DiscLabelPlace {
  const size = LABEL_SIZE * unit;
  const width = textWidth(text, unit);
  const rim = r + EDGE + 6 * unit;
  const middle = (side === 'followers' ? -0.75 : -0.25) * Math.PI;
  const baseline = side === 'followers' ? y + rim + size * 0.8 : y - rim;
  const isCurved = width < r * 1.5;
  const steps = Math.ceil(width / (size * 0.5));
  const covers = Array.from({ length: steps + 1 }, (_, step) => {
    const along = (step / steps - 0.5) * width;
    const angle = middle + along / rim;
    const distance = rim + size * 0.35;
    return isCurved ? { x: x + Math.cos(angle) * distance, y: y + Math.sin(angle) * distance, r: size * 0.6 } : { x: x + along, y: baseline - size * 0.35, r: size * 0.6 };
  });
  return { isCurved, rim, middle, baseline, covers };
}

export interface NamePlace {
  x: number;
  y: number;
  anchor: 'start' | 'end';
}

const covers = (box: Box, disc: Disc): boolean => {
  const x = Math.max(box.x, Math.min(disc.x, box.x + box.width));
  const y = Math.max(box.y, Math.min(disc.y, box.y + box.height));
  return (disc.x - x) ** 2 + (disc.y - y) ** 2 < disc.r ** 2;
};

export function nameBox(text: string, unit: number, { x, y, anchor }: NamePlace): Box {
  const width = textWidth(text, unit);
  return { x: anchor === 'start' ? x : x - width, y: y - LABEL_SIZE * 0.8 * unit, width, height: LABEL_SIZE * unit };
}

/** Puts the name of an account beside its mark: inside the frame, and where it covers no other label. */
export function placeName(mark: Pick<Mark, 'x' | 'y'>, text: string, unit: number, frame: Box, labels: readonly Disc[]): NamePlace {
  const isRight = mark.x < frame.x + frame.width * 0.6;
  const isBelow = mark.y < frame.y + 48 * unit;
  let best: NamePlace | null = null;
  let lowest = Infinity;
  for (const dy of isBelow ? [28, 52, -16] : [-16, 28, 52, -40]) {
    for (const right of [isRight, !isRight]) {
      const place: NamePlace = { x: mark.x + (right ? 18 : -18) * unit, y: mark.y + dy * unit, anchor: right ? 'start' : 'end' };
      const box = nameBox(text, unit, place);
      const outside = Math.max(0, frame.x - box.x) + Math.max(0, box.x + box.width - frame.x - frame.width) + Math.max(0, frame.y - box.y) + Math.max(0, box.y + box.height - frame.y - frame.height);
      const cost = outside / unit + 50 * labels.filter((label) => covers(box, label)).length;
      if (cost < lowest) [best, lowest] = [place, cost];
    }
  }
  return best!;
}
