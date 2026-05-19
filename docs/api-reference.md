# API Reference

## `<Grid />`

The main component. All props are optional except `data`, `columns`, and `rowKey`.

### Required props

| Prop | Type | Description |
|---|---|---|
| `data` | `T[]` | Rows to display |
| `columns` | `ColumnDef<T>[]` | Column definitions |
| `rowKey` | `keyof T \| (row: T) => string` | Unique key per row |

### Dimension props

| Prop | Type | Default | Description |
|---|---|---|---|
| `height` | `number \| string` | `500` | Container height (required for virtual scroll) |
| `width` | `number \| string` | `'100%'` | Container width |
| `estimatedRowHeight` | `number` | `38` | Hint for the virtualizer |
| `rowHeight` | `number` | — | Fixed row height; skips estimation |

### Feature flags

| Prop | Type | Default | Description |
|---|---|---|---|
| `searchable` | `boolean` | `false` | Show search input in toolbar |
| `sortable` | `boolean` | `true` | Enable header-click sorting |
| `filterable` | `boolean` | `false` | Enable filter panel |
| `selectable` | `boolean \| 'single' \| 'multi'` | `false` | Row selection |
| `editable` | `boolean` | `false` | Inline cell editing |
| `undoable` | `boolean` | `false` | Undo/redo for edits (Ctrl+Z / Ctrl+Y) |
| `exportable` | `boolean` | `false` | Show CSV export button |
| `resizable` | `boolean` | `false` | Column resize by dragging |
| `reorderable` | `boolean` | `false` | Column reorder by dragging |

### Event props

| Prop | Type | Description |
|---|---|---|
| `onRowClick` | `(row, index, event) => void` | Row click |
| `onRowDoubleClick` | `(row, index, event) => void` | Row double-click |
| `onSelectionChange` | `(keys, rows) => void` | Selection changed |
| `onSortChange` | `(sort: SortState[]) => void` | Sort changed |
| `onFilterChange` | `(filters: FilterState) => void` | Filters changed |
| `onSearchChange` | `(search: string) => void` | Search query changed |
| `onEdit` | `(rowKey, colKey, next, prev) => boolean \| void \| Promise<...>` | Cell edit committed. Return `false` to reject. |

### Toolbar props

| Prop | Type | Description |
|---|---|---|
| `toolbarLeading` | `ReactNode` | Slot left of search |
| `toolbarTrailing` | `ReactNode` | Slot right of export button |
| `toolbar` | `ReactNode \| null` | Replace the entire toolbar; pass `null` to hide |

### Persistence / defaults

| Prop | Type | Description |
|---|---|---|
| `persistKey` | `string` | localStorage namespace for sort + column visibility |
| `exportFilename` | `string` | CSV download filename (no extension) |
| `defaultSort` | `SortState[]` | Initial sort state |
| `defaultFilters` | `FilterState` | Initial filter state |
| `defaultHiddenColumns` | `string[]` | Columns hidden on first render |

### Controlled props

Pass these alongside the corresponding `on*Change` handler to control state externally:

| Prop | Type |
|---|---|
| `sort` | `SortState[]` |
| `filters` | `FilterState` |
| `search` | `string` |

---

## Hooks

### `useSort(opts)`

```ts
const { sort, setSort, onHeaderClick, getSortDir, getSortIndex } = useSort({
  defaultSort?: SortState[];
  controlled?: SortState[];
  onChange?: (sort: SortState[]) => void;
  persistKey?: string;
});
```

### `useFilter(opts)`

```ts
const { filters, setFilter, clearFilter, clearAllFilters, activeCount, hasFilter } = useFilter({
  defaultFilters?: FilterState;
  controlled?: FilterState;
  onChange?: (filters: FilterState) => void;
});
```

### `useSearch(opts)`

```ts
const { inputValue, debouncedValue, setSearch, clearSearch } = useSearch({
  defaultSearch?: string;
  controlled?: string;
  onChange?: (search: string) => void;
  debounceMs?: number; // default 250
});
```

### `useColumnVisibility(columns, opts)`

```ts
const { hiddenColumns, isVisible, toggle, show, hide, showAll, visibleColumns } =
  useColumnVisibility(columns, {
    defaultHidden?: string[];
    persistKey?: string;
  });
```

### `useRowSelection(rows, getKey, opts)`

```ts
const {
  selectedKeys, isSelected, toggle, selectRange, selectAll, clear,
  isAllSelected, selectedRows, selectedCount,
} = useRowSelection(rows, (row) => row.id, {
  mode?: 'single' | 'multi'; // default 'multi'
  onChange?: (keys, rows) => void;
});
```

### `useInlineEdit(opts)`

```ts
const {
  edits, getCellValue, commitEdit, cancelEdit, isDirty, clearEdits,
  undo, redo, canUndo, canRedo,
} = useInlineEdit({
  undoable?: boolean;
  onEdit?: (rowKey, colKey, next, prev) => boolean | void | Promise<...>;
});
```

### `useUndoRedo(initial, opts)`

Generic undo/redo stack — not specific to grids:

```ts
const { state, push, undo, redo, canUndo, canRedo, reset } = useUndoRedo(initialValue, {
  maxHistory?: number; // default 100
});
```

---

## Utility functions

### Sort

```ts
sortRows(rows, sortState, columns)         // apply sort state to rows
universalCompare(a, b, direction)          // smart comparator
toggleSort(current, key, multiSort?)       // cycle asc → desc → off
getFieldValue(row, key)                    // dot-path accessor
```

### Filter

```ts
filterRows(rows, filters, columns)                         // apply filter state
searchRows(rows, query, columns)                           // full-text search
extractUniqueValues(rows, key, column?)                    // values for dropdowns
extractConstrainedValues(rows, key, activeFilters, cols)  // cascading values
```

### Export

```ts
exportCsv(rows, columns, { filename?, selectedKeys?, rowKey? })
rowsToCsv(rows, columns, opts)  // returns CSV string (no download)
downloadCsv(content, filename)  // triggers browser download
```

### Persistence

```ts
persistSet(key, value)         // write to localStorage
persistGet(key, fallback)      // read with typed fallback
persistRemove(key)             // delete key
```

---

## CSS custom properties

| Property | Default | Description |
|---|---|---|
| `--gl-row-height` | `38px` | Row height |
| `--gl-header-height` | `38px` | Header row height |
| `--gl-cell-x` | `12px` | Horizontal cell padding |
| `--gl-border` | `#e5e7eb` | Row/column border color |
| `--gl-header-bg` | `#fafafa` | Header background |
| `--gl-header-color` | `#6b7280` | Header text color |
| `--gl-selected-bg` | `#eff6ff` | Selected row background |

---

## TypeScript types

All types are exported from the main package entry:

```ts
import type {
  ColumnDef, GridProps,
  SortState, SortDirection,
  FilterState, FilterCondition, FilterOperator,
  CellContext, EditorProps,
  GridSelection, EditEntry, GridState,
} from '@joffewilliam/gridline';
```
