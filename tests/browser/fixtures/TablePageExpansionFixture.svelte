<script lang="ts">
  import type { Snippet } from 'svelte';
  import {
    ConfigProvider, Pagination, Table, enUS,
    type TableExpandControlInfo, type TableKey
  } from '@woodger/antd';

  const dataSource = Array.from({ length: 7 }, (_, key) => ({ key, name: 'Item ' + key }));
  type Row = (typeof dataSource)[number];
  const columns = [{ key: 'name', title: 'Name', dataIndex: 'name' }] as const;
  let { controlled = false, custom = false }: { controlled?: boolean; custom?: boolean } = $props();
  let expanded = $state<TableKey[]>([5, 0]);
  let events = $state<unknown[][]>([]);
  let accept = $state(false);
  let disabled = $state(false);
  let medium = $state(false);

  /** Records the request even when a controlled table keeps its previous keys. */
  function change(keys: TableKey[]) {
    events.push(['keys', keys]);
    if (accept) expanded = keys;
  }
</script>

{#snippet icon(info: TableExpandControlInfo<Row>, origin: Snippet)}
  {#if info.type === 'row'}
    <button type="button" disabled={info.disabled} aria-expanded={info.expanded}
      aria-controls={info.ariaControls} onclick={info.onClick}>Toggle {info.record.name}</button>
  {:else}
    <span data-page-control={info.type}>{@render origin()}</span>
  {/if}
{/snippet}

{#snippet heading({ expandIcon }: { expandIcon?: Snippet })}
  <span data-custom-header>{@render expandIcon?.()}</span>
{/snippet}

<ConfigProvider locale={enUS} theme={{ token: { motion: false } }}>
  <Table {columns} {dataSource} {disabled} size={medium ? 'medium' : 'small'}
    components={{ pagination: Pagination, ExpandIcon: custom ? icon : undefined }}
    pagination={{ pageSize: 3 }}
    locale={{ expandAll: 'Expand current page', collapseAll: 'Collapse current page' }}
    expandable={{
      showExpandAll: true,
      columnTitle: custom ? heading : undefined,
      expandedRowRender: { render: row => 'Detail ' + row.key },
      rowExpandable: row => row.key !== 1 && row.key !== 6,
      expandRowByClick: true,
      expandIcon: custom ? { render: () => 'Legacy' } : undefined,
      defaultExpandedRowKeys: [5, 0],
      expandedRowKeys: controlled ? expanded : undefined,
      onExpandedRowsChange: change,
      onExpand: (active, row) => events.push(['row', active, row.key]),
      onExpandAll: active => events.push(['all', active])
    }} />
</ConfigProvider>

<output>{JSON.stringify(events)}</output>
<button onclick={() => { accept = true; }}>Accept</button>
<button onclick={() => { disabled = !disabled; }}>Disable</button>
<button onclick={() => { medium = !medium; }}>Resize</button>
