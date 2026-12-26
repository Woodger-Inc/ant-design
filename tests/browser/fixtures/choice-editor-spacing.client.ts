import { mount } from 'svelte';
import Fixture from './ChoiceEditorSpacingFixture.svelte';

const profile = new URLSearchParams(location.search).get('profile') ?? 'default';
const target = document.getElementById('root');
if (!target) {
  throw new Error('Missing choice editor spacing fixture root');
}

if (profile === 'stylesheet') {
  await import('@woodger/antd/styles.css');
}

mount(Fixture, { target, props: { profile } });
