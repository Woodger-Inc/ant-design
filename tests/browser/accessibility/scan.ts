// Run the pinned axe engine in the browser so styles, portals and ARIA relationships are live.
// Return serializable evidence including inconclusive checks for manual review.
import type { Locator, Page } from '@playwright/test';
import axe from 'axe-core';

declare global {
  interface Window {
    axe: typeof axe;
  }
}

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const wcagRules = axe.getRules(tags).map(rule => rule.ruleId);

/** Allow Svelte to mount lazy content and finish finite transitions before sampling contrast. */
async function settle(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(requestAnimationFrame);

    const transitions = document.getAnimations().filter(animation => {
      const timing = animation.effect?.getComputedTiming();
      return animation.playState === 'running' && Number.isFinite(timing?.endTime);
    });
    await Promise.allSettled(transitions.map(animation => animation.finished));
  });
}

/** Scan the full document or a newly opened surface, including WCAG rules off by default. */
export async function scan(page: Page, scope?: Locator) {
  await settle(page);
  await page.addScriptTag({ content: axe.source });

  const element = scope ? await scope.elementHandle() : null;
  return page.evaluate(async ({ element, rules }) => {
    const result = await window.axe.run(element ?? document, {
      runOnly: { type: 'rule', values: rules },
      rules: Object.fromEntries(rules.map(id => [id, { enabled: true }])),
      elementRef: true
    });

    /** Preserve original selectors and messages even when several nodes share a component. */
    function findings(results: axe.Result[]) {
      return results.flatMap(rule => rule.nodes.map(node => {
        const target = node.element;
        const owner = target?.closest<HTMLElement>('[data-example]');
        const part = Array.from(target?.classList ?? []).find(
          name => name.startsWith('ant-') && !name.endsWith('-css-var')
        );

        return {
          rule: rule.id,
          example: owner?.dataset.example ?? (element ? 'popup' : 'page'),
          part: part ?? target?.localName,
          target: node.target,
          message: node.failureSummary,
          html: node.html,
          help: rule.helpUrl
        };
      }));
    }

    return {
      engine: result.testEngine,
      passed: result.passes.map(rule => rule.id),
      inapplicable: result.inapplicable.map(rule => rule.id),
      violations: findings(result.violations),
      incomplete: findings(result.incomplete)
    };
  }, { element, rules: wcagRules });
}
