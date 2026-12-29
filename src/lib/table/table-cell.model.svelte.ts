// Each mounted cell owns its accepted render inputs. Hover spans are shared by all cells
// in one table, including rows that enter or leave the virtual window.
import { untrack } from 'svelte';
import type { RenderEmptyContent } from '../types';
import { readTableCellValue, resolveTableCellDisplay, type TableCell } from './table-cell.engine';
import type { TableLeaf } from './table-columns.engine';
import type { TableRow } from './table-tree.engine';
import type { TableColumn, TableKey } from './table.types';

export interface TableCellContent<Row extends object> {
  record: Row;
  index: number;
  render: TableColumn<Row>['render'];
  value: unknown;
  produced: RenderEmptyContent;
  text?: string;
  title?: string;
}

/** Retain the last render accepted by shouldCellUpdate until the cell unmounts. */
export function createCellContentReader<Row extends object>() {
  let accepted: TableCellContent<Row> | undefined;

  // The predicate compares original records without subscribing to unrelated owner state.
  return function readCellContent(leaf: TableLeaf<Row>, entry: { row: TableRow<Row>; index: number }) {
    if (leaf.service) {
      return undefined;
    }

    const { row: { record }, index } = entry;
    const { dataIndex, render, shouldCellUpdate } = leaf.column;
    const previous = accepted;
    if (previous && shouldCellUpdate && !untrack(() => shouldCellUpdate(record, previous.record))) {
      return previous;
    }

    const value = render ? readTableCellValue(record, dataIndex) : undefined;
    const produced = render && typeof render !== 'function'
      ? render.render(value, record, index) : undefined;
    const display = render ? undefined : resolveTableCellDisplay(record, dataIndex);
    const title = typeof produced === 'string' || typeof produced === 'number'
      ? String(produced) : display?.title;

    accepted = { record, index, render, value, produced, text: display?.text, title };
    return accepted;
  };
}

type CellMouseEvent = MouseEvent & { currentTarget: HTMLTableCellElement };

/** Track the row interval covered by the hovered cell, including merged rows. */
export function createTableCellHover(
  hoverable: () => boolean,
  hasCellProps: () => boolean,
  rows: () => readonly { row: { key: TableKey } }[]
) {
  let hovered = $state<{ key: TableKey; leaf: number; first: number; last: number }>();

  // A row at the same index after filtering or sorting can belong to a different record.
  function includes(first: number, last = first) {
    const current = hovered;
    return hoverable() && current !== undefined && current.first <= last && current.last >= first
      && rows()[current.first]?.row.key === current.key;
  }

  // A late mouseleave must not clear the cell that has just taken over.
  function clear(key: TableKey, leaf: number) {
    if (hovered?.key === key && hovered.leaf === leaf) {
      hovered = undefined;
    }
  }

  // A node removed from the virtual window may never receive mouseleave.
  function detach(key: TableKey, leaf: number) {
    return () => clear(key, leaf);
  }

  // Update the shared highlight before delivering the native event to the column owner.
  function events(cell: TableCell, key: TableKey, leaf: number, index: number) {
    if (!hoverable() || !hasCellProps()) {
      return undefined;
    }

    return {
      onmouseenter(event: CellMouseEvent) {
        const last = Math.min(rows().length - 1, index + Math.max(1, cell.rowSpan) - 1);
        hovered = { key, leaf, first: index, last };
        cell.attributes.onmouseenter?.(event);
      },
      onmouseleave(event: CellMouseEvent) {
        clear(key, leaf);
        cell.attributes.onmouseleave?.(event);
      }
    };
  }

  return { includes, detach, events };
}
