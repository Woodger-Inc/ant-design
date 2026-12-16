import { expect, test } from '../test';

for (const sample of ['control-small', 'default', 'control-large', 'rtl-small', 'rtl-large']) {
  test(`DatePicker aligns Clear with the calendar icon (${sample})`, async ({ page }) => {
    await page.goto('/?fixture=form-size');
    await page.getByRole('combobox', { name: 'Form size sample' }).selectOption(sample);

    const picker = page.locator('[data-size-control="picker"]');
    const input = picker.getByRole('combobox');
    const clear = picker.locator('.ant-picker-clear');
    const calendar = picker.locator('.ant-picker-suffix');

    await input.click();
    await page.getByRole('dialog').getByRole('button', { name: '5 марта 2025', exact: true }).click();
    await expect(input).toHaveValue('2025-03-05');

    await input.hover();
    await expect(clear).toHaveCSS('opacity', '1');
    const icon = await calendar.boundingBox();
    const button = await clear.boundingBox();
    if (!icon || !button) {
      throw new Error('Missing DatePicker calendar icon or clear button');
    }

    expect(button.x + button.width / 2).toBe(icon.x + icon.width / 2);
    expect(button.y + button.height / 2).toBe(icon.y + icon.height / 2);
    await expect(calendar).toHaveCSS('opacity', '0');

    await clear.click();
    await expect(input).toHaveValue('');
    await expect(clear).toHaveCount(0);
    await expect(calendar).toHaveCSS('opacity', '1');
  });
}
