import { expectedSelectEditorSSR } from '../../browser/select-listbox-attributes';
import { render } from 'svelte/server';
import type { ComponentProps } from 'svelte';
import { strict as assert } from 'node:assert';
import { expect, it } from 'vitest';
import {
  checkComponentState, checkEditorFields, checkReplacement, checkServerRender
} from './select-components-ssr';
import SelectComponentsCase from '../../browser/fixtures/SelectComponentsCase.svelte';
import SelectComponentsHydrationCase, { type HydrationCapture } from '../../browser/fixtures/SelectComponentsHydrationCase.svelte';
import {
  readSelectComponentsSSR,
  selectComponentsSamples,
  selectComponentsStaticStates
} from '../../browser/select-components-reference';
import { selectComponentsHydrationReference } from '../../browser/select-components-hydration-reference';
import { readSelectComponentsSSRFields } from '../../browser/select-components-ssr-metrics';

type Capture = NonNullable<ComponentProps<typeof SelectComponentsCase>['capture']>;
const entries = readSelectComponentsSSR().cases;
const componentSSRMarker = 'data-ant-native-select-component-ssr';
function nativeFields(body: string, markerScope: 'root-input' | 'input-root' | undefined) {
  const marked = [...body.matchAll(/<([a-z][\w:-]*)\b([^>]*)>/gi)].flatMap(match => {
    const attrs = [...match[2].matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+)))?/g)]
      .map(attr => [attr[1].toLowerCase(), attr[2] ?? attr[3] ?? attr[4] ?? '']);
    return attrs.some(([name]) => name === componentSSRMarker)
      ? [{ tag: match[1].toLowerCase(), attrs }] : [];
  });
  expect(marked, 'only the exact library-owned SSR root may carry the private marker')
    .toHaveLength(markerScope ? 1 : 0);
  if (markerScope) {
    const node = marked[0];
    expect(node.tag).toBe(markerScope === 'root-input' ? 'input' : 'div');
    expect(node.attrs.filter(([name]) => name === componentSSRMarker)).toEqual([[componentSSRMarker, '']]);
    if (markerScope === 'input-root') {
      expect(node.attrs.find(([name]) => name === 'class')?.[1].split(/\s+/)).toContain('ant-select');
      expect(node.attrs.some(([name]) => name === 'data-ant-select-control'
        || name === 'data-ant-auto-complete-component-input')).toBe(true);
    }
  }
  const view = readSelectComponentsSSRFields(body);
  expect(view.fields.filter(field => field.attributes.some(([name]) => name === componentSSRMarker)))
    .toHaveLength(markerScope === 'root-input' ? 1 : 0);
  // The exact marker is a Native SSR implementation detail, checked above.
  // Keep the Original HTML and the common complete-field reader unchanged.
  return { ...view, fields: view.fields.map(field => ({ ...field,
    attributes: field.attributes.filter(([name]) => name !== componentSSRMarker) })) };
}

for (const owner of entries) {
  for (const source of owner.states) {
    it(`matches full component SSR ${owner.id}/${source.name}`, () => {
      checkServerRender(() => {
        const sample = selectComponentsSamples.find(s => s.id === owner.id);
        assert(sample, 'Missing sample ' + owner.id);
        const states = selectComponentsStaticStates(sample);
        expect(states.map(s => s.name)).toEqual(owner.states.map(s => s.name));
        const authored = states.find(s => s.name === source.name);
        assert(authored, 'Missing state ' + source.name);
        const capture: Capture = {};
        const { body } = render(
          SelectComponentsCase,
          { props: { sample: { ...sample, settings: authored.settings }, capture } }
        );
        const actual = checkComponentState(capture, source, owner.id, sample.control);
        assert(authored.settings.components);
        const { kind, slot } = authored.settings.components;
        const markerScope = slot === 'input' ? 'input-root'
          : kind === 'intrinsic' || kind === 'element' ? 'root-input' : undefined;
        expect(source.rawHtml).not.toContain(componentSSRMarker);
        const view = nativeFields(body, markerScope);
        const original = expectedSelectEditorSSR(source.rawHtml, sample.control);
        checkEditorFields(view, original);
        if (kind === 'function' || kind.startsWith('composite')) {
          checkReplacement(actual, source, owner.id, sample.control, slot, kind);
        }
      });
    });
  }
}

for (const entry of selectComponentsHydrationReference.cases) it(`renders component hydration SSR ${entry.id} without resources or refs`, () => {
  checkServerRender(() => {
    const capture: HydrationCapture = {};
    const { body } = render(
      SelectComponentsHydrationCase,
      { props: { sample: entry.sample, capture }, idPrefix: 'components-hydration' }
    );
    const view = nativeFields(
      body,
      entry.sample.initialSlot.startsWith('root-') ? 'root-input' : 'input-root'
    );
    for (const source of Object.values(entry.server)) {
      expect(source.rawHtml).not.toContain(componentSSRMarker);
      expect(capture.read!()).toEqual(source.state);
      const original = expectedSelectEditorSSR(source.rawHtml, entry.sample.control);
      checkEditorFields(view, original);
    }
    expect(capture.readRefs!()).toEqual({ control: undefined, root: null, editor: null });
    expect(capture.read!().events).toEqual([]);
    expect(capture.read!().methods).toEqual([]);
    expect(capture.read!().lifecycle).toEqual([]);
    expect(body).not.toMatch(/class="[^"]*\bant-select-dropdown\b/);
  });
});
