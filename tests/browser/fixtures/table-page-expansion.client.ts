import '@woodger/antd/styles.css';
import { mount } from 'svelte';
import Fixture from './TablePageExpansionFixture.svelte';

const target = document.getElementById('root');
if (!target) {
  throw new Error('Missing the table expansion mount target');
}

const query = new URLSearchParams(location.search);
mount(Fixture, { target, props: { controlled: query.has('controlled'), custom: query.has('custom') } });
