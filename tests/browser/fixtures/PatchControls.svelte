<script lang="ts">
  import { CheckableTagGroup, ConfigProvider, RadioGroup, TreeSelect } from '@woodger/antd';
  import { treeScrollbarData } from './tree-scrollbar-cases';

  type Option = { value: string | number; label: string };
  const zero = { value: 0, label: 'Zero' };
  const numberOne = { value: 1, label: 'Number one' };
  const textOne = { value: '1', label: 'Text one' };
  const two = { value: 2, label: 'Two' };
  const rows = treeScrollbarData({ id: 'dark', kind: 'tree-select' });
  let replaced = $state(false);
  let changes = $state<(string | number | null)[]>([]);
  const radios = $derived<Option[]>(replaced ? [two] : [numberOne, textOne]);
  const tags = $derived<Option[]>(replaced ? [two, textOne] : [zero, numberOne, textOne, two]);
</script>

<button type="button" onclick={() => replaced = true}>Replace options</button>
<RadioGroup
  aria-label="Radios"
  options={radios}
  onChange={event => changes.push(event.target.value)}
/>
<CheckableTagGroup
  aria-label="Tags"
  role="group"
  options={tags}
  onChange={value => changes.push(value)}
/>
<output>{JSON.stringify(changes)}</output>

<ConfigProvider theme={{ mode: 'dark', token: { motion: false } }} popupMatchSelectWidth={320}>
  <TreeSelect
    aria-label="Choices"
    prefixCls="demo-select"
    treeData={rows}
    listHeight={96}
    style="width: 200px"
  />
</ConfigProvider>
