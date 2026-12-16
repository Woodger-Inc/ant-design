import type { Locator } from '@playwright/test';
import { expect, test } from '../test';
import { contrast } from '../theme/contrast';

// A closed Select draws its label over a transparent editor holding the same value.
const samples = {
  layout: [
    '.ant-typography-link', '[data-example="watermark"] > div', '[data-example="border-beam"] > div'
  ],
  navigation: ['[data-ant-pagination] [aria-current="page"]', '[data-ant-select-value]'],
  display: ['.ant-badge-count', '.ant-radio-button-wrapper-checked', '[data-ant-select-value]'],
  choices: ['.ant-radio-button-wrapper-checked', '[data-ant-select-value]']
};

/** Read the computed text and the first painted background, even across transparent wrappers. */
async function checkContrast(sample: Locator, backdrop?: string) {
  await expect(sample).toBeVisible();
  if (await sample.getAttribute('data-ant-select-value') !== null) {
    const editor = sample.locator('..').locator('[data-ant-select-input]');
    await expect(sample).not.toHaveText('');
    await expect(editor).toHaveValue((await sample.innerText()).trim());
    await expect(editor).toHaveCSS('-webkit-text-fill-color', 'rgba(0, 0, 0, 0)');
  }

  const { color, background } = await sample.evaluate(element => {
    // TooltipUniqueProvider paints a shared background next to the content.
    let surface: Element | null = element.parentElement
      ?.querySelector(':scope > [data-ant-tooltip-unique-background]') ?? element;
    while (surface && getComputedStyle(surface).backgroundColor === 'rgba(0, 0, 0, 0)') {
      surface = surface.parentElement;
    }
    if (!surface) throw new Error('No surface behind the text');

    return {
      color: getComputedStyle(element).color,
      background: getComputedStyle(surface).backgroundColor
    };
  });

  expect(contrast(color, background, backdrop), `${sample}: ${color} on ${background}`)
    .toBeGreaterThanOrEqual(4.5);
}

for (const theme of ['light', 'dark']) {
  test(`Short labels and selected values have sufficient contrast in ${theme} mode`, async ({ page }) => {
    for (const [group, selectors] of Object.entries(samples)) {
      await page.goto(`/accessibility/?group=${group}&theme=${theme}`);
      for (const selector of selectors) {
        const labels = page.locator(selector);
        await expect(labels.first()).toBeVisible();
        for (const label of await labels.all()) {
          await checkContrast(label);
        }
      }
      if (group === 'layout') {
        await expect(page.locator('.ant-typography-link')).toHaveCSS('text-decoration-line', 'underline');
      }
    }

    await page.locator('.ant-color-picker-trigger').click();
    await checkContrast(page.getByRole('dialog').locator('[data-ant-select-value]'));
  });

  test(`Selected dates and overlay text have sufficient contrast in ${theme} mode`, async ({ page }) => {
    await page.goto(`/accessibility/?group=editors&theme=${theme}`);
    await page.getByRole('combobox', { name: 'Invoice date' }).click();
    await checkContrast(page.getByRole('button', { name: '4 March 2025', exact: true }));

    await page.goto(`/accessibility/?group=feedback&theme=${theme}`);
    await page.getByRole('button', { name: 'Start tour' }).click();
    await checkContrast(page.locator('.ant-tour-title'));
    await page.keyboard.press('Escape');

    await page.locator('[data-example="tooltip"] button').focus();
    // White behind the translucent tooltip gives the lowest contrast with its white text.
    await checkContrast(page.locator('[data-ant-tooltip-container]:visible'), 'rgb(255, 255, 255)');
  });
}
