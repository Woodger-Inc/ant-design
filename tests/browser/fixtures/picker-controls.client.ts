import '@woodger/antd/styles.css';
import { mount } from 'svelte';
import PickerControlsFixtures from './PickerControlsFixtures.svelte';

const target = document.getElementById('root');
if (!target) {
  throw new Error('Missing picker controls target');
}

mount(PickerControlsFixtures, { target });
