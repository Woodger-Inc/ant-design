import reference from '../../reference/ant-design-card-tab-owner-reference.json'
  with { type: 'json' };
import topReference from '../../reference/ant-design-card-top-tab-owner-reference.json'
  with { type: 'json' };
import sizeReference from '../../reference/ant-design-card-tab-size-reference.json'
  with { type: 'json' };
import reselect from '../../reference/ant-design-card-tab-reselect-reference.json'
  with { type: 'json' };
import { expect, test } from '../test';
import { cardTabSizeCases } from '../fixtures/card-tab-size-cases';
import {
  activateCardTabOwner, readCardTabOwner, type CardTabOwnerScenario
} from './card-tab-owner-driver';

test.use({ viewport: reference.reference.viewport, locale: 'en-US', reducedMotion: 'reduce' });

// In 6.7 the nested listener runs immediately before each recorded Card change.
// Owner traces with a callback revision store the key at the end of the event.
function withNestedChanges(events: readonly (readonly unknown[])[]) {
  return events.flatMap(event => event[0] === 'change'
    ? [['nested-change', event.at(-1)], event]
    : [event]);
}

test('Card keeps the nested owner choice until it changes or releases its key', async ({ page }) => {
  await page.goto('/card-tab-owner.html');
  const events = page.locator('#card-tab-events');
  const active = page.getByRole('tab', { selected: true });

  for (const frame of reference.react.frames) {
    const target = frame.target;
    if (target?.startsWith('#')) {
      await page.locator(target).dispatchEvent('click');
    }
    else if (target) {
      const tab = page.getByRole('tab', { name: target, exact: true });
      await tab.click();
      await expect(tab).toBeFocused();
    }

    await expect(active, frame.action).toHaveText(frame.selected);
    await expect(events, frame.action).toHaveText(JSON.stringify(withNestedChanges(frame.events)));
  }
});

test('Card updates its top-level binding before notifying onTabChange', async ({ page }) => {
  await page.goto('/card-tab-owner.html?binding');
  const selected = page.getByRole('tab', { selected: true });
  await expect(selected).toHaveText('Alpha');

  await page.getByRole('tab', { name: 'Beta', exact: true }).click();

  await expect(selected).toHaveText('Beta');
  await expect(page.locator('#card-tab-events')).toHaveText(JSON.stringify([
    ['click', 'beta'], ['nested-change', 'beta'], ['change', 'beta', 'beta']
  ]));
});

test('Card reads the tab default on remount after removing the nested owner', async ({ page }) => {
  await page.goto('/card-tab-owner.html');
  const tabs = page.getByRole('tab');
  const selected = page.getByRole('tab', { selected: true });
  const toggle = page.locator('#owner-toggle');
  await expect(selected).toHaveText('Alpha');

  await toggle.dispatchEvent('click');
  await expect(tabs).toHaveCount(0);
  await page.locator('#owner-release').dispatchEvent('click');
  await toggle.dispatchEvent('click');

  await expect(selected).toHaveText('Gamma');
  await expect(page.locator('#card-tab-events')).toHaveText('[]');
});

test('Card applies live tab size overrides while keeping the selected tab and focus', async ({ page }) => {
  await page.goto('/card-tab-owner.html?tab-size');
  const tabs = page.locator('.ant-card-head-tabs');
  const size = page.getByLabel('Card tab size', { exact: true });
  const beta = page.getByRole('tab', { name: 'Beta', exact: true });
  await beta.click();
  const originalTab = await beta.elementHandle();

  for (const { id } of cardTabSizeCases) {
    await size.evaluate((element, value) => {
      const select = element as HTMLSelectElement;
      select.value = value;
      const change = new Event('change', { bubbles: true });
      select.dispatchEvent(change);
    }, id);

    await expect.poll(() => tabs.evaluate(node => [...node.classList]
      .find(name => /^ant-tabs-(small|large)$/.test(name)) ?? null), id)
      .toBe(sizeReference.cases[id]);
    await expect(beta).toHaveAttribute('aria-selected', 'true');
    await expect(beta).toBeFocused();
    expect(await beta.evaluate((node, original) => node === original, originalTab)).toBe(true);
  }
});

const profiles = [...topReference.profiles, ...reselect.profiles];
for (const { scenario: input, initial, frames, errors } of profiles) {
  const scenario: CardTabOwnerScenario = input;
  test('Card honors top-level tab ownership during ' + scenario.id, async ({ page }) => {
    expect(errors).toEqual([]);
    await page.goto('/card-tab-owner.html?profile=' + scenario.id);
    await expect.poll(() => readCardTabOwner(page)).toEqual(initial);

    const events: unknown[] = [...initial.events];
    const binding: unknown[][] = [];
    for (const { action, events: next, ...state } of frames) {
      await activateCardTabOwner(page, action);
      events.push(...withNestedChanges(next));

      await expect.poll(() => readCardTabOwner(page)).toEqual({ ...state, events });
      if (scenario.binding) {
        for (const entry of next) {
          if (entry[0] === 'change') {
            const key = entry[2];
            binding.push(['write', key], ['read', scenario.accept ? key : scenario.top]);
          }
        }
        await expect(page.locator('#card-tab-binding')).toHaveText(JSON.stringify(binding));
      }
    }
  });
}

test('Card keeps editable tab identity while moving commands into More', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 640 });
  await page.goto('/card-tab-owner.html?profile=editable&binding');
  const root = page.locator('#card-owner-root');
  const beta = root.getByRole('tab', { name: 'Beta', exact: true });
  const more = root.locator('.ant-tabs-nav-more');
  const events = page.locator('#card-tab-events');
  await beta.click();
  const original = await beta.elementHandle();

  await page.setViewportSize({ width: 312, height: 640 });

  await expect(root.locator('.ant-tabs-nav-operations .ant-tabs-nav-add')).toBeVisible();
  await expect(beta).toBeFocused();
  await expect(beta).toHaveAttribute('aria-selected', 'true');
  expect(await beta.evaluate((tab, previous) => tab === previous, original)).toBe(true);

  await more.click();
  const menu = page.getByRole('listbox');
  const hidden = menu.getByRole('option');
  await expect(hidden).toHaveText(['Alpha', 'Gamma']);
  await menu.getByRole('button', { name: 'remove', exact: true }).last().click();

  const selected = [
    ['click', 'beta'], ['nested-change', 'beta'], ['change', 'beta', 'beta'], ['remove', 'gamma']
  ];
  await expect(events).toHaveText(JSON.stringify(selected));
  await expect(hidden).toHaveText(['Alpha', 'Gamma']);
  await expect(beta).toHaveAttribute('aria-selected', 'true');

  await menu.getByRole('option', { name: 'Gamma', exact: true }).click();
  await expect(menu).toBeHidden();
  await page.setViewportSize({ width: 800, height: 640 });
  await root.locator('.ant-tabs-nav-list .ant-tabs-nav-add').click();

  await expect(root.getByRole('tab', { selected: true })).toHaveText('Gamma');
  expect(await beta.evaluate((tab, previous) => tab === previous, original)).toBe(true);
  await expect(events).toHaveText(JSON.stringify([
    ...selected, ['click', 'gamma'], ['nested-change', 'gamma'], ['change', 'gamma', 'gamma'],
    ['add', 'button']
  ]));
});
