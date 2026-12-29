<script lang="ts">
  import { untrack } from 'svelte';
  import {
    AutoComplete, ConfigProvider, Select, type SelectInputContext, type SelectRef
  } from '@woodger/antd';

  type Option = { value: string; label: string };
  const Completion = AutoComplete<Option, HTMLDivElement, HTMLTextAreaElement>;
  const Choice = Select<string, 'multiple' | 'tags', Option, false, HTMLDivElement, HTMLTextAreaElement>;
  const options = ['Alpha', 'Beta', 'Gamma'].map(label => ({ label, value: label.toLowerCase() }));
  const params = new URLSearchParams(location.search);
  const mode = params.get('mode');
  const initial = params.has('builtin') ? undefined : 'input';
  let value = $state<string | null>(null);
  let selected = $state(['alpha', 'beta', 'gamma']);
  let composite = $state(false);
  let mounted = $state(true);
  let control = $state<SelectRef>();
  let root = $state<HTMLDivElement>();
  let editor = $state<HTMLInputElement | HTMLTextAreaElement>();
  let events = $state<unknown[][]>([]);
  const common = $derived({
    id: 'editor',
    style: { width: 172 },
    open: false,
    virtual: false,
    options,
    components: { input: composite ? textarea : initial },
    onOpenChange: (open: boolean) => events.push(['open', open]),
    onBlur: () => events.push(['blur'])
  });

  /** Registers a handle without CSS properties so measurements must use the physical editor. */
  function register(context: SelectInputContext<HTMLTextAreaElement>, node: HTMLTextAreaElement) {
    return context.register({
      nativeElement: node,
      inputElement: node,
      focus: options => node.focus(options),
      blur: () => node.blur()
    });
  }

  /** Records query proposals separately from value changes and selection events. */
  function onSearch(query: string) {
    events.push(['search', query]);
  }
</script>

{#snippet textarea(context: SelectInputContext<HTMLTextAreaElement>)}
  {const { value: text, ...attributes } = $derived(context.attributes)}
  <textarea {...attributes} value={text}
    {@attach node => register(untrack(() => context), node)}></textarea>
{/snippet}

<section id="choice-editor-replacement">
  <ConfigProvider theme={{ token: { motion: false } }}>
    {#if mounted}
      {#if mode === 'multiple' || mode === 'tags'}
        <Choice {...common} {mode} bind:this={control} bind:nativeElement={root}
          bind:inputElement={editor} bind:value={selected} maxTagCount="responsive"
          showSearch={{ filterOption: false, autoClearSearchValue: false, onSearch }}
          onChange={next => events.push(['change', next])}
          onDeselect={key => events.push(['deselect', key])} />
      {:else}
        <Completion {...common} bind:this={control} bind:nativeElement={root}
          bind:inputElement={editor} {value} showSearch={{ filterOption: false, onSearch }}
          onChange={next => {
            events.push(['change', next]);
            value = next ?? null;
          }} />
      {/if}
    {/if}
  </ConfigProvider>
  <button type="button" id="toggle" onclick={() => { composite = !composite; }}>Switch editor</button>
  <button type="button" id="focus" onclick={() => control?.focus()}>Focus editor</button>
  <button type="button" id="clear" onclick={() => { value = null; }}>Reset value</button>
  <button type="button" id="remove" onclick={() => { mounted = false; }}>Unmount</button>
  <output id="events">{JSON.stringify(events)}</output>
  <output id="refs">{JSON.stringify([
    Boolean(control), root?.tagName, editor?.tagName, Boolean(editor && root?.contains(editor))
  ])}</output>
</section>
