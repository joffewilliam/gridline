/**
 * Inline editing example — double-click any cell in the "Status" or "Notes"
 * column to edit. Ctrl+Z undoes commits. Edits are pushed to an imaginary API.
 */
import React from 'react';
import { Grid } from '@joffewilliam/gridline';
import type { ColumnDef, EditorProps } from '@joffewilliam/gridline';

interface Job {
  id: string;
  title: string;
  customer: string;
  qty: number;
  status: 'queued' | 'in_progress' | 'shipping' | 'done';
  notes: string;
}

const JOBS: Job[] = [
  { id: 'J-1042', title: 'Pressure manifold housing', customer: 'Halberd',   qty: 24,  status: 'in_progress', notes: '' },
  { id: 'J-1043', title: '1" hex shaft, 48 pcs',      customer: 'Cobalt',    qty: 48,  status: 'queued',      notes: 'Awaiting stock' },
  { id: 'J-1044', title: 'Mounting brackets, anodized',customer: 'Northtek', qty: 200, status: 'queued',      notes: '' },
  { id: 'J-1039', title: 'Sleeve adapters, 0.875 OD', customer: 'Halberd',   qty: 60,  status: 'shipping',    notes: 'Rush' },
];

const STATUS_COLORS: Record<string, string> = {
  queued: '#6b7280',
  in_progress: '#f97316',
  shipping: '#3b82f6',
  done: '#22c55e',
};

function StatusEditor({ value, onCommit, onCancel }: EditorProps<Job>) {
  return (
    <select
      autoFocus
      defaultValue={String(value)}
      onChange={e => onCommit(e.target.value)}
      onBlur={e => onCommit(e.target.value)}
      onKeyDown={e => e.key === 'Escape' && onCancel()}
      style={{ width: '100%', fontSize: 'inherit', fontFamily: 'inherit' }}
    >
      <option value="queued">Queued</option>
      <option value="in_progress">In progress</option>
      <option value="shipping">Shipping</option>
      <option value="done">Done</option>
    </select>
  );
}

const columns: ColumnDef<Job>[] = [
  { key: 'id',       header: 'Job #',    width: 80 },
  { key: 'title',    header: 'Title',    width: 240 },
  { key: 'customer', header: 'Customer', width: 100 },
  { key: 'qty',      header: 'Qty',      width: 60, align: 'right' },
  {
    key: 'status',
    header: 'Status',
    width: 130,
    editable: true,
    editor: StatusEditor,
    render: v => (
      <span style={{ color: STATUS_COLORS[String(v)] ?? '#888', fontWeight: 500, textTransform: 'capitalize' }}>
        {String(v).replace('_', ' ')}
      </span>
    ),
  },
  {
    key: 'notes',
    header: 'Notes',
    editable: true,
    overflow: 'ellipsis',
    tooltip: true,
  },
];

export default function InlineEditingExample() {
  return (
    <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <h2 style={{ marginBottom: 4 }}>Job board</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 16 }}>
        Double-click Status or Notes to edit. Ctrl+Z to undo.
      </p>
      <Grid
        data={JOBS}
        columns={columns}
        rowKey="id"
        height={350}
        editable
        undoable
        onEdit={async (rowKey, colKey, next, prev) => {
          console.log(`Edit: ${rowKey}.${colKey} = ${String(next)} (was: ${String(prev)})`);
          // In a real app: return await api.patch(rowKey, { [colKey]: next });
          return true;
        }}
      />
    </div>
  );
}
