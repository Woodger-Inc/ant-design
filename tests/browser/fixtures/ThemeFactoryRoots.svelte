<script lang="ts">
  import { onMount } from 'svelte';
  import {
    Affix, Alert, Anchor, App, Avatar, Badge, BorderBeam, Breadcrumb, Button, Calendar, Card,
    Carousel, Cascader, Checkbox, Col, Collapse, ColorPicker, ConfigProvider, DatePicker,
    Descriptions, Divider, Drawer, Dropdown, Empty, Flex, FloatButton, Form, Image, Input,
    InputNumber, Layout, Listy, Masonry, Mentions, Menu, MessageHolder, Modal, NotificationHolder,
    Pagination, Popconfirm, Popover, Progress, QRCode, Radio, Rate, Result, Row, Segmented,
    Select, Skeleton, Slider, Space, SpaceAddon, Spin, Splitter, Statistic, Steps, Switch, Table,
    Tabs, Tag, Timeline, Tooltip, Tour, Transfer, Tree, TreeSelect, TypographyText, Upload,
    createMessage, createNotification, type ThemeConfig
  } from '@woodger/antd';
  import { rootColors } from './theme-factory-colors';

  let reset = $state(false);
  let target = $state<HTMLDivElement>();
  const message = createMessage({ duration: 0 });
  const notification = createNotification({ duration: 0 });
  const menu = [{ key: 'one', label: 'Item' }];
  const tree = [{ key: 'one', title: 'Item' }];
  const settings = $derived<ThemeConfig>({
    hashed: !reset,
    cssVar: { key: 'factory-test', prefix: reset ? 'ant' : 'audit' },
    token: { motion: false },
    components: reset ? {} : Object.fromEntries(
      Object.entries(rootColors).map(([key, colorPrimary]) => [key, { colorPrimary }])
    )
  });

  onMount(() => {
    message.info('Message');
    notification.info({ title: 'Notification' });
  });
</script>

<section id="theme-factory-roots">
  <button type="button" onclick={() => reset = !reset}>Switch factory tokens</button>
  <ConfigProvider theme={settings}>
    <App>App</App>
    <Button>Button</Button>
    <Input />
    <InputNumber />
    <SpaceAddon>Addon</SpaceAddon>
    <Radio />
    <Checkbox />
    <Switch />
    <Avatar>A</Avatar>
    <Badge count={1} />
    <Select />
    <TreeSelect treeData={tree} />
    <Cascader />
    <Anchor items={[{ key: 'one', href: '#one', title: 'Item' }]} />
    <Menu items={menu} />
    <Breadcrumb items={[{ title: 'Item' }]} />
    <Steps items={[{ title: 'Item' }]} />
    <Timeline items={[{ content: 'Item' }]} />
    <Pagination total={50} />
    <Tabs items={menu} />
    <Tag>Tag</Tag>
    <Slider />
    <Divider />
    <Flex>Flex</Flex>
    <Spin />
    <Progress percent={50} />
    <Skeleton />
    <Empty />
    <Result title="Result" />
    <Alert title="Alert" />
    <Collapse items={menu} />
    <Card>Card</Card>
    <Carousel items={[{ children: 'Item' }]} />
    <Descriptions items={[{ key: 'one', label: 'Label', children: 'Item' }]} />
    <Statistic value={1} />
    <Segmented options={['First', 'Second']} />
    <Splitter style="height:50px" items={[{ children: 'Left' }, { children: 'Right' }]} />
    <Rate />
    <QRCode value="theme" />
    <Image src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" alt="Image" />
    <Layout>Layout</Layout>
    <Space>Space</Space>
    <Masonry items={[{ key: 'one', children: 'Item', data: 1 }]} />
    <div bind:this={target}>Target</div>
    <BorderBeam {target} />
    <Affix offsetTop={10000}><span>Affix</span></Affix>
    <FloatButton />
    <Form>Form</Form>
    <TypographyText>Text</TypographyText>
    <Listy items={menu} rowKey="key">
      {#snippet itemRender(item)}{item.label}{/snippet}
    </Listy>
    <Tree treeData={tree} />
    <Transfer dataSource={[]} />
    <Calendar fullscreen={false} />
    <DatePicker />
    <ColorPicker />
    <Mentions />
    <Upload>Upload</Upload>
    <Table columns={[{ key: 'label', title: 'Item', dataIndex: 'label' }]} dataSource={menu} />
    <Row><Col span={12}>Grid</Col></Row>
    <Tooltip open title="Tooltip"><button>Tooltip</button></Tooltip>
    <Popover open content="Popover"><button>Popover</button></Popover>
    <Popconfirm open title="Popconfirm"><button>Popconfirm</button></Popconfirm>
    <Dropdown open menu={{ items: menu }}><button>Dropdown</button></Dropdown>
    <Tour open mask={false} steps={[{ title: 'Tour' }]} />
    <Drawer open mask={false}>Drawer</Drawer>
    <Modal open mask={false}>Modal</Modal>
    <MessageHolder {message} />
    <NotificationHolder {notification} />
  </ConfigProvider>
</section>
