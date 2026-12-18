import type React from 'react';
import { ChevronDown } from 'lucide-react';
import type { TranslationSchema } from '../../i18n/translations';

interface SectionProps {
  id: string;
  image?: React.ReactNode;
  title: string;
  /** Small text next to the title, such as a count. */
  badge?: React.ReactNode;
  subtitle: string;
  isOpen: boolean;
  onToggle: () => void;
  /** Sits outside the toggle, because interactive elements must not nest. */
  action?: React.ReactNode;
  t: TranslationSchema;
  children: React.ReactNode;
}

export const Section: React.FC<SectionProps> = ({ id, image, title, badge, subtitle, isOpen, onToggle, action, t, children }) => (
  <section id={id} className="scroll-mt-4 rounded-xs border border-line bg-surface p-5 sm:p-8">
    <div className="flex items-center justify-between gap-4">
      <h2 className="flex-1">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          title={isOpen ? t.collapseSection : t.expandSection}
          className="flex w-full items-center justify-between gap-4 rounded-xs text-left"
        >
          <span className="flex min-w-0 items-center gap-4">
            {image}
            <span className="min-w-0">
              <span className="flex flex-wrap items-baseline gap-x-3">
                <span className="type-wide text-heading font-semibold">{title}</span>
                {badge}
              </span>
              <span className="mt-1 block text-small font-normal text-muted">{subtitle}</span>
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            strokeWidth={1.75}
            className={`size-5 shrink-0 text-muted transition-transform duration-200 motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </h2>
      {action}
    </div>
    {isOpen && <div className="mt-6 space-y-6">{children}</div>}
  </section>
);

export const CountBadge: React.FC<{ children: React.ReactNode }> = ({ children }) => <span className="type-data text-body font-normal text-muted">{children}</span>;
