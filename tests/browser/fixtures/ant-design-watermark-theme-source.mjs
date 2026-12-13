// Render the public React controls on an isolated page with the same installed
// fonts as the Svelte fixture. No network requests or package installs are needed.
import { existsSync } from 'node:fs';
import { antDesignReactReference, loadAntDesignReactScripts } from './ant-design-react-source.mjs';
import { readWatermarkImages, snapshotWatermarkTheme, traceWatermarkTheme }
  from '../watermark-theme-metrics.ts';

let scripts;

/** Reconstruct the recorded providers directly from public React props. */
function mountWatermarks(config) {
  const { createElement: h } = React;
  const { ConfigProvider, Watermark, theme } = antd;

  /** Keep explicit undefined fields distinct from missing tokens. */
  function tokenValue([key, value]) {
    return [key, value?.$type === 'undefined' ? undefined : value];
  }

  const tokens = Object.fromEntries(Object.entries(config.token ?? {}).map(tokenValue));
  const outer = {
    ...config,
    token: { motion: false, ...tokens },
    algorithm: config.algorithm?.map(name => theme[name])
  };

  /** Each scope has independent text so its Canvas calls can be identified. */
  function control(id) {
    const explicit = id === 'explicit';
    const content = id === 'lines' ? [
      'lines:Inherited',
      { text: 'lines:Explicit', font: { fontSize: 12, color: '#389e0d', fontStyle: 'italic' } },
      { text: 'lines:Undefined', font: { fontSize: undefined, color: undefined } }
    ] : `${id}:Text`;
    const style = { width: 320, height: 120 };
    if (id === 'css') {
      Object.assign(style, {
        '--ant-color-fill': '#ff0000',
        '--ant-font-size-lg': '50px',
        '--ant-z-index-popup-base': '6000'
      });
    }
    const props = {
      className: 'theme-watermark', style, content,
      zIndex: explicit ? 77 : undefined,
      font: explicit ? {
        color: '#c41d7f', fontSize: 20, fontFamily: 'serif', fontWeight: 700, textAlign: 'left'
      } : undefined
    };
    return h('div', { 'data-watermark-theme': id },
      h(Watermark, props, h('input', { defaultValue: 'Draft' })));
  }

  /** Preserve the nested, reset and sibling inheritance boundaries. */
  function provider(theme, ...children) {
    return h(ConfigProvider, { theme }, ...children);
  }

  const group = provider(outer,
    control('normal'), control('explicit'), control('lines'), control('css'),
    provider({ token: { fontSizeLG: 14 } }, control('nested')),
    provider({ inherit: false, token: { motion: false, colorFill: '#fa8c16' } }, control('reset'))
  );
  const sibling = { cssVar: {}, token: { motion: false, fontSizeLG: 18, colorFill: '#13c2c2' } };
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(h(React.Fragment, null, group,
    provider(sibling, control('sibling')),
    provider({ cssVar: {}, token: { motion: false } }, control('outside'))
  ));
}

/** Leave the frozen reference in place without a cache. Invalid builds fail verification. */
export async function measureWatermarkSource(context, config) {
  const cached = antDesignReactReference.archives.every(({ name }) =>
    existsSync(`.upstream/artifacts/${name}`));
  if (!cached) {
    return undefined;
  }

  scripts ??= loadAntDesignReactScripts();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  try {
    await page.setContent('<!doctype html><div id="root"></div>');
    for (const content of scripts) await page.addScriptTag({ content });
    await page.evaluate(traceWatermarkTheme);
    await page.evaluate(mountWatermarks, config);
    await page.waitForFunction(() =>
      document.querySelectorAll('.theme-watermark > div[style*="background-image"]').length === 8);

    const result = {
      metrics: await page.evaluate(snapshotWatermarkTheme),
      images: await page.evaluate(readWatermarkImages)
    };
    if (errors.length) {
      throw new AggregateError(errors, 'React Watermark rendering failed');
    }
    return result;
  }
  finally {
    await page.close();
  }
}
