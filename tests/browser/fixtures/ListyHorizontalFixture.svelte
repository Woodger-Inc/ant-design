<script lang="ts">
  import { ConfigProvider, Listy, type ListyRef } from '@woodger/antd';

  let { direction }: { direction: 'ltr' | 'rtl' } = $props();
  let list = $state<ListyRef>();
  let scrollWidth = $state(700);
  let rowHoverable = $state(true);
  const items = ['A', 'B', 'A'];
</script>

<ConfigProvider {direction}>
  <Listy {items} virtual sticky height={300} {scrollWidth} {rowHoverable}
    title="Tip" aria-label="Wide" data-value="test"
    bind:ref={list} style={{ width: 260 }}
    styles={{ item: { width: 100 }, groupHeader: { width: 80 } }}
    rowKey={(_item, index) => index}
    group={{ key: item => item, title: { render: key => key } }}>
    {#snippet itemRender(item, index)}{item}{index}{/snippet}
  </Listy>
</ConfigProvider>

<button onclick={() => list?.scrollTo({ left: 110 })}>Scroll</button>
<button onclick={() => { scrollWidth = 300; }}>Shrink</button>
<button onclick={() => { scrollWidth = 260; }}>Fit</button>
<button onclick={() => { rowHoverable = false; }}>Disable hover</button>
