import '@woodger/antd/styles.css';
import { hydrate } from 'svelte';
import DrawerFocusFixtures from './DrawerFocusFixtures.svelte';

const target = document.getElementById('root');
if (!target) throw new Error('Missing server-rendered Drawer');

// Connects the Svelte to the already inserted server dialog.
target.addEventListener('hydrate-drawer-focus', () => {
  const moveAfterOpen = new URLSearchParams(location.search).has('move');
  hydrate(DrawerFocusFixtures, {
    target,
    props: {
      initialProfile: moveAfterOpen ? 'default' : 'mask-false-no-auto',
      initialOpen: true,
      moveAfterOpen
    },
    recover: false
  });
  target.dataset.hydrated = 'true';
}, { once: true });
target.dataset.hydrationReady = 'true';
