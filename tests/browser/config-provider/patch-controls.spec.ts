import { expect, test } from '../test';

test.beforeEach(async ({ page }) => {
  await page.goto('/select-components-hydration.html');
  await page.addScriptTag({ type: 'module', url: '/patch-controls.client.ts' });
});

test('RadioGroup and CheckableTagGroup keep numeric and string values distinct', async ({ page }) => {
  const radios = page.getByRole('radiogroup', { name: 'Radios' });
  const tags = page.getByRole('group', { name: 'Tags' }).getByRole('button');
  await expect(radios.getByRole('radio')).toHaveCount(2);
  await expect(tags).toHaveText(['Zero', 'Number one', 'Text one', 'Two']);

  await page.getByRole('button', { name: 'Replace options' }).click();

  await expect(radios.getByRole('radio')).toHaveCount(1);
  await expect(tags).toHaveText(['Two', 'Text one']);
  await radios.getByRole('radio', { name: 'Two' }).check();
  await tags.last().click();
  await expect(page.locator('output')).toHaveText('[2,"1"]');
});

test('TreeSelect keeps dark scrollbar styling with a local prefix', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Choices' }).click();

  const popup = page.locator('.demo-select-dropdown');
  await expect(popup).toHaveCSS('width', '320px');
  await popup.hover();
  await expect(popup.locator('.ant-tree-list-scrollbar-thumb'))
    .toHaveCSS('background-color', 'rgba(253, 253, 253, 0.12)');
});
