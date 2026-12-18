/*
 * Draws the conjunction figure: one disc for followers, one for accounts followed, overlapping by the mutual follows.
 * Disc and overlap areas are proportional to the counts. One mark is `perMark` accounts.
 * Position inside a region has no meaning. It only gives each account a stable address.
 */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const el = (name, attrs = {}, parent) => {
    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent?.append(node);
    return node;
  };
  const inside = (x, y, c, r) => (x - c.x) ** 2 + (y - c.y) ** 2 <= r * r;

  function lensArea(a, b, d) {
    if (d >= a + b) return 0;
    if (d <= Math.abs(a - b)) return Math.PI * Math.min(a, b) ** 2;
    const p = Math.acos((d * d + a * a - b * b) / (2 * d * a));
    const q = Math.acos((d * d + b * b - a * a) / (2 * d * b));
    return a * a * (p - Math.sin(2 * p) / 2) + b * b * (q - Math.sin(2 * q) / 2);
  }
  function bisect(low, high, test, steps = 40) {
    for (let i = 0; i < steps; i += 1) { const mid = (low + high) / 2; if (test(mid)) low = mid; else high = mid; }
    return (low + high) / 2;
  }

  /** Concentric rows around `center`, spaced so that exactly `count` marks fit the region. */
  function fill(count, center, radius, area, accepts) {
    if (count === 0) return { points: [], gap: 0 };
    const rows = (gap) => {
      const points = [];
      for (let row = 0, rho = radius - gap * .62; rho > gap * .2; row += 1, rho -= gap) {
        const steps = Math.max(1, Math.round((TAU * rho) / gap));
        for (let i = 0; i < steps; i += 1) {
          const angle = (i / steps) * TAU + row * 2.399;
          const x = center.x + Math.cos(angle) * rho, y = center.y + Math.sin(angle) * rho;
          if (accepts(x, y, gap * .5)) points.push({ x, y, angle });
        }
      }
      return points;
    };
    const ideal = Math.sqrt(area / count);
    let gap = bisect(ideal * .3, ideal * 1.3, (value) => rows(value).length >= count);
    let points = rows(gap);
    while (points.length < count) { gap *= .985; points = rows(gap); }
    const surplus = points.length - count;
    if (surplus > 0) points = points.filter((_, i) => Math.floor(((i + 1) * surplus) / points.length) === Math.floor((i * surplus) / points.length));
    return { points: points.slice(0, count), gap };
  }

  function layout({ fans, mutual, following }, box, tilt = -22, perMark = 1) {
    const n = [fans, mutual, following].map((list) => Math.ceil(list.length / perMark));
    const totalIn = n[0] + n[1], totalOut = n[1] + n[2];
    let a = Math.sqrt(totalIn / Math.PI), b = Math.sqrt(totalOut / Math.PI);
    let d = n[1] === 0 ? (a + b) * 1.06 : bisect(Math.abs(a - b), a + b, (value) => lensArea(a, b, value) > n[1]);
    const t = (tilt * Math.PI) / 180, ux = Math.cos(t), uy = Math.sin(t);
    const bounds = { x0: Math.min(-a, d * ux - b), x1: Math.max(a, d * ux + b), y0: Math.min(-a, d * uy - b), y1: Math.max(a, d * uy + b) };
    const k = Math.min(box.w / (bounds.x1 - bounds.x0 || 1), box.h / (bounds.y1 - bounds.y0 || 1));
    a *= k; b *= k; d *= k;
    const A = { x: box.x + box.w / 2 - (k * (bounds.x0 + bounds.x1)) / 2, y: box.y + box.h / 2 - (k * (bounds.y0 + bounds.y1)) / 2 };
    const B = { x: A.x + d * ux, y: A.y + d * uy };
    const unit = k * k;
    const regions = {
      fans: fill(n[0], A, a, n[0] * unit, (x, y, m) => inside(x, y, A, a - m) && !inside(x, y, B, b + m)),
      mutual: fill(n[1], B, b, n[1] * unit, (x, y, m) => inside(x, y, A, a - m) && inside(x, y, B, b - m)),
      following: fill(n[2], B, b, n[2] * unit, (x, y, m) => inside(x, y, B, b - m) && !inside(x, y, A, a + m)),
    };
    const lists = { fans, mutual, following };
    const marks = Object.entries(regions).flatMap(([region, { points }]) => points.map((point, i) => ({ ...point, region, account: lists[region][i * perMark] })));
    return { A, B, a, b, d, tilt, marks, regions, totals: { in: fans.length + mutual.length, out: mutual.length + following.length } };
  }

  // Shape repeats what color says: hollow follows you, solid is both ways, dash is followed by you.
  const SHAPES = {
    fans: (m, g) => { const r = g * .25; return `M${(m.x - r).toFixed(1)} ${m.y.toFixed(1)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0`; },
    mutual: (m) => `M${m.x.toFixed(1)} ${m.y.toFixed(1)}h0`,
    following: (m, g) => { const x = Math.cos(m.angle) * g * .3, y = Math.sin(m.angle) * g * .3; return `M${(m.x - x).toFixed(1)} ${(m.y - y).toFixed(1)}L${(m.x + x).toFixed(1)} ${(m.y + y).toFixed(1)}`; },
  };
  // Keeps a handful of accounts from turning into giant marks.
  const scale = (gap) => Math.min(gap, 34);
  const STYLE = {
    fans: (g) => ({ stroke: 'var(--rel-in)', 'stroke-width': Math.max(1, g * .11) }),
    mutual: (g) => ({ stroke: 'var(--rel-both)', 'stroke-width': g * .62, 'stroke-linecap': 'round' }),
    following: (g) => ({ stroke: 'var(--rel-out)', 'stroke-width': Math.max(1.5, g * .2) }),
  };

  function draw(svg, plan, { bands = true, axis = true, bandText } = {}) {
    svg.querySelector('.figure')?.remove();
    const id = svg.id || 'figure';
    const g = el('g', { class: 'figure' }, svg);
    const { A, B, a, b, regions, marks, totals, tilt } = plan;
    const limb = Math.max(5, a * .022);
    for (const [c, r, color] of [[A, a, 'var(--rel-in)'], [B, b, 'var(--rel-out)']]) {
      if (r < 1) continue;
      el('circle', { cx: c.x, cy: c.y, r, fill: 'none', stroke: color, 'stroke-width': 1.5 }, g);
      el('circle', { cx: c.x, cy: c.y, r: r + limb, fill: 'none', stroke: 'var(--line-strong)', 'stroke-width': .75 }, g);
    }
    if (axis) {
      const t = (tilt * Math.PI) / 180, x = Math.cos(t), y = Math.sin(t), over = limb * 4;
      el('line', { x1: A.x - x * (a + over), y1: A.y - y * (a + over), x2: B.x + x * (b + over), y2: B.y + y * (b + over), stroke: 'var(--line-strong)', 'stroke-width': .75 }, g);
      for (const c of [A, B]) el('path', { d: `M${c.x - 7} ${c.y}h14M${c.x} ${c.y - 7}v14`, stroke: 'var(--text)', 'stroke-width': 1 }, g);
    }
    for (const region of ['fans', 'mutual', 'following']) {
      const gap = scale(regions[region].gap);
      const own = marks.filter((mark) => mark.region === region);
      el('path', { class: `region region-${region}`, d: own.map((mark) => SHAPES[region](mark, gap)).join(''), fill: 'none', ...STYLE[region](gap) }, g);
    }
    if (bands) {
      const size = Math.max(13, Math.min(20, a * .075));
      const band = (key, c, r, middle, text) => {
        if (r < 36) return; // Too tight for curved text. The index next to the figure carries the number.
        const R = r + limb + size * .55, span = 1.5;
        const at = (angle) => `${(c.x + Math.cos(angle) * R).toFixed(1)} ${(c.y + Math.sin(angle) * R).toFixed(1)}`;
        el('path', { id: `${id}-${key}`, d: `M${at(middle - span)}A${R} ${R} 0 0 1 ${at(middle + span)}`, fill: 'none' }, g);
        const label = el('text', { fill: 'var(--text)', 'font-size': size, 'font-weight': 600, 'letter-spacing': '.02em', style: 'font-stretch:112%' }, g);
        el('textPath', { href: `#${id}-${key}`, startOffset: '50%', 'text-anchor': 'middle' }, label).textContent = text;
      };
      const t = (tilt * Math.PI) / 180;
      band('in', A, a, Math.PI + t + .75, bandText?.in ?? `${totals.in} followers`);
      band('out', B, b, t - .55, bandText?.out ?? `${totals.out} following`);
    }
    return g;
  }

  /** Before the comparison: both discs side by side inside the same box, at one common scale. */
  function separated(plan, box) {
    const t = (plan.tilt * Math.PI) / 180, ux = Math.cos(t), uy = Math.sin(t);
    const d = (plan.a + plan.b) * 1.1, half = (plan.a + d + plan.b) / 2;
    const tall = Math.max(Math.abs(d * uy) + plan.a + plan.b, 2 * plan.a, 2 * plan.b);
    const k = Math.min(1, box.w / Math.max(d * Math.abs(ux) + plan.a + plan.b, 1), box.h / tall);
    const at = (along) => ({ x: box.x + box.w / 2 + along * ux * k, y: box.y + box.h / 2 + along * uy * k });
    return { A: at(plan.a - half), B: at(half - plan.b), a: plan.a * k, b: plan.b * k, k };
  }

  /** Gives each target mark its closest free start mark, so that marks move as little as possible. */
  function pair(targets, starts) {
    const free = [...starts];
    return new Map(targets.map((target) => {
      let best = 0, distance = Infinity;
      free.forEach((point, i) => { const value = (point.x - target.x) ** 2 + (point.y - target.y) ** 2; if (value < distance) { best = i; distance = value; } });
      return [target, free.splice(best, 1)[0]];
    }));
  }

  /** The signature transition. Two unmatched lists slide together, and marks for the same account meet. */
  function merge(svg, plan, box, options = {}, done) {
    cancelAnimationFrame(svg._frame);
    const finish = () => { draw(svg, plan, options); done?.(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || plan.marks.length > 1500) { finish(); return; }
    const from = separated(plan, box), of = (region) => plan.marks.filter((mark) => mark.region === region);
    const [fans, mutual, following] = ['fans', 'mutual', 'following'].map(of);
    const disc = (count, c, r) => fill(count, c, r, Math.PI * r * r, (x, y, m) => inside(x, y, c, r - m)).points;
    // Start marks are laid out at the final position, then moved with their disc. The side facing the other disc is mutual.
    const split = (points, other, count) => { const sorted = [...points].sort((p, q) => Math.hypot(p.x - other.x, p.y - other.y) - Math.hypot(q.x - other.x, q.y - other.y)); return [sorted.slice(0, count), sorted.slice(count)]; };
    const [leftBoth, leftOnly] = split(disc(fans.length + mutual.length, plan.A, plan.a), plan.B, mutual.length);
    const [rightBoth, rightOnly] = split(disc(following.length + mutual.length, plan.B, plan.b), plan.A, mutual.length);
    const tracks = [
      ...[...pair(fans, leftOnly)].map(([to, start]) => ({ to, start, side: 'A', region: 'fans' })),
      ...[...pair(following, rightOnly)].map(([to, start]) => ({ to, start, side: 'B', region: 'following' })),
      ...[...pair(mutual, leftBoth)].map(([to, start]) => ({ to, start, side: 'A', region: 'fans', both: true })),
      ...[...pair(mutual, rightBoth)].map(([to, start]) => ({ to, start, side: 'B', region: 'following', both: true })),
    ];
    const ms = options.duration ?? 900;
    let begin = null;
    const frame = (now) => {
      begin ??= now;
      const p = Math.min(1, (now - begin) / ms);
      if (p >= 1) { finish(); return; }
      const slide = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2, settle = Math.max(0, (p - .35) / .65) ** 2 * (3 - 2 * Math.max(0, (p - .35) / .65));
      const mix = (u, v, e) => u + (v - u) * e, k = mix(from.k, 1, slide);
      const center = { A: { x: mix(from.A.x, plan.A.x, slide), y: mix(from.A.y, plan.A.y, slide) }, B: { x: mix(from.B.x, plan.B.x, slide), y: mix(from.B.y, plan.B.y, slide) } };
      const marks = tracks.map(({ to, start, side, region, both }) => ({
        region: both && p > .72 ? 'mutual' : region, angle: start.angle ?? to.angle,
        x: center[side].x + (mix(start.x, to.x, settle) - plan[side].x) * k, y: center[side].y + (mix(start.y, to.y, settle) - plan[side].y) * k,
      }));
      const regions = Object.fromEntries(Object.entries(plan.regions).map(([name, { gap }]) => [name, { gap: gap * k }]));
      draw(svg, { ...plan, A: center.A, B: center.B, a: plan.a * k, b: plan.b * k, regions, marks }, options);
      svg._frame = requestAnimationFrame(frame);
    };
    svg._frame = requestAnimationFrame(frame);
  }

  /** One list is missing. Its disc keeps its size, stays empty, and nothing is said about the overlap. */
  function drawIncomplete(svg, plan, box, options) {
    const from = separated({ ...plan, tilt: 0 }, box), n = plan.totals.in;
    const { points, gap } = fill(n, from.A, from.a, Math.PI * from.a ** 2, (x, y, m) => inside(x, y, from.A, from.a - m));
    const none = { gap: 1 };
    const g = draw(svg, { ...plan, ...from, tilt: 0, marks: points.map((point) => ({ ...point, region: 'fans' })), regions: { fans: { gap }, mutual: none, following: none } }, { ...options, axis: false });
    const marks = g.querySelector('.region-fans');
    marks.setAttribute('d', points.map(({ x, y }) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`).join(''));
    for (const [key, value] of Object.entries({ stroke: 'var(--muted)', 'stroke-width': gap * .3, 'stroke-linecap': 'round' })) marks.setAttribute(key, value);
    g.querySelectorAll('circle')[2].setAttribute('stroke-dasharray', '3 7');
    return from;
  }

  const nearest = (plan, x, y, reach = 24) => {
    let best = null, distance = reach * reach;
    for (const mark of plan.marks) { const d = (mark.x - x) ** 2 + (mark.y - y) ** 2; if (d < distance) { best = mark; distance = d; } }
    return best;
  };

  /** Two crossing orbits with the shared part filled. Same construction as the figure, fixed proportions. */
  const symbol = (color = 'currentColor') => `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="4.5"><circle cx="25" cy="36" r="20.5"/><circle cx="44" cy="22" r="13.5"/></g><path fill="${color}" d="${lensPath({ x: 25, y: 36 }, 20.5, { x: 44, y: 22 }, 13.5)}"/></svg>`;
  function lensPath(A, a, B, b) {
    const d = Math.hypot(B.x - A.x, B.y - A.y), base = Math.atan2(B.y - A.y, B.x - A.x), half = Math.acos((d * d + a * a - b * b) / (2 * d * a));
    const p = [base - half, base + half].map((angle) => `${(A.x + Math.cos(angle) * a).toFixed(2)} ${(A.y + Math.sin(angle) * a).toFixed(2)}`);
    return `M${p[0]}A${a} ${a} 0 0 1 ${p[1]}A${b} ${b} 0 0 1 ${p[0]}Z`;
  }

  globalThis.Conjunction = { layout, draw, drawIncomplete, merge, nearest, symbol, lensPath, lensArea, el };
})();
