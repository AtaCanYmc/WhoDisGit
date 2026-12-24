import { readUrlState } from './urlState';

export const VIEWS = ['network', 'changes', 'repositories', 'profile'] as const;
export type View = (typeof VIEWS)[number];
export type Route = { kind: 'home' } | { kind: 'demo'; view: View } | { kind: 'profile'; login: string; view: View } | { kind: 'compare'; logins: [string, string] };

const toView = (value: string | undefined): View => VIEWS.find((view) => view === value) ?? 'network';

const decodeLogin = (value = ''): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return '';
  }
};

/**
 * Addresses look like `#/octocat/changes` and `#demo/network`. They live after the `#` because GitHub Pages has no
 * server-side routes, and because browsers never send that part, so the host does not learn the username.
 * A comparison is `#compare/octocat/hubot`. It has no slash at the start, because `#/compare` is the account "compare".
 * Links of the form `?username=octocat` keep working.
 */
export function parseRoute({ hash, search }: Pick<Location, 'hash' | 'search'>): Route {
  const [first, second, third] = hash.slice(1).split('/');
  if (first === 'demo') return { kind: 'demo', view: toView(second) };
  if (first === 'compare') return { kind: 'compare', logins: [decodeLogin(second), decodeLogin(third)] };
  if (hash === '#/') return { kind: 'home' };
  if (first === '' && second) {
    const login = decodeLogin(second);
    return login ? { kind: 'profile', login, view: toView(third) } : { kind: 'home' };
  }
  const { username } = readUrlState(search);
  return username ? { kind: 'profile', login: username, view: 'network' } : { kind: 'home' };
}

/** The part of the address that stands for a route. Empty for the start page. */
export function routeHash(route: Route): string {
  if (route.kind === 'home') return '';
  if (route.kind === 'compare') return `#compare/${route.logins.map(encodeURIComponent).join('/')}`;
  return route.kind === 'demo' ? `#demo/${route.view}` : `#/${encodeURIComponent(route.login)}/${route.view}`;
}

/** Adds a history entry. Drops the query, which may name another profile. */
export function pushRoute(route: Route): void {
  const address = window.location.pathname + routeHash(route);
  if (address !== window.location.pathname + window.location.search + window.location.hash) window.history.pushState(null, '', address);
}
