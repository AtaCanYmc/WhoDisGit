// Deterministic, fictional data. Shared by the prototypes and by tools/fixture.mjs. No entry refers to a real account.
(() => {
  const HEADS = ['orbit', 'lumen', 'cairn', 'ferro', 'quill', 'basalt', 'tidal', 'ember', 'sable', 'nadir', 'umbra', 'cobalt', 'argon', 'fathom', 'lichen', 'onyx'];
  const TAILS = ['wright', 'loop', 'stack', 'field', 'byte', 'works', 'craft', 'lane', 'forge', 'script', 'node', 'mark'];
  const login = (id) => `${HEADS[(id * 7) % HEADS.length]}-${TAILS[(id * 5) % TAILS.length]}-${id}`;
  const range = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => ({ id: from + index, login: login(from + index) }));
  // name, description, stars, forks, language, created, kind
  const repos = [
    ['meridian', 'Plots great-circle routes on static maps.', 1284, 96, 'TypeScript', 2021],
    ['tidepool', 'A small event store for offline-first apps.', 642, 51, 'Rust', 2022],
    ['dotfiles', null, 38, 4, 'Shell', 2017],
    ['sextant', 'Command line helper for reading star charts and correcting clock drift.', 311, 22, 'Go', 2020],
    ['loom-forms', 'Accessible form primitives without a framework.', 207, 18, 'TypeScript', 2023],
    ['almanac', 'Calendar arithmetic with exact rational days.', 96, 9, 'Python', 2019],
    ['react-atlas-fork', 'Kept to test an upstream patch.', 0, 0, 'JavaScript', 2022, 'fork'],
    ['old-observatory', 'First website. Kept for sentimental reasons.', 12, 2, 'HTML', 2015, 'archived'],
    ['parallax', 'Depth estimation experiments.', 74, 11, 'Python', 2024],
    ['contour', 'Marching squares in 200 lines.', 158, 14, 'TypeScript', 2024],
    ['ephemeris', 'Planet positions for any date.', 421, 37, 'Rust', 2018],
    ['notes', null, 3, 0, null, 2016],
  ];
  // 248 followers (1-248), 186 following (137-322): 136 one-way in, 112 mutual, 74 one-way out.
  globalThis.DEMO = { owner: 'demo-cartographer', name: 'Demo Cartographer', login, repos, fans: range(1, 136), mutual: range(137, 248), following: range(249, 322) };
})();
