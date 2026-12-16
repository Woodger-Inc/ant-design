<script lang="ts">
  import dayjs from 'dayjs';
  import {
    Avatar, AvatarGroup, Badge, BadgeRibbon, Calendar, Card, CardGrid, CardMeta, Carousel,
    CheckableTag, CheckableTagGroup, Collapse, Descriptions, Empty, Image, ImagePreviewGroup,
    Listy, QRCode, Statistic, StatisticTimer, Table, TableColumn, TableColumnGroup, TableFilter,
    TableSelectionMenu, TableSummary, TableSummaryCell, TableSummaryRow, Tag, Timeline
  } from '@woodger/antd';

  const records = [{ key: 'a', name: 'Alpha' }, { key: 'b', name: 'Beta' }];
  const image = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><circle cx="24" cy="24" r="22"/></svg>'
  );
  let pinned = $state(false);
</script>

<div data-example="avatar"><AvatarGroup><Avatar>AB</Avatar><Avatar>CD</Avatar></AvatarGroup></div>
<div data-example="badge">
  <Badge count={3}>Messages</Badge>
  <BadgeRibbon text="New"><Card>News</Card></BadgeRibbon>
</div>
<div data-example="calendar">
  <Calendar fullscreen={false} defaultValue={dayjs('2025-03-04')} />
</div>
<div data-example="card">
  <Card title="Invoice">
    <CardGrid><CardMeta title="Price" description="Tax included" /></CardGrid>
  </Card>
</div>
<div data-example="carousel">
  <Carousel arrows children={['First slide', 'Second slide']} />
</div>
<div data-example="collapse">
  <Collapse items={[{ key: 'contacts', label: 'Contacts', children: 'Office' }]} />
</div>
<div data-example="descriptions">
  <Descriptions items={[{ key: 'name', label: 'Name', children: 'Jane' }]} />
</div>
<div data-example="empty"><Empty /></div>
<div data-example="image" class="examples">
  <ImagePreviewGroup><Image src={image} alt="Black circle" /></ImagePreviewGroup>
</div>
<div data-example="listy">
  <Listy items={records} rowKey="key">
    {#snippet itemRender(item)}<span>{item.name}</span>{/snippet}
  </Listy>
</div>
<div data-example="qr-code">
  <QRCode type="svg" value="https://ant.design" aria-label="Link to Ant Design" />
</div>
<div data-example="statistic" class="examples">
  <Statistic title="Views" value={42} />
  <StatisticTimer title="Time" type="countdown" value={0} />
</div>

{#snippet totals()}
  <TableSummary>
    <TableSummaryRow>
      <TableSummaryCell index={0}>Total</TableSummaryCell>
      <TableSummaryCell index={1}>2</TableSummaryCell>
    </TableSummaryRow>
  </TableSummary>
{/snippet}

<div data-example="table">
  <Table dataSource={records} rowSelection={{ selections: true }} summary={totals}
    components={{ filter: TableFilter, selectionMenu: TableSelectionMenu }}>
    <TableColumnGroup key="group" title="Teams">
      <TableColumn key="name" title="Name" dataIndex="name"
        filters={[{ text: 'Alpha', value: 'Alpha' }]}
        onFilter={(value, row) => row.name === value} />
    </TableColumnGroup>
  </Table>
</div>
<div data-example="tag" class="examples">
  <Tag color="success" closable>Ready</Tag>
  <CheckableTag checked={pinned} onChange={value => { pinned = value; }}>Pinned</CheckableTag>
  <CheckableTagGroup options={['Work', 'Personal']} />
</div>
<div data-example="timeline">
  <Timeline items={[{ title: '09:00', content: 'Created' }, { title: '10:00', content: 'Sent' }]} />
</div>
