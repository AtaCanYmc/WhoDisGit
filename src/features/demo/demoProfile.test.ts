import { expect, it } from 'vitest';
import { isComplete } from '../../domain/dataset';
import { computeRelationships } from '../../domain/relationships';
import { demoAnalysis, demoDiff } from './demoProfile';

it('is complete, so the workspace shows every number', () => {
  const { profile, followers, following, repos } = demoAnalysis;
  expect([followers, following, repos].every(isComplete)).toBe(true);
  const { notFollowingBack, fans, mutuals } = computeRelationships(followers, following);
  expect([profile.followers, profile.following, mutuals.length, fans?.length, notFollowingBack?.length]).toEqual([248, 186, 112, 136, 74]);
});

it('has unique accounts and a consistent comparison', () => {
  const followers = new Set(demoAnalysis.followers.items.map((user) => user.login));
  expect(followers.size).toBe(248);
  expect(demoDiff.newFollowers.every((user) => followers.has(user.login))).toBe(true);
  expect(demoDiff.lostFollowers.some((user) => followers.has(user.login))).toBe(false);
});

it('links to nothing and loads nothing, because a made-up name could be a real account', () => {
  const { profile, followers, following, repos } = demoAnalysis;
  const people = [profile, ...followers.items, ...following.items, ...demoDiff.lostFollowers];
  expect([...people, ...repos.items].every((item) => item.html_url === '')).toBe(true);
  expect(people.every((user) => user.avatar_url.startsWith('data:'))).toBe(true);
});
