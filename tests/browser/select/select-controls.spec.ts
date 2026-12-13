// These provider combinations and virtual rows were measured in Ant Design React 6.7.3.
import { test, expect } from '../test';

test('Select controls inherit clear options by field and respect the local override', async ({
  page
}) => {
  await page.goto('/select-controls.html');

  const controls = [
    ['select', 'Select clear', 'Reset select', '-1'],
    ['editor', 'Editor clear', 'Reset editor', '2'],
    ['tree', 'Tree clear', 'Local tree', '1'],
    ['path', 'Path clear', 'Reset path', '-1']
  ];
  for (const [id, text, name, tabIndex] of controls) {
    const root = page.locator('#' + id);
    const clear = root.getByRole('button', { name, exact: true });
    await expect(clear).toHaveText(text);
    await expect(clear).toHaveAttribute('tabindex', tabIndex);
  }
  await expect(page.locator('#disabled button')).toHaveCount(0);
  await expect(page.locator('#disabled input')).toBeEnabled();
  await expect(page.locator('#select .ant-select-suffix')).toHaveText('Select suffix');
  const pathSuffix = page.locator('#path .ant-select-suffix');
  await expect(pathSuffix).toHaveText('Path suffix');
  await expect(pathSuffix).not.toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('#editor .ant-select-suffix')).toHaveCount(0);

  const select = page.locator('#select input');
  await select.focus();
  await expect(page.locator('#select button')).toHaveCSS('opacity', '1');
  await expect(page.locator('#select .ant-select-suffix')).toHaveCSS('opacity', '0');
  await select.press('Tab');
  await expect(page.locator('#disabled input')).toBeFocused();

  await page.locator('#editor button').press('Enter');
  await expect(page.locator('#editor input')).toHaveValue('');
  await expect(page.locator('#editor button')).toHaveCount(0);
});

test('Select and AutoComplete resolve the native autocomplete token', async ({ page }) => {
  await page.goto('/select-controls.html');

  await expect(page.locator('#select input')).toHaveAttribute('autocomplete', 'email');
  await expect(page.locator('#editor input')).toHaveAttribute('autocomplete', 'email');
  await expect(page.locator('#local input')).toHaveAttribute('autocomplete', 'name');
  await expect(page.locator('#native input')).toHaveAttribute('autocomplete', 'username');
  await expect(page.locator('#empty input')).toHaveAttribute('autocomplete', 'new-password');
});

test('virtual groups announce numeric labels and positions without counting headings', async ({
  page
}) => {
  await page.goto('/select-controls.html');
  const editor = page.locator('#zero').getByRole('combobox');
  await editor.click();

  await expect(page.locator('#zero .ant-select-prefix')).toHaveText('0');
  const list = page.getByRole('listbox');
  const group = list.getByRole('group', { name: 'Name' });
  const zero = group.getByRole('option', { name: '0' });
  const one = group.getByRole('option', { name: '1' });
  await expect(zero).toHaveAttribute('aria-selected', 'true');
  await expect(zero).toHaveAttribute('aria-posinset', '1');
  await expect(one).toHaveAttribute('aria-posinset', '2');
  await expect(one).toHaveAttribute('aria-setsize', '3');
  await expect(page.locator('.ant-select-item-option-state')).toHaveText(['0']);

  await editor.press('ArrowDown');
  await expect(editor).toHaveAttribute('aria-activedescendant', await one.getAttribute('id') ?? '');
  const last = list.getByRole('option', { name: 'Last' });
  await expect(last).toHaveAttribute('aria-posinset', '3');
  await expect(last).toHaveAttribute('aria-setsize', '3');
  await expect(group.getByRole('option', { name: 'Last' })).toHaveCount(0);
});

test('AutoComplete renders numeric zero in an empty popup', async ({ page }) => {
  await page.goto('/select-controls.html');
  const editor = page.locator('#empty input');
  await editor.fill('nothing');

  await expect(editor).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('listbox')).toHaveText('0');
});

test('Select accepts new rows after refocus cancels a delayed blur dismissal', async ({ page }) => {
  await page.goto('/select-controls.html');
  await page.locator('#manage-list').click();
  const editor = page.locator('#blur').getByRole('combobox');
  await editor.fill('a');

  await editor.evaluate(async (input: HTMLInputElement) => {
    input.blur();
    input.focus();
    await new Promise(resolve => setTimeout(resolve, 30));
  });

  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue('');
  await expect(editor).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#blur output')).toHaveText('0');

  await page.locator('#update-list').dispatchEvent('click');
  await expect(page.locator('.ant-select-item-option-content')).toHaveText(['Beta']);
});
