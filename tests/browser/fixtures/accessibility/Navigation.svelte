<script lang="ts">
  import {
    Anchor, Breadcrumb, Button, Dropdown, FloatButton, FloatButtonBackTop, FloatButtonGroup,
    Menu, Pagination, Steps, Tabs
  } from '@woodger/antd';

  const items = [{ key: 'new', label: 'New' }, { key: 'open', label: 'Open' }];
  let step = $state(0);
</script>

<div data-example="anchor">
  <Anchor items={[{ key: 'files', href: '#files', title: 'Files' }]} />
</div>
<div data-example="breadcrumb">
  <Breadcrumb items={[{ title: 'Home', href: '#examples' }, { title: 'Files' }]} />
</div>
<div data-example="dropdown">
  <Dropdown menu={{ items }} trigger={['click']}><Button>File actions</Button></Dropdown>
</div>
<div data-example="menu" id="files"><Menu {items} aria-label="Files" /></div>
<div data-example="pagination"><Pagination total={100} showSizeChanger showQuickJumper /></div>
<div data-example="steps">
  <Steps current={step} onChange={value => { step = value; }}
    items={[{ title: 'Address' }, { title: 'Payment' }]} />
</div>
<div data-example="tabs">
  <Tabs items={[
    { key: 'summary', label: 'Summary', children: 'Account summary' },
    { key: 'history', label: 'History', children: 'Recent activity' }
  ]} />
</div>
<div data-example="float-button">
  <FloatButtonGroup>
    <FloatButton aria-label="Help" content="Help" />
    <FloatButtonBackTop visibilityHeight={0} aria-label="Back to top" />
  </FloatButtonGroup>
</div>
