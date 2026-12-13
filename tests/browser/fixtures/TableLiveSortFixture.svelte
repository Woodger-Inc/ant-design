<script lang="ts">
  import { Table, type TableColumn } from '@woodger/antd';

  const rows = [{ key: 'A', price: 20, stock: 1 }, { key: 'B', price: 10, stock: 2 }];
  type Row = (typeof rows)[number];
  let profile = $state('multiple');
  let orders = $state<string[]>([]);

  const price = (a: Row, b: Row) => a.price - b.price;
  const stock = (a: Row, b: Row) => a.stock - b.stock;
  const columns = $derived<TableColumn<Row>[]>([
    {
      key: 'group', title: 'Group', defaultSortOrder: 'ascend',
      sorter: { compare: profile === 'replace' ? stock : price, multiple: profile === 'raise' ? 4 : 1 },
      children: [{ key: 'name', title: 'Product', dataIndex: 'key' }]
    },
    {
      key: 'stock', title: 'Stock', defaultSortOrder: 'ascend',
      sorter: profile === 'multiple' || profile === 'raise' ? { compare: stock, multiple: 2 } : stock
    },
    { key: 'later', title: 'Later', sorter: { compare: stock, multiple: 3 } }
  ]);
</script>

<Table {columns} dataSource={rows} pagination={false} showSorterTooltip={false}
  onChange={event => { orders = event.sorters?.map(sort => sort.columnKey) ?? []; }} />

{#each ['raise', 'single', 'replace'] as value}
  <button onclick={() => { profile = value; }}>{value}</button>
{/each}
<output>{orders.join(',')}</output>
