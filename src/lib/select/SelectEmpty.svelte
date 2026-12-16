<script lang="ts">
  // Empty menus still need a child of the advertised role. Loading has its own
  // busy state. A custom renderer may contain controls that must stay operable.
  import { useConfig } from '../config-provider/config-context';
  import RenderEmpty from '../empty/RenderEmpty.svelte';
  import { ruRU, type RenderEmptyContent } from '../types';

  let { componentName, local, loading }: {
    componentName: 'Select' | 'TreeSelect';
    local?: RenderEmptyContent;
    loading?: boolean;
  } = $props();
  const config = useConfig();
  const plainMessage = $derived(typeof local === 'string' || typeof local === 'number'
    || local === undefined && !config.renderEmpty);
</script>

{#snippet fallback()}{componentName === 'Select' && loading
    ? (config.locale.spin ?? ruRU.spin!).loadingText
    : config.locale.emptyText}{/snippet}

{#if !loading && plainMessage}
  <span role={componentName === 'Select' ? 'option' : 'treeitem'} aria-disabled="true">
    <RenderEmpty {componentName} {local} {fallback} />
  </span>
{:else}
  <RenderEmpty {componentName} {local} {fallback} />
{/if}
