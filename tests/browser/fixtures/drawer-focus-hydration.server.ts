import { render } from 'svelte/server';
import DrawerFocusFixtures from './DrawerFocusFixtures.svelte';

/** Renders the initial open panel for either hydration profile. */
export function renderFocusDrawer(moveAfterOpen = false) {
  return render(DrawerFocusFixtures, {
    props: {
      initialProfile: moveAfterOpen ? 'default' : 'mask-false-no-auto',
      initialOpen: true,
      moveAfterOpen
    }
  });
}
