<script lang="ts">
  import {
    ColorPicker, ConfigProvider, Form, FormItem, Rate, Segmented, createForm
  } from '@woodger/antd';

  const form = createForm({ initialValues: { color: '', rating: 0, mode: 'A' } });
  let details = $state(true);
  const help = $derived(details ? 'Help' : undefined);
  const extra = $derived(details ? 'Extra' : undefined);
</script>

<p id="owner">Owner</p>
<button type="button" onclick={() => details = !details}>Toggle details</button>
<ConfigProvider theme={{ token: { motion: false } }}>
  <Form {form}>
    <FormItem name="color" {help} {extra}>
      <ColorPicker aria-label="Color" aria-describedby="owner" />
    </FormItem>
    <FormItem name="rating" {help} {extra}>
      <Rate aria-label="Rating" aria-describedby="owner" />
    </FormItem>
    <FormItem name="mode" {help} {extra}>
      <Segmented aria-label="Mode" aria-describedby="owner" options={['A', 'B']} />
    </FormItem>
  </Form>
</ConfigProvider>
