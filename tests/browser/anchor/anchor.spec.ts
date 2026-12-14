import type { Locator } from '@playwright/test';
import { test, expect } from '../test';

// Compare horizontal edges independently of the bar's position on the page and RTL scrollLeft.
async function expectLinkInStrip(link: Locator, strip: Locator) {
  await expect.poll(async () => {
    const bar = await strip.boundingBox();
    const title = await link.boundingBox();
    if (!bar || !title) {
      return false;
    }

    return title.x >= bar.x - 1 && title.x + title.width <= bar.x + bar.width + 1;
  }).toBe(true);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/?fixture=anchor');

  await expect(page.locator('#fixture-anchor')).toBeVisible();
});

test(
  'Anchor tracks the nearest eligible section and honors per-link scroll offsets',
  async ({ page }) => {
    const root = page.locator('#fixture-anchor');
    const second = root.getByRole('link', { name: 'Second section', exact: true });

    await expect(root.getByRole('link', { name: 'First section', exact: true }))
      .toHaveClass(/-title-active/);

    await second.click();

    await expect(second).toBeFocused();
    await expect(second).toHaveClass(/-title-active/);

    await expect.poll(() => page.locator('#anchor-scroll').evaluate(node => node.scrollTop))
      .toBe(310);

    await expect(page).toHaveURL(/#anchor-two$/);
    await expect(page.getByLabel('Anchor clicked', { exact: true })).toHaveText('#anchor-two');

    const before = await page.getByLabel('Anchor changes', { exact: true }).textContent();

    await page.locator('#anchor-scroll').evaluate(node => node.dispatchEvent(new Event('scroll')));

    await expect(page.getByLabel('Anchor changes', { exact: true })).toHaveText(before!);

    await page.locator('#anchor-scroll').evaluate(node => { node.scrollTop = 525; });

    await expect(root.getByRole('link', { name: 'Third section', exact: true }))
      .toHaveClass(/-title-active/);
    await expect(root.locator('.anchor-custom-item')).toHaveCount(5);
    await expect(second).toHaveCSS('font-weight', '500');
  }
);

test(
  'Anchor preventDefault cancels history while preserving scroll and raw callbacks with mapped highlighting',
  async ({ page }) => {
    await page.getByLabel('Prevent Anchor history', { exact: true }).check();
    await page.getByLabel('Map Anchor highlight', { exact: true }).check();

    const initial = page.url();
    const root = page.locator('#fixture-anchor');

    await root.getByRole('link', { name: 'Second section', exact: true }).click();

    await expect.poll(() => page.locator('#anchor-scroll').evaluate(node => node.scrollTop))
      .toBe(310);

    expect(page.url()).toBe(initial);
    await expect(root.getByRole('link', { name: 'Third section', exact: true }))
      .toHaveClass(/-title-active/);
    await expect(page.getByLabel('Anchor changes', { exact: true })).toContainText('#anchor-two');

    await root.getByRole('link', { name: 'Third section', exact: true }).click();

    await expect.poll(() => page.locator('#anchor-scroll').evaluate(node => node.scrollTop))
      .toBe(520);

    const changes = JSON.parse(
      (await page.getByLabel('Anchor changes', { exact: true }).textContent())!
    ) as string[];

    expect(changes.at(-1)).toBe('#anchor-three');
  }
);

test(
  'Anchor supports replace history, raw fragments with spaces and native Enter activation',
  async ({ page }) => {
    await page.getByLabel('Replace Anchor history', { exact: true }).check();

    const length = await page.evaluate(() => history.length);
    const link = page.locator('#fixture-anchor').getByRole(
      'link',
      { name: 'Section with space', exact: true }
    );

    await link.focus();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/#anchor%20space$/);
    expect(await page.evaluate(() => history.length)).toBe(length);

    await expect.poll(() => page.locator('#anchor-scroll').evaluate(node => node.scrollTop))
      .toBe(700);

    await expect(link).toBeFocused();
  }
);

test(
  'Anchor cancels superseded animations and retains the final target after rapid clicks',
  async ({ page }) => {
    await page.locator('#fixture-anchor').evaluate(node => {
      const links = [...node.querySelectorAll<HTMLAnchorElement>('a')];
      links[2].click();
      links[3].click();
      links[2].click();
      links[2].click();
    });

    await expect.poll(() => page.locator('#anchor-scroll').evaluate(node => node.scrollTop))
      .toBe(310);

    await expect(page.locator('#fixture-anchor .ant-anchor-link-title-active'))
      .toHaveText('Second section');

    await page.getByLabel('Mount Anchor', { exact: true }).uncheck();

    const before = await page.getByLabel('Anchor changes', { exact: true }).textContent();

    await page.locator('#anchor-scroll').evaluate(node => { node.scrollTop = 600; });

    await expect(page.locator('#fixture-anchor')).toHaveCount(0);
    await expect(page.getByLabel('Anchor changes', { exact: true })).toHaveText(before!);
  }
);

test('mounting a horizontal Anchor below the fold keeps the page in place', async ({ page }) => {
  const mount = page.getByLabel('Mount Anchor', { exact: true });
  await mount.uncheck();
  await page.getByLabel('Horizontal Anchor', { exact: true }).check();
  await page.locator('#anchor-fixture').evaluate(node => {
    node.style.marginTop = '150vh';
  });

  // A Playwright click would scroll the offscreen checkbox into view before mounting.
  await mount.dispatchEvent('click');

  const root = page.locator('#fixture-anchor');
  await expect(root.locator('.ant-anchor-link-title-active')).toHaveText('First section');
  await expect(root.locator('.ant-anchor-ink')).toHaveAttribute('style', /width:\s*[1-9]/);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(root).not.toBeInViewport();
});

for (const direction of ['ltr', 'rtl']) {
  test(`active link reveal only scrolls the horizontal Anchor in ${direction}`, async ({ page }) => {
    await page.getByLabel('Right to left', { exact: true }).setChecked(direction === 'rtl');
    await page.getByLabel('Horizontal Anchor', { exact: true }).check();

    const panel = page.locator('#anchor-fixture');
    await panel.evaluate(node => {
      node.style.marginTop = '150vh';
      node.style.height = '120px';
      node.style.overflow = 'auto';
      node.scrollTop = 20;
      window.scrollTo(0, 100);
    });
    const root = page.locator('#fixture-anchor');
    const last = root.getByRole('link', { name: 'Section with space', exact: true });

    await page.locator('#anchor-scroll').evaluate(node => { node.scrollTop = 700; });

    await expect(last).toHaveClass(/-title-active/);
    await expectLinkInStrip(last, root.locator('.ant-anchor'));
    expect(await panel.evaluate(node => node.scrollTop)).toBe(20);
    expect(await page.evaluate(() => window.scrollY)).toBe(100);
  });
}

test('horizontal Anchor respects link scroll margins under scaling', async ({ page }) => {
  await page.getByLabel('Horizontal Anchor', { exact: true }).check();
  const bar = page.locator('#fixture-anchor .ant-anchor');
  const third = bar.getByRole('link', { name: 'Third section', exact: true });
  await bar.evaluate(node => { node.style.transform = 'scale(0.75)'; });
  await third.evaluate(node => { node.style.scrollMarginRight = '16px'; });

  await page.locator('#anchor-scroll').evaluate(node => { node.scrollTop = 525; });

  await expect(third).toHaveClass(/-title-active/);
  await expect.poll(async () => {
    const right = await bar.evaluate(node => node.getBoundingClientRect().right);
    const edge = await third.evaluate(node => node.getBoundingClientRect().right);

    return right - edge;
  }).toBeCloseTo(12, 0);
});

test(
  'Anchor horizontal mode excludes nested links, reveals LTR links and positions its indicator in RTL',
  async ({ page }) => {
    await page.getByLabel('Horizontal Anchor', { exact: true }).check();

    const root = page.locator('#fixture-anchor');

    await expect(root.getByRole('link', { name: 'Nested section', exact: true })).toHaveCount(0);

    await page.locator('#anchor-scroll').evaluate(node => { node.scrollTop = 700; });

    const link = root.getByRole('link', { name: 'Section with space', exact: true });

    await expect(link).toHaveClass(/-title-active/);

    await expectLinkInStrip(link, root);
    await page.getByLabel('Right to left', { exact: true }).check();

    await expect(root).toHaveCSS('direction', 'rtl');

    await page.locator('#anchor-scroll').evaluate(node => { node.scrollTop = 0; });

    await expect(root.getByRole('link', { name: 'First section', exact: true }))
      .toHaveClass(/-title-active/);

    await page.locator('#anchor-scroll').evaluate(node => { node.scrollTop = 700; });

    await expect(link).toHaveClass(/-title-active/);

    await expect.poll(
      async () =>
        Math.abs(
          (await root.locator('.ant-anchor-ink').boundingBox())!.width
          - (await link.boundingBox())!.width
        )
    )
      .toBeLessThan(0.6);
  }
);

test(
  'Anchor uses Affix against its custom container without cloning native links',
  async ({ page }) => {
    await page.getByLabel('Affixed Anchor', { exact: true }).check();

    const root = page.locator('#fixture-anchor');

    await expect(root.locator('..')).toHaveClass(/ant-affix/);
    await expect(root.getByRole('link', { name: 'Second section', exact: true })).toHaveCount(1);

    await root.getByRole('link', { name: 'Second section', exact: true }).click();

    await expect.poll(() => page.locator('#anchor-scroll').evaluate(node => node.scrollTop))
      .toBe(310);
  }
);
