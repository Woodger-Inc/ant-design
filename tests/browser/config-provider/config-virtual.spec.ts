import { expect, test } from '../test';

// Distinct mounted labels for 80 records in a 120px viewport, measured in React 6.6.8.
const settings = ['inherit-off', 'undefined', 'true', 'false', 'inherit-on', 'unmatched', 'zero'];
const counts = {
  Tree: [80, 6, 6, 80, 6, 6, 6],
  TreeSelect: [80, 6, 6, 80, 6, 80, 6],
  Select: [80, 5, 5, 80, 5, 80, 5],
  AutoComplete: [80, 5, 5, 80, 5, 80, 5],
  Listy: [80, 80, 4, 80, 4, 4, 4],
  Table: [80, 80, 4, 80, 80, 80, 80]
};

for (const [name, original] of Object.entries(counts)) {
  test(`${name} resolves virtual props against the live provider`, async ({ page }) => {
    await page.goto('/?fixture=config-virtual');
    await page.getByLabel('Virtual consumer').selectOption(name);
    const setting = page.getByLabel('Virtual precedence');
    const mounted = () => page.evaluate(() => new Set(document.body.innerText.match(/Row\d+/g)).size);

    for (const [index, value] of settings.entries()) {
      await setting.selectOption(value);
      // Both tree controls deliberately inherit false for an explicit undefined.
      // The React prop spread resets them to their virtual default.
      const inherits = value === 'undefined' && (name === 'Tree' || name === 'TreeSelect');
      const expected = inherits ? original[0] : original[index];
      await expect.poll(mounted, { message: `${name} with ${value}` }).toBe(expected);
    }

    await setting.selectOption('inherit-off');
    await expect.poll(mounted).toBe(80);
  });
}
