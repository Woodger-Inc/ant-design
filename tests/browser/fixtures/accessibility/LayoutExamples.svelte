<script lang="ts">
  import {
    Affix, BorderBeam, Button, Col, Divider, Flex, Layout, LayoutContent, LayoutFooter,
    LayoutHeader, LayoutSider, Masonry, Row, Space, SpaceAddon, SpaceCompact, Splitter,
    SplitterPanel, Typography, TypographyLink, TypographyParagraph, TypographyText,
    TypographyTitle, Watermark
  } from '@woodger/antd';

  let card = $state<HTMLDivElement>();
</script>

<div data-example="button"><Button type="primary">Save changes</Button></div>
<div data-example="typography">
  <Typography>
    <TypographyTitle level={2}>Account</TypographyTitle>
    <TypographyParagraph>Profile settings</TypographyParagraph>
    <TypographyText copyable>Customer code</TypographyText>
    <TypographyLink href="#address">Address</TypographyLink>
  </Typography>
</div>
<div data-example="divider"><Divider>Details</Divider></div>
<div data-example="flex"><Flex gap={12}><span>One</span><span>Two</span></Flex></div>
<div data-example="grid"><Row><Col span={12}>Column one</Col><Col span={12}>Two</Col></Row></div>
<div data-example="layout">
  <Layout hasSider>
    <LayoutSider collapsible>Sidebar</LayoutSider>
    <Layout>
      <LayoutHeader>Header</LayoutHeader>
      <LayoutContent id="address">Address</LayoutContent>
      <LayoutFooter>Footer</LayoutFooter>
    </Layout>
  </Layout>
</div>
<div data-example="masonry">
  <Masonry columns={2} items={[{ key: 'a', data: 'Alpha' }, { key: 'b', data: 'Beta' }]}>
    {#snippet itemRender({ data })}<span>{data}</span>{/snippet}
  </Masonry>
</div>
<div data-example="space">
  <Space><SpaceCompact><SpaceAddon>File</SpaceAddon><Button>Open</Button></SpaceCompact></Space>
</div>
<div data-example="splitter">
  <Splitter style="height:120px">
    <SplitterPanel collapsible><button type="button">Previous</button></SplitterPanel>
    <SplitterPanel>Next</SplitterPanel>
  </Splitter>
</div>
<div data-example="watermark"><Watermark content="Sample">Draft</Watermark></div>
<div data-example="affix"><Affix><Button>Help</Button></Affix></div>
<div data-example="border-beam">
  <BorderBeam target={card}>
    <div style="position:relative" bind:this={card}>Highlight</div>
  </BorderBeam>
</div>
