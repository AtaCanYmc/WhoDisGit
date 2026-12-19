import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/index.css', 'utf8');

function themeColors(selector: string): Record<string, string> {
  const block = css.split(`\n${selector} {`)[1].split('}')[0];
  return Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9A-F]{6});/g)].map(([, name, value]) => [name, value]));
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first: string, second: string): number {
  const [dark, light] = [luminance(first), luminance(second)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

const GROUNDS = ['canvas', 'surface', 'raised'];
const TEXT_PAIRS = [
  ...['ink', 'muted', 'accent', 'good', 'warn', 'bad'].flatMap((text) => GROUNDS.map((ground) => [text, ground])),
  ['on-accent', 'accent-fill'],
  ['canvas', 'bad'],
];

describe.each([':root', ':root.dark'])('colors of %s meet WCAG 2.2 AA', (selector) => {
  const colors = themeColors(selector);
  it.each(TEXT_PAIRS)('%s on %s as text', (text, ground) => {
    expect(contrast(colors[text], colors[ground])).toBeGreaterThanOrEqual(4.5);
  });
  it.each(['line-strong', 'rel-in', 'rel-out', 'measure'].flatMap((mark) => GROUNDS.map((ground) => [mark, ground])))('%s on %s as border or mark', (mark, ground) => {
    expect(contrast(colors[mark], colors[ground])).toBeGreaterThanOrEqual(3);
  });
});

it('uses color roles instead of raw palette classes or hex values', () => {
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.tsx') && !file.includes('.test.'));
  expect(files.length).toBeGreaterThan(10);
  const raw = /-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b|-(?:white|black)\b|-\[#/;
  expect(files.filter((file) => raw.test(readFileSync(`src/${file}`, 'utf8')))).toEqual([]);
});

it('takes durations from the motion tokens, which reduced motion sets to zero', () => {
  const tokens = [...css.matchAll(/--(\w+): [1-9]\d*ms;/g)].map(([, name]) => name);
  expect(tokens).toEqual(['feedback', 'standard', 'view', 'signature']);
  const reduced = css.split('(prefers-reduced-motion: reduce)')[1].split('\n}')[0];
  expect([...reduced.matchAll(/--(\w+): 0ms;/g)].map(([, name]) => name)).toEqual(tokens);
  expect(css.match(/[1-9]\d*m?s\b/g)).toHaveLength(tokens.length);
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.tsx') && !file.includes('.test.'));
  expect(files.filter((file) => /\b(?:duration|delay|animate)-/.test(readFileSync(`src/${file}`, 'utf8')))).toEqual([]);
});
