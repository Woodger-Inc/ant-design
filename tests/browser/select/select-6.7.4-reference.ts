// Project the changed React measurements onto the pinned 6.6.8 records. Keep the
// original points intact for the independent event, identity and keyed-popup checks.
import { strict as assert } from 'node:assert';
import measured from '../../reference/ant-design-select-browser-6.7.4.json' with { type: 'json' };
import type { SelectSurfaceSnapshot } from '../select-surface-reference';
import type { SelectSurfaceEdgePoint } from '../select-surface-edge-native-reference';
import type {
  SelectComponentsModesDOM,
  SelectComponentsModesNode
} from '../select-components-modes-metrics.mjs';

/** On focus, clear replaces the suffix or reserves space beside the AutoComplete editor. */
function applyClearLayout(view: SelectSurfaceSnapshot['view']) {
  const { clear, suffix, input, content } = view.slots;
  if (!clear.length) return;

  clear[0].css.lineHeight = measured.focusedClear.lineHeight;
  if (view.focus !== 'editor') return;

  clear[0].css.opacity = measured.focusedClear.opacity;
  if (suffix.length) {
    suffix[0].css.opacity = measured.coveredSuffix.opacity;
    return;
  }

  const width = measured.surfaceWidths.find(item => item.before === input[0].box.width);
  assert(width, 'Missing focused AutoComplete measurement');
  assert.equal(content[0].box.width, width.before);
  input[0].box.width = width.after;
  content[0].box.width = width.after;
  return width;
}

/** Keep the measured owner and public calls shared with the original ledger. */
export function currentSurface(point: SelectSurfaceSnapshot) {
  const view = structuredClone(point.view);
  applyClearLayout(view);
  return { ...point, view };
}

/** Edge cases also record paint independently from the public slot geometry. */
export function currentEdge(point: SelectSurfaceEdgePoint) {
  const view = structuredClone(point.dom.view);
  const width = applyClearLayout(view);
  const paint = structuredClone(point.paint);
  if (width) {
    assert(width.cssWidth);
    assert.equal(paint.view.input.box.width, width.before);
    paint.view.input.box.width = width.after;
    paint.view.input.css.width = width.cssWidth;
  }
  return { ...point, dom: { ...point.dom, view }, paint };
}

/** Preserve authored styles while checking the current clear and covered arrow styles. */
export function currentControlNode(node: SelectComponentsModesNode, icons: SelectComponentsModesDOM) {
  const { clear, editor, suffix } = icons.current;
  if (!clear) return node;

  const focused = editor?.focused === true;
  if (node.identity === clear.identity) {
    const { font, lineHeight, opacity } = measured.focusedClear;
    const css = { ...node.css, font, lineHeight, opacity: focused ? opacity : node.css.opacity };
    return { ...node, css };
  }
  if (!focused) return node;

  if (suffix) {
    if (node.identity === suffix.identity) {
      return { ...node, css: { ...node.css, ...measured.coveredSuffix } };
    }
    // Descendants inherit pointer-events, while their own opacity remains unchanged.
    if (node.html && suffix.html.includes(node.html)) {
      return { ...node, css: { ...node.css, pointerEvents: measured.coveredSuffix.pointerEvents } };
    }
  }
  else if (node.classes.includes('ant-select-content')) {
    const { css, metrics, width } = measured.focusedContent;
    assert(node.box);
    return {
      ...node,
      css: { ...node.css, ...css },
      metrics: { ...node.metrics, ...metrics },
      box: { ...node.box, width }
    };
  }
  return node;
}
