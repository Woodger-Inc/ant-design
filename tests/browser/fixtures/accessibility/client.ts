import { mount } from 'svelte';
import Examples from './Examples.svelte';

const target = document.getElementById('app');
if (!target) {
  throw new Error('The accessibility examples require an app root');
}

const query = new URLSearchParams(location.search);
mount(Examples, {
  target,
  props: { group: query.get('group'), dark: query.get('theme') === 'dark' }
});
