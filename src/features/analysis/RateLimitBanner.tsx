import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import type { Language, TranslationSchema } from '../../i18n/translations';
import { Button } from '../../shared/components/Button';
import { smallFieldClass } from '../../shared/components/Field';
import { Notice } from '../../shared/components/Notice';
import { ProgressBar } from '../../shared/components/ProgressBar';
import { formatNumber } from '../../shared/format';
import type { SavedQuota } from './quota';

interface RateLimitBannerProps {
  resetTimestamp: number; // Unix timestamp in seconds
  onRetry: () => void;
  onApplyPat: (token: string) => void;
  /** Without a result the page has nothing else to say, so the message interrupts a screen reader. */
  isBlocking: boolean;
  /** Set when requests were left over, because the missing lists need more than that. */
  saved: SavedQuota | null;
  lang: Language;
  t: TranslationSchema;
}

export const RateLimitBanner: React.FC<RateLimitBannerProps> = ({
  resetTimestamp,
  onRetry,
  onApplyPat,
  isBlocking,
  saved,
  lang,
  t
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    return Math.max(0, Math.floor(resetTimestamp - Date.now() / 1000));
  });
  const [initialSeconds] = useState<number>(() => {
    return Math.max(1, Math.floor(resetTimestamp - Date.now() / 1000));
  });
  const [patInput, setPatInput] = useState<string>('');

  useEffect(() => {
    const updateCountdown = () => {
      const remaining = Math.max(0, Math.floor(resetTimestamp - Date.now() / 1000));
      setSecondsLeft(remaining);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [resetTimestamp]);

  const formatCountdown = (totalSeconds: number): string => {
    if (totalSeconds <= 0) return '00:00';
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n: number) => n.toString().padStart(2, '0');
    if (hours > 0) {
      return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
  };

  const progressPercent = Math.min(
    100,
    Math.max(0, ((initialSeconds - secondsLeft) / initialSeconds) * 100)
  );

  const isReset = secondsLeft === 0;

  const handlePatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (patInput.trim()) {
      onApplyPat(patInput.trim());
    }
  };

  return (
    <Notice tone={isReset ? 'good' : 'warn'} role={isBlocking ? 'alert' : 'status'} title={saved ? t.quotaSavedTitle : t.rateLimitCountdownTitle}>
      <div className="space-y-4">
        {saved && <p>{t.quotaSavedText(formatNumber(saved.required, lang), formatNumber(saved.available, lang))}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* The text changes every second, so screen readers must not announce it each time. */}
          <p aria-live={isReset ? undefined : 'off'} className="tabular-nums">
            {isReset ? t.rateLimitResetReady : t.rateLimitCountdownDesc(formatCountdown(secondsLeft))}
          </p>
          <Button variant={isReset ? 'primary' : 'quiet'} onClick={onRetry}>
            <RefreshCw className="size-4" strokeWidth={1.75} aria-hidden="true" />
            {t.rateLimitRetryBtn}
          </Button>
        </div>
        {!isReset && <ProgressBar percent={progressPercent} />}
        <form onSubmit={handlePatSubmit} className="flex flex-col items-start justify-between gap-3 border-t border-line pt-4 sm:flex-row sm:items-center">
          <p className="max-w-prose text-muted">{t.rateLimitPatPrompt}</p>
          <div className="flex w-full items-center gap-1.5 sm:w-auto">
            <input
              type="password"
              autoComplete="off"
              aria-label={t.patLabel}
              placeholder={t.patPlaceholder}
              value={patInput}
              onChange={(e) => setPatInput(e.target.value)}
              className={`${smallFieldClass} w-full px-3 font-mono sm:w-56`}
            />
            <Button type="submit" variant="primary" disabled={!patInput.trim()} className="shrink-0">
              {t.rateLimitApplyPat}
            </Button>
          </div>
        </form>
      </div>
    </Notice>
  );
};
