import source from '../../reference/ant-design-splitter-content.json' with { type: 'json' };
import { expect, test } from '../test';
import { observeSplitterContent } from './splitter-content-driver';

const { version: _version, revision: _revision, ...expected } = source;

for (const source of ['panels', 'items']) {
  test(`Splitter renders composed ${source} and icons through collapse and restore`, async ({ page }) => {
    await page.goto(`/?fixture=splitter-panels&composed&source=${source}`);

    const labels = { start: 'Переключить начальную панель', end: 'Переключить конечную панель' };
    expect(await observeSplitterContent(page, labels)).toEqual(expected);
  });
}
