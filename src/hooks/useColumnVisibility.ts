import { useState, useCallback } from 'react';
import type { ColumnDef } from '../types';
import { persistGet, persistSet } from '../lib/persist';

export function useColumnVisibility<T>(
  columns: ColumnDef<T>[],
  opts: {
    defaultHidden?: string[];
    persistKey?: string;
  } = {},
): {
  hiddenColumns: Set<string>;
  isVisible: (key: string) => boolean;
  toggle: (key: string) => void;
  show: (key: string) => void;
  hide: (key: string) => void;
  showAll: () => void;
  visibleColumns: ColumnDef<T>[];
} {
  const { defaultHidden = [], persistKey } = opts;

  const initialHidden = persistKey
    ? new Set(persistGet<string[]>(`${persistKey}:hidden_cols`, defaultHidden))
    : new Set(defaultHidden.concat(columns.filter(c => c.hidden).map(c => c.key)));

  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(initialHidden);

  const update = useCallback((next: Set<string>) => {
    setHiddenColumns(next);
    if (persistKey) persistSet(`${persistKey}:hidden_cols`, Array.from(next));
  }, [persistKey]);

  const toggle = useCallback((key: string) => {
    const next = new Set(hiddenColumns);
    if (next.has(key)) next.delete(key); else next.add(key);
    update(next);
  }, [hiddenColumns, update]);

  const show = useCallback((key: string) => {
    if (!hiddenColumns.has(key)) return;
    const next = new Set(hiddenColumns);
    next.delete(key);
    update(next);
  }, [hiddenColumns, update]);

  const hide = useCallback((key: string) => {
    const next = new Set(hiddenColumns);
    next.add(key);
    update(next);
  }, [hiddenColumns, update]);

  const showAll = useCallback(() => update(new Set()), [update]);

  const isVisible = useCallback((key: string) => !hiddenColumns.has(key), [hiddenColumns]);

  const visibleColumns = columns.filter(c => !hiddenColumns.has(c.key));

  return { hiddenColumns, isVisible, toggle, show, hide, showAll, visibleColumns };
}
