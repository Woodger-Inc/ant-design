import react675 from '../../reference/ant-design-browser-6.7.5.json' with { type: 'json' };
import type { Page } from '@playwright/test';
import { test, expect } from '../test';
import reference from '../fixtures/ant-design-input-otp-prefix-reference.json' with { type: 'json' };
import { snapshotInputOTPPrefix } from '../input-otp-prefix-metrics';

test.use({ viewport: reference.reference.viewport });

type PrefixCase = (typeof reference.cases)[number];
type PrefixSnapshot = PrefixCase['expectedNative']
  | (typeof reference.transitions)[number]['result'];

// The sibling is outside the provider that sets custom Input tokens.
function expectedCellWidth(scope: string, sample?: PrefixCase['sample']) {
  if (sample?.aliases && scope !== 'sibling') {
    return sample.size === 'small' ? 32 : 50;
  }

  if (sample?.size === 'small') return 28;
  if (sample?.size === 'large') return 38;
  return 36;
}

// Keep the recorded gaps, separators and vertical metrics when replacing native input widths.
function withStableWidths(snapshot: PrefixSnapshot, sample?: PrefixCase['sample']) {
  const expected = structuredClone(snapshot);

  for (const [scope, { root, inputs }] of Object.entries(expected)) {
    const width = expectedCellWidth(scope, sample);
    let rowWidth = Number.parseFloat(root.width);
    for (const { style, wrapper, mask } of inputs) {
      rowWidth += width - Number.parseFloat(wrapper.width);
      if (sample?.id === 'borderless') {
        style['border-top-color'] = react675.borderless.color;
      }
      style.width = `${width}px`;
      wrapper.width = style.width;
      if (mask) mask.right = `${width / 2}px`;
    }

    root.width = `${Number(rowWidth.toFixed(3))}px`;
  }

  return expected;
}

for (const entry of reference.cases) {
  test(`OTP prefixes keep styles and stable cell widths for ${entry.sample.id}`, async ({ page }) => {
    await page.goto('/?fixture=input-otp-prefix');
    await page.getByRole('combobox', { name: 'OTP prefix sample', exact: true })
      .selectOption(entry.sample.id);

    const expected = withStableWidths(entry.expectedNative, entry.sample);
    await expect.poll(() => page.evaluate(snapshotInputOTPPrefix)).toEqual(expected);
  });
}

async function setPrefix(page: Page, value: string, local = false) {
  await page.getByRole('textbox', {
    name: local ? 'Local OTP prefix value' : 'Live OTP prefix value', exact: true
  }).evaluate((node: HTMLInputElement, value) => {
    node.value = value;
    node.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}

test('OTP prefix changes preserve cells, refs, code, focused index and keyboard selection', async ({
  page
}) => {
  await page.goto('/?fixture=input-otp-prefix');
  await page.getByRole('checkbox', { name: 'Live OTP prefix', exact: true }).check();
  const scope = page.locator('[data-otp-prefix-scope="normal"]');
  const root = scope.getByRole('group');
  const inputs = root.locator('input');
  const wrappers = root.locator(':scope > [role="presentation"]');
  const oldInputs = await inputs.elementHandles();
  const oldWrappers = await wrappers.elementHandles();
  const oldRoot = await root.elementHandle();
  await inputs.first().fill('9876');

  for (const step of reference.transitions) {
    await setPrefix(page, step.prefix);

    const expected = withStableWidths(step.result);
    await expect.poll(() => page.evaluate(snapshotInputOTPPrefix)).toEqual(expected);
    expect(await root.evaluate((node, old) => node === old, oldRoot)).toBe(step.sameRoot);
    for (const [index, old] of oldInputs.entries()) {
      expect(await inputs.nth(index).evaluate((node, old) => node === old, old))
        .toBe(step.sameInputs);
      expect(await wrappers.nth(index).evaluate((node, old) => node === old, oldWrappers[index]))
        .toBe(step.sameWrappers);
    }
    await expect(inputs.nth(step.focused)).toBeFocused();
    expect(await inputs.last().evaluate((node: HTMLInputElement) => [
      node.selectionStart, node.selectionEnd
    ])).toEqual(step.selection);
    expect(await scope.evaluate(node => [...new FormData(node as HTMLFormElement).entries()]))
      .toEqual(step.formValues);
    await expect(scope.getByLabel('normal OTP refs')).toHaveText('mounted');
    await expect(scope.getByLabel('normal OTP events')).toHaveText('input:9876|change:9876');
  }
  await setPrefix(page, 'code', true);

  await expect(root).toHaveClass(/code/);
  await expect(root.locator('.code-input-wrapper')).toHaveCount(4);
  await expect(inputs.first()).toHaveClass(/suite-input/);
  await expect(inputs.last()).toBeFocused();
  await page.keyboard.press('ArrowLeft');

  await expect(inputs.nth(2)).toBeFocused();
  await expect(scope.getByLabel('normal OTP events')).toHaveText('input:9876|change:9876');
});

for (const dark of [false, true]) {
  for (const compact of [false, true]) {
    test(`OTP retains Native themes for dark=${dark} compact=${compact}`, async ({ page }) => {
      await page.goto('/?fixture=input-otp-prefix');
      await page.getByRole('checkbox', { name: 'Native OTP dark', exact: true }).setChecked(dark);
      await page.getByRole('checkbox', { name: 'Native OTP compact', exact: true }).setChecked(compact);
      const metrics = () => page.locator('[data-native-otp]').evaluateAll(roots => roots.map(
        root => [root, ...root.querySelectorAll('input')].map(node => {
          const style = getComputedStyle(node);

          return ['width', 'height', 'column-gap', 'padding-top', 'padding-inline-start',
            'font-size', 'line-height', 'background-color', 'border-top-color', 'color']
            .map(name => style.getPropertyValue(name));
        })
      ));

      for (const prefix of ['suite', 'next', 'ant']) {
        await setPrefix(page, prefix);

        await expect.poll(async () => {
          const values = await metrics();

          return values.length === 2 && JSON.stringify(values[0]) === JSON.stringify(values[1]);
        }).toBe(true);
      }
    });
  }
}
