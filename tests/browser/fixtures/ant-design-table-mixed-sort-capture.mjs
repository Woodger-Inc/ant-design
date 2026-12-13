// Replays the controlled profile where a column with a null order sits between two active sorters.
import { strict as assert } from 'node:assert';
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { currentAntDesignReactReference, loadAntDesignReactScripts } from './ant-design-react-source.mjs';
import source from './ant-design-table-sorter-reference.json' with { type: 'json' };

const { profile } = source.cases.find(entry => entry.profile.id === 'mixed-controlled');
const { viewport } = source.reference;
const { locale, timeZone } = currentAntDesignReactReference;

/** Mounts the original column definitions and records public sort actions. */
function mount({ rows, options }) {
  const { React, ReactDOM, antd } = window;
  const compare = {
    bucket: (a, b) => a.bucket.localeCompare(b.bucket),
    id: (a, b) => a.key - b.key,
    score: (a, b) => a.score - b.score
  };
  const columns = Object.entries(options).map(([key, { order, priority }]) => ({
    key, title: key, dataIndex: key === 'id' ? 'key' : key,
    className: 'fixture-col-' + key,
    sortOrder: order,
    sorter: priority === undefined ? compare[key] : { compare: compare[key], multiple: priority }
  }));
  window.events = [];
  const root = ReactDOM.createRoot(document.querySelector('main'));
  ReactDOM.flushSync(() => root.render(React.createElement(antd.Table, {
    columns, dataSource: rows, pagination: false, size: 'small',
    onChange(_pagination, _filters, sorter, { action, currentDataSource }) {
      const criteria = Array.isArray(sorter) ? sorter : [sorter];
      window.events.push({
        action,
        sorters: criteria.map(({ columnKey, order }) => ({ columnKey, order })),
        rows: currentDataSource.map(row => row.key)
      });
    }
  })));
}

/** Reads the same visible controls and rows as the public package test. */
function snapshot() {
  return {
    headings: Array.from(document.querySelectorAll('thead th'), node => ({
      key: [...node.classList].find(name => name.startsWith('fixture-col-'))?.slice(12),
      order: node.getAttribute('aria-sort'),
      arrows: ['up', 'down'].filter(dir => node.querySelector('.ant-table-column-sorter-' + dir)),
      icon: node.querySelector('[data-sort-icon]')?.getAttribute('data-sort-icon') ?? null
    })),
    rows: Array.from(document.querySelectorAll('tbody tr[data-row-key]'), row => Number(row.dataset.rowKey)),
    events: window.events
  };
}

/** Repeats the source actions on a fresh table, including the initially inactive single column. */
async function capture(browser, scripts) {
  const page = await browser.newPage({ viewport, locale, timezoneId: timeZone });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (['error', 'warning'].includes(message.type())) errors.push(message.text());
  });

  try {
    await page.setContent('<main></main>');
    for (const content of scripts) await page.addScriptTag({ content });
    assert.equal(await page.evaluate(() => antd.version), currentAntDesignReactReference.version);

    await page.evaluate(mount, { rows: source.rows, options: profile.options });
    const states = [{ action: null, state: await page.evaluate(snapshot) }];
    for (const action of profile.actions) {
      await page.locator('th.fixture-col-' + action).click();
      states.push({ action, state: await page.evaluate(snapshot) });
    }

    assert.deepEqual(errors, []);
    return states;
  }
  finally {
    await page.close();
  }
}

const output = process.argv[2];
assert.ok(output, 'Pass the reference output path');
const scripts = loadAntDesignReactScripts(currentAntDesignReactReference);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: process.argv.slice(3)
});
try {
  const states = await capture(browser, scripts);
  assert.deepEqual(await capture(browser, scripts), states);
  const reference = { ...currentAntDesignReactReference, browser: browser.version(), viewport, repeat: 2 };
  writeFileSync(output, JSON.stringify({ reference, id: profile.id, states }, null, 2) + '\n');
}
finally {
  await browser.close();
}
