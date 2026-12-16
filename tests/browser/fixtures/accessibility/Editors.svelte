<script lang="ts">
  import dayjs from 'dayjs';
  import {
    DatePicker, DatePickerTimePicker, Form, FormErrorList, FormItem, FormList, FormProvider,
    Input, InputNumber, InputOTP, InputPassword, InputSearch, Mentions, MonthPicker, RangePicker,
    TextArea, TimePicker, TimeRangePicker, Upload, UploadDragger, WeekPicker, YearPicker
  } from '@woodger/antd';

  const date = dayjs('2025-03-04T12:30');
</script>

<div data-example="form">
  <FormProvider>
    <Form name="profile">
      <FormItem name="name" label="Name" required><Input /></FormItem>
      <FormList name="addresses" initialValue={['London']}>
        {#snippet children(fields)}
          {#each fields as field (field.key)}
            <FormItem name={field.name} label="City"><Input /></FormItem>
          {/each}
        {/snippet}
      </FormList>
      <FormErrorList errors={['Check your address']} />
    </Form>
  </FormProvider>
</div>
<div data-example="input" class="examples">
  <Input aria-label="Company" defaultValue="Acme" allowClear />
  <TextArea aria-label="Notes" />
  <InputPassword aria-label="Password" />
  <InputSearch aria-label="Search directory" />
  <InputOTP length={4} aria-label="One-time code" />
</div>
<div data-example="input-number">
  <InputNumber aria-label="Amount" prefix="USD" defaultValue={42} allowClear />
</div>
<div data-example="mentions"><Mentions aria-label="Invite people" /></div>
<div data-example="date-picker" class="examples">
  <DatePicker aria-label="Invoice date" defaultValue={date} />
  <RangePicker id={{ start: 'from', end: 'to' }} />
  <label for="from">Start date</label>
  <label for="to">End date</label>
  <WeekPicker aria-label="Week" />
  <MonthPicker aria-label="Month" />
  <YearPicker aria-label="Year" />
  <DatePickerTimePicker aria-label="Delivery time" />
</div>
<div data-example="time-picker" class="examples">
  <TimePicker aria-label="Opening time" />
  <TimeRangePicker id={{ start: 'start', end: 'end' }} />
  <label for="start">Start time</label>
  <label for="end">End time</label>
</div>
<div data-example="upload" class="examples">
  <Upload hasControlInside={false}>Choose file</Upload>
  <UploadDragger>Attach files</UploadDragger>
</div>
