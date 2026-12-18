import type React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface NoticeProps {
  title?: string;
  children: React.ReactNode;
  dismissLabel?: string;
  onDismiss?: () => void;
}

export const Notice: React.FC<NoticeProps> = ({ title, children, dismissLabel, onDismiss }) => (
  <div
    role="status"
    className="p-4 rounded-xl border border-amber-300 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 flex items-start gap-3 text-xs leading-relaxed"
  >
    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
    <div className="flex-1 space-y-1">
      {title && <p className="font-semibold text-sm">{title}</p>}
      {children}
    </div>
    {onDismiss && (
      <button type="button" onClick={onDismiss} aria-label={dismissLabel} className="p-1 rounded hover:bg-amber-100 dark:hover:bg-amber-900/60 cursor-pointer">
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    )}
  </div>
);
