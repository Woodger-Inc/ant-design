import current from '../../reference/ant-design-browser-6.7.4.json' with { type: 'json' };
import reference from '../../reference/ant-design-option-content-search.json' with { type: 'json' };
import { readOptionSearchRows } from '../option-content-search-metrics';
import { expect, test } from '../test';

for (const { profile, observations } of reference.cases) {
  test(`${profile} searches rich labels and keeps the editor`, async ({ page }) => {
    await page.goto(`/select-components-hydration.html?profile=${profile}`);
    await page.addScriptTag({ type: 'module', url: '/option-content-search.client.ts' });
    const editor = page.getByRole('combobox', { name: 'Option search', exact: true });
    await expect(editor).toHaveAttribute('aria-expanded', 'true');
    const element = await editor.elementHandle();

    for (const [index, { query, rows }] of observations.entries()) {
      await editor.fill(query);

      let expected = rows;
      if (profile === 'auto-complete' && query === '[object Object]') {
        // The AutoComplete adapter keeps snippet labels outside its search text.
        expected = [];
      }
      else if (profile === 'tree-select' && index > 0 && query === '') {
        // Clearing a search collapses the branches expanded for its matches.
        expected = current.treeSelect.afterSearch;
      }
      await expect.poll(() => page.evaluate(readOptionSearchRows, profile), { message: query })
        .toEqual(expected);
      await expect(editor).toHaveValue(query);
      await expect(editor).toBeFocused();
      expect(await editor.evaluate((node, previous) => node === previous, element)).toBe(true);
    }

    const popup = page.locator('.ant-select-dropdown:visible');
    await expect(popup.locator('[data-option-search-fragment]')).toHaveCount(3);
  });
}

test('TreeSelect highlights and selects a rich title from an authored editor', async ({ page }) => {
  await page.goto('/select-components-hydration.html?profile=tree-select&authored');
  await page.addScriptTag({ type: 'module', url: '/option-content-search.client.ts' });
  const editor = page.getByRole('combobox', { name: 'Option search', exact: true });
  const content = page.locator('[data-ant-tree-choice-content]');
  await editor.fill('0,Desk');

  const match = page.getByRole('treeitem', { name: 'Café 0DeskDecorated!', exact: true });
  await expect(match).toHaveClass(/\bfilter-node\b/);
  await editor.press('Enter');

  await expect(content).toHaveClass(/\bant-select-content-has-value\b/);
  await expect(content.locator('[data-option-search-fragment]')).toHaveText('Decorated');
  await expect(editor).toHaveValue('');
  await expect(editor).toBeFocused();
});
