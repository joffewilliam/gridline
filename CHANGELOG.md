# Changelog

All notable changes to gridline will be documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

---

## [1.0.0] — 2026-05-19

Initial public release, extracted from [Stockpile](https://github.com/joffewilliam/stockpile) manufacturing inventory system.

### Added

- `Grid` component with virtual scrolling via `react-virtuoso`
- Multi-column sorting with `useSort` — smart comparators for numbers, dates, semver, and alphanumeric codes
- Row filtering with `useFilter` — `eq`, `neq`, `contains`, `starts_with`, `gt`, `gte`, `lt`, `lte`, `in`, `is_empty`, `is_not_empty` operators
- Constraint-aware filter values via `extractConstrainedValues` (cascading filter dropdowns)
- Debounced full-text search with `useSearch`
- Column visibility toggle with localStorage persistence via `useColumnVisibility`
- Single and multi-row selection with Shift-click range select via `useRowSelection`
- Inline cell editing with custom editor components via `useInlineEdit`
- Undo/redo for edits with `useUndoRedo` (Ctrl+Z / Ctrl+Y)
- CSV export respecting active filters and selection via `exportCsv`
- Persistent sort and column state via `persistKey` prop
- CSS custom property theming (`--gl-*` tokens)
- Full TypeScript definitions for all public APIs
- Unit test suite for sort and filter utilities

[Unreleased]: https://github.com/joffewilliam/gridline/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/joffewilliam/gridline/releases/tag/v1.0.0
