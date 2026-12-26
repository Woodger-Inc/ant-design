<script lang="ts">
  import {
    AutoComplete, Cascader, ConfigProvider, Form, FormItem, Input, InputOTP, InputSearch,
    Mentions, Segmented, TextArea
  } from '@woodger/antd';
</script>

<ConfigProvider componentSize="large" componentDisabled form={{ variant: 'filled' }}
  cascader={{ classNames: { clear: 'context-clear' } }}>
  <Form classNames={({ props }) => ({ root: `form-${props.variant}` })}>
    <Input />
    <FormItem name="city" validateStatus="error" help={0} extra="Hint">
      <AutoComplete aria-describedby="custom" classNames={({ props }) => ({
        root: `city-${props.size}-${props.disabled}-${props.variant}-${props.status}`
      })} />
    </FormItem>
    <FormItem name="plain" noStyle help={0} extra="Hidden">
      <Input aria-describedby="custom" />
    </FormItem>
    <InputSearch classNames={({ props }) => ({ root: `search-${props.size}-${props.disabled}` })} />
    <InputOTP classNames={({ props }) => ({ root: `otp-${props.size}-${props.disabled}` })} />
    <TextArea classNames={({ props }) => ({ root: `area-${props.size}-${props.disabled}` })} />
    <Mentions classNames={({ props }) => ({ root: `mentions-${props.size}` })} />
    <Segmented options={['First']} classNames={({ props }) => ({ root: `segment-${props.size}` })} />
  </Form>
  <Form variant="outlined">
    <Input />
    <TextArea size="small" disabled={false}
      styles={({ props }) => ({ root: { '--area': `${props.size}-${props.disabled}` } })} />
  </Form>
  <Cascader options={[{ value: 'x', label: 'X' }]} defaultValue={['x']} disabled={false}
    classNames={{ clear: 'local-clear' }} styles={{ clear: { color: 'purple' } }} />
</ConfigProvider>
