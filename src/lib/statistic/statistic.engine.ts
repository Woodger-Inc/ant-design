// Statistic separates integer and decimal output so the renderer can style them independently.

import type { StatisticValue } from './statistic.types';

const plainNumber = new Intl.NumberFormat('en-US', {
  notation: 'standard', useGrouping: false, maximumSignificantDigits: 21
});

// Apply grouping and precision to the numeric portions of the supplied value.
export function formatStatisticValue(
  value: StatisticValue,
  precision?: number,
  decimalSeparator = '.',
  groupSeparator = ','
): { integer: string; decimal: string; } | { text: string; } {
  const raw = String(value);
  const text = typeof value === 'number' && raw.includes('e') ? plainNumber.format(value) : raw;
  const cells = text.match(/^(-?)(\d*)(\.(\d+))?$/);
  if (!cells || text === '-') {
    return { text };
  }

  const integer = (cells[2] || '0').replace(/\B(?=(\d{3})+(?!\d))/g, () => groupSeparator);
  let decimal = cells[4] || '';
  // Matches upstream Number.tsx. precision pads or truncates the string without rounding.
  if (typeof precision === 'number' && !Number.isNaN(precision))
    decimal = decimal.padEnd(precision, '0').slice(0, precision > 0 ? precision : 0);

  return {
    integer: `${cells[1]}${integer}`,
    decimal: decimal
      ? `${decimalSeparator}${decimal}`
      : ''
  };
}
