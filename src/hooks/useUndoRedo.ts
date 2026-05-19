import { useCallback, useRef, useState } from 'react';

export interface UndoRedoState<T> {
  past: T[];
  present: T;
  future: T[];
}

export function useUndoRedo<T>(
  initial: T,
  opts: { maxHistory?: number } = {},
): {
  state: T;
  push: (next: T) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  reset: (value: T) => void;
} {
  const { maxHistory = 100 } = opts;

  const [history, setHistory] = useState<UndoRedoState<T>>({
    past: [],
    present: initial,
    future: [],
  });

  const push = useCallback((next: T) => {
    setHistory(h => {
      const newPast = [...h.past, h.present].slice(-maxHistory);
      return { past: newPast, present: next, future: [] };
    });
  }, [maxHistory]);

  const undo = useCallback(() => {
    setHistory(h => {
      if (h.past.length === 0) return h;
      const previous = h.past[h.past.length - 1];
      return {
        past: h.past.slice(0, -1),
        present: previous,
        future: [h.present, ...h.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory(h => {
      if (h.future.length === 0) return h;
      const next = h.future[0];
      return {
        past: [...h.past, h.present],
        present: next,
        future: h.future.slice(1),
      };
    });
  }, []);

  const reset = useCallback((value: T) => {
    setHistory({ past: [], present: value, future: [] });
  }, []);

  return {
    state: history.present,
    push, undo, redo, reset,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
