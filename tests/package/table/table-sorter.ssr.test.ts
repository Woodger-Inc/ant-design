import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import { Table, type TableColumn } from '@woodger/antd';
import registry, { current } from '../../porting-registry';
import Fixture from '../../browser/fixtures/TableSorterFixture.svelte';
import source from '../../browser/fixtures/ant-design-table-sorter-reference.json';
import mixed from '../../browser/table/ant-design-table-mixed-sort-6.7.3.json';

/** Reads the order set in the initial HTML. */
function rowKeys(body: string) {
  return Array.from(body.matchAll(/<tr\b[^>]* data-row-key="([^"]+)"/g), ([, key]) => Number(key));
}

/** Extracts only observable sort indicators from the headers. */
function headings(body: string) {
  return Array.from(body.matchAll(/<th\b([^>]*)>([\s\S]*?)<\/th>/g), ([, attrs, html]) => ({
    key: attrs.match(/fixture-col-([\w-]+)/)?.[1] ?? null,
    order: attrs.match(/aria-sort="([^"]+)"/)?.[1] ?? null,
    arrows: ['up', 'down'].filter(direction => html.includes(`-column-sorter-${direction}`)),
    icon: html.match(/data-sort-icon="([^"]+)"/)?.[1] ?? null
  }));
}

it('pins the independent sorter snapshots to the supported Ant Design archive', () => {
  const { version, revision, archiveSha256 } = registry.upstream;
  expect(source.reference).toMatchObject({ version, revision, archiveSha256, repeat: 2 });
  expect(source.cases).toHaveLength(15);
  expect(source.cases.reduce((count, entry) => count + entry.states.length, 0)).toBe(63);
  expect(mixed.reference).toMatchObject({
    version: current.upstream.version, revision: current.upstream.revision, repeat: 2
  });
  expect(mixed.reference.archives[2].sha256).toBe(current.upstream.archiveSha256);
  expect(mixed.id).toBe('mixed-controlled');
  expect(mixed.states.map(frame => frame.action)).toEqual([null, 'score', 'id']);
});

for (const { profile, server } of source.cases) {
  it(`renders the initial ${profile.id} sort state on the server`, () => {
    const { body } = render(Fixture, { props: { profileId: profile.id } });

    const initial = profile.id === mixed.id ? mixed.states[0].state : server;
    expect(headings(body)).toEqual(initial.headings);
    expect(rowKeys(body)).toEqual(initial.rows);
    expect(body).toContain('<output data-sort-events="">[]</output>');
  });
}

it('applies a group header default order before the first render', () => {
  const dataSource = [{ key: 0, score: 2 }, { key: 1, score: 1 }];
  const columns: TableColumn<(typeof dataSource)[number]>[] = [{
    key: 'group', title: 'Group', defaultSortOrder: 'ascend',
    sorter: (a, b) => a.score - b.score,
    children: [{ key: 'score', title: 'Score', dataIndex: 'score' }]
  }];

  const { body } = render(Table<(typeof dataSource)[number]>, { props: { columns, dataSource } });

  expect(rowKeys(body)).toEqual([1, 0]);
  expect(body.match(/aria-sort="[^"]+"/g)).toEqual(['aria-sort="ascending"']);
});

it('takes controlled column order before the scalar sorter and defaults', () => {
  const dataSource = [{ key: 0, score: 2 }, { key: 1, score: 1 }];
  const columns: TableColumn<(typeof dataSource)[number]>[] = [
    { key: 'id', title: 'Id', sorter: (left, right) => left.key - right.key },
    {
      key: 'score', title: 'Score', dataIndex: 'score', sortOrder: 'ascend',
      defaultSortOrder: 'descend', sorter: (left, right) => left.score - right.score
    }
  ];
  const { body } = render(Table<(typeof dataSource)[number]>, {
    props: {
      dataSource, columns, sorter: { columnKey: 'id', order: 'ascend' },
      defaultSorter: { columnKey: 'score', order: 'descend' }, pagination: false
    }
  });

  expect(rowKeys(body)).toEqual([1, 0]);
  expect(body.match(/aria-sort="[^"]+"/g)).toEqual(['aria-sort="ascending"']);
});
