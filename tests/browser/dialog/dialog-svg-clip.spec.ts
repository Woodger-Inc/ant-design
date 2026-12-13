import { readModalClipPaint } from '../fixtures/modal-ancestor-clip-cases';
import { expect, test } from '../test';

const scenes = [
  {
    component: 'Drawer',
    url: '/?fixture=drawer-portal&sample=ancestor-svg-perspective',
    viewport: { width: 1300, height: 1000 },
    clip: '#drawer-portal-clip',
    opener: 'Open portal Drawer',
    editor: 'Drawer draft'
  },
  {
    component: 'Modal',
    url: '/modal-layout.html?profile=local-clip-svg-instance-ellipse',
    viewport: { width: 1200, height: 780 },
    clip: '#local-modal-clip',
    opener: 'Open local Modal',
    editor: 'Local draft'
  }
];

for (const scene of scenes) {
  test(`${scene.component} projects SVG text paint and native mask clicks through perspective`,
    async ({ page }) => {
      await page.setViewportSize(scene.viewport);
      await page.goto(scene.url);
      await page.addStyleTag({ content: 'html,body,main{background:#fff!important}' });
      const clip = page.locator(scene.clip);
      await clip.evaluate((node: SVGClipPathElement) => {
        const svg = node.ownerSVGElement;
        if (!svg) throw new Error('Missing SVG viewport');
        svg.removeAttribute('style');
        svg.removeAttribute('viewBox');
        svg.setAttribute('width', '0');
        svg.setAttribute('height', '0');
        node.setAttribute('clipPathUnits', 'userSpaceOnUse');
        node.removeAttribute('transform');
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', '97');
        text.setAttribute('y', '210');
        text.setAttribute('font-size', '150px');
        text.textContent = 'Drawer';
        node.replaceChildren(text);
      });

      const opener = page.getByRole('button', { name: scene.opener });
      await opener.click();
      const editor = page.getByRole('textbox', { name: scene.editor });
      await editor.fill('Keep this draft');
      await editor.evaluate((node: HTMLInputElement) => node.setSelectionRange(1, 4));

      // Pinned React 6.6.8 coordinates. The glyph ink and Chromium hit area differ.
      await page.mouse.click(234, 247);
      await expect(editor).toBeFocused();
      await expect(editor).toHaveValue('Keep this draft');
      expect(await editor.evaluate((node: HTMLInputElement) =>
        [node.selectionStart, node.selectionEnd])).toEqual([1, 4]);

      const paint = () => readModalClipPaint(page, [[234, 247], [268, 260], [294, 260]]);
      await expect.poll(paint).toEqual(['outside', 'mask', 'outside']);
      const text = clip.locator('text');
      await text.evaluate(node => node.setAttribute('x', '140'));
      await expect.poll(paint).toEqual(['outside', 'outside', 'outside']);
      await text.evaluate(node => node.setAttribute('x', '97'));
      await expect.poll(paint).toEqual(['outside', 'mask', 'outside']);

      await clip.evaluate(node => {
        const shape = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        shape.setAttribute('x', '135');
        shape.setAttribute('y', '132');
        shape.setAttribute('width', '25');
        shape.setAttribute('height', '25');
        node.append(shape);
      });
      await expect.poll(paint).toEqual(['outside', 'mask', 'mask']);

      await page.mouse.click(250, 165);
      await expect(editor).toBeHidden();
      await expect(opener).toBeFocused();
    });
}

for (const scene of scenes) {
  for (const units of ['userSpaceOnUse', 'objectBoundingBox']) {
    test(`${scene.component} clips its projected mask to an external ${units} SVG`,
      async ({ page }) => {
        await page.setViewportSize(scene.viewport);
        const dimensions = units === 'userSpaceOnUse'
          ? 'x="97" width="422" height="290"'
          : 'x=".15" width=".65" height="1"';
        await page.route('**/dialog-clip.svg', route => route.fulfill({
          contentType: 'image/svg+xml',
          body: `<svg xmlns="http://www.w3.org/2000/svg">
            <clipPath id="shape" clipPathUnits="${units}"><rect ${dimensions}/></clipPath>
          </svg>`
        }));
        await page.goto(scene.url);
        await page.addStyleTag({ content: 'html,body,main{background:#fff!important}' });
        const frame = page.locator('.drawer-portal-frame, #local-modal-frame');
        await frame.evaluate((node: HTMLElement) => {
          node.style.clipPath = 'url("/dialog-clip.svg#shape")';
        });

        const opener = page.getByRole('button', { name: scene.opener });
        await opener.click();
        const editor = page.getByRole('textbox', { name: scene.editor });
        await editor.focus();
        const points = [[234, 247], [268, 260], [294, 260], [250, 165]] as const;
        await expect.poll(() => readModalClipPaint(page, points))
          .toEqual(['outside', 'mask', 'mask', 'mask']);

        await page.mouse.click(234, 247);
        await expect(editor).toBeFocused();
        await page.mouse.click(250, 165);
        await expect(editor).toBeHidden();
        await expect(opener).toBeFocused();
      });
  }
}
