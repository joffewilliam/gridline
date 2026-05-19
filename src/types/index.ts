export type SortDirection = 'asc' | 'desc';

export interface SortState {
  key: string;
  direction: SortDirection;
}

export type FilterOperator = 'eq' | 'neq' | 'contains' | 'not_contains' | 'starts_with' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'is_empty' | 'is_not_empty';

export interface FilterCondition {
  operator: FilterOperator;
  value: unknown;
}

export type FilterState = Record<string, FilterCondition>;

export interface ColumnDef<TRow = Record<string, unknown>> {
  /** Field key on the row object, or a dot-path like "address.city". */
  key: string;
  /** Column header label. */
  header: string;
  /** Pixel width. Omit to auto-size. */
  width?: number;
  /** Minimum pixel width when resizing. Default 60. */
  minWidth?: number;
  /** Maximum pixel width when resizing. */
  maxWidth?: number;
  /** Text alignment within the cell. Default 'left'. */
  align?: 'left' | 'center' | 'right';
  /** Whether users can sort by this column. Default true. */
  sortable?: boolean;
  /** Whether this column participates in the toolbar filter panel. Default true. */
  filterable?: boolean;
  /** Hide this column initially. Controlled by useColumnVisibility. */
  hidden?: boolean;
  /** Pin the column so it doesn't scroll off-screen. */
  pin?: 'left' | 'right';
  /** Wrap long text or clip with an ellipsis tooltip. Default 'ellipsis'. */
  overflow?: 'wrap' | 'ellipsis' | 'clip';
  /** Show a tooltip with the full value when text is clipped. Default true. */
  tooltip?: boolean | ((value: unknown, row: TRow) => string);
  /** Whether this column is included in CSV exports. Default true. */
  exportable?: boolean;
  /** Custom cell renderer. Return null to fall back to default. */
  render?: (value: unknown, row: TRow, ctx: CellContext<TRow>) => React.ReactNode;
  /** Custom sort comparator. Receives two raw cell values. */
  comparator?: (a: unknown, b: unknown, direction: SortDirection) => number;
  /** Custom value accessor — use when `key` is not enough (e.g. computed fields). */
  getValue?: (row: TRow) => unknown;
  /** Inline-edit: make this cell editable when `editable` is enabled on the grid. */
  editable?: boolean | ((row: TRow) => boolean);
  /** Inline-edit: custom editor component. Defaults to a text input. */
  editor?: (props: EditorProps<TRow>) => React.ReactNode;
  /** Validation fn called on edit commit. Return an error string or null. */
  validate?: (value: unknown, row: TRow) => string | null;
  /** Class name(s) applied to every cell in this column. */
  className?: string;
  /** Class name applied to the header cell. */
  headerClassName?: string;
  /** Style applied to every cell in this column. */
  style?: React.CSSProperties;
}

export interface CellContext<TRow> {
  rowIndex: number;
  isSelected: boolean;
  isEditing: boolean;
  columnKey: string;
}

export interface EditorProps<TRow> {
  value: unknown;
  row: TRow;
  columnKey: string;
  onCommit: (value: unknown) => void;
  onCancel: () => void;
}

export interface GridSelection {
  /** Currently selected row keys. */
  selectedKeys: Set<string>;
  /** Toggle a row in/out of selection. */
  toggle: (key: string) => void;
  /** Select a range from the last clicked row to this one. */
  selectRange: (toKey: string) => void;
  /** Select or deselect all visible rows. */
  selectAll: (select: boolean) => void;
  /** Whether all visible rows are selected. */
  isAllSelected: boolean;
}

export interface EditEntry {
  rowKey: string;
  columnKey: string;
  prev: unknown;
  next: unknown;
  at: number;
}

export interface GridState<TRow = Record<string, unknown>> {
  sort: SortState[];
  filters: FilterState;
  search: string;
  hiddenColumns: Set<string>;
  selectedKeys: Set<string>;
  /** Pending (uncommitted) edits, keyed by `${rowKey}::${columnKey}`. */
  edits: Map<string, unknown>;
  /** Processed (sorted + filtered + searched) rows. */
  rows: TRow[];
}

export interface GridProps<TRow = Record<string, unknown>> {
  /** The data to display. Pass a stable reference to avoid unnecessary re-renders. */
  data: TRow[];
  /** Column definitions. */
  columns: ColumnDef<TRow>[];
  /**
   * A unique key per row. Can be a field name (must produce a unique string/number)
   * or a function that returns a string.
   */
  rowKey: keyof TRow | ((row: TRow) => string);

  // ── Dimensions ───────────────────────────────────────────────────────────
  /** Fixed height for the grid container. Required for virtual scrolling. */
  height?: number | string;
  /** Width. Defaults to "100%". */
  width?: number | string;
  /** Estimated row height used by the virtualizer. Default 38. */
  estimatedRowHeight?: number;
  /** Fixed row height. Skips estimation and avoids layout shift. */
  rowHeight?: number;

  // ── Features ─────────────────────────────────────────────────────────────
  /** Enable the search bar. Default false. */
  searchable?: boolean;
  /** Enable column sorting. Default true. */
  sortable?: boolean;
  /** Enable the filter panel. Default false. */
  filterable?: boolean;
  /** Enable row selection. Default false. Pass 'single' for single-row mode. */
  selectable?: boolean | 'single' | 'multi';
  /** Enable inline cell editing. Default false. */
  editable?: boolean;
  /** Allow column reordering via drag. Default false. */
  reorderable?: boolean;
  /** Allow column resizing via drag. Default false. */
  resizable?: boolean;
  /** Allow undo/redo for inline edits (Ctrl+Z / Ctrl+Y). Default false. */
  undoable?: boolean;
  /** Show an export button in the toolbar. Default false. */
  exportable?: boolean;

  // ── Events ───────────────────────────────────────────────────────────────
  onRowClick?: (row: TRow, index: number, event: React.MouseEvent) => void;
  onRowDoubleClick?: (row: TRow, index: number, event: React.MouseEvent) => void;
  onSelectionChange?: (selectedKeys: Set<string>, selectedRows: TRow[]) => void;
  onSortChange?: (sort: SortState[]) => void;
  onFilterChange?: (filters: FilterState) => void;
  onSearchChange?: (search: string) => void;
  /** Fired when the user commits an inline edit. Return false to reject. */
  onEdit?: (rowKey: string, columnKey: string, next: unknown, prev: unknown) => boolean | void | Promise<boolean | void>;

  // ── Toolbar slots ─────────────────────────────────────────────────────────
  /** Content rendered on the left side of the toolbar. */
  toolbarLeading?: React.ReactNode;
  /** Content rendered on the right side of the toolbar. */
  toolbarTrailing?: React.ReactNode;
  /** Replace the entire toolbar with a custom element. */
  toolbar?: React.ReactNode | null;

  // ── Customisation ─────────────────────────────────────────────────────────
  /** Class name applied to the outermost grid wrapper. */
  className?: string;
  style?: React.CSSProperties;
  rowClassName?: string | ((row: TRow, index: number) => string);
  rowStyle?: React.CSSProperties | ((row: TRow, index: number) => React.CSSProperties);

  // ── Loading / empty states ─────────────────────────────────────────────────
  loading?: boolean;
  loadingRenderer?: () => React.ReactNode;
  emptyRenderer?: () => React.ReactNode;
  emptyMessage?: string;

  // ── Persistence ───────────────────────────────────────────────────────────
  /**
   * A stable key used to persist column visibility and sort order to
   * localStorage. If omitted, nothing is persisted.
   */
  persistKey?: string;

  // ── Export ────────────────────────────────────────────────────────────────
  /** Filename for CSV export (without extension). Default "export". */
  exportFilename?: string;

  // ── Initial state ─────────────────────────────────────────────────────────
  defaultSort?: SortState[];
  defaultFilters?: FilterState;
  defaultHiddenColumns?: string[];

  // ── Controlled state ──────────────────────────────────────────────────────
  /** Control sort externally. Must also pass onSortChange. */
  sort?: SortState[];
  /** Control filters externally. Must also pass onFilterChange. */
  filters?: FilterState;
  /** Control search externally. Must also pass onSearchChange. */
  search?: string;
}

export type { React };
import type React from 'react';
