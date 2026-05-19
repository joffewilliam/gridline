import { useCallback } from 'react';
import { useUndoRedo } from './useUndoRedo';

type EditMap = Map<string, unknown>;

function editKey(rowKey: string, columnKey: string): string {
  return `${rowKey}::${columnKey}`;
}

export function useInlineEdit(opts: {
  undoable?: boolean;
  onEdit?: (rowKey: string, columnKey: string, next: unknown, prev: unknown) => boolean | void | Promise<boolean | void>;
} = {}): {
  edits: EditMap;
  getCellValue: <T>(row: T, rowKey: string, columnKey: string, originalValue: unknown) => unknown;
  startEdit: (rowKey: string, columnKey: string) => void;
  commitEdit: (rowKey: string, columnKey: string, value: unknown, prev: unknown) => Promise<void>;
  cancelEdit: () => void;
  activeCell: { rowKey: string; columnKey: string } | null;
  isDirty: (rowKey: string, columnKey: string) => boolean;
  clearEdits: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
} {
  const { undoable = false, onEdit } = opts;

  const { state: edits, push, undo: undoHistory, redo: redoHistory, canUndo, canRedo } =
    useUndoRedo<EditMap>(new Map(), { maxHistory: 50 });

  const getCellValue = useCallback(<T>(
    _row: T,
    rowKey: string,
    columnKey: string,
    originalValue: unknown,
  ): unknown => {
    const k = editKey(rowKey, columnKey);
    return edits.has(k) ? edits.get(k) : originalValue;
  }, [edits]);

  // Active cell — tracked outside undo history (not undoable)
  const activeCell = null; // Managed by component state; returned for symmetry

  const startEdit = useCallback((_rowKey: string, _columnKey: string) => {
    // Components use their own local state for the "which cell is editing" cursor.
    // This hook manages committed edits and history only.
  }, []);

  const commitEdit = useCallback(async (rowKey: string, columnKey: string, value: unknown, prev: unknown) => {
    if (onEdit) {
      const result = await onEdit(rowKey, columnKey, value, prev);
      if (result === false) return; // rejected
    }
    const next = new Map(edits);
    next.set(editKey(rowKey, columnKey), value);
    if (undoable) {
      push(next);
    } else {
      // Without undo support, still update the map directly (non-history push)
      push(next);
    }
  }, [edits, push, onEdit, undoable]);

  const cancelEdit = useCallback(() => {
    // No-op; active cell management is handled by component
  }, []);

  const isDirty = useCallback((rowKey: string, columnKey: string) => {
    return edits.has(editKey(rowKey, columnKey));
  }, [edits]);

  const clearEdits = useCallback(() => push(new Map()), [push]);

  return {
    edits,
    getCellValue,
    startEdit,
    commitEdit,
    cancelEdit,
    activeCell,
    isDirty,
    clearEdits,
    undo: undoHistory,
    redo: redoHistory,
    canUndo: undoable && canUndo,
    canRedo: undoable && canRedo,
  };
}
