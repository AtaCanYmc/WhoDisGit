import { layoutApart, layoutConjunction, REGIONS, type ApartPlan, type ConjunctionPlan, type Disc, type Mark, type Region } from '../../domain/conjunction';
import type { ThemeMode } from '../../types/github';
import { redactCredentials } from '../security/redact';

export type CardFormat = 'landscape' | 'square' | 'portrait';
export const CARD_SIZES: Record<CardFormat, { width: number; height: number }> = {
  landscape: { width: 1200, height: 630 },
  square: { width: 1080, height: 1080 },
  portrait: { width: 1080, height: 1350 },
};

/** An image file has no style sheet to take colors from. A test compares these with src/index.css. */
export const CARD_COLORS: Record<ThemeMode, { canvas: string; ink: string; muted: string; line: string; strong: string; fans: string; following: string }> = {
  dark: { canvas: '#151210', ink: '#EDE3D5', muted: '#A99D92', line: '#3B322B', strong: '#857668', fans: '#79B8AD', following: '#E89B73' },
  light: { canvas: '#F0E9D9', ink: '#222D36', muted: '#575C57', line: '#CDC3B0', strong: '#7C715B', fans: '#2E606A', following: '#BD4C32' },
};

interface LabeledValue {
  label: string;
  value: string;
}

/** Everything a card can show, already in words. It has no names of other accounts. */
export interface CardContent {
  title: string;
  /** With the at sign. Null when hidden or already the title. */
  login: string | null;
  figure: { isCompared: true; counts: Record<Region, number> } | { isCompared: false; followers: number; following: number; loaded: { followers: number; following: number } };
  /** Null when hidden. */
  relations: Record<Region, LabeledValue> | null;
  metrics: LabeledValue[];
  /** What the reader must know: incomplete lists, or a fictional profile. */
  notices: string[];
  date: string;
  /** A data URL, or the first letter when the image cannot be used. Null when hidden. */
  avatar: { image: string } | { letter: string } | null;
}

/** The card in words. */
export const cardText = ({ title, login, relations, metrics, notices, date }: CardContent): string =>
  [login ? `${title} (${login})` : title, ...[...(relations ? REGIONS.map((region) => relations[region]) : []), ...metrics].map(({ label, value }) => `${label}: ${value}`), ...notices, date, 'WhoDisGit']
    .map(redactCredentials)
    .join('\n');

// Control characters are not allowed in XML, not even escaped.
// eslint-disable-next-line no-control-regex
const xml = (text: string): string => redactCredentials(text).replace(/[\u0000-\u001f\ufffe\uffff]/g, ' ').replace(/[&<>"']/g, (letter) => `&#${letter.charCodeAt(0)};`);
const n = (value: number): string => String(Math.round(value * 10) / 10);

/** Width of a text at size 1, rather too much than too little. Not measured, because the font may not be there yet. */
function textWidth(text: string, stretch: number): number {
  let width = 0;
  for (const letter of text) {
    const code = letter.codePointAt(0)!;
    if (code > 0x2e7f) width += 1.1;
    else if (/[MWmw@%—]/.test(letter)) width += 0.94;
    else if (/[iljtfrI.,:;'|()\- ı]/.test(letter)) width += 0.36;
    else if (/\p{Lu}/u.test(letter)) width += 0.74;
    else width += 0.6;
  }
  return width * (stretch / 100);
}

/** Breaks at spaces and after hyphens. */
function wrap(text: string, width: number, size: number, stretch = 100): string[] {
  const lines: string[] = [];
  for (const part of text.trim().split(/\s+|(?<=-)(?=[^\s-])/).filter(Boolean)) {
    const isSameWord = lines.length > 0 && lines[lines.length - 1].endsWith('-');
    const longer = lines.length > 0 ? `${lines[lines.length - 1]}${isSameWord ? '' : ' '}${part}` : null;
    if (longer !== null && textWidth(longer, stretch) * size <= width) lines[lines.length - 1] = longer;
    else lines.push(part);
  }
  return lines;
}

interface Title {
  lines: string[];
  size: number;
}

/** The largest size at which the title fits. */
function fitTitle(text: string, width: number, largest: number, smallest: number, maxLines: number): Title | null {
  for (let size = largest; size >= smallest; size -= 1) {
    const lines = wrap(text, width, size, 118);
    if (lines.length <= maxLines && lines.every((line) => textWidth(line, 118) * size <= width)) return { lines, size };
  }
  return null;
}

/** For titles without a good place to break: breaks anywhere, and cuts what does not fit into three lines. */
function breakTitle(text: string, width: number, largest: number): Title {
  for (let size = largest; ; size -= 1) {
    const lines = [''];
    for (const letter of text) {
      if (textWidth(lines[lines.length - 1] + letter, 118) * size > width) lines.push('');
      lines[lines.length - 1] += letter;
    }
    if (lines.length <= 3) return { lines, size };
    if (size <= 19) return { lines: [...lines.slice(0, 2), `${[...lines[2]].slice(0, -2).join('').trimEnd()}…`], size };
  }
}

interface TextOptions {
  weight?: number;
  stretch?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  family?: string;
  spacing?: number;
  /** Shrinks the text when it would be wider. */
  room?: number;
}

const SYMBOL =
  '<g fill="none" stroke="currentColor" stroke-width="4.5"><circle cx="25" cy="36" r="20.5"/><circle cx="44" cy="22" r="13.5"/></g><path fill="currentColor" d="M31.63 16.60A20.5 20.5 0 0 1 45.49 35.42A13.5 13.5 0 0 1 31.63 16.60Z"/>';

const planFigure = (figure: CardContent['figure'], tilt: number): ConjunctionPlan | ApartPlan | null => (figure.isCompared ? layoutConjunction(figure.counts, tilt) : layoutApart(figure));

/**
 * A mark near the middle of each region, from which a line can go down past few others.
 * From left to right the marks have the order of the regions, so that the lines never cross.
 */
export function chooseAnchors({ regions }: ConjunctionPlan): Partial<Record<Region, Mark>> {
  const all = REGIONS.flatMap((region) => regions[region].marks.map((mark) => ({ mark, reach: regions[region].gap * 0.4 })));
  const choose = (region: Region, accepts: (mark: Mark) => boolean): Mark | undefined => {
    const { marks, gap } = regions[region];
    if (marks.length === 0) return undefined;
    const middle = { x: marks.reduce((sum, { x }) => sum + x, 0) / marks.length, y: marks.reduce((sum, { y }) => sum + y, 0) / marks.length };
    const distance = ({ x, y }: Mark): number => Math.hypot(x - middle.x, y - middle.y);
    const near = [...(marks.some(accepts) ? marks.filter(accepts) : marks)].sort((a, b) => distance(a) - distance(b)).slice(0, Math.max(1, Math.min(40, Math.ceil(marks.length / 5))));
    const cost = (mark: Mark): number => all.filter((other) => other.mark.y > mark.y && Math.abs(other.mark.x - mark.x) < other.reach).length + (2.5 * distance(mark)) / gap;
    return near.map((mark) => ({ mark, cost: cost(mark) })).reduce((best, next) => (next.cost < best.cost ? next : best)).mark;
  };
  const mutual = choose('mutual', () => true);
  const fans = choose('fans', ({ x }) => !mutual || x < mutual.x);
  const following = choose('following', ({ x }) => !mutual || x > mutual.x);
  return { fans, mutual, following };
}

/** How many steps below the highest line each turn lies, so that lines that pass each other keep apart. */
export function turnLevels(from: readonly number[], to: readonly number[]): number[] {
  const levels = from.map(() => 0);
  for (let index = from.length - 2; index >= 0; index--) if (to[index] > from[index] && to[index] >= from[index + 1]) levels[index] = levels[index + 1] + 1;
  for (let index = 1; index < from.length; index++) if (to[index] < from[index] && to[index] <= from[index - 1]) levels[index] = levels[index - 1] + 1;
  return levels;
}

/**
 * Draws the card as SVG text: an annotated figure, where a line leads from each relation to its number.
 * Styles are attributes, because the page policy blocks style sheets and `style` in markup.
 */
export function drawCard(content: CardContent, format: CardFormat, theme: ThemeMode, fontCss = ''): string {
  const { width: W, height: H } = CARD_SIZES[format];
  const c = CARD_COLORS[theme];
  const isWide = format === 'landscape';
  const m = isWide ? 52 : 64;
  const parts: string[] = [];

  const text = (x: number, y: number, size: number, value: string, { weight = 400, stretch = 100, fill = c.ink, anchor = 'start', family = 'Archivo', spacing = 0, room = Infinity }: TextOptions = {}): void => {
    const fitted = Math.min(size, room / textWidth(value, family === 'Archivo' ? stretch : 106));
    parts.push(
      `<text x="${n(x)}" y="${n(y)}" font-size="${n(fitted)}" font-family="${family === 'Archivo' ? 'Archivo, sans-serif' : '\'Geist Mono\', monospace'}" font-weight="${weight}" font-stretch="${stretch}%" text-anchor="${anchor}" letter-spacing="${n(spacing * fitted)}" fill="${fill}">${xml(value)}</text>`,
    );
  };
  const line = (d: string, color: string, width: number): void => void parts.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`);
  const glyph = (region: Region, x: number, y: number, r: number): string =>
    ({
      fans: `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.8)}" fill="none" stroke="${c.fans}" stroke-width="${n(r * 0.36)}"/>`,
      mutual: `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c.ink}"/>`,
      following: `<path d="M${n(x - r)} ${n(y + r * 0.6)}L${n(x + r)} ${n(y - r * 0.6)}" stroke="${c.following}" stroke-width="${n(r * 0.55)}"/>`,
    })[region];

  // Head: avatar, title, login.
  const avatarSize = content.avatar ? (isWide ? 72 : 112) : 0;
  const avatarX = isWide ? m : W - m - avatarSize;
  const left = isWide ? 452 : m;
  const titleRoom = isWide ? left - m - 24 : W - 2 * m - (avatarSize && avatarSize + 32);
  // Tall cards need the height for the figure, so more lines are only for long names.
  const title =
    (isWide ? fitTitle(content.title, titleRoom, 62, 40, 2) : (fitTitle(content.title, titleRoom, 96, 53, 1) ?? fitTitle(content.title, titleRoom, 80, 40, 2))) ??
    fitTitle(content.title, titleRoom, 40, 28, 3) ??
    breakTitle(content.title, titleRoom, isWide ? 30 : 40);
  const titleY = m + (isWide && avatarSize ? avatarSize + 24 : 0) + title.size * 0.74;
  if (content.avatar) {
    const [r, cx, cy] = [avatarSize / 2, avatarX + avatarSize / 2, m + avatarSize / 2];
    if ('image' in content.avatar) {
      parts.push(
        `<clipPath id="card-avatar"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><image href="${xml(content.avatar.image)}" x="${avatarX}" y="${m}" width="${avatarSize}" height="${avatarSize}" preserveAspectRatio="xMidYMid slice" clip-path="url(#card-avatar)"/>`,
      );
    } else {
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${r - 1}" fill="none" stroke="${c.strong}" stroke-width="2"/>`);
      text(cx, cy + avatarSize * 0.17, avatarSize * 0.46, content.avatar.letter, { weight: 600, anchor: 'middle' });
    }
  }
  title.lines.forEach((row, index) => text(m - 2, titleY + index * title.size * 0.98, title.size, row, { weight: 600, stretch: 118, spacing: -0.04 }));
  let headEnd = titleY + (title.lines.length - 1) * title.size * 0.98;
  if (content.login) {
    headEnd += isWide ? 36 : 46;
    text(m, headEnd, isWide ? 20 : 27, content.login, { family: 'mono', fill: c.muted, room: titleRoom });
  }
  headEnd = Math.max(headEnd + (isWide ? 46 : 40), isWide ? 0 : m + avatarSize + 24);

  // Foot, from the bottom up: brand and date, notices, metrics.
  const noticeSize = isWide ? 17 : 22;
  const noticeRows = wrap(content.notices.join(' '), W - m - left, noticeSize);
  const brandSize = isWide ? 24 : 22;
  const brandY = isWide ? H - m - 4 : H - 40;
  parts.push(`<svg x="${m}" y="${n(brandY - brandSize)}" width="${n(brandSize * 1.35)}" height="${n(brandSize * 1.35)}" viewBox="0 0 64 64" color="${c.ink}">${SYMBOL}</svg>`);
  text(m + brandSize * 1.7, brandY, brandSize, 'WhoDisGit', { weight: 600, stretch: 118, spacing: -0.02 });
  text(W - m, isWide ? H - 26 : brandY, isWide ? 16 : 20, content.date, { fill: c.muted, anchor: 'end' });

  let foot = isWide ? H - 112 - Math.max(0, noticeRows.length - 1) * 22 : H - 92;
  if (isWide) {
    const end = left - 64;
    content.metrics.forEach(({ label, value }, index) => {
      const y = headEnd + index * 42;
      line(`M${m} ${n(y)}H${end}`, c.line, 1.5);
      const valueRoom = Math.min(130, textWidth(value, 84) * 22);
      text(m, y + 29, 19, label, { fill: c.muted, room: end - m - valueRoom - 16 });
      text(end, y + 29, 22, value, { weight: 600, stretch: 84, anchor: 'end', room: 130 });
    });
    noticeRows.forEach((row, index) => text(W - m, H - 50 - (noticeRows.length - 1 - index) * 22, noticeSize, row, { anchor: 'end' }));
  } else {
    if (noticeRows.length > 0) {
      noticeRows.forEach((row, index) => text(m, foot - (noticeRows.length - 1 - index) * 30, noticeSize, row));
      foot -= noticeRows.length * 30 + 10;
    }
    if (content.metrics.length > 0) {
      const column = (W - 2 * m) / 3;
      content.metrics.forEach(({ label, value }, index) => {
        text(m + index * column, foot - 46, 23, label, { fill: c.muted, room: column - 20 });
        text(m + index * column, foot - 6, 34, value, { weight: 600, stretch: 84, room: column - 20 });
      });
      line(`M${m} ${foot - 84}H${W - m}`, c.line, 1.5);
      foot -= 96;
    }
    foot -= content.relations ? 74 : 10;
  }

  // Figure and its numbers. `foot` is the baseline of the numbers.
  const plan = planFigure(content.figure, isWide ? -14 : -18);
  const area = W - m - left;
  const numberSize = isWide ? 62 : 92;
  const top = isWide ? 40 : headEnd + 12;
  const bottom = content.relations ? foot - (isWide ? 100 : 148) : foot;
  const anchors: Partial<Record<Region, { x: number; y: number }>> = {};
  let figureEnd = top;
  if (plan) {
    const scale = Math.min((area - (isWide ? 40 : 24)) / plan.width, (bottom - top - 20) / plan.height);
    const x0 = left + (area - plan.width * scale) / 2;
    const y0 = top + 10 + (bottom - top - 20 - plan.height * scale) / 2;
    figureEnd = y0 + plan.height * scale;
    parts.push(`<g transform="translate(${n(x0)} ${n(y0)}) scale(${scale.toFixed(4)})" fill="none">${drawFigure(plan, content.figure, scale, c)}</g>`);
    if ('regions' in plan)
      for (const [region, mark] of Object.entries(chooseAnchors(plan)) as [Region, Mark | undefined][]) if (mark) anchors[region] = { x: x0 + mark.x * scale, y: y0 + mark.y * scale };
  }
  if (content.relations) {
    const { relations } = content;
    const column = area / 3;
    const columnX = (region: Region): number => left + column * (REGIONS.indexOf(region) + 0.5);
    const known = REGIONS.filter((region) => anchors[region]);
    const levels = turnLevels(known.map((region) => anchors[region]!.x), known.map(columnX));
    known.forEach((region, index) => {
      const { x, y } = anchors[region]!;
      const r = isWide ? 10 : 15;
      const turn = figureEnd + (isWide ? 20 + levels[index] * 9 : 28 + levels[index] * 13);
      const d = `M${n(x)} ${n(y + r)}V${n(turn)}H${n(columnX(region))}V${n(foot - numberSize * 0.86)}`;
      line(d, c.canvas, 6);
      line(d, c.ink, isWide ? 1.5 : 2);
      parts.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="none" stroke="${c.ink}" stroke-width="${isWide ? 2 : 2.5}"/>`);
    });
    for (const region of REGIONS) {
      const { label, value } = relations[region];
      const x = columnX(region);
      text(x, foot, content.figure.isCompared ? numberSize : numberSize * 0.5, value, { weight: 600, stretch: 84, anchor: 'middle', fill: content.figure.isCompared ? c.ink : c.muted, room: column - 16 });
      const size = Math.min(isWide ? 18 : 25, (column - 16) / (textWidth(label, 100) + 1.3));
      const start = x - ((textWidth(label, 100) + 1.3) * size) / 2;
      const y = foot + (isWide ? 31 : 43);
      parts.push(glyph(region, start + size * 0.45, y - size * 0.35, size * 0.42));
      text(start + size * 1.3, y, size, label, { fill: c.muted });
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${fontCss && `<style>${fontCss}</style>`}<rect width="${W}" height="${H}" fill="${c.canvas}"/>${parts.join('')}</svg>`;
}

function drawFigure(plan: ConjunctionPlan | ApartPlan, figure: CardContent['figure'], scale: number, c: (typeof CARD_COLORS)[ThemeMode]): string {
  const gapOf = (gap: number): number => Math.min(gap, 60); // A handful of accounts must not become giant marks.
  const isSame = Math.hypot(plan.following.x - plan.followers.x, plan.following.y - plan.followers.y) + Math.abs(plan.following.r - plan.followers.r) < 6;
  const outline = ({ x, y, r }: Disc, color: string, dashes: string, offset = 0): string =>
    r === 0
      ? ''
      : `<circle cx="${n(x)}" cy="${n(y)}" r="${r.toFixed(2)}" stroke="${color}" stroke-width="${(1.8 / scale).toFixed(2)}"${dashes && ` stroke-dasharray="${dashes}" stroke-dashoffset="${offset}"`}/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r + 10)}" stroke="${c.strong}" stroke-width="${(0.9 / scale).toFixed(2)}"/>`;
  const points = (marks: readonly Mark[]): string => marks.map(({ x, y }) => `M${n(x)} ${n(y)}h0`).join('');

  if (!('regions' in plan)) {
    const loaded = figure.isCompared ? null : figure.loaded;
    return (['followers', 'following'] as const)
      .map((list) => {
        const { marks, gap } = plan.marks[list];
        const known = loaded ? marks.slice(0, Math.ceil(loaded[list] / plan.perMark)) : marks;
        return `${outline(plan[list], list === 'followers' ? c.fans : c.following, known.length < marks.length ? '5 9' : '')}<path d="${points(known)}" stroke="${c.muted}" stroke-width="${n(gapOf(gap) * 0.34)}" stroke-linecap="round"/>`;
      })
      .join('');
  }
  const { fans, mutual, following } = plan.regions;
  const r = gapOf(fans.gap) * 0.25;
  const dash = gapOf(following.gap) * 0.3;
  const rings = fans.marks.map(({ x, y }) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`).join('');
  const dashes = following.marks.map(({ x, y, angle }) => `M${n(x - Math.cos(angle) * dash)} ${n(y - Math.sin(angle) * dash)}L${n(x + Math.cos(angle) * dash)} ${n(y + Math.sin(angle) * dash)}`).join('');
  return [
    outline(plan.followers, c.fans, isSame ? '30 30' : ''),
    outline(plan.following, c.following, isSame ? '30 30' : '', 30),
    rings && `<path d="${rings}" stroke="${c.fans}" stroke-width="${(gapOf(fans.gap) * 0.11).toFixed(2)}"/>`,
    dashes && `<path d="${dashes}" stroke="${c.following}" stroke-width="${(gapOf(following.gap) * 0.2).toFixed(2)}"/>`,
    mutual.marks.length > 0 && `<path d="${points(mutual.marks)}" stroke="${c.ink}" stroke-width="${(gapOf(mutual.gap) * 0.62).toFixed(2)}" stroke-linecap="round"/>`,
  ]
    .filter(Boolean)
    .join('');
}
