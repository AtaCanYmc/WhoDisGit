import type { RepositoryChange, RepositoryChanges } from '../../domain/repositoryChanges';
import type { Language, TranslationSchema } from '../../i18n/translations';
import { ExportButtons } from '../../shared/components/ExportButtons';
import { VirtualList } from '../../shared/components/VirtualList';
import { REPO_CHANGE_COLUMNS } from '../../shared/export/columns';
import { exportRows } from '../../shared/export/download';
import { formatChange, formatCount, formatNumber } from '../../shared/format';

interface RepositoryHistoryProps {
  /** Null when one of the observations has no repositories. */
  changes: RepositoryChanges | null;
  login: string;
  lang: Language;
  t: TranslationSchema;
}

/** Net changes of stars and forks, and repositories that are new, gone or renamed. */
export function RepositoryHistory({ changes, login, lang, t }: RepositoryHistoryProps) {
  const counts = ({ before, after }: RepositoryChange, key: 'stars' | 'forks', change: number | null): string => {
    if (!before || !after) return formatCount((after ?? before)![key], lang);
    if (change === 0) return formatNumber(after[key]!, lang);
    return `${formatCount(before[key], lang)} → ${formatCount(after[key], lang)}${change === null ? '' : ` (${formatChange(change, lang)})`}`;
  };
  const note = ({ before, after }: RepositoryChange): string | null => {
    if (!before) return t.historyRepoNew;
    if (!after) return t.historyRepoGone;
    return before.name === after.name ? null : t.historyRepoRenamed(before.name);
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="type-wide text-heading font-semibold">{t.historyRepoTitle}</h2>
        <p className="max-w-prose text-small text-muted">{changes ? t.historyRepoExplain : t.historyRepoMissing}</p>
      </div>
      {changes && (
        <>
          {!changes.isComplete && <p className="text-small text-warn">{t.historyChangesUnknown}</p>}
          {changes.items.length === 0 ? (
            changes.isComplete && <p className="text-small">{t.historyRepoNone}</p>
          ) : (
            <>
              <ExportButtons disabled={false} onExport={(format) => exportRows(format, `whodisgit-repo-changes-${login}`, changes.items, REPO_CHANGE_COLUMNS)} />
              <VirtualList
                label={t.historyRepoTitle}
                items={changes.items}
                getKey={({ before, after }) => (after ?? before)!.id}
                renderItem={(item) => {
                  const { name } = (item.after ?? item.before)!;
                  const text = note(item);
                  return (
                    <>
                      <div className="min-w-0 flex-1 text-small">
                        <p className="truncate font-semibold" title={name}>{name}</p>
                        {text && <p className="truncate text-muted" title={text}>{text}</p>}
                      </div>
                      <div className="mx-3 shrink-0 text-right text-note text-muted">
                        <p>{t.columnStars}: <span className="type-data text-ink">{counts(item, 'stars', item.stars)}</span></p>
                        <p>{t.columnForks}: <span className="type-data text-ink">{counts(item, 'forks', item.forks)}</span></p>
                      </div>
                    </>
                  );
                }}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
