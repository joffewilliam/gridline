import type { SortDirection, SortState, ColumnDef } from '../types';

// ── Value extraction ──────────────────────────────────────────────────────────

/** Read a (possibly dot-path) key from an object. */
export function getFieldValue(row: Record<string, unknown>, key: string): unknown {
  if (!key.includes('.')) return row[key];
  return key.split('.').reduce<unknown>((acc, k) => {
    if (acc == null || typeof acc !== 'object') return undefined;
    return (acc as Record<string, unknown>)[k];
  }, row);
}

// ── Type detection ────────────────────────────────────────────────────────────

type ValueKind = 'number' | 'date' | 'semver' | 'alpha_numeric' | 'string' | 'null';

function detectKind(value: unknown): ValueKind {
  if (value == null || value === '') return 'null';
  if (typeof value === 'number') return 'number';
  if (value instanceof Date) return 'date';
  if (typeof value === 'string') {
    // ISO date
    if (/^\d{4}-\d{2}-\d{2}(T[\d:.Z+-]+)?$/.test(value)) return 'date';
    // semver-ish: 1.2.3
    if (/^\d+\.\d+(\.\d+)*$/.test(value)) return 'semver';
    // purely numeric string
    if (/^-?\d+(\.\d+)?$/.test(value)) return 'number';
    // alphanumeric codes like "HW-1042", "C-22841-A"
    if (/[A-Za-z]/.test(value) && /\d/.test(value)) return 'alpha_numeric';
    return 'string';
  }
  return 'string';
}

// ── Individual comparators ────────────────────────────────────────────────────

function compareNumbers(a: unknown, b: unknown): number {
  return (Number(a) || 0) - (Number(b) || 0);
}

function compareDates(a: unknown, b: unknown): number {
  const da = a instanceof Date ? a : new Date(a as string);
  const db = b instanceof Date ? b : new Date(b as string);
  return da.getTime() - db.getTime();
}

function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/**
 * Natural sort for alphanumeric codes like "HW-1042" > "HW-203".
 * Splits on numeric runs and compares segments alternately as string/number.
 */
function compareAlphaNumeric(a: string, b: string): number {
  const re = /(\d+)|(\D+)/g;
  const partsA = a.match(re) ?? [];
  const partsB = b.match(re) ?? [];
  const len = Math.max(partsA.length, partsB.length);
  for (let i = 0; i < len; i++) {
    const pa = partsA[i] ?? '';
    const pb = partsB[i] ?? '';
    const numA = Number(pa);
    const numB = Number(pb);
    if (!isNaN(numA) && !isNaN(numB)) {
      if (numA !== numB) return numA - numB;
    } else {
      const cmp = pa.localeCompare(pb, undefined, { sensitivity: 'base' });
      if (cmp !== 0) return cmp;
    }
  }
  return 0;
}

// ── Primary comparator ────────────────────────────────────────────────────────

/**
 * Universal comparator. Handles: null, numbers, dates, semver, alphanumeric
 * codes, and plain strings. Nulls always sort last regardless of direction.
 */
export function universalCompare(a: unknown, b: unknown, direction: SortDirection = 'asc'): number {
  const kindA = detectKind(a);
  const kindB = detectKind(b);

  // Nulls always last
  if (kindA === 'null' && kindB === 'null') return 0;
  if (kindA === 'null') return 1;
  if (kindB === 'null') return -1;

  let result: number;

  if (kindA === 'number' || kindB === 'number') {
    result = compareNumbers(a, b);
  } else if (kindA === 'date' || kindB === 'date') {
    result = compareDates(a, b);
  } else if (kindA === 'semver' && kindB === 'semver') {
    result = compareSemver(a as string, b as string);
  } else if (kindA === 'alpha_numeric' || kindB === 'alpha_numeric') {
    result = compareAlphaNumeric(String(a), String(b));
  } else {
    result = String(a).localeCompare(String(b), undefined, { sensitivity: 'base', numeric: true });
  }

  return direction === 'asc' ? result : -result;
}

// ── Multi-column sort ─────────────────────────────────────────────────────────

export function sortRows<T extends Record<string, unknown>>(
  rows: T[],
  sortState: SortState[],
  columns: ColumnDef<T>[],
): T[] {
  if (sortState.length === 0) return rows;

  const colMap = new Map(columns.map(c => [c.key, c]));

  return [...rows].sort((a, b) => {
    for (const { key, direction } of sortState) {
      const col = colMap.get(key);
      const valA = col?.getValue ? col.getValue(a) : getFieldValue(a, key);
      const valB = col?.getValue ? col.getValue(b) : getFieldValue(b, key);

      const cmp = col?.comparator
        ? col.comparator(valA, valB, direction)
        : universalCompare(valA, valB, direction);

      if (cmp !== 0) return cmp;
    }
    return 0;
  });
}

// ── Toggle sort ───────────────────────────────────────────────────────────────

/**
 * Cycle a column through: asc → desc → removed.
 * Holding Shift appends/modifies without clearing other sort keys.
 */
export function toggleSort(
  current: SortState[],
  key: string,
  multiSort = false,
): SortState[] {
  const existing = current.find(s => s.key === key);

  const next: SortState | null = existing == null
    ? { key, direction: 'asc' }
    : existing.direction === 'asc'
      ? { key, direction: 'desc' }
      : null; // remove

  if (multiSort) {
    const without = current.filter(s => s.key !== key);
    return next ? [...without, next] : without;
  }
  return next ? [next] : [];
}
