<script lang="ts">
  import {
    AutoComplete, ConfigProvider, Listy, Select, Table, Tree, TreeSelect
  } from '@woodger/antd';

  const records = Array.from({ length: 80 }, (_, index) => {
    const label = `Row${index}`;
    return { key: label, value: label, title: label, label };
  });
  const controls = ['Tree', 'TreeSelect', 'Select', 'AutoComplete', 'Listy', 'Table'];
  const settings = ['inherit-off', 'undefined', 'true', 'false', 'inherit-on', 'unmatched', 'zero'];
  let component = $state('Tree');
  let setting = $state('inherit-off');
  const inherited = $derived(!['inherit-off', 'undefined', 'true'].includes(setting));
  const local = $derived.by(() => {
    if (setting === 'undefined') return { virtual: undefined };
    if (setting === 'true' || setting === 'false') return { virtual: setting === 'true' };
    return {};
  });
  const width = $derived(setting === 'unmatched' ? false : setting === 'zero' ? 0 : undefined);
</script>

<section id="config-virtual-fixture">
  <select aria-label="Virtual consumer" bind:value={component}>
    {#each controls as name}<option>{name}</option>{/each}
  </select>
  <select aria-label="Virtual precedence" bind:value={setting}>
    {#each settings as value}<option>{value}</option>{/each}
  </select>
  <ConfigProvider virtual={inherited} theme={{ token: { motion: false } }}>
    {#if component === 'Tree'}
      <Tree treeData={records} height={120} {...local} />
    {:else if component === 'TreeSelect'}
      <TreeSelect open treeData={records} listHeight={120} popupMatchSelectWidth={width} {...local} />
    {:else if component === 'Select'}
      <Select open options={records} listHeight={120} popupMatchSelectWidth={width} {...local} />
    {:else if component === 'AutoComplete'}
      <AutoComplete open options={records} listHeight={120} popupMatchSelectWidth={width} {...local} />
    {:else if component === 'Listy'}
      <Listy items={records} rowKey="key" height={120} {...local}>
        {#snippet itemRender(item)}<div>{item.label}</div>{/snippet}
      </Listy>
    {:else}
      <Table dataSource={records} columns={[{ dataIndex: 'label' }]} scroll={{ x: 500, y: 120 }}
        pagination={false} {...local} />
    {/if}
  </ConfigProvider>
</section>
