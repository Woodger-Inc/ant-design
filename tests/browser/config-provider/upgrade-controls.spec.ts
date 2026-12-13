import reference from '../../reference/ant-design-upgrade-controls-6.7.3.json' with { type: 'json' };
import { current } from '../../porting-registry';
import { expect, test } from '../test';
import { readUpgradeControls } from './upgrade-controls-metrics';

test.beforeEach(async ({ page }) => {
  await page.goto('/select-components-hydration.html');
  await page.addScriptTag({ type: 'module', url: '/upgrade-controls.client.ts' });
  await expect(page.locator('#upgrade-controls')).toBeVisible();
});

test('provider variants, affixes, semantic slots and accessible names match React', async ({ page }) => {
  expect(reference.reference.version).toBe(current.upstream.version);
  expect(reference.reference.revision).toBe(current.upstream.revision);
  expect(reference.reference.archives[2].sha256).toBe(current.upstream.archiveSha256);

  expect(await page.evaluate(readUpgradeControls)).toEqual(reference.metrics);
  await expect(page.locator('.choices-label')).toHaveCSS('color', 'rgb(0, 0, 255)');
  await expect(page.locator('.modes-item')).toHaveCSS('color', 'rgb(255, 0, 0)');
  await expect(page.getByRole('slider').first()).toHaveAccessibleDescription('Lower limit');
});

test('clearing zero publishes null first and preserves ownership and focus', async ({ page }) => {
  const clear = page.getByRole('button', { name: 'Clear amount' });
  await expect(clear).toHaveAttribute('tabindex', '0');
  await clear.press('Enter');

  await expect(page.locator('#amount')).toBeFocused();
  await expect(page.locator('#amount')).toHaveValue('');
  await expect(page.locator('#log')).toHaveText('{"count":null,"log":["null","clear"]}');

  await page.getByRole('button', { name: 'Clear owned' }).click();
  await expect(page.locator('#owned')).toHaveValue('9');
  await expect(page.locator('#locked').locator('..').locator('.ant-input-number-clear-icon'))
    .toHaveCount(0);
});

test('labels follow explicit ids and one-way indeterminate survives activation', async ({ page }) => {
  const label = page.locator('.ant-form-item-label-start label');
  await expect(label).toHaveAttribute('for', 'custom-id');
  await page.getByText('Rename control').click();
  await label.click();
  await expect(page.locator('#new-id')).toBeFocused();

  const checkbox = page.getByRole('checkbox', { name: 'Mixed' });
  await checkbox.click();
  await expect(checkbox).toHaveJSProperty('indeterminate', true);
  await checkbox.press('Space');
  await expect(checkbox).toHaveJSProperty('indeterminate', true);
  await expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
});

test('per-beam sizing, edit triggers and malformed link metadata stay independent', async ({ page }) => {
  const layers = page.locator('#beams .ant-border-beam');
  await expect(layers).toHaveCount(2);
  await expect(layers.first()).toHaveCSS('--ant-border-beam-size', '22px');
  await expect(layers.last()).toHaveCSS('--ant-border-beam-size', '0px');
  await page.getByText('Remove beams').click();
  await expect(layers).toHaveCount(0);

  await page.locator('.ant-typography-edit').click();
  await expect(page.locator('#edits')).toHaveText('1');
  await page.getByRole('button', { name: 'Select file', exact: true }).focus();
  await expect(page.locator('#upload-focus')).toHaveText('SPAN');
  await expect(page.getByRole('link', { name: 'doc.txt' })).toBeVisible();
});

test('current Tabs overflow props take precedence and the owner decides visibility', async ({ page }) => {
  const more = page.locator('.ant-tabs-nav-more');
  const popup = page.getByRole('listbox');
  await expect(more).toBeVisible();
  await expect(popup).toBeHidden();

  await more.click();

  await expect(page.locator('#requests')).toHaveText('true');
  await expect(popup).toBeHidden();

  await page.getByRole('button', { name: 'Toggle overflow' }).click();
  await expect(popup).toBeVisible();
  await more.click();

  await expect(page.locator('#requests')).toHaveText('true,false');
  await expect(popup).toBeVisible();
});

test('nested menu and palette styles reach the intended popup elements', async ({ page }) => {
  await page.getByRole('button', { name: 'Show commands' }).click();

  const menu = page.locator('#wrapper .wrapped-menu');
  await expect(menu).toHaveRole('menu');
  await expect(menu).toHaveCSS('padding-top', '13px');
  await expect(menu.getByRole('menuitem', { name: 'Save' })).toBeFocused();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Pick accent' }).click();

  await expect(page.locator('.ant-popover-container.palette-body')).toHaveCSS('padding-top', '17px');
});

test('an explicit group id takes priority over ids of individual radios', async ({ page }) => {
  const label = page.getByText('Default team', { exact: true });
  const selected = page.getByRole('radio', { name: 'South' });

  await expect(label).toHaveAttribute('for', 'team-choice');
  await label.click();

  await expect(selected).toBeFocused();
  await expect(selected).toBeChecked();
  await expect(page.getByRole('radio', { name: 'North' })).not.toBeChecked();
});
