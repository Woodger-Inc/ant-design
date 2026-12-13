import { expect, test } from '../test';

test.beforeEach(async ({ page }) => {
  await page.goto('/picker-controls.html');
});

test('each picker merges clear fields independently and prefers the local suffix', async ({ page }) => {
  for (const [id, label, tabIndex, icon, suffix] of [
    ['date', 'Reset', '-1', 'D', 'Date'],
    ['range', 'Clear date', '0', 'D', '0'],
    ['time', 'Clear time', '2', 'X', 'Clock'],
    ['time-range', 'Clear time', '2', 'T', null]
  ] as const) {
    const picker = page.locator('#' + id);
    const button = picker.getByRole('button', { name: label });
    await expect(button).toHaveText(icon);
    await expect(button).toHaveAttribute('tabindex', tabIndex);
    if (suffix === null) {
      await expect(picker.locator('.ant-picker-suffix')).toHaveCount(0);
    }
    else {
      await expect(picker.locator('.ant-picker-suffix')).toHaveText(suffix);
    }
    await expect(picker.locator('input[suffix], input[suffixIcon]')).toHaveCount(0);
  }

  await page.getByLabel('Disable clearing').check();
  await expect(page.locator('#date .ant-picker-clear, #range .ant-picker-clear, #time .ant-picker-clear'))
    .toHaveCount(0);
  await page.locator('#time-range .ant-picker-clear').press('Enter');

  await expect(page.locator('#time-range input').first()).toHaveValue('');
  await expect(page.locator('#time-range input').last()).toHaveValue('');
  await expect(page.locator('#submits')).toHaveText('0');
});

for (const id of ['date', 'range', 'time', 'time-range']) {
  test(id + ' renders independent actions without submitting the form', async ({ page }) => {
    await page.locator('#' + id + ' input').first().click();

    const popup = page.getByRole('dialog');
    const now = popup.locator('[data-current]');
    const confirm = popup.locator('[data-confirm]');
    await expect(now).toHaveAccessibleName('Now');
    await expect(now).toHaveAttribute('type', 'button');
    await expect(confirm).toHaveAccessibleName('OK');
    await expect(confirm).toHaveAttribute('type', 'button');
    await expect(popup.locator('[data-legacy]')).toHaveCount(0);

    await confirm.press('Enter');
    await expect(page.locator('#confirmations')).toHaveText('1');
    await expect(page.locator('#submits')).toHaveText('0');
  });
}

test('Today can be disabled and the compatibility button only replaces OK', async ({ page }) => {
  await page.locator('#today input').click();
  await expect(page.locator('[data-current]')).toHaveAccessibleName('Today');
  await expect(page.locator('[data-current]')).toBeDisabled();
  await page.keyboard.press('Escape');

  await page.locator('#legacy input').click();
  await expect(page.locator('#legacy .ant-picker-suffix')).toHaveText('Legacy');
  await expect(page.locator('[data-legacy]')).toHaveAccessibleName('OK');
  await expect(page.getByRole('button', { name: 'Now' })).toBeEnabled();
});

test('a French month name parses with the global Day.js language left in English', async ({ page }) => {
  const field = page.locator('#french input');
  await field.fill('29 février 2024');
  await field.press('Enter');

  await expect(field).toHaveValue('29 février 2024');
  await expect(field).not.toHaveAttribute('aria-invalid', 'true');
});
