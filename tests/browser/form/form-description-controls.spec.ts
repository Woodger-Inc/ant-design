import { expect, test } from '../test';

test('form descriptions follow the control description as help and extra change', async ({ page }) => {
  await page.goto('/select-components-hydration.html');
  await page.addScriptTag({ type: 'module', url: '/form-description-controls.client.ts' });
  const toggle = page.getByRole('button', { name: 'Toggle details' });
  const controls = [
    page.getByRole('button', { name: 'Color', exact: true }),
    page.getByRole('radiogroup', { name: 'Rating' }),
    page.getByRole('radiogroup', { name: 'Mode' })
  ];

  for (const control of controls) {
    await expect(control).toHaveAccessibleDescription('Owner Help Extra');
  }

  await controls[0].focus();
  await toggle.dispatchEvent('click');
  for (const control of controls) {
    await expect(control).toHaveAccessibleDescription('Owner');
  }
  await expect(controls[0]).toBeFocused();

  await toggle.dispatchEvent('click');
  for (const control of controls) {
    await expect(control).toHaveAccessibleDescription('Owner Help Extra');
  }
  await expect(controls[0]).toBeFocused();
});
