<script lang="ts">
  import type { DatePickerComponents } from './picker-components.types';

  let { component, class: className, disabled, onclick, children }: {
    component?: DatePickerComponents['nowButton'];
    class: string;
    disabled: boolean;
    onclick: () => void;
    children: string;
  } = $props();

  // Custom snippets may forward the action to a control without native disabled behavior.
  function selectCurrent() {
    if (!disabled) onclick();
  }
</script>

<style>
  [data-picker-current] {
    padding:0;
    border:0;
    background:transparent;
    color:var(--ant-color-link);
    font:inherit;
    cursor:pointer;
  }
  [data-picker-current]:disabled {
    color:var(--ant-color-text-disabled);
    cursor:not-allowed;
  }
</style>

{#if typeof component === 'function'}
  {@render component({
    attributes: { type: 'button', disabled, class: className, onclick: selectCurrent }, children
  })}
{:else}
  <button type="button" data-picker-current class={className} {disabled} {onclick}>{children}</button>
{/if}
