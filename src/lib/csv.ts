import type { ColumnDef } from '../types';
import { getFieldValue } from './sort';

function escapeCell(value: unknown): string {
  const str = value == null ? '' : String(value);
  // Wrap in quotes if it contains a comma, newline, or double-quote
  if (str.includes(',') || str.includes('\n') || str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export interface CsvOptions<T> {
  filename?: string;
  /** Subset of row keys to export (defaults to the full selection, or all rows). */
  selectedKeys?: Set<string>;
  rowKey?: (row: T) => string;
}

export function rowsToCsv<T extends Record<string, unknown>>(
  rows: T[],
  columns: ColumnDef<T>[],
  opts: CsvOptions<T> = {},
): string {
  const exportCols = columns.filter(c => c.exportable !== false && !c.hidden);
  const rowsToExport = opts.selectedKeys?.size
    ? rows.filter(r => opts.selectedKeys!.has(opts.rowKey ? opts.rowKey(r) : String((r as Record<string, unknown>).id ?? '')))
    : rows;

  const header = exportCols.map(c => escapeCell(c.header)).join(',');
  const body = rowsToExport.map(row => {
    return exportCols.map(col => {
      const value = col.getValue ? col.getValue(row) : getFieldValue(row, col.key);
      return escapeCell(value);
    }).join(',');
  });

  return [header, ...body].join('\n');
}

export function downloadCsv(content: string, filename = 'export'): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCsv<T extends Record<string, unknown>>(
  rows: T[],
  columns: ColumnDef<T>[],
  opts: CsvOptions<T> = {},
): void {
  const csv = rowsToCsv(rows, columns, opts);
  downloadCsv(csv, opts.filename ?? 'export');
}
