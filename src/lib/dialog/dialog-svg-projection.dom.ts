// Keeps SVG text and other non-geometric clips in the browser's own paint and hit-test pipeline.
// SVG elements only accept affine transforms, so a perspective surface needs local approximations.
import type { readDialogSVGText } from './dialog-svg-clip.dom';
import {
  projectDialogClipPoint,
  unprojectDialogClipPoint,
  type DialogClipBox
} from './dialog-overflow.engine';

export interface DialogSVGProjection {
  url: string;
  extent: DialogClipBox;
  sourcePlane: readonly number[];
  dialogPlane: readonly number[];
  reference?: DialogClipBox;
  text?: ReturnType<typeof readDialogSVGText>;
}

/** Text outside an open native dialog is inert even when the browser still paints its clip. */
export function paintDialogText(
  clip: SVGClipPathElement, text: NonNullable<DialogSVGProjection['text']>
) {
  const document = clip.ownerDocument;
  const namespace = 'http://www.w3.org/2000/svg';
  clip.style.clipPath = text.clip;
  for (const label of text.labels) {
    const element = document.createElementNS(namespace, 'text');
    element.style.transform = label.transform;
    render(element, label.content);
    clip.append(element);
  }

  /** Builds only inert descriptions of the glyphs in the dialog's own SVG definitions. */
  function render(element: SVGTextPositioningElement, run: typeof text.labels[number]['content']) {
    for (const [name, value] of run.attributes) element.setAttribute(name, value);
    for (const [name, value] of run.styles) element.style.setProperty(name, value);
    for (const child of run.children) {
      if (typeof child === 'string') {
        element.append(child);
      }
      else {
        const span = document.createElementNS(namespace, 'tspan');
        render(span, child);
        element.append(span);
      }
    }
  }
}

/** Subdivides only when perspective moves a corner away from the local affine plane. */
export function projectDialogSVG(
  { extent, sourcePlane, dialogPlane }: DialogSVGProjection,
  draw: (box: DialogClipBox, transform: string) => void
) {
  // Bound the work even near a perspective horizon. The caller only paints on layout changes.
  subdivide(extent, 5);

  /** Projects through screen space, rejecting points on the far side of either plane. */
  function project(x: number, y: number) {
    const screen = projectDialogClipPoint(sourcePlane, { x, y });
    if (screen) return unprojectDialogClipPoint(dialogPlane, screen);
  }

  /** Uses the two axes through the center to avoid bias toward any one corner. */
  function subdivide(box: DialogClipBox, depth: number) {
    const { left, top, right, bottom } = box;
    const x = (left + right) / 2;
    const y = (top + bottom) / 2;
    const center = project(x, y);
    const horizontal = project(x + 1, y);
    const vertical = project(x, y + 1);

    if (center && horizontal && vertical) {
      const a = horizontal.x - center.x;
      const b = horizontal.y - center.y;
      const c = vertical.x - center.x;
      const d = vertical.y - center.y;
      const e = center.x - a * x - c * y;
      const f = center.y - b * x - d * y;

      if (!depth || fits(left, top) && fits(right, top) && fits(left, bottom) && fits(right, bottom)) {
        // Overlap the samples by a CSS pixel to avoid antialiased seams in the union.
        draw({ left: left - 1, top: top - 1, right: right + 1, bottom: bottom + 1 },
          `matrix(${a} ${b} ${c} ${d} ${e} ${f})`);
        return;
      }

      /** Compares the affine approximation with the actual projected corner in CSS pixels. */
      function fits(x: number, y: number) {
        const point = project(x, y);
        return point && Math.hypot(point.x - a * x - c * y - e, point.y - b * x - d * y - f) < 0.5;
      }
    }
    if (!depth) return;

    subdivide({ left, top, right: x, bottom: y }, depth - 1);
    subdivide({ left: x, top, right, bottom: y }, depth - 1);
    subdivide({ left, top: y, right: x, bottom }, depth - 1);
    subdivide({ left: x, top: y, right, bottom }, depth - 1);
  }
}
