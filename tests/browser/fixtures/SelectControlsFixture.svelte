<script lang="ts">
  import { AutoComplete, Cascader, ConfigProvider, Select, TreeSelect } from '@woodger/antd';

  const options = [{ value: 'a', label: 'Alpha' }];
  let controlled = $state(false);
  let results = $state(options);
  let dismissals = $state(0);
  const grouped = [
    { label: 'Alpha', title: 'Name', options: [{ value: 'a', label: 0 }, { value: 'b', label: 1 }] },
    { value: 'c', label: 'Last' }
  ];
  const select = {
    suffix: 'Select suffix',
    autoComplete: 'email',
    allowClear: { disabled: true, clearIcon: 'Select clear', label: 'Reset select', tabIndex: -1 }
  } as const;
  const autoComplete = {
    allowClear: { clearIcon: 'Editor clear', label: 'Reset editor', tabIndex: 2 }
  };
  const treeSelect = {
    allowClear: { clearIcon: 'Tree clear', label: 'Reset tree', tabIndex: 1 }
  };
  const cascader = {
    suffix: 'Path suffix',
    allowClear: { clearIcon: 'Path clear', label: 'Reset path', tabIndex: -1 }
  };
</script>

<ConfigProvider {select} {autoComplete} {treeSelect} {cascader}>
  <div id="select"><Select {options} defaultValue="a" allowClear={{ disabled: false }} /></div>
  <div id="disabled"><Select {options} defaultValue="a" allowClear /></div>
  <div id="editor"><AutoComplete {options} defaultValue="a" /></div>
  <div id="tree">
    <TreeSelect defaultValue="a" treeData={[{ value: 'a', title: 'Alpha' }]}
      allowClear={{ label: 'Local tree' }} />
  </div>
  <div id="path">
    <Cascader {options} defaultValue={['a']} allowClear />
  </div>

  <div id="local"><Select autoComplete="name" /></div>
  <div id="native"><AutoComplete autoComplete="name" autocomplete="username" /></div>
  <div id="zero">
    <Select mode="multiple" options={grouped} defaultValue={['a']}
      prefix={0} menuItemSelectedIcon={0} />
  </div>
</ConfigProvider>

<div id="empty"><AutoComplete notFoundContent={0} /></div>
<div id="blur">
  <button id="manage-list" onclick={() => { controlled = true; }}>Show results</button>
  <Select mode="multiple" options={results} defaultValue={['a']} showSearch open={controlled}
    onOpenChange={open => { if (!open) dismissals += 1; }} />
  <button id="update-list" onclick={() => { results = [{ value: 'b', label: 'Beta' }]; }}>
    Replace results
  </button>
  <output>{dismissals}</output>
</div>
