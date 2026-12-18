import { redactCredentials } from '../security/redact';
import { toSafeExternalUrl } from '../security/urls';
import type { ExportFormat } from '../../types/github';

export type Cell = string | number | boolean | null | undefined;

export interface Column<T> {
  header: string;
  /** Property name in JSON and NDJSON. */
  key: string;
  value: (row: T) => Cell;
  /** Render as a link in Markdown. */
  link?: boolean;
  /** Leave out of the Markdown table, which is meant for reading. */
  omitFromMarkdown?: boolean;
}

const clean = (value: Cell): Cell => (typeof value === 'string' ? redactCredentials(value) : value);

/** Neutralizes spreadsheet formulas (CWE-1236) and escapes quotes. Numbers and booleans pass through. */
export function csvCell(raw: Cell): string {
  const value = clean(raw);
  if (value === null || value === undefined) return '""';
  if (typeof value !== 'string') return String(value);
  const guarded = /^\s*[=+\-@]|^[\t\r\n]/.test(value) ? `'${value}` : value;
  return `"${guarded.replace(/"/g, '""')}"`;
}

/** Escapes Markdown and HTML syntax so that cell text renders literally and stays in its cell. */
export function markdownCell(raw: Cell, link = false): string {
  const value = clean(raw);
  if (value === null || value === undefined || value === '') return '-';
  const text = String(value).replace(/\s+/g, ' ');
  if (link) {
    const url = toSafeExternalUrl(text);
    return url ? `<${url.replace(/[|<>]/g, encodeURIComponent)}>` : '-';
  }
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\\`*_[\]|!~]/g, '\\$&');
}

const toRecord = <T>(row: T, columns: readonly Column<T>[]): Record<string, Cell> =>
  Object.fromEntries(columns.map((column) => [column.key, clean(column.value(row)) ?? null]));

export function serialize<T>(format: ExportFormat, rows: readonly T[], columns: readonly Column<T>[]): string {
  switch (format) {
    case 'json':
      return JSON.stringify(rows.map((row) => toRecord(row, columns)), null, 2);
    case 'ndjson':
      return rows.map((row) => `${JSON.stringify(toRecord(row, columns))}\n`).join('');
    case 'csv':
      return [
        columns.map((column) => column.header).join(','),
        ...rows.map((row) => columns.map((column) => csvCell(column.value(row))).join(',')),
      ].join('\n');
    case 'md': {
      const visible = columns.filter((column) => !column.omitFromMarkdown);
      const line = (cells: string[]): string => `| ${cells.join(' | ')} |`;
      return [
        line(visible.map((column) => column.header)),
        line(visible.map(() => ':---')),
        ...rows.map((row) => line(visible.map((column) => markdownCell(column.value(row), column.link)))),
      ].join('\n');
    }
  }
}

export const MIME_TYPES: Record<ExportFormat, string> = {
  csv: 'text/csv;charset=utf-8',
  json: 'application/json',
  md: 'text/markdown;charset=utf-8',
  ndjson: 'application/x-ndjson;charset=utf-8',
};
