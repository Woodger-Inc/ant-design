import { expect, test } from '../test';

for (const direction of ['ltr', 'rtl']) {
  test(`aligns wide virtual rows and sticky groups in ${direction}`, async ({ page }) => {
    await page.goto('/select-components-hydration.html?' + direction);
    await page.addScriptTag({ type: 'module', url: '/listy-horizontal.client.ts' });
    const list = page.getByLabel('Wide');
    const row = list.locator('.ant-listy-item').first();
    const header = list.locator('.ant-listy-group-header-fixed');
    const bar = list.locator('.ant-listy-scrollbar-horizontal');
    const rtl = direction === 'rtl';

    await expect(list).toHaveAttribute('title', 'Tip');
    await expect(list).toHaveAttribute('data-value', 'test');
    await expect(list.locator('.ant-listy-item')).toHaveText(['A0', 'A2', 'B1']);
    await expect(row).toHaveCSS('width', '700px');
    await expect(header).toHaveCSS('width', '700px');
    await expect(bar).toBeAttached();
    await expect(list.locator('.ant-listy-scrollbar-vertical')).toHaveCount(0);

    // The fixed header sits outside the holder, so compare both painted positions.
    function offset() {
      return list.evaluate((element, rtl) => {
        const viewport = element.getBoundingClientRect();
        return ['.ant-listy-item', '.ant-listy-group-header-fixed'].map(selector => {
          const target = element.querySelector(selector);
          if (!target) return null;
          const bounds = target.getBoundingClientRect();
          return rtl ? bounds.right - viewport.right : viewport.left - bounds.left;
        });
      }, rtl);
    }

    await page.getByText('Scroll', { exact: true }).click();
    await expect.poll(offset).toEqual([110, 110]);
    await row.dispatchEvent('wheel', { deltaX: rtl ? -35 : 35 });
    await expect.poll(offset).toEqual([145, 145]);

    await page.getByText('Shrink').click();
    await expect.poll(offset).toEqual([40, 40]);
    await page.getByText('Fit').click();
    await expect.poll(offset).toEqual([0, 0]);
    await expect(bar).toHaveCount(0);

    await row.hover();
    await expect(row).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await page.getByText('Disable hover').click();
    await row.hover();
    await expect(row).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  });
}
