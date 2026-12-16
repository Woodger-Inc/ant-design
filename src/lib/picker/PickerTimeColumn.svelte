<script lang="ts" generics="DateType extends object">
  import { untrack, type Snippet } from 'svelte';
  import RenderContent from '../RenderContent.svelte';
  import { timeCellName, timeUnitFormatter } from './picker-locale.engine';
  import { createTimeColumnKeyboard } from './time-picker-keyboard.model.svelte';
  import { connectTimePickerColumn } from './time-picker-column.dom';
  import type { TimePickerOption } from './time-picker.engine';
  import type { PickerTimeScrollMemory } from './picker-time-scroll.model.svelte';
  import type { PickerLocale } from './picker-locale.types';
  import type {
    TimePickerCellRenderInfo,
    TimePickerColumnType,
    TimePickerProps
  } from './time-picker.types';

  let {
    prefixCls,
    type,
    options,
    value,
    optionalValue,
    scrollMemory,
    scrollActive,
    changeOnScroll,
    onChange,
    onHover,
    onDblClick,
    cellRender,
    locale,
    today,
    range,
    class: className,
    style
  }: {
    prefixCls: string;
    type: TimePickerColumnType;
    options: readonly TimePickerOption[];
    value: TimePickerOption['value'] | null;
    optionalValue: TimePickerOption['value'] | null;
    scrollMemory?: PickerTimeScrollMemory;
    scrollActive: boolean;
    changeOnScroll?: boolean;
    onChange: (value: TimePickerOption['value']) => void;
    onHover?: (value: TimePickerOption['value'] | null) => void;
    onDblClick?: () => void;
    cellRender?: TimePickerProps<'time', DateType>['cellRender'];
    locale: PickerLocale;
    today: DateType;
    range?: 'start' | 'end';
    class?: string;
    style?: string;
  } = $props();

  let element = $state<HTMLUListElement>();
  let firstClickEnabled = false;

  function selectOption(event: MouseEvent, option: TimePickerOption) {
    // Auto-scroll after the first click can put another cell under the second click.
    if (event.detail >= 2) return;

    firstClickEnabled = !option.disabled;
    if (firstClickEnabled) onChange(option.value);
  }

  let formatter = $derived(type === 'meridiem' ? undefined : timeUnitFormatter(locale.locale, type));
  let keepFocusedRow: (() => void) | undefined;
  const keyboard = createTimeColumnKeyboard(() => value, () => keepFocusedRow?.());
  let captureClosingPosition: (() => void) | undefined;
  let signature = $derived(options.map(option =>
    `${option.value},${option.label},${option.disabled}`).join(';'));

  $effect(() => {
    const column = element;
    if (!column || !scrollActive) {
      return;
    }

    const columnKey = JSON.stringify([value, optionalValue, signature]);
    const memory = scrollMemory;

    return untrack(() => {
      const selected = value ?? optionalValue;
      const saved = memory?.get(type);
      // A value outside the column's step has no row to align after the options change.
      const useSaved = saved && (saved.signature === columnKey
        || !options.some(option => option.value === selected));
      /** Associates physical pixels with the options and selection of this layout. */
      function storePosition(top: number) {
        memory?.set(type, { signature: columnKey, top });
      }

      const scroll = memory && {
        top: useSaved ? saved.top : undefined,
        /** Stores physical pixels for the same rendered column while the popup is open. */
        remember(top: number) {
          if (scrollActive) storePosition(top);
        }
      };
      const controller = connectTimePickerColumn(
        column, selected, options, () => scrollActive && changeOnScroll, next => onChange(next), scroll
      );
      keepFocusedRow = controller.keepFocusedRow;
      captureClosingPosition = () => {
        controller.pauseSelection();
        if (memory && column.isConnected && column.getClientRects().length) {
          storePosition(column.scrollTop);
        }
      };

      return () => {
        keepFocusedRow = undefined;
        captureClosingPosition = undefined;
        controller.disconnect();
      };
    });
  });

  /** Captures a position before scroll events run and cancels the closing session's selection. */
  export function captureScroll() {
    captureClosingPosition?.();
  }

  $effect(() => {
    const column = element;
    if (!column || !scrollActive) {
      firstClickEnabled = false;
      return;
    }
    const handleBlankClick = (event: MouseEvent) => {
      if (event.target === column && event.detail < 2) firstClickEnabled = false;
    };
    const handleDoubleClick = (event: MouseEvent) => {
      // Scrolling between the second down and up moves click and dblclick to the common ul.
      if (event.target !== column || !firstClickEnabled) {
        return;
      }
      firstClickEnabled = false;
      onDblClick?.();
    };
    column.addEventListener('click', handleBlankClick);
    column.addEventListener('dblclick', handleDoubleClick);

    return () => {
      column.removeEventListener('click', handleBlankClick);
      column.removeEventListener('dblclick', handleDoubleClick);
    };
  });

  function renderInfo(originNode: Snippet): TimePickerCellRenderInfo<DateType> {
    return {
      prefixCls, originNode, today, type: 'time', subType: type, locale, range
    };
  }
</script>

<style>
  button {
    color: inherit;
    /* A native button needs an explicit minimum width where the source uses a block div. */
    min-width: 100%;
    border: 0;
    background: transparent;
    font: inherit;
    text-align: inherit;
    padding: 0;
    cursor: pointer;
  }
  button:focus-visible {
    outline: 2px solid var(--ant-color-primary);
    outline-offset: -2px;
  }
</style>

<ul class={`${prefixCls}-time-panel-column`} data-type={type}
  aria-label={locale[`${type}Select`]} bind:this={element} onfocusout={keyboard.leave}>
  {#each options as option (option.value)}
    <li
      role={cellRender ? 'presentation' : undefined}
      data-value={option.value}
      data-picker-authored-content={cellRender ? true : undefined}
      data-picker-time-cell-selected={value === option.value || undefined}
      class={[
        `${prefixCls}-time-panel-cell`,
        value === option.value && `${prefixCls}-time-panel-cell-selected`,
        option.disabled && `${prefixCls}-time-panel-cell-disabled`,
        className
      ]}
      {style}
      onclick={cellRender ? event => selectOption(event, option) : undefined}
      ondblclick={cellRender && !option.disabled ? () => onDblClick?.() : undefined}
      onmouseenter={() => onHover?.(option.value)}
      onmouseleave={() => onHover?.(null)}
      onkeydown={cellRender ? keyboard.keydown : undefined}
    >
      {#snippet originNode()}
        <button
          type="button"
          class={`${prefixCls}-time-panel-cell-inner`}
          data-picker-time-control={option.value}
          disabled={option.disabled}
          onclick={cellRender ? undefined : event => selectOption(event, option)}
          ondblclick={cellRender || option.disabled ? undefined : () => onDblClick?.()}
          onkeydown={cellRender ? undefined : keyboard.keydown}
          tabindex={keyboard.tabIndex(type, option.value, (value ?? optionalValue) === option.value)}
          aria-label={formatter ? timeCellName(formatter, option.label) : undefined}
          aria-pressed={value === option.value}
        >{option.label}</button>
      {/snippet}
      {#if typeof cellRender === 'function'}{@render cellRender(option.value, renderInfo(originNode))}
      {:else if cellRender}<RenderContent value={cellRender.render(option.value, renderInfo(originNode))} />
      {:else}{@render originNode()}{/if}
    </li>
  {/each}
</ul>
