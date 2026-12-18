import type React from 'react';
import { Download } from 'lucide-react';
import type { ExportFormat } from '../../types/github';

const FORMATS: ExportFormat[] = ['csv', 'json', 'md', 'ndjson'];

export const ExportButtons: React.FC<{ disabled: boolean; onExport: (format: ExportFormat) => void }> = ({ disabled, onExport }) => (
  <div className="flex items-center gap-1 border-l border-slate-200 dark:border-slate-800 pl-2">
    {FORMATS.map((format) => (
      <button
        key={format}
        type="button"
        onClick={() => onExport(format)}
        disabled={disabled}
        className="px-2 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
      >
        <Download className="w-3 h-3 text-slate-500" aria-hidden="true" />
        <span>{format.toUpperCase()}</span>
      </button>
    ))}
  </div>
);
