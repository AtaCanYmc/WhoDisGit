// Images for the README, the wiki and the launch, and a recording of the demo. Needs ffmpeg and cwebp. Build first, then:
//   npx vite preview --port 4180 --strictPort
//   node docs/design/tools/capture-launch.mjs [images | recording]
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { OWNER, serveFakeGithub } from './fixture.mjs';

const BASE = 'http://localhost:4180/';
const only = process.argv[2];
const MEDIA = 'docs/launch/media';
const temporary = await mkdtemp(join(tmpdir(), 'whodisgit-launch-'));
await mkdir(MEDIA, { recursive: true });
const browser = await chromium.launch();

async function open({ width, height, scale = 1, theme = 'dark', lang = 'en', mode, path = '', still = true }) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: still ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  await serveFakeGithub(page, mode);
  await page.addInitScript(([l, t]) => { localStorage.setItem('whodisgit_lang', l); localStorage.setItem('whodisgit_theme', t); }, [lang, theme]);
  await page.goto(BASE + path);
  await page.locator(path ? 'nav' : 'h1').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  return page;
}

const themes = ['dark', 'light'];
const SHOTS = [
  // README
  ...themes.flatMap((theme) => [
    { file: `assets/landing-${theme}`, width: 1280, height: 720, scale: 1.5, theme },
    { file: `assets/network-${theme}`, width: 1280, height: 1000, scale: 1.5, theme, path: '#demo/network' },
    { file: `assets/repositories-${theme}`, width: 1280, height: 720, scale: 1.5, theme, path: '#demo/repositories' },
  ]),
  // Wiki
  ...themes.flatMap((theme) => [
    { file: `docs/wiki/assets/home-${theme}`, width: 1440, height: 1000, theme },
    { file: `docs/wiki/assets/demo-network-${theme}`, width: 1440, height: 1000, theme, path: '#demo/network' },
  ]),
  ...['changes', 'profile', 'repositories'].map((view) => ({ file: `docs/wiki/assets/${view}-dark`, width: 1440, height: 1000, path: `#demo/${view}` })),
  { file: 'docs/wiki/assets/demo-selected-dark', width: 1440, height: 1000, path: '#demo/network', select: true },
  { file: 'docs/wiki/assets/demo-mobile-dark', width: 390, height: 844, path: '#demo/network' },
  { file: 'docs/wiki/assets/partial-light', width: 1440, height: 1000, theme: 'light', mode: 'partial', path: `#/${OWNER}/network` },
  { file: 'docs/wiki/assets/settings-dark', width: 1440, height: 900, settings: true },
  // Launch, 1600 by 1200 pixels
  ...[
    { name: 'start-dark' },
    { name: 'start-light', theme: 'light' },
    { name: 'network-dark', path: '#demo/network', select: true },
    { name: 'network-light', theme: 'light', path: '#demo/network' },
    { name: 'changes-dark', path: '#demo/changes' },
    { name: 'repositories-light', theme: 'light', path: '#demo/repositories' },
    { name: 'partial-dark', mode: 'partial', path: `#/${OWNER}/network` },
  ].map(({ name, ...shot }) => ({ file: `${MEDIA}/${name}`, width: 1280, height: 960, scale: 1.25, ...shot })),
  { file: `${MEDIA}/phone-start-dark`, width: 390, height: 844, scale: 2 },
  { file: `${MEDIA}/phone-network-light`, width: 390, height: 844, scale: 2, theme: 'light', path: '#demo/network' },
];

async function shoot(shot, index) {
  const page = await open(shot);
  if (shot.select) await page.getByRole('button', { name: /^Show in figure/ }).nth(3).click();
  if (shot.settings) await page.locator('header button').last().click();
  if (shot.select) await page.locator('nav').first().evaluate((nav) => scrollTo(0, nav.getBoundingClientRect().top + scrollY - 24));
  if (shot.select || shot.settings) await page.waitForTimeout(400);
  const png = join(temporary, `${index}.png`);
  await page.screenshot({ path: png });
  execFileSync('cwebp', ['-quiet', '-q', '86', png, '-o', `${shot.file}.webp`]);
  await page.context().close();
}
const queue = only === 'recording' ? [] : SHOTS.map((shot, index) => [shot, index]);
await Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length > 0) await shoot(...queue.shift());
}));

if (only === 'images') {
  await browser.close();
  process.exit();
}

// Recording. The product has no pointer of its own in a recording, so a ring stands in for it.
const page = await open({ width: 1280, height: 800, still: false });
await page.evaluate(() => {
  const ring = document.createElement('div');
  ring.setAttribute('popover', 'manual'); // Above dialogs too.
  Object.assign(ring.style, { position: 'fixed', inset: 'auto', left: '0', top: '0', margin: '0', width: '22px', height: '22px', border: '2px solid #fff', borderRadius: '50%', background: '#0006', pointerEvents: 'none', translate: '900px 600px' });
  document.body.append(ring);
  ring.showPopover();
  addEventListener('mousemove', ({ clientX, clientY }) => { ring.style.translate = `${clientX - 11}px ${clientY - 11}px`; }, true);
  addEventListener('mousedown', () => ring.animate([{ scale: 0.6 }, { scale: 1 }], 250), true);
});
const frames = [];
const session = await page.context().newCDPSession(page);
session.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
  frames.push({ data, time: metadata.timestamp });
  await session.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});
await session.send('Page.startScreencast', { format: 'jpeg', quality: 92 });
const started = Date.now();
const marks = [];
const at = (text) => marks.push(`${((Date.now() - started) / 1000).toFixed(1)} s  ${text}`);
const pause = (ms) => page.waitForTimeout(ms);
const click = async (target, after) => {
  const isOutside = async () => { const { y, height } = await target.boundingBox({ timeout: 3000 }); return y + height > 780; };
  while (await isOutside()) { await page.mouse.wheel(0, 12); await pause(16); }
  const box = await target.boundingBox({ timeout: 3000 });
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 24 });
  await pause(150);
  await page.mouse.down();
  await page.mouse.up();
  await pause(after);
};
const button = (name) => page.getByRole('button', { name }).first();
at('Start page');
await pause(2200);
await click(button('Open the demo profile'), 2600);
at('Network view of the demo');
await click(button(/^Both ways/), 1800);
at('Group "Both ways"');
await click(button(/^You follow only/), 1600);
at('Group "You follow only"');
await click(button(/^Show in figure/), 2200);
at('Account shown in the figure');
await page.evaluate(() => scrollTo({ top: 0, behavior: 'smooth' }));
await pause(900);
for (const view of ['Changes', 'Repositories', 'Profile', 'Network']) {
  await click(page.locator('nav').getByText(view, { exact: true }), view === 'Network' ? 2200 : 2400);
  at(`${view} view`);
}
await session.send('Page.stopScreencast');
const end = (Date.now() - started) / 1000;
await browser.close();

const first = frames[0].time;
const list = [];
for (const [index, { data, time }] of frames.entries()) {
  await writeFile(join(temporary, `f${index}.jpg`), Buffer.from(data, 'base64'));
  const until = frames[index + 1]?.time ?? first + end;
  list.push(`file f${index}.jpg`, `duration ${Math.max(0.001, until - time).toFixed(4)}`);
}
list.push(`file f${frames.length - 1}.jpg`);
await writeFile(join(temporary, 'list.txt'), list.join('\n'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', join(temporary, 'list.txt'), '-vf', 'fps=60,scale=1280:800', '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${MEDIA}/demo.mp4`]);
await rm(temporary, { recursive: true });
console.log(`${SHOTS.length} images, ${frames.length} frames\n${marks.join('\n')}`);
