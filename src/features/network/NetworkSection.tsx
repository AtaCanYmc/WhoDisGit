import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Check, Copy, ExternalLink, Filter, HeartHandshake, UserPlus, Users, UserX, type LucideIcon } from 'lucide-react';
import { filterAndSortUsers, type Relationships, type SortOrder } from '../../domain/relationships';
import type { SnapshotDiff } from '../../domain/snapshots';
import type { TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { ExportButtons } from '../../shared/components/ExportButtons';
import { CountBadge, SectionHeader } from '../../shared/components/SectionHeader';
import { USER_COLUMNS } from '../../shared/export/columns';
import { exportRows } from '../../shared/export/download';
import { useCopy } from '../../shared/hooks/useCopy';
import { toSafeExternalUrl } from '../../shared/security/urls';
import type { ActiveTab, GithubSimpleUser } from '../../types/github';

interface Tab {
  id: ActiveTab;
  label: string;
  icon: LucideIcon;
  /** Null when the relationship cannot be known. */
  users: GithubSimpleUser[] | null;
  activeClass: string;
}

const NEUTRAL = 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 font-semibold';

interface NetworkSectionProps {
  analysis: Analysis;
  relationships: Relationships;
  diff: SnapshotDiff | null;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  isOpen: boolean;
  onToggle: () => void;
  t: TranslationSchema;
}

export const NetworkSection: React.FC<NetworkSectionProps> = ({ analysis, relationships, diff, activeTab, onTabChange, isOpen, onToggle, t }) => {
  const [search, setSearch] = useState('');
  const [order, setOrder] = useState<SortOrder>('asc');
  const [copied, copy] = useCopy();

  const tabs: Tab[] = [
    { id: 'unfollowers', label: t.tabUnfollowers, icon: UserX, users: relationships.notFollowingBack, activeClass: NEUTRAL },
    { id: 'fans', label: t.tabFans, icon: UserPlus, users: relationships.fans, activeClass: NEUTRAL },
    { id: 'mutuals', label: t.tabMutuals, icon: HeartHandshake, users: relationships.mutuals, activeClass: NEUTRAL },
    { id: 'following', label: t.tabFollowing, icon: Users, users: analysis.following.items, activeClass: NEUTRAL },
  ];
  if (diff && (diff.lostFollowers.length > 0 || activeTab === 'snapshot_lost')) {
    tabs.push({ id: 'snapshot_lost', label: t.snapshotTabLost, icon: UserX, users: diff.lostFollowers, activeClass: 'bg-rose-700 text-white font-semibold' });
  }
  if (diff && (diff.newFollowers.length > 0 || activeTab === 'snapshot_gained')) {
    tabs.push({ id: 'snapshot_gained', label: t.snapshotTabGained, icon: UserPlus, users: diff.newFollowers, activeClass: 'bg-emerald-700 text-white font-semibold' });
  }
  const selected = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];
  const users = selected.users;
  const visible = useMemo(() => filterAndSortUsers(users ?? [], search, order), [users, search, order]);

  return (
    <section id="network-section" className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-sm space-y-5">
      <SectionHeader
        icon={
          <span className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <Users className="w-5 h-5" aria-hidden="true" />
          </span>
        }
        title={t.networkSectionTitle}
        badge={<CountBadge>{users?.length ?? '—'}</CountBadge>}
        subtitle={t.networkSectionSubtitle}
        isOpen={isOpen}
        onToggle={onToggle}
        t={t}
      />

      {isOpen && (
        <div className="space-y-5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-100 dark:border-slate-800">
            {tabs.map(({ id, label, icon: Icon, users: tabUsers, activeClass }) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === selected.id}
                onClick={() => onTabChange(id)}
                className={`px-3.5 py-2 rounded-lg font-medium text-xs transition-colors shrink-0 flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100 ${
                  id === selected.id
                    ? activeClass
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{label}</span>
                <CountBadge>{tabUsers?.length ?? '—'}</CountBadge>
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Filter className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <input
                type="search"
                aria-label={t.searchPlaceholder}
                placeholder={t.searchPlaceholder}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 text-xs placeholder-slate-500 focus:outline-none focus:border-slate-400 dark:focus:border-slate-600"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap sm:flex-nowrap">
              <button
                type="button"
                onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}
                className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowUpDown className="w-3 h-3 text-slate-500" aria-hidden="true" />
                <span>{order === 'asc' ? t.sortAsc : t.sortDesc}</span>
              </button>
              <ExportButtons
                disabled={visible.length === 0}
                onExport={(format) => exportRows(format, `whodisgit-${selected.id}-${analysis.profile.login}`, visible, USER_COLUMNS)}
              />
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="text-center py-12 px-4 bg-slate-50 dark:bg-slate-950/40 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 mx-auto flex items-center justify-center">
                <UserX className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-slate-800 dark:text-slate-200 font-semibold text-sm">{users ? t.noUsersTitle : t.partialTitle}</h3>
              <p className="text-slate-600 dark:text-slate-400 text-xs max-w-sm mx-auto">
                {users ? (search ? t.noUsersMsgSearch : t.noUsersMsgTab) : t.relationUnavailable}
              </p>
            </div>
          ) : (
            <ul tabIndex={0} aria-label={selected.label} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[600px] overflow-y-auto pr-1">
              {visible.map((user) => (
                <li
                  key={user.id || user.login}
                  className="bg-slate-50/50 dark:bg-slate-950/40 hover:bg-white dark:hover:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-lg p-3 transition-colors flex items-center justify-between gap-2.5 [content-visibility:auto] [contain-intrinsic-size:auto_62px]"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <img src={user.avatar_url} alt="" className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 object-cover shrink-0" loading="lazy" />
                    <div className="truncate">
                      <p className="font-semibold font-mono text-slate-900 dark:text-slate-200 text-xs truncate">{user.login}</p>
                      <span className="text-[10px] text-slate-600 dark:text-slate-400 truncate block">{t.userGithubBadge}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => copy(user.login)}
                      className="p-1.5 text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                      aria-label={`${t.copyUsername}: ${user.login}`}
                    >
                      {copied === user.login ? <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                    </button>
                    <a
                      href={toSafeExternalUrl(user.html_url) ?? undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-slate-900 hover:text-white dark:hover:bg-slate-100 dark:hover:text-slate-950 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 transition-colors inline-flex items-center gap-1"
                    >
                      <span>{t.profileBtn}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
};
