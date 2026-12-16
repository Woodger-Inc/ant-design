<script lang="ts">
  import { onDestroy, onMount, untrack } from 'svelte';
  import Input from './Input.svelte';
  import type { InputProps } from './input.types';
  import type { InputOTPProps } from './input-otp.types';

  interface CellProps extends Pick<
    InputProps,
    'aria-label' | 'aria-invalid' | 'size' | 'variant' | 'disabled' | 'status' | 'autoFocus' | 'autoComplete' | 'class' | 'style'
  > {
    index: number;
    tabindex?: number;
    otpPrefix: string;
    value: string;
    type?: InputOTPProps['type'];
    mask?: InputOTPProps['mask'];
    inputMode?: InputOTPProps['inputMode'];
    inputElement?: HTMLInputElement;
    onCellInput: (index: number, value: string) => string;
    onActiveChange: (index: number) => void;
    onCellFocus: (event: FocusEvent & { currentTarget: HTMLInputElement; }, index: number) => void;
    onCellBlur: InputOTPProps['onBlur'];
  }

  let {
    index,
    otpPrefix,
    value,
    mask,
    type,
    inputMode,
    inputElement = $bindable(),
    onCellInput,
    onActiveChange,
    onCellFocus,
    onCellBlur,
    class: className = '',
    ...attributes
  }: CellProps = $props();

  let text = $state(untrack(() => value));
  let alive = true;
  let composing = false;
  let composedValue: string | undefined;
  let cancelComposition: (() => void) | undefined;
  const selections = new Set<() => void>();

  $effect(() => {
    text = value;
  });

  onMount(() => {
    // Native autofocus does not move focus on remount. React focuses explicitly.
    if (attributes.autoFocus) inputElement?.focus();
  });

  onDestroy(() => {
    alive = false;
    cancelComposition?.();
    selections.forEach(cancel => cancel());
  });

  // Browsers can follow compositionend with an identical input event in the same frame.
  function commitComposition(next: string) {
    composing = false;
    composedValue = next;
    const view = inputElement?.ownerDocument.defaultView;
    if (view) {
      const frame = view.requestAnimationFrame(() => {
        composedValue = undefined;
        cancelComposition = undefined;
      });
      cancelComposition = () => view.cancelAnimationFrame(frame);
    }
    if (next !== value) {
      const accepted = onCellInput(index, next);
      if (alive) text = accepted;
    }
  }

  function syncSelection() {
    if (!alive) return;

    const element = inputElement;
    const view = element?.ownerDocument.defaultView;
    if (!element || !view) {
      return;
    }

    const frame = view.requestAnimationFrame(() => {
      selections.delete(cancel);
      if (element === inputElement && element.ownerDocument.activeElement === element)
        element.select();
    });
    const cancel = () => view.cancelAnimationFrame(frame);
    selections.add(cancel);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') {
      onActiveChange(index - 1);
    }
    else if (event.key === 'ArrowRight') {
      onActiveChange(index + 1);
    }
    else if (event.key === 'z' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
    }
    else if (event.key === 'Backspace' && !value) onActiveChange(index - 1);

    syncSelection();
  }
</script>

<span class={`${otpPrefix}-input-wrapper`} role="presentation">
  {#if mask && value !== ''}
    <span class={`${otpPrefix}-mask-icon`} aria-hidden="true">{typeof mask === 'string' ? mask : '•'}</span>
  {/if}
  <Input
    {...attributes}
    htmlSize={1}
    type={type ?? (mask ? 'password' : 'text')}
    inputmode={inputMode}
    bind:value={text}
    bind:inputElement
    class={[className, mask && `${otpPrefix}-mask-input`].filter(Boolean).join(' ')}
    oncompositionstart={() => {
      cancelComposition?.();
      composedValue = undefined;
      composing = true;
    }}
    oncompositionend={event => commitComposition(event.currentTarget.value)}
    oninput={event => {
      if (composing || (event instanceof InputEvent && event.isComposing)) {
        return;
      }

      const raw = event.currentTarget.value;
      const duplicate = composedValue === raw;
      composedValue = undefined;
      if (duplicate) {
        text = value;
        return;
      }
      const next = onCellInput(index, raw);
      if (alive) text = next;
    }}
    onChange={event => {
      // OTP listens for native input. Upstream, clear in the shared Input config does not affect the cells.
      if (alive && event.type === 'click') text = value;
    }}
    onFocus={event => {
      onCellFocus(event, index);
      syncSelection();
    }}
    onBlur={onCellBlur}
    onKeyDown={handleKeyDown}
    onmousedown={syncSelection}
    onmouseup={syncSelection}
  />
</span>
