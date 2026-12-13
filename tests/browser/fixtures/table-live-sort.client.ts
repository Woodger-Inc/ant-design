import '@woodger/antd/styles.css';
import { mount } from 'svelte';
import Fixture from './TableLiveSortFixture.svelte';

const target = document.getElementById('root');
if (!target) {
  throw new Error('Missing the live table sort target');
}

mount(Fixture, { target });
