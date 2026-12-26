<script lang="ts">
  import { AutoComplete, Cascader, ConfigProvider, Select, TreeSelect } from '@woodger/antd';

  let { profile }: { profile: string } = $props();
  const options = [{ value: 'alpha', label: 'Alpha' }];
  const treeData = [{ value: 'alpha', title: 'Alpha' }];
  const selected = $derived(profile === 'selected' ? ['alpha'] : undefined);
  const settings = $derived({
    placeholder: 'Choose',
    showSearch: true,
    prefix: profile === 'prefix' ? '+' : undefined,
    style: profile === 'object' ? { width: '100%' } : undefined
  });
</script>

{#snippet fields()}
  <Select id="single" {...settings} {options} />
  <Select id="multiple" mode="multiple" defaultValue={selected} {...settings} {options} />
  <Select id="tags" mode="tags" defaultValue={selected} {...settings} {options} />
  <TreeSelect id="single-tree" {...settings} {treeData} />
  <TreeSelect id="tree" multiple defaultValue={selected} {...settings} {treeData} />
  <TreeSelect id="checked" treeCheckable defaultValue={selected} {...settings} {treeData} />
  <Cascader id="path" multiple defaultValue={selected && [selected]} {...settings} {options} />
  <Cascader id="single-path" {...settings} {options} />
  <AutoComplete id="complete" {...settings} {options} />
{/snippet}

<div style:width={profile === 'narrow' ? '88px' : '300px'}>
  {#if profile === 'rtl'}
    <ConfigProvider direction="rtl" prefixCls="demo"
      theme={{ token: { paddingSM: 17, motion: false } }}>
      {@render fields()}
    </ConfigProvider>
  {:else}
    {@render fields()}
  {/if}
</div>
