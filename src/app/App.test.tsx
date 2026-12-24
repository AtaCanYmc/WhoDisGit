// @vitest-environment jsdom
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { StrictMode } from 'react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { serializeSnapshots } from '../domain/snapshots';
import { loadTexts } from '../i18n/translations';
import { translations } from '../test/translations';
import { API, githubHandlers, makeRepo, makeUser, makeUsers, quotaHeaders, RESET_AT, type Account } from '../test/fakeGithub';
import { App } from './App';
import { readUrlState, scrubCredentialUrl } from './urlState';

const t = translations.en;
const server = setupServer();
beforeAll(async () => {
  server.listen({ onUnhandledFrame: 'error' });
  await Promise.all([loadTexts('en'), loadTexts('de')]); // As main.tsx does before the first render.
});
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

beforeEach(() => {
  localStorage.setItem('whodisgit_lang', 'en');
  window.history.replaceState({}, '', '/');
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  Element.prototype.scrollIntoView = vi.fn();
  // jsdom lacks modal dialogs; focus handling is covered by the Playwright suite.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});

const serve = (account: Account, log?: string[]): void => server.use(...githubHandlers(account, log));

async function analyze(login: string, token?: string) {
  const user = userEvent.setup();
  const input = screen.getByLabelText(/GitHub Username/);
  await user.clear(input);
  await user.type(input, login);
  if (token) await user.type(screen.getByLabelText(/Personal Access Token/), token);
  await user.click(screen.getByRole('button', { name: t.analyzeBtn }));
  return user;
}

const tab = (name: string): HTMLElement => screen.getByRole('button', { name: (label) => label.startsWith(name) });
const openView = async (user: ReturnType<typeof userEvent.setup>, name: string): Promise<void> => user.click(await screen.findByRole('link', { name }));
const networkList = (name: string): string[] =>
  within(screen.getByRole('list', { name })).getAllByRole('listitem').map((item) => item.querySelector('p')!.textContent!);

const octo: Account = {
  id: 9,
  login: 'octo',
  followers: [makeUser(1, 'ann'), makeUser(2, 'bob')],
  following: [makeUser(2, 'bob'), makeUser(3, 'cid')],
  repos: [makeRepo(1, { name: 'alpha', stargazers_count: 3 }), makeRepo(2, { name: 'beta', stargazers_count: 40, archived: true })],
};

describe('analysis', () => {
  it('shows relationships, metrics and repositories', async () => {
    serve(octo);
    render(<App />);
    const user = await analyze('@octo');
    expect(await screen.findByRole('list', { name: t.tabUnfollowers })).toBeInTheDocument();
    expect(networkList(t.tabUnfollowers)).toEqual(['cid']);
    await user.click(tab(t.tabFans));
    expect(networkList(t.tabFans)).toEqual(['ann']);
    await user.click(tab(t.tabMutuals));
    expect(networkList(t.tabMutuals)).toEqual(['bob']);
    await user.click(tab(t.tabFollowers));
    expect(networkList(t.tabFollowers)).toEqual(['ann', 'bob']);
    expect(screen.getByText(t.stateComplete)).toBeInTheDocument();
    await openView(user, t.viewRepositories);
    expect(screen.getByText('43')).toBeInTheDocument();
    expect(screen.getByText(t.archivedBadge)).toBeInTheDocument();
  });

  it('loads one selected repository only on demand, using the analysis session', async () => {
    serve(octo);
    const detail = vi.fn();
    server.use(http.get(`${API}/repos/octo/alpha`, ({ request }) => {
      detail(request.headers.get('Authorization'));
      return HttpResponse.json({ ...octo.repos![0], default_branch: 'main', pushed_at: '2026-01-01T00:00:00Z' }, { headers: quotaHeaders(3990) });
    }));
    render(<App />);
    const user = await analyze('octo', 'session-token');
    await openView(user, t.viewRepositories);
    expect(detail).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: `${t.repoDetails}: alpha` }));
    const dialog = within(await screen.findByRole('dialog'));
    expect(await dialog.findByText('main')).toBeInTheDocument();
    expect(detail).toHaveBeenCalledExactlyOnceWith('Bearer session-token');
    await user.click(dialog.getByRole('button', { name: t.closeBtn }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('43')).toBeInTheDocument();
  });

  it('keeps repository loading isolated, cancels it, and prevents stale data on another selection', async () => {
    serve(octo);
    let release = (): void => {};
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const requested = vi.fn();
    server.use(
      http.get(`${API}/repos/octo/alpha`, async () => {
        requested();
        await gate;
        return HttpResponse.json({ ...octo.repos![0], default_branch: 'old-branch' });
      }),
      http.get(`${API}/repos/octo/beta`, () => HttpResponse.json({ ...octo.repos![1], default_branch: 'new-branch' })),
    );
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewRepositories);
    await user.click(screen.getByRole('button', { name: `${t.repoDetails}: alpha` }));
    await waitFor(() => expect(requested).toHaveBeenCalled());
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: t.cancelBtn }));
    await user.click(screen.getByRole('button', { name: `${t.repoDetails}: beta` }));
    expect(await screen.findByText('new-branch')).toBeInTheDocument();
    release();
    await act(() => Promise.resolve());
    expect(screen.queryByText('old-branch')).not.toBeInTheDocument();
  });

  it('shows an individual repository failure without clearing analysis and allows retry', async () => {
    serve(octo);
    let attempts = 0;
    server.use(http.get(`${API}/repos/octo/alpha`, () => ++attempts === 1
      ? HttpResponse.json({}, { status: 404 })
      : HttpResponse.json({ ...octo.repos![0], default_branch: 'main' })));
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewRepositories);
    await user.click(screen.getByRole('button', { name: `${t.repoDetails}: alpha` }));
    const dialog = within(await screen.findByRole('dialog'));
    expect(await dialog.findByText(t.repoDetailsUnavailable)).toBeInTheDocument();
    await user.click(dialog.getByRole('button', { name: t.repoDetailsRetry }));
    expect(await dialog.findByText('main')).toBeInTheDocument();
  });

  it('checks README and license only after a click, and shows each result on its own', async () => {
    serve(octo);
    const asked: string[] = [];
    let licenseStatus = 403;
    server.use(
      http.get(`${API}/repos/octo/alpha`, () => HttpResponse.json({ ...octo.repos![0], default_branch: 'main', archived: false, disabled: false, pushed_at: new Date(Date.now() - 100 * 86_400_000).toISOString() })),
      http.get(`${API}/repos/octo/alpha/:file`, ({ params }) => {
        asked.push(String(params.file));
        if (params.file === 'readme') return HttpResponse.json({ name: 'README.md', size: 2500, encoding: 'base64', content: btoa('# <img src=x>\n## Use\n') });
        return HttpResponse.json({ license: { spdx_id: 'NOASSERTION', name: 'Other' } }, { status: licenseStatus });
      }),
    );
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewRepositories);
    await user.click(screen.getByRole('button', { name: `${t.repoDetails}: alpha` }));
    const dialog = within(await screen.findByRole('dialog'));
    const check = await dialog.findByRole('button', { name: t.evidenceCheck });
    const checks = () => within(dialog.getByRole('list', { name: t.healthTitle })).getAllByRole('listitem').map(({ lastElementChild }) => lastElementChild?.textContent);
    expect(checks()).toEqual([t.healthMet, t.healthMet, t.unknown, t.unknown]);
    expect(dialog.getAllByText(t.healthNotChecked)).toHaveLength(2);
    expect(asked).toEqual([]);
    await user.click(check);
    expect(await dialog.findByText(t.evidenceOutline('2.5 kB', '2', '0'))).toBeInTheDocument();
    expect(dialog.getByRole('alert')).toHaveTextContent(t.errForbiddenMsg);
    expect(check).toHaveFocus();
    // The refused request leaves its check unknown, so there is no total.
    expect(checks()).toEqual([t.healthMet, t.healthMet, t.healthMet, t.unknown]);
    expect(dialog.getByText(t.healthNoTotal)).toBeInTheDocument();
    licenseStatus = 200;
    await user.click(check);
    expect(await dialog.findByText(t.evidenceUnrecognized)).toBeInTheDocument();
    expect(dialog.queryByRole('alert')).not.toBeInTheDocument();
    expect(dialog.getByText(t.healthTotal('4', '4'))).toBeInTheDocument();
    await user.selectOptions(dialog.getByRole('combobox', { name: t.healthThreshold }), '90');
    expect(checks()).toEqual([t.healthMet, t.healthUnmet, t.healthMet, t.healthMet]);
    expect(dialog.getByText(t.healthTotal('3', '4'))).toBeInTheDocument();
    expect(asked.sort()).toEqual(['license', 'license', 'readme', 'readme']);
    expect(dialog.queryByRole('img')).not.toBeInTheDocument();
  });

  it('filters users and repositories', async () => {
    serve({ ...octo, following: [makeUser(3, 'cid'), makeUser(4, 'dora')] });
    render(<App />);
    const user = await analyze('octo');
    await user.type(await screen.findByRole('searchbox', { name: t.searchPlaceholder }), 'dor');
    expect(networkList(t.tabUnfollowers)).toEqual(['dora']);
    expect(screen.getByText(t.accountsShown('1', '2'))).toBeInTheDocument();
    await openView(user, t.viewRepositories);
    await user.type(screen.getByRole('searchbox', { name: t.repoSearchPlaceholder }), 'nothing');
    expect(screen.getByText(t.noReposTitle)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: t.clearFilters }));
    await user.selectOptions(screen.getByRole('combobox', { name: t.minStarsFilterLabel }), '10');
    expect(screen.queryByText('alpha')).not.toBeInTheDocument();
    expect(screen.getByText('beta')).toBeInTheDocument();
  });

  it('explains an unknown user, in whatever language is active', async () => {
    serve(octo);
    render(<App />);
    const user = await analyze('ghost');
    expect(await screen.findByRole('alert')).toHaveTextContent(t.errUserNotFoundMsg('ghost'));
    await user.click(screen.getByRole('button', { name: t.settingsTitle }));
    await user.click(screen.getByRole('button', { name: /Deutsch/ }));
    expect(screen.getByRole('alert')).toHaveTextContent(translations.de.errUserNotFoundTitle);
    expect(document.documentElement.lang).toBe('de');
  });

  it.each([
    [401, {}, t.errUnauthorizedTitle],
    [403, {}, t.errForbiddenTitle],
    [422, {}, t.errGenericTitle],
  ])('maps HTTP %i to its own message', async (status, headers, title) => {
    server.use(http.get(`${API}/users/:login`, () => HttpResponse.json({}, { status, headers })));
    render(<App />);
    await analyze('octo');
    expect(await screen.findByRole('alert')).toHaveTextContent(title);
  });

  it('offers a token on a rate limit and retries with it', async () => {
    const authorization: (string | null)[] = [];
    serve(octo);
    server.use(
      http.get(`${API}/users/octo`, ({ request }) => {
        authorization.push(request.headers.get('authorization'));
        return authorization.length === 1 ? HttpResponse.json({}, { status: 403, headers: quotaHeaders(0) }) : undefined;
      }),
    );
    render(<App />);
    const user = await analyze('octo');
    const banner = await screen.findByRole('alert');
    expect(banner).toHaveTextContent(t.rateLimitCountdownTitle);
    await user.type(within(banner).getByLabelText(t.patLabel), 'ghp_memoryonly');
    await user.click(within(banner).getByRole('button', { name: t.rateLimitApplyPat }));
    expect(await screen.findByRole('list', { name: t.tabUnfollowers })).toBeInTheDocument();
    expect(authorization).toEqual([null, 'Bearer ghp_memoryonly']);
    expect(JSON.stringify({ ...localStorage })).not.toContain('memoryonly');
  });

  it('never lets a slow, older analysis replace a newer one', async () => {
    let releaseSlow = (): void => {};
    const gate = new Promise<void>((resolve) => (releaseSlow = resolve));
    serve(octo);
    server.use(
      http.get(`${API}/users/slow`, async () => {
        await gate;
        return HttpResponse.json({ ...makeUser(5, 'slow'), followers: 0, following: 0, public_repos: 0 });
      }),
    );
    render(<App />);
    const user = await analyze('slow');
    await user.click(await screen.findByRole('button', { name: t.cancelBtn }));
    await analyze('octo');
    expect(await screen.findByText('@octo', { selector: 'span' })).toBeInTheDocument();
    releaseSlow();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(screen.queryByText('@slow')).not.toBeInTheDocument();
    expect(screen.getByRole('list', { name: t.tabUnfollowers })).toBeInTheDocument();
  });
});

describe('messages', () => {
  const announced = (): string => screen.getAllByRole('status')[0].textContent!;

  it('announces the start and the end of an analysis, but not every page', async () => {
    serve({ ...octo, followers: makeUsers(1, 450) });
    render(<App />);
    const heard = new Set<string>();
    const observer = new MutationObserver(() => heard.add(announced()));
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    await analyze('octo');
    await waitFor(() => expect(announced()).toBe(t.analysisReady('octo')));
    observer.disconnect();
    expect([...heard].filter(Boolean)).toEqual([t.analysisStarted('octo'), t.analysisReady('octo')]);
  });

  it('offers another try after an error that can pass', async () => {
    server.use(http.get(`${API}/users/octo`, () => HttpResponse.text('not JSON')));
    render(<App />);
    const user = await analyze('octo');
    expect(await screen.findByRole('alert')).toHaveTextContent(t.errGenericTitle);
    server.resetHandlers();
    serve(octo);
    await user.click(screen.getByRole('button', { name: t.rateLimitRetryBtn }));
    expect(await screen.findByRole('list', { name: t.tabUnfollowers })).toBeInTheDocument();
  });

  it('does not offer another try for an unknown user', async () => {
    server.use(http.get(`${API}/users/ghost`, () => new HttpResponse(null, { status: 404 })));
    render(<App />);
    await analyze('ghost');
    expect(await screen.findByRole('alert')).toHaveTextContent(t.errUserNotFoundTitle);
    expect(screen.queryByRole('button', { name: t.rateLimitRetryBtn })).not.toBeInTheDocument();
  });
});

describe('controls', () => {
  it('exports the visible rows with the right name and type', async () => {
    const blobs: Blob[] = [];
    URL.createObjectURL = vi.fn((blob: Blob) => `blob:${blobs.push(blob)}`);
    URL.revokeObjectURL = vi.fn();
    const names: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      names.push(this.download);
    });
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await screen.findByRole('list', { name: t.tabUnfollowers });
    const exportBoth = async () => {
      for (const button of screen.getAllByRole('button', { name: /^(CSV|MD)$/ })) await user.click(button);
    };
    await exportBoth();
    // The anchor clicks of exports are mocked above, so this one needs the address instead.
    act(() => window.history.pushState(null, '', '#/octo/repositories'));
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));
    await exportBoth();
    expect(names).toEqual(['whodisgit-not-following-back-octo.csv', 'whodisgit-not-following-back-octo.md', 'whodisgit-repos-octo.csv', 'whodisgit-repos-octo.md']);
    expect(blobs[0].type).toBe('text/csv;charset=utf-8');
  });

  it('copies a username and confirms it', async () => {
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await user.click(await screen.findByRole('button', { name: `${t.copyUsername}: cid` }));
    expect(await navigator.clipboard.readText()).toBe('cid');
  });

  it('sorts users and repositories', async () => {
    serve({ ...octo, following: [makeUser(3, 'cid'), makeUser(4, 'dora')] });
    render(<App />);
    const user = await analyze('octo');
    await user.click(await screen.findByRole('button', { name: t.sortAsc }));
    expect(networkList(t.tabUnfollowers)).toEqual(['dora', 'cid']);
    await openView(user, t.viewRepositories);
    const repoNames = () => screen.getAllByRole('link', { name: /^(alpha|beta)$/ }).map((link) => link.textContent);
    expect(repoNames()).toEqual(['beta', 'alpha']);
    expect(screen.getByRole('columnheader', { name: t.columnStars })).toHaveAttribute('aria-sort', 'descending');
    await user.selectOptions(screen.getByRole('combobox', { name: t.sortLabel }), 'name');
    expect(repoNames()).toEqual(['alpha', 'beta']);
    expect(screen.getByRole('columnheader', { name: t.columnName })).toHaveAttribute('aria-sort', 'ascending');
  });

  it('shows the first 100 repositories until asked for all', async () => {
    serve({ ...octo, repos: Array.from({ length: 130 }, (_, index) => makeRepo(index + 1)) });
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewRepositories);
    expect(screen.getAllByRole('row')).toHaveLength(101);
    await user.click(screen.getByRole('button', { name: t.showAllRepos('130') }));
    expect(screen.getAllByRole('row')).toHaveLength(131);
  });

  it('keeps only nearby accounts of a long list in the document, and tells its size', async () => {
    serve({ ...octo, following: makeUsers(1000, 900) });
    render(<App />);
    await analyze('octo');
    const items = within(await screen.findByRole('list', { name: t.tabUnfollowers })).getAllByRole('listitem');
    expect(items.length).toBeLessThan(100);
    expect(items[0]).toHaveAttribute('aria-setsize', '900');
    expect(items[1]).toHaveAttribute('aria-posinset', '2');
  });

  it('switches and remembers the theme', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: t.settingsTitle }));
    await user.click(screen.getByRole('button', { name: t.themeDark }));
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('whodisgit_theme')).toBe('dark');
    await user.click(screen.getByRole('button', { name: t.themeLight }));
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('follows the system theme until one is chosen, and again when asked to', async () => {
    const query = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() };
    window.matchMedia = vi.fn().mockReturnValue(query);
    const setSystemDark = (matches: boolean): void => {
      query.matches = matches;
      act(() => query.addEventListener.mock.calls.forEach(([, onChange]) => onChange()));
    };
    render(<App />);
    setSystemDark(true);
    expect(document.documentElement).toHaveClass('dark');
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: t.settingsTitle }));
    expect(screen.getByRole('button', { name: t.themeSystem })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: t.themeLight }));
    expect(document.documentElement).not.toHaveClass('dark');
    await user.click(screen.getByRole('button', { name: t.themeSystem }));
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('whodisgit_theme')).toBeNull();
  });

  it('writes numbers in the chosen language', async () => {
    localStorage.setItem('whodisgit_lang', 'de');
    serve({ ...octo, repos: [makeRepo(1, { name: 'alpha', stargazers_count: 43210 })] });
    render(<App />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(new RegExp(translations.de.usernameLabel)), 'octo');
    await user.click(screen.getByRole('button', { name: translations.de.analyzeBtn }));
    await openView(user, translations.de.viewRepositories);
    expect((await screen.findAllByText('43.210')).length).toBe(2);
  });
});

describe('incomplete data', () => {
  it('withholds relationships it cannot prove and stores no baseline', async () => {
    serve({ ...octo, remaining: 58, profile: { followers: 100_000 } });
    render(<App />);
    await analyze('octo');
    expect(await screen.findByText(t.relationUnavailable)).toBeInTheDocument();
    expect(screen.getAllByText(t.partialTitle).length).toBeGreaterThan(0);
    expect(tab(t.tabUnfollowers)).toHaveTextContent(t.unknown);
    // Requests were left, so the page must not claim that the limit is used up.
    expect(screen.getByText(t.quotaSavedText('1,002', '58'))).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument(); // Nothing that interrupts, because there is a result.
    expect(screen.queryByText(t.rateLimitCountdownTitle)).not.toBeInTheDocument();
    await openView(userEvent.setup(), t.viewChanges);
    expect(screen.getByText(t.snapshotSkippedPartial)).toBeInTheDocument();
    expect(Object.keys(localStorage).filter((key) => key.includes('snapshot'))).toEqual([]);
  });

  it('shows unknown repository totals when no repository page was available', async () => {
    serve(octo);
    server.use(http.get(`${API}/users/octo/repos`, () => HttpResponse.json({}, { status: 422 })));
    render(<App />);
    await openView(await analyze('octo'), t.viewRepositories);
    expect((await screen.findAllByText(t.unknown)).length).toBe(4);
    expect(screen.getByText(t.reposNotLoaded)).toBeInTheDocument();
  });

  it('still shows results when the browser cannot store the baseline', async () => {
    serve(octo);
    render(<App />);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('', 'QuotaExceededError');
    });
    const user = await analyze('octo');
    expect(await screen.findByRole('list', { name: t.tabUnfollowers })).toBeInTheDocument();
    await openView(user, t.viewChanges);
    expect(screen.getByText(t.storageFailed)).toBeInTheDocument();
  });
});

describe('history', () => {
  it('reports a lost follower but not a renamed one, and updates the baseline on request', async () => {
    serve(octo);
    render(<App />);
    await openView(await analyze('octo'), t.viewChanges);
    expect(screen.getByText(t.baselineFirstTitle)).toBeInTheDocument();

    serve({ ...octo, followers: [makeUser(1, 'ann-renamed')] });
    const user = await analyze('octo');
    await openView(user, t.viewChanges);
    expect(networkList(t.snapshotTabLost)).toEqual(['bob']);
    await user.click(screen.getByRole('button', { name: t.snapshotSaveBaseline }));
    expect(screen.getByText(t.snapshotBaselineSaved)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('whodisgit_snapshot_v2_9')!).followers).toEqual([{ id: 1, login: 'ann-renamed' }]);
  });

  it('warns when comparing with a baseline from an older release', async () => {
    localStorage.setItem(
      'whodisgit_snapshot_octo',
      JSON.stringify({ timestamp: '2025-01-01T00:00:00Z', username: 'octo', followers: makeUsers(50, 1), following: [] }),
    );
    serve(octo);
    render(<App />);
    await openView(await analyze('octo'), t.viewChanges);
    expect(await screen.findByText(t.snapshotUnverified)).toBeInTheDocument();
  });
});

describe('links and raw mode', () => {
  it('runs a username deep link under StrictMode and ignores its token', async () => {
    window.history.replaceState({}, '', '/?username=octo&pat=ghp_leaked');
    expect(scrubCredentialUrl()).toBe(true);
    expect(window.location.search).toBe('?username=octo');
    expect(scrubCredentialUrl()).toBe(false);
    const authorization: (string | null)[] = [];
    serve(octo);
    server.use(
      http.get(`${API}/*`, ({ request }) => {
        authorization.push(request.headers.get('authorization'));
      }),
    );
    render(
      <StrictMode>
        <App startupNotices={['credential_link', 'legacy_token']} />
      </StrictMode>,
    );
    expect(await screen.findByRole('list', { name: t.tabUnfollowers })).toBeInTheDocument();
    expect(new Set(authorization)).toEqual(new Set([null]));
    await userEvent.click(within(screen.getByText(t.credentialLinkIgnored).closest('[role=status]') as HTMLElement).getByRole('button'));
    expect(screen.queryByText(t.credentialLinkIgnored)).not.toBeInTheDocument();
    expect(screen.getByText(t.legacyTokenRemoved)).toBeInTheDocument();
  });

  it('parses alternate parameter spellings', () => {
    expect(readUrlState('?user=a&raw=true')).toEqual({ username: 'a', raw: true });
    expect(readUrlState('')).toEqual({ username: '', raw: false });
  });

  it('renders raw JSON with completeness, then switches to the dashboard', async () => {
    window.history.replaceState({}, '', '/?username=octo&raw=1');
    serve(octo);
    render(<App />);
    const read = () => JSON.parse(document.querySelector('pre')!.textContent!);
    expect(read().status).toBe('loading');
    await waitFor(() => expect(read().status).toBe('success'));
    expect(read()).toMatchObject({ metrics: { unfollowersCount: 1, totalStars: 43 }, datasets: { followers: { status: 'complete' } } });
    await userEvent.click(screen.getByRole('button', { name: /Dashboard/ }));
    expect(await screen.findByRole('list', { name: t.tabUnfollowers })).toBeInTheDocument();
    expect(window.location.search).toBe('?username=octo');
  });

  it('reports missing optional repository facts as null without changing the row keys', async () => {
    window.history.replaceState({}, '', '/?username=octo&raw=1');
    serve({ ...octo, repos: [makeRepo(1, { forks_count: undefined, fork: undefined, archived: undefined, created_at: undefined })], profile: { public_gists: undefined } });
    render(<App />);
    const read = () => JSON.parse(document.querySelector('pre')!.textContent!);
    await waitFor(() => expect(read().status).toBe('success'));
    expect(read()).toMatchObject({ user: { public_gists: null }, metrics: { totalForks: null, sourcesCount: null, forksCount: null }, repos: [{ forks_count: null, fork: null, archived: null, created_at: null }] });
  });

  it('reports idle and error states in raw mode', async () => {
    window.history.replaceState({}, '', '/?raw=1');
    const { unmount } = render(<App />);
    expect(document.querySelector('pre')).toHaveTextContent('"idle"');
    unmount();
    window.history.replaceState({}, '', '/?raw=1&username=ghost');
    serve(octo);
    render(<App />);
    await waitFor(() => expect(document.querySelector('pre')).toHaveTextContent('"not_found"'));
  });
});

describe('network figure', () => {
  const figure = () => document.querySelector('svg[role="img"]')!;

  it('describes the figure, and shows an account from the list in it', async () => {
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    expect(await screen.findByRole('img', { name: t.networkFigureAlt(t.discFollowers('2'), t.discFollowing('2'), '1') })).toBeInTheDocument();
    expect(screen.getByText(t.figureHint)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: `${t.showInFigure}: cid` }));
    expect(screen.getByText(t.relationFollowingShort)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: `${t.showInFigure}: cid` })).toHaveAttribute('aria-pressed', 'true');
    expect(within(figure() as unknown as HTMLElement).getByText('cid')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: t.closeBtn }));
    expect(screen.getByText(t.figureHint)).toBeInTheDocument();
  });

  it('finds a mutual account from either full list', async () => {
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await screen.findByRole('list', { name: t.tabUnfollowers });
    for (const group of [t.tabFollowers, t.tabFollowing]) {
      await user.click(tab(group));
      await user.click(screen.getByRole('button', { name: `${t.showInFigure}: bob` }));
      expect(screen.getAllByText(t.relationMutualText).length).toBeGreaterThan(0);
      expect(screen.getByRole('button', { name: `${t.showInFigure}: bob` })).toHaveAttribute('aria-pressed', 'true');
      await user.click(screen.getByRole('button', { name: t.closeBtn }));
    }
  });

  it('keeps the discs apart when a list is incomplete', async () => {
    serve({ ...octo, remaining: 58, profile: { followers: 100_000 } });
    render(<App />);
    await analyze('octo');
    expect(await screen.findByRole('img', { name: t.figureApartAlt(t.discFollowers('100,000'), t.discFollowing('2')) })).toBeInTheDocument();
    expect(screen.getByText(t.figureApartHint)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: new RegExp(`^${t.showInFigure}`) })).not.toBeInTheDocument();
  });

  it('draws nothing for a profile without follows', async () => {
    serve({ ...octo, followers: [], following: [] });
    render(<App />);
    await analyze('octo');
    expect(await screen.findByText(t.noUsersMsgTab)).toBeInTheDocument();
    expect(figure()).toBeNull();
  });
});

describe('addresses', () => {
  const goBack = async () => {
    window.history.back();
    await waitFor(() => undefined);
  };

  it('gives every view an address, and follows back and forward', async () => {
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewRepositories);
    expect(window.location.hash).toBe('#/octo/repositories');
    expect(document.title).toBe(`octo: ${t.viewRepositories} | WhoDisGit`);
    await goBack();
    expect(await screen.findByRole('list', { name: t.tabUnfollowers })).toBeInTheDocument();
    await goBack();
    expect(await screen.findByRole('heading', { level: 1, name: t.landingTitle })).toBeInTheDocument();
  });

  it('opens a view directly and runs its analysis once', async () => {
    window.history.replaceState({}, '', '/#/octo/repositories');
    const log: string[] = [];
    serve(octo, log);
    render(<App />);
    expect(await screen.findByRole('table', { name: t.viewRepositories })).toBeInTheDocument();
    await openView(userEvent.setup(), t.viewNetwork);
    expect(log.filter((entry) => entry === 'profile')).toHaveLength(1);
  });

  it('opens the demo from its address without storing it', async () => {
    window.history.replaceState({}, '', '/#demo/changes');
    render(<App />);
    expect(await screen.findByRole('list', { name: t.snapshotTabLost })).toBeInTheDocument();
    expect(Object.keys(localStorage)).toEqual(['whodisgit_lang']);
  });

  it('moves focus to the result, so that keyboard users continue there', async () => {
    serve(octo);
    render(<App />);
    await analyze('octo');
    await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: 'octo' })).toHaveFocus());
  });
});

describe('comparison', () => {
  const profiles: Record<string, { id: number; followers: number; stars: number }> = { octo: { id: 1, followers: 5, stars: 40 }, hub: { id: 2, followers: 7, stars: 3 } };
  const serveBoth = (asked: string[] = [], tokens: (string | null)[] = []): void =>
    server.use(
      http.get(`${API}/users/:login`, ({ params, request }) => {
        const login = String(params.login);
        asked.push(login);
        tokens.push(request.headers.get('Authorization'));
        const found = profiles[login];
        if (!found) return HttpResponse.json({}, { status: 404, headers: quotaHeaders(4000) });
        return HttpResponse.json({ ...makeUser(found.id, login), followers: found.followers, following: 0, public_repos: 1 }, { headers: quotaHeaders(4000) });
      }),
      http.get(`${API}/users/:login/repos`, ({ params }) => HttpResponse.json([makeRepo(profiles[String(params.login)].id, { language: 'TypeScript', stargazers_count: profiles[String(params.login)].stars })], { headers: quotaHeaders(4000) })),
    );
  const side = (name: string) => within(screen.getByRole('region', { name }));
  /** The two values of one measure. */
  const values = async (label: string) => within((await screen.findByRole('rowheader', { name: label })).closest('tr')!).getAllByRole('cell').map((cell) => cell.textContent);

  it('opens from a link and shows both sides', async () => {
    const asked: string[] = [];
    serveBoth(asked);
    window.history.replaceState({}, '', '/#compare/octo/hub');
    render(<App />);
    await waitFor(async () => expect(await values(t.metricFollowers)).toEqual(['5', '7']));
    expect(await values(t.metricTotalStars)).toEqual(['40', '3']);
    expect(await values('TypeScript')).toEqual(['1 (100%)', '1 (100%)']);
    expect(screen.queryByText(t.compareSame)).not.toBeInTheDocument();
    expect(new Set(asked)).toEqual(new Set(['octo', 'hub']));
    expect(document.title).toBe('octo, hub | WhoDisGit');
    expect(localStorage.getItem('whodisgit_recent')).toBeNull();
  });

  it('shows a failure on its own side and reads only that side again', async () => {
    const asked: string[] = [];
    const tokens: (string | null)[] = [];
    serveBoth(asked, tokens);
    window.history.replaceState({}, '', '/#compare/octo/nobody');
    render(<App />);
    expect(await side('nobody').findByRole('alert')).toHaveTextContent(t.errUserNotFoundTitle);
    // The missing side is unknown, not zero.
    expect(await values(t.metricTotalStars)).toEqual(['40', '—']);
    expect(await values('TypeScript')).toEqual(['1 (100%)', '—']);
    asked.length = 0;
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: t.landingOptions }));
    await user.type(screen.getByLabelText(/Personal Access Token/), 'session-token');
    expect(asked).toEqual([]); // Typing a token sends nothing.
    profiles.nobody = { id: 3, followers: 9, stars: 1 };
    await user.click(screen.getByRole('button', { name: `${t.repoDetailsRetry}: nobody` }));
    await waitFor(async () => expect(await values(t.metricFollowers)).toEqual(['5', '9']));
    delete profiles.nobody;
    expect(asked).toEqual(['nobody']);
    expect(tokens.at(-1)).toBe('Bearer session-token');
    expect(window.location.href).not.toContain('session-token');
  });

  it('cancels one side and keeps the other', async () => {
    serveBoth();
    server.use(http.get(`${API}/users/hub`, () => new Promise<never>(() => {})));
    window.history.replaceState({}, '', '/#compare/octo/hub');
    render(<App />);
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: `${t.cancelBtn}: hub` }));
    expect(side('hub').getByText(t.compareCancelled)).toBeInTheDocument();
    expect(await values(t.metricTotalStars)).toEqual(['40', '—']);
  });

  it('takes names from the form, and follows the back button', async () => {
    serveBoth();
    window.history.replaceState({}, '', '/#compare/octo');
    render(<App />);
    const user = userEvent.setup();
    const second = await screen.findByLabelText(t.compareSecond);
    expect(screen.getByLabelText(t.compareFirst)).toHaveValue('octo');
    await user.click(screen.getByRole('button', { name: t.compareBtn }));
    expect(screen.getByRole('alert')).toHaveTextContent(t.errMissingUsernameMsg);
    await user.type(second, ' @hub ');
    await user.click(screen.getByRole('button', { name: t.compareBtn }));
    expect(window.location.hash).toBe('#compare/octo/hub');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await waitFor(async () => expect(await values(t.metricTotalStars)).toEqual(['40', '3']));
    act(() => {
      window.history.replaceState({}, '', '/#compare/hub/octo');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.getByLabelText(t.compareFirst)).toHaveValue('hub');
    await waitFor(async () => expect(await values(t.metricTotalStars)).toEqual(['3', '40']));
  });

  it('says when both names are the same account', async () => {
    serveBoth();
    window.history.replaceState({}, '', '/#compare/octo/octo');
    render(<App />);
    expect(await screen.findByText(t.compareSame)).toBeInTheDocument();
    expect(await values(t.metricTotalStars)).toEqual(['40', '40']);
  });

  it('shows incomplete and missing values as such', async () => {
    serveBoth();
    server.use(
      http.get(`${API}/users/octo`, () => HttpResponse.json({ ...makeUser(1, 'octo'), followers: 5, following: 0, public_repos: 3, created_at: '2015-06-01T00:00:00Z' }, { headers: quotaHeaders(4000) })),
      http.get(`${API}/users/hub/repos`, () => HttpResponse.json({}, { status: 404, headers: quotaHeaders(4000) })),
    );
    window.history.replaceState({}, '', '/#compare/octo/hub');
    render(<App />);
    await waitFor(() => expect(screen.getAllByText(t.partialTitle)).toHaveLength(2));
    expect(await values(t.metricTotalStars)).toEqual(['≥ 40', '—']);
    expect(await values('TypeScript')).toEqual(['≥ 1', '—']);
    expect(await values(t.metricRepos)).toEqual(['3', '1']);
    expect((await values(t.metricMemberSince))[0]).toContain('2015');
    expect(await values(t.metricGists)).toEqual(['—', '—']);
  });

  it('copies a link with nothing but the names', async () => {
    serveBoth();
    window.history.replaceState({}, '', '/?utm=x#compare/octo/hub');
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole('button', { name: t.compareCopy }));
    expect(await screen.findByText(t.compareCopied)).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe(`${window.location.origin}/#compare/octo/hub`);
  });
});

describe('profile evidence', () => {
  it('ranks repositories by the chosen value and scope, and lists public fields', async () => {
    const repos = [
      makeRepo(1, { name: 'popular', stargazers_count: 50, forks_count: 1, pushed_at: '2024-01-01T00:00:00Z' }),
      makeRepo(2, { name: 'recent', stargazers_count: 5, forks_count: 9, pushed_at: '2026-01-01T00:00:00Z' }),
      makeRepo(3, { name: 'a-fork', stargazers_count: 90, forks_count: undefined, fork: true }),
    ];
    serve({ ...octo, repos, profile: { bio: 'Hello', location: null } });
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewProfile);
    const ranking = () => within(screen.getByRole('list', { name: t.bestTitle })).getAllByRole('listitem').map(({ textContent }) => textContent);
    expect(ranking()).toEqual(['1.popular50', '2.recent5']);
    expect(screen.queryByText(t.bestIncomplete)).not.toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: t.bestForks }));
    expect(ranking()).toEqual([`1.a-fork${t.forkBadge}90`, '2.popular50', '3.recent5']);
    await user.selectOptions(screen.getByRole('combobox', { name: t.sortLabel }), t.repoLastPush);
    expect(ranking()).toEqual(['1.recentJan 1, 2026', '2.popularJan 1, 2024']);
    expect(screen.getByText(t.bestIncomplete)).toBeInTheDocument();

    const fields = within(screen.getByRole('list', { name: t.checklistTitle })).getAllByRole('listitem').map(({ textContent }) => textContent);
    expect(fields).toEqual([`${t.columnName}${t.checklistEmpty}`, `${t.checklistBio}${t.checklistPublic}`, `${t.profileLocation}${t.checklistEmpty}`, `${t.profileCompany}${t.unknown}`, `${t.profileWebsite}${t.unknown}`]);
    expect(screen.getByRole('list', { name: t.milestoneTitle })).toHaveTextContent(`${t.metricTotalStars} 100+`);
  });
});

describe('privacy', () => {
  it('contacts the chart provider only after consent', async () => {
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewProfile);
    const button = await screen.findByRole('button', { name: t.chartLoad });
    expect(document.querySelector('img[src*="rshah"]')).toBeNull();
    await user.click(button);
    expect(document.querySelector('img[src*="rshah"]')).toHaveAttribute('src', 'https://ghchart.rshah.org/7C715B/octo');
  });

  it('remembers only the username', async () => {
    serve(octo);
    render(<App />);
    await userEvent.click(screen.getByRole('checkbox'));
    const user = await analyze('octo', 'ghp_neverstored');
    await screen.findByRole('list', { name: t.tabUnfollowers });
    expect(localStorage.getItem('whodisgit_username')).toBe('octo');
    expect(JSON.stringify({ ...localStorage })).not.toContain('neverstored');
    await user.click(screen.getByRole('button', { name: t.landingOptions }));
    expect(screen.getByLabelText(/Personal Access Token/)).toHaveValue('ghp_neverstored');
    await user.click(screen.getByRole('checkbox'));
    expect(localStorage.getItem('whodisgit_username')).toBeNull();
    await user.click(screen.getByRole('button', { name: t.removeRecent('octo') }));
    expect(screen.queryByRole('button', { name: '@octo' })).not.toBeInTheDocument();
  });
});

describe('local data', () => {
  const valid = { version: 2 as const, userId: 9, login: 'octo', capturedAt: '2026-01-01T00:00:00.000Z', completeness: 'complete' as const, followers: [], following: [] };
  const openSettings = async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: t.settingsTitle }));
    return { user, dialog: within(screen.getByRole('dialog')), input: document.querySelector<HTMLInputElement>('input[type=file]')! };
  };

  it('imports valid snapshots and rejects hostile or huge files', async () => {
    const { user, dialog, input } = await openSettings();
    await user.upload(input, new File(['{"format":"whodisgit-snapshots","snapshots":[{}]}'], 'bad.json', { type: 'application/json' }));
    expect(await dialog.findByText(t.importInvalid)).toBeInTheDocument();
    const huge = new File(['x'], 'huge.json', { type: 'application/json' });
    Object.defineProperty(huge, 'size', { value: 30 * 1024 * 1024 });
    await user.upload(input, huge);
    expect(await dialog.findByText(t.importTooLarge)).toBeInTheDocument();
    expect(dialog.getByRole('button', { name: t.exportSnapshots })).toBeDisabled();
    await user.upload(input, new File([serializeSnapshots([valid])], 'ok.json', { type: 'application/json' }));
    expect(await dialog.findByText(t.importSucceeded(1))).toBeInTheDocument();
    expect(dialog.getByRole('button', { name: t.exportSnapshots })).toBeEnabled();
  });

  it('deletes everything only after confirmation', async () => {
    localStorage.setItem('whodisgit_recent', '["octo"]');
    const { user, dialog } = await openSettings();
    await user.click(dialog.getByRole('button', { name: t.deleteLocalData }));
    await user.click(dialog.getByRole('button', { name: t.cancelBtn }));
    expect(localStorage.length).toBeGreaterThan(0);
    await user.click(dialog.getByRole('button', { name: t.deleteLocalData }));
    await user.click(within(dialog.getByRole('alert')).getByRole('button', { name: t.deleteLocalData }));
    expect(localStorage.length).toBe(0);
  });
});

it('never offers to store the demo, and returns to a clean start page', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getAllByRole('button', { name: t.openDemo })[0]);
  await openView(user, t.viewChanges);
  expect(screen.getByText(t.demoNotice)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: t.snapshotSaveBaseline })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: t.historySave })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: t.snapshotBaselineSaved })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /WhoDisGit/ }));
  expect(screen.getByRole('heading', { level: 1, name: t.landingTitle })).toBeInTheDocument();
});

it('highlights one relation at a time on the start page', async () => {
  const user = userEvent.setup();
  render(<App />);
  const relation = screen.getByRole('button', { name: new RegExp(t.relationFansText) });
  await user.click(relation);
  expect(relation).toHaveAttribute('aria-pressed', 'true');
  await user.click(relation);
  expect(relation).toHaveAttribute('aria-pressed', 'false');
});

it('rate limit fixture resets in the future', () => {
  expect(RESET_AT * 1000).toBeGreaterThan(Date.now());
});

describe('explicit observation history', () => {
  beforeEach(async () => {
    const { IDBFactory } = await import('fake-indexeddb');
    vi.stubGlobal('indexedDB', new IDBFactory());
  });
  afterEach(() => vi.unstubAllGlobals());

  it('creates no history until explicitly requested, captures locally and retries idempotently', async () => {
    const { readHistory } = await import('../storage/historyDatabase');
    serve({ ...octo, profile: { bio: 'do-not-store-this-bio' } });
    render(<App />);
    const user = await analyze('octo', 'session-private-token');
    await openView(user, t.viewChanges);
    expect((await readHistory()).observations).toEqual([]);
    await user.click(screen.getByRole('button', { name: t.historySave }));
    expect(await screen.findByText(t.historySaved)).toBeInTheDocument();
    const data = await readHistory();
    expect(data.observations.find(({ origin }) => origin === 'live')).toMatchObject({
      subjectId: 9,
      profile: { followers: 2, following: 2, publicRepos: 2 },
      followers: { confidence: 'verified', items: [{ id: 1, login: 'ann' }, { id: 2, login: 'bob' }] },
      repos: { items: [expect.objectContaining({ id: 1, stars: 3 }), expect.objectContaining({ id: 2, stars: 40 })] },
    });
    expect(JSON.stringify(data)).not.toContain('session-private-token');
    expect(JSON.stringify(data)).not.toContain('do-not-store-this-bio');
    expect(JSON.stringify(data)).not.toContain('avatar_url');
    await user.click(screen.getByRole('button', { name: t.historySave }));
    await waitFor(() => expect(screen.getByRole('button', { name: t.historySave })).toBeEnabled());
    expect(await readHistory()).toEqual(data);
  });

  it('captures partial evidence without inventing complete network data', async () => {
    const { readHistory } = await import('../storage/historyDatabase');
    serve({ ...octo, profile: { followers: 3 } });
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewChanges);
    await user.click(screen.getByRole('button', { name: t.historySave }));
    await screen.findByText(t.historySaved);
    const data = await readHistory();
    expect(data.observations).toHaveLength(1);
    expect(data.observations[0].followers).toMatchObject({ confidence: 'unconfirmed', expectedCount: 3 });
  });

  it('reports a failed save without changing the current analysis', async () => {
    vi.stubGlobal('indexedDB', undefined);
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewChanges);
    await user.click(screen.getByRole('button', { name: t.historySave }));
    expect(await screen.findByText(t.storageFailed)).toBeInTheDocument();
    expect(screen.getByText(t.baselineFirstTitle)).toBeInTheDocument();
  });

  it('shows followers and followed accounts that changed between observations', async () => {
    const { historyObservation, writeHistory } = await import('../storage/historyOperations');
    const { demoAnalysis } = await import('../features/demo/demoProfile');
    const { createDataset } = await import('../domain/dataset');
    const at = (day: string, followerIds: number[], followingIds: number[], isComplete = true, repos = demoAnalysis.repos.items) => {
      const collectedAt = `2026-11-${day}T12:00:00.000Z`;
      const list = (ids: number[], reachedEnd = true) => createDataset({ items: ids.map((id) => makeUser(id)), reachedEnd, expectedCount: ids.length, collectedAt });
      return historyObservation({ ...demoAnalysis, profile: { ...demoAnalysis.profile, id: 9, login: 'octo' }, profileCollectedAt: collectedAt, followers: list(followerIds, isComplete), following: list(followingIds), repos: createDataset({ items: repos, reachedEnd: true, expectedCount: repos.length, collectedAt }) });
    };
    const [first, second, third] = demoAnalysis.repos.items;
    const observations = [
      at('01', [1, 2], [5], true, [first, second]),
      at('10', [1], [5], false, [first, second]),
      at('20', [2, 3], [6], true, [{ ...first, name: 'new-name', stargazers_count: first.stargazers_count + 3 }, third]),
    ];
    await writeHistory({ observations, baselines: [{ subjectId: 9, captureId: observations[0].captureId }] });
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewChanges);

    const timeline = await screen.findByRole('list', { name: t.historyChangesTitle });
    const [sinceBaseline, incomplete] = within(timeline).getAllByRole('button');
    expect(sinceBaseline).toHaveAttribute('aria-pressed', 'true');
    expect(sinceBaseline).toHaveTextContent(t.historySinceBaseline);
    expect(sinceBaseline).toHaveTextContent(/\(19 days\).*Followers: \+1 −1.*Following: \+1 −1/);
    const choose = async (label: string) => user.click(within(screen.getByRole('group', { name: new RegExp(`^${t.historyChangesTitle}`) })).getByRole('button', { name: (name) => name.startsWith(label) }));
    for (const [label, login] of [[t.snapshotTabGained, 'user3'], [t.snapshotTabLost, 'user1'], [t.historyNewlyFollowed, 'user6'], [t.historyNoLongerFollowed, 'user5']]) {
      await choose(label);
      expect(networkList(label)).toEqual([login]);
    }

    expect(sinceBaseline).toHaveTextContent(`${t.columnStars}: +3`);
    const repositories = within(screen.getByRole('list', { name: t.historyRepoTitle })).getAllByRole('listitem').map(({ textContent }) => textContent);
    expect(repositories).toHaveLength(3);
    expect(repositories[0]).toContain(`${third.name}${t.historyRepoNew}`);
    expect(repositories[1]).toContain(`${second.name}${t.historyRepoGone}`);
    expect(repositories[2]).toContain(`new-name${t.historyRepoRenamed(first.name)}`);
    expect(repositories[2]).toContain('(+3)');

    await user.click(within(timeline).getAllByRole('button')[2]);
    expect(screen.getByText(t.historyRepoNone)).toBeInTheDocument();

    // Any two observations: the list follows the choice, and the end always stays newer than the start.
    const [from, to] = [screen.getByRole('combobox', { name: t.historyCompareFrom }), screen.getByRole('combobox', { name: t.historyCompareTo })];
    await user.click(sinceBaseline);
    expect(from).toHaveValue(observations[0].captureId);
    await user.selectOptions(to, observations[1].captureId);
    expect(sinceBaseline).toHaveAttribute('aria-pressed', 'false');
    expect(within(timeline).getAllByRole('button')[2]).toHaveAttribute('aria-pressed', 'true');
    await user.selectOptions(from, observations[1].captureId);
    expect(to).toHaveValue(observations[2].captureId);
    expect(incomplete).toHaveAttribute('aria-pressed', 'true');

    // Days without an observation are named, and the change over them is not.
    const growth = () => within(screen.getByRole('table', { name: /^Followers/ })).getAllByRole('row').slice(1).map(({ textContent }) => textContent);
    expect(growth()).toHaveLength(4); // 1 November is a Sunday, so one week has no observation.
    await user.selectOptions(screen.getByRole('combobox', { name: t.growthPeriod }), t.growthDaily);
    expect(growth()).toEqual([expect.stringContaining('Nov 20, 2026'), t.growthGap('9 days'), expect.stringContaining('Nov 10, 2026'), t.growthGap('8 days'), expect.stringMatching(/Nov 1, 2026.*—$/)]);

    await user.click(incomplete);
    expect(incomplete).toHaveTextContent(`${t.metricFollowers}: ${t.unknown}`);
    expect(screen.getByText(t.historyChangesUnknown)).toBeInTheDocument();
    await choose(t.snapshotTabLost);
    expect(screen.getByText(t.relationUnavailable)).toBeInTheDocument();
  });

  it('shows in the profile what changed since an observation, with links to the details', async () => {
    const { historyObservation, writeHistory } = await import('../storage/historyOperations');
    const { demoAnalysis } = await import('../features/demo/demoProfile');
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewProfile);
    const followers = () => screen.getByRole('link', { name: t.metricFollowers }).closest('div')!;
    const now = Number(followers().querySelector('dd')!.textContent);
    expect(screen.queryByRole('link', { name: t.growthTitle })).not.toBeInTheDocument();
    await openView(user, t.viewNetwork);

    const earlier = historyObservation({ ...demoAnalysis, profile: { ...demoAnalysis.profile, id: 9, login: 'octo', followers: now + 4 }, profileCollectedAt: '2026-01-01T12:00:00.000Z', followers: { ...demoAnalysis.followers, items: [], expectedCount: now + 4, confidence: 'partial', reachedEnd: false, collectedAt: '2026-01-01T12:00:00.000Z' }, following: { ...demoAnalysis.following, collectedAt: '2026-01-01T12:00:00.000Z' }, repos: { ...demoAnalysis.repos, collectedAt: '2026-01-01T12:00:00.000Z' } });
    await writeHistory({ observations: [earlier], baselines: [] });
    await openView(user, t.viewProfile);
    expect(await screen.findByRole('link', { name: t.growthTitle })).toHaveAttribute('href', '#/octo/changes');
    expect(followers()).toHaveTextContent(`${now}−4`);
    expect(screen.getByRole('link', { name: t.metricTotalStars })).toHaveAttribute('href', '#/octo/repositories');
  });

  it('lists saved observations, pins a baseline and deletes by date', async () => {
    const { historyObservation, readSubjectHistory, writeHistory } = await import('../storage/historyOperations');
    const { demoAnalysis } = await import('../features/demo/demoProfile');
    const base = historyObservation({ ...demoAnalysis, profile: { ...demoAnalysis.profile, id: 9, login: 'octo' } });
    const observations = Array.from({ length: 12 }, (_, index) => ({ ...base, captureId: `c${index}`, capturedAt: `2027-01-${String(index + 10)}T12:00:00.000Z` }));
    await writeHistory({ observations, baselines: [{ subjectId: 9, captureId: 'c0' }] });
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewChanges);

    const list = await screen.findByRole('list', { name: t.historyListTitle });
    const rows = () => within(list).getAllByRole('listitem');
    expect(rows()).toHaveLength(12);
    expect(rows()[0].querySelector('time')).toHaveAttribute('datetime', '2027-01-21T12:00:00.000Z');
    expect(rows()[11]).toHaveTextContent(t.historyBaseline);

    await user.click(within(rows()[1]).getByRole('button', { name: new RegExp(`^${t.historyPin}`) }));
    await waitFor(async () => expect((await readSubjectHistory(9)).baselineId).toBe('c10'));

    // Nothing goes before it is confirmed.
    await user.click(within(rows()[0]).getByRole('button', { name: new RegExp(`^${t.historyDelete}`) }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: t.cancelBtn }));
    expect(rows()).toHaveLength(12);
    await user.click(within(rows()[1]).getByRole('button', { name: new RegExp(`^${t.historyDelete}`) }));
    expect(screen.getByRole('dialog')).toHaveTextContent(t.historyDeletesBaseline);
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: t.historyDelete }));
    expect(await screen.findByText(t.historyDeleted(1))).toBeInTheDocument();
    expect((await readSubjectHistory(9)).baselineId).toBeNull();

    await user.selectOptions(screen.getByRole('combobox', { name: t.historyKeepLabel }), '5');
    await user.click(screen.getByRole('button', { name: t.historyKeepBtn }));
    expect(screen.getByRole('dialog')).toHaveTextContent(t.historyDeleteText(6));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: t.historyDelete }));
    expect(await screen.findByText(t.historyDeleted(6))).toBeInTheDocument();
    expect((await readSubjectHistory(9)).observations.map(({ captureId }) => captureId).sort()).toEqual(['c11', 'c6', 'c7', 'c8', 'c9'].sort());
  });

  it('deletes the history of one account in the settings and updates the open list', async () => {
    const { readHistory, writeHistory } = await import('../storage/historyOperations');
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewChanges);
    await user.click(screen.getByRole('button', { name: t.historySave }));
    await screen.findByText(t.historySaved);
    const [own] = (await readHistory()).observations;
    await writeHistory({ observations: [{ ...own, subjectId: 77, login: 'someone-else' }], baselines: [] });

    await user.click(screen.getByRole('button', { name: t.settingsTitle }));
    await user.click(await screen.findByRole('button', { name: `${t.historyDelete}: @octo` }));
    const [, confirm] = screen.getAllByRole('dialog');
    await user.click(within(confirm).getByRole('button', { name: t.historyDelete }));
    expect(await screen.findByText(t.historyDeleted(1))).toBeInTheDocument();
    expect((await readHistory()).observations.map(({ login }) => login)).toEqual(['someone-else']);
    expect(await screen.findByText(t.historyEmpty)).toBeInTheDocument();
  });

  it('imports a versioned history file and deletes both local stores after confirmation', async () => {
    const { readHistory } = await import('../storage/historyDatabase');
    const { serializeHistory } = await import('../storage/historyFile');
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await openView(user, t.viewChanges);
    await user.click(screen.getByRole('button', { name: t.historySave }));
    await screen.findByText(t.historySaved);
    const data = await readHistory();
    await user.click(screen.getByRole('button', { name: t.settingsTitle }));
    const dialog = within(screen.getByRole('dialog'));
    await waitFor(() => expect(dialog.getByRole('button', { name: t.historyExport })).toBeEnabled());
    await user.upload(dialog.getByLabelText(t.historyImport, { selector: 'input' }), new File([serializeHistory(data)], 'history.json'));
    expect(await dialog.findByText(t.importSucceeded(data.observations.length))).toBeInTheDocument();
    expect(await readHistory()).toEqual(data);
    await user.click(dialog.getByRole('button', { name: t.deleteLocalData }));
    await user.click(within(dialog.getByRole('alert')).getByRole('button', { name: t.deleteLocalData }));
    expect(await dialog.findByText(t.localDataDeleted)).toBeInTheDocument();
    expect(await readHistory()).toEqual({ observations: [], baselines: [] });
    expect(localStorage.length).toBe(0);
  });
});
