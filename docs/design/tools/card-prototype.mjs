// Draws the three proposals for the Spectral Identity Card (U9) from fictional data, as plain SVG text.
// Usage: node docs/design/tools/card-prototype.mjs <folder>
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { layoutApart, layoutConjunction, REGIONS } from '../../../src/domain/conjunction.ts';

export const FORMATS = { landscape: [1200, 630], square: [1080, 1080], portrait: [1080, 1350] };
const THEMES = {
  observatory: { canvas: '#151210', ink: '#EDE3D5', muted: '#A99D92', line: '#3B322B', strong: '#857668', fans: '#79B8AD', following: '#E89B73' },
  atlas: { canvas: '#F0E9D9', ink: '#222D36', muted: '#575C57', line: '#CDC3B0', strong: '#7C715B', fans: '#2E606A', following: '#BD4C32' },
};
export const DEMO = {
  name: 'Demo Cartographer',
  login: 'demo-cartographer',
  counts: { fans: 136, mutual: 112, following: 74 },
  followers: 248,
  followed: 186,
  metrics: [['Repositories', '12'], ['Stars', '3,246'], ['On GitHub since', '2015']],
  date: 'Dec 19, 2026',
};
/** The following list is incomplete, so no relation is known. */
export const PARTIAL = { ...DEMO, counts: null, loaded: { followers: 248, following: 100 } };

const LABELS = { fans: 'Followers only', mutual: 'Both ways', following: 'Followed only' };
const escape = (text) => text.replace(/[&<>"]/g, (letter) => `&#${letter.charCodeAt(0)};`);
const SYMBOL = '<g fill="none" stroke="currentColor" stroke-width="4.5"><circle cx="25" cy="36" r="20.5"/><circle cx="44" cy="22" r="13.5"/></g><path fill="currentColor" d="M31.63 16.60A20.5 20.5 0 0 1 45.49 35.42A13.5 13.5 0 0 1 31.63 16.60Z"/>';

export function drawCard(composition, format, themeName, data, fontCss = '') {
  const [W, H] = FORMATS[format];
  const c = THEMES[themeName];
  const isWide = format === 'landscape';
  const text = (x, y, size, value, { weight = 400, stretch = 100, fill = c.ink, anchor = 'start', family = 'Archivo', halo = false, spacing = 0 } = {}) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-family="${family}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}" letter-spacing="${spacing * size}" style="font-stretch:${stretch}%;font-variant-numeric:tabular-nums"${halo ? ` stroke="${c.canvas}" stroke-width="${size * 0.16}" paint-order="stroke"` : ''}>${escape(value)}</text>`;
  const headline = (x, y, size, value, extra) => text(x, y, size, value, { weight: 600, stretch: 118, spacing: -0.04, ...extra });
  const line = (d, color = c.strong, width = 1.5) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
  /** Words in as many lines as given, with the largest letters that fit. */
  const fitName = (width, largest, lines) => {
    const words = data.name.split(' ');
    const rows = lines === 1 || words.length === 1 ? [data.name] : [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')];
    return { rows, size: Math.min(largest, width / (0.62 * Math.max(...rows.map((row) => row.length)))) };
  };
  const glyph = (region, x, y, r = 9) =>
    region === 'fans' ? `<circle cx="${x}" cy="${y}" r="${r * 0.8}" fill="none" stroke="${c.fans}" stroke-width="${r * 0.36}"/>`
      : region === 'mutual' ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.ink}"/>`
        : `<path d="M${x - r} ${y + r * 0.6}L${x + r} ${y - r * 0.6}" stroke="${c.following}" stroke-width="${r * 0.55}"/>`;

  const plan = data.counts ? layoutConjunction(data.counts, isWide ? -14 : -18) : layoutApart({ followers: data.followers, following: data.followed });
  const figure = (x, y, width) => {
    const scale = width / plan.width;
    const ring = (disc, color, dashes) => `<circle cx="${disc.x}" cy="${disc.y}" r="${disc.r}" stroke="${color}" stroke-width="${1.8 / scale}"${dashes ? ` stroke-dasharray="${4 / scale} ${7 / scale}"` : ''}/><circle cx="${disc.x}" cy="${disc.y}" r="${disc.r + 10}" stroke="${c.strong}" stroke-width="${0.9 / scale}"/>`;
    const n = (value) => value.toFixed(1);
    let marks;
    if (data.counts) {
      const { fans, mutual, following } = plan.regions;
      const r = fans.gap * 0.25;
      marks = `<path d="${fans.marks.map((m) => `M${n(m.x - r)} ${n(m.y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`).join('')}" stroke="${c.fans}" stroke-width="${n(fans.gap * 0.11)}"/>
<path d="${following.marks.map((m) => { const [dx, dy] = [Math.cos(m.angle) * following.gap * 0.3, Math.sin(m.angle) * following.gap * 0.3]; return `M${n(m.x - dx)} ${n(m.y - dy)}L${n(m.x + dx)} ${n(m.y + dy)}`; }).join('')}" stroke="${c.following}" stroke-width="${n(following.gap * 0.2)}"/>
<path d="${mutual.marks.map((m) => `M${n(m.x)} ${n(m.y)}h0`).join('')}" stroke="${c.ink}" stroke-width="${n(mutual.gap * 0.62)}" stroke-linecap="round"/>`;
    } else {
      marks = ['followers', 'following'].map((list) => `<path d="${plan.marks[list].marks.slice(0, data.loaded[list]).map((m) => `M${n(m.x)} ${n(m.y)}h0`).join('')}" stroke="${c.muted}" stroke-width="${n(plan.marks[list].gap * 0.34)}" stroke-linecap="round"/>`).join('');
    }
    const isDashed = (list, total) => !data.counts && data.loaded[list] < total;
    return `<g transform="translate(${x} ${y}) scale(${scale})" fill="none">${ring(plan.followers, c.fans, isDashed('followers', data.followers))}${ring(plan.following, c.following, isDashed('following', data.followed))}${marks}</g>`;
  };
  const brand = (x, y, size = 24) => `<svg x="${x}" y="${y - size}" width="${size * 1.35}" height="${size * 1.35}" viewBox="0 0 64 64" color="${c.ink}">${SYMBOL}</svg>${text(x + size * 1.7, y, size, 'WhoDisGit', { weight: 600, stretch: 118, spacing: -0.02 })}`;
  const value = (region) => (data.counts ? String(data.counts[region]) : 'Unknown');
  const note = 'The list of followed accounts is incomplete: 100 of 186.';
  const ratio = plan.height / plan.width;
  let body;

  if (composition === 'plate') {
    // A map sheet: the figure in a frame, everything else in the margin.
    const m = 36;
    const column = isWide ? W - 440 : 0;
    const foot = isWide ? H : H - (format === 'square' ? 372 : 420);
    const room = isWide ? [column - m, H - 2 * m] : [W - 2 * m, foot - m];
    const width = Math.min(room[0] - 90, (room[1] - 90) / ratio);
    body = line(`M${m} ${m}H${W - m}V${H - m}H${m}Z`) + (isWide ? line(`M${column} ${m}V${H - m}`) : line(`M${m} ${foot}H${W - m}`));
    body += figure((isWide ? m : m) + (room[0] - width) / 2, m + (room[1] - width * ratio) / 2, width);
    const x = isWide ? column + 32 : m + 36;
    const inner = isWide ? W - m - 32 - x : W - 2 * x;
    const name = fitName(inner, isWide ? 50 : 72, isWide ? 2 : 1);
    let y = isWide ? m + 66 : foot + 78;
    name.rows.forEach((row, index) => { body += headline(x, y + index * name.size, name.size, row); });
    y += (name.rows.length - 1) * name.size + 34;
    body += text(x, y, 21, `@${data.login}`, { family: 'Geist Mono', fill: c.muted });
    y += isWide ? 48 : 50;
    const rows = [...REGIONS.map((region) => [LABELS[region], value(region), region]), ...data.metrics.map(([label, number]) => [label, number, null])];
    if (isWide) rows.forEach(([label, number, region], index) => {
      const top = y + index * 42;
      body += line(`M${x} ${top - 30}H${x + inner}`, c.line) + (region ? glyph(region, x + 9, top - 8) : '') + text(x + 32, top, 21, label) + text(x + inner, top, 24, number, { weight: 600, stretch: 84, anchor: 'end' });
    });
    else rows.forEach(([label, number, region], index) => {
      const half = (inner - 48) / 2;
      const left = x + (index > 2 ? half + 48 : 0);
      const top = y + (index % 3) * 48;
      body += line(`M${left} ${top - 33}H${left + half}`, c.line) + (region ? glyph(region, left + 10, top - 8) : '') + text(left + (region ? 34 : 0), top, 24, label) + text(left + half, top, 28, number, { weight: 600, stretch: 84, anchor: 'end' });
    });
    body += brand(x, H - m - 26, 20) + text(x + inner, H - m - 26, 17, data.date, { fill: c.muted, anchor: 'end' });
  }

  if (composition === 'eclipse') {
    // The figure is larger than the card, as on the start page. The name crosses it.
    const m = isWide ? 52 : 64;
    const width = isWide ? 860 : 1240;
    const name = fitName(W - 2 * m, isWide ? 124 : 150, 2);
    body = figure(isWide ? 420 : 60, isWide ? -230 : -190, width) + brand(m, m + 26, isWide ? 24 : 30);
    const base = H - m - (isWide ? 92 : 190);
    name.rows.forEach((row, index) => { body += headline(m - 4, base - (name.rows.length - 1 - index) * name.size * 0.92, name.size, row, { halo: true }); });
    const step = (W - 2 * m) / (isWide ? 6 : 3);
    const items = [...REGIONS.map((region) => [LABELS[region], value(region), region]), ...data.metrics.map(([label, number]) => [label, number, null])];
    items.forEach(([label, number, region], index) => {
      const x = m + (isWide ? index : index % 3) * step;
      const y = base + (isWide ? 56 : 64) + (isWide ? 0 : Math.floor(index / 3) * 92);
      const size = isWide ? 17 : 22;
      body += (region ? glyph(region, x + 8, y - size * 0.35, size * 0.42) : '') + text(x + (region ? size * 1.3 : 0), y, size, label, { fill: c.muted }) + text(x, y + size * 1.8, size * 1.75, number, { weight: 600, stretch: 84 });
    });
  }

  if (composition === 'bearing') {
    // An annotated figure: a plumb line leads from each relation to its number, so no legend is needed.
    const m = isWide ? 52 : 64;
    const left = isWide ? 452 : m;
    const area = W - m - left;
    const numbers = isWide ? H - 112 : H - 262;
    const top = isWide ? 40 : format === 'square' ? 218 : 272;
    const width = Math.min(area - (isWide ? 40 : 0), (numbers - top - (isWide ? 100 : 148)) / ratio);
    const x0 = left + (area - width) / 2;
    const scale = width / plan.width;
    body = figure(x0, top, width);
    const bottom = top + plan.height * scale;
    const rail = bottom + (isWide ? 22 : 30);
    const size = isWide ? 62 : 92;
    const column = area / 3;
    REGIONS.forEach((region, index) => {
      const x = left + column * (index + 0.5);
      const isKnown = data.counts !== null;
      if (isKnown && data.counts[region] > 0) {
        const { marks } = plan.regions[region];
        const middle = marks.reduce((sum, mark) => ({ x: sum.x + mark.x / marks.length, y: sum.y + mark.y / marks.length }), { x: 0, y: 0 });
        const mark = marks.reduce((best, next) => (Math.hypot(next.x - middle.x, next.y - middle.y) < Math.hypot(best.x - middle.x, best.y - middle.y) ? next : best));
        const [cx, cy] = [x0 + mark.x * scale, top + mark.y * scale];
        const r = isWide ? 10 : 15;
        const d = `M${cx} ${cy + r}V${rail}H${x}V${numbers - size * 0.86}`;
        body += line(d, c.canvas, 6) + line(d, c.ink, isWide ? 1.5 : 2) + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c.ink}" stroke-width="${isWide ? 2 : 2.5}"/>`;
      }
      const label = isWide ? 18 : 25;
      body += text(x, numbers, isKnown ? size : size * 0.5, value(region), { weight: 600, stretch: 84, anchor: 'middle', fill: isKnown ? c.ink : c.muted });
      const start = x - (LABELS[region].length * label * 0.5 + label * 1.3) / 2;
      body += glyph(region, start + label * 0.45, numbers + label * 1.35, label * 0.42) + text(start + label * 1.3, numbers + label * 1.7, label, LABELS[region], { fill: c.muted });
    });
    const name = fitName(isWide ? left - m - 8 : W - 2 * m, isWide ? 62 : 96, isWide ? 2 : 1);
    const y = m + name.size * 0.74;
    name.rows.forEach((row, index) => { body += headline(m - 2, y + index * name.size * 0.98, name.size, row); });
    const under = y + (name.rows.length - 1) * name.size * 0.98 + (isWide ? 36 : 46);
    body += text(m, under, isWide ? 20 : 27, `@${data.login}`, { family: 'Geist Mono', fill: c.muted });
    data.metrics.forEach(([label, number], index) => {
      if (isWide) body += line(`M${m} ${under + 46 + index * 44}H${left - 64}`, c.line) + text(m, under + 76 + index * 44, 19, label, { fill: c.muted }) + text(left - 64, under + 76 + index * 44, 22, number, { weight: 600, stretch: 84, anchor: 'end' });
      else body += text(m + index * ((W - 2 * m) / 3), H - 150 + 10, 23, label, { fill: c.muted }) + text(m + index * ((W - 2 * m) / 3), H - 150 + 50, 34, number, { weight: 600, stretch: 84 });
    });
    if (!isWide) body += line(`M${m} ${H - 176}H${W - m}`, c.line);
    if (isWide) body += brand(m, H - m - 4, 24) + text(W - m, H - 26, 15, data.date, { fill: c.muted, anchor: 'end' });
    else body += brand(m, H - 40, 22) + text(W - m, H - 40, 20, data.date, { fill: c.muted, anchor: 'end' });
  }

  if (!data.counts) {
    // Drawn for landscape only. The other formats follow once a composition is chosen.
    const [x, y] = { plate: [(W - 404) / 2, H - 62], eclipse: [W / 2, H - 20], bearing: [(W + 400) / 2, H - 190] }[composition];
    body += text(x, y, 18, note, { anchor: 'middle', halo: true });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>${fontCss}</style><rect width="${W}" height="${H}" fill="${c.canvas}"/>${body}</svg>`;
}

const font = (file) => `data:font/woff2;base64,${readFileSync(new URL(`../../../src/assets/fonts/${file}.woff2`, import.meta.url)).toString('base64')}`;
export const fontCss = () => `@font-face{font-family:Archivo;src:url(${font('archivo')});font-weight:400 700;font-stretch:75% 125%}@font-face{font-family:"Geist Mono";src:url(${font('geist-mono')});font-weight:100 900}`;

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const folder = process.argv[2];
  mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1760, height: 900 } });
  for (const composition of ['plate', 'eclipse', 'bearing']) {
    const cards = [['landscape', 'observatory', DEMO, 760], ['landscape', 'atlas', DEMO, 760], ['square', 'atlas', DEMO, 500], ['portrait', 'observatory', DEMO, 420], ['landscape', 'atlas', PARTIAL, 570]];
    const [first, second, ...rest] = cards.map(([format, theme, data, width]) => drawCard(composition, format, theme, data).replace('<svg ', `<svg style="width:${width}px;height:auto" `));
    await page.setContent(`<style>${fontCss()}body{margin:0;padding:24px;width:1544px;background:#77716a}div{display:flex;gap:24px;align-items:start;margin-bottom:24px}</style><div>${first}${second}</div><div>${rest.join('')}</div>`);
    await page.evaluate(() => document.fonts.ready);
    await page.locator('body').screenshot({ path: `${folder}/card-${composition}.png` });
  }
  writeFileSync(`${folder}/card.svg`, drawCard('bearing', 'landscape', 'observatory', DEMO, fontCss()));
  await browser.close();
}
