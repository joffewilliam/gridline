import type { FilterState, FilterCondition, FilterOperator, ColumnDef } from '../types';
import { getFieldValue } from './sort';

// ── Operator evaluation ───────────────────────────────────────────────────────

function evalCondition(value: unknown, condition: FilterCondition): boolean {
  const { operator, value: target } = condition;

  if (operator === 'is_empty') return value == null || value === '';
  if (operator === 'is_not_empty') return value != null && value !== '';

  if (value == null) return false;

  const sv = String(value).toLowerCase();
  const st = String(target ?? '').toLowerCase();

  switch (operator as FilterOperator) {
    case 'eq':          return sv === st;
    case 'neq':         return sv !== st;
    case 'contains':    return sv.includes(st);
    case 'not_contains': return !sv.includes(st);
    case 'starts_with': return sv.startsWith(st);
    case 'gt':  return Number(value) > Number(target);
    case 'gte': return Number(value) >= Number(target);
    case 'lt':  return Number(value) < Number(target);
    case 'lte': return Number(value) <= Number(target);
    case 'in': {
      const arr = Array.isArray(target) ? target : [target];
      return arr.map(v => String(v).toLowerCase()).includes(sv);
    }
    default:    return true;
  }
}

// ── Row filter ────────────────────────────────────────────────────────────────

export function filterRows<T extends Record<string, unknown>>(
  rows: T[],
  filters: FilterState,
  columns: ColumnDef<T>[],
): T[] {
  const entries = Object.entries(filters);
  if (entries.length === 0) return rows;

  const colMap = new Map(columns.map(c => [c.key, c]));

  return rows.filter(row => {
    for (const [key, condition] of entries) {
      const col = colMap.get(key);
      const value = col?.getValue ? col.getValue(row) : getFieldValue(row, key);
      if (!evalCondition(value, condition)) return false;
    }
    return true;
  });
}

// ── Search ────────────────────────────────────────────────────────────────────

export function searchRows<T extends Record<string, unknown>>(
  rows: T[],
  query: string,
  columns: ColumnDef<T>[],
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return rows;

  const searchableCols = columns.filter(c => c.hidden !== true && c.exportable !== false);

  return rows.filter(row => {
    for (const col of searchableCols) {
      const value = col.getValue ? col.getValue(row) : getFieldValue(row, col.key);
      if (value != null && String(value).toLowerCase().includes(q)) return true;
    }
    return false;
  });
}

// ── Unique values (for filter dropdowns) ─────────────────────────────────────

export function extractUniqueValues<T extends Record<string, unknown>>(
  rows: T[],
  key: string,
  column?: ColumnDef<T>,
): string[] {
  const seen = new Set<string>();
  for (const row of rows) {
    const v = column?.getValue ? column.getValue(row) : getFieldValue(row, key);
    if (v != null && v !== '') seen.add(String(v));
  }
  return Array.from(seen).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

/**
 * Returns the unique values for `targetKey` given that all other active
 * filters are already applied. Useful for "cascading" filter dropdowns that
 * show only values relevant to the current filtered set.
 */
export function extractConstrainedValues<T extends Record<string, unknown>>(
  rows: T[],
  targetKey: string,
  activeFilters: FilterState,
  columns: ColumnDef<T>[],
): string[] {
  const otherFilters: FilterState = {};
  for (const [k, v] of Object.entries(activeFilters)) {
    if (k !== targetKey) otherFilters[k] = v;
  }
  const filtered = filterRows(rows, otherFilters, columns);
  const col = columns.find(c => c.key === targetKey);
  return extractUniqueValues(filtered, targetKey, col);
}
