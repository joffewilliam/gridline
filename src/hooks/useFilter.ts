import { useState, useCallback } from 'react';
import type { FilterState, FilterCondition, FilterOperator } from '../types';

export function useFilter(opts: {
  defaultFilters?: FilterState;
  controlled?: FilterState;
  onChange?: (filters: FilterState) => void;
}): {
  filters: FilterState;
  setFilter: (key: string, operator: FilterOperator, value: unknown) => void;
  clearFilter: (key: string) => void;
  clearAllFilters: () => void;
  setFilters: (filters: FilterState) => void;
  activeCount: number;
  hasFilter: (key: string) => boolean;
} {
  const { defaultFilters = {}, controlled, onChange } = opts;
  const [internal, setInternal] = useState<FilterState>(defaultFilters);

  const filters = controlled ?? internal;

  const setFilters = useCallback((next: FilterState) => {
    if (!controlled) setInternal(next);
    onChange?.(next);
  }, [controlled, onChange]);

  const setFilter = useCallback((key: string, operator: FilterOperator, value: unknown) => {
    const next: FilterCondition = { operator, value };
    setFilters({ ...filters, [key]: next });
  }, [filters, setFilters]);

  const clearFilter = useCallback((key: string) => {
    const next = { ...filters };
    delete next[key];
    setFilters(next);
  }, [filters, setFilters]);

  const clearAllFilters = useCallback(() => setFilters({}), [setFilters]);

  const hasFilter = useCallback((key: string) => key in filters, [filters]);

  const activeCount = Object.keys(filters).length;

  return { filters, setFilter, clearFilter, clearAllFilters, setFilters, activeCount, hasFilter };
}
