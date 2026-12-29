// Shared assertions for custom Select and AutoComplete editors rendered without a DOM.
import { strict as assert } from 'node:assert';
import { expect, vi } from 'vitest';
import type { ComponentsSSRState } from '../../browser/select-components-reference';
import type { readSelectComponentsSSRFields } from '../../browser/select-components-ssr-metrics';
import {
  normalizedSelectSurfaceAuthoredProps, verifySelectSurfaceEventGraph
} from '../../browser/select-surface-assertions';
import {
  verifySelectComponentsAttributes, verifySelectComponentsObservations, type NativeComponentsOwner
} from '../../browser/select-components-assertions';
import {
  verifySelectComponentsGraph, verifySelectComponentsProducers
} from '../../browser/select-components-producers';
import { verifyIconGraph } from '../../browser/select-icons-assertions';

type Control = 'select' | 'autocomplete';
type Fields = ReturnType<typeof readSelectComponentsSSRFields>;

/** Fail on browser resource access, including calls swallowed by the component. */
export function checkServerRender(check: () => void) {
  vi.useFakeTimers();
  const resource = vi.fn(() => { throw Error('Select component SSR must stay DOM-free'); });
  for (const name of ['getComputedStyle', 'requestAnimationFrame', 'queueMicrotask']) {
    vi.stubGlobal(name, resource);
  }
  for (const name of ['ResizeObserver', 'MutationObserver', 'MessageChannel']) {
    vi.stubGlobal(name, class {
      constructor() {
        resource();
      }
    });
  }
  const warn = vi.spyOn(console, 'warn');
  const error = vi.spyOn(console, 'error');
  try {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
    check();

    expect(resource).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  } finally {
    warn.mockRestore();
    error.mockRestore();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
}

/** Compare authored props, provider identity, calls and event order before inspecting the HTML. */
export function checkComponentState(
  capture: { read?: () => NativeComponentsOwner; readRefs?: () => object },
  source: ComponentsSSRState,
  id: string,
  control: Control
) {
  assert(capture.read && capture.readRefs, id + ': missing SSR observations');
  const actual = capture.read();
  const keys = [
    'settings', 'model', 'open', 'query', 'authoredProvider', 'authoredInnerProvider'
  ] as const;
  for (const key of keys) {
    expect(actual[key], key).toEqual(source.state[key]);
  }

  const currentProps = normalizedSelectSurfaceAuthoredProps(actual.authoredProps);
  const originalProps = normalizedSelectSurfaceAuthoredProps(source.state.authoredProps);
  delete currentProps.components;
  delete originalProps.components;
  expect(currentProps).toEqual(originalProps);
  verifySelectSurfaceEventGraph(
    actual.rawModel,
    source.state.rawModel,
    id + '/SSR full raw model'
  );
  verifySelectComponentsGraph(
    actual.rawAuthoredProps,
    source.state.rawAuthoredProps,
    id + '/SSR full raw caller',
    actual.nodeSpecifications,
    true
  );
  verifyIconGraph(
    actual.rawAuthoredProvider,
    source.state.rawAuthoredProvider,
    id + '/SSR full raw provider',
    actual.nodeSpecifications
  );
  verifyIconGraph(
    actual.rawAuthoredInnerProvider,
    source.state.rawAuthoredInnerProvider,
    id + '/SSR full raw inner provider',
    actual.nodeSpecifications
  );
  verifySelectComponentsProducers(
    actual.calls,
    source.state.calls,
    id + '/SSR all pure producers',
    actual.nodeSpecifications,
    true
  );
  verifySelectComponentsObservations(
    actual.componentObservations,
    source.state.calls,
    id + '/SSR all component contexts',
    true,
    control
  );
  expect(actual.events).toEqual(source.state.events);
  expect(actual.rawEvents).toEqual(source.state.rawEvents);
  expect(actual.lifecycle).toEqual(source.state.lifecycle);
  expect(actual.bodyActivity).toEqual(source.state.bodyActivity ?? []);
  expect(Object.values(capture.readRefs()).every(value => value == null)).toBe(true);
  return actual;
}

/** Compare the last replacement call for the requested slot, including its incoming attributes. */
export function checkReplacement(
  actual: NativeComponentsOwner,
  source: ComponentsSSRState,
  id: string,
  control: Control,
  slot: string,
  kind: string
) {
  const call = source.state.calls.findLast(call => call.kind === 'components.' + slot);
  assert(call, id + ': missing reference call for ' + slot);
  const observation = actual.componentObservations.findLast(
    value => value.slot === slot && value.kind === kind
  );
  assert(observation, id + ': missing observation for ' + slot);

  verifySelectComponentsAttributes(observation, call, id + '/SSR incoming component attrs', control);
}

// Only scope classes and insignificant CSS whitespace differ between the two renderers.
function attributes(value: Array<[string, string]>) {
  return value.flatMap(([key, original]) => {
    let text = original;
    if (key === 'class') {
      const names = text.split(/\s+/).filter(Boolean);
      text = names.filter(name => !/^(?:svelte-[\w-]+|s-[\w-]+)$/.test(name)).join(' ');
    }
    // HTML names are case-insensitive; Source SSR prints autoComplete.
    // Native CSS strings retain a different harmless space/trailing-semicolon format.
    if (key === 'style') {
      text = text.split(';').map(part => part.trim()).filter(Boolean).map(part => {
        const colon = part.indexOf(':');
        return part.slice(0, colon).trim() + ':' + part.slice(colon + 1).trim();
      }).join(';');
    }
    return key === 'class' && !text ? [] : [[key, text]];
  });
}

/** Preserve tag, text, current value, attribute order and prefix body count. */
export function checkEditorFields(view: Fields, original: Fields) {
  expect(view.fields).toHaveLength(original.fields.length);
  for (const [index, field] of view.fields.entries()) {
    expect(field.tag).toBe(original.fields[index].tag);
    expect(field.content).toBe(original.fields[index].content);
    expect(field.value).toBe(original.fields[index].value);
    expect(attributes(field.attributes)).toEqual(attributes(original.fields[index].attributes));
  }
  expect(view.prefixBodies).toBe(original.prefixBodies);
}
