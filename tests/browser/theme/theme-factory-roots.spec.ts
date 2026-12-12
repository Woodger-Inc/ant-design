import { rootColors } from '../fixtures/theme-factory-colors';
import { expect, test } from '../test';

// React 6.6.8 registers all 67 overrides. Its Masonry root omits the variable class.
// Keep that override effective here as in the dedicated Masonry theme comparison.
test('Component colors reach themed roots and detached surfaces across a reset', async ({ page }) => {
  await page.goto('/?fixture=theme-factory-roots');
  const toggle = page.getByText('Switch factory tokens', { exact: true });
  const names = Object.keys(rootColors).sort();
  expect(names).toHaveLength(67);

  /** Require both the public namespace and the canonical CSS used by the extracted rules. */
  const applied = () => page.evaluate(colors => {
    const roots = document.querySelectorAll<HTMLElement>('.factory-test[style]');
    const active = new Set<string>();
    for (const root of roots) {
      const custom = root.style.getPropertyValue('--audit-color-primary').trim();
      const hashed = [...root.classList].some(name => /^css-(dev-only-do-not-override-)?\w+$/.test(name));
      if (!custom || !hashed) {
        continue;
      }

      const style = getComputedStyle(root);
      if (style.getPropertyValue('--audit-color-primary').trim() === custom
        && style.getPropertyValue('--ant-color-primary').trim() === custom) {
        active.add(custom);
      }
    }
    return Object.keys(colors).filter(name => active.has(colors[name])).sort();
  }, rootColors);

  await expect.poll(applied).toEqual(names);
  await toggle.dispatchEvent('click');

  await expect(page.locator('.factory-test[style*="--audit-color-primary"]')).toHaveCount(0);
  await expect(page.locator('.factory-test[class*="css-dev-only-do-not-override-"]')).toHaveCount(0);
  await toggle.dispatchEvent('click');

  await expect.poll(applied).toEqual(names);
});
