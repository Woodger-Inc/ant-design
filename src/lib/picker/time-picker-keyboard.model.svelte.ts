// Keeps one tab stop per clock column without changing the draft during keyboard navigation.
// Both standalone and datetime panels keep their native buttons and scroll controllers.

/** Tracks the temporary tab stop until selection changes or focus leaves the column. */
export function createTimeColumnKeyboard(
  selection: () => unknown,
  onNavigate: (column: HTMLUListElement) => void
) {
  let focused = $state.raw<{ unit: string; value: string }>();

  $effect.pre(() => {
    selection();
    focused = undefined;
  });

  /** The selected or template value is the entry point when the column has no keyboard focus. */
  function tabIndex(unit: string, value: string | number, active: boolean) {
    const current = focused?.unit === unit ? focused.value === String(value) : active;
    return current ? 0 : -1;
  }

  /** A move to another row in this column keeps its temporary tab stop. */
  function leave(event: FocusEvent & { currentTarget: HTMLUListElement }) {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) {
      return;
    }
    focused = undefined;
  }

  /** Ignore nested controls supplied by cellRender and skip unavailable rows when wrapping. */
  function keydown(event: KeyboardEvent) {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement) || !target.hasAttribute('data-picker-time-control')) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      target.click();
      return;
    }
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
      return;
    }

    const column = target.closest<HTMLUListElement>('ul[data-type]');
    const unit = column?.dataset.type;
    if (!column || !unit) {
      return;
    }

    const buttons = [...column.querySelectorAll<HTMLButtonElement>(
      'button[data-picker-time-control]:not(:disabled)'
    )];
    const index = buttons.indexOf(target);
    if (index < 0) {
      return;
    }

    const step = event.key === 'ArrowDown' ? 1 : -1;
    let next = (index + step + buttons.length) % buttons.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = buttons.length - 1;

    const button = buttons[next];
    const value = button.dataset.pickerTimeControl;
    if (value === undefined) {
      return;
    }

    event.preventDefault();
    focused = { unit, value };
    button.focus();
    // Revealing the focused button can scroll the column. This is not a wheel selection.
    onNavigate(column);
  }

  return { tabIndex, keydown, leave };
}
