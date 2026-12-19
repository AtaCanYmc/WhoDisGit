import type { ExportFormat } from '../../types/github';
import { MIME_TYPES, serialize, type Column } from './formats';

export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  // Revoking in the same tick can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const downloadText = (filename: string, content: string, type: string): void => downloadBlob(filename, new Blob([content], { type }));

export function exportRows<T>(format: ExportFormat, basename: string, rows: readonly T[], columns: readonly Column<T>[]): void {
  downloadText(`${basename}.${format}`, serialize(format, rows, columns), MIME_TYPES[format]);
}
