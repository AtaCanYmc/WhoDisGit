import type React from 'react';
import { AlertTriangle, CircleCheck, Info, OctagonAlert, X } from 'lucide-react';
import { IconButton } from './Button';

const TONES = {
  info: { icon: Info, border: 'border-line-strong', text: 'text-muted' },
  warn: { icon: AlertTriangle, border: 'border-warn', text: 'text-warn' },
  bad: { icon: OctagonAlert, border: 'border-bad', text: 'text-bad' },
  good: { icon: CircleCheck, border: 'border-good', text: 'text-good' },
};

interface NoticeProps {
  tone?: keyof typeof TONES;
  /** "alert" interrupts a screen reader, "status" waits. */
  role?: 'alert' | 'status';
  title?: string;
  children: React.ReactNode;
  dismissLabel?: string;
  onDismiss?: () => void;
}

export const Notice: React.FC<NoticeProps> = ({ tone = 'warn', role = 'status', title, children, dismissLabel = '', onDismiss }) => {
  const { icon: Icon, border, text } = TONES[tone];
  return (
    <div role={role} className={`flex items-start gap-3 rounded-xs border bg-surface p-4 text-small sm:px-5 ${border}`}>
      <Icon className={`mt-0.5 size-5 shrink-0 ${text}`} strokeWidth={1.75} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <h2 className="text-body font-semibold">{title}</h2>}
        {children}
      </div>
      {onDismiss && (
        <IconButton onClick={onDismiss} aria-label={dismissLabel} className="-my-2 -mr-2">
          <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
      )}
    </div>
  );
};
