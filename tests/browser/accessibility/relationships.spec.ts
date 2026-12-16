// The controlled ID must resolve even when the panel content has not mounted yet.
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
  { group: 'choices', role: 'tree', names: ['Folder'] },
  { group: 'choices', role: 'listbox', names: ['Team'] }
] as const;

for (const theme of ['light', 'dark']) {
  for (const { group, role, names } of groups) {
    test(`${role} references survive opening and dismissal in ${theme} theme`, async ({ page }) => {
      await page.goto(`/accessibility/?group=${group}&theme=${theme}`);

      const targets = new Map<string, string>();
      for (const name of names) {
        await test.step(name, async () => {
          const field = page.getByRole('combobox', { name, exact: true });
          await expect(field).toHaveAttribute('aria-expanded', 'false');
          const panelId = await field.getAttribute('aria-controls');
          if (!panelId) {
            throw new Error(`Missing aria-controls on ${name}`);
          }

          const panel = page.locator(`[id="${panelId}"]`);
          const exposed = page.getByRole(role).and(panel);
          const owner = name.replace(/^(Start|End) /, 'Range ');
          if (targets.has(owner)) {
            expect(panelId).toBe(targets.get(owner));
          }
          else {
            expect([...targets.values()]).not.toContain(panelId);
            targets.set(owner, panelId);
            await expect(panel.locator('*')).toHaveCount(0);
          }

          await expect(panel).toHaveCount(1);
          await expect(panel).toHaveRole(role);
          await expect(panel).toBeHidden();
          await expect(exposed).toHaveCount(0);
          await expect(field).not.toHaveAttribute('aria-activedescendant');

          const shell = await panel.elementHandle();
          await field.click();
          await expect(field).toHaveAttribute('aria-expanded', 'true');
          await expect(field).toHaveAttribute('aria-controls', panelId);
          await expect(panel).toHaveCount(1);
          await expect(exposed).toHaveCount(1);
          // A mounted list can take over the ID inside its own popup.
          expect(await panel.evaluate((node, host) => host.contains(node), shell)).toBe(true);
          // A virtual list exposes the active options in a zero-size listbox.
          if (role !== 'listbox') await expect(panel).toBeVisible();
          else await expect(panel.getByRole('option').first()).toBeAttached();

          await field.press('Escape');
          await expect(field).toHaveAttribute('aria-expanded', 'false');
          await expect(field).toHaveAttribute('aria-controls', panelId);
          await expect(field).not.toHaveAttribute('aria-activedescendant');
          await expect(panel).toHaveCount(1);
          await expect(panel).toHaveRole(role);
          await expect(panel).toBeHidden();
          await expect(exposed).toHaveCount(0);
          expect(await panel.evaluate((node, host) => host.contains(node), shell)).toBe(true);
          await shell.dispose();
        });
      }
    });
  }
}
