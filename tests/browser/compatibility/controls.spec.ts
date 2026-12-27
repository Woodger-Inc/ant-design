// Exercise the same public controls with a mouse and a touchscreen. Compare the rendered
// positions within one browser so platform font metrics do not become reference data.
import type { Locator } from '@playwright/test';
import { expect, test } from '../test';

/** Keep native pointer handling and hit testing in both device profiles. */
async function activate(control: Locator, touch: boolean) {
  if (touch) {
    await control.tap();
  }
  else {
    await control.click();
  }
}

/** Leave room to scroll without forcing the open panel to change sides. */
async function positionField(field: Locator) {
  await field.evaluate(async node => {
    document.body.style.paddingBlock = '100vh';
    window.scrollBy(0, node.getBoundingClientRect().top - innerHeight / 4);
    await new Promise(requestAnimationFrame);
  });
}

/** A visible popup or stepper can still be expanding under the pointer. */
async function settle(control: Locator) {
  await control.evaluate(async node => {
    await document.fonts.ready;
    await new Promise(requestAnimationFrame);
    const animations = node.getAnimations({ subtree: true });
    await Promise.allSettled(animations.map(animation => animation.finished));
  });
}

/** Read both offsets in the same frame. A later scroll handler can hide a trailing popup. */
async function checkScroll(field: Locator, panel: Locator) {
  await expect(panel).toBeVisible();
  await settle(panel);
  const control = await field.elementHandle();
  const movement = await panel.evaluate((popup, input) => {
    const start = input.getBoundingClientRect().top;
    const top = popup.getBoundingClientRect().top;
    window.scrollBy(0, 32);

    return {
      field: start - input.getBoundingClientRect().top,
      panel: top - popup.getBoundingClientRect().top
    };
  }, control);

  expect(movement.field).toBeCloseTo(32, 0);
  expect(movement.panel).toBeCloseTo(movement.field, 0);
}

test('Select moves with its field and accepts the option under the pointer', async ({
  page, hasTouch
}) => {
  await page.goto('/accessibility/?group=choices');
  const field = page.getByRole('combobox', { name: 'Team', exact: true });
  const popup = page.locator('.ant-select-dropdown:visible');
  await positionField(field);

  await activate(field, hasTouch);
  await checkScroll(field, popup);
  const option = popup.locator('.ant-select-item-option', { hasText: 'Beta' });
  await expect(option).toBeInViewport({ ratio: 1 });
  await activate(option, hasTouch);

  await expect(field).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('[data-example="select"] [data-ant-select-value]')).toHaveText('Beta');
});

test('DatePicker accepts a visible date after scrolling the document', async ({ page, hasTouch }) => {
  await page.goto('/accessibility/?group=editors');
  const field = page.getByRole('combobox', { name: 'Invoice date' });
  const popup = page.locator('[data-picker-popup]:popover-open');
  await positionField(field);

  await activate(field, hasTouch);
  await checkScroll(field, popup);
  const day = popup.getByRole('button', { name: '12 March 2025', exact: true });
  await expect(day).toBeInViewport({ ratio: 1 });
  await activate(day, hasTouch);

  await expect(field).toHaveValue('2025-03-12');
  await expect(field).toHaveAttribute('aria-expanded', 'false');
});

test('InputOTP keeps four cells in view through entry and correction', async ({ page, hasTouch }) => {
  await page.goto('/accessibility/?group=editors');
  const group = page.getByRole('group', { name: 'One-time code' });
  const cells = group.locator('input');
  await expect(cells).toHaveCount(4);
  const widths = () => cells.evaluateAll(nodes =>
    nodes.map(node => node.getBoundingClientRect().width)
  );
  const initial = await widths();

  await activate(cells.first(), hasTouch);
  await page.keyboard.type('2048');
  await expect(cells.last()).toBeFocused();
  await page.keyboard.press('Backspace');
  await page.keyboard.type('9');

  await expect(group).toBeInViewport({ ratio: 1 });
  expect(await widths()).toEqual(initial);
  const digits = await Promise.all((await cells.all()).map(cell => cell.inputValue()));
  expect(digits).toEqual(['2', '0', '4', '9']);
});

test('InputNumber keeps its value and both labels clear of the stepper', async ({
  page, hasTouch
}) => {
  await page.goto('/?fixture=clear-controls');
  const editor = page.getByRole('spinbutton', { name: 'Unit price' });
  const field = page.locator('.ant-input-number').filter({ has: editor });
  const suffix = field.getByText('/kg', { exact: true });
  const stepper = field.locator('.ant-input-number-actions');
  await expect(suffix).toBeVisible();
  await field.scrollIntoViewIfNeeded();
  await settle(field);
  const left = await suffix.evaluate(node => node.getBoundingClientRect().left);
  const width = await field.evaluate(node => node.getBoundingClientRect().width);

  await activate(editor, hasTouch);
  await settle(field);
  const buttons = await stepper.evaluate(node => {
    const { left, width } = node.getBoundingClientRect();
    return { left, width };
  });
  const label = await suffix.evaluate(node => {
    const { left, right } = node.getBoundingClientRect();
    return { left, right };
  });
  expect(buttons.width).toBeGreaterThan(0);
  expect(left - label.left).toBeCloseTo(buttons.width, 0);
  expect(label.right).toBeLessThanOrEqual(buttons.left);

  const increase = stepper.locator('.ant-input-number-action-up');
  const inViewport = await increase.evaluate(node => {
    const box = node.getBoundingClientRect();
    return box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
  });
  expect(inViewport).toBe(true);
  await activate(increase, hasTouch);

  await expect(editor).toHaveValue('14');
  await expect(field.getByText('USD', { exact: true })).toBeVisible();
  expect(await field.evaluate(node => node.getBoundingClientRect().width)).toBe(width);
});
