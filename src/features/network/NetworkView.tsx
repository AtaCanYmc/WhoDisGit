import React, { useRef, useState } from 'react';
import { MAX_MARKS, type Region } from '../../domain/conjunction';
import { isComplete } from '../../domain/dataset';
import type { Relationships } from '../../domain/relationships';
import type { Language, TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import type { GithubSimpleUser } from '../../types/github';
import { AccountBrowser } from '../accounts/AccountBrowser';
import { NetworkFigure } from './NetworkFigure';

const GROUP_REGIONS: Record<string, readonly Region[]> = {
  'not-following-back': ['following'],
  fans: ['fans'],
  mutuals: ['mutual'],
  followers: ['fans', 'mutual'],
  following: ['following', 'mutual'],
};
const GROUP_OF: Record<Region, string> = { fans: 'fans', mutual: 'mutuals', following: 'not-following-back' };

export const NetworkView: React.FC<{ analysis: Analysis; relationships: Relationships; lang: Language; t: TranslationSchema }> = ({ analysis, relationships, lang, t }) => {
  const { profile, followers, following } = analysis;
  // Null until a group is chosen, so that the figure first shows every relation.
  const [chosen, setChosen] = useState<string | null>(null);
  const [selected, setSelected] = useState<GithubSimpleUser | null>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const hasFigure = [followers, following].some((list) => list.items.length > 0 || (!isComplete(list) && (list.expectedCount ?? 0) > 0));
  // Each account has its own mark only if its relation is known and there is room.
  const canLocate = relationships.mutualsComplete && followers.items.length + following.items.length - relationships.mutuals.length <= MAX_MARKS;

  const locate = (user: GithubSimpleUser): void => {
    // Both lists can hold an account, each with its own object. The figure knows one of them.
    const same = [relationships.mutuals, relationships.fans ?? [], relationships.notFollowingBack ?? []].flatMap((users) => users.find(({ id, login }) => id === user.id && login === user.login) ?? []);
    setSelected(same[0] ?? user);
    figureRef.current?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <AccountBrowser
      title={t.viewNetwork}
      login={profile.login}
      selectedId={chosen ?? 'not-following-back'}
      onSelect={setChosen}
      figure={
        hasFigure && (
          <div ref={figureRef}>
            <NetworkFigure
              analysis={analysis}
              relationships={relationships}
              highlight={chosen === null ? null : GROUP_REGIONS[chosen]}
              selected={selected}
              onSelect={(user, region) => {
                setSelected(user);
                if (region) setChosen(GROUP_OF[region]);
              }}
              lang={lang}
              t={t}
            />
          </div>
        )
      }
      onLocate={canLocate ? locate : null}
      located={selected}
      lang={lang}
      t={t}
      groups={[
        // Both lists below are judged against a complete list, but they can be short when their own list is not.
        { id: 'not-following-back', label: t.tabUnfollowers, description: t.relationFollowingText, glyph: 'following', users: relationships.notFollowingBack, isComplete: isComplete(following) },
        { id: 'fans', label: t.tabFans, description: t.relationFansText, glyph: 'fans', users: relationships.fans, isComplete: isComplete(followers) },
        { id: 'mutuals', label: t.tabMutuals, description: t.relationMutualText, glyph: 'mutual', users: relationships.mutuals, isComplete: relationships.mutualsComplete },
        { id: 'followers', label: t.tabFollowers, users: followers.items, isComplete: isComplete(followers) },
        { id: 'following', label: t.tabFollowing, users: following.items, isComplete: isComplete(following) },
      ]}
    />
  );
};
