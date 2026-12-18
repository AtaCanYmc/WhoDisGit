import React from 'react';
import type { TranslationSchema } from '../i18n/translations';
import { Button } from '../shared/components/Button';
import { Notice } from '../shared/components/Notice';

/** A release replaces the files of the previous one, so a page that stayed open can fail to load a later part. */
export class LoadErrorBoundary extends React.Component<{ t: TranslationSchema; children: React.ReactNode }, { hasFailed: boolean }> {
  state = { hasFailed: false };

  static getDerivedStateFromError(): { hasFailed: boolean } {
    return { hasFailed: true };
  }

  render(): React.ReactNode {
    const { t, children } = this.props;
    if (!this.state.hasFailed) return children;
    return (
      <Notice tone="bad" role="alert" title={t.loadFailedTitle}>
        <p>{t.loadFailedText}</p>
        <Button onClick={() => window.location.reload()} className="mt-2">
          {t.reload}
        </Button>
      </Notice>
    );
  }
}
