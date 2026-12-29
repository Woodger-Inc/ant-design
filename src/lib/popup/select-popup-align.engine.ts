import type { PopupSourceAlign } from './popup-position.engine';
import type { PopupOverflow } from '../types';

/** Ant Design 6.6.8 Select/TreeSelect/Cascader defaults; MIT, vendor/LICENSE.ant-design. */
export function selectPopupBuiltinPlacements(
  popupOverflow?: PopupOverflow
): Readonly<Record<string, PopupSourceAlign>> {
  const shared = {
    overflow: { adjustX: true, adjustY: true, shiftY: true },
    htmlRegion: popupOverflow === 'scroll' ? 'scroll' as const : 'visible' as const,
    dynamicInset: true
  };
  return {
    bottomLeft: { ...shared, points: ['tl', 'bl'], offset: [0, 4] },
    bottomRight: { ...shared, points: ['tr', 'br'], offset: [0, 4] },
    topLeft: { ...shared, points: ['bl', 'tl'], offset: [0, -4] },
    topRight: { ...shared, points: ['br', 'tr'], offset: [0, -4] }
  };
}
