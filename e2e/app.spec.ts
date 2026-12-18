import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';
import { translations } from '../src/i18n/translations';

const t = translations.en;
const isApiRequest = (url: string): boolean => new URL(url).origin === 'https://api.github.com';
const user = (id: number) => ({ id, login: `user${id}`, avatar_url: `https://avatars.githubusercontent.com/u/${id}`, html_url: `https://github.com/user${id}` });
const users = (from: number, count: number) => Array.from({ length: count }, (_, index) => user(from + index));

const LISTS: Record<string, unknown[]> = {
  followers: users(1, 1200),
  following: users(601, 1200),
  repos: Array.from({ length: 12 }, (_, index) => ({
    id: index + 1, name: `repo${index + 1}`, html_url: `https://github.com/octo/repo${index + 1}`, stargazers_count: index, language: 'Go', created_at: '2022-03-01T00:00:00Z',
  })),
};

/** Serves a fake API, fails on any other third-party request, and collects page errors. */
const test = base.extend<{ requests: string[] }>({
  requests: [
    async ({ page }, use) => {
      const requests: string[] = [];
      const problems: string[] = [];
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('console', (message) => {
        if (/Content Security Policy/i.test(message.text())) problems.push(message.text());
      });
      await page.route(/^https?:\/\/(?!localhost)/, async (route) => {
        const url = new URL(route.request().url());
        requests.push(url.href);
        const headers: Record<string, string> = {
          'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': 'Link, X-RateLimit-Remaining, X-RateLimit-Reset',
          'x-ratelimit-remaining': '4000', 'x-ratelimit-reset': '4102444800',
        };
        if (url.hostname === 'avatars.githubusercontent.com') return route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' });
        if (url.origin !== 'https://api.github.com') {
          problems.push(`unexpected request to ${url.origin}`);
          return route.abort();
        }
        const [, , login, list] = url.pathname.split('/');
        if (login !== 'octo') return route.fulfill({ status: 404, headers, json: { message: 'Not Found' } });
        if (!list) {
          return route.fulfill({
            headers,
            json: { ...user(9999), login: 'octo', name: 'Octo Cat', followers: 1200, following: 1200, public_repos: 12, created_at: '2015-01-01T00:00:00Z' },
          });
        }
        const page_ = Number(url.searchParams.get('page'));
        const last = Math.ceil(LISTS[list].length / 100);
        if (page_ < last) {
          const link = (target: number, rel: string) => `<https://api.github.com${url.pathname}?per_page=100&page=${target}>; rel="${rel}"`;
          headers.link = `${link(page_ + 1, 'next')}, ${link(last, 'last')}`;
        }
        return route.fulfill({ headers, json: LISTS[list].slice((page_ - 1) * 100, page_ * 100) });
      });
      await use(requests);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

async function open(page: Page, path = '/', theme = 'light'): Promise<void> {
  await page.addInitScript((value) => {
    localStorage.setItem('whodisgit_lang', 'en');
    localStorage.setItem('whodisgit_theme', value);
  }, theme);
  await page.goto(path);
}

async function analyze(page: Page): Promise<void> {
  await page.getByLabel(/GitHub Username/).fill('octo');
  await page.getByRole('button', { name: t.analyzeBtn }).click();
  await expect(page.getByRole('heading', { name: /Octo Cat/ })).toBeVisible();
}

test('analyses a large network without duplicate API requests', async ({ page, requests }) => {
  await open(page);
  await analyze(page);
  await expect(page.getByRole('button', { name: `${t.tabUnfollowers} 600`, exact: true })).toBeVisible();
  const api = requests.filter(isApiRequest);
  expect(api).toHaveLength(1 + 12 + 12 + 1);
  expect(new Set(api).size).toBe(api.length);
});

test('exports what is on screen', async ({ page }) => {
  await open(page);
  await analyze(page);
  await page.getByRole('searchbox', { name: t.searchPlaceholder }).fill('user1300');
  const download = page.waitForEvent('download');
  await page.locator('#network-section').getByRole('button', { name: 'CSV', exact: true }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('whodisgit-unfollowers-octo.csv');
  const chunks: Buffer[] = [];
  for await (const chunk of await file.createReadStream()) chunks.push(chunk as Buffer);
  expect(Buffer.concat(chunks).toString()).toContain('"user1300"');
});

test('removes a token from the link and never sends or stores it', async ({ page, requests }) => {
  const sent: string[] = [];
  page.on('request', (request) => {
    if (isApiRequest(request.url())) sent.push(JSON.stringify(request.headers()));
  });
  await open(page, '/?username=octo&pat=ghp_leakedleakedleaked&raw=0');
  await expect(page.getByText(t.credentialLinkIgnored)).toBeVisible();
  await expect(page.getByRole('heading', { name: /Octo Cat/ })).toBeVisible();
  expect(page.url()).not.toContain('leaked');
  expect(sent.join() + requests.join()).not.toContain('leaked');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('leaked');
});

test('shows a clear error for an unknown user', async ({ page }) => {
  await open(page, '/?username=ghost');
  await expect(page.getByRole('alert')).toContainText(t.errUserNotFoundTitle);
});

test('settings dialog traps focus, closes with Escape and restores focus', async ({ page }) => {
  await open(page);
  const trigger = page.getByRole('button', { name: t.settingsTitle });
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest('dialog')))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(trigger).toBeFocused();
});

for (const theme of ['light', 'dark']) {
  test(`has no detectable accessibility violations (${theme})`, async ({ page }) => {
    await open(page, '/', theme);
    await analyze(page);
    await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => null))));
    const scan = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations
      .map(({ id, nodes }) => ({ id, targets: nodes.slice(0, 4).map((node) => `${node.target} ${node.any[0]?.message ?? ''}`) }));
    expect(await scan()).toEqual([]);
    await page.getByRole('button', { name: t.settingsTitle }).click();
    expect(await scan()).toEqual([]);
  });
}

test('does not scroll sideways', async ({ page }) => {
  await open(page);
  await analyze(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test('opens the demo without a request and stores nothing about it', async ({ page, requests }) => {
  await open(page);
  await expect(page.getByRole('heading', { level: 1, name: t.landingTitle })).toBeVisible();
  await page.getByRole('button', { name: t.openDemo }).first().click();
  await expect(page.getByText(t.demoNotice)).toBeVisible();
  await expect(page.getByRole('button', { name: `${t.tabUnfollowers} 74`, exact: true })).toBeVisible();
  await expect(page.locator('main')).toBeFocused();
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(['whodisgit_lang', 'whodisgit_theme']);

  await page.getByRole('button', { name: t.demoExit }).click();
  await expect(page.getByLabel(/GitHub Username/)).toBeFocused();
});

test('a deep link skips the landing page', async ({ page }) => {
  await open(page, '/?username=octo');
  await expect(page.getByRole('heading', { name: /Octo Cat/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: t.landingTitle })).toHaveCount(0);
});

test('sends a token entered on the landing page only to GitHub', async ({ page, requests }) => {
  await open(page);
  await page.getByText(t.landingOptions).click();
  await page.getByLabel(/Personal Access Token/).fill('ghp_entered');
  const request = page.waitForRequest((candidate) => isApiRequest(candidate.url()));
  await analyze(page);
  expect((await request).headers().authorization).toContain('ghp_entered');
  expect(requests.join() + page.url() + (await page.evaluate(() => JSON.stringify(localStorage)))).not.toContain('ghp_entered');
});

for (const theme of ['light', 'dark']) {
  test(`landing page has no detectable accessibility violations (${theme})`, async ({ page }) => {
    await open(page, '/', theme);
    expect((await new AxeBuilder({ page }).analyze()).violations.map(({ id }) => id)).toEqual([]);
  });
}

for (const [lang, copy] of Object.entries(translations)) {
  test(`landing page fits 320 px (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.addInitScript((value) => localStorage.setItem('whodisgit_lang', value), lang);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.landingTitle);
    await expect(page).toHaveTitle(copy.pageTitle);
    // Compares text boxes too, because clipped or overlapping text does not make the page scroll.
    const tooWide = await page.evaluate(() =>
      [...document.querySelectorAll('h1,h2,h3,p,button,label,dt,dd,li')]
        .filter((element) => element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).display !== 'inline')
        .map((element) => element.textContent),
    );
    expect(tooWide).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

test('publishes metadata, and a social image', async ({ page, request }) => {
  await open(page);
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(image).toBe('https://atacanymc.com.tr/WhoDisGit/social.png');
  expect((await request.get('/social.png')).headers()['content-type']).toBe('image/png');
});

test('keeps the figure and headline legible in forced colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await open(page, '/', 'dark');
  const colors = await page.evaluate(() => {
    const solidMarks = document.querySelector('svg[role="img"] path.stroke-ink')!;
    const title = getComputedStyle(document.querySelector('h1')!);
    return { mark: getComputedStyle(solidMarks).stroke, text: title.color, outline: title.webkitTextStrokeColor, page: getComputedStyle(document.body).backgroundColor };
  });
  expect(colors.mark).toBe(colors.text);
  expect(colors.outline).not.toBe(colors.text);
});

test('names the account under the pointer', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Touch screens have no hover.');
  await open(page);
  const point = await page.locator('svg[role="img"]').first().evaluate((svg) => {
    const mark = /M([\d.]+) ([\d.]+)/g;
    const matrix = (svg as SVGSVGElement).getScreenCTM()!;
    return [...svg.querySelector('path.stroke-ink')!.getAttribute('d')!.matchAll(mark)]
      .map(([, x, y]) => new DOMPoint(Number(x), Number(y)).matrixTransform(matrix))
      .map(({ x, y }) => ({ x, y }))
      .find(({ y }) => y > 100)!;
  });
  await page.mouse.move(point.x, point.y);
  await expect(page.getByText(new RegExp(`: ${t.tabMutuals}$`))).toBeVisible();
});
