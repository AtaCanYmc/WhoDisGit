import type React from 'react';
import { isComplete } from '../../domain/dataset';
import type { Relationships } from '../../domain/relationships';
import type { Language, TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { AccountBrowser } from '../accounts/AccountBrowser';

export const NetworkView: React.FC<{ analysis: Analysis; relationships: Relationships; lang: Language; t: TranslationSchema }> = ({ analysis, relationships, lang, t }) => {
  const { profile, followers, following } = analysis;
  return (
    <AccountBrowser
      title={t.viewNetwork}
      login={profile.login}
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
