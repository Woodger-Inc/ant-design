import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import { Table, type TableExpandable, type TableProps } from '@woodger/antd';

interface Row {
  key: number;
  children?: Row[];
}

const dataSource: Row[] = [{ key: 0 }, { key: 1 }];
const columns = [{ key: 'key', dataIndex: 'key' }] as const;
const expandable: TableExpandable<Row> = {
  showExpandAll: true,
  expandedRowRender: { render: row => row.key },
  rowExpandable: row => row.key === 0,
  expandedRowKeys: [0]
};

it('renders the page control in a custom header and gives each control the correct record', () => {
  const props: TableProps<Row> = {
    dataSource, columns,
    locale: { collapseAll: 'Close details' },
    expandable: {
      ...expandable,
      columnTitle: { render: ({ expandIcon }) => ['Actions ', expandIcon] },
      expandIcon: { render: () => 'Legacy control' }
    },
    components: {
      ExpandIcon: {
        render(info, origin) {
          return [info.type === 'row' ? 'Row ' + info.record.key : 'Page', ' ', origin];
        }
      }
    }
  };

  const { body } = render(Table<Row>, { props });
  const markup = body.replace(/<!--[\s\S]*?-->/g, '');

  expect(markup).toContain('Actions Page ');
  expect(markup).toContain('aria-label="Close details" aria-expanded="true"');
  expect(markup).toContain('Row 0 ');
  expect(markup).toContain('Row 1 ');
  expect(markup).not.toContain('Legacy control');
});

it('reserves an empty slot for a page without any eligible records', () => {
  const props = {
    dataSource, columns, expandable: { ...expandable, rowExpandable: () => false }
  };
  const { body } = render(Table<Row>, { props });
  const header = body.match(/<thead[^>]*>([\s\S]*?)<\/thead>/)?.[1];

  expect(header).toContain('ant-table-row-expand-icon-spaced');
  expect(header).not.toContain('<button');
});

it('does not insert a page toggle over a static title or in a tree', () => {
  const titled = render(Table<Row>, {
    props: { columns, dataSource, expandable: { ...expandable, columnTitle: 0 } }
  }).body;
  const tree = render(Table<Row>, {
    props: {
      columns, dataSource: [{ key: 0, children: [{ key: 1 }] }],
      expandable: { showExpandAll: true }
    }
  }).body;

  expect(titled.replace(/<!--[\s\S]*?-->/g, '')).toMatch(/<th[^>]*aria-label="0"[^>]*>0<\/th>/);
  expect(tree.match(/<thead[^>]*>([\s\S]*?)<\/thead>/)?.[1]).not.toContain('expand-icon');
  expect(tree).toContain('ant-table-row-expand-icon-collapsed');
});
