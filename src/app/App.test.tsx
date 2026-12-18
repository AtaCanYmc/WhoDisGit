// @vitest-environment jsdom
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { StrictMode } from 'react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { serializeSnapshots } from '../domain/snapshots';
import { translations } from '../i18n/translations';
import { API, githubHandlers, makeRepo, makeUser, makeUsers, quotaHeaders, RESET_AT, type Account } from '../test/fakeGithub';
import { App } from './App';
import { readUrlState, scrubCredentialUrl } from './urlState';

const t = translations.en;
const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

beforeEach(() => {
  localStorage.setItem('whodisgit_lang', 'en');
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

const tab = (name: string): HTMLElement => within(document.getElementById('network-section')!).getByRole('button', { name: (label) => label.startsWith(name) });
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
    expect(screen.getByText('43')).toBeInTheDocument();
    expect(screen.getByText(t.archivedBadge)).toBeInTheDocument();
    expect(screen.queryByText(t.partialTitle)).not.toBeInTheDocument();
  });

  it('filters users and repositories', async () => {
    serve({ ...octo, following: [makeUser(3, 'cid'), makeUser(4, 'dora')] });
    render(<App />);
    const user = await analyze('octo');
    await user.type(await screen.findByRole('searchbox', { name: t.searchPlaceholder }), 'dor');
    expect(networkList(t.tabUnfollowers)).toEqual(['dora']);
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
    for (const button of screen.getAllByRole('button', { name: /^(CSV|MD)$/ })) await user.click(button);
    expect(names).toEqual(['whodisgit-unfollowers-octo.csv', 'whodisgit-unfollowers-octo.md', 'whodisgit-repos-octo.csv', 'whodisgit-repos-octo.md']);
    expect(blobs[0].type).toBe('text/csv;charset=utf-8');
  });

  it('copies a username and confirms it', async () => {
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await user.click(await screen.findByRole('button', { name: `${t.copyUsername}: cid` }));
    expect(await navigator.clipboard.readText()).toBe('cid');
  });

  it('sorts users and repositories, and collapses sections', async () => {
    serve({ ...octo, following: [makeUser(3, 'cid'), makeUser(4, 'dora')] });
    render(<App />);
    const user = await analyze('octo');
    await user.click(await screen.findByRole('button', { name: t.sortAsc }));
    expect(networkList(t.tabUnfollowers)).toEqual(['dora', 'cid']);
    const repoNames = () => [...document.querySelectorAll('#repositories-section a[title]')].map((link) => link.getAttribute('title'));
    expect(repoNames()).toEqual(['beta', 'alpha']);
    await user.click(screen.getByRole('button', { name: t.sortByName }));
    expect(repoNames()).toEqual(['alpha', 'beta']);
    await user.click(screen.getByRole('button', { name: (label) => label.startsWith(t.reposSectionTitle) }));
    expect(repoNames()).toEqual([]);
  });

  it('opens the matching section from a metric card', async () => {
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
    await user.click(await screen.findByRole('button', { name: new RegExp(t.metricMutualsDesc) }));
    expect(networkList(t.tabMutuals)).toEqual(['bob']);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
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
    expect(screen.getByText(t.snapshotSkippedPartial)).toBeInTheDocument();
    expect(Object.keys(localStorage).filter((key) => key.includes('snapshot'))).toEqual([]);
  });

  it('marks star totals as a lower bound when repositories are missing', async () => {
    serve(octo);
    server.use(http.get(`${API}/users/octo/repos`, () => HttpResponse.json({}, { status: 422 })));
    render(<App />);
    await analyze('octo');
    expect((await screen.findAllByText('≥ 0')).length).toBe(2);
  });

  it('still shows results when the browser cannot store the baseline', async () => {
    serve(octo);
    render(<App />);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('', 'QuotaExceededError');
    });
    await analyze('octo');
    expect(await screen.findByText(t.storageFailed)).toBeInTheDocument();
    expect(networkList(t.tabUnfollowers)).toEqual(['cid']);
  });
});

describe('history', () => {
  it('reports a lost follower but not a renamed one, and updates the baseline on request', async () => {
    serve(octo);
    render(<App />);
    await analyze('octo');
    await screen.findByRole('list', { name: t.tabUnfollowers });

    serve({ ...octo, followers: [makeUser(1, 'ann-renamed')] });
    const user = await analyze('octo');
    await screen.findByText(t.snapshotDiffTitle);
    await user.click(tab(t.snapshotTabLost));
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
    await analyze('octo');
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
    expect(screen.getByRole('list', { name: t.tabUnfollowers })).toBeInTheDocument();
    expect(window.location.search).toBe('?username=octo');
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

describe('privacy', () => {
  it('contacts the chart provider only after consent', async () => {
    serve(octo);
    render(<App />);
    const user = await analyze('octo');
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
  expect(screen.getByText(t.demoNotice)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: t.snapshotSaveBaseline })).not.toBeInTheDocument();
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
