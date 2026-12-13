<script lang="ts">
  import {
    Alert, BorderBeam, Button, Checkbox, CheckboxGroup, ConfigProvider, Divider, Form, FormItem,
    Input, InputNumber, InputOTP, RadioGroup, Slider, Statistic, Steps, Tag, Timeline, TypographyText,
    Upload
  } from '@woodger/antd';

  const slots = (name: string) => () => ({
    root: name + '-group', item: name + '-item', itemIcon: name + '-icon', itemLabel: name + '-label'
  });
  let target = $state<HTMLDivElement>();
  let beams = $state(true);
  let accepted = $state<number | null>(9);
  function rejectClear(next: number | null) {
    if (next !== null) accepted = next;
  }
  let count = $state<number | null>(0);
  let log = $state<string[]>([]);
  let edits = $state(0);
  let fieldId = $state('custom-id');
  let focus = $state('');
</script>

<section id="upgrade-controls">
  <ConfigProvider variant="filled" divider={{ variant: 'dotted' }}
    input={{ allowClear: { tabIndex: -1, label: 'Remove' } }}
    locale={{ Input: { otpCell: 'Cell ${index}/${total}' } }}
  >
    <Button href="/doc" tabindex={3}>A</Button>
    <Alert title="Message" /><Tag>Tag</Tag><Divider />
    <Timeline items={[{ content: 'Story' }]} />
    <div id="steps">
      <Steps variant="outlined" items={[{ title: 'Step', icon: 0 }]} />
    </div>
    <div id="affixes">
      <Input prefix={0} suffix={0} defaultValue="x" allowClear={{ tabIndex: 0, clearIcon: 0 }} />
    </div>
    <div id="disabled-clear">
      <Input allowClear={{ disabled: true }} defaultValue="kept" />
    </div>
    <InputOTP length={2} status="error" />
    <CheckboxGroup options={['Blue']} classNames={slots('choices')} styles={{ itemLabel: { color: 'blue' } }} />
    <RadioGroup options={['Red']} classNames={slots('modes')} styles={() => ({ item: { color: 'red' } })} />
    <TypographyText shimmer={{ duration: [1.5, 0.5] }}>Wait</TypographyText>
    <Statistic value={1e-7} precision={8} />
    <Slider range defaultValue={[5, 10]} ariaDescribedByForHandle={['low', 'high']} />
    <span id="low">Lower limit</span><span id="high">Upper limit</span>
  </ConfigProvider>

  <ConfigProvider inputNumber={{ allowClear: { label: 'Clear amount', tabIndex: -1 } }}>
    <InputNumber id="amount" bind:value={count} allowClear={{ tabIndex: 0 }}
      onChange={value => log.push(String(value))} onClear={() => log.push('clear')} />
    <InputNumber id="owned" bind:value={() => accepted, rejectClear} allowClear={{ label: 'Clear owned' }} />
    <InputNumber id="locked" defaultValue={2} allowClear={{ disabled: true }} />
  </ConfigProvider>
  <output id="log">{JSON.stringify({ count, log })}</output>

  <Form labelAlign="start">
    <FormItem name={0} label="Account"><Input id={fieldId} /></FormItem>
  </Form>
  <button type="button" onclick={() => { fieldId = 'new-id'; }}>Rename control</button>
  <Checkbox indeterminate>Mixed</Checkbox>
  <TypographyText editable={{ triggerType: ['text', 'icon'], onStart: () => edits++ }}>
    Editable
  </TypographyText>
  <output id="edits">{edits}</output>
  <div id="beams" bind:this={target} style="position: relative;">Beams</div>
  <BorderBeam {target} count={7} size={22} items={beams ? [{ color: 'red' }, { size: 0 }] : []} />
  <button type="button" onclick={() => { beams = false; }}>Remove beams</button>
  <Upload defaultFileList={[{ uid: '1', name: 'doc.txt', linkProps: '{broken', url: '/doc' }]}
    onFocus={event => { focus = event.currentTarget.tagName; }}
  ><button type="button">Select file</button></Upload>
  <output id="upload-focus">{focus}</output>
</section>
