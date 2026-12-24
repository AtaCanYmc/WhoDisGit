import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';
import { translations } from '../src/test/translations';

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
        const [, resource, login, list] = url.pathname.split('/');
        if (resource === 'repos' && login === 'octo' && list === 'repo1') {
          const file = url.pathname.split('/')[4];
          if (file === 'readme') return route.fulfill({ headers, json: { name: 'README.md', size: 1200, encoding: 'base64', content: btoa('# One\n<img src="https://example.com/x.png">\n```\ncode\n```') } });
          if (file === 'license') return route.fulfill({ headers, json: { license: { spdx_id: 'MIT', name: 'MIT License' } } });
          return route.fulfill({ headers, json: { ...(LISTS.repos[0] as object), default_branch: 'main', pushed_at: '2026-01-01T00:00:00Z' } });
        }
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
  // The page renders when the texts of the language have arrived, which can be after the load event.
  await page.locator('#root > *').first().waitFor({ state: 'attached' });
}

async function expectAccessible(page: Page, scope: string): Promise<void> {
  // Colors are lighter while a dialog fades in.
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => null))));
  const { violations } = await new AxeBuilder({ page }).include(scope).analyze();
  expect(violations.flatMap(({ id, nodes }) => nodes.map(({ html }) => `${id}: ${html}`))).toEqual([]);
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

test('loads repository details only after selecting a repository and supports keyboard close', async ({ page, requests }) => {
  await open(page);
  await analyze(page);
  await page.getByRole('link', { name: t.viewRepositories }).click();
  expect(requests.some((url) => url.includes('/repos/octo/repo1'))).toBe(false);
  const button = page.getByRole('button', { name: `${t.repoDetails}: repo1`, exact: true });
  await button.press('Enter'); // Safari does not focus a button that is clicked.
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('main', { exact: true })).toBeVisible();
  expect(requests.filter((url) => url.includes('/repos/octo/repo1'))).toHaveLength(1);
  await dialog.getByRole('button', { name: t.evidenceCheck }).press('Enter');
  await expect(dialog.getByText('MIT License')).toBeVisible();
  // An image in the README is never loaded: the fixture reports any other address.
  expect(requests.filter((url) => url.includes('/repos/octo/repo1'))).toHaveLength(3);
  await expectAccessible(page, 'dialog');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(button).toBeFocused();
});

for (const theme of ['light', 'dark'] as const) {
  test(`compares two profiles from a link on a narrow screen (${theme})`, async ({ page, requests }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, '/#compare/octo/nobody', theme);
    await expect(page.getByRole('row', { name: new RegExp(`^${t.metricFollowers}`) }).getByRole('cell')).toHaveText(['1,200', '—']);
    await expect(page.getByRole('region', { name: 'nobody' }).getByRole('alert')).toBeVisible();
    expect(requests.filter(isApiRequest).some((url) => /follow/.test(url))).toBe(false);
    expect(await sidewaysScroll(page)).toBeLessThanOrEqual(0);
    await expectAccessible(page, 'main');
    await page.getByRole('button', { name: `${t.repoDetailsRetry}: nobody` }).press('Enter');
    await expect(page.getByRole('region', { name: 'nobody' }).getByRole('alert')).toBeVisible();
    expect(requests.filter(isApiRequest).map((url) => new URL(url).pathname).sort()).toEqual(['/users/nobody', '/users/nobody', '/users/octo', '/users/octo/repos']);
  });
}

test('leads to a comparison from the start page and from a result', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: t.compareTitle }).click();
  await expect(page.getByRole('heading', { name: t.compareTitle })).toBeVisible();
  await expect(page.locator('main')).toBeFocused();
  await page.goBack();
  await analyze(page);
  await page.getByRole('link', { name: t.compareBtn, exact: true }).click();
  await expect(page.getByLabel(t.compareFirst)).toHaveValue('octo');
  await page.getByLabel(t.compareSecond).fill('octo');
  await page.getByRole('button', { name: t.compareBtn, exact: true }).click();
  await expect(page.getByText(t.compareSame)).toBeVisible();
  await expect(page).toHaveURL(/#compare\/octo\/octo$/);
  await page.goBack();
  await page.goBack();
  await expect(page.getByRole('heading', { name: /Octo Cat/ })).toBeVisible();
});

test('manages saved observations with the keyboard, and keeps the list after going back', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page);
  await analyze(page);
  const addressOf = () => page.evaluate(() => window.location.hash);
  await page.getByRole('link', { name: t.viewChanges }).click();
  await page.getByRole('button', { name: t.historySave }).click();
  const rows = page.getByRole('list', { name: t.historyListTitle }).getByRole('listitem');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText(t.historyBaseline);
  const address = await addressOf();

  await page.getByRole('link', { name: t.viewNetwork }).click();
  await page.goBack();
  expect(await addressOf()).toBe(address);
  await expect(rows).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

  await expectAccessible(page, 'main');
  const remove = rows.first().getByRole('button', { name: new RegExp(`^${t.historyDelete}`) });
  await remove.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText(t.historyDeletesBaseline);
  await expectAccessible(page, 'dialog');
  await page.keyboard.press('Escape');
  await expect(remove).toBeFocused();
  await remove.press('Enter');
  await dialog.getByRole('button', { name: t.historyDelete }).press('Enter');
  await expect(page.getByText(t.historyEmpty)).toBeVisible();
  await expect(page.getByRole('heading', { name: t.historyListTitle })).toBeFocused();
});

test('shows what changed between two observations, on a narrow screen and with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page);
  await analyze(page);
  await page.getByRole('link', { name: t.viewChanges }).click();
  await page.getByRole('button', { name: t.historySave }).click();
  await expect(page.getByText(t.historyNeedsTwo)).toBeVisible();

  // An earlier observation without the first follower, and with someone who is gone now.
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('whodisgit_history');
    request.onsuccess = () => {
      const transaction = request.result.transaction('observations', 'readwrite');
      const store = transaction.objectStore('observations');
      store.getAll().onsuccess = ({ target }) => {
        const [record] = (target as IDBRequest).result;
        const items = [...record.followers.items.slice(1), { id: 987654, login: 'left-long-ago' }];
        const [repo, ...others] = record.repos.items;
        const repos = { ...record.repos, items: [{ ...repo, name: 'a-much-longer-repository-name-from-before', stars: repo.stars + 2 }, ...others] };
        store.put({ ...record, repos, captureId: 'earlier', capturedAt: new Date(Date.parse(record.capturedAt) - 7 * 86_400_000).toISOString(), followers: { ...record.followers, items } });
      };
      transaction.oncomplete = () => { request.result.close(); resolve(); };
      transaction.onerror = () => reject(transaction.error);
    };
  }));
  await page.reload();
  const timeline = page.getByRole('list', { name: t.historyChangesTitle }).getByRole('button');
  await expect(timeline).toHaveCount(1);
  await expect(timeline).toContainText('(7 days)');
  await expect(timeline).toContainText(`${t.metricFollowers}: +1 −1`);
  await expect(timeline).toContainText(`${t.columnStars}: −2`);
  const repository = page.getByRole('list', { name: t.historyRepoTitle }).getByRole('listitem');
  await expect(repository).toHaveCount(1);
  await expect(repository).toContainText(t.historyRepoRenamed('a-much-longer-repository-name-from-before'));
  await expect(repository).toContainText('(−2)');
  const growth = page.getByRole('table', { name: t.metricTotalStars });
  await page.getByRole('combobox', { name: t.growthMetric }).selectOption(t.metricTotalStars);
  await expect(growth.getByRole('row')).toHaveCount(3);
  await expect(growth.getByRole('row').nth(1)).toContainText(/−2 \(−[\d.]+%\)/);
  await expect(page.getByRole('img', { name: new RegExp(t.growthTitle) })).toBeVisible();
  await page.getByRole('group', { name: new RegExp(`^${t.historyChangesTitle}`) }).getByRole('button', { name: t.snapshotTabLost }).press('Enter');
  await expect(page.getByRole('list', { name: t.snapshotTabLost }).getByText('left-long-ago')).toBeVisible();
  expect(await sidewaysScroll(page)).toBeLessThanOrEqual(0);
  await expectAccessible(page, 'main');
});

test('captures, exports, restores and deletes observation history locally', async ({ page, requests }) => {
  await open(page);
  await analyze(page);
  await page.getByRole('link', { name: t.viewChanges }).click();

  const apiBefore = requests.filter(isApiRequest).length;
  await page.getByRole('button', { name: t.historySave }).click();
  await expect(page.getByText(t.historySaved)).toBeVisible();
  expect(requests.filter(isApiRequest)).toHaveLength(apiBefore);

  await page.getByRole('button', { name: t.settingsTitle }).click();
  const dialog = page.getByRole('dialog');
  const download = page.waitForEvent('download');
  await dialog.getByRole('button', { name: t.historyExport }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('whodisgit-history.json');
  const chunks: Buffer[] = [];
  for await (const chunk of await file.createReadStream()) chunks.push(chunk as Buffer);
  const content = Buffer.concat(chunks);
  const data = JSON.parse(content.toString());
  expect(data).toMatchObject({ format: 'whodisgit-history', version: 1 });
  expect(data.observations).toEqual(expect.arrayContaining([
    expect.objectContaining({ origin: 'live', followers: expect.objectContaining({ confidence: 'verified' }) }),
  ]));
  expect(content.toString()).not.toContain('avatar_url');

  await dialog.getByRole('button', { name: t.deleteLocalData }).click();
  await dialog.getByRole('alert').getByRole('button', { name: t.deleteLocalData }).click();
  await expect(dialog.getByText(t.localDataDeleted)).toBeVisible();
  await expect(dialog.getByRole('button', { name: t.historyExport })).toBeDisabled();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith('whodisgit_snapshot')))).toEqual([]);

  await dialog.getByLabel(t.historyImport, { exact: true }).setInputFiles({ name: 'history.json', mimeType: 'application/json', buffer: content });
  await expect(dialog.getByText(t.importSucceeded(data.observations.length))).toBeVisible();
  await expect(dialog.getByRole('button', { name: t.historyExport })).toBeEnabled();
  await dialog.getByRole('button', { name: t.deleteLocalData }).click();
  await dialog.getByRole('alert').getByRole('button', { name: t.deleteLocalData }).click();
  await expect(dialog.getByText(t.localDataDeleted)).toBeVisible();
  await expect(dialog.getByRole('button', { name: t.historyExport })).toBeDisabled();
});

test('exports what is on screen', async ({ page }) => {
  await open(page);
  await analyze(page);
  await page.getByRole('searchbox', { name: t.searchPlaceholder }).fill('user1300');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'CSV', exact: true }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('whodisgit-not-following-back-octo.csv');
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
  await trigger.press('Enter'); // Safari does not focus a button that is clicked.
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest('dialog')))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(trigger).toBeFocused();
});

const VIEWS = [t.viewNetwork, t.viewChanges, t.viewRepositories, t.viewProfile];
const sidewaysScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const theme of ['light', 'dark']) {
  test(`has no detectable accessibility violations in any view (${theme})`, async ({ page }) => {
    await open(page, '/', theme);
    await analyze(page);
    const scan = async () => (await new AxeBuilder({ page }).analyze()).violations
      .map(({ id, nodes }) => ({ id, targets: nodes.slice(0, 4).map((node) => `${node.target} ${node.any[0]?.message ?? ''}`) }));
    for (const name of VIEWS) {
      await page.getByRole('link', { name, exact: true }).click();
      await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => null))));
      expect(await scan()).toEqual([]);
    }
    await page.getByRole('button', { name: t.settingsTitle }).click();
    await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => null))));
    expect(await scan()).toEqual([]);
  });
}

for (const [lang, copy] of Object.entries(translations)) {
  test(`workspace fits 320 px (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.addInitScript((value) => localStorage.setItem('whodisgit_lang', value), lang);
    for (const view of ['network', 'changes', 'repositories', 'profile']) {
      await page.goto(`/#demo/${view}`);
      await expect(page.getByRole('link', { name: copy.viewNetwork, exact: true })).toBeVisible();
      expect(await sidewaysScroll(page)).toBeLessThanOrEqual(0);
    }
  });
}

test('scrolls a long list with few elements and reaches its end', async ({ page }) => {
  await open(page, '/?username=octo');
  await page.getByRole('button', { name: new RegExp(`^${t.tabFollowers}`) }).click();
  const list = page.getByRole('list', { name: t.tabFollowers });
  await expect(list.getByRole('listitem').first()).toHaveAttribute('aria-setsize', '1200');
  expect(await list.getByRole('listitem').count()).toBeLessThan(150);
  // On wide screens the list has its own scroll area, on others it scrolls with the page.
  const area = list.locator('..');
  await area.evaluate((element) => { element.scrollTop = element.scrollHeight; });
  await page.evaluate(() => document.documentElement.scrollTo(0, document.documentElement.scrollHeight));
  await expect(list.getByText('user999', { exact: true })).toBeInViewport();
  expect(await list.getByRole('listitem').count()).toBeLessThan(150);
});

test('keeps the page short on wide screens, however long the list is', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, '/#/octo/network');
  await page.getByRole('button', { name: new RegExp(`^${t.tabFollowers}`) }).click();
  const list = page.getByRole('list', { name: t.tabFollowers });
  await expect(list.getByRole('listitem').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(2 * 900);

  const area = list.locator('..');
  await area.evaluate((element) => { element.scrollIntoView({ block: 'center' }); element.scrollTop = 30_000; });
  await expect(list.locator('[aria-posinset="540"]')).toBeInViewport();
  await page.getByPlaceholder(t.searchPlaceholder).fill('user');
  await expect.poll(() => area.evaluate((element) => element.scrollTop)).toBe(0);
  await expect(list.getByRole('listitem').first()).toBeInViewport();
});

/** In Safari the Tab key alone skips buttons and links, unless a setting is changed. */
const tabKey = (browserName: string): string => (browserName === 'webkit' ? 'Alt+Tab' : 'Tab');

test('walks a long list with the Tab key', async ({ page, browserName }) => {
  await open(page, '/?username=octo');
  const buttons = page.getByRole('button', { name: new RegExp(`^${t.copyUsername}`) });
  await buttons.first().focus();
  for (let step = 0; step < 120; step++) await page.keyboard.press(tabKey(browserName));
  const position = await page.evaluate(() => Number(document.activeElement?.closest('li')?.getAttribute('aria-posinset')));
  expect(position).toBe(41); // Three stops for each account.
  await expect(page.locator(':focus')).toBeInViewport();
});

test('does not lose focus in a list when Tab is faster than scrolling', async ({ page, browserName }) => {
  await open(page, '/#demo/network');
  await page.getByRole('button', { name: new RegExp(`^${t.tabFollowers}`) }).click();
  // The demo has two stops for each account.
  await page.getByRole('button', { name: new RegExp(`^${t.copyUsername}`) }).first().focus();
  await Promise.all(Array.from({ length: 120 }, () => page.keyboard.press(tabKey(browserName))));
  expect(await page.evaluate(() => document.activeElement?.closest('li')?.getAttribute('aria-posinset'))).toBe('61');
});

test('explains a part of the app that cannot be loaded', async ({ page }) => {
  await page.route('**/assets/ResultView-*.js', (route) => route.abort());
  await open(page, '/?username=octo');
  await expect(page.getByRole('alert')).toContainText(t.loadFailedTitle);
  await expect(page.getByRole('heading', { name: /Octo Cat/ })).toBeVisible();
});

test('never sends the username of an address to the host', async ({ page }) => {
  const toHost: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).hostname === 'localhost') toHost.push(request.url());
  });
  await open(page);
  await analyze(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: /Octo Cat/ })).toBeVisible();
  expect(toHost.join()).not.toContain('octo');
});

test('shows the demo from the first paint, so that the footer does not jump', async ({ page }) => {
  await page.addInitScript(() => {
    // Runs after every change of the page and before it is painted.
    new MutationObserver(() => {
      if (document.querySelector('main') && !document.querySelector('h1')) document.documentElement.dataset.wasEmpty = 'true';
    }).observe(document, { childList: true, subtree: true });
  });
  await open(page, '/#demo/network');
  expect(await page.evaluate(() => document.documentElement.dataset.wasEmpty)).toBeUndefined();
});

test('opens the demo without a request and stores nothing about it', async ({ page, requests }) => {
  await open(page);
  await expect(page.getByRole('heading', { level: 1, name: t.landingTitle })).toBeVisible();
  await page.getByRole('button', { name: t.openDemo }).first().click();
  await expect(page.getByText(t.demoNotice)).toBeVisible();
  await expect(page.getByRole('button', { name: `${t.tabUnfollowers} 74`, exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  expect(requests).toEqual([]);
  expect(page.url()).toContain('#demo/network');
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
  // WebKit sometimes drops a single move right after loading. A real pointer sends many.
  await expect(async () => {
    await page.mouse.move(point.x - 1, point.y);
    await page.mouse.move(point.x, point.y);
    await expect(page.getByText(new RegExp(`: ${t.tabMutuals}$`))).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 5000 });
});

/** Screen positions of the marks of one relation in the workspace figure. */
const markPoints = (page: Page, color: string): Promise<{ x: number; y: number }[]> =>
  page.locator('main svg[role="img"]').evaluate((svg, className) => {
    const matrix = (svg as SVGSVGElement).getScreenCTM()!;
    return [...svg.querySelector(`path.${className}`)!.getAttribute('d')!.matchAll(/M([\d.]+) ([\d.]+)/g)].map(([, x, y]) => {
      const point = new DOMPoint(Number(x), Number(y)).matrixTransform(matrix);
      return { x: point.x, y: point.y };
    });
  }, color);

test.describe('network figure', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('selects the account of a pressed mark, and its group', async ({ page }) => {
    await open(page, '/#demo/network');
    await page.locator('main svg[role="img"]').scrollIntoViewIfNeeded();
    const point = (await markPoints(page, 'stroke-ink'))[40];
    await page.mouse.click(point.x, point.y);
    await expect(page.getByRole('status').filter({ hasText: t.relationMutualText })).toBeVisible();
    await expect(page.getByRole('button', { name: new RegExp(`^${t.tabMutuals}`) })).toHaveAttribute('aria-pressed', 'true');
  });

  test('brings the figure into view for an account from the list', async ({ page }) => {
    await open(page, '/#demo/network');
    // One of the first rows, which are always in the document. Later ones can go when the list has measured itself.
    // By name, because the rows change again while the page scrolls.
    const name = await page.getByRole('button', { name: new RegExp(`^${t.showInFigure}`) }).nth(8).getAttribute('aria-label');
    const button = page.getByRole('button', { name: name!, exact: true });
    await button.press('Enter');
    await expect(page.getByText(t.relationFollowingShort).last()).toBeInViewport(); // The first one is for screen readers.
    await expect(button).toBeFocused();
  });

  test('zooms into crowded marks, pans by dragging, and resets', async ({ page }) => {
    await open(page, '/#/octo/network');
    const svg = page.locator('main svg[role="img"]');
    await svg.scrollIntoViewIfNeeded();
    const view = () => svg.getAttribute('viewBox');
    const whole = await view();
    await page.getByRole('button', { name: t.zoomIn }).click();
    const zoomed = await view();
    expect(Number(zoomed!.split(' ')[2])).toBeLessThan(Number(whole!.split(' ')[2]));
    const box = (await svg.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 60, box.y + box.height / 2 - 30, { steps: 4 });
    await page.mouse.up();
    expect(await view()).not.toBe(zoomed);
    await expect(page.getByText(t.figureHint)).toBeVisible(); // A drag selects nobody.
    await page.getByRole('button', { name: t.zoomReset }).click();
    expect(await view()).toBe(whole);
  });

  test('shows the final state at once with reduced motion', async ({ page }) => {
    await open(page, '/#demo/network');
    await expect(page.locator('main svg[role="img"]')).toBeVisible();
    await expect(page.locator('.conjoin-slide')).toHaveCount(0);
  });
});

test('compares the lists once, without holding back the result', async ({ page }) => {
  await open(page, '/#demo/network');
  await expect(page.locator('.conjoin-slide')).toHaveCount(2);
  await expect(page.getByRole('list', { name: t.tabUnfollowers })).toBeVisible({ timeout: 500 });
  await expect(page.locator('.conjoin-slide')).toHaveCount(0);
  await page.getByRole('link', { name: t.viewProfile, exact: true }).click();
  await page.getByRole('link', { name: t.viewNetwork, exact: true }).click();
  await expect(page.locator('main svg[role="img"]')).toBeVisible();
  await expect(page.locator('.conjoin-slide')).toHaveCount(0);
});

test('fills the discs as pages arrive, and a cancelled or repeated search leaves nothing behind', async ({ page }) => {
  let hold = true;
  await open(page);
  await page.route(/api\.github\.com\/users\/octo\/followers/, async (route) => {
    if (hold && Number(new URL(route.request().url()).searchParams.get('page')) > 3) return; // Never answered.
    await route.fallback();
  });
  await page.getByLabel(/GitHub Username/).fill('octo');
  await page.getByRole('button', { name: t.analyzeBtn }).click();
  const marks = () => page.locator('main svg path.stroke-muted').first().evaluate((path) => path.getAttribute('d')!.split('M').length - 1);
  await expect.poll(marks).toBe(300);
  await page.getByRole('button', { name: t.cancelBtn }).click();
  await expect(page.getByRole('heading', { level: 1, name: t.landingTitle })).toBeVisible();
  hold = false;
  await analyze(page);
  await expect(page.getByRole('img', { name: t.networkFigureAlt(t.discFollowers('1,200'), t.discFollowing('1,200'), '600') })).toBeVisible();
});

const runningAnimations = (page: Page) => page.evaluate(() => document.getAnimations().length);

test('carries the username from the start page to the workspace, and the page works meanwhile', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: t.openDemo }).first().waitFor();
  const during = await page.evaluate(async (names) => {
    const button = [...document.querySelectorAll('button')].find(({ textContent }) => textContent === names.demo)!;
    const started = new Promise<void>((resolve) => {
      const original = document.startViewTransition.bind(document);
      document.startViewTransition = ((update: () => void) => {
        const transition = original(update);
        void transition.ready.then(() => resolve());
        return transition;
      }) as typeof document.startViewTransition;
    });
    button.click();
    await started;
    const moving = document.getAnimations().map(({ effect }) => (effect as KeyframeEffect).pseudoElement ?? '');
    const link = [...document.querySelectorAll('nav a')].find(({ textContent }) => textContent === names.view)!;
    const { x, y, width, height } = link.getBoundingClientRect();
    return { moving, isReachable: document.elementFromPoint(x + width / 2, y + height / 2) === link };
  }, { demo: t.openDemo, view: t.viewChanges });
  expect(during.moving.some((name) => name.includes('(username)'))).toBe(true);
  expect(during.isReachable).toBe(true);
  await expect.poll(() => runningAnimations(page)).toBe(0);
});

test('leaves nothing behind when a page change interrupts another', async ({ page }) => {
  await open(page);
  for (let round = 0; round < 3; round++) {
    await page.evaluate((name) => [...document.querySelectorAll('button')].find(({ textContent }) => textContent === name)!.click(), t.openDemo);
    await page.locator('nav').waitFor();
    await page.evaluate((name) => document.querySelector<HTMLElement>(`button[title="${name}"]`)!.click(), t.home);
    await expect(page.getByRole('heading', { level: 1, name: t.landingTitle })).toBeVisible();
  }
  await page.goBack();
  await expect(page.locator('nav')).toBeVisible();
  await expect.poll(() => runningAnimations(page)).toBe(0);
});

test('zooms in steps that can be followed, and adds up quick presses', async ({ page }) => {
  // The test moves the clock, so the number of steps does not depend on how many frames this computer can draw.
  await page.clock.install();
  await open(page, '/#/octo/network');
  const svg = page.locator('main svg[role="img"]');
  await expect(svg).toBeVisible();
  await expect(page.locator('.conjoin-slide')).toHaveCount(0);
  const width = () => svg.evaluate((element) => Number(element.getAttribute('viewBox')!.split(' ')[2]));
  const pass = async (ms: number) => {
    await page.clock.runFor(ms);
    // React draws in a message of its own.
    await page.evaluate(() => new Promise((resolve) => {
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = resolve;
      port2.postMessage(null);
    }));
  };
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  const whole = await width();
  await page.evaluate((name) => {
    const button = document.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!;
    button.click();
    button.click();
  }, t.zoomIn);
  const widths = [whole];
  for (let step = 0; step < 10; step++) {
    await pass(20);
    widths.push(await width());
  }
  expect(new Set(widths).size).toBeGreaterThan(8);
  expect(widths).toEqual([...widths].sort((a, b) => b - a));
  await pass(400);
  const twice = await width();
  await page.getByRole('button', { name: t.zoomReset }).click();
  await pass(400);
  expect(await width()).toBeCloseTo(whole, 3);
  await page.getByRole('button', { name: t.zoomIn }).click();
  await pass(400);
  expect(await width()).toBeGreaterThan(twice);
});

test('keeps the name of an account clear of the labels of the discs', async ({ page }) => {
  await open(page, '/#demo/network');
  const buttons = page.getByRole('button', { name: new RegExp(`^${t.showInFigure}`) });
  await buttons.first().waitFor();
  await expect(page.locator('.conjoin-slide')).toHaveCount(0);
  const covered = await page.evaluate(async (prefix) => {
    const found: string[] = [];
    for (const button of [...document.querySelectorAll<HTMLButtonElement>(`button[aria-label^="${prefix}"]`)].slice(0, 24)) {
      button.click();
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      const svg = document.querySelector('main svg[role="img"]')!;
      const name = svg.querySelector('g[aria-hidden] text')!.getBoundingClientRect();
      for (const path of svg.querySelectorAll<SVGTextContentElement>('textPath')) {
        // Letter by letter, because the box of a curved text is mostly empty.
        const matrix = (path as SVGGraphicsElement).getScreenCTM?.() ?? (path.parentElement as unknown as SVGGraphicsElement).getScreenCTM()!;
        for (let index = 0; index < path.getNumberOfChars(); index++) {
          const { x, y, width, height } = path.getExtentOfChar(index);
          const middle = new DOMPoint(x + width / 2, y + height / 2).matrixTransform(matrix);
          if (middle.x > name.left && middle.x < name.right && middle.y > name.top && middle.y < name.bottom) found.push(`${button.ariaLabel}: ${path.textContent}`);
        }
      }
    }
    return found;
  }, t.showInFigure);
  expect(covered).toEqual([]);
});

test('keeps the figure clear of the form and the name of the app when the options are open', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Recent searches make the form taller.
  await page.addInitScript(() => localStorage.setItem('whodisgit_recent', JSON.stringify(['a-very-long-username-with-39-characters', 'orbit-wright-100', 'lumen-field-21', 'cairn', 'octo'])));
  for (const [width, height] of [[1100, 800], [1280, 720], [1440, 900], [1920, 1080], [2560, 1440]]) {
    await page.setViewportSize({ width, height });
    await open(page);
    await page.getByText(t.landingOptions).click();
    const covered = await page.evaluate(() => {
      const box = (element: Element) => element.getBoundingClientRect();
      const places = [box(document.querySelector('form')!), box(document.querySelector('header p')!)];
      return [...document.querySelectorAll<SVGCircleElement>('main svg[role="img"]:first-of-type circle')].slice(0, 4).flatMap((circle) => {
        const { x, y, width } = box(circle);
        const [r, cx, cy] = [width / 2, x + width / 2, y + width / 2];
        return places.filter(({ left, right, top, bottom }) => Math.hypot(cx - Math.max(left, Math.min(cx, right)), cy - Math.max(top, Math.min(cy, bottom))) < r - 1).map(() => Math.round(r));
      });
    });
    expect(covered, `${width} x ${height}`).toEqual([]);
  }
});

test('shows an account from the list even when the figure is zoomed', async ({ page }) => {
  await open(page, '/#/octo/network');
  const zoomIn = page.getByRole('button', { name: t.zoomIn });
  await zoomIn.click();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: new RegExp(`^${t.showInFigure}`) }).first().click();
  await page.waitForTimeout(400);
  const isInside = await page.locator('main svg[role="img"]').evaluate((svg) => {
    const frame = svg.getBoundingClientRect();
    const pointer = svg.querySelector('g[aria-hidden] circle')!.getBoundingClientRect();
    return pointer.left >= frame.left && pointer.right <= frame.right && pointer.top >= frame.top && pointer.bottom <= frame.bottom;
  });
  expect(isInside).toBe(true);
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('covers every change', async ({ page }) => {
    await page.addInitScript(() => {
      const counts = { moved: 0 };
      Object.assign(window, { counts });
      for (const type of ['transitionrun', 'animationstart']) document.addEventListener(type, () => counts.moved++, true);
      document.startViewTransition = () => {
        throw new Error('Page transition despite reduced motion');
      };
    });
    await open(page);
    await analyze(page);
    for (const group of [t.tabMutuals, t.tabFans]) await page.getByRole('button', { name: new RegExp(`^${group}`) }).click();
    await page.getByRole('button', { name: t.zoomIn }).click();
    for (const view of VIEWS) await page.getByRole('link', { name: view, exact: true }).click();
    await page.getByRole('button', { name: t.settingsTitle }).click();
    await page.keyboard.press('Escape');
    await page.getByTitle(t.home).click();
    await expect(page.getByRole('heading', { level: 1, name: t.landingTitle })).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { counts: { moved: number } }).counts.moved)).toBe(0);
  });
});

test.describe('touch', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test.beforeEach(({ hasTouch }) => test.skip(!hasTouch, 'Needs a touch screen.'));

  test('selects an account in the figure with a tap', async ({ page }) => {
    await open(page, '/#demo/network');
    await page.locator('main svg[role="img"]').scrollIntoViewIfNeeded();
    const point = (await markPoints(page, 'stroke-rel-out'))[0];
    await page.touchscreen.tap(point.x, point.y);
    await expect(page.getByRole('status').filter({ hasText: t.relationFollowingShort })).toBeVisible();
  });

  test('accepts the first tap after a drag, and ignores a second finger', async ({ page }) => {
    await open(page, '/#/octo/network');
    const svg = page.locator('main svg[role="img"]');
    await svg.scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: t.zoomIn }).click();
    const view = () => svg.getAttribute('viewBox');
    const before = await view();
    const send = (type: string, x: number, y: number, isPrimary = true) =>
      svg.dispatchEvent(type, { clientX: x, clientY: y, buttons: 1, isPrimary, pointerId: isPrimary ? 1 : 2, pointerType: 'touch', bubbles: true });
    await svg.evaluate((element) => { element.setPointerCapture = () => undefined; }); // Made-up pointers cannot be captured.
    const box = (await svg.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await send('pointerdown', x, y);
    await send('pointermove', x - 40, y - 20);
    await expect.poll(view).not.toBe(before);
    const dragged = await view();
    await send('pointerdown', x + 90, y + 90, false);
    await send('pointermove', x + 130, y + 120, false);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))); // Time to draw a wrong move.
    expect(await view()).toBe(dragged);
    await send('pointerup', x - 40, y - 20);
    await page.getByRole('button', { name: t.zoomReset }).click();
    const point = (await markPoints(page, 'stroke-ink'))[100];
    await page.touchscreen.tap(point.x, point.y);
    await expect(page.getByRole('status').filter({ hasText: t.relationMutualText })).toBeVisible();
  });

  test('has fields that do not make Safari zoom into the page', async ({ page }) => {
    await open(page, '/#demo/repositories');
    await page.getByRole('button', { name: t.landingOptions }).click();
    const sizes = await page.locator('input:not([type=checkbox]):not([type=radio]), select').evaluateAll((fields) => fields.map((field) => parseFloat(getComputedStyle(field).fontSize)));
    expect(sizes.length).toBeGreaterThan(4);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(16);
  });
});

test('shows the headline and the form on a phone on its side', async ({ page }) => {
  await page.setViewportSize({ width: 734, height: 343 }); // iPhone 15 with the bars of Safari.
  await open(page);
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(page.getByLabel(t.usernameLabel)).toBeInViewport({ ratio: 1 });
  expect(await sidewaysScroll(page)).toBe(0);
});

test('shows the whole name of a selected account on a phone on its side', async ({ page }) => {
  await page.setViewportSize({ width: 734, height: 343 });
  await open(page, '/#demo/network');
  await page.getByRole('button', { name: new RegExp(`^${t.showInFigure}`) }).first().press('Enter');
  const name = page.locator('p.font-mono[title]').first();
  await expect(name).toBeVisible();
  expect(await name.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
});

test('ships the license texts of third-party code and fonts', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: t.licenses }).click();
  for (const name of ['react ', 'react-dom ', 'lucide-react ', 'Archivo, font', 'Geist Mono, font']) await expect(page.locator('body')).toContainText(name);
});
