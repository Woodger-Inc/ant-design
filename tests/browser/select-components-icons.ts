// Share authored icon rendering between Select and AutoComplete control fixtures.
// Snippets and function-valued icons retain independent identities for each mounted owner.
import { createRawSnippet, type Snippet } from 'svelte';
import type { RenderEmptyContent } from '@woodger/antd';
import type { createComponentRecorder } from './select-components-recorder';

type Producer = (...args: unknown[]) => RenderEmptyContent;

// Match the first applicable token in the reference icon set.
function iconText(token: string) {
  if (token.includes('clear')) return 'C';
  if (token.includes('remove')) return 'R';
  if (token.includes('item')) return 'M';
  if (token.includes('loading')) return 'L';
  if (token.includes('search')) return '?';
  return 'S';
}

// Raw snippets share the encoded token with the reference HTML.
function escape(text: string) {
  return text.replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// Projections record own properties only for object and function arguments.
function hasProperties(value: unknown): value is object {
  return value !== null && (typeof value === 'object' || typeof value === 'function');
}

/** Build the icon templates and provider props without invoking the component under test. */
export function createComponentIcons(
  { recorder, handler, event, project }: ReturnType<typeof createComponentRecorder>,
  onSearch: (value: string) => void
) {
  const nodes = new Map<string, Snippet>();
  const literalNodes = new Map<string, readonly Snippet[]>();
  const renderers = new Map<string, Producer>();
  const nodeSpecifications = new Map<string, {
    type: string;
    key: string;
    ref: null;
    props: Record<string, unknown>
  }>();
  const iconClick = handler(
    'authored-icon-click',
    (input: Event) => event('authored-icon-click', project(input))
  );
  const iconMouseDown = handler(
    'authored-icon-mousedown',
    (input: Event) => event('authored-icon-mousedown', project(input))
  );

  // Keep one DOM template per token for the lifetime of the fixture.
  function node(token: string): Snippet {
    const existing = nodes.get(token);
    if (existing) return existing;

    const text = iconText(token);
    const props = {
      'data-select-icons-node': token,
      onMouseDown: iconMouseDown,
      onClick: iconClick,
      style: { display: 'inline-block', width: 12, height: 12, lineHeight: '12px', fontSize: 10 },
      children: text
    };
    nodeSpecifications.set(token, { type: 'span', key: token, ref: null, props });
    const rendered = createRawSnippet(() => ({
      render: () => '<span data-select-icons-node="' + escape(token) + '" style="display: inline-block; width: 12px; height: 12px; line-height: 12px; font-size: 10px;">' + escape(text) + '</span>',
      setup(element) {
        element.addEventListener('mousedown', iconMouseDown);
        element.addEventListener('click', iconClick);
        return () => {
          element.removeEventListener('mousedown', iconMouseDown);
          element.removeEventListener('click', iconClick);
        };
      }
    }));
    const registered = recorder.register(rendered, { node: 'icon-' + token });
    nodes.set(token, registered);
    return registered;
  }

  // Preserve empty and falsy render results as distinct test cases.
  function result(kind: string, slot: string, side: string): RenderEmptyContent {
    if (kind === 'undefined') {
      return undefined;
    }
    if (kind === 'null') {
      return null;
    }
    if (kind === 'false') {
      return false;
    }
    if (kind === 'zero') {
      return 0;
    }
    if (kind === 'empty') {
      return '';
    }
    if (kind === 'empty-array') {
      return [];
    }
    if (kind === 'array') {
      return [node(side + '-' + slot + '-array-first'), 0, null, false, node(side + '-' + slot + '-array-last')];
    }
    return node(side + '-' + slot + '-function');
  }

  // Retain producer identity while recording the actual invocation and arguments.
  function renderer(slot: string, side: string, kind: string): Producer {
    const key = [slot, side, kind].join(':');
    const existing = renderers.get(key);
    if (existing) return existing;

    const render = handler(key, function iconsRenderNode(...args: unknown[]) {
      const rendered = result(kind, slot, side);
      return recorder.record(slot, side, args, rendered, {
        argumentCount: arguments.length,
        argumentOwnKeys: args.map(arg => hasProperties(arg) ? Reflect.ownKeys(arg) : null),
        argumentDescriptors: args.map(arg => hasProperties(arg) ? recorder.own(arg) : null)
      });
    });
    renderers.set(key, render);
    return render;
  }

  // Distinguish static content from functions invoked for each option.
  function resolve(spec: unknown, slot: string, side: string): unknown {
    const item = spec as { kind?: string; token?: string; result?: string } | null | undefined;
    if (item?.kind === 'undefined') {
      return undefined;
    }
    if (item?.kind === 'node') {
      const token = item.token;
      if (token === undefined) throw new Error('Missing icon token for ' + slot);
      const snippet = node(token);
      if (['suffix', 'menuItemSelectedIcon', 'removeIcon'].includes(slot)) {
        // A static icon renders only on selected rows. A function can run for every row.
        if (!literalNodes.has(token)) {
          literalNodes.set(
            token,
            recorder.register([snippet], { node: 'icon-' + token })
          );
        }
        return literalNodes.get(token);
      }
      return snippet;
    }
    if (item?.kind === 'function') {
      if (item.result === undefined) throw new Error('Missing renderer result for ' + slot);
      return renderer(slot, side, item.result);
    }
    if (item?.kind === 'array' || item?.kind === 'empty-array') {
      return result(item.kind, slot, side);
    }
    return spec;
  }

  // Expose only the search icon and callback requested by this owner.
  function search(spec: unknown, side: string): unknown {
    if ((spec as { kind?: string } | null)?.kind === 'undefined') {
      return undefined;
    }
    if (spec && typeof spec === 'object') {
      const config = { ...spec, onSearch } as Record<string, unknown>;
      if (Object.hasOwn(spec, 'searchIcon')) {
        config.searchIcon = resolve(
          Reflect.get(spec, 'searchIcon'),
          'searchIcon',
          side
        );
      }
      return config;
    }
    return spec;
  }

  // Preserve omission of the clear icon in object configurations.
  function clear(spec: unknown, side: string): unknown {
    if ((spec as { kind?: string } | null)?.kind === 'undefined') {
      return undefined;
    }
    if (!spec || typeof spec !== 'object') {
      return spec;
    }
    const config = { ...spec } as Record<string, unknown>;
    if (Object.hasOwn(spec, 'clearIcon')) {
      config.clearIcon = resolve(
        Reflect.get(spec, 'clearIcon'),
        'clearIcon',
        side
      );
    }
    return config;
  }

  // Resolve only own properties so that omitted props can still inherit from providers.
  function icons(spec: Record<string, unknown>, side: string) {
    const record: Record<string, unknown> = {};
    for (const key of ['suffixIcon', 'suffix', 'loadingIcon', 'menuItemSelectedIcon', 'removeIcon']) {
      if (Object.hasOwn(spec, key)) record[key] = resolve(spec[key], key, side);
    }
    if (Object.hasOwn(spec, 'showSearch')) record.showSearch = search(spec.showSearch, side);
    if (Object.hasOwn(spec, 'allowClear')) record.allowClear = clear(spec.allowClear, side);
    return record;
  }

  return { icons, nodeSpecifications };
}
