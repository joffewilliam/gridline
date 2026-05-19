import { describe, it, expect } from 'vitest';
import { filterRows, searchRows, extractUniqueValues, extractConstrainedValues } from '../src/lib/filter';
import type { FilterState } from '../src/types';

const columns = [
  { key: 'name',     header: 'Name' },
  { key: 'category', header: 'Category' },
  { key: 'qty',      header: 'Qty' },
];

const rows = [
  { name: 'M6 Bolt',    category: 'fastener', qty: 100 },
  { name: 'M8 Nut',     category: 'fastener', qty: 50  },
  { name: 'O-ring',     category: 'seal',     qty: 200 },
  { name: 'Dowel Pin',  category: 'pin',      qty: 0   },
];

describe('filterRows', () => {
  it('returns all rows when filters are empty', () => {
    expect(filterRows(rows, {}, columns)).toBe(rows);
  });

  it('filters by eq', () => {
    const f: FilterState = { category: { operator: 'eq', value: 'seal' } };
    expect(filterRows(rows, f, columns)).toHaveLength(1);
    expect(filterRows(rows, f, columns)[0].name).toBe('O-ring');
  });

  it('filters by contains (case-insensitive)', () => {
    const f: FilterState = { name: { operator: 'contains', value: 'bolt' } };
    expect(filterRows(rows, f, columns)).toHaveLength(1);
  });

  it('filters by gt', () => {
    const f: FilterState = { qty: { operator: 'gt', value: 50 } };
    const result = filterRows(rows, f, columns);
    expect(result.map(r => r.name)).toEqual(['M6 Bolt', 'O-ring']);
  });

  it('filters by is_empty', () => {
    const data = [{ name: '' }, { name: 'Alice' }, { name: null }];
    const cols = [{ key: 'name', header: 'Name' }];
    const f: FilterState = { name: { operator: 'is_empty', value: null } };
    expect(filterRows(data as any, f, cols as any)).toHaveLength(2);
  });

  it('filters by in', () => {
    const f: FilterState = { category: { operator: 'in', value: ['fastener', 'pin'] } };
    expect(filterRows(rows, f, columns)).toHaveLength(3);
  });

  it('AND-combines multiple filters', () => {
    const f: FilterState = {
      category: { operator: 'eq', value: 'fastener' },
      qty: { operator: 'gte', value: 100 },
    };
    const result = filterRows(rows, f, columns);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('M6 Bolt');
  });
});

describe('searchRows', () => {
  it('returns all rows for empty query', () => {
    expect(searchRows(rows, '', columns)).toBe(rows);
  });

  it('finds partial matches across columns', () => {
    const result = searchRows(rows, 'M6', columns);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('M6 Bolt');
  });

  it('is case-insensitive', () => {
    expect(searchRows(rows, 'SEAL', columns)).toHaveLength(1);
  });

  it('returns empty for no match', () => {
    expect(searchRows(rows, 'xyzzy', columns)).toHaveLength(0);
  });
});

describe('extractUniqueValues', () => {
  it('returns sorted unique values for a key', () => {
    expect(extractUniqueValues(rows, 'category')).toEqual(['fastener', 'pin', 'seal']);
  });

  it('excludes empty/null values', () => {
    const data = [{ v: '' }, { v: null }, { v: 'A' }, { v: 'B' }];
    expect(extractUniqueValues(data as any, 'v')).toEqual(['A', 'B']);
  });
});

describe('extractConstrainedValues', () => {
  it('returns only values valid under other active filters', () => {
    const f: FilterState = { category: { operator: 'eq', value: 'fastener' } };
    const values = extractConstrainedValues(rows, 'name', f, columns);
    expect(values).toEqual(['M6 Bolt', 'M8 Nut']);
    expect(values).not.toContain('O-ring');
  });
});
