import { readUrlState } from './urlState';

export const VIEWS = ['network', 'changes', 'repositories', 'profile'] as const;
export type View = (typeof VIEWS)[number];
export type Route = { kind: 'home' } | { kind: 'demo'; view: View } | { kind: 'profile'; login: string; view: View };

const toView = (value: string | undefined): View => VIEWS.find((view) => view === value) ?? 'network';

/**
 * Addresses look like `#/octocat/changes` and `#demo/network`. They live after the `#` because GitHub Pages has no
 * server-side routes, and because browsers never send that part, so the host does not learn the username.
 * Links of the form `?username=octocat` keep working.
 */
export function parseRoute({ hash, search }: Pick<Location, 'hash' | 'search'>): Route {
  const [first, second, third] = hash.slice(1).split('/');
  if (first === 'demo') return { kind: 'demo', view: toView(second) };
  if (hash === '#/') return { kind: 'home' };
  if (first === '' && second) {
    try {
      return { kind: 'profile', login: decodeURIComponent(second), view: toView(third) };
    } catch {
      return { kind: 'home' };
    }
  }
  const { username } = readUrlState(search);
  return username ? { kind: 'profile', login: username, view: 'network' } : { kind: 'home' };
}

/** The part of the address that stands for a route. Empty for the start page. */
export function routeHash(route: Route): string {
  if (route.kind === 'home') return '';
  return route.kind === 'demo' ? `#demo/${route.view}` : `#/${encodeURIComponent(route.login)}/${route.view}`;
}

/** Adds a history entry. Drops the query, which may name another profile. */
export function pushRoute(route: Route): void {
  const address = window.location.pathname + routeHash(route);
  if (address !== window.location.pathname + window.location.search + window.location.hash) window.history.pushState(null, '', address);
}
