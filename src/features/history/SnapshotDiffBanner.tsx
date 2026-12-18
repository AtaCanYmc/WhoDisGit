import type React from 'react';
import { Check, History } from 'lucide-react';
import type { SnapshotDiff } from '../../domain/snapshots';
import type { Language, TranslationSchema } from '../../i18n/translations';
import { Button } from '../../shared/components/Button';
import { formatNumber } from '../../shared/format';
import type { ActiveTab } from '../../types/github';

interface SnapshotDiffBannerProps {
  diff: SnapshotDiff;
  onSelectTab: (tab: ActiveTab) => void;
  /** Null for the demo, which is never stored. */
  onSaveBaseline: (() => void) | null;
  isBaselineSaved: boolean;
  lang: Language;
  t: TranslationSchema;
}

export const SnapshotDiffBanner: React.FC<SnapshotDiffBannerProps> = ({ diff, onSelectTab, onSaveBaseline, isBaselineSaved, lang, t }) => {
  const previousDate = new Date(diff.previousCapturedAt).toLocaleString(lang);
  const hasChanges = diff.newFollowers.length > 0 || diff.lostFollowers.length > 0;

  return (
    <section aria-labelledby="snapshot-title" className="space-y-5 rounded-xs border border-line bg-surface p-5 sm:p-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
        <div className="space-y-1">
          <h2 id="snapshot-title" className="type-wide text-heading font-semibold">
            {t.snapshotDiffTitle}
          </h2>
          <p className="text-small text-muted">{hasChanges ? t.snapshotComparedWith(previousDate) : `${t.snapshotUnchanged} (${previousDate})`}</p>
          {!diff.baselineVerified && <p className="max-w-prose text-small text-warn">{t.snapshotUnverified}</p>}
        </div>
        {onSaveBaseline && (
          <Button onClick={onSaveBaseline} className="shrink-0">
            {isBaselineSaved ? (
              <Check className="size-4 text-good" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <History className="size-4" strokeWidth={1.75} aria-hidden="true" />
            )}
            {isBaselineSaved ? t.snapshotBaselineSaved : t.snapshotSaveBaseline}
          </Button>
        )}
      </div>

      {hasChanges && (
        <div className="flex flex-wrap gap-1.5">
          <Button onClick={() => onSelectTab('snapshot_lost')}>
            <span>{t.snapshotTabLost}</span>
            <span className="type-data text-bad">{formatNumber(diff.lostFollowers.length, lang)}</span>
          </Button>
          <Button onClick={() => onSelectTab('snapshot_gained')}>
            <span>{t.snapshotTabGained}</span>
            <span className="type-data text-good">{formatNumber(diff.newFollowers.length, lang)}</span>
          </Button>
        </div>
      )}
    </section>
  );
};
