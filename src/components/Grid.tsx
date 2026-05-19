import React, { useMemo, useCallback, useState, useEffect, useRef } from 'react';
import { TableVirtuoso } from 'react-virtuoso';

import type { GridProps, ColumnDef } from '../types';
import { sortRows, getFieldValue } from '../lib/sort';
import { filterRows, searchRows } from '../lib/filter';
import { exportCsv } from '../lib/csv';
import { useSort } from '../hooks/useSort';
import { useFilter } from '../hooks/useFilter';
import { useSearch } from '../hooks/useSearch';
import { useColumnVisibility } from '../hooks/useColumnVisibility';
import { useRowSelection } from '../hooks/useRowSelection';
import { useInlineEdit } from '../hooks/useInlineEdit';

const DEFAULT_ROW_HEIGHT = 38;
const DEFAULT_ESTIMATED_HEIGHT = 38;

function getRowKey<T>(row: T, rowKey: GridProps<T>['rowKey']): string {
  if (typeof rowKey === 'function') return rowKey(row);
  return String((row as Record<string, unknown>)[rowKey as string] ?? '');
}

export function Grid<T extends Record<string, unknown>>(props: GridProps<T>) {
  const {
    data,
    columns,
    rowKey,
    height = 500,
    width = '100%',
    estimatedRowHeight = DEFAULT_ESTIMATED_HEIGHT,
    rowHeight,
    searchable = false,
    sortable = true,
    filterable = false,
    selectable = false,
    editable = false,
    undoable = false,
    exportable = false,
    persistKey,
    onRowClick,
    onRowDoubleClick,
    onSelectionChange,
    onSortChange,
    onFilterChange,
    onSearchChange,
    onEdit,
    toolbarLeading,
    toolbarTrailing,
    toolbar,
    className = '',
    style,
    rowClassName,
    rowStyle,
    loading = false,
    loadingRenderer,
    emptyRenderer,
    emptyMessage = 'No data',
    exportFilename = 'export',
    defaultSort,
    defaultFilters,
    defaultHiddenColumns,
    sort: controlledSort,
    filters: controlledFilters,
    search: controlledSearch,
  } = props;

  const getKey = useCallback((row: T) => getRowKey(row, rowKey), [rowKey]);

  // ── Sort ────────────────────────────────────────────────────────────────────
  const { sort, onHeaderClick, getSortDir, getSortIndex } = useSort({
    defaultSort,
    controlled: controlledSort,
    onChange: onSortChange,
    persistKey,
  });

  // ── Filter ──────────────────────────────────────────────────────────────────
  const { filters, setFilter, clearFilter, clearAllFilters, activeCount: activeFilterCount } = useFilter({
    defaultFilters,
    controlled: controlledFilters,
    onChange: onFilterChange,
  });

  // ── Search ──────────────────────────────────────────────────────────────────
  const { inputValue: searchInput, debouncedValue: search, setSearch, clearSearch } = useSearch({
    controlled: controlledSearch,
    onChange: onSearchChange,
  });

  // ── Column visibility ────────────────────────────────────────────────────────
  const { visibleColumns, hiddenColumns, toggle: toggleColumn, showAll: showAllColumns } = useColumnVisibility(columns, {
    defaultHidden: defaultHiddenColumns,
    persistKey,
  });

  // ── Row selection ────────────────────────────────────────────────────────────
  const { selectedKeys, isSelected, toggle: toggleSelection, selectAll, isAllSelected, selectedCount, selectedRows } =
    useRowSelection(data, getKey, {
      mode: selectable === 'single' ? 'single' : 'multi',
      onChange: onSelectionChange,
    });

  // ── Inline editing ───────────────────────────────────────────────────────────
  const [activeCell, setActiveCell] = useState<{ rowKey: string; colKey: string } | null>(null);
  const { edits, commitEdit, isDirty, clearEdits, undo, redo, canUndo, canRedo } = useInlineEdit({
    undoable,
    onEdit,
  });

  // Keyboard shortcut for undo/redo
  useEffect(() => {
    if (!undoable) return;
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [undoable, undo, redo]);

  // ── Processed rows ───────────────────────────────────────────────────────────
  const processedRows = useMemo(() => {
    let rows = data;
    if (Object.keys(filters).length) rows = filterRows(rows, filters, columns);
    if (search) rows = searchRows(rows, search, columns);
    if (sort.length) rows = sortRows(rows, sort, columns);
    return rows;
  }, [data, filters, search, sort, columns]);

  // ── Export ───────────────────────────────────────────────────────────────────
  const handleExport = useCallback(() => {
    exportCsv(processedRows, visibleColumns, {
      filename: exportFilename,
      selectedKeys: selectedKeys.size > 0 ? selectedKeys : undefined,
      rowKey: getKey,
    });
  }, [processedRows, visibleColumns, exportFilename, selectedKeys, getKey]);

  // ── Toolbar ──────────────────────────────────────────────────────────────────
  const showToolbar = toolbar !== null && (searchable || filterable || exportable || toolbarLeading || toolbarTrailing);

  // ── Rendering helpers ─────────────────────────────────────────────────────────

  function renderSortIndicator(key: string) {
    const dir = getSortDir(key);
    const idx = getSortIndex(key);
    if (!dir) return null;
    return (
      <span style={{ marginLeft: 4, fontSize: 11, color: 'inherit', opacity: 0.7 }}>
        {dir === 'asc' ? '↑' : '↓'}
        {sort.length > 1 && <sup style={{ fontSize: 9 }}>{idx + 1}</sup>}
      </span>
    );
  }

  function renderCell(row: T, col: ColumnDef<T>, rowIdx: number) {
    const key = getKey(row);
    const isEditingThis = activeCell?.rowKey === key && activeCell?.colKey === col.key;
    const originalValue = col.getValue ? col.getValue(row) : getFieldValue(row, col.key);
    const value = edits.has(`${key}::${col.key}`) ? edits.get(`${key}::${col.key}`) : originalValue;

    if (editable && col.editable !== false && isEditingThis) {
      const EditorComponent = col.editor;
      if (EditorComponent) {
        return (
          <EditorComponent
            value={value}
            row={row}
            columnKey={col.key}
            onCommit={next => {
              commitEdit(key, col.key, next, originalValue);
              setActiveCell(null);
            }}
            onCancel={() => setActiveCell(null)}
          />
        );
      }
      return (
        <input
          autoFocus
          defaultValue={String(value ?? '')}
          style={{ width: '100%', border: '1px solid #aaa', padding: '2px 4px', fontSize: 'inherit', fontFamily: 'inherit' }}
          onBlur={e => {
            commitEdit(key, col.key, e.target.value, originalValue);
            setActiveCell(null);
          }}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              commitEdit(key, col.key, (e.target as HTMLInputElement).value, originalValue);
              setActiveCell(null);
            }
            if (e.key === 'Escape') setActiveCell(null);
          }}
        />
      );
    }

    const rendered = col.render
      ? col.render(value, row, { rowIndex: rowIdx, isSelected: isSelected(key), isEditing: isEditingThis, columnKey: col.key })
      : String(value ?? '');

    const cellStyle: React.CSSProperties = {
      overflow: col.overflow === 'wrap' ? undefined : 'hidden',
      textOverflow: col.overflow === 'wrap' ? undefined : 'ellipsis',
      whiteSpace: col.overflow === 'wrap' ? undefined : 'nowrap',
      textAlign: col.align,
      width: col.width,
      minWidth: col.minWidth ?? 60,
      maxWidth: col.maxWidth,
      padding: '0 var(--gl-cell-x, 12px)',
      height: rowHeight ? `${rowHeight}px` : `var(--gl-row-height, ${DEFAULT_ROW_HEIGHT}px)`,
      display: 'flex',
      alignItems: 'center',
      cursor: editable && col.editable !== false ? 'text' : undefined,
      ...(col.style ?? {}),
    };

    const shouldTooltip = col.tooltip !== false && col.overflow !== 'wrap';
    const tooltipText = typeof col.tooltip === 'function'
      ? col.tooltip(value, row)
      : String(value ?? '');

    return (
      <div
        title={shouldTooltip ? tooltipText : undefined}
        style={cellStyle}
        className={col.className}
        onDoubleClick={editable && col.editable !== false ? () => setActiveCell({ rowKey: key, colKey: col.key }) : undefined}
      >
        {rendered}
        {isDirty(key, col.key) && (
          <span style={{ display: 'inline-block', width: 4, height: 4, borderRadius: '50%', background: '#f97316', marginLeft: 4, flexShrink: 0 }} />
        )}
      </div>
    );
  }

  // ── Component ─────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className={`gl-grid ${className}`} style={{ width, height, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>
        {loadingRenderer ? loadingRenderer() : <span style={{ color: '#888', fontSize: 13 }}>Loading…</span>}
      </div>
    );
  }

  return (
    <div
      className={`gl-grid ${className}`}
      style={{ width, display: 'flex', flexDirection: 'column', ...style }}
      data-gridline
    >
      {/* Toolbar */}
      {toolbar !== undefined ? (
        toolbar
      ) : showToolbar ? (
        <div className="gl-toolbar" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', flexShrink: 0 }}>
          {toolbarLeading}
          {searchable && (
            <input
              type="search"
              value={searchInput}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search…"
              className="gl-search-input"
              style={{ flex: '0 0 240px', padding: '5px 10px', border: '1px solid #ddd', borderRadius: 4, fontSize: 13 }}
            />
          )}
          {filterable && activeFilterCount > 0 && (
            <button
              className="gl-btn gl-btn-ghost"
              onClick={clearAllFilters}
              style={{ fontSize: 12, padding: '4px 8px' }}
            >
              Clear {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''}
            </button>
          )}
          {undoable && (
            <>
              <button className="gl-btn gl-btn-ghost" onClick={undo} disabled={!canUndo} style={{ fontSize: 12, padding: '4px 6px' }} title="Undo (Ctrl+Z)">↩</button>
              <button className="gl-btn gl-btn-ghost" onClick={redo} disabled={!canRedo} style={{ fontSize: 12, padding: '4px 6px' }} title="Redo (Ctrl+Y)">↪</button>
            </>
          )}
          <span style={{ flex: 1 }} />
          {selectedCount > 0 && (
            <span style={{ fontSize: 12, color: '#888' }}>{selectedCount} selected</span>
          )}
          {exportable && (
            <button className="gl-btn gl-btn-ghost" onClick={handleExport} style={{ fontSize: 12, padding: '4px 8px' }}>
              Export CSV
            </button>
          )}
          {toolbarTrailing}
        </div>
      ) : null}

      {/* Table */}
      {processedRows.length === 0 ? (
        <div className="gl-empty" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: 13, minHeight: 80 }}>
          {emptyRenderer ? emptyRenderer() : emptyMessage}
        </div>
      ) : (
        <div style={{ flex: 1, height }}>
          <TableVirtuoso
            style={{ height: '100%', width: '100%' }}
            data={processedRows}
            fixedItemHeight={rowHeight ?? estimatedRowHeight}
            fixedHeaderContent={() => (
              <tr>
                {selectable && (
                  <th style={{ width: 40, padding: '0 12px', background: 'var(--gl-header-bg, #fafafa)' }}>
                    {selectable !== 'single' && (
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        onChange={e => selectAll(e.target.checked)}
                      />
                    )}
                  </th>
                )}
                {visibleColumns.map(col => (
                  <th
                    key={col.key}
                    className={`gl-th ${col.headerClassName ?? ''}`}
                    style={{
                      textAlign: col.align ?? 'left',
                      width: col.width,
                      minWidth: col.minWidth ?? 60,
                      maxWidth: col.maxWidth,
                      padding: '0 var(--gl-cell-x, 12px)',
                      height: `var(--gl-header-height, ${DEFAULT_ROW_HEIGHT}px)`,
                      cursor: sortable && col.sortable !== false ? 'pointer' : undefined,
                      userSelect: 'none',
                      background: 'var(--gl-header-bg, #fafafa)',
                      borderBottom: '1px solid var(--gl-border, #e5e7eb)',
                      fontWeight: 500,
                      fontSize: 12,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: 'var(--gl-header-color, #6b7280)',
                      whiteSpace: 'nowrap',
                    }}
                    onClick={sortable && col.sortable !== false
                      ? e => onHeaderClick(col.key, e.shiftKey)
                      : undefined}
                  >
                    {col.header}
                    {sortable && col.sortable !== false && renderSortIndicator(col.key)}
                  </th>
                ))}
              </tr>
            )}
            itemContent={(index, row) => {
              const key = getKey(row);
              const selected = isSelected(key);
              const rClassName = typeof rowClassName === 'function' ? rowClassName(row, index) : (rowClassName ?? '');
              const rStyle = typeof rowStyle === 'function' ? rowStyle(row, index) : (rowStyle ?? {});
              return (
                <>
                  {selectable && (
                    <td style={{ width: 40, padding: '0 12px' }}>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleSelection(key)}
                      />
                    </td>
                  )}
                  {visibleColumns.map(col => (
                    <td
                      key={col.key}
                      className={`gl-td ${col.className ?? ''}`}
                      style={{
                        padding: 0,
                        borderBottom: '1px solid var(--gl-border, #e5e7eb)',
                      }}
                    >
                      {renderCell(row, col, index)}
                    </td>
                  ))}
                </>
              );
            }}
            components={{
              TableRow: ({ 'data-index': index, item, ...trProps }) => {
                const row = item as T;
                const key = getKey(row);
                const selected = isSelected(key);
                const rStyle = typeof rowStyle === 'function' ? rowStyle(row, index ?? 0) : (rowStyle ?? {});
                const rClassName = typeof rowClassName === 'function' ? rowClassName(row, index ?? 0) : (rowClassName ?? '');
                return (
                  <tr
                    {...(trProps as React.HTMLProps<HTMLTableRowElement>)}
                    data-index={index}
                    data-selected={selected || undefined}
                    className={`gl-tr ${selected ? 'gl-tr--selected' : ''} ${rClassName}`}
                    style={{
                      background: selected ? 'var(--gl-selected-bg, #eff6ff)' : undefined,
                      cursor: onRowClick ? 'pointer' : undefined,
                      ...rStyle,
                    }}
                    onClick={e => {
                      if (selectable) toggleSelection(key, e.shiftKey);
                      onRowClick?.(row, index ?? 0, e);
                    }}
                    onDoubleClick={e => onRowDoubleClick?.(row, index ?? 0, e)}
                  />
                );
              },
            }}
          />
        </div>
      )}
    </div>
  );
}

Grid.displayName = 'Grid';
