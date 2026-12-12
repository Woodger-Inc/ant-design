import type { Page } from '@playwright/test';
import { expect, test } from '../test';
import { drainSelectSurface } from '../select-surface-driver';

/** Change the owner without moving focus to a button before the editor is replaced. */
async function act(page: Page, id: string) {
  await page.locator('#' + id).dispatchEvent('click');
  await drainSelectSurface(page);
}

/** Checks that the public focus method follows the physical editor through the composite ref. */
async function focusEditor(page: Page, tag: 'INPUT' | 'TEXTAREA') {
  await expect(page.locator('#refs')).toHaveText(JSON.stringify([true, 'DIV', tag, true]));
  await act(page, 'focus');
  await expect(page.locator('#editor')).toBeFocused();
}

for (const mode of ['auto', 'multiple', 'tags']) {
  for (const origin of ['builtin', 'custom']) {
    test(`Replacing a focused ${origin} ${mode} editor preserves its query without committing a tag`,
      async ({ page }) => {
        await page.goto(`/?fixture=choice-editor-replacement&mode=${mode}&${origin}`);
        const editor = page.locator('#editor');
        const ledger = page.locator('#events');
        const auto = mode === 'auto';
        const query = auto ? 'alpha' : 'x';
        const events: unknown[][] = auto ? [['change', query]] : [];
        events.push(['search', query], ['open', true]);
        await focusEditor(page, 'INPUT');
        const original = await editor.elementHandle();
        await page.keyboard.insertText(query);
        await expect(ledger).toHaveText(JSON.stringify(events));

        await act(page, 'toggle');

        expect(await original?.evaluate(node => node.isConnected)).toBe(false);
        await expect(editor).toHaveValue(query);
        await expect(ledger).toHaveText(JSON.stringify(events));
        await focusEditor(page, 'TEXTAREA');

        if (auto) {
          await page.keyboard.insertText('z');
          events.push(['change', 'zalpha'], ['search', 'zalpha'], ['open', true]);
          await expect(editor).toHaveValue('zalpha');
          await act(page, 'clear');
          await expect(editor).toHaveValue('');
        }
        else {
          // The measured tags stay mounted with zero opacity while the summary is shown.
          const visible = page.locator('[data-select-tag]:not([inert])');
          const summary = page.locator('[data-select-rest]:not([inert])');
          const remove = visible.getByRole('button');
          await expect(visible).toHaveText(['Alpha']);
          await expect(summary).toHaveText('+ 2 ...');
          await expect(page.locator('[data-select-tag][inert]')).toHaveCount(2);
          await expect(remove).toHaveCount(1);
          await remove.click();
          events.push(['change', ['beta', 'gamma']], ['deselect', 'alpha']);
          await expect(visible).toHaveText(['Beta']);
          await expect(summary).toHaveText('+ 1 ...');
          await expect(editor).toHaveValue(query);
        }
        await expect(editor).toBeFocused();
        await expect(ledger).toHaveText(JSON.stringify(events));

        await act(page, 'toggle');

        await expect(editor).toHaveValue(auto ? '' : query);
        await expect(page.locator('#refs')).toHaveText('[true,"DIV","INPUT",true]');
        await expect(ledger).toHaveText(JSON.stringify(events));

        await act(page, 'remove');

        await expect(editor).toHaveCount(0);
        await expect(page.locator('#refs')).toHaveText('[false,null,null,false]');
        await expect(ledger).toHaveText(JSON.stringify(events));
      });
  }
}
