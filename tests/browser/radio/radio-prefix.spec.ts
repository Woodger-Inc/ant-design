import { actionFill, actionInk, applyActionFill } from '../theme/contrast-expectations';
import type { Page } from '@playwright/test';
import { test, expect } from '../test';
import reference from '../fixtures/ant-design-radio-prefix-reference.json' with { type: 'json' };
import { snapshotRadioPrefix } from '../radio-prefix-metrics';

test.use({ viewport: reference.reference.viewport });

// Outline buttons use blue ink. Solid buttons keep white text on a darker blue.
function radioColors(source: typeof reference.cases[number]['matched']) {
  const expected = structuredClone(source);
  for (const { button, group } of Object.values<typeof expected.normal>(expected)) {
    for (const { root, icon, classes } of [button, ...group]) {
      if (!classes.some(name => name.endsWith('-button-wrapper'))) continue;

      // The live prefix scenario leaves the pointer over the newly selected solid button.
      if (root['background-color'] === 'rgb(64, 150, 255)') {
        root['background-color'] = 'rgb(9, 88, 217)';
        root['border-top-color'] = 'rgb(9, 88, 217)';
        continue;
      }
      const solid = root['background-color'] === root['border-top-color'];
      const borderColor = solid ? actionFill : actionInk;
      root['border-top-color'] = borderColor(root['border-top-color']);
      root.color = actionInk(root.color);
      icon['border-top-color'] = actionInk(icon['border-top-color']);
      applyActionFill(root);
    }
  }
  return expected;
}

for (const entry of reference.cases) {
  test(`Radio prefixes match source styles and state for ${entry.sample.id}`, async ({ page }) => {
    await page.goto('/?fixture=radio-prefix');
    await page.getByRole('combobox', { name: 'Radio prefix sample', exact: true })
      .selectOption(entry.sample.id);

    await expect.poll(() => page.evaluate(snapshotRadioPrefix)).toEqual(radioColors(entry.matched));
  });
}

async function setPrefix(page: Page, value: string, local = false) {
  await page.getByRole('textbox', {
    name: local ? 'Local Radio prefix value' : 'Live Radio prefix value', exact: true
  }).evaluate((node: HTMLInputElement, value) => {
    node.value = value;
    node.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}

test('Radio prefix changes retain selected value, nodes, refs, focus and native form data', async ({
  page
}) => {
  await page.goto('/?fixture=radio-prefix');
  await page.getByRole('checkbox', { name: 'Live Radio prefix', exact: true }).check();
  const scope = page.locator('[data-radio-prefix-scope="normal"]');
  const group = scope.locator('.fixture-radio-group');
  const oldGroup = await group.elementHandle();
  const inputs = group.locator('input');
  const oldInputs = await inputs.elementHandles();
  await group.getByText('Beta', { exact: true }).click();
  const editor = scope.getByRole('textbox', { name: 'normal radio draft', exact: true });
  const oldEditor = await editor.elementHandle();
  await editor.fill('kept draft');
  await editor.evaluate((node: HTMLInputElement) => { node.setSelectionRange(1, 5); });

  for (const step of reference.transitions) {
    await setPrefix(page, step.prefix);

    await expect.poll(() => page.evaluate(snapshotRadioPrefix)).toEqual(radioColors(step.result));
    expect(await group.evaluate((node, old) => node === old, oldGroup)).toBe(step.sameGroup);
    for (const [index, oldInput] of oldInputs.entries()) {
      expect(await inputs.nth(index).evaluate((node, old) => node === old, oldInput))
        .toBe(step.sameInputs);
    }
    expect(await editor.evaluate((node, old) => node === old, oldEditor)).toBe(step.sameEditor);
    await expect(editor).toHaveValue(step.value);
    expect(await editor.evaluate(node => node === document.activeElement)).toBe(step.focused);
    expect(await editor.evaluate((node: HTMLInputElement) => [
      node.selectionStart, node.selectionEnd
    ])).toEqual(step.selection);
    expect(await scope.evaluate(node => new FormData(node as HTMLFormElement).get('draft')))
      .toBe(step.formValue);
    expect(await scope.evaluate(node => new FormData(node as HTMLFormElement).get('normal-choice')))
      .toBe(step.radioValue);
    await expect(scope.getByLabel('normal radio refs')).toHaveText('mounted');
    await expect(scope.getByLabel('normal radio events')).toHaveText('b');
  }
  await setPrefix(page, 'choice', true);

  await expect(group).toHaveClass(/choice-group-solid/);
  await expect(editor).toBeFocused();
  await group.getByRole('radio', { name: 'Beta', exact: true }).focus();
  await page.keyboard.press('ArrowRight');

  await expect(group.getByRole('radio', { name: 'Gamma', exact: true })).toBeChecked();
  await expect(scope.getByLabel('normal radio events')).toHaveText('b|c');
});

for (const sample of ['vertical', 'vertical-badge']) {
  test(`Radio prefixes retain the same Native fieldset spacing for ${sample}`, async ({ page }) => {
    await page.goto('/?fixture=radio-prefix');
    await page.getByRole('combobox', { name: 'Radio prefix sample', exact: true })
      .selectOption(sample);
    const metrics = () => page.locator('[data-radio-prefix-scope] .fixture-radio-group')
      .evaluateAll(groups => groups.map(group => {
        const style = getComputedStyle(group);
        const labels = [...group.querySelectorAll('label')];
        const first = labels[0].getBoundingClientRect();
        const second = labels[1].getBoundingClientRect();

        return {
          display: style.display,
          rowGap: style.rowGap,
          gap: second.top - first.bottom,
          height: group.getBoundingClientRect().height
        };
      }));

    const canonical = (await metrics())[2];

    await expect.poll(async () => (await metrics()).slice(0, 2)).toEqual([canonical, canonical]);
  });
}

test('Badge-wrapped RadioButtons share one pixel at each horizontal join', async ({ page }) => {
  await page.goto('/?fixture=radio-prefix');
  await page.getByRole('combobox', { name: 'Radio prefix sample', exact: true }).selectOption('badge');
  const group = page.locator('[data-radio-prefix-scope="normal"] .fixture-radio-group');
  const borders = () => group.locator('label').evaluateAll(labels =>
    labels.map((label, index) => {
      const style = getComputedStyle(label);
      const previous = labels[index - 1];
      const overlap = previous
        ? previous.getBoundingClientRect().right - label.getBoundingClientRect().left
        : 0;
      return [style.borderInlineStartWidth, style.borderInlineEndWidth, overlap];
    })
  );
  const expected = [['1px', '1px', 0], ['1px', '1px', 1], ['1px', '1px', 1]];
  await expect.poll(borders).toEqual(expected);

  await group.getByText('Beta').click();

  await expect(group.getByRole('radio', { name: 'Beta' })).toBeChecked();
  await expect.poll(borders).toEqual(expected);
});
