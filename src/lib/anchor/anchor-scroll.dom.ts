// Revealing a link belongs to the navigation strip. Only explicit section navigation
// may move the page or the scroll container that Anchor tracks.

/** Move the nearest clipped edge into view, allowing negative scrollLeft in RTL. */
export function revealAnchorLink(viewport: HTMLElement, link: HTMLElement) {
  const view = link.ownerDocument.defaultView;
  if (!view || !link.isConnected || viewport.scrollWidth <= viewport.clientWidth) {
    return;
  }

  const bar = viewport.getBoundingClientRect();
  const layoutWidth = viewport.offsetWidth;
  if (!bar.width || !layoutWidth) {
    return;
  }

  // Client rectangles include transforms, while scroll offsets and margins use layout pixels.
  const scale = bar.width / layoutWidth;
  const start = bar.left + viewport.clientLeft * scale;
  const end = start + viewport.clientWidth * scale;

  const bounds = link.getBoundingClientRect();
  const style = view.getComputedStyle(link);
  const marginLeft = parseFloat(style.scrollMarginLeft) || 0;
  const marginRight = parseFloat(style.scrollMarginRight) || 0;
  const leftDelta = (bounds.left - start) / scale - marginLeft;
  const rightDelta = (bounds.right - end) / scale + marginRight;

  // Opposite signs mean the link is fully visible or already spans the whole strip.
  if (leftDelta < 0 && rightDelta < 0) {
    viewport.scrollLeft += Math.max(leftDelta, rightDelta);
  }
  else if (leftDelta > 0 && rightDelta > 0) {
    viewport.scrollLeft += Math.min(leftDelta, rightDelta);
  }
}
