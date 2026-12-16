<script lang="ts">
  import {
    Alert, AlertErrorBoundary, Button, Drawer, MessageHolder, Modal, ModalHolder,
    NotificationHolder, Popconfirm, Popover, Progress, Result, ResultImage403, ResultImage404,
    ResultImage500, Skeleton, SkeletonAvatar, SkeletonButton, SkeletonImage, SkeletonInput,
    SkeletonNode, Spin, Tooltip, TooltipUniqueProvider, Tour, createMessage, createModal,
    createNotification
  } from '@woodger/antd';

  const message = createMessage();
  const notification = createNotification();
  const modal = createModal();
  let drawerOpen = $state(false);
  let modalOpen = $state(false);
  let tourOpen = $state(false);
</script>

<div data-example="alert">
  <AlertErrorBoundary>
    <Alert title="Profile updated" type="success" showIcon closable />
  </AlertErrorBoundary>
</div>
<div data-example="drawer">
  <Button onclick={() => { drawerOpen = true; }}>Open drawer</Button>
  <Drawer title="Details" open={drawerOpen} onClose={() => { drawerOpen = false; }}>
    Delivery address
  </Drawer>
</div>
<div data-example="message">
  <MessageHolder {message} />
  <Button onclick={() => message.success({ content: 'Saved', duration: 0 })}>Show message</Button>
</div>
<div data-example="modal">
  <Button onclick={() => { modalOpen = true; }}>Open modal</Button>
  <Modal title="Settings" open={modalOpen} onCancel={() => { modalOpen = false; }}
    onOk={() => { modalOpen = false; }}>Edit your profile</Modal>
  <ModalHolder {modal} />
  <Button onclick={() => modal.confirm({ title: 'Confirm order', content: 'Continue?' })}>
    Confirm order
  </Button>
</div>
<div data-example="notification">
  <NotificationHolder {notification} />
  <Button onclick={() => notification.success({ title: 'Report ready', duration: 0 })}>
    Notify me
  </Button>
</div>
<div data-example="popconfirm">
  <Popconfirm title="Delete item?"><Button>Delete</Button></Popconfirm>
</div>
<div data-example="popover">
  <Popover title="About" content="More information" trigger="click">
    <Button>Details</Button>
  </Popover>
</div>
<div data-example="tooltip">
  <TooltipUniqueProvider>
    <Tooltip title="Save changes" trigger={['hover', 'focus']}><Button>Save</Button></Tooltip>
  </TooltipUniqueProvider>
</div>
<div data-example="tour">
  <Button onclick={() => { tourOpen = true; }}>Start tour</Button>
  <Tour open={tourOpen} onClose={() => { tourOpen = false; }}
    steps={[{ title: 'Overview', description: 'Start here' }]} />
</div>
<div data-example="progress"><Progress percent={60} aria-label="Export progress" /></div>
<div data-example="result">
  <Result status="success" title="Sent" />
  <ResultImage403 />
  <ResultImage404 />
  <ResultImage500 />
</div>
<div data-example="skeleton">
  <Skeleton />
  <SkeletonAvatar />
  <SkeletonButton />
  <SkeletonInput />
  <SkeletonImage />
  <SkeletonNode />
</div>
<div data-example="spin"><Spin description="Loading"><div>Order</div></Spin></div>
