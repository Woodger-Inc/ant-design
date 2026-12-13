<script lang="ts">
  import dayjs from 'dayjs';
  import 'dayjs/locale/fr.js';
  import {
    ConfigProvider, DatePicker, enUS, RangePicker, TimePicker, TimeRangePicker,
    type DatePickerButtonContext, type RangePickerValue
  } from '@woodger/antd';

  const start = dayjs('2024-09-16T10:30:00');
  const range: RangePickerValue = [start, start.add(1, 'day')];
  const disabledTime = () => ({ disabledHours: () => [11] });
  const locale = { lang: { hourSelect: 'Choose hour' } };
  let hideClear = $state(false);
  let submits = $state(0);
  let changes = $state(0);
  let confirmations = $state(0);
  const components = { nowButton: current, okButton: confirm, button: legacy };
  const handlers = {
    onCalendarChange: () => changes++,
    onOk: () => confirmations++
  };
</script>

{#snippet current({ attributes, children }: DatePickerButtonContext)}
  <button {...attributes} data-current>{children}</button>
{/snippet}
{#snippet confirm({ attributes, children }: DatePickerButtonContext)}
  <button {...attributes} data-confirm>{children}</button>
{/snippet}
{#snippet legacy({ attributes, children }: DatePickerButtonContext)}
  <button {...attributes} data-legacy>{children}</button>
{/snippet}

<ConfigProvider
  locale={enUS}
  theme={{ token: { motion: false } }}
  datePicker={{ suffix: 'Date', allowClear: {
    label: 'Clear date', tabIndex: -1, clearIcon: 'D', disabled: hideClear
  } }}
  timePicker={{ suffix: 'Clock', allowClear: {
    label: 'Clear time', tabIndex: 2, clearIcon: 'T', disabled: hideClear
  } }}
>
  <label><input type="checkbox" bind:checked={hideClear} /> Disable clearing</label>
  <form onsubmit={event => { event.preventDefault(); submits++; }}>
    <section id="date">
      <DatePicker {components} {locale} defaultValue={start} allowClear={{ label: 'Reset' }}
        showTime={{ changeOnScroll: true }} {disabledTime} {...handlers} />
    </section>
    <section id="range">
      <RangePicker {components} {locale} defaultValue={range} allowClear={{ tabIndex: 0 }}
        suffixIcon="Previous" suffix={0} showTime showNow {disabledTime} {...handlers} />
    </section>
    <section id="time">
      <TimePicker {components} {locale} defaultValue={start} changeOnScroll
        allowClear={{ clearIcon: 'X' }}
        {disabledTime} {...handlers} />
    </section>
    <section id="time-range">
      <TimeRangePicker {components} {locale} defaultValue={range} showNow
        styles={{ popup: { item: { textAlign: 'end' } } }}
        suffixIcon="Previous" suffix={null} allowClear={{ disabled: false }}
        {disabledTime} {...handlers} />
    </section>
    <section id="today">
      <DatePicker components={{ nowButton: current }} disabledDate={() => true} />
    </section>
    <section id="legacy">
      <TimePicker components={{ button: legacy }} defaultValue={start} suffixIcon="Legacy" />
    </section>
    <section id="french">
      <DatePicker locale={{ lang: { locale: 'fr_FR' } }} format="D MMMM YYYY" />
    </section>
  </form>
  <output id="submits">{submits}</output>
  <output id="changes">{changes}</output>
  <output id="confirmations">{confirmations}</output>
</ConfigProvider>
