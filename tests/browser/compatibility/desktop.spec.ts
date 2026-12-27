// Check native dialog focus and sticky table cells without relying on engine-specific snapshots.
import { expect, test } from '../test';

for (const component of ['drawer', 'modal']) {
  test(`The ${component} blocks background focus and returns it on Escape`, async ({ page }) => {
    await page.goto('/accessibility/?group=feedback');
    const opener = page.getByRole('button', { name: 'Open ' + component });
    const dialog = page.getByRole('dialog');

    await opener.press('Enter');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName(component === 'modal' ? 'Settings' : 'Details');
    expect(await dialog.evaluate(node => node.matches(':modal'))).toBe(true);

    // A script in the background must not be able to take focus out of a modal.
    await page.locator('[data-example="message"] button').evaluate(button => button.focus());
    await expect.poll(() => dialog.evaluate(node => node.contains(document.activeElement))).toBe(true);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });
}

for (const direction of ['ltr', 'rtl']) {
  test(`The Table selection column stays pinned and usable in ${direction}`, async ({ page }) => {
    const profile = direction === 'rtl' ? 'grouped-rtl' : 'implicit-pin';
    await page.goto('/?fixture=table-service-columns&profile=' + profile);
    const body = page.locator('[data-ant-table-part="content"]');
    const row = body.locator('tr[data-row-key="0"]');
    const cell = row.locator('[data-choice]');
    const checkbox = cell.getByRole('checkbox');
    await expect(checkbox).toBeVisible();
    const left = await cell.evaluate(node => node.getBoundingClientRect().left);

    await body.evaluate((node, rtl) => {
      node.scrollLeft = rtl ? -60 : 60;
    }, direction === 'rtl');

    expect(await body.evaluate(node => Math.abs(node.scrollLeft))).toBeGreaterThan(0);
    expect(await cell.evaluate(node => node.getBoundingClientRect().left)).toBeCloseTo(left, 0);
    await checkbox.check();
    await expect(checkbox).toBeChecked();
    await expect(row).toHaveClass(/ant-table-row-selected/);
  });
}
