// Index measured row heights independently of scroll position. The visible range retains
// the previous row on an exact boundary and one extra row below the viewport.
// Based on @rc-component/virtual-list 1.5.1, MIT, vendor/LICENSE.rc-virtual-list.
export type VirtualScrollAlign = 'top' | 'bottom' | 'auto';

// Find the first row whose bottom touches the top edge or crosses the bottom edge.
function firstRow(bottoms: Float64Array, edge: number, includeEqual: boolean, ordered: boolean) {
  // Negative margins can make a row end above the previous row.
  if (!ordered) {
    return bottoms.findIndex(bottom => includeEqual ? bottom >= edge : bottom > edge);
  }

  let left = 0;
  let right = bottoms.length;
  while (left < right) {
    const middle = Math.floor((left + right) / 2);
    const bottom = bottoms[middle];
    if (includeEqual ? bottom >= edge : bottom > edge) {
      right = middle;
    }
    else {
      left = middle + 1;
    }
  }

  return left === bottoms.length ? -1 : left;
}

// The owning model replaces this lookup when the rows, measurements or layout inputs change.
export function createVirtualListWindow<Row, Key>(
  rows: readonly Row[],
  getKey: (row: Row) => Key,
  heights: ReadonlyMap<Key, number>,
  estimate: number,
  height: number | undefined,
  enabled = true,
  scrollWidth?: number
) {
  const useVirtual = Boolean(enabled && height && estimate);
  const viewport = height ?? 0;
  const last = rows.length - 1;
  // Measurements of removed rows still participate in the virtualization decision.
  let cachedHeight = 0;
  for (const value of heights.values()) cachedHeight += value;

  const virtual = useVirtual && (Math.max(estimate * rows.length, cachedHeight) > viewport
    || Boolean(scrollWidth));
  if (!virtual) {
    // A fitting list uses the actual content height only in bounded mode.
    return function fullWindow(_scrollTop: number, innerHeight: number) {
      return {
        useVirtual, virtual, start: 0, end: last, offset: undefined,
        scrollHeight: useVirtual ? innerHeight : undefined
      };
    };
  }

  const bottoms = new Float64Array(rows.length);
  let total = 0;
  let lastHeight = 0;
  let ordered = true;
  for (let index = 0; index < rows.length; index++) {
    const key = getKey(rows[index]);
    lastHeight = heights.get(key) ?? estimate;
    total += lastHeight;
    bottoms[index] = total;
    if (lastHeight < 0 || !Number.isFinite(total)) ordered = false;
  }

  // Scrolling reuses the cumulative heights. A summary can occupy the entire viewport.
  return function windowAt(scrollTop: number, _innerHeight: number, scrollTail = 0) {
    let start = firstRow(bottoms, scrollTop, true, ordered);
    let end = firstRow(bottoms, scrollTop + viewport, false, ordered);
    if (end === -1) end = last;
    let offset = start > 0 ? bottoms[start - 1] : 0;

    if (start === -1 && scrollTail > 0 && last >= 0) {
      start = last;
      offset = total - lastHeight;
    }
    else if (start === -1) {
      start = 0;
      end = Math.ceil(viewport / estimate);
    }

    return {
      useVirtual, virtual, start, end: Math.min(end + 1, last),
      offset, scrollHeight: total
    };
  };
}

// Collects the upper and lower borders on the keys in the order of lines.
export function virtualListSizes<Row, Key>(
  rows: readonly Row[],
  getKey: (row: Row) => Key,
  heights: ReadonlyMap<Key, number>,
  estimate: number
) {
  const sizes = new Map<Key, { top: number; bottom: number; }>();
  let top = 0;
  for (const row of rows) {
    const measurementKey = getKey(row);
    const measured = heights.get(measurementKey);
    const bottom = top + (measured ?? estimate);

    // getKey is called when reading the height and publishing the boundaries in the original order.
    const sizeKey = getKey(row);
    sizes.set(sizeKey, { top, bottom });
    top = bottom;
  }
  return sizes;
}

// Calculates a single passage scrollTo. unknown requests a re-measurement in the calling model.
export function virtualListScrollStep<Row, Key>(
  rows: readonly Row[],
  getKey: (row: Row) => Key,
  heights: ReadonlyMap<Key, number>,
  estimate: number,
  index: number,
  align: VirtualScrollAlign | undefined,
  offset: number,
  scrollTop: number,
  height: number
) {
  if (index < 0) {
    return { unknown: true, align };
  }
  const target = Math.min(rows.length - 1, index);
  let itemTop = 0;
  let itemBottom = 0;
  for (let cursor = 0; cursor <= target; cursor++) {
    itemTop = itemBottom;
    const rowKey = getKey(rows[cursor]);
    const measured = heights.get(rowKey);
    itemBottom += measured ?? estimate;
  }

  let remaining = align === 'top' ? offset : height - offset;
  let unknown = false;
  for (let cursor = target; cursor >= 0; cursor--) {
    const rowKey = getKey(rows[cursor]);
    const measured = heights.get(rowKey);
    if (measured === undefined) {
      unknown = true;
      break;
    }
    remaining -= measured;
    if (remaining <= 0) break;
  }
  if (align === 'top') {
    return { top: itemTop - offset, unknown, align };
  }
  if (align === 'bottom') {
    return { top: itemBottom - height + offset, unknown, align };
  }
  if (itemTop < scrollTop) {
    return { unknown, align: 'top' as const };
  }
  if (itemBottom > scrollTop + height) {
    return { unknown, align: 'bottom' as const };
  }
  return { unknown, align };
}
