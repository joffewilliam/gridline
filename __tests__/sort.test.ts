import { describe, it, expect } from 'vitest';
import { universalCompare, sortRows, toggleSort } from '../src/lib/sort';
import type { SortState } from '../src/types';

describe('universalCompare', () => {
  it('sorts numbers correctly', () => {
    expect(universalCompare(1, 2, 'asc')).toBeLessThan(0);
    expect(universalCompare(2, 1, 'asc')).toBeGreaterThan(0);
    expect(universalCompare(1, 1, 'asc')).toBe(0);
  });

  it('reverses for desc', () => {
    expect(universalCompare(1, 2, 'desc')).toBeGreaterThan(0);
    expect(universalCompare(2, 1, 'desc')).toBeLessThan(0);
  });

  it('always sorts nulls last regardless of direction', () => {
    expect(universalCompare(null, 1, 'asc')).toBeGreaterThan(0);
    expect(universalCompare(null, 1, 'desc')).toBeGreaterThan(0);
    expect(universalCompare(1, null, 'asc')).toBeLessThan(0);
  });

  it('handles alphanumeric part numbers naturally', () => {
    expect(universalCompare('HW-9', 'HW-10', 'asc')).toBeLessThan(0);
    expect(universalCompare('HW-10', 'HW-9', 'asc')).toBeGreaterThan(0);
    expect(universalCompare('C-22841-A', 'C-22841-B', 'asc')).toBeLessThan(0);
  });

  it('sorts ISO date strings', () => {
    expect(universalCompare('2024-01-01', '2024-06-01', 'asc')).toBeLessThan(0);
    expect(universalCompare('2024-06-01', '2024-01-01', 'desc')).toBeLessThan(0);
  });

  it('sorts semver strings', () => {
    expect(universalCompare('1.9.0', '1.10.0', 'asc')).toBeLessThan(0);
    expect(universalCompare('2.0.0', '1.99.99', 'asc')).toBeGreaterThan(0);
  });

  it('handles numeric strings as numbers', () => {
    expect(universalCompare('9', '10', 'asc')).toBeLessThan(0);
  });
});

describe('sortRows', () => {
  const rows = [
    { id: 1, name: 'Charlie', qty: 30 },
    { id: 2, name: 'Alice',   qty: 10 },
    { id: 3, name: 'Bob',     qty: 20 },
  ];

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'qty',  header: 'Qty' },
  ];

  it('sorts ascending by string', () => {
    const sort: SortState[] = [{ key: 'name', direction: 'asc' }];
    const result = sortRows(rows, sort, columns);
    expect(result.map(r => r.name)).toEqual(['Alice', 'Bob', 'Charlie']);
  });

  it('sorts descending by number', () => {
    const sort: SortState[] = [{ key: 'qty', direction: 'desc' }];
    const result = sortRows(rows, sort, columns);
    expect(result.map(r => r.qty)).toEqual([30, 20, 10]);
  });

  it('multi-column sort: primary desc, secondary asc', () => {
    const data = [
      { cat: 'B', val: 2 },
      { cat: 'A', val: 5 },
      { cat: 'B', val: 1 },
      { cat: 'A', val: 3 },
    ];
    const cols = [{ key: 'cat', header: 'Cat' }, { key: 'val', header: 'Val' }];
    const sort: SortState[] = [
      { key: 'cat', direction: 'asc' },
      { key: 'val', direction: 'desc' },
    ];
    const result = sortRows(data, sort, cols);
    expect(result.map(r => [r.cat, r.val])).toEqual([
      ['A', 5], ['A', 3], ['B', 2], ['B', 1],
    ]);
  });

  it('returns original array reference when no sort', () => {
    const result = sortRows(rows, [], columns);
    expect(result).toBe(rows);
  });
});

describe('toggleSort', () => {
  it('adds an asc sort for a new key', () => {
    expect(toggleSort([], 'name')).toEqual([{ key: 'name', direction: 'asc' }]);
  });

  it('cycles asc → desc', () => {
    const state: SortState[] = [{ key: 'name', direction: 'asc' }];
    expect(toggleSort(state, 'name')).toEqual([{ key: 'name', direction: 'desc' }]);
  });

  it('removes sort on third click', () => {
    const state: SortState[] = [{ key: 'name', direction: 'desc' }];
    expect(toggleSort(state, 'name')).toEqual([]);
  });

  it('replaces existing sort when not multi-sort', () => {
    const state: SortState[] = [{ key: 'qty', direction: 'asc' }];
    const result = toggleSort(state, 'name', false);
    expect(result).toEqual([{ key: 'name', direction: 'asc' }]);
  });

  it('appends in multi-sort mode', () => {
    const state: SortState[] = [{ key: 'qty', direction: 'asc' }];
    const result = toggleSort(state, 'name', true);
    expect(result).toEqual([
      { key: 'qty', direction: 'asc' },
      { key: 'name', direction: 'asc' },
    ]);
  });
});
