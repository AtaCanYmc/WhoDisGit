import { computeRepoMetrics } from '../../domain/analytics';
import { isComplete, type Dataset } from '../../domain/dataset';
import { computeRelationships } from '../../domain/relationships';
import type { Language, TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import type { CardContent } from '../../shared/export/card';
import { formatCount, formatNumber } from '../../shared/format';

export type CardPart = 'name' | 'login' | 'relations' | 'repos' | 'stars' | 'since' | 'avatar';

interface CardOptions {
  isDemo: boolean;
  shown: ReadonlySet<CardPart>;
  /** Null when the picture cannot be part of a file, or is not loaded yet. */
  avatarImage: string | null;
  lang: Language;
  t: TranslationSchema;
}

const sizeOf = (list: Dataset<unknown>): number => (isComplete(list) ? list.items.length : Math.max(list.expectedCount ?? 0, list.items.length));

/** Picks the values that a card may show. Nothing else of the analysis reaches the file. */
export function cardContent({ profile, followers, following, repos }: Analysis, { isDemo, shown, avatarImage, lang, t }: CardOptions): CardContent {
  const { fans, mutuals, mutualsComplete, notFollowingBack } = computeRelationships(followers, following);
  const isCompared = mutualsComplete && fans !== null && notFollowingBack !== null;
  const counts = { fans: fans?.length ?? 0, mutual: mutuals.length, following: notFollowingBack?.length ?? 0 };
  const relation = (label: string, count: number) => ({ label, value: isCompared ? formatNumber(count, lang) : t.unknown });

  // With no list at all, nothing is known. A lower bound of zero would say less than "Unknown".
  const areReposKnown = isComplete(repos) || repos.items.length > 0;
  const repoCount = profile.public_repos ?? (areReposKnown ? repos.items.length : null);
  const joined = new Date(profile.created_at ?? '').getUTCFullYear();
  const metrics = [
    shown.has('repos') && { label: t.cardRepos, value: repoCount === null ? t.unknown : formatNumber(repoCount, lang) },
    shown.has('stars') && { label: t.cardStars, value: areReposKnown ? formatCount(computeRepoMetrics(repos.items).totalStars, lang, isComplete(repos)) : t.unknown },
    shown.has('since') && { label: t.cardSince, value: Number.isNaN(joined) ? t.unknown : String(joined) },
  ].filter((metric) => metric !== false);

  const incomplete = (list: Dataset<unknown>, notice: (loaded: string, total: string) => string): string | false =>
    !isComplete(list) && notice(formatNumber(list.items.length, lang), list.expectedCount === null ? '?' : formatNumber(list.expectedCount, lang));
  const name = profile.name?.trim();
  const title = shown.has('name') && name ? name : `@${profile.login}`;
  return {
    title,
    login: shown.has('login') && title !== `@${profile.login}` ? `@${profile.login}` : null,
    figure: isCompared
      ? { isCompared, counts }
      : { isCompared: false, followers: sizeOf(followers), following: sizeOf(following), loaded: { followers: followers.items.length, following: following.items.length } },
    relations: shown.has('relations') ? { fans: relation(t.cardFans, counts.fans), mutual: relation(t.cardMutual, counts.mutual), following: relation(t.cardFollowing, counts.following) } : null,
    metrics,
    notices: [
      isDemo && t.cardFictional,
      incomplete(followers, t.cardFollowersIncomplete),
      incomplete(following, t.cardFollowingIncomplete),
      shown.has('stars') && incomplete(repos, t.cardReposIncomplete),
    ].filter((notice) => notice !== false),
    date: t.collectedAt(new Intl.DateTimeFormat(lang, { dateStyle: 'medium' }).format(new Date(followers.collectedAt))),
    avatar: shown.has('avatar') ? (avatarImage ? { image: avatarImage } : { letter: [...(name || profile.login)][0].toLocaleUpperCase(lang) }) : null,
  };
}
