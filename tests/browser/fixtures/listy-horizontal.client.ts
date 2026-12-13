import '@woodger/antd/styles.css';
import { mount } from 'svelte';
import Fixture from './ListyHorizontalFixture.svelte';

const target = document.getElementById('root');
if (!target) {
  throw new Error('Missing the horizontal Listy mount target');
}

const direction = new URLSearchParams(location.search).has('rtl') ? 'rtl' : 'ltr';
mount(Fixture, { target, props: { direction } });
