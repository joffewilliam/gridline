import { useState, useEffect, useRef, useCallback } from 'react';

export function useSearch(opts: {
  defaultSearch?: string;
  controlled?: string;
  onChange?: (search: string) => void;
  debounceMs?: number;
}): {
  inputValue: string;
  debouncedValue: string;
  setSearch: (value: string) => void;
  clearSearch: () => void;
} {
  const { defaultSearch = '', controlled, onChange, debounceMs = 250 } = opts;

  const [inputValue, setInputValue] = useState(controlled ?? defaultSearch);
  const [debouncedValue, setDebouncedValue] = useState(controlled ?? defaultSearch);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync controlled value inward
  useEffect(() => {
    if (controlled !== undefined) {
      setInputValue(controlled);
      setDebouncedValue(controlled);
    }
  }, [controlled]);

  const setSearch = useCallback((value: string) => {
    setInputValue(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setDebouncedValue(value);
      onChange?.(value);
    }, debounceMs);
  }, [debounceMs, onChange]);

  const clearSearch = useCallback(() => setSearch(''), [setSearch]);

  return { inputValue, debouncedValue, setSearch, clearSearch };
}
