<script lang="ts">
  import { Tree, type TreeDataNode, type TreeKey } from '@woodger/antd';

  const treeData: TreeDataNode[] = [
    { key: 0, title: 'Branch', selectable: false, children: [{ key: 1, title: 'Child' }] },
    { key: 2, title: 'Source' }
  ];
  let checkable = $state(false);
  let activeKey = $state<TreeKey>();
</script>

<Tree {treeData} {checkable} {activeKey} draggable motion={false}
  expandedKeys={undefined} selectedKeys={undefined} checkedKeys={undefined}
  defaultExpandedKeys={[0]} defaultSelectedKeys={[1]}
  onDragStart={({ event, node }) => event.dataTransfer?.setData('text/plain', String(node.key))}>
  {#snippet titleRender(node)}
    {#if node.key === 0}
      <button type="button">Branch action</button>
    {:else}
      {String(node.title)}
    {/if}
  {/snippet}
</Tree>

<button id="control-active" onclick={() => { activeKey = 2; }}>Manage focus</button>
<button id="release-active" onclick={() => { activeKey = undefined; }}>Release focus</button>
<button id="enable-check" onclick={() => { checkable = true; }}>Enable checks</button>
