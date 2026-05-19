import { useState, useCallback, useRef } from 'react';

export function useRowSelection<T>(
  rows: T[],
  getKey: (row: T) => string,
  opts: {
    mode?: 'single' | 'multi';
    onChange?: (selectedKeys: Set<string>, selectedRows: T[]) => void;
  } = {},
): {
  selectedKeys: Set<string>;
  isSelected: (key: string) => boolean;
  toggle: (key: string, shiftHeld?: boolean) => void;
  selectRange: (toKey: string) => void;
  selectAll: (select: boolean) => void;
  clear: () => void;
  isAllSelected: boolean;
  selectedRows: T[];
  selectedCount: number;
} {
  const { mode = 'multi', onChange } = opts;
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const lastClickedRef = useRef<string | null>(null);

  const notify = useCallback((next: Set<string>) => {
    setSelectedKeys(next);
    const selectedRows = rows.filter(r => next.has(getKey(r)));
    onChange?.(next, selectedRows);
  }, [rows, getKey, onChange]);

  const toggle = useCallback((key: string, shiftHeld = false) => {
    if (mode === 'single') {
      const next = new Set(selectedKeys.has(key) ? [] : [key]);
      lastClickedRef.current = key;
      notify(next);
      return;
    }

    if (shiftHeld && lastClickedRef.current) {
      // Range select
      const keys = rows.map(getKey);
      const fromIdx = keys.indexOf(lastClickedRef.current);
      const toIdx = keys.indexOf(key);
      if (fromIdx >= 0 && toIdx >= 0) {
        const lo = Math.min(fromIdx, toIdx);
        const hi = Math.max(fromIdx, toIdx);
        const next = new Set(selectedKeys);
        for (let i = lo; i <= hi; i++) next.add(keys[i]);
        notify(next);
        return;
      }
    }

    const next = new Set(selectedKeys);
    if (next.has(key)) next.delete(key); else next.add(key);
    lastClickedRef.current = key;
    notify(next);
  }, [mode, selectedKeys, rows, getKey, notify]);

  const selectRange = useCallback((toKey: string) => {
    if (!lastClickedRef.current) return;
    const keys = rows.map(getKey);
    const fromIdx = keys.indexOf(lastClickedRef.current);
    const toIdx = keys.indexOf(toKey);
    if (fromIdx < 0 || toIdx < 0) return;
    const lo = Math.min(fromIdx, toIdx);
    const hi = Math.max(fromIdx, toIdx);
    const next = new Set(selectedKeys);
    for (let i = lo; i <= hi; i++) next.add(keys[i]);
    notify(next);
  }, [rows, getKey, selectedKeys, notify]);

  const selectAll = useCallback((select: boolean) => {
    notify(select ? new Set(rows.map(getKey)) : new Set());
  }, [rows, getKey, notify]);

  const clear = useCallback(() => notify(new Set()), [notify]);

  const isSelected = useCallback((key: string) => selectedKeys.has(key), [selectedKeys]);

  const isAllSelected = rows.length > 0 && rows.every(r => selectedKeys.has(getKey(r)));
  const selectedRows = rows.filter(r => selectedKeys.has(getKey(r)));

  return {
    selectedKeys, isSelected, toggle, selectRange, selectAll, clear,
    isAllSelected, selectedRows, selectedCount: selectedKeys.size,
  };
}
