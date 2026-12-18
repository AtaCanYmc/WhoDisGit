// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';
import { API, githubHandlers, makeUser } from '../../test/fakeGithub';
import { useAnalysis } from './useAnalysis';

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 40)));

/** "slow" answers only after release(); "octo" answers at once. */
function serveSlow(): () => void {
  let release = (): void => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  server.use(
    // First match wins, so the gated handler precedes the generic ones.
    http.get(`${API}/users/slow`, async () => {
      await gate;
      return HttpResponse.json({ ...makeUser(5, 'slow'), followers: 0, following: 0, public_repos: 0 });
    }),
    ...githubHandlers({ login: 'octo' }),
  );
  return release;
}

it('keeps the newest of two concurrent analyses', async () => {
  const release = serveSlow();
  const { result } = renderHook(() => useAnalysis());
  const slowDone = vi.fn();
  act(() => void result.current.run('slow', '', slowDone));
  act(() => void result.current.run('octo', ''));
  await waitFor(() => expect(result.current.state).toMatchObject({ status: 'success', username: 'octo' }));
  release();
  await settle();
  expect(result.current.state).toMatchObject({ status: 'success', username: 'octo' });
  expect(slowDone).not.toHaveBeenCalled();
});

it('stays idle after a cancelled analysis settles', async () => {
  const release = serveSlow();
  const { result } = renderHook(() => useAnalysis());
  act(() => void result.current.run('slow', ''));
  act(() => result.current.cancel());
  release();
  await settle();
  expect(result.current.state).toEqual({ status: 'idle' });
});

it('asks for a username instead of calling the API', async () => {
  const { result } = renderHook(() => useAnalysis());
  await act(() => result.current.run(' @ ', ''));
  expect(result.current.state).toMatchObject({ status: 'error', error: { kind: 'missing_username' } });
});
