import { mkdtemp, rm } from 'node:fs/promises';
import { createServer as createHttpServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { createServer, type ViteDevServer } from 'vite';
import { expect, test } from '../test';

for (const move of [false, true]) {
  const name = move
    ? 'Drawer can replace its host in afterOpenChange during strict hydration'
    : 'Drawer hydrates and moves its nonmodal panel without taking focus';
  test(name, async ({ page }) => {
    const cache = new URL('../../../.upstream/artifacts/drawer-focus-hydration-', import.meta.url);
    const cacheDir = await mkdtemp(fileURLToPath(cache));
    let server: ViteDevServer | undefined;
    try {
      server = await createServer({
        configFile: fileURLToPath(new URL('../vite.config.ts', import.meta.url)),
        server: { middlewareMode: true, hmr: { server: createHttpServer() }, watch: null },
        appType: 'custom',
        cacheDir
      });
      const entry = new URL('../fixtures/drawer-focus-hydration.server.ts', import.meta.url);
      const { renderFocusDrawer } = await server.ssrLoadModule(fileURLToPath(entry));
      const { body, head } = renderFocusDrawer(move);
      await page.goto(`/select-components-hydration.html?drawer-focus${move ? '&move' : ''}`);
      await page.addScriptTag({ type: 'module', url: '/drawer-focus-hydration.client.ts' });
      const root = page.locator('#root');
      await expect(root).toHaveAttribute('data-hydration-ready', 'true');
      await root.evaluate((target, markup) => {
        document.head.insertAdjacentHTML('beforeend', markup.head);
        target.innerHTML = markup.body;
      }, { body, head });
      const input = page.locator('#a-last');
      const shell = page.locator('#a-root');
      const before = page.locator('#before');
      const original = await input.elementHandle();
      await expect(shell).toBeHidden();
      await before.focus();

      await root.dispatchEvent('hydrate-drawer-focus');

      await expect(root).toHaveAttribute('data-hydrated', 'true');
      const events = page.getByTestId('drawer-focus-events');
      const opened = ['settled', 'a', true];
      const openings = move ? [opened, opened] : [opened];
      if (move) {
        // A different host starts a fresh portal after the first panel has already opened.
        await expect(events).toHaveAttribute('data-opening-hosts', 'body,focus-host');
        await expect(page.locator('#focus-host > #a-root[open]')).toBeVisible();
        await expect.poll(() => shell.evaluate(node => node.contains(document.activeElement)))
          .toBe(true);
        await expect(input).toHaveValue('draft');
        expect(await original?.evaluate(node => [(node as HTMLInputElement).value, node.isConnected]))
          .toEqual(['edited', false]);
      }
      else {
        await expect(page.locator('body > #a-root[open]')).toBeVisible();
        await expect(before).toBeFocused();
      }
      expect(await input.evaluate((node, previous) => node === previous, original)).toBe(!move);
      await expect(events).toHaveText(JSON.stringify(openings));

      await page.keyboard.press('Escape');

      await expect(shell).toBeHidden();
      await expect(before).toBeFocused();
      await expect(events).toHaveText(JSON.stringify([
        ...openings, ['request', 'a'], ['settled', 'a', false]
      ]));
    }
    finally {
      await server?.close();
      await rm(cacheDir, { recursive: true, force: true });
    }
  });
}
