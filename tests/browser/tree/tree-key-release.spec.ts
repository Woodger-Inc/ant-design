import reference from '../../reference/ant-design-tree-key-release-6.7.3.json' with { type: 'json' };
import { expect, test } from '../test';
import {
  observeTreeKeyRelease,
  observeTreeLoadedKeyRelease,
  observeTreeSelectKeyRelease,
  treeKeyReleaseCases,
  treeSelectKeyReleaseCases
} from './tree-key-release-driver';

const { viewport, locale, timeZone: timezoneId } = reference.reference;
test.use({ viewport, locale, timezoneId });

for (const scenario of treeKeyReleaseCases) {
  test(`Tree matches the source when releasing ${scenario} keys`, async ({ page }) => {
    const sample = reference.samples.find(entry => entry.scenario === scenario);
    if (!sample) {
      throw new Error('Missing the upstream Tree key release trace');
    }
    await page.goto(`/tree-key-release.html?scenario=${scenario}`);

    const steps = scenario === 'loading'
      ? await observeTreeLoadedKeyRelease(page)
      : await observeTreeKeyRelease(page);

    expect(steps).toEqual(sample.steps);
    await expect(page.locator('[role="treeitem"][aria-busy="true"]')).toHaveCount(0);
  });
}

for (const sample of treeSelectKeyReleaseCases) {
  test(`TreeSelect matches the source for ${sample.id}`, async ({ page }) => {
    const recorded = reference.samples.find(entry => entry.scenario === sample.id);
    if (!recorded) {
      throw new Error('Missing the upstream TreeSelect key release trace');
    }
    await page.goto(`/tree-key-release.html?scenario=${sample.id}`);
    const input = page.getByRole('combobox');
    const initialInput = await input.elementHandle();

    const steps = sample.loading
      ? await observeTreeLoadedKeyRelease(page, 'tree-select')
      : await observeTreeSelectKeyRelease(page, sample);

    expect(steps).toEqual(recorded.steps);
    expect(await input.evaluate((element, initial) => element === initial, initialInput)).toBe(true);
    await expect(page.locator('[role="treeitem"][aria-busy="true"]')).toHaveCount(0);
    if (!sample.loading) {
      await expect(input).toBeFocused();
    }
  });
}

test('Tree separates child control focus from active key ownership', async ({ page }) => {
  await page.goto('/tree-key-release.html?scenario=ownership');
  const tree = page.getByRole('tree');
  const child = page.getByRole('treeitem', { name: 'Child', exact: true });
  const parent = page.locator('.ant-tree-treenode-unselectable');
  const wrapper = parent.locator('.ant-tree-node-content-wrapper');

  await expect(child).toHaveAttribute('aria-selected', 'true');
  await expect(wrapper).toHaveCSS('cursor', 'not-allowed');
  await wrapper.getByRole('button').focus();
  await expect(tree).not.toHaveAttribute('aria-activedescendant');

  await tree.focus();
  await expect(child).toHaveClass(/treenode-active/);
  await page.locator('#control-active').evaluate((button: HTMLButtonElement) => button.click());
  const source = page.getByRole('treeitem', { name: 'Source', exact: true });
  await expect(source).toHaveClass(/treenode-active/);

  await page.locator('#release-active').evaluate((button: HTMLButtonElement) => button.click());
  await expect(tree).not.toHaveAttribute('aria-activedescendant');
  await page.locator('#enable-check').click();
  await expect(parent).toHaveCount(0);
});

test('Tree preserves the drag payload written by its owner', async ({ page }) => {
  await page.goto('/tree-key-release.html?scenario=ownership');
  const source = page.getByRole('treeitem', { name: 'Source', exact: true });

  const text = await source.evaluate(row => {
    const dataTransfer = new DataTransfer();
    const start = new DragEvent('dragstart', { dataTransfer, bubbles: true });
    row.dispatchEvent(start);
    const end = new DragEvent('dragend', { dataTransfer, bubbles: true });
    row.dispatchEvent(end);
    return dataTransfer.getData('text/plain');
  });

  expect(text).toBe('2');
});
