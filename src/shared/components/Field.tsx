import type React from 'react';
import { Search } from 'lucide-react';

const base = 'rounded-xs border border-line-strong bg-canvas text-ink';
export const fieldClass = `${base} min-h-12 w-full px-4 text-body`;
export const smallFieldClass = `${base} min-h-10 text-small`;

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
  <select className={`${smallFieldClass} px-2.5`} {...props} />
);
