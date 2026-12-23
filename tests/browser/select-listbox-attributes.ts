// The React recordings are immutable. Select exposes its listbox before the first
// open, so aria-controls is also serialized earlier than the open-only attributes.
import { strict as assert } from 'node:assert';
import type { JSHandle } from '@playwright/test';
import { readSelectComponentsSSRFields } from './select-components-ssr-metrics';

// Some fixture integrity checks compare two React recordings before running Svelte.
export type EditorTarget = 'select' | 'autocomplete' | 'react';

/** A closed default popup keeps the editor's target while its menu is unmounted. */
export function assertClosedSelectPopup(
  popup: { connected: boolean; attributes: string[][]; text: string | null },
  editor: { attributes: string[][] } | null
) {
  assert(editor);
  const field = Object.fromEntries(editor.attributes);
  const target = Object.fromEntries(popup.attributes);

  assert(field.id);
  assert.equal(field['aria-expanded'], 'false');
  assert.equal(field['aria-controls'], field.id + '_list');
  assert.equal(target.id, field['aria-controls']);
  assert.equal(target.role, 'listbox');
  assert.equal(target.hidden, '');
  assert.equal(target.inert, '');
  assert.equal(popup.connected, true);
  assert.equal(popup.text, '');
}

/** Inspect the original popup so a reopen can also verify its identity and geometry. */
export async function assertClosedSelectHandle(popup: JSHandle<HTMLElement>, editorId: string) {
  const closed = await popup.evaluate((node, id) => {
    const field = node.ownerDocument.getElementById(id);
    if (!field) throw new Error(`Missing Select editor ${id}`);

    return {
      popup: {
        connected: node.isConnected,
        attributes: [...node.attributes].map(({ name, value }) => [name, value]),
        text: node.textContent
      },
      editor: { attributes: [...field.attributes].map(({ name, value }) => [name, value]) },
      children: node.childElementCount,
      popover: node.hasAttribute('popover')
    };
  }, editorId);

  assertClosedSelectPopup(closed.popup, closed.editor);
  assert.equal(closed.children, 0);
  assert.equal(closed.popover, false);
}

/** Derive the expected relationship from the recorded editor, never from the DOM under test. */
export function expectedSelectListboxAttributes(
  attributes: string[][],
  target: EditorTarget = 'select'
) {
  if (target !== 'select') return attributes;

  const source = Object.fromEntries(attributes);
  if (source.role !== 'combobox' || source['aria-haspopup'] !== 'listbox') return attributes;

  assert(source.id && source['aria-autocomplete'], 'recorded Select combobox');
  const listId = source.id + '_list';
  if (source['aria-controls'] !== undefined) {
    assert.equal(source['aria-controls'], listId);
  }

  const expected = attributes.filter(([key]) => key !== 'aria-controls');
  const index = expected.findIndex(([key]) => key === 'aria-autocomplete');
  expected.splice(index + 1, 0, ['aria-controls', listId]);
  return expected;
}

/** Apply the same expected attribute order to the server HTML of custom editors. */
export function expectedSelectEditorSSR(html: string, control: 'select' | 'autocomplete' = 'select') {
  const view = readSelectComponentsSSRFields(html);
  for (const field of view.fields) {
    const expected = expectedSelectListboxAttributes(field.attributes, control);
    field.attributes = expected.map(([key, value]) => [key, value]);
  }
  return view;
}
