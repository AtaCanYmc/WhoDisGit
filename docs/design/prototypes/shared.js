// Theme switch and brand symbol for the prototypes. ?theme=light|dark picks the start theme.
const query = new URLSearchParams(location.search);
document.documentElement.dataset.theme = query.get('theme') ?? document.documentElement.dataset.theme;
const DATA = { fans: DEMO.fans, mutual: DEMO.mutual, following: DEMO.following };
addEventListener('DOMContentLoaded', () => {
  for (const brand of document.querySelectorAll('.brand')) brand.insertAdjacentHTML('afterbegin', Conjunction.symbol());
  for (const button of document.querySelectorAll('[data-toggle-theme]')) {
    const label = () => { button.textContent = document.documentElement.dataset.theme === 'dark' ? 'Light' : 'Dark'; };
    label();
    button.addEventListener('click', () => { document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; label(); });
  }
});
/** Calls `render(width, height)` now and whenever the element changes size. */
function onSize(element, render) {
  new ResizeObserver(() => { const { width, height } = element.getBoundingClientRect(); if (width && height) render(width, height); }).observe(element);
}
/** Map frame with letters across and numbers down. Returns the plot box and a function that names the cell of a point. */
function drawFrame(svg, w, h, columns, rows) {
  const { el } = Conjunction, m = 22;
  const cw = (w - 2 * m) / columns, rh = (h - 2 * m) / rows;
  const g = el('g', { class: 'frame-lines' }, svg);
  for (let i = 1; i < columns; i += 1) el('path', { d: `M${m + i * cw} ${m}V${h - m}`, stroke: 'var(--line)' }, g);
  for (let i = 1; i < rows; i += 1) el('path', { d: `M${m} ${m + i * rh}H${w - m}`, stroke: 'var(--line)' }, g);
  el('rect', { x: m, y: m, width: w - 2 * m, height: h - 2 * m, fill: 'none', stroke: 'var(--line-strong)' }, g);
  const label = (x, y, text) => { el('text', { x, y, 'font-size': 11, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: 'var(--muted)' }, g).textContent = text; };
  for (let i = 0; i < columns; i += 1) label(m + (i + .5) * cw, 10, String.fromCharCode(65 + i));
  for (let i = 0; i < rows; i += 1) label(10, m + (i + .5) * rh, i + 1);
  const cell = (value, size, count) => Math.max(0, Math.min(count - 1, Math.floor((value - m) / size)));
  return { m, ref: ({ x, y }) => `${String.fromCharCode(65 + cell(x, cw, columns))}${cell(y, rh, rows) + 1}` };
}
const RELATIONS = {
  mutual: { label: 'Both ways', text: 'You follow each other.' },
  fans: { label: 'Follow you only', text: 'They follow you. You do not follow them.' },
  following: { label: 'You follow only', text: 'You follow them and they do not follow you. This does not mean that they ever did.' },
};
const GLYPHS = {
  mutual: '<circle cx="8" cy="8" r="6" fill="var(--rel-both)"/>',
  fans: '<circle cx="8" cy="8" r="5" fill="none" stroke="var(--rel-in)" stroke-width="2.2"/>',
  unknown: '<circle cx="8" cy="8" r="3" fill="var(--muted)"/>',
  following: '<path d="M2 11.5L14 4.5" stroke="var(--rel-out)" stroke-width="3.4"/>',
};
const glyph = (region) => `<svg class="glyph" viewBox="0 0 16 16" aria-hidden="true">${GLYPHS[region]}</svg>`;
const number = (value) => value.toLocaleString(document.documentElement.lang || 'en');
