import type { Page } from '@playwright/test';
import { expect, test } from '../test';
import { openFindings } from './open-findings';
import { scan } from './scan';
import { groups, overlays } from './scenarios';

// Keep the visible month and the set of adjacent dates stable across runs.
const today = new Date('2025-03-15T12:00:00Z');
type Theme = 'light' | 'dark';
type Report = Awaited<ReturnType<typeof scan>>;

async function openExamples(page: Page, group: string, theme: Theme) {
  await page.clock.setFixedTime(today);
  await page.goto(`/accessibility/?group=${group}&theme=${theme}`);
  const examples = page.locator('#examples');
  await expect(examples).toHaveCSS(
    'background-color',
    theme === 'dark' ? 'rgb(20, 20, 20)' : 'rgb(255, 255, 255)'
  );
}

async function check(scenario: string, theme: Theme, report: Report) {
  await test.info().attach('axe', {
    contentType: 'application/json',
    body: JSON.stringify(report, null, 2)
  });

  expect(report.passed.length).toBeGreaterThan(0);
  const { violations, incomplete } = report;
  test.info().annotations.push({
    type: 'axe',
    description: `${violations.length} flagged nodes, ${incomplete.length} need manual checks`
  });

  if (process.env.WCAG_STRICT === '1') {
    expect(violations).toEqual([]);
    return;
  }

  // Compare every affected part independently. A fix must retire its recorded finding.
  const actual: Record<string, number> = {};
  for (const { rule, example, part } of violations) {
    const key = `${rule} ${example} ${part}`;
    actual[key] = (actual[key] ?? 0) + 1;
  }

  const expected: Record<string, number> = {};
  for (const [key, counts] of Object.entries(openFindings[scenario] ?? {})) {
    if (counts[theme]) expected[key] = counts[theme];
  }
  expect(actual, `${scenario} in ${theme}. See the axe attachment for the affected nodes.`)
    .toEqual(expected);
}

for (const theme of ['light', 'dark'] as const) {
  for (const [group, names] of Object.entries(groups)) {
    test(`${group} in ${theme} theme`, async ({ page }) => {
      await openExamples(page, group, theme);
      const examples = page.locator('[data-example]');
      await expect(examples).toHaveCount(names.length);

      const rendered = await examples.evaluateAll(nodes => nodes
        .filter(node => node.childElementCount > 0)
        .map(node => node.getAttribute('data-example')));
      expect(rendered).toEqual(names);

      const report = await scan(page);
      await check(group, theme, report);
    });
  }

  for (const { group, name, trigger, surface, action } of overlays) {
    test(`open ${name} in ${theme} theme`, async ({ page }) => {
      await openExamples(page, group, theme);
      const control = page.locator(trigger);
      const popup = page.locator(surface);
      await expect(control).toBeVisible();
      await expect(popup).not.toBeVisible();

      if (action === 'focus') {
        await control.focus();
      }
      else {
        await control.click();
      }

      await expect(popup).toBeVisible();
      const report = await scan(page, popup);
      await check(`open-${name}`, theme, report);
    });
  }
}
