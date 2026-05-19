/**
 * Basic example — sortable, searchable grid with CSV export.
 * Copy this into any React app that has gridline installed.
 */
import React from 'react';
import { Grid } from '@joffewilliam/gridline';
import type { ColumnDef } from '@joffewilliam/gridline';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  inStock: number;
  updatedAt: string;
}

const PRODUCTS: Product[] = [
  { id: 1, name: 'M6 × 20 SHCS',      category: 'Fastener', price: 0.12,  inStock: 480,  updatedAt: '2024-05-01' },
  { id: 2, name: 'M6 Split Washer',    category: 'Fastener', price: 0.06,  inStock: 64,   updatedAt: '2024-04-28' },
  { id: 3, name: 'O-ring 18mm, Buna',  category: 'Seal',     price: 0.45,  inStock: 220,  updatedAt: '2024-05-10' },
  { id: 4, name: 'Dowel Pin 6mm',      category: 'Pin',      price: 0.30,  inStock: 0,    updatedAt: '2024-04-15' },
  { id: 5, name: '1/4-20 SHCS, SS',   category: 'Fastener', price: 0.22,  inStock: 720,  updatedAt: '2024-05-12' },
  { id: 6, name: 'Snap Ring 1.000"',  category: 'Retainer', price: 0.80,  inStock: 90,   updatedAt: '2024-05-03' },
];

const columns: ColumnDef<Product>[] = [
  {
    key: 'name',
    header: 'Name',
    width: 220,
  },
  {
    key: 'category',
    header: 'Category',
    width: 120,
    filterable: true,
  },
  {
    key: 'price',
    header: 'Unit price',
    align: 'right',
    width: 100,
    render: v => `$${Number(v).toFixed(2)}`,
  },
  {
    key: 'inStock',
    header: 'In stock',
    align: 'right',
    width: 100,
    render: (v, row) => (
      <span style={{ color: Number(v) === 0 ? '#ef4444' : 'inherit' }}>
        {String(v)}
      </span>
    ),
  },
  {
    key: 'updatedAt',
    header: 'Last updated',
    width: 130,
    render: v => new Date(String(v)).toLocaleDateString(),
  },
];

export default function BasicExample() {
  return (
    <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <h2 style={{ marginBottom: 16 }}>Product inventory</h2>
      <Grid
        data={PRODUCTS}
        columns={columns}
        rowKey="id"
        height={400}
        searchable
        exportable
        exportFilename="products"
        selectable
        persistKey="basic-example"
        defaultSort={[{ key: 'name', direction: 'asc' }]}
        emptyMessage="No products found"
      />
    </div>
  );
}
