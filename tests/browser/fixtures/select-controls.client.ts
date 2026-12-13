import '@woodger/antd/styles.css';
import { mount } from 'svelte';
import Fixture from './SelectControlsFixture.svelte';

const target = document.getElementById('mount');
if (!target) {
  throw new Error('Missing Select controls fixture root');
}

mount(Fixture, { target });
