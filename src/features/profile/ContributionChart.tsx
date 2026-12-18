import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { TranslationSchema } from '../../i18n/translations';
import { Button } from '../../shared/components/Button';
import type { ThemeMode } from '../../types/github';

/** The provider shades one color. These are the neutral data colors of the two themes. */
const CHART_COLOR: Record<ThemeMode, string> = { dark: 'B3A18E', light: '7C715B' };

/** The image comes from a third party, so it loads only after the user agrees. Mount with key={login}. */
export const ContributionChart: React.FC<{ login: string; theme: ThemeMode; t: TranslationSchema }> = ({ login, theme, t }) => {
  const [accepted, setAccepted] = useState(false);
  return (
    <div className="space-y-4 border-t border-line pt-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <h3 className="text-body font-semibold">{t.commitActivityTitle}</h3>
          <p className="text-small text-muted">{t.commitActivitySubtitle}</p>
        </div>
        <a
          href={`https://github.com/${encodeURIComponent(login)}?tab=overview`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-6 items-center gap-1.5 text-small text-accent underline underline-offset-4 hover:no-underline"
        >
          {t.viewOnGithub}
          <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </a>
      </div>

      {accepted ? (
        <div className="overflow-x-auto" tabIndex={0} role="group" aria-label={t.commitActivityTitle}>
          <img
            src={`https://ghchart.rshah.org/${CHART_COLOR[theme]}/${encodeURIComponent(login)}`}
            alt={`${t.commitActivityTitle}: ${login}`}
            referrerPolicy="no-referrer"
            className="mx-auto max-h-[140px] w-full min-w-[650px] object-contain select-none"
          />
        </div>
      ) : (
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="max-w-prose text-small text-muted">{t.chartNotice}</p>
          <Button onClick={() => setAccepted(true)} className="shrink-0">
            {t.chartLoad}
          </Button>
        </div>
      )}
    </div>
  );
};
