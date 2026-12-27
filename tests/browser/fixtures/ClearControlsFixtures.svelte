<script lang="ts">
  import {
    AutoComplete, Cascader, ConfigProvider, InputNumber, Mentions, Select, TreeSelect,
    type ComponentSize
  } from '@woodger/antd';

  const options = [{ value: 'a', label: 'Alpha' }];
  const treeData = [{ value: 'a', title: 'Alpha' }];
  let size = $state<ComponentSize>('medium');
  let variables = $state(false);
  let clearPrices = $state(false);
</script>

<section id="clear-controls-fixture">
  <label>Field size
    <select bind:value={size}>
      <option value="small">Small</option>
      <option value="medium">Default</option>
      <option value="large">Large</option>
    </select>
  </label>
  <label><input type="checkbox" bind:checked={variables} /> Theme variables</label>
  <ConfigProvider componentSize={size} theme={variables ? { cssVar: {} } : undefined}>
    <div id="choice"><Select {options} defaultValue="a" allowClear /></div>
    <div id="tags"><Select {options} mode="multiple" defaultValue={['a']} allowClear /></div>
    <div id="tree"><TreeSelect {treeData} defaultValue="a" allowClear /></div>
    <div id="tree-label">
      <TreeSelect {treeData} defaultValue="a" allowClear={{ label: 'Reset tree' }} />
    </div>
    <div id="path"><Cascader {options} defaultValue={['a']} allowClear /></div>
    <div id="completion"><AutoComplete {options} defaultValue="Alpha" allowClear /></div>
    <div id="mentions"><Mentions defaultValue="Alpha" rows={3} allowClear /></div>
    <div id="currency"><InputNumber prefix="USD" defaultValue={42} allowClear /></div>
    <div id="weight"><InputNumber suffix="kg" defaultValue={42} allowClear /></div>
    <div id="price">
      <InputNumber prefix="$" suffix="kg" defaultValue={42} allowClear style={{ width: '200px' }} />
    </div>
    <div id="narrow">
      <InputNumber prefix="USD" suffix="kg" defaultValue={42} allowClear style={{ width: '90px' }} />
    </div>
    <InputNumber aria-label="Amount in rubles" suffix="RUB" defaultValue={100} />
    <InputNumber aria-label="Price per kilo" prefix="$" suffix="kg" defaultValue={13} />
    <InputNumber aria-label="Wide price" prefix="USD" suffix="/kg" defaultValue={13}
      style={{ width: '300px' }} />
    <InputNumber aria-label="Unpadded price" prefix="USD" suffix="/kg" defaultValue={13}
      style={{ paddingInline: 0 }} />
    <ConfigProvider theme={{ components: { InputNumber: { handleVisible: true } } }}>
      <InputNumber aria-label="Visible stepper" prefix="₽" suffix="RUB" defaultValue={3} />
    </ConfigProvider>
    <ConfigProvider theme={{ components: { InputNumber: { handleWidth: 26, controlWidth: 130 } } }}>
      <InputNumber aria-label="Themed price" prefixCls="meter" suffix="kg" defaultValue={13} />
    </ConfigProvider>
    <label><input type="checkbox" bind:checked={clearPrices} /> Enable Clear for prices</label>
    <ConfigProvider inputNumber={clearPrices ? { allowClear: true } : undefined}>
      <InputNumber aria-label="Unit price" prefix="USD" suffix="/kg" defaultValue={13} />
      <InputNumber aria-label="Compact price" prefix="USD" suffix="/kg" defaultValue={13}
        allowClear={false} style={{ width: '120px' }} />
    </ConfigProvider>
  </ConfigProvider>
</section>
