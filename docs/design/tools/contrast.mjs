// Checks the color pairs of prototypes/tokens.css against WCAG 2.2 AA. Run: node docs/design/tools/contrast.mjs
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../prototypes/tokens.css', import.meta.url), 'utf8');
const theme = (name) => Object.fromEntries([...css.split(`[data-theme="${name}"] {`)[1].split('}')[0].matchAll(/--([\w-]+): (#\w{6})/g)].map(([, key, value]) => [key, value]));
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));
  return .2126 * r + .7152 * g + .0722 * b;
};
const ratio = (a, b) => { const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y); return (high + .05) / (low + .05); };
const GROUNDS = ['canvas', 'surface', 'raised'];
const TEXT = ['text', 'muted', 'accent', 'good', 'warn', 'bad', 'info'];
const GRAPHICS = ['line-strong', 'focus', 'rel-in', 'rel-out', 'rel-both', 'measure', 'cat-1', 'cat-2', 'cat-3', 'cat-4', 'cat-5'];

let failed = 0;
for (const name of ['dark', 'light']) {
  const color = theme(name);
  const rows = [...TEXT.map((key) => [key, 4.5]), ...GRAPHICS.map((key) => [key, 3])].map(([key, need]) => [key, need, GROUNDS.map((ground) => ratio(color[key], color[ground]))]);
  rows.push(['on-accent on accent-fill', 4.5, [ratio(color['on-accent'], color['accent-fill'])]]);
  console.log(`\n${name}: canvas, surface, raised`);
  for (const [key, need, values] of rows) {
    const bad = values.some((value) => value < need);
    failed += Number(bad);
    console.log(`${bad ? 'FAIL' : 'ok  '} ${key.padEnd(25)} needs ${need}  ${values.map((value) => value.toFixed(2)).join('  ')}`);
  }
}
process.exitCode = failed > 0 ? 1 : 0;
