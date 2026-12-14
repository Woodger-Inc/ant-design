import { expect, test } from '../test';

test.beforeEach(async ({ page }) => {
  await page.goto('/select-components-hydration.html');
  await page.addScriptTag({ type: 'module', url: '/locale-controls.client.ts' });
});

test('locale changes relabel the same OTP cells, splitter and open palette', async ({ page }) => {
  const first = page.getByRole('textbox', { name: '[Input.otpCell 1/4]' });
  await expect(first).toBeVisible();
  const original = await first.elementHandle();
  await expect(page.getByRole('textbox', { name: '[Input.otpCell 4/4]' })).toBeVisible();
  for (const side of ['Start', 'End']) {
    const name = `[Splitter.toggle${side}Panel]`;
    await expect(page.getByRole('button', { name })).toHaveCount(1);
  }

  await expect(page.getByRole('button', { name: '[ColorPicker.picker]' })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Nested picker' })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Owner label' })).toHaveCount(1);
  const palette = page.getByRole('dialog', { name: '[ColorPicker.picker]' });
  await expect(palette.getByRole('textbox', { name: '[ColorPicker.hexColor]' })).toBeVisible();
  await expect(palette.getByRole('combobox', { name: '[ColorPicker.colorFormat]' })).toBeVisible();
  for (const key of ['clearColor', 'saturationAndBrightness']) {
    await expect(palette.getByRole('button', { name: `[ColorPicker.${key}]` })).toBeVisible();
  }
  for (const key of ['hue', 'alpha']) {
    await expect(palette.getByRole('slider', { name: `[ColorPicker.${key}]` })).toBeVisible();
  }
  await expect(palette.getByRole('spinbutton', { name: '[ColorPicker.alpha]' })).toBeVisible();
  for (const key of ['increase', 'decrease']) {
    await expect(palette.getByRole('button', { name: `[InputNumber.${key}]` })).toHaveCount(1);
  }

  await first.focus();
  await page.getByRole('button', { name: 'Load Russian' }).dispatchEvent('click');

  const localized = page.getByRole('textbox', { name: 'Символ 1 из 4' });
  await expect(localized).toBeFocused();
  expect(await localized.evaluate((node, old) => node === old, original)).toBe(true);
  await expect(page.getByRole('button', { name: 'Переключить начальную панель' })).toHaveCount(1);
  const dialog = page.getByRole('dialog', { name: 'Выбор цвета' });
  await expect(dialog.getByRole('button', { name: 'Очистить цвет' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Увеличить значение' })).toHaveCount(1);

  // Splitter needs measured panel sizes to render the collapse buttons.
  await page.getByRole('button', { name: 'Load partial dictionary' }).dispatchEvent('click');
  await expect(page.getByRole('button', { name: 'Toggle end panel' })).toHaveCount(1);
  await expect(page.getByRole('textbox', { name: 'Character 1 of 4' })).toBeFocused();
});

test('the color format determines the names of all three channels', async ({ page }) => {
  const dialog = page.getByRole('dialog');
  for (const [format, keys] of [
    ['RGB', ['red', 'green', 'blue']], ['HSB', ['hue', 'saturation', 'brightness']]
  ] as const) {
    await page.getByRole('button', { name: `${format} channels` }).dispatchEvent('click');

    for (const [index, key] of keys.entries()) {
      await expect(dialog.getByRole('spinbutton').nth(index))
        .toHaveAccessibleName(`[ColorPicker.${key}]`);
    }
  }
  await page.getByRole('button', { name: 'Gradient stops' }).dispatchEvent('click');

  await expect(dialog.getByRole('slider', { name: '[ColorPicker.gradientStop]' })).toHaveCount(2);
});

test('the image viewer exposes translated action names', async ({ page }) => {
  await page.getByRole('button', { name: 'Preview images' }).click();
  const viewer = page.getByRole('dialog', { name: '[Image.preview]' });
  await expect(viewer).toBeVisible();

  const actions = ['prev', 'next', 'flipX', 'flipY', 'rotateLeft', 'rotateRight', 'zoomIn', 'zoomOut'];
  for (const key of actions) {
    await expect(viewer.getByRole('button', { name: `[Image.${key}]` })).toBeVisible();
  }
});
