import { expectedSelectEditorSSR } from '../../browser/select-listbox-attributes';
import { render } from 'svelte/server';
import type { ComponentProps } from 'svelte';
import { strict as assert } from 'node:assert';
import { expect, it } from 'vitest';
import {
  checkComponentState, checkEditorFields, checkReplacement, checkServerRender
} from './select-components-ssr';
import SelectComponentsResponsiveCase from '../../browser/fixtures/SelectComponentsResponsiveCase.svelte';
import {
  readSelectComponentsResponsiveSSR as readSelectComponentsSSR,
  selectComponentsResponsiveSamples as selectComponentsSamples
} from '../../browser/select-components-responsive-reference';
import { verifySelectComponentsResponsiveSSRLayout } from '../../browser/select-components-responsive-ssr-assertions';
import { readSelectComponentsSSRFields } from '../../browser/select-components-ssr-metrics';
import { verifySelectIconSSRNodes } from '../../browser/select-icons-assertions';
import { readSelectIconsSSR } from '../../browser/select-icons-ssr-metrics';

type Capture = NonNullable<ComponentProps<typeof SelectComponentsResponsiveCase>['capture']>;
const entries = readSelectComponentsSSR().cases;

for (const owner of entries) {
  for (const source of owner.states) {
    it(`matches full responsive component SSR ${owner.id}/${source.name}`, () => {
      checkServerRender(() => {
        const sample = selectComponentsSamples.find(s => s.id === owner.id);
        assert(sample, 'Missing sample ' + owner.id);
        expect(source.name).toBe('initial');
        expect(owner.states).toHaveLength(1);
        const authored = { settings: sample.settings }, capture: Capture = {};
        const { body } = render(
          SelectComponentsResponsiveCase,
          { props: { sample: { ...sample, settings: authored.settings }, capture } }
        );
        verifySelectComponentsResponsiveSSRLayout(
          body,
          source.rawHtml,
          owner.id + '/SSR all content wrappers'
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
        if (kind === 'function') {
          checkReplacement(actual, source, owner.id, sample.control, slot, kind);
        }
      });
    });
  }
}
