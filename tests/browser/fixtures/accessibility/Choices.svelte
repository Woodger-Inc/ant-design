<script lang="ts">
  import {
    AutoComplete, Cascader, CascaderPanel, Checkbox, CheckboxGroup, ColorPicker, DirectoryTree,
    Radio, RadioButton, RadioGroup, Rate, Segmented, Select, Slider, Switch, Transfer, TransferList,
    TransferOperation, TransferSearch, Tree, TreeSelect, TreeSelectTreeNode, type TransferKey
  } from '@woodger/antd';

  const options = [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }];
  const records = [{ key: 'a', title: 'Alpha' }, { key: 'b', title: 'Beta' }];
  const treeData = [{ key: 'docs', title: 'Documents', children: records }];
  let targetKeys = $state<TransferKey[]>(['b']);
  let checkedKeys = $state<TransferKey[]>([]);
  let query = $state('');
</script>

<div data-example="select"><Select aria-label="Team" {options} defaultValue="a" allowClear /></div>
<div data-example="auto-complete"><AutoComplete aria-label="Region" {options} /></div>
<div data-example="cascader" class="examples">
  <Cascader aria-label="Department" {options} />
  <CascaderPanel {options} />
</div>
<div data-example="checkbox" class="examples">
  <Checkbox>Remember me</Checkbox>
  <CheckboxGroup aria-label="Interests" options={['Music', 'Travel']} />
</div>
<div data-example="color-picker"><ColorPicker defaultValue="#1677ff" showText allowClear /></div>
<div data-example="radio" class="examples">
  <RadioGroup aria-label="Delivery" defaultValue="home">
    <Radio value="home">Home</Radio>
    <Radio value="office">Office</Radio>
  </RadioGroup>
  <RadioGroup aria-label="Size" defaultValue="sm">
    <RadioButton value="sm">Small</RadioButton>
    <RadioButton value="lg">Large</RadioButton>
  </RadioGroup>
</div>
<div data-example="rate"><Rate aria-label="Rating" defaultValue={3} /></div>
<div data-example="slider"><Slider ariaLabelForHandle="Volume" defaultValue={50} /></div>
<div data-example="switch"><Switch aria-label="Email updates" /></div>
<div data-example="segmented"><Segmented aria-label="Period" options={['Day', 'Week']} /></div>
<div data-example="tree-select">
  <TreeSelect aria-label="Folder">
    <TreeSelectTreeNode title="Documents" value="docs">
      <TreeSelectTreeNode title="Letters" value="letters" />
    </TreeSelectTreeNode>
  </TreeSelect>
</div>
<div data-example="tree" class="examples">
  <Tree {treeData} aria-label="Categories" />
  <DirectoryTree {treeData} aria-label="Files" />
</div>
<div data-example="transfer" class="examples">
  <Transfer dataSource={records} {targetKeys} showSearch titles={['Source', 'Destination']}
    render={record => record.title} onChange={next => { targetKeys = next; }} />
  <TransferSearch aria-label="Find a team" value={query}
    onChange={event => { query = event.target.value; }} handleClear={() => { query = ''; }} />
  <TransferList prefixCls="ant-transfer" direction="left" titleText="Teams" {checkedKeys}
    dataSource={records} render={record => record.title} classNames={{}} styles={{}}
    searchPlaceholder="Filter" itemUnit="team" itemsUnit="teams" selectAll="Select all"
    deselectAll="Deselect all" selectInvert="Invert"
    handleClear={() => { query = ''; }}
    handleFilter={event => { query = event.currentTarget.value; }}
    onItemSelect={(key, selected) => {
      checkedKeys = selected ? [...checkedKeys, key] : checkedKeys.filter(value => value !== key);
    }}
    onItemSelectAll={keys => { checkedKeys = [...keys]; }}
    onScroll={() => {}} />
  <TransferOperation actions={['Add', 'Return']} rightActive={checkedKeys.length > 0}
    moveToRight={() => { targetKeys = checkedKeys; }} />
</div>
