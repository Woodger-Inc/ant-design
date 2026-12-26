// Project only the semantic callback changes measured in React 6.7.5 onto the
// verified 6.6.8 captures. Both the serialized argument and its property
// descriptors must still match the component under test.
import { strict as assert } from 'node:assert';
import type { SelectSurfaceProducerCall } from './select-surface-producers.mjs';

interface Property {
  key: string;
  value: unknown;
}

interface RecordedObject {
  id: number;
  properties: Property[];
  ownProperties: Record<string, unknown>[];
}

/** Add the four effective props in the order used by the upstream wrapper. */
export function currentAutoCompleteCall(call: SelectSurfaceProducerCall) {
  if (call.side !== 'own' || !['classNames', 'styles'].includes(call.kind)) {
    return call;
  }

  const next = structuredClone(call);
  const argument = next.argument as { properties: Property[] };
  const props = argument.properties.find(entry => entry.key === 'props')?.value as RecordedObject;
  const graph = next.rawArgument as { objects: RecordedObject[] };
  const [root, raw] = graph.objects;
  assert.deepEqual(root.properties, [{ key: 'props', value: { ref: raw.id } }]);

  const defaults = {
    size: undefined,
    disabled: false,
    status: undefined,
    variant: 'outlined'
  };
  for (const [key, value] of Object.entries(defaults)) {
    if (props.properties.some(property => property.key === key)) {
      continue;
    }

    const encoded = value === undefined ? { $: 'undefined' } : value;
    props.properties.push({ key, value: encoded });
    raw.properties.push({ key, value: encoded });
    raw.ownProperties.push({
      key, enumerable: true, configurable: true, writable: true, kind: 'value', valueType: typeof value
    });
  }
  return next;
}

/** The surface fixtures encode their provider size and variant in each returned class. */
export function currentAutoCompleteClasses<T>(value: T, profile: 'provider' | 'default'): T {
  return JSON.parse(JSON.stringify(value), (_, item) => {
    if (typeof item !== 'string') return item;

    if (profile === 'default') {
      return item.replace(
        /\b(surface-own-[\w-]+)-unset-unset-enabled-/g, '$1-unset-outlined-enabled-'
      );
    }

    return item.replace(
      /\b(surface-own-[\w-]+)-(unset|small)-unset-enabled-/g,
      (_, slot, size) => `${slot}-${size === 'unset' ? 'large' : size}-filled-enabled-`
    );
  });
}
