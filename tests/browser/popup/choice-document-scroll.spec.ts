import type { Page } from '@playwright/test';
import { expect, test } from '../test';

test.use({ viewport: { width: 1200, height: 800 } });

/** The overflow fixture has room to scroll both axes without forcing a placement change. */
async function loadChoice(page: Page, sample: string) {
  await page.goto('/?fixture=popup-overflow');
  await page.getByRole('combobox', { name: 'Popup overflow sample' }).selectOption(sample);
  await expect(page.locator('[data-overflow-case]')).toHaveAttribute('data-overflow-bound', 'true');
}

for (const sample of [
  'select-omitted', 'select-global-body', 'select-clip-viewport', 'auto-complete-omitted',
  'cascader-omitted', 'tree-select-omitted', 'tree-select-viewport'
]) {
  test(`${sample} moves with the field in the same document scroll step`, async ({ page }) => {
    await loadChoice(page, sample);
    await page.evaluate(() => window.scrollTo(80, 360));
    const editor = page.locator('#overflow-field');
    const clipped = sample === 'select-clip-viewport';
    const popup = clipped
      ? page.locator('[data-overflow-clip] > .ant-select-dropdown:popover-open')
      : page.locator('.ant-select-dropdown:popover-open');

    await editor.click();
    await expect(popup).toHaveClass(clipped ? /placement-topLeft/ : /placement-bottomLeft/);

    // Waiting for a scroll event or animation frame would hide a panel trailing the field.
    const frames = await popup.evaluate((node, above) => {
      const field = document.querySelector('.ant-select');
      if (!field) throw new Error('Missing choice field');

      return [0, 70, -105, 35].map(delta => {
        window.scrollBy(delta, delta);
        const anchor = field.getBoundingClientRect();
        const panel = node.getBoundingClientRect();
        const gap = above ? anchor.top - panel.bottom : panel.top - anchor.bottom;
        return [scrollX, scrollY, panel.left - anchor.left, gap];
      });
    }, clipped);

    expect(frames).toEqual([
      [80, 360, 0, 4],
      [150, 430, 0, 4],
      [45, 325, 0, 4],
      [80, 360, 0, 4]
    ]);
    await expect(editor).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(popup).toHaveCount(0);
  });
}

for (const position of ['fixed', 'sticky']) {
  test(`Select stays with a ${position} field during document scroll`, async ({ page }) => {
    await loadChoice(page, 'select-omitted');
    await page.locator('[data-overflow-position]').evaluate((node, mode) => {
      node.style.position = mode;
      node.style.top = '240px';
      if (node.parentElement) node.parentElement.style.minHeight = '1800px';
    }, position);
    const popup = page.locator('.ant-select-dropdown:popover-open');

    await page.locator('#overflow-field').click();
    await expect(popup).toHaveClass(/placement-bottomLeft/);
    const movement = await popup.evaluate(node => {
      const field = document.querySelector('.ant-select');
      if (!field) throw new Error('Missing Select field');
      const fieldTop = field.getBoundingClientRect().top;
      const panelTop = node.getBoundingClientRect().top;

      window.scrollBy(0, 100);
      return {
        scrollY,
        field: field.getBoundingClientRect().top - fieldTop,
        panel: node.getBoundingClientRect().top - panelTop
      };
    });

    expect(movement).toEqual({ scrollY: 100, field: 0, panel: 0 });
  });
}

test('Select keeps its document position after realignment under CSS zoom', async ({ page }) => {
  await loadChoice(page, 'select-omitted');
  await page.evaluate(() => {
    document.body.style.zoom = '1.25';
    window.scrollTo(80, 480);
  });
  await page.locator('#overflow-field').click();
  const popup = page.locator('.ant-select-dropdown:popover-open');
  await expect(popup).toHaveClass(/placement-bottomLeft/);

  const frames = await popup.evaluate(async node => {
    const field = document.querySelector('.ant-select');
    if (!field) throw new Error('Missing Select field');

    /** Both the field and the top-layer list inherit zoom from the page. */
    const measure = () => {
      const anchor = field.getBoundingClientRect();
      const panel = node.getBoundingClientRect();
      return [scrollX, scrollY, panel.left - anchor.left, panel.top - anchor.bottom, panel.width];
    };

    const before = measure();
    window.scrollBy(30, 40);
    const immediate = measure();
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    return [before, immediate, measure()];
  });

  expect(frames).toEqual([
    [80, 480, 0, 4, 275],
    [110, 520, 0, 4, 275],
    [110, 520, 0, 4, 275]
  ]);
});

test('Select changes sides after a wheel scroll and keeps keyboard selection', async ({ page }) => {
  await page.goto('/?fixture=select-popup-motion&motion=select-default');
  await page.locator('#select-popup-motion-fixture').evaluate(node => {
    node.style.minHeight = '1800px';
  });
  await page.locator('.motion-anchor').evaluate(node => {
    node.style.top = '740px';
  });
  const editor = page.getByRole('combobox', { name: 'Popup motion query' });
  const popup = page.locator('.motion-audit-popup:popover-open');

  await editor.click();
  await expect(popup).toHaveClass(/placement-topLeft/);
  await expect(popup).not.toHaveClass(/-appear/);
  const original = await popup.elementHandle();

  await page.mouse.move(600, 300);
  await page.mouse.wheel(0, 360);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(360);
  // Both sides still fit here. Ant Design keeps the original side until it runs out of space.
  await expect(popup).toHaveClass(/placement-topLeft/);

  await page.mouse.wheel(0, 340);
  await expect(popup).toHaveClass(/placement-bottomLeft/);
  await expect(popup).toBeInViewport({ ratio: 1 });
  expect(await popup.evaluate((node, before) => node === before, original)).toBe(true);
  await expect(editor).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(page.locator('.motion-anchor .ant-select')).toContainText('Alpha');
  await expect(editor).toHaveAttribute('aria-expanded', 'false');
});
