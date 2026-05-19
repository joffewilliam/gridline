# Getting started

## Installation

```bash
npm install @joffewilliam/gridline
```

gridline has three peer dependencies you need to install alongside it:

```bash
npm install react react-dom react-virtuoso
```

> **React 17, 18 or 19** are all supported. `react-virtuoso` must be v4 or later.

---

## Your first grid

### 1. Define your columns

Columns are plain objects. The minimum required fields are `key` and `header`:

```tsx
import type { ColumnDef } from '@joffewilliam/gridline';

interface Order {
  id: string;
  customer: string;
  amount: number;
  status: 'pending' | 'paid' | 'shipped';
}

const columns: ColumnDef<Order>[] = [
  { key: 'id',       header: 'Order #'  },
  { key: 'customer', header: 'Customer' },
  { key: 'amount',   header: 'Amount', align: 'right',
    render: v => `$${Number(v).toFixed(2)}` },
  { key: 'status',   header: 'Status'   },
];
```

### 2. Render the grid

```tsx
import { Grid } from '@joffewilliam/gridline';

export function OrdersTable({ orders }: { orders: Order[] }) {
  return (
    <Grid
      data={orders}
      columns={columns}
      rowKey="id"
      height={500}
    />
  );
}
```

That's it. You now have a sortable grid with virtual scrolling for free.

---

## Common additions

### Search

```tsx
<Grid ... searchable />
```

Adds a debounced search box above the table that searches across all visible columns.

### Selection

```tsx
<Grid
  ...
  selectable           // or selectable="single"
  onSelectionChange={(keys, rows) => console.log(keys)}
/>
```

Click a row to select it. Hold Shift and click another to select a range.

### Export

```tsx
<Grid
  ...
  exportable
  exportFilename="orders-2024"
/>
```

Adds an "Export CSV" button. If rows are selected, only the selection is exported.

### Persistence

```tsx
<Grid
  ...
  persistKey="orders-grid"
/>
```

Column visibility and sort state are saved to `localStorage` under this namespace and restored on next render.

---

## Styling

gridline is intentionally unstyled by default — it inherits your app's font and colours. Use CSS custom properties to adapt it:

```css
/* globals.css */
[data-gridline] {
  --gl-border: #e2e8f0;
  --gl-header-bg: #f1f5f9;
  --gl-selected-bg: #dbeafe;
  --gl-row-height: 40px;
  --gl-cell-x: 16px;
}
```

Or target a specific instance:

```tsx
<Grid className="my-orders-grid" ... />
```

```css
.my-orders-grid {
  --gl-selected-bg: #fef9c3; /* yellow for this grid */
}
```

---

## Next steps

- [Column definitions](./column-definitions.md) — full reference for `ColumnDef`
- [API reference](./api-reference.md) — all props, hooks, and utilities
- [examples/](../examples/) — runnable code samples
