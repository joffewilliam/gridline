# Column definitions

Every column in gridline is described by a `ColumnDef<T>` object. Here is a full annotated reference.

## Minimal column

```ts
{ key: 'name', header: 'Name' }
```

`key` is the field name on your row object (or a dot-path for nested objects like `"address.city"`). `header` is what appears in the column heading.

---

## Layout

### `width`

Fixed column width in pixels. When omitted the column shares remaining space.

```ts
{ key: 'id', header: 'ID', width: 80 }
```

### `minWidth` / `maxWidth`

Bounds used when `resizable` is enabled on the grid:

```ts
{ key: 'description', header: 'Description', minWidth: 120, maxWidth: 600 }
```

### `align`

```ts
{ key: 'qty', header: 'Qty', align: 'right' }  // 'left' | 'center' | 'right'
```

### `pin`

Keep a column on-screen while scrolling horizontally:

```ts
{ key: 'name', header: 'Name', pin: 'left' }
```

### `overflow`

How to handle text that doesn't fit in the cell:

```ts
{ key: 'notes', header: 'Notes', overflow: 'ellipsis' }  // default
{ key: 'notes', header: 'Notes', overflow: 'wrap' }
{ key: 'notes', header: 'Notes', overflow: 'clip' }
```

### `tooltip`

Show the full value in a native title tooltip when text is clipped:

```ts
{ key: 'notes', header: 'Notes', tooltip: true }                     // show raw value
{ key: 'notes', header: 'Notes', tooltip: (v, row) => `${row.id}: ${v}` } // custom text
```

---

## Data access

### `getValue`

Use when the field you want to display is computed rather than directly on the row:

```ts
{
  key: 'fullName',
  header: 'Name',
  getValue: row => `${row.firstName} ${row.lastName}`,
}
```

### Dot-path keys

Access nested objects directly with a dot-path `key`:

```ts
{ key: 'address.city', header: 'City' }
```

---

## Display

### `render`

Custom cell content — return any React node:

```ts
{
  key: 'status',
  header: 'Status',
  render: (value, row, ctx) => (
    <span style={{ color: value === 'active' ? 'green' : 'red' }}>
      {String(value)}
    </span>
  ),
}
```

The third argument `ctx` provides:

```ts
interface CellContext<T> {
  rowIndex: number;
  isSelected: boolean;
  isEditing: boolean;
  columnKey: string;
}
```

---

## Sorting

### `sortable`

```ts
{ key: 'name', header: 'Name', sortable: false }  // disable sorting for this column
```

All columns are sortable by default when `sortable` is enabled on the grid.

### `comparator`

Override the default sort logic with a custom comparator:

```ts
{
  key: 'priority',
  header: 'Priority',
  comparator: (a, b, dir) => {
    const order = { urgent: 0, high: 1, medium: 2, low: 3 };
    const diff = (order[a as string] ?? 99) - (order[b as string] ?? 99);
    return dir === 'asc' ? diff : -diff;
  },
}
```

---

## Filtering

### `filterable`

```ts
{ key: 'category', header: 'Category', filterable: true }
```

When `filterable` is enabled on the grid, columns with `filterable: true` appear in the filter panel.

---

## Inline editing

### `editable`

```ts
{ key: 'notes', header: 'Notes', editable: true }

// Conditionally editable
{ key: 'price', header: 'Price', editable: (row) => row.isEditable }
```

### `editor`

Provide a custom input component:

```ts
{
  key: 'status',
  header: 'Status',
  editable: true,
  editor: ({ value, onCommit, onCancel }) => (
    <select
      autoFocus
      defaultValue={String(value)}
      onChange={e => onCommit(e.target.value)}
      onKeyDown={e => e.key === 'Escape' && onCancel()}
    >
      <option value="active">Active</option>
      <option value="inactive">Inactive</option>
    </select>
  ),
}
```

### `validate`

Return an error string if the value is invalid, or `null` if it's ok:

```ts
{
  key: 'qty',
  header: 'Qty',
  editable: true,
  validate: (value) => {
    const n = Number(value);
    if (isNaN(n) || n < 0) return 'Must be a non-negative number';
    return null;
  },
}
```

---

## Export

### `exportable`

```ts
{ key: 'internalId', header: 'Internal ID', exportable: false }
```

All columns are included in CSV exports by default. Set `exportable: false` to exclude a column.

---

## Styling

### `className` / `style`

Applied to every cell (`<td>`) in the column:

```ts
{
  key: 'qty',
  header: 'Qty',
  className: 'font-mono tabular-nums',
  style: { fontVariantNumeric: 'tabular-nums' },
}
```

### `headerClassName`

Applied to the column's `<th>` element only.
