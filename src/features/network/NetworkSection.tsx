import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Check, Copy, ExternalLink } from 'lucide-react';
import { filterAndSortUsers, type Relationships, type SortOrder } from '../../domain/relationships';
import type { SnapshotDiff } from '../../domain/snapshots';
import type { Language, TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { Button, IconButton, iconButtonClass } from '../../shared/components/Button';
import { ChoiceList } from '../../shared/components/ChoiceList';
import { EmptyState } from '../../shared/components/EmptyState';
import { ExportButtons } from '../../shared/components/ExportButtons';
import { SearchField } from '../../shared/components/Field';
import { CountBadge, Section } from '../../shared/components/Section';
import { USER_COLUMNS } from '../../shared/export/columns';
import { exportRows } from '../../shared/export/download';
import { formatCount } from '../../shared/format';
import { useCopy } from '../../shared/hooks/useCopy';
import { toSafeExternalUrl } from '../../shared/security/urls';
import type { ActiveTab, GithubSimpleUser } from '../../types/github';

interface Tab {
  id: ActiveTab;
  label: string;
  /** Null when the relationship cannot be known. */
  users: GithubSimpleUser[] | null;
}

interface NetworkSectionProps {
  analysis: Analysis;
  relationships: Relationships;
  diff: SnapshotDiff | null;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  isOpen: boolean;
  onToggle: () => void;
  lang: Language;
  t: TranslationSchema;
}

export const NetworkSection: React.FC<NetworkSectionProps> = ({ analysis, relationships, diff, activeTab, onTabChange, isOpen, onToggle, lang, t }) => {
  const [search, setSearch] = useState('');
  const [order, setOrder] = useState<SortOrder>('asc');
  const [copied, copy] = useCopy();

  const tabs: Tab[] = [
    { id: 'unfollowers', label: t.tabUnfollowers, users: relationships.notFollowingBack },
    { id: 'fans', label: t.tabFans, users: relationships.fans },
    { id: 'mutuals', label: t.tabMutuals, users: relationships.mutuals },
    { id: 'following', label: t.tabFollowing, users: analysis.following.items },
  ];
  if (diff && (diff.lostFollowers.length > 0 || activeTab === 'snapshot_lost')) {
    tabs.push({ id: 'snapshot_lost', label: t.snapshotTabLost, users: diff.lostFollowers });
  }
  if (diff && (diff.newFollowers.length > 0 || activeTab === 'snapshot_gained')) {
    tabs.push({ id: 'snapshot_gained', label: t.snapshotTabGained, users: diff.newFollowers });
  }
  const choices = tabs.map(({ id, label, users: tabUsers }) => ({ value: id, label, detail: formatCount(tabUsers?.length, lang) }));
  const selected = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];
  const users = selected.users;
  const visible = useMemo(() => filterAndSortUsers(users ?? [], search, order), [users, search, order]);

  return (
    <Section
      id="network-section"
      title={t.networkSectionTitle}
      badge={<CountBadge>{formatCount(users?.length, lang)}</CountBadge>}
      subtitle={t.networkSectionSubtitle}
      isOpen={isOpen}
      onToggle={onToggle}
      t={t}
    >
      <ChoiceList label={t.networkSectionTitle} choices={choices} value={selected.id} onChange={onTabChange} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchField label={t.searchPlaceholder} value={search} onChange={setSearch} />
        <div className="flex flex-wrap items-center gap-1.5">
          <Button onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}>
            <ArrowUpDown className="size-4" strokeWidth={1.75} aria-hidden="true" />
            {order === 'asc' ? t.sortAsc : t.sortDesc}
          </Button>
          <ExportButtons
            disabled={visible.length === 0}
            onExport={(format) => exportRows(format, `whodisgit-${selected.id}-${analysis.profile.login}`, visible, USER_COLUMNS)}
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title={users ? t.noUsersTitle : t.partialTitle}
          message={users ? (search ? t.noUsersMsgSearch : t.noUsersMsgTab) : t.relationUnavailable}
        />
      ) : (
        <ul tabIndex={0} aria-label={selected.label} className="grid max-h-[600px] grid-cols-1 gap-x-8 overflow-y-auto border-t border-line pr-2 focus-visible:-outline-offset-2 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((user) => {
            const profileUrl = toSafeExternalUrl(user.html_url);
            return (
              <li
                key={user.id || user.login}
                className="flex items-center justify-between gap-3 border-b border-line py-2 [contain-intrinsic-size:auto_57px] [content-visibility:auto]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img src={user.avatar_url} alt="" className="size-9 shrink-0 rounded-full bg-raised object-cover" loading="lazy" />
                  <p className="truncate font-mono text-small" title={user.login}>{user.login}</p>
                </div>
                <div className="flex shrink-0 items-center pr-1">
                  <IconButton onClick={() => copy(user.login)} aria-label={`${t.copyUsername}: ${user.login}`}>
                    {copied === user.login ? (
                      <Check className="size-4 text-good" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Copy className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </IconButton>
                  {profileUrl && (
                    <a
                      href={profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${t.profileBtn}: ${user.login}`}
                      className={iconButtonClass}
                    >
                      <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
};
