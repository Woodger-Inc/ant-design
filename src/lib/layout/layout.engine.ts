// Sider widths accept CSS units and pixel counts. Responsive collapse belongs to the component.

import { getInlineStyleDeclarations } from '../style/inline-style.engine';
import type { GridBreakpoint } from '../grid/grid.types';

// Match Sider's fractional max-width queries at the lower edge of each Grid breakpoint.
export const siderMaxWidths: Record<GridBreakpoint, string> = {
  xs: '479.98px',
  sm: '575.98px',
  md: '767.98px',
  lg: '991.98px',
  xl: '1199.98px',
  xxl: '1599.98px',
  xxxl: '1919.98px'
};
// Append px to numeric widths and pass CSS dimensions through unchanged.
export function layoutSiderWidth(value: number | string): string {
  return !Number.isNaN(Number.parseFloat(String(value))) && Number.isFinite(Number(value))
    ? `${value}px`
    : String(value);
}

// A custom surface can be light even inside a dark Sider. Keep the caller's foreground.
export function hasLayoutBackground(style: string) {
  for (const { property } of getInlineStyleDeclarations([style])) {
    if (/^background(?:-color|-image)?$/i.test(property)) return true;
  }
  return false;
}
