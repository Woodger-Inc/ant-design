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
      const content = picker.locator('.ant-picker-suffix');
      await expect(content).toHaveText(suffix);
      await expect(content).not.toHaveAttribute('aria-hidden', 'true');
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

for (const id of ['date', 'range', 'time', 'time-range']) {
  test(id + ' separates time-column navigation from choosing a value', async ({ page }) => {
    await page.locator('#' + id + ' input').first().click();
    const column = page.getByRole('list', { name: 'Choose hour' });
    const ten = column.getByRole('button', { name: '10 hours', exact: true });
    const twelve = column.getByRole('button', { name: '12 hours', exact: true });

    await expect(column.getByRole('button', { name: '11 hours' })).toBeDisabled();
    await ten.press('ArrowDown');
    await expect(twelve).toBeFocused();
    await expect(twelve).toHaveAttribute('tabindex', '0');
    await expect(ten).toHaveAttribute('tabindex', '-1');
    await expect(ten).toHaveAttribute('aria-pressed', 'true');
    await expect(twelve).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#changes')).toHaveText('0');

    await twelve.press('Space');
    await expect(twelve).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#changes')).toHaveText('1');

    await twelve.press('ArrowUp');
    await expect(ten).toBeFocused();
    await expect(page.locator('#changes')).toHaveText('1');
    await ten.press('Enter');

    await expect(page.locator('#changes')).toHaveText('2');
    await expect(ten).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#submits')).toHaveText('0');
  });
}

test('the time label stays centered in the space left by the scrollbar', async ({ page }) => {
  await page.locator('#time input').click();
  const button = page.getByRole('button', { name: '10 hours', exact: true });

  const metrics = await button.evaluate(node => {
    const cell = node.closest('li');
    if (!cell) throw new Error('Missing time cell');
    return {
      width: node.clientWidth,
      cellWidth: cell.clientWidth,
      align: getComputedStyle(node).textAlign
    };
  });

  expect(metrics.width).toBeGreaterThan(0);
  expect(metrics.width).toBe(metrics.cellWidth);
  expect(metrics.align).toBe('center');
});

for (const id of ['time', 'date']) {
  test(id + ' arrow wrapping leaves changeOnScroll idle and restores the tab stop', async ({ page }) => {
    await page.locator('#' + id + ' input').first().click();
    const column = page.getByRole('list', { name: 'Choose hour' });
    const selected = column.getByRole('button', { name: '10 hours', exact: true });

    await selected.press('End');
    await expect(column.getByRole('button', { name: '23 hours' })).toBeFocused();
    await page.keyboard.press('ArrowDown');

    await expect(column.getByRole('button', { name: '00 hours', exact: true })).toBeFocused();
    // A manual scroll selects after 300 ms. Scrolling to reveal focus must not select.
    await page.waitForTimeout(400);
    await expect(page.locator('#changes')).toHaveText('0');

    await page.keyboard.press('Tab');
    await expect(selected).toHaveAttribute('tabindex', '0');
    await expect(selected).toHaveAttribute('aria-pressed', 'true');
  });
}

test('item styles override centered alignment on time ranges', async ({ page }) => {
  await page.locator('#time-range input').first().click();

  await expect(page.getByRole('button', { name: '10 hours', exact: true }))
    .toHaveCSS('text-align', 'end');
});

test('a custom Now action uses the same clock and confirmation as the default', async ({ page }) => {
  const now = new Date('2024-09-16T15:45:00Z');
  await page.clock.setFixedTime(now);
  const field = page.locator('#time input');
  await field.click();
  await page.locator('[data-current]').press('Enter');

  await expect(field).toHaveValue('15:45:00');
  await expect(page.locator('#changes')).toHaveText('1');
  await expect(page.locator('#submits')).toHaveText('0');
});
