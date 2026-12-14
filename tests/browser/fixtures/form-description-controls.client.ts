import { mount } from 'svelte';
import FormDescriptionControls from './FormDescriptionControls.svelte';

const target = document.getElementById('root');
if (!target) {
  throw new Error('Missing form description fixture root');
}
mount(FormDescriptionControls, { target });
