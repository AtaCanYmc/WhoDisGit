import { describe, expect, it } from 'vitest';
import { createDataset } from '../../domain/dataset';
import { translations } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { cardText } from '../../shared/export/card';
import { makeRepo, makeUsers } from '../../test/fakeGithub';
import { demoAnalysis } from '../demo/demoProfile';
import { cardContent, type CardPart } from './cardContent';

const t = translations.en;
const all: CardPart[] = ['name', 'login', 'relations', 'repos', 'stars', 'since'];
const contentOf = (analysis: Analysis, parts: CardPart[] = all, isDemo = false, avatarImage: string | null = null) =>
  cardContent(analysis, { isDemo, shown: new Set(parts), avatarImage, lang: 'en', t });
const list = <T>(items: T[], expectedCount: number | null, reachedEnd: boolean) => createDataset({ items, reachedEnd, expectedCount, collectedAt: '2026-01-15T12:00:00Z' });

describe('cardContent', () => {
  it('shows the numbers of the analysis', () => {
    const content = contentOf(demoAnalysis, all, true);
    expect(content).toMatchObject({ title: 'Demo Cartographer', login: '@demo-cartographer', notices: [t.cardFictional], avatar: null });
    expect(content.figure).toEqual({ isCompared: true, counts: { fans: 136, mutual: 112, following: 74 } });
    expect(content.metrics.map(({ value }) => value)).toEqual(['12', '3,246', '2015']);
  });

  it('has no names of other accounts', () => {
    const text = JSON.stringify(contentOf(demoAnalysis, [...all, 'avatar']));
    for (const { login } of [...demoAnalysis.followers.items, ...demoAnalysis.following.items]) expect(text).not.toContain(login);
  });

  it.each([
    ['followers', { followers: list(makeUsers(1, 100), 900, false) }, t.cardFollowersIncomplete('100', '900')],
    ['followed accounts', { following: list(makeUsers(1, 100), null, false) }, t.cardFollowingIncomplete('100', '?')],
  ])('calls relations unknown when the list of %s is incomplete', (_, part, notice) => {
    const content = contentOf({ ...demoAnalysis, ...part });
    expect(content.figure.isCompared).toBe(false);
    expect(Object.values(content.relations!).map(({ value }) => value)).toEqual(Array(3).fill(t.unknown));
    expect(content.notices).toEqual([notice]);
    // Hiding the numbers does not hide that the list is incomplete.
    expect(contentOf({ ...demoAnalysis, ...part }, ['login']).notices).toEqual([notice]);
  });

  it('marks lower bounds, and never shows missing repositories as zero', () => {
    const some = contentOf({ ...demoAnalysis, repos: list([makeRepo(1, { stargazers_count: 7 })], 50, false) });
    expect(cardText(some)).toContain(`${t.cardStars}: ≥ 7`);
    expect(some.notices).toEqual([t.cardReposIncomplete('1', '50')]);
    expect(cardText(contentOf({ ...demoAnalysis, repos: list([], 50, false) }))).toContain(`${t.cardStars}: ${t.unknown}`);
  });

  it('always says whose card it is', () => {
    expect(contentOf(demoAnalysis, ['login'])).toMatchObject({ title: '@demo-cartographer', login: null, relations: null, metrics: [] });
    expect(contentOf(demoAnalysis, ['name'])).toMatchObject({ title: 'Demo Cartographer', login: null });
    expect(contentOf({ ...demoAnalysis, profile: { ...demoAnalysis.profile, name: null } })).toMatchObject({ title: '@demo-cartographer', login: null });
  });

  it('shows the first letter until the picture can be used', () => {
    expect(contentOf(demoAnalysis, ['login', 'avatar']).avatar).toEqual({ letter: 'D' });
    expect(contentOf(demoAnalysis, ['login', 'avatar'], false, 'data:image/png;base64,AA').avatar).toEqual({ image: 'data:image/png;base64,AA' });
  });
});
