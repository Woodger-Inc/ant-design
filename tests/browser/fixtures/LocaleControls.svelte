<script lang="ts">
  import {
    ColorPicker, ConfigProvider, ImagePreviewGroup, InputOTP, Splitter, type AntDesignLocale
  } from '@woodger/antd';
  import russian from '@woodger/antd/locale/ru_RU';
  import { imageOne, imageTwo } from './image-data';

  let { locale }: { locale: AntDesignLocale; } = $props();
  let override = $state.raw<AntDesignLocale>();
  let preview = $state(false);
  let format = $state<'hex' | 'rgb' | 'hsb'>('hex');
  let gradient = $state(false);
</script>

<button type="button" onclick={() => override = russian}>Load Russian</button>
<button type="button" onclick={() => override = { locale: 'custom' }}>Load partial dictionary</button>
<button type="button" onclick={() => preview = true}>Preview images</button>
<button type="button" onclick={() => format = 'rgb'}>RGB channels</button>
<button type="button" onclick={() => format = 'hsb'}>HSB channels</button>
<button type="button" onclick={() => gradient = true}>Gradient stops</button>
<ConfigProvider locale={override ?? locale} theme={{ token: { motion: false } }}>
  <InputOTP length={4} />
  <Splitter style="width:400px;height:80px" items={[
    { collapsible: true, children: 'First' }, { collapsible: true, children: 'Second' }
  ]} />
  <ColorPicker open={!preview} {format} allowClear
    mode={gradient ? 'gradient' : 'single'}
    value={gradient ? [{ percent: 0, color: '#fff' }, { percent: 100, color: '#000' }] : '#123456'}
  />
  <ConfigProvider locale={{ colorPicker: { picker: 'Nested picker' } }}>
    <ColorPicker aria-label="Owner label" />
    <ColorPicker />
  </ConfigProvider>
  {#if preview}<ImagePreviewGroup items={[imageOne, imageTwo]} preview={{ open: true }} />{/if}
</ConfigProvider>
