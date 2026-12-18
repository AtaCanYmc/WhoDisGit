import type React from 'react';
import { Download } from 'lucide-react';
import type { ExportFormat } from '../../types/github';
import { Button } from './Button';

const FORMATS: ExportFormat[] = ['csv', 'json', 'md', 'ndjson'];

export const ExportButtons: React.FC<{ disabled: boolean; onExport: (format: ExportFormat) => void }> = ({ disabled, onExport }) => (
  <div className="flex flex-wrap items-center gap-1.5">
    {FORMATS.map((format) => (
      <Button key={format} onClick={() => onExport(format)} disabled={disabled}>
        <Download className="size-4" strokeWidth={1.75} aria-hidden="true" />
        {format.toUpperCase()}
      </Button>
    ))}
  </div>
);
