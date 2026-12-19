import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { layoutConjunction, lensArea, REGIONS, type Region } from '../../domain/conjunction';
import { CARD_COLORS, CARD_SIZES, cardText, chooseAnchors, drawCard, turnLevels, type CardContent, type CardFormat } from './card';

const relations = { fans: { label: 'Followers only', value: '136' }, mutual: { label: 'Both ways', value: '112' }, following: { label: 'Followed only', value: '74' } };
const content: CardContent = {
  title: 'Ada',
  login: '@ada',
  figure: { isCompared: true, counts: { fans: 136, mutual: 112, following: 74 } },
  relations,
  metrics: [{ label: 'Stars', value: '≥ 12' }],
  notices: ['Incomplete.'],
  date: 'Jan 1, 2026',
  avatar: null,
};
const formats = Object.keys(CARD_SIZES) as CardFormat[];
const outlines = (svg: string): { x: number; y: number; r: number }[] =>
  [...svg.split('<g transform')[1].matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)].map(([, x, y, r]) => ({ x: Number(x), y: Number(y), r: Number(r) }));

describe('drawCard', () => {
  it.each(formats)('has the size and the true areas of the %s format', (format) => {
    const svg = drawCard(content, format, 'dark');
    const { width, height } = CARD_SIZES[format];
    expect(svg).toContain(`viewBox="0 0 ${width} ${height}"`);
    const [followers, , following] = outlines(svg);
    const area = Math.PI * followers.r ** 2;
    const within = (actual: number, expected: number): void => expect(Math.abs(actual / expected - 1)).toBeLessThan(0.01);
    within((Math.PI * following.r ** 2) / area, 186 / 248);
    within(lensArea(followers.r, following.r, Math.hypot(followers.x - following.x, followers.y - following.y)) / area, 112 / 248);
  });

  it('escapes names, and masks anything that looks like a token', () => {
    const svg = drawCard({ ...content, title: '<img src=x onerror=alert(1)>&"\'', login: '@ghp_0123456789abcdef', avatar: { image: 'data:image/png;base64,AA"><script>' } }, 'square', 'light');
    expect(svg).not.toMatch(/<img|<script|ghp_/);
    expect(new Set([...svg.matchAll(/<([a-z]+)/gi)].map(([, tag]) => tag))).toEqual(new Set(['svg', 'rect', 'text', 'g', 'circle', 'path', 'clipPath', 'image']));
  });

  it('needs neither style sheets nor style attributes, which the page policy blocks', () => {
    expect(drawCard(content, 'portrait', 'dark')).not.toMatch(/style/);
  });

  it('keeps lists that were not compared apart, without lines to numbers', () => {
    const unknown = Object.fromEntries(REGIONS.map((region) => [region, { label: region, value: 'Unknown' }])) as NonNullable<CardContent['relations']>;
    const svg = drawCard({ ...content, relations: unknown, figure: { isCompared: false, followers: 248, following: 186, loaded: { followers: 248, following: 100 } } }, 'landscape', 'dark');
    const [followers, , following] = outlines(svg);
    expect(Math.hypot(followers.x - following.x, followers.y - following.y)).toBeGreaterThan(followers.r + following.r);
    expect(svg.match(/stroke-dasharray/g)).toHaveLength(1);
    expect(svg).not.toContain(`stroke="${CARD_COLORS.dark.canvas}" stroke-width="6"`);
    expect(svg.match(/>Unknown</g)).toHaveLength(3);
  });

  it('works without any account, and with hidden parts', () => {
    const none = { fans: 0, mutual: 0, following: 0 };
    for (const format of formats) {
      expect(drawCard({ ...content, figure: { isCompared: true, counts: none } }, format, 'dark')).not.toMatch(/NaN|Infinity|<g transform/);
      expect(drawCard({ ...content, login: null, relations: null, metrics: [], notices: [] }, format, 'dark')).not.toMatch(/NaN|Infinity|Followers only/);
    }
  });

  it.each(formats)('shows every username in full, and cuts only longer titles: %s', (format) => {
    const titleOf = (title: string): string => [...drawCard({ ...content, title }, format, 'dark').matchAll(/font-stretch="118%"[^>]*>([^<]*)</g)].map(([, text]) => text).slice(0, -1).join('');
    for (const login of ['a-very-long-username-with-39-characters', 'a'.repeat(39), 'W'.repeat(39), 'octo']) expect(titleOf(`@${login}`)).toBe(`@${login}`);
    expect(titleOf('x'.repeat(250))).toMatch(/x…$/);
  });
});

describe('lines from relations to numbers', () => {
  const cases: [string, Record<Region, number>][] = [
    ['demo', { fans: 136, mutual: 112, following: 74 }],
    ['one inside the other', { fans: 0, mutual: 20, following: 900 }],
    ['the other way round', { fans: 900, mutual: 20, following: 0 }],
    ['few mutuals', { fans: 1, mutual: 1, following: 5000 }],
    ['many followers', { fans: 9000, mutual: 40, following: 3 }],
    ['one account each', { fans: 1, mutual: 1, following: 1 }],
    ['nothing in common', { fans: 5, mutual: 0, following: 80 }],
  ];

  it.each(cases)('start in the right order: %s', (_, counts) => {
    const anchors = chooseAnchors(layoutConjunction(counts)!);
    const xs = REGIONS.flatMap((region) => anchors[region]?.x ?? []);
    expect(xs).toHaveLength(REGIONS.filter((region) => counts[region] > 0).length);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
  });

  it('turn at different heights when they pass each other', () => {
    expect(turnLevels([400, 500, 600], [200, 500, 800])).toEqual([0, 0, 0]);
    expect(turnLevels([100, 120, 300], [200, 500, 800])).toEqual([2, 1, 0]);
    expect(turnLevels([700, 850, 900], [200, 500, 800])).toEqual([0, 1, 2]);
  });
});

it('says in words what the card shows', () => {
  expect(cardText(content)).toBe('Ada (@ada)\nFollowers only: 136\nBoth ways: 112\nFollowed only: 74\nStars: ≥ 12\nIncomplete.\nJan 1, 2026\nWhoDisGit');
  expect(cardText({ ...content, login: null, relations: null, metrics: [], notices: [] })).toBe('Ada\nJan 1, 2026\nWhoDisGit');
});

it('uses the colors of the app', () => {
  const css = readFileSync('src/index.css', 'utf8');
  for (const [theme, selector] of [['light', ':root'], ['dark', ':root.dark']] as const) {
    const block = css.split(`\n${selector} {`)[1].split('}')[0];
    const color = (name: string): string => block.match(new RegExp(`--${name}: (#\\w+);`))![1];
    expect(CARD_COLORS[theme]).toEqual({ canvas: color('canvas'), ink: color('ink'), muted: color('muted'), line: color('line'), strong: color('line-strong'), fans: color('rel-in'), following: color('rel-out') });
  }
});
