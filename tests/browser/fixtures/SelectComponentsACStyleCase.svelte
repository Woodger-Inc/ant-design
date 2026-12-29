<script lang="ts">
  import { onDestroy, untrack, type Snippet, type Component } from 'svelte';
  import { Select, AutoComplete, ConfigProvider, Form, FormItem, createForm,
    type SelectConfig, type SelectRef } from '@woodger/antd';
  import { createComponentRecorder, type ReplacementContext, type Slot }
    from '../select-components-recorder';
  import { createComponentIcons } from '../select-components-icons';
  import type { SelectIconValue } from '../select-icons-cases.mjs';
  import type { SelectComponentsACStyleSettings as SelectIconSettings } from '../select-components-ac-style-cases.mjs';
  import type { SelectComponentsACStyleSample as SelectComponentsSample, SelectComponentsACStyleAction as SelectComponentsAction } from '../select-components-ac-style-cases.mjs';

  type Model = SelectIconValue | SelectIconValue[] | undefined;
  // Future props are intentionally accepted by the untouched baseline package.
  // Actual component props/context are captured below; no synthetic implementation.
  type CallerProps = Record<string, unknown> & {
    nativeElement?: HTMLElement;
    inputElement?: HTMLElement
  };
  type NativeBlurNode = { tag: string; connected: boolean } | null;
  type NativeBlurCheck = {
    type: string; stack: string | undefined; target: NativeBlurNode; currentTarget: NativeBlurNode;
    relatedTarget: NativeBlurNode; activeElement: NativeBlurNode; owner: {
      alive: boolean;
      open: boolean
    };
    currentTargetIsPublicRoot: boolean; targetIsPublicEditor: boolean; boundRoot: NativeBlurNode; boundEditor: NativeBlurNode;
  };
  let { sample, capture }: { sample: SelectComponentsSample;
    capture?: { read?: () => ReturnType<typeof read>; readRefs?: () => ReturnType<typeof readRefs>;
      readNativeBlurChecks?: () => NativeBlurCheck[]; update?: (
        action: SelectComponentsAction,
        index?: number
      ) => void } } = $props();
  const initial = untrack(() => sample);
  const feedbackForm = createForm({ initialValues: {} });
  const Choice = Select as unknown as Component<CallerProps, SelectRef, 'nativeElement' | 'inputElement'>;
  const Completion = AutoComplete as unknown as Component<CallerProps, SelectRef, 'nativeElement' | 'inputElement'>;
  const recording = createComponentRecorder();
  const {
    recorder, events, rawEvents, lifecycle, elementRefs, componentObservations,
    event, handler, project, recordRef, recordComponent, connectComponent
  } = recording;
  const nativeBlurChecks: NativeBlurCheck[] = [];
  const nativeRemountClosures: unknown[] = [];
  let settings = $state.raw<SelectIconSettings>({ ...initial.settings });
  let model = $state.raw<Model>(Object.hasOwn(initial.settings, 'value') ? initial.settings.value : initial.settings.mode ? ['a', 'locked'] : 'a');
  let open = $state(Boolean(initial.settings.open)), query = $state('');
  let control = $state<SelectRef>(), root = $state<HTMLElement>(), selectEditor = $state<HTMLElement>();
  let completionEditor = $state<HTMLElement>();
  const bodyActivity: unknown[] = [];
  const componentTypes = new Map<string, Snippet<[ReplacementContext]>>();
  const componentElements = new Map<string, {
    element: string;
    props: Record<string, unknown>;
    ref: (value: HTMLElement | null) => void
  }>();
  let alive = true;
  let lastAuthored: { authoredProps: unknown; rawAuthoredProps: unknown; authoredProvider: unknown; rawAuthoredProvider: unknown;
    authoredInnerProvider: unknown; rawAuthoredInnerProvider: unknown } | undefined;
  onDestroy(() => { alive = false; });
  const onChange = handler('change', (value: Model, option: unknown) => {
    model = value;
    event('change', value, option);
  });
  const onSelect = handler(
    'select',
    (value: SelectIconValue, option: unknown) => event('select', value, option)
  );
  const onDeselect = handler(
    'deselect',
    (value: SelectIconValue, option: unknown) => event('deselect', value, option)
  );
  const onClear = handler('clear', () => event('clear'));
  const onSearch = handler('search', (value: string) => {
    query = value;
    event('search', value);
  });
  const onOpenChange = handler('open', (value: boolean) => {
    open = value;
    event('open', value);
  });
  const onInputKeyDown = handler(
    'input-keydown',
    (input: KeyboardEvent) => event('input-keydown', project(input))
  );
  const onRootMouseDown = handler(
    'root-mousedown',
    (input: MouseEvent) => event('root-mousedown', project(input))
  );
  const onOriginInputKeyDown = handler(
    'origin-input-keydown',
    (input: KeyboardEvent) => event('origin-input-keydown', project(input))
  );
  const onOriginInputChange = handler(
    'origin-input-change',
    (input: Event) => event('origin-input-change', (input.target as HTMLInputElement).value)
  );
  const onOriginRootMouseDown = handler(
    'origin-root-mousedown',
    (input: MouseEvent) => event('origin-root-mousedown', project(input))
  );
  const onPublicFocus = handler(
    'public-focus',
    (input: FocusEvent) => event('public-focus', project(input))
  );
  const onPublicBlur = handler('public-blur', (input: FocusEvent) => {
    // Separate Native-only diagnostic: the shared public projection/recorder
    // receives exactly the same argument as the immutable Original owner.
    const node = (target: EventTarget | null | undefined): NativeBlurNode => target instanceof Element
      ? { tag: target.tagName, connected: target.isConnected } : null;
    const editor = initial.control === 'select' ? selectEditor : completionEditor;
    nativeBlurChecks.push({ type: input.type, stack: new Error('Native AC style blur observation').stack,
      target: node(input.target), currentTarget: node(input.currentTarget), relatedTarget: node(input.relatedTarget),
      activeElement: node(document.activeElement), owner: { alive, open },
      currentTargetIsPublicRoot: input.currentTarget === root, targetIsPublicEditor: input.target === editor,
      boundRoot: node(root), boundEditor: node(editor) });
    event('public-blur', project(input));
  });
  const onOriginRootFocus = handler(
    'origin-root-focus',
    (input: FocusEvent) => event('origin-root-focus', project(input))
  );
  const onOriginRootBlur = handler(
    'origin-root-blur',
    (input: FocusEvent) => event('origin-root-blur', project(input))
  );
  const onOriginRootClick = handler(
    'origin-root-click',
    (input: MouseEvent) => event('origin-root-click', project(input))
  );
  const onSubmit = handler('form-submit', (input: SubmitEvent) => {
    input.preventDefault();
    event('form-submit', [...new FormData(input.currentTarget as HTMLFormElement)]);
  });
  const { icons, nodeSpecifications } = createComponentIcons(recording, onSearch);
  const options = recorder.register([
    { value: 'a', label: 'Alpha' }, { value: 1, label: 'Number one' },
    { value: '1', label: 'String one' }, { value: 'locked', label: 'Locked', disabled: true }
  ], { dataset: 'select-icons-values' });
  function component(
    slot: Slot,
    kind: string,
    collisions = false,
    authoredTag?: string,
    authoredProps?: Record<string, unknown>
  ): unknown {
    const key = slot + ':' + kind;
    const tag = authoredTag ?? (slot === 'input' ? 'textarea' : 'input');
    if (kind === 'intrinsic') {
      return tag;
    }
    if (kind === 'function' || kind === 'composite' || kind === 'composite-native-only') {
      if (!componentTypes.has(key)) {
        componentTypes.set(key, recorder.register(
          slot === 'root' ? kind === 'function' ? rootFunction : kind === 'composite' ? rootComposite : rootNativeOnly
            : kind === 'function' ? inputFunction : tag === 'input' ? inputCompositeInput : inputComposite, { component: key }));
      }
      return componentTypes.get(key);
    }
    const elementKey = key + '/' + JSON.stringify(authoredProps ?? null);
    if (!componentElements.has(elementKey)) {
      const props: Record<string, unknown> = { 'data-select-icons-component': key,
        ...(slot === 'input' ? { onkeydown: onOriginInputKeyDown, oninput: onOriginInputChange,
          ...Object.fromEntries(Object.entries(authoredProps ?? {
            value: 'Authored input', className: 'select-icons-origin-input', placeholder: 'Origin textarea'
          }).map(([name, value]) => [name === 'className' ? 'class' : name, value])) }
          : { onmousedown: onOriginRootMouseDown,
            ...(settings.observeFocus ? {
              onfocusin: onOriginRootFocus,
              onfocusout: onOriginRootBlur,
              onclick: onOriginRootClick
            } : {}),
            placeholder: 'Origin root', defaultValue: 'Root draft',
            ...(collisions ? { id: 'origin-root-id', class: 'select-icons-origin-root', name: 'origin-root-field',
              style: 'color:rgb(63,17,31);'
                + 'width:197px' } : {}) }) };
      const ref = handler('component-ref-' + slot, (value: HTMLElement | null) => {
        recordRef(slot, value);
      });
      // Keep the ordinary authored style OBJECT. The old package must fail the
      // actual BEFORE if that new representation is not yet implemented.
      componentElements.set(elementKey, recorder.register({ element: tag, props, ref },
        { node: 'component-' + key }));
    }
    return componentElements.get(elementKey);
  }
  function prefixActivity() {
    bodyActivity.push({ prefix: 'render' });
    return '';
  }
  const semanticClasses = handler('classNames', (info: unknown) => recorder.record('classNames', 'own', info,
    { root: 'select-icons-metadata-root', input: 'select-icons-metadata-input' }));
  const semanticStyles = handler('styles', (info: unknown) => recorder.record('styles', 'own', info,
    { suffix: { color: 'rgb(17,31,47)' }, itemRemove: { color: 'rgb(47,31,17)' } }));
  let ownerProps = $derived.by(() => {
    const props: Record<string, unknown> = { id: 'select-icons-field', class: 'surface-control select-icons-control',
      style: { width: '100%' }, options, value: model, open, listHeight: 160, virtual: false,
      placeholder: 'Choose icon value', 'aria-label': 'Icon value', onChange, onSelect, onDeselect, onClear,
      onOpenChange, onInputKeyDown, ...icons(settings, 'own') };
    for (const key of ['mode', 'loading', 'disabled', 'title', 'name']) {
      if (Object.hasOwn(
        settings,
        key
      )) {
        props[key] = settings[key];
      }
    }
    if (settings.observeFocus) {
      props.onFocus = onPublicFocus;
      props.onBlur = onPublicBlur;
    }
    if (settings.prefixProbe) {
      props.prefix = recorder.register(
        prefixBody,
        { node: 'flow-prefix-element' }
      );
    }
    if (settings.metadata) {
      props.classNames = semanticClasses;
      props.styles = semanticStyles;
    }
    if (settings.components) {
      const spec = settings.components as { slot: Slot; kind: string; collisions?: boolean };
      props.components = { [spec.slot]: component(
        spec.slot,
        spec.kind,
        spec.collisions,
        settings.componentTag,
        settings.componentProps
      ) };
      props.onMouseDown = onRootMouseDown;
    }
    return props;
  });
  let selectProps = $derived(ownerProps as CallerProps), completionProps = $derived(ownerProps as CallerProps);
  let provider = $derived({ theme: { token: { motion: false }, cssVar: { key: 'select-icons' } },
    popupOverflow: 'viewport' as const, select: icons(settings.config ?? {}, 'context') as SelectConfig });
  let inner = $derived(settings.inner === 'omitted' || settings.inner === undefined ? undefined
    : { select: icons(settings.inner, 'inner') as SelectConfig });
  export function update(action: SelectComponentsAction, actionIndex = -1) {
    if (action.type === 'model') {
      model = action.value;
    }
    else if (action.type === 'props') {
      const next: SelectIconSettings = { ...settings, ...action.set };
      for (const key of action.drop ?? []) delete next[key];
      settings = next;
    }
    else if (action.type === 'context') {
      const config = { ...settings.config, ...action.set };
      for (const key of action.drop ?? []) delete config[key];
      settings = { ...settings, config };
    }
    else if (action.type === 'inner') settings = { ...settings, inner: action.value };
  }
  export function readRefs() {
    return { control, root, editor: root?.matches('input,textarea') ? root
      : initial.control === 'autocomplete' ? completionEditor : selectEditor,
      authoredRoot: elementRefs.root, authoredInput: elementRefs.input };
  }
  export function read() {
    if (alive || !lastAuthored) {
      lastAuthored = { authoredProps: recorder.encode(ownerProps), rawAuthoredProps: recorder.raw(ownerProps),
        authoredProvider: recorder.encode(provider), rawAuthoredProvider: recorder.raw(provider),
        authoredInnerProvider: recorder.encode(inner), rawAuthoredInnerProvider: recorder.raw(inner) };
    }
    return { model: recorder.encode(model), rawModel: recorder.raw(model), open, query, settings: recorder.encode(settings),
      events: [...events], rawEvents: [...rawEvents], calls: [...recorder.calls], lifecycle: [...lifecycle],
      nativeRemountClosures: [...nativeRemountClosures], componentObservations: [...componentObservations], bodyActivity: [...bodyActivity], alive, ...lastAuthored,
      nodeSpecifications: [...nodeSpecifications].map(([token, spec]) => ({
        role: { node: 'icon-' + token },
        raw: recorder.raw(spec)
      })) };
  }
  const initialCapture = untrack(() => capture);
  if (initialCapture) {
    initialCapture.read = read;
    initialCapture.readRefs = readRefs;
    initialCapture.update = update;
    initialCapture.readNativeBlurChecks = () => nativeBlurChecks.slice();
  }
</script>

{#snippet choice()}
  {#if initial.control === 'autocomplete'}<Completion {...completionProps} bind:this={control} bind:nativeElement={root} bind:inputElement={completionEditor} />
  {:else}<Choice {...selectProps} bind:this={control} bind:nativeElement={root} bind:inputElement={selectEditor} />{/if}
{/snippet}
{#snippet feedback()}
  {#if settings.feedback}<Form form={feedbackForm}><FormItem hasFeedback validateStatus="error" help="Icon feedback">{@render choice()}</FormItem></Form>
  {:else}{@render choice()}{/if}
{/snippet}
{#snippet rootFunction(context: ReplacementContext)}
  {const attrs = $derived(recordComponent('root', 'function', context))}
  <input {...attrs} data-select-icons-component="root:function" {@attach element => connectComponent('root', 'function', untrack(() => context), element)} />
{/snippet}
{#snippet rootComposite(context: ReplacementContext)}
  {const attrs = $derived(recordComponent('root', 'composite', context))}
  <input {...attrs} data-select-icons-component="root:composite" {@attach element => connectComponent('root', 'composite', untrack(() => context), element)} />
{/snippet}
{#snippet rootNativeOnly(context: ReplacementContext)}
  {const attrs = $derived(recordComponent('root', 'composite-native-only', context))}
  <input {...attrs} data-select-icons-component="root:composite-native-only" {@attach element => connectComponent('root', 'composite-native-only', untrack(() => context), element)} />
{/snippet}
{#snippet inputFunction(context: ReplacementContext)}
  {const attrs = $derived(recordComponent('input', 'function', context))}
  {const { value, ...rest } = $derived(attrs)}
  <textarea {...rest} value={value as string | undefined} data-select-icons-component="input:function" {@attach element => connectComponent('input', 'function', untrack(() => context), element)}></textarea>
{/snippet}
{#snippet inputComposite(context: ReplacementContext)}
  {const attrs = $derived(recordComponent('input', 'composite', context))}
  {const { value, ...rest } = $derived(attrs)}
  <textarea {...rest} value={value as string | undefined} data-select-icons-component="input:composite" {@attach element => connectComponent('input', 'composite', untrack(() => context), element)}></textarea>
{/snippet}
{#snippet inputCompositeInput(context: ReplacementContext)}
  {const attrs = $derived(recordComponent('input', 'composite', context))}
  {const { value, ...rest } = $derived(attrs)}
  <input {...rest} data-select-icons-component="input:composite" value={value as string | undefined} {@attach element => connectComponent('input', 'composite', untrack(() => context), element)} />
{/snippet}
{#snippet prefixBody()}{prefixActivity()}<strong data-select-icons-prefix-body>P</strong>{/snippet}
{#snippet formBody()}
  {#if settings.form}<form data-select-icons-form onsubmit={onSubmit}>{@render feedback()}</form>
  {:else}{@render feedback()}{/if}
{/snippet}
<section data-surface-case={initial.id} data-components-bound={Boolean(control)} style={'font-family:initial;'
  + 'font-size:16px;'
  + 'line-height:normal'}>
  <ConfigProvider {...provider}><div style={'position:absolute;'
    + 'left:300px;'
    + 'top:200px;'
    + 'width:280px;'
    + 'font-family:initial;'
    + 'font-size:16px;'
    + 'line-height:normal'}>
    {#if inner}<ConfigProvider {...inner}>{@render formBody()}</ConfigProvider>{:else}{@render formBody()}{/if}
  </div></ConfigProvider>
  <button type="button" data-surface-outside style={'position:fixed;'
    + 'left:16px;'
    + 'top:80px'}>Outside icons</button>
  <div hidden data-surface-command {@attach element => {
    const updated = (event: Event) => update((event as CustomEvent<SelectComponentsAction>).detail);
    const refs = (event: Event) => Object.assign((event as CustomEvent).detail, readRefs());
    element.addEventListener('selecticonsupdate', updated); element.addEventListener('surfacerefs', refs);
    return () => {
      element.removeEventListener('selecticonsupdate', updated);
      element.removeEventListener('surfacerefs', refs);
    };
  }}></div>
</section>
