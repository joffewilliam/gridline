import { useState, useCallback } from 'react';
import type { SortState } from '../types';
import { toggleSort } from '../lib/sort';
import { persistGet, persistSet } from '../lib/persist';

export function useSort(opts: {
  defaultSort?: SortState[];
  controlled?: SortState[];
  onChange?: (sort: SortState[]) => void;
  persistKey?: string;
}): {
  sort: SortState[];
  setSort: (sort: SortState[]) => void;
  onHeaderClick: (key: string, multiSort?: boolean) => void;
  getSortDir: (key: string) => 'asc' | 'desc' | undefined;
  getSortIndex: (key: string) => number;
} {
  const { defaultSort, controlled, onChange, persistKey } = opts;

  const initialSort = defaultSort
    ?? (persistKey ? persistGet<SortState[]>(`${persistKey}:sort`, []) : []);

  const [internalSort, setInternalSort] = useState<SortState[]>(initialSort);

  const sort = controlled ?? internalSort;

  const setSort = useCallback((next: SortState[]) => {
    if (!controlled) {
      setInternalSort(next);
      if (persistKey) persistSet(`${persistKey}:sort`, next);
    }
    onChange?.(next);
  }, [controlled, onChange, persistKey]);

  const onHeaderClick = useCallback((key: string, multiSort = false) => {
    setSort(toggleSort(sort, key, multiSort));
  }, [sort, setSort]);

  const getSortDir = useCallback((key: string) => {
    return sort.find(s => s.key === key)?.direction;
  }, [sort]);

  const getSortIndex = useCallback((key: string) => {
    return sort.findIndex(s => s.key === key);
  }, [sort]);

  return { sort, setSort, onHeaderClick, getSortDir, getSortIndex };
}
