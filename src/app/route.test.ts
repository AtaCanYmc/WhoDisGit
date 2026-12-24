import { expect, it } from 'vitest';
import { parseRoute, routeHash, type Route } from './route';

const parse = (address: string): Route => {
  const { hash, search } = new URL(address, 'https://example.test/app/');
  return parseRoute({ hash, search });
};

it.each<Route>([{ kind: 'demo', view: 'changes' }, { kind: 'profile', login: 'octo', view: 'repositories' }, { kind: 'home' }, { kind: 'compare', logins: ['octo', 'hub'] }, { kind: 'compare', logins: ['', 'a/b'] }])('reads back what it writes: %o', (route) => {
  expect(parse(routeHash(route))).toEqual(route);
});

it.each<[string, Route]>([
  ['?username=octo', { kind: 'profile', login: 'octo', view: 'network' }],
  ['?username=octo#/other/changes', { kind: 'profile', login: 'other', view: 'changes' }],
  ['?username=octo#/', { kind: 'home' }],
  ['#/octo', { kind: 'profile', login: 'octo', view: 'network' }],
  ['#/octo/nonsense', { kind: 'profile', login: 'octo', view: 'network' }],
  ['#/%E0%A4%A', { kind: 'home' }],
  ['#compare', { kind: 'compare', logins: ['', ''] }],
  ['#compare/octo', { kind: 'compare', logins: ['octo', ''] }],
  ['?username=octo#compare/a/%E0%A4%A/more', { kind: 'compare', logins: ['a', ''] }],
  // An account can have this name.
  ['#/compare/changes', { kind: 'profile', login: 'compare', view: 'changes' }],
  ['#something-else', { kind: 'home' }],
])('reads %s', (address, route) => {
  expect(parse(address)).toEqual(route);
});
