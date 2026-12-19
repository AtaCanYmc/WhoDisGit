import React, { useState } from 'react';
import { Check, History } from 'lucide-react';
import type { Language, TranslationSchema } from '../../i18n/translations';
import { Button } from '../../shared/components/Button';
import { EmptyState } from '../../shared/components/EmptyState';
import { AccountBrowser } from '../accounts/AccountBrowser';
import type { HistoryState } from './compareWithBaseline';

interface ChangesViewProps {
  history: HistoryState;
  login: string;
  /** Null for the demo, which is never stored. */
  onSaveBaseline: (() => void) | null;
  lang: Language;
  t: TranslationSchema;
}

export const ChangesView: React.FC<ChangesViewProps> = ({ history: { diff, baseline }, login, onSaveBaseline, lang, t }) => {
  const [selectedId, setSelectedId] = useState('no-longer-following');
  if (!diff) {
    const [title, message] =
      baseline === 'saved' ? [t.baselineFirstTitle, t.baselineFirstText] : baseline === 'storage_failed' ? [t.baselineMissingTitle, t.storageFailed] : [t.baselineMissingTitle, t.snapshotSkippedPartial];
    return <EmptyState title={title} message={message} />;
  }

  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(diff.previousCapturedAt));
  const hasChanges = diff.newFollowers.length > 0 || diff.lostFollowers.length > 0;
  const showGroups = hasChanges || !diff.baselineVerified;
  const isSaved = baseline === 'saved';
  const about = (
    <div className="space-y-4 text-small">
      <p className="text-muted">{t.changesExplain}</p>
      {!diff.baselineVerified && <p className="text-warn">{t.snapshotUnverified}</p>}
      {baseline === 'storage_failed' && <p className="text-bad">{t.storageFailed}</p>}
      {onSaveBaseline && (
        <Button onClick={onSaveBaseline} disabled={isSaved}>
          {isSaved ? <Check className="size-4 text-good" strokeWidth={1.75} aria-hidden="true" /> : <History className="size-4" strokeWidth={1.75} aria-hidden="true" />}
          {isSaved ? t.snapshotBaselineSaved : t.snapshotSaveBaseline}
        </Button>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      <h2 className="type-headline text-title">{!diff.baselineVerified ? t.viewChanges : hasChanges ? t.changesSince(date) : t.changesNone(date)}</h2>
      {showGroups ? (
        <AccountBrowser
          title={t.viewChanges}
          login={login}
          selectedId={selectedId}
          onSelect={setSelectedId}
          lang={lang}
          t={t}
          groups={[
            { id: 'no-longer-following', label: t.snapshotTabLost, users: diff.lostFollowers, isComplete: diff.baselineVerified },
            { id: 'new-followers', label: t.snapshotTabGained, users: diff.baselineVerified ? diff.newFollowers : null, isComplete: diff.baselineVerified },
          ]}
        >
          {about}
        </AccountBrowser>
      ) : (
        <div className="max-w-prose">{about}</div>
      )}
    </div>
  );
};
