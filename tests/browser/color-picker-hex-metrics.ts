// The React theme and prefix recordings use the proportional trigger font for #1677FF.
// Measure the two fonts independently of the picker and preserve the recorded box around the text.
import type { Page } from '@playwright/test';

interface TriggerMetrics {
  root: Record<string, string>;
  text: Record<string, string>;
}

/** Update only the font-dependent expectations in a private copy of a trigger recording. */
export async function applyHexFontMetrics(page: Page, expected: TriggerMetrics) {
  const { root, text } = expected;
  const metrics = await page.evaluate(({ root, text }) => {
    const probe = document.createElement('span');
    probe.style.position = 'fixed';
    probe.style.visibility = 'hidden';
    probe.style.whiteSpace = 'nowrap';
    probe.style.lineHeight = 'normal';
    probe.textContent = '#1677FF';
    document.body.append(probe);

    try {
      probe.style.fontFamily = root['font-family'];
      probe.style.fontSize = root['font-size'];
      const lineHeight = getComputedStyle(probe).height;

      probe.style.fontFamily = text['font-family'];
      probe.style.fontSize = text['font-size'];
      const originalWidth = probe.getBoundingClientRect().width;
      // These fixtures have whole-pixel swatches, borders and spacing. CSSOM rounds the total.
      const surrounding = parseFloat(root.width) - originalWidth;
      const fixedWidth = Math.round(surrounding);
      if (Math.abs(fixedWidth - surrounding) > 0.001) {
        throw new Error(`Unexpected space around the recorded HEX label: ${surrounding}px`);
      }

      probe.style.fontFamily = 'var(--ant-font-family-code)';
      const codeWidth = probe.getBoundingClientRect().width;
      probe.style.width = `${fixedWidth + codeWidth}px`;
      const { width, fontFamily } = getComputedStyle(probe);
      return { width, fontFamily, lineHeight };
    }
    finally {
      probe.remove();
    }
  }, { root, text });

  root.width = metrics.width;
  text['font-family'] = metrics.fontFamily;
  if (text['line-height'] === 'normal') text['line-height'] = metrics.lineHeight;
}
