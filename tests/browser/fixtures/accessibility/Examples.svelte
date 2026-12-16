<script lang="ts">
  import { App, ConfigProvider, enUS } from '@woodger/antd';
  import LayoutExamples from './LayoutExamples.svelte';
  import Navigation from './Navigation.svelte';
  import Editors from './Editors.svelte';
  import Choices from './Choices.svelte';
  import Display from './Display.svelte';
  import Feedback from './Feedback.svelte';

  const groups = {
    layout: LayoutExamples,
    navigation: Navigation,
    editors: Editors,
    choices: Choices,
    display: Display,
    feedback: Feedback
  };

  const { group, dark }: { group: string | null; dark: boolean } = $props();
  const Example = $derived(Object.entries(groups).find(([key]) => key === group)?.[1]);
</script>

<ConfigProvider locale={enUS} theme={dark ? { mode: 'dark' } : undefined}>
  <App>
    <div id="examples">
      <h1>Accessibility examples</h1>
      {#if Example}<Example />{/if}
    </div>
  </App>
</ConfigProvider>

<style>
  :global(body) {
    margin: 0;
  }
  #examples {
    padding: 16px;
    background-color: var(--ant-color-bg-container);
    color: var(--ant-color-text);
    min-height: 100vh;
  }
  #examples :global([data-example]) {
    margin-bottom: 24px;
    max-width: 768px;
  }
  /* Give independent examples their own rows. Keep compound controls at their native spacing. */
  #examples :global(.examples) {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
</style>
