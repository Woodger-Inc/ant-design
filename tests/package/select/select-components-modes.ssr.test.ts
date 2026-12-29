import { expectedSelectEditorSSR } from '../../browser/select-listbox-attributes';
import { render } from 'svelte/server';
import type { ComponentProps } from 'svelte';
import { strict as assert } from 'node:assert';
import { expect, it } from 'vitest';
import {
  checkComponentState, checkEditorFields, checkReplacement, checkServerRender
} from './select-components-ssr';
import SelectComponentsModesCase from '../../browser/fixtures/SelectComponentsModesCase.svelte';
import {
  readSelectComponentsModesSSR as readSelectComponentsSSR,
  selectComponentsModesSamples,
  selectComponentsModesFaultSamples,
  selectComponentsModesStaticStates as selectComponentsStaticStates
} from '../../browser/select-components-modes-reference';
const selectComponentsSamples = [...selectComponentsModesSamples, ...selectComponentsModesFaultSamples];
import { readSelectComponentsSSRFields } from '../../browser/select-components-ssr-metrics';
import { verifySelectIconSSRNodes } from '../../browser/select-icons-assertions';
import { readSelectIconsSSR } from '../../browser/select-icons-ssr-metrics';

type Capture = NonNullable<ComponentProps<typeof SelectComponentsModesCase>['capture']>;
const entries = readSelectComponentsSSR().cases;

for (const owner of entries) {
  for (const source of owner.states) {
    it(`matches full mode component SSR ${owner.id}/${source.name}`, () => {
      checkServerRender(() => {
        const sample = selectComponentsSamples.find(s => s.id === owner.id);
        assert(sample, 'Missing sample ' + owner.id);
        const states = selectComponentsStaticStates(sample);
        expect(states.map(s => s.name)).toEqual(owner.states.map(s => s.name));
        const authored = states.find(s => s.name === source.name);
        assert(authored, 'Missing state ' + source.name);
        const capture: Capture = {};
        const { body } = render(
          SelectComponentsModesCase,
          { props: { sample: { ...sample, settings: authored.settings }, capture } }
        );
        const actual = checkComponentState(capture, source, owner.id, sample.control);
        verifySelectIconSSRNodes(
          readSelectIconsSSR(body),
          readSelectIconsSSR(source.rawHtml),
          source.state,
          sample,
          owner.id + '/SSR inherited icon templates'
        );
        const view = readSelectComponentsSSRFields(body);
        const original = expectedSelectEditorSSR(source.rawHtml, sample.control);
        checkEditorFields(view, original);
        assert(authored.settings.components);
        const { kind, slot } = authored.settings.components;
        if (kind === 'function' || kind.startsWith('composite')) {
          checkReplacement(actual, source, owner.id, sample.control, slot, kind);
        }
      });
    });
  }
}
