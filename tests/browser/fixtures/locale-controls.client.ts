import '@woodger/antd/styles.css';
import { mount } from 'svelte';
import english from '@woodger/antd/locale/en_US';
import LocaleControls from './LocaleControls.svelte';

// Distinct values prevent an English default or another control's translation from passing.
function markers(section: string, fields?: object) {
  const keys = Object.keys(fields ?? {});
  return Object.fromEntries(keys.map(key => [key, `[${section}.${key}]`]));
}

const locale = {
  ...english,
  Input: { otpCell: '[Input.otpCell ${index}/${total}]' },
  ColorPicker: markers('ColorPicker', english.ColorPicker),
  Image: markers('Image', english.Image),
  InputNumber: markers('InputNumber', english.InputNumber),
  Splitter: markers('Splitter', english.Splitter)
};
const target = document.getElementById('root');
if (!target) {
  throw new Error('Missing locale fixture root');
}
mount(LocaleControls, { target, props: { locale } });
