import type React from 'react';
import { ChevronDown, Search } from 'lucide-react';

const base = 'rounded-xs border border-line-strong bg-canvas text-ink';
export const fieldClass = `${base} min-h-12 w-full px-4 text-body`;
/** Safari on iPhone zooms into the page when the text of a focused field is smaller than 1 rem. */
export const smallFieldClass = `${base} min-h-10 text-small pointer-coarse:text-[1rem]`;

interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export const SearchField: React.FC<SearchFieldProps> = ({ label, value, onChange }) => (
  <div className="relative w-full sm:w-72">
    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" strokeWidth={1.75} aria-hidden="true" />
    <input type="search" aria-label={label} placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} className={`${smallFieldClass} w-full pr-3 pl-9`} />
  </div>
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { 'aria-label': string }> = (props) => (
  <span className="relative inline-flex">
    {/* Safari ignores the height of a select that keeps its native look. */}
    <select className={`${smallFieldClass} appearance-none pr-9 pl-3`} {...props} />
    <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" strokeWidth={1.75} aria-hidden="true" />
  </span>
);
