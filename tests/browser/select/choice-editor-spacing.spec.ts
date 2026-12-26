import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../test';

const multiple = ['multiple', 'tags', 'tree', 'checked', 'path'];
const single = ['single', 'single-tree', 'single-path', 'complete'];

/** Mount only the package and the chosen style profile, without the gallery's CSS. */
async function render(page: Page, profile: string) {
  await page.goto('/select-components-hydration.html?profile=' + profile);
  await page.addScriptTag({ type: 'module', url: '/choice-editor-spacing.client.ts' });
}

/** Measure the text origin from the field border, or from the end of an optional prefix. */
function spacing(editor: Locator) {
  return editor.evaluate(input => {
    const field = input.closest('.ant-select, .demo-select');
    if (!field) {
      throw new Error('Missing choice control');
    }

    const rtl = getComputedStyle(field).direction === 'rtl';
    const prefix = field.querySelector('.ant-select-prefix, .demo-select-prefix');
    const box = field.getBoundingClientRect();
    const affix = prefix?.getBoundingClientRect();
    const start = rtl ? affix?.left ?? box.right : affix?.right ?? box.left;
    const offset = (rect: DOMRect) => rtl ? start - rect.right : rect.left - start;

    // A placeholder can fill the content box even when its text is inset.
    const hint = field.querySelector('.ant-select-placeholder, .demo-select-placeholder');
    const text = document.createRange();
    if (hint) {
      text.selectNodeContents(hint);
    }

    const css = getComputedStyle(input);
    const padding = parseFloat(css.paddingInlineStart) + parseFloat(css.borderInlineStartWidth);
    const scroll = rtl ? -input.scrollLeft : input.scrollLeft;

    return {
      placeholder: hint && offset(text.getBoundingClientRect()),
      input: offset(input.getBoundingClientRect()) + padding + parseFloat(css.textIndent) - scroll
    };
  });
}

// Measured with Ant Design 6.7.4. The prefix uses selectAffixPadding instead of paddingSM.
for (const [profile, width, expected] of [
  ['default', 390, 12],
  ['default', 1440, 12],
  ['stylesheet', 390, 12],
  ['object', 390, 12],
  ['narrow', 390, 12],
  ['prefix', 390, 4],
  ['rtl', 390, 17]
] as const) {
  test(`choice editors align with the hint at ${width}px (${profile})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await render(page, profile);

    const origin = { placeholder: expected, input: expected };
    for (const id of [...multiple, ...single]) {
      await test.step(id, async () => {
        const editor = page.locator('#' + id);
        await expect.poll(() => spacing(editor)).toEqual(origin);

        await editor.fill('Al');
        await expect(editor).toHaveValue('Al');
        await expect.poll(async () => (await spacing(editor)).input).toBe(expected);

        await editor.fill('');
        await editor.press('Escape');
        await editor.blur();
        await expect.poll(() => spacing(editor)).toEqual(origin);
      });
    }
  });
}

test('removing the last tag restores the empty editor inset', async ({ page }) => {
  await render(page, 'selected');

  for (const id of multiple) {
    await test.step(id, async () => {
      const editor = page.locator('#' + id);
      const field = page.locator('.ant-select').filter({ has: editor });
      const tag = field.locator('.ant-select-selection-item');
      await expect(tag).toHaveText('Alpha');
      const gap = await tag.evaluate(item => {
        const root = item.closest('.ant-select');
        const input = root?.querySelector('input:not([type="hidden"])');
        if (!root || !input) {
          throw new Error('Missing tagged editor');
        }

        const box = item.getBoundingClientRect();
        return {
          before: box.left - root.getBoundingClientRect().left,
          after: input.getBoundingClientRect().left - box.right
        };
      });
      expect(gap).toEqual({ before: 4, after: 4 });

      await tag.locator('.ant-select-selection-item-remove').click();
      await expect.poll(() => spacing(editor)).toEqual({ placeholder: 12, input: 12 });
    });
  }
});
