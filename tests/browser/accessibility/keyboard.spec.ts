import { expect, test } from '../test';

test('Tab leaves an OTP at the first empty cell and Shift+Tab returns there', async ({ page }) => {
  await page.goto('/accessibility/?group=editors');
  const cells = page.getByRole('group', { name: 'One-time code' }).locator('input');
  const amount = page.getByRole('spinbutton', { name: 'Amount' });

  await cells.first().focus();
  await page.keyboard.press('Tab');
  await expect(amount).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(cells.first()).toBeFocused();

  await page.keyboard.type('12');
  await expect(cells.nth(2)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(amount).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(cells.nth(2)).toBeFocused();

  await page.keyboard.type('34');
  await page.keyboard.press('Tab');
  await expect(amount).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(cells.last()).toBeFocused();
});

test('Rate has one Tab stop and reports the committed value during hover', async ({ page }) => {
  await page.goto('/accessibility/?group=choices');
  const group = page.getByRole('radiogroup', { name: 'Rating' });
  const selected = group.getByRole('radio', { checked: true });

  await group.getByRole('radio', { name: '5' }).hover();
  await expect(group.locator('.ant-rate-star-full')).toHaveCount(5);
  await expect(selected).toHaveAccessibleName('3');

  await page.mouse.move(0, 0);
  await group.focus();
  await page.keyboard.press('ArrowRight');
  await expect(selected).toHaveAccessibleName('4');
  await expect(group).toHaveAttribute('aria-activedescendant', await selected.evaluate(el => el.id));
  await page.keyboard.press('Tab');
  await expect(page.getByRole('slider', { name: 'Volume' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(group).toBeFocused();

  for (let value = 4; value > 0; value--) await group.press('ArrowLeft');
  await expect(selected).toHaveCount(0);
  await group.press('Space');
  await expect(selected).toHaveAccessibleName('1');
});

test('A masked Tour names its step, wraps focus and restores the opener', async ({ page }) => {
  await page.goto('/accessibility/?group=feedback');
  const opener = page.getByRole('button', { name: 'Start tour' });
  const step = page.getByRole('dialog', { name: 'Overview' });
  const close = step.getByRole('button', { name: 'Close' });
  const finish = step.getByRole('button', { name: 'Finish' });

  await opener.press('Enter');
  await expect(step).toBeFocused();
  await expect(step).toHaveAccessibleDescription('Start here');
  await expect(step).toHaveAttribute('aria-modal', 'true');

  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(finish).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(step).toBeHidden();
  await expect(opener).toBeFocused();

  await opener.press('Enter');
  await expect(step).toBeFocused();
  await finish.press('Enter');
  await expect(step).toBeHidden();
  await expect(opener).toBeFocused();
});

test('Transfer keeps the lists, titles and actions usable at 320 CSS px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/accessibility/?group=choices');
  const transfer = page.locator('.ant-transfer');
  const source = transfer.locator('.ant-transfer-section').first();
  const destination = transfer.locator('.ant-transfer-section').last();

  await page.addStyleTag({ content: `
    * {
      letter-spacing: 0.12em !important;
      word-spacing: 0.16em !important;
      line-height: 1.5 !important;
    }
  ` });

  await expect(transfer).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  for (const title of await transfer.locator('.ant-transfer-list-header-title').all()) {
    await expect(title).toBeVisible();
    expect(await title.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }

  await source.getByText('Alpha').click();
  await transfer.locator('.ant-transfer-actions button').first().press('Enter');
  await expect(destination.getByText('Alpha')).toBeVisible();
  await expect(source.getByText('Alpha')).toHaveCount(0);
});

test('A masked Tour keeps focus when returning to the step without a Previous button', async ({
  page
}) => {
  await page.goto('/?fixture=tour');
  await page.getByRole('combobox', { name: 'Tour target' }).selectOption('center');
  const opener = page.getByRole('button', { name: 'Open Tour owner' });

  await opener.press('Enter');
  const first = page.getByRole('dialog', { name: 'Tour step 1' });
  await expect(first).toBeFocused();
  await first.getByRole('button', { name: 'Далее' }).press('Enter');
  const second = page.getByRole('dialog', { name: 'Tour step 2' });
  await second.getByRole('button', { name: 'Назад' }).press('Enter');

  await expect(first).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});
