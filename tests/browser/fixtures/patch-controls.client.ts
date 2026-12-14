import { mount } from 'svelte';
import PatchControls from './PatchControls.svelte';

const target = document.getElementById('root');
if (!target) {
  throw new Error('Missing controls fixture root');
}
mount(PatchControls, { target });
