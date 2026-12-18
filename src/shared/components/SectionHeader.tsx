import type React from 'react';
import { ChevronDown } from 'lucide-react';
import type { TranslationSchema } from '../../i18n/translations';

interface SectionHeaderProps {
  icon: React.ReactNode;
  title: React.ReactNode;
  /** Small text next to the title, such as a count. */
  badge?: React.ReactNode;
  subtitle: string;
  isOpen: boolean;
  onToggle: () => void;
  /** Sits outside the toggle, because interactive elements must not nest. */
  action?: React.ReactNode;
  t: TranslationSchema;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ icon, title, badge, subtitle, isOpen, onToggle, action, t }) => (
  <div className="flex items-center justify-between gap-3">
    <h2 className="flex-1">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        title={isOpen ? t.collapseSection : t.expandSection}
        className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100"
      >
        <span className="flex items-center gap-3 min-w-0">
          {icon}
          <span className="min-w-0">
            <span className="flex items-center gap-2 flex-wrap">
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">{title}</span>
              {badge}
            </span>
            <span className="block text-xs font-normal text-slate-600 dark:text-slate-400 mt-0.5">{subtitle}</span>
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`w-5 h-5 shrink-0 text-slate-500 transition-transform duration-200 motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
    </h2>
    {action}
  </div>
);

export const CountBadge: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
    {children}
  </span>
);
