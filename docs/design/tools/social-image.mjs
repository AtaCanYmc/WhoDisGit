// Renders public/social.png (1200x630) from the running app. Start `npx vite preview --port 4180` first.
import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await page.addInitScript(() => {
  localStorage.setItem('whodisgit_lang', 'en');
  localStorage.setItem('whodisgit_theme', 'dark');
});
await page.goto('http://localhost:4180/');
await page.evaluate(async () => {
  await document.fonts.ready;
  const figure = document.querySelector('svg[role="img"]').outerHTML;
  const symbol = document.querySelector('header svg').outerHTML;
  document.body.innerHTML = `
    <div id="card" class="relative overflow-hidden bg-canvas">
      <div id="figure">${figure}</div>
      <p id="brand" class="type-wide flex items-center gap-3 font-semibold">${symbol}WhoDisGit</p>
      <p id="line" class="type-headline type-halo">Beyond the username.</p>
    </div>`;
  const style = (id, values) => Object.assign(document.getElementById(id).style, values);
  style('card', { width: '1200px', height: '630px' });
  style('figure', { position: 'absolute', left: '470px', top: '-330px', width: '900px' });
  style('brand', { position: 'absolute', left: '56px', top: '48px', fontSize: '30px' });
  style('line', { position: 'absolute', left: '52px', bottom: '48px', width: '900px', fontSize: '124px', lineHeight: '0.9' });
});
await page.locator('#card').screenshot({ path: 'public/social.png' });
await browser.close();
