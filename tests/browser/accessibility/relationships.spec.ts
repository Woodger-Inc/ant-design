// A closed field can refer to content that mounts on demand. Check each relationship
// when it becomes usable, including both editors that share a range panel.
import { expect, test } from '../test';

const groups = [
  {
    group: 'editors',
    role: 'dialog',
    names: [
      'Invoice date', 'Start date', 'End date', 'Week', 'Month', 'Year',
      'Delivery time', 'Opening time', 'Start time', 'End time'
    ]
  },
  { group: 'choices', role: 'tree', names: ['Folder'] }
] as const;

for (const theme of ['light', 'dark']) {
  for (const { group, role, names } of groups) {
    test(`${group} controls reference their open panels in ${theme} theme`, async ({ page }) => {
      await page.goto(`/accessibility/?group=${group}&theme=${theme}`);

      for (const name of names) {
        await test.step(name, async () => {
          const field = page.getByRole('combobox', { name, exact: true });

          // Both ends of a range can share a panel retained after the first close.
          const closedId = await field.getAttribute('aria-controls');
          if (closedId) {
            await expect(page.locator(`[id="${closedId}"]`)).toHaveCount(1);
          }

          await field.click();
          await expect(field).toHaveAttribute('aria-expanded', 'true');

          const panelId = await field.getAttribute('aria-controls');
          if (!panelId) {
            throw new Error(`Missing aria-controls on ${name}`);
          }

          const panel = page.locator(`[id="${panelId}"]`);
          await expect(panel).toHaveCount(1);
          await expect(panel).toBeVisible();
          await expect(panel).toHaveRole(role);

          await field.press('Escape');
          await expect(field).toHaveAttribute('aria-expanded', 'false');
        });
      }
    });
  }
}
