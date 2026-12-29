// Space and SpaceCompact can move a keyed child without remounting it.
// Remember focus only across that DOM update, never across independent focus changes.
import { connectFeedbackFocus } from '../feedback.dom';

// Restore only a visible control still owned by the group when focus fell back to the body.
function canRestoreFocus(host: HTMLElement, focused: HTMLElement) {
  const document = host.ownerDocument;
  return focused.isConnected
    && host.contains(focused)
    && document.activeElement === document.body
    && focused.getClientRects().length > 0
    && !focused.matches(':disabled')
    && !focused.closest('[inert]')
    && document.defaultView?.getComputedStyle(focused).visibility === 'visible';
}

/** Observe the entries in both phases, even when a reorder keeps their count unchanged. */
export function useSpaceFocus(getHost: () => HTMLElement | undefined, hasEntries: () => boolean) {
  let retainedFocus: HTMLElement | undefined;

  $effect.pre(() => {
    const host = getHost();
    const focused = host?.ownerDocument.activeElement;
    retainedFocus = hasEntries() && host && focused instanceof HTMLElement && host.contains(focused)
      ? focused
      : undefined;
  });

  $effect(() => {
    const host = getHost();
    const focused = retainedFocus;
    retainedFocus = undefined;

    if (hasEntries() && host && focused && canRestoreFocus(host, focused)) {
      focused.focus({ preventScroll: true });
    }
  });

  $effect(() => {
    const host = getHost();
    if (host) {
      return connectFeedbackFocus(host);
    }
  });
}
