import { expect, test } from '../test';

const route = '/select-components-hydration.html';
const client = { type: 'module', url: '/table-page-expansion.client.ts' };

test('expands eligible rows on one page and retains other keys in order', async ({ page }) => {
  await page.goto(route);
  await page.addScriptTag(client);
  const header = page.locator('thead .ant-table-row-expand-icon');
  const details = page.locator('tr.ant-table-expanded-row:visible');

  await expect(header).toHaveAccessibleName('Expand current page');
  await expect(header).toHaveAttribute('aria-expanded', 'false');
  await expect(details).toHaveText(['Detail 0']);
  await header.press('Enter');

  await expect(header).toBeFocused();
  await expect(header).toHaveAccessibleName('Collapse current page');
  await expect(header).toHaveAttribute('aria-expanded', 'true');
  await expect(details).toHaveText(['Detail 0', 'Detail 2']);
  await page.getByRole('button', { name: 'Page 2', exact: true }).click();
  await expect(header).toHaveAttribute('aria-expanded', 'false');
  await header.press('Space');
  await expect(details).toHaveText(['Detail 3', 'Detail 4', 'Detail 5']);
  await page.getByRole('button', { name: 'Page 1', exact: true }).click();
  await header.click();
  await expect(details).toHaveCount(0);

  await page.locator('tr[data-row-key="2"] button').click();
  await page.getByRole('button', { name: 'Page 3', exact: true }).click();
  await expect(header).toHaveClass(/-spaced/);
  await expect(page.locator('thead button')).toHaveCount(0);

  // Recorded from the 6.7.3 UMD with the same page sequence and ineligible keys.
  await expect(page.locator('output')).toHaveText(JSON.stringify([
    ['all', true], ['keys', [5, 0, 2]],
    ['all', true], ['keys', [5, 0, 2, 3, 4]],
    ['all', false], ['keys', [5, 3, 4]],
    ['row', true, 2], ['keys', [5, 3, 4, 2]]
  ]));
});

test('keeps a controlled expansion request and custom controls independent', async ({ page }) => {
  await page.goto(route + '?controlled&custom');
  await page.addScriptTag(client);
  const all = page.locator('[data-custom-header] [data-page-control="all"] button');
  const row = page.getByRole('button', { name: 'Toggle Item 2' });
  const details = page.locator('tr.ant-table-expanded-row:visible');

  await expect(page.getByRole('button', { name: 'Toggle Item 1' })).toBeDisabled();
  await expect(page.getByText('Legacy')).toHaveCount(0);
  await all.click();
  await expect(details).toHaveText(['Detail 0']);
  await expect(all).toHaveAttribute('aria-expanded', 'false');

  await page.getByText('Accept').click();
  await all.click();
  await expect(details).toHaveText(['Detail 0', 'Detail 2']);
  await row.click();
  await expect(details).toHaveText(['Detail 0']);
  await page.getByText('Disable').click();
  await expect(all).toBeDisabled();
  await expect(row).toBeDisabled();
  await expect(page.locator('output')).toHaveText(JSON.stringify([
    ['all', true], ['keys', [5, 0, 2]],
    ['all', true], ['keys', [5, 0, 2]],
    ['row', false, 2], ['keys', [5, 0]]
  ]));
});

test('aligns the small and medium header controls with row buttons', async ({ page }) => {
  await page.goto(route);
  await page.addScriptTag(client);
  const controls = page.locator('table .ant-table-row-expand-icon');
  for (const size of ['small', 'medium']) {
    if (size === 'medium') await page.getByText('Resize').click();
    await expect(controls).toHaveCount(3);
    const positions = await controls.evaluateAll(nodes =>
      nodes.map(node => node.getBoundingClientRect().left)
    );
    expect(positions).toEqual([positions[0], positions[0], positions[0]]);
  }
});
