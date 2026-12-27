import type { Locator } from '@playwright/test';
import { expect, test } from '../test';

/** Measure from the trailing edge after the suffix and stepper have both settled. */
async function geometry(editor: Locator) {
  return editor.evaluate(async input => {
    const field = input.parentElement;
    const suffix = field?.querySelector('.input-number-suffix');
    const actions = field?.querySelector('.input-number-actions');
    if (!field || !suffix || !actions) {
      throw new Error('Missing InputNumber suffix or stepper');
    }

    const transitions = field.getAnimations({ subtree: true });
    await Promise.allSettled(transitions.map(animation => animation.finished));

    const rtl = getComputedStyle(field).direction === 'rtl';
    const bounds = field.getBoundingClientRect();
    const editor = input.getBoundingClientRect();
    const label = suffix.getBoundingClientRect();
    const stepper = actions.getBoundingClientRect();
    const affixes = field.querySelectorAll('.input-number-prefix, .input-number-suffix');

    return {
      width: bounds.width,
      editor: editor.width,
      start: rtl ? bounds.right - editor.right : editor.left - bounds.left,
      gap: rtl ? label.left - bounds.left : bounds.right - label.right,
      stepper: stepper.width,
      clipped: [input, ...affixes].some(node => {
        const box = node.getBoundingClientRect();
        return box.left < bounds.left || box.right > bounds.right
          || node.scrollWidth > node.clientWidth;
      })
    };
  });
}

for (const direction of ['ltr', 'rtl']) {
  test(`InputNumber moves only the suffix when the stepper appears in ${direction}`, async ({
    page
  }) => {
    await page.goto('/?fixture=clear-controls');
    await page.getByLabel('Right to left').setChecked(direction === 'rtl');
    await page.mouse.move(0, 0);

    for (const sample of [
      { name: 'Amount in rubles', width: 90, stepper: 22 },
      { name: 'Price per kilo', width: 90, stepper: 22 },
      { name: 'Unit price', gap: 5, stepper: 22 },
      { name: 'Compact price', width: 120, stepper: 22 },
      { name: 'Wide price', width: 300, gap: 12, stepper: 22 },
      { name: 'Unpadded price', gap: 1, stepper: 22 },
      { name: 'Themed price', width: 130, gap: 12, stepper: 26 },
      { name: 'Visible stepper', stepper: 22, visible: true }
    ]) {
      await test.step(sample.name, async () => {
        const editor = page.getByRole('spinbutton', { name: sample.name });
        const idle = await geometry(editor);
        if (sample.width !== undefined) {
          expect(idle.width).toBe(sample.width);
        }
        else if (sample.name === 'Unit price') {
          expect(idle.width).toBeGreaterThan(90);
        }
        expect(idle.editor).toBeGreaterThanOrEqual(24);
        expect(idle.clipped).toBe(false);
        expect(idle.stepper).toBe(sample.visible ? sample.stepper : 0);
        if (sample.gap !== undefined) {
          expect(idle.gap).toBe(sample.gap);
        }

        const active = {
          ...idle,
          gap: idle.gap + sample.stepper - idle.stepper,
          stepper: sample.stepper
        };
        await editor.focus();
        expect(await geometry(editor)).toEqual(active);

        await editor.blur();
        expect(await geometry(editor)).toEqual(idle);

        await editor.hover();
        expect(await geometry(editor)).toEqual(active);
        await page.mouse.move(0, 0);
      });
    }
  });
}

test.describe('Touch input', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('InputNumber makes room for the stepper on tap', async ({ page }) => {
    await page.goto('/?fixture=clear-controls');
    const price = page.getByRole('spinbutton', { name: 'Price per kilo' });
    const idle = await geometry(price);
    expect(idle.width).toBe(90);
    expect(idle.editor).toBeGreaterThanOrEqual(24);
    expect(idle.clipped).toBe(false);

    await price.tap();

    await expect(price).toBeFocused();
    expect(await geometry(price)).toEqual({ ...idle, gap: idle.gap + 22, stepper: 22 });
  });
});
