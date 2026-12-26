import type { Locator } from '@playwright/test';
import { expect, test } from '../test';

/** Measures the center of the icon even when its opacity has transitioned to zero. */
async function center(target: Locator) {
  const box = await target.boundingBox();
  if (!box) {
    throw new Error('Missing control geometry');
  }

  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

const heights = { small: '24px', medium: '32px', large: '40px' };

for (const [size, height] of Object.entries(heights)) {
  for (const direction of ['ltr', 'rtl']) {
    test(`Clear replaces the arrow in place at ${size} size in ${direction}`, async ({ page }) => {
      await page.goto('/?fixture=clear-controls');
      await page.getByLabel('Field size').selectOption(size);
      await page.getByLabel('Right to left').setChecked(direction === 'rtl');
      await expect(page.locator('#choice .ant-select')).toHaveCSS('height', height);

      for (const id of ['choice', 'tags', 'tree', 'tree-label', 'path', 'completion']) {
        await test.step(id, async () => {
          const field = page.locator(`#${id} .ant-select`);
          const clear = field.locator('button.clear');
          const arrow = field.locator('.ant-select-suffix svg');
          const hasArrow = id !== 'completion';

          await page.mouse.move(0, 0);
          await expect(clear).toHaveCSS('opacity', '0');
          const expected = await center(hasArrow ? arrow : field);

          await field.hover();
          await expect(clear).toHaveCSS('opacity', '1');
          const icon = await center(clear.locator('svg'));
          expect(icon.y).toBe(expected.y);
          if (hasArrow) {
            expect(icon.x).toBe(expected.x);
            await expect(field.locator('.ant-select-suffix')).toHaveCSS('opacity', '0');
          }

          await page.mouse.click(icon.x, icon.y);
          await expect(clear).toHaveCount(0);
          if (hasArrow) {
            await expect(field.locator('.ant-select-suffix')).toHaveCSS('opacity', '1');
          }
          else {
            await expect(field.getByRole('combobox')).toHaveValue('');
          }
        });
      }
    });
  }
}

test('TreeSelect keeps the same clear target across theme changes', async ({ page }) => {
  await page.goto('/?fixture=clear-controls');
  const field = page.locator('#tree-label .ant-select');
  const clear = field.getByRole('button', { name: 'Reset tree' });

  for (const enabled of [true, false]) {
    await page.getByLabel('Theme variables').setChecked(enabled);
    await clear.focus();

    await expect(clear).toHaveCSS('opacity', '1');
    await expect(field.locator('.ant-select-suffix')).toHaveCSS('opacity', '0');
    expect(await center(clear)).toEqual(await center(field.locator('.ant-select-suffix svg')));
  }

  await clear.press('Enter');
  await expect(clear).toHaveCount(0);
});

test('Mentions keeps the clickable padding around the clear icon', async ({ page }) => {
  await page.goto('/?fixture=clear-controls');
  const field = page.locator('#mentions .ant-mentions');
  const clear = field.locator('button');

  for (const rtl of [false, true]) {
    await page.getByLabel('Right to left').setChecked(rtl);
    const button = await clear.boundingBox();
    const icon = await center(clear.locator('svg'));
    if (!button) {
      throw new Error('Missing Mentions clear button');
    }

    expect(button.width).toBeGreaterThanOrEqual(25);
    expect(button.height).toBeGreaterThanOrEqual(20);
    expect(icon.y).toBeCloseTo((await center(field)).y, 1);
  }

  const icon = await center(clear.locator('svg'));
  await page.mouse.click(icon.x + 10, icon.y);
  await expect(field.locator('textarea')).toHaveValue('');
  await expect(clear).toHaveCount(0);
});

/** Include fractional pixels when checking for layout shifts on hover and focus. */
function fieldWidth(node: Element) {
  return node.getBoundingClientRect().width;
}

test('InputNumber keeps Clear optional for a unit price with both affixes', async ({ page }) => {
  await page.goto('/?fixture=clear-controls');
  const price = page.getByRole('spinbutton', { name: 'Unit price' });
  const compact = page.getByRole('spinbutton', { name: 'Compact price' });
  const fields = page.locator('.ant-input-number');
  const automatic = fields.filter({ has: price });
  const fixed = fields.filter({ has: compact });
  const clear = automatic.locator('.ant-input-number-clear-icon');

  await price.focus();
  await expect(price).toHaveValue('13');
  await expect(clear).toHaveCount(0);
  expect(await price.evaluate(fieldWidth)).toBeGreaterThanOrEqual(24);

  await page.getByLabel('Enable Clear for prices').check();
  await automatic.hover();
  await clear.click();
  await expect(price).toHaveValue('');

  await compact.focus();
  await expect(fixed.locator('.ant-input-number-clear-icon')).toHaveCount(0);
  await expect(fixed).toHaveCSS('width', '120px');
  for (const text of ['USD', '/kg']) {
    const affix = fixed.getByText(text, { exact: true });
    expect(await affix.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  }

  await compact.press('ArrowUp');
  await expect(compact).toHaveValue('14');
  await compact.selectText();
  await compact.press('Backspace');
  await expect(compact).toHaveValue('');
  await expect(compact).toBeFocused();
});

for (const [size, height] of Object.entries(heights)) {
  test(`InputNumber reserves room for Clear and the stepper at ${size} size`, async ({ page }) => {
    await page.goto('/?fixture=clear-controls');
    await page.getByLabel('Field size').selectOption(size);
    await expect(page.locator('#price .ant-input-number')).toHaveCSS('height', height);

    for (const id of ['currency', 'weight', 'price', 'narrow']) {
      const field = page.locator(`#${id} .ant-input-number`);
      const editor = field.getByRole('spinbutton');
      const clear = field.locator('.ant-input-number-clear-icon');
      const stepper = field.locator('.ant-input-number-actions');
      const initialWidth = await field.evaluate(fieldWidth);

      await field.hover();
      await expect(stepper).toHaveCSS('width', '22px');
      await expect(editor).toHaveValue('42');
      expect(await editor.evaluate(node => node.clientWidth)).toBeGreaterThanOrEqual(16);
      expect(await field.evaluate(fieldWidth)).toBe(initialWidth);

      if (id === 'price') {
        expect(initialWidth).toBe(200);
        const suffix = field.locator('.ant-input-number-suffix');
        await expect(suffix).toHaveCSS('margin-inline-end', '22px');
      }
      if (id === 'narrow') {
        expect(initialWidth).toBe(90);
        const clipped = await clear.evaluate(button => {
          const suffix = button.parentElement?.getBoundingClientRect();
          const icon = button.getBoundingClientRect();
          return !suffix || icon.left < suffix.left || icon.right > suffix.right;
        });
        expect(clipped).toBe(false);
      }

      await editor.focus();
      expect(await field.evaluate(fieldWidth)).toBe(initialWidth);
      await clear.click();
      await expect(editor).toHaveValue('');
    }
  });
}
