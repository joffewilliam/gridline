// Main component
export { Grid } from './components/Grid';

// Hooks — use these to build custom grid UIs
export { useSort } from './hooks/useSort';
export { useFilter } from './hooks/useFilter';
export { useSearch } from './hooks/useSearch';
export { useColumnVisibility } from './hooks/useColumnVisibility';
export { useRowSelection } from './hooks/useRowSelection';
export { useInlineEdit } from './hooks/useInlineEdit';
export { useUndoRedo } from './hooks/useUndoRedo';

// Utilities
export { sortRows, universalCompare, toggleSort, getFieldValue } from './lib/sort';
export { filterRows, searchRows, extractUniqueValues, extractConstrainedValues } from './lib/filter';
export { exportCsv, rowsToCsv, downloadCsv } from './lib/csv';
export { persistGet, persistSet, persistRemove } from './lib/persist';

// Types
export type {
  ColumnDef,
  GridProps,
  SortState,
  SortDirection,
  FilterState,
  FilterCondition,
  FilterOperator,
  CellContext,
  EditorProps,
  GridSelection,
  EditEntry,
  GridState,
} from './types';
