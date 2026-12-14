import { expect, test } from '../test';

test.beforeEach(async ({ page }) => {
  await page.goto('/?fixture=status-theme');
  await expect(page.locator('#status-theme-fixture')).toBeVisible();
});

test('the dark preset exposes the same status colors as the dark algorithm', async ({ page }) => {
  const colors = await page.locator('.status-native, .status-variables, .status-algorithm').evaluateAll(
    providers => providers.map(provider => {
      const style = getComputedStyle(provider);
      const names = Array.from(style).filter(name =>
        /^--ant-color-(info|success|warning|error)(-|$)/.test(name)
      );

      return Object.fromEntries(names.map(name => [name, style.getPropertyValue(name).trim()]));
    })
  );

  const [native, variables, algorithm] = colors;
  expect(algorithm).toMatchObject({
    '--ant-color-info-bg': '#111a2c',
    '--ant-color-success-bg': '#162312',
    '--ant-color-warning-bg': '#2b2111',
    '--ant-color-error-bg': '#2c1618'
  });
  expect(native).toEqual(algorithm);
  expect(variables).toEqual(algorithm);
});

// Computed color-mix() values use normalized sRGB channels, unlike rgb() and rgba().
function channels(color: string) {
  const values = color.match(/[\d.]+/g)?.map(Number);
  if (!values || !/^(rgba?\(|color\(srgb )/.test(color)) {
    throw new Error(`Unexpected computed color: ${color}`);
  }

  const scale = color.startsWith('rgb') ? 255 : 1;
  return { rgb: values.slice(0, 3).map(value => value / scale), alpha: values[3] ?? 1 };
}

// WCAG 2.2 relative luminance uses linear sRGB.
function luminance(rgb: number[]) {
  const [red, green, blue] = rgb.map(value =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  );

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

// Blend translucent text with its actual surface before computing the contrast ratio.
function contrast(text: string, background: string) {
  const ink = channels(text);
  const surface = channels(background);
  expect(surface.alpha).toBe(1);

  const visible = ink.rgb.map((value, i) => value * ink.alpha + surface.rgb[i] * (1 - ink.alpha));
  const foreground = luminance(visible);
  const backdrop = luminance(surface.rgb);

  return (Math.max(foreground, backdrop) + 0.05) / (Math.min(foreground, backdrop) + 0.05);
}

for (const profile of ['native', 'variables', 'algorithm']) {
  test(`dark Alert titles and descriptions meet AA contrast with ${profile}`, async ({ page }) => {
    const alerts = page.locator(`.status-${profile} .ant-alert`);
    const samples = await alerts.evaluateAll(nodes => nodes.map(node => {
      const title = node.querySelector('.ant-alert-title');
      const description = node.querySelector('.ant-alert-description');
      if (!title || !description) {
        throw new Error('Missing Alert text');
      }

      return {
        type: title.textContent,
        title: getComputedStyle(title).color,
        description: getComputedStyle(description).color,
        background: getComputedStyle(node).backgroundColor
      };
    }));

    expect(samples).toHaveLength(4);
    for (const { type, title, description, background } of samples) {
      expect.soft(contrast(title, background), `${type} title`).toBeGreaterThanOrEqual(4.5);
      expect.soft(contrast(description, background), `${type} description`).toBeGreaterThanOrEqual(4.5);
    }
  });

  test(`dark status Tags meet AA contrast with ${profile}`, async ({ page }) => {
    const tags = page.locator(`.status-${profile} .ant-tag`);
    const samples = await tags.evaluateAll(nodes => nodes.map(node => {
      const style = getComputedStyle(node);

      return { label: node.textContent, text: style.color, background: style.backgroundColor };
    }));

    expect(samples).toHaveLength(16);
    for (const { label, text, background } of samples) {
      expect.soft(contrast(text, background), label).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test('switching themes respects custom prefixes, explicit colors and disabled Tags', async ({ page }) => {
  const alert = page.locator('#status-alert');
  const processing = page.locator('#status-prefix');
  const component = page.locator('#status-component');
  const local = page.locator('#status-local');
  const disabled = page.locator('#status-disabled');

  await expect(alert).toHaveCSS('background-color', 'rgb(17, 26, 44)');
  await expect(processing).toHaveCSS('color', 'rgb(60, 137, 232)');
  await expect(component).toHaveCSS('color', 'rgb(255, 170, 187)');
  await expect(local).toHaveCSS('color', 'rgb(204, 238, 255)');
  await expect(disabled).toHaveCSS('color', 'rgba(255, 255, 255, 0.25)');

  await page.getByLabel('Dark status theme').uncheck();

  await expect(alert).toHaveCSS('background-color', 'rgb(230, 244, 255)');
  await expect(processing).toHaveCSS('color', 'rgb(22, 119, 255)');
  await expect(component).toHaveCSS('color', 'rgb(255, 170, 187)');
  await expect(local).toHaveCSS('color', 'rgb(204, 238, 255)');
  await expect(disabled).toHaveCSS('color', 'rgba(0, 0, 0, 0.25)');
});
