// Replacing components.input removes a focused node inside the same selector.
// Its focusout must not submit a tag or clear the query of the incoming editor.
import type { SelectInputComponent } from './select-components.types';

/** An omitted slot uses the built-in editor. A false slot leaves the editor to another owner. */
export function trackSelectEditorReplacement<Editor extends HTMLElement>(
  readSlot: () => SelectInputComponent<Editor> | false | undefined,
  readEditor: () => HTMLElement | undefined
) {
  const renderer = $derived.by(() => {
    const slot = readSlot();
    if (!slot || typeof slot !== 'object') return slot;
    return 'element' in slot ? slot.element : slot.render;
  });

  // A connected focusout can fire between the owner update and the next registration.
  // Read both identities before dispatch so teardown never accesses paused deriveds.
  let incoming: typeof renderer;
  let committed: { renderer: typeof renderer; editor?: HTMLElement } | undefined;
  $effect.pre(() => { incoming = renderer; });
  $effect(() => {
    committed = renderer === false ? undefined : { renderer, editor: readEditor() };
  });

  /** A real focus transfer or removing the whole field keeps the normal blur contract. */
  return function isEditorReplacement(event: FocusEvent) {
    if (!committed || incoming === false || committed.renderer === incoming) {
      return false;
    }
    return event.relatedTarget === null && committed.editor === event.target;
  };
}
