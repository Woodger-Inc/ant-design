// Tours in a window share one Escape scope. Registrations release their listeners with the last
// owner.

import { dialogTabStops, getDialogActiveElement } from '../dialog/dialog-focus.dom';
import { isPopupFocusWithin } from '../popup/popup.dom';

export { connectPopupPortal as connectTourPortal } from '../popup/popup-portal.dom';

interface EscapeScope {
  callbacks: ((event: KeyboardEvent) => void)[];
  compositionEnded: number;
  keydown: (event: KeyboardEvent) => void;
  compositionend: () => void;
}
const escapeScopes = new WeakMap<Window, EscapeScope>();

// Share Escape handling between tours in the same window until the last scope leaves.
export function connectTourEscape(view: Window, callback: (event: KeyboardEvent) => void) {
  let scope = escapeScopes.get(view);
  if (!scope) {
    const state: EscapeScope = {
      callbacks: [],
      compositionEnded: 0,
      // Dispatch Escape to the active tour while respecting composition.
      keydown(event) {
        if (event.key !== 'Escape' || event.isComposing
          || Date.now() - state.compositionEnded < 200) {
          return;
        }
        for (const handler of [...state.callbacks].reverse()) handler(event);
      },
      // End the composition guard for this window.
      compositionend() {
        state.compositionEnded = Date.now();
      }
    };
    scope = state;
    escapeScopes.set(view, scope);
  }
  if (!scope.callbacks.length) {
    view.addEventListener('keydown', scope.keydown);
    view.addEventListener('compositionend', scope.compositionend);
  }
  scope.callbacks.push(callback);
  // Remove this tour and release the window listeners when the stack empties.
  return () => {
    const index = scope.callbacks.indexOf(callback);
    if (index !== -1) scope.callbacks.splice(index, 1);
    if (!scope.callbacks.length) {
      view.removeEventListener('keydown', scope.keydown);
      view.removeEventListener('compositionend', scope.compositionend);
    }
  };
}

/** Contain Tab in a masked step while the rest of the document is unavailable. */
export function connectTourFocus(panel: HTMLElement) {
  const document = panel.ownerDocument;
  const opener = getDialogActiveElement(document);
  const view = document.defaultView;
  if (!view) return;

  // Re-read actions after every step. Custom actions can add, remove or disable controls.
  function cycle(event: KeyboardEvent) {
    if (event.key !== 'Tab' || event.defaultPrevented) return;

    const controls = dialogTabStops(panel);
    const first = controls[0];
    const last = controls.at(-1);
    const focused = getDialogActiveElement(document);
    const boundary = event.shiftKey ? first : last;

    if (!first || focused === boundary || focused === panel) {
      event.preventDefault();
      const destination = event.shiftKey ? last : first;
      (destination ?? panel).focus({ preventScroll: true });
    }
  }

  panel.addEventListener('keydown', cycle);
  if (!isPopupFocusWithin(panel, opener)) {
    panel.focus({ preventScroll: true });
  }

  return () => {
    panel.removeEventListener('keydown', cycle);
    const focused = getDialogActiveElement(document);
    if (focused !== document.body && !isPopupFocusWithin(panel, focused)) return;

    if (opener instanceof view.HTMLElement && opener.isConnected && !panel.contains(opener)) {
      opener.focus({ preventScroll: true });
    }
  };
}
