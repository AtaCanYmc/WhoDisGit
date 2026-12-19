import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Check, Copy, ExternalLink, LocateFixed } from 'lucide-react';
import type { Region } from '../../domain/conjunction';
import { filterAndSortUsers, type SortOrder } from '../../domain/relationships';
import type { Language, TranslationSchema } from '../../i18n/translations';
import { Button, IconButton, iconButtonClass } from '../../shared/components/Button';
import { RelationGlyph } from '../../shared/components/ConjunctionFigure';
import { EmptyState } from '../../shared/components/EmptyState';
import { ExportButtons } from '../../shared/components/ExportButtons';
import { SearchField } from '../../shared/components/Field';
import { VirtualList } from '../../shared/components/VirtualList';
import { USER_COLUMNS } from '../../shared/export/columns';
import { exportRows } from '../../shared/export/download';
import { formatCount, formatNumber } from '../../shared/format';
import { useCopy } from '../../shared/hooks/useCopy';
import { toSafeExternalUrl } from '../../shared/security/urls';
import type { GithubSimpleUser } from '../../types/github';

export interface AccountGroup {
  /** Also part of the name of exported files. */
  id: string;
  label: string;
  /** What being in this group means. */
  description?: string;
  glyph?: Region;
  /** Null when the group cannot be known. */
  users: GithubSimpleUser[] | null;
  /** False when more accounts may belong here than the ones listed. */
  isComplete: boolean;
}

interface AccountBrowserProps {
  title: string;
  groups: AccountGroup[];
  login: string;
  selectedId: string;
  onSelect: (id: string) => void;
  /** Stays in view beside the list on wide screens. */
  figure?: React.ReactNode;
  /** Shows an account in the figure. */
  onLocate?: ((user: GithubSimpleUser) => void) | null;
  located?: GithubSimpleUser | null;
  /** Shown below the groups. */
  children?: React.ReactNode;
  lang: Language;
  t: TranslationSchema;
}

/** Groups of accounts on one side, and the searchable list of the chosen group on the other. */
export const AccountBrowser: React.FC<AccountBrowserProps> = ({ title, groups, login, selectedId, onSelect, figure, onLocate, located, children, lang, t }) => {
  const [search, setSearch] = useState('');
  const [order, setOrder] = useState<SortOrder>('asc');
  const [copied, copy] = useCopy();

  const selected = groups.find((group) => group.id === selectedId) ?? groups[0];
  const { users } = selected;
  const visible = useMemo(() => filterAndSortUsers(users ?? [], search, order), [users, search, order]);

  return (
    <div className={`grid items-start gap-y-8 ${figure ? 'gap-x-10 wide:grid-cols-[minmax(0,1fr)_minmax(24rem,28rem)]' : 'gap-x-14 wide:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)]'}`}>
      {figure && <div className="min-w-0 wide:sticky wide:top-0 wide:row-span-2">{figure}</div>}
      <div className="min-w-0 space-y-8">
        <div role="group" aria-label={title} className="border-t border-line-strong">
          {groups.map(({ id, label, glyph, users: members, isComplete }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === selected.id}
              onClick={() => onSelect(id)}
              className="grid w-full grid-cols-[1.25rem_1fr_auto] items-center gap-x-3 border-b border-line py-2.5 text-left hover:border-ink aria-pressed:border-ink aria-pressed:font-semibold aria-pressed:border-b-2 aria-pressed:pb-[calc(var(--spacing)*2.5-1px)]"
            >
              {glyph ? <RelationGlyph region={glyph} /> : <span />}
              <span>{label}</span>
              {members ? (
                <span className="type-data text-figure font-medium">{formatCount(members.length, lang, isComplete)}</span>
              ) : (
                <span className="flex min-h-9 items-center text-small text-muted">{t.unknown}</span>
              )}
            </button>
          ))}
        </div>
        {children}
      </div>

      <div className="min-w-0 space-y-5">
        <div className="space-y-1">
          <h2 className="type-wide text-heading font-semibold">{selected.label}</h2>
          {selected.description && <p className="max-w-prose text-small text-muted">{selected.description}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <SearchField label={t.searchPlaceholder} value={search} onChange={setSearch} />
          <Button onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}>
            <ArrowUpDown className="size-4" strokeWidth={1.75} aria-hidden="true" />
            {order === 'asc' ? t.sortAsc : t.sortDesc}
          </Button>
          <ExportButtons disabled={visible.length === 0} onExport={(format) => exportRows(format, `whodisgit-${selected.id}-${login}`, visible, USER_COLUMNS)} />
        </div>
        <p role="status" className="text-small text-muted">
          {users && t.accountsShown(formatNumber(visible.length, lang), formatCount(users.length, lang, selected.isComplete))}
        </p>

        <p role="status" className="sr-only">
          {copied && t.copiedUsername(copied)}
        </p>

        {visible.length === 0 ? (
          <EmptyState
            title={users ? t.noUsersTitle : t.partialTitle}
            message={users ? (search ? t.noUsersMsgSearch : selected.isComplete ? t.noUsersMsgTab : t.noUsersIncomplete) : t.relationUnavailable}
          />
        ) : (
          <VirtualList
            key={selected.id}
            label={selected.label}
            items={visible}
            getKey={(user) => user.id || user.login}
            renderItem={(user) => <Account user={user} isCopied={copied === user.login} onCopy={() => copy(user.login)} onLocate={onLocate && (() => onLocate(user))} isLocated={located?.id === user.id && located.login === user.login} t={t} />}
          />
        )}
      </div>
    </div>
  );
};

interface AccountProps {
  user: GithubSimpleUser;
  isCopied: boolean;
  onCopy: () => void;
  onLocate?: (() => void) | null;
  isLocated: boolean;
  t: TranslationSchema;
}

const Account: React.FC<AccountProps> = ({ user, isCopied, onCopy, onLocate, isLocated, t }) => {
  const profileUrl = toSafeExternalUrl(user.html_url);
  return (
    <>
      <img src={user.avatar_url} alt="" className="mr-3 size-9 shrink-0 rounded-full bg-raised object-cover" loading="lazy" />
      <p className="min-w-0 flex-1 truncate font-mono text-small" title={user.login}>
        {user.login}
      </p>
      {onLocate && (
        <IconButton onClick={onLocate} aria-pressed={isLocated} aria-label={`${t.showInFigure}: ${user.login}`} className="aria-pressed:text-ink">
          <LocateFixed className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
      )}
      <IconButton onClick={onCopy} aria-label={`${t.copyUsername}: ${user.login}`}>
        {isCopied ? <Check className="size-4 text-good" strokeWidth={1.75} aria-hidden="true" /> : <Copy className="size-4" strokeWidth={1.75} aria-hidden="true" />}
      </IconButton>
      {profileUrl && (
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" aria-label={`${t.profileBtn}: ${user.login}`} className={`${iconButtonClass} mr-3`}>
          <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </a>
      )}
    </>
  );
};
