// Capture the published React controls in two independent documents before updating the comparison.
import { strict as assert } from 'node:assert';
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { readUpgradeControls } from '../config-provider/upgrade-controls-metrics.ts';
import {
  currentAntDesignReactReference as reference, loadAntDesignReactScripts
} from './ant-design-react-source.mjs';

// Render the same public options and content as UpgradeControls.svelte.
function renderControls() {
  const { React, ReactDOM, antd } = window;
  const { createElement: h } = React;
  const {
    Alert, Button, Checkbox, ConfigProvider, Divider, Input, Radio, Slider, Statistic, Steps, Tag,
    Timeline, Typography
  } = antd;
  const config = {
    variant: 'filled', divider: { variant: 'dotted' },
    theme: { components: { Alert: { borderRadius: 19, containerBorderRadius: 0 } } },
    input: { allowClear: { tabIndex: -1, label: 'Remove' } },
    locale: { Input: { otpCell: 'Cell ${index}/${total}' } }
  };
  // Confirm that group callbacks can provide all four semantic slots.
  const slots = name => () => ({
    root: name + '-group', item: name + '-item', itemIcon: name + '-icon', itemLabel: name + '-label'
  });
  const root = ReactDOM.createRoot(document.getElementById('root'));
  ReactDOM.flushSync(() => root.render(h(ConfigProvider, config,
    h(Button, { href: '/doc', tabIndex: 3 }, 'A'),
    h(Alert, { title: 'Message' }), h(Tag, null, 'Tag'), h(Divider),
    h(Timeline, { items: [{ content: 'Story' }] }),
    h('div', { id: 'steps' }, h(Steps, {
      variant: 'outlined', items: [{ title: 'Step', icon: 0 }]
    })),
    h('div', { id: 'affixes' }, h(Input, {
      prefix: 0, suffix: 0, defaultValue: 'x', allowClear: { tabIndex: 0, clearIcon: 0 }
    })),
    h('div', { id: 'disabled-clear' }, h(Input, {
      allowClear: { disabled: true }, defaultValue: 'kept'
    })),
    h(Input.OTP, { length: 2, status: 'error' }),
    h(Checkbox.Group, { options: ['Blue'], classNames: slots('choices') }),
    h(Radio.Group, { options: ['Red'], classNames: slots('modes') }),
    h(Typography.Text, { shimmer: { duration: [1.5, 0.5] } }, 'Wait'),
    h(Statistic, { value: 1e-7, precision: 8 }),
    h(Slider, { range: true, defaultValue: [5, 10], ariaDescribedByForHandle: ['low', 'high'] })
  )));
}

// Each page gets a fresh provider, locale and style cache.
async function capture(browser, scripts) {
  const page = await browser.newPage({ locale: reference.locale, timezoneId: reference.timeZone });
  try {
    await page.setContent('<div id="root"></div>');
    for (const content of scripts) await page.addScriptTag({ content });

    assert.equal(await page.evaluate(() => window.antd.version), reference.version);
    await page.evaluate(renderControls);
    return await page.evaluate(readUpgradeControls);
  }
  finally {
    await page.close();
  }
}

const output = process.argv[2];
assert.ok(output, 'Pass the reference output path');
const scripts = loadAntDesignReactScripts(reference);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
  args: process.platform === 'linux' ? ['--enable-gpu', '--use-angle=vulkan'] : ['--enable-gpu']
});
try {
  const metrics = await capture(browser, scripts);
  assert.deepEqual(await capture(browser, scripts), metrics);
  writeFileSync(output, JSON.stringify({ reference, metrics }, null, 2) + '\n');
}
finally {
  await browser.close();
}
