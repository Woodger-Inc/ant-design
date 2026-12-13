import type { Page } from '@playwright/test';
import observation from '../../reference/ant-design-select-query-owner-observation.json'
  with { type: 'json' };
import { drainSelectSurface } from '../select-surface-driver';
import { expect, test } from '../test';

test.use({ viewport: { width: 960, height: 640 } });

/** Set up the selected value and apply the same input gesture as in the source capture. */
async function edit(page: Page, mode: string, editor: string, reaction: string) {
  const query = new URLSearchParams({ mode, editor, reaction });
  await page.goto(`/select-query-owner.html?${query}`);
  const field = page.getByRole('combobox', { name: 'Query owner', exact: true });
  if (reaction === 'clear-max-count' || reaction === 'erase-close-on-search') {
    await expect(field).toHaveAttribute('aria-expanded', 'true');
  }
  await field.focus();
  await expect(field).toBeFocused();

  const clear = reaction.startsWith('clear-');
  const erase = reaction.startsWith('erase-');
  const prepareDraft = erase || clear && mode !== 'single' && reaction !== 'clear-max-count'
    || reaction.startsWith('clear-draft-');
  if (prepareDraft) {
    if (mode === 'single') await field.fill('draft');
    else await page.keyboard.insertText('draft');
    await drainSelectSurface(page);
    await expect(field).toHaveValue('draft');
  }

  if (clear) {
    await page.getByRole('button', { name: 'Clear query', exact: true }).click();
  }
  else if (erase) {
    await field.fill('');
  }
  else if (reaction.startsWith('type-key-')) {
    await page.keyboard.type('key');
  }
  else {
    await page.keyboard.insertText('query');
  }

  await drainSelectSurface(page);
  return field;
}

/** Read callbacks and the current owner and editor after the pending close tasks finish. */
async function snapshot(page: Page) {
  return page.evaluate(() => {
    const field = document.querySelector<HTMLInputElement>('#owner-editor');
    const ledger = document.getElementById('owner-events');
    const revision = document.getElementById('owner-revision');
    const model = document.getElementById('owner-model');
    if (!ledger?.textContent || !revision?.textContent || !model?.textContent) {
      throw new Error('Missing the Select query snapshot');
    }

    return {
      events: JSON.parse(ledger.textContent) as unknown[][],
      revision: Number(revision.textContent),
      model: JSON.parse(model.textContent) as string | string[] | null,
      query: field?.value ?? null,
      expanded: field?.getAttribute('aria-expanded') ?? null,
      focused: field === document.activeElement
    };
  });
}

for (const { mode, editor, reaction, events, revision, model, query, expanded, focused } of observation.react) {
  test(`matches Select query callbacks for ${mode} / ${editor} / ${reaction}`, async ({ page }) => {
    const field = await edit(page, mode, editor, reaction);

    // Connected native blur has its own measured event order during teardown.
    const native = observation.native.find(entry =>
      entry.mode === mode && entry.editor === editor && entry.reaction === reaction);
    await expect.poll(() => snapshot(page)).toEqual({
      events: native?.events ?? events, revision, model, query, expanded, focused
    });
    if (query === null) {
      await expect(field).toHaveCount(0);
      await expect(page.locator('.ant-select-dropdown')).toHaveCount(0);
    }
  });
}

test('Select clear keeps the current listeners through a synchronous onValueChange', async ({ page }) => {
  await edit(page, 'multiple', 'default', 'clear-swap-on-value');

  await expect.poll(() => snapshot(page)).toEqual({
    events: [
      ['search', 0, 'draft'], ['open', 0, true], ['clear', 0],
      ['value', 0, [], []], ['change', 0, [], []], ['search', 0, '']
    ],
    revision: 1, model: [], query: '', expanded: 'true', focused: true
  });
});

test('a prevented native insertion leaves the closed selection and query untouched', async ({ page }) => {
  const field = await edit(page, 'single', 'default', 'type-cancel-beforeinput');

  await expect(field).toHaveValue('Alpha');
  await expect.poll(() => snapshot(page)).toEqual({
    events: [], revision: 0, model: 'alpha', query: 'Alpha', expanded: 'false', focused: true
  });
});

test('cancelling beforeinput at an ancestor also preserves the closed selection', async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener('beforeinput', event => {
      if (event.target instanceof HTMLInputElement && event.target.id === 'owner-editor') {
        event.preventDefault();
      }
    });
  });

  await edit(page, 'single', 'default', 'type-ordinary');

  await expect.poll(() => snapshot(page)).toEqual({
    events: [], revision: 0, model: 'alpha', query: 'Alpha', expanded: 'false', focused: true
  });
});

for (const mode of ['single', 'multiple', 'tags']) {
  test(`Select keeps controlled search ownership through selection and close in ${mode}`, async ({
    page
  }) => {
    await page.goto(`/select-query-owner.html?mode=${mode}&reaction=controlled-choice`);
    const editor = page.locator('#owner-editor');
    const suffix = page.locator('.ant-select-suffix');
    const alpha = { value: 'alpha', label: 'Alpha', marker: 0 };
    const beta = { value: 'beta', label: 'Beta', marker: 0 };
    const single = mode === 'single';
    const model = single ? 'beta' : ['alpha', 'beta'];
    const selection = [
      ['search', 0, 'be'], ['open', 0, true],
      ['change', 0, model, single ? beta : [alpha, beta]], ['select', 0, 'beta', beta]
    ];
    await editor.focus();
    await page.keyboard.insertText('be');

    await page.locator('.ant-select-item-option').filter({ hasText: 'Beta' }).click();
    await drainSelectSurface(page);

    if (!single) {
      await expect.poll(() => snapshot(page)).toEqual({
        events: selection, revision: 0, model, query: 'be', expanded: 'true', focused: true
      });
      await editor.press('Escape');
      await drainSelectSurface(page);
    }

    // A local searchValue owner keeps its text on close, even while the editor shows a label.
    await expect(suffix).toHaveText(JSON.stringify(['be', false, true]));
    await expect.poll(() => snapshot(page)).toEqual({
      events: [...selection, ['open', 0, false]], revision: 0, model,
      query: single ? 'Beta' : mode === 'tags' ? 'be' : '', expanded: 'false', focused: true
    });
  });
}

for (const timing of ['same task', 'settled']) {
  test(`Select tags keeps the active raw option after Escape and Enter in ${timing} input`,
    async ({ page }) => {
      await page.goto('/select-query-owner.html?mode=tags&reaction=tag-metadata');
      const editor = page.locator('#owner-editor');
      const suffix = page.locator('.ant-select-suffix');
      const raw = '  novel  ';
      await editor.focus();
      await page.keyboard.insertText(raw);
      await expect(suffix).toHaveText(JSON.stringify([raw, true, true]));

      if (timing === 'same task') {
        await editor.evaluate(node => {
          for (const key of ['Escape', 'Enter']) {
            for (const type of ['keydown', 'keyup']) {
              const event = new KeyboardEvent(type, { key, code: key, bubbles: true, cancelable: true });
              node.dispatchEvent(event);
            }
          }
        });
      }
      else {
        await editor.press('Escape');
        await drainSelectSurface(page);
        await expect(suffix).toHaveText(JSON.stringify([raw, false, true]));
        await editor.press('Enter');
      }
      await drainSelectSurface(page);

      await expect(suffix).toHaveText(JSON.stringify(['', true, true]));
      await expect.poll(() => snapshot(page)).toEqual({
        events: [
          ['search', 0, raw], ['open', 0, true], ['open', 0, false], ['open', 0, true],
          ['change', 0, [raw], [{}]], ['select', 0, raw, {}]
        ],
        revision: 0, model: [raw], query: '', expanded: 'true', focused: true
      });
    });
}
