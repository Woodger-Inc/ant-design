// Keep inline style objects intact until the tab pane merges its own style layers.
import { createGroupMotion } from '../motion/group-motion.dom';
import { mergeInlineStyleLayers } from '../style/inline-style-layers.engine';
import type { CSSStyle } from '../style/inline-style.types';
import type { TabsPaneMotion } from './tabs-motion.types';

export interface TabsPaneMotionState {
  running: boolean;
  className?: string;
  style?: CSSStyle;
}

/** Use the latest pane configuration for visibility notifications. */
export function createTabsPaneMotion(
  node: HTMLDivElement,
  publish: (state: TabsPaneMotionState, commit?: boolean) => void
) {
  let style: CSSStyle | undefined;
  return createGroupMotion<TabsPaneMotion | undefined>(node, {
    // A new transition must not inherit the previous pane style.
    resetStyle() {
      style = undefined;
    },
    // Suppress transitions on the first frame of a prepared pane.
    startStyle(value, prepared) {
      style = prepared
        ? mergeInlineStyleLayers('transition:none', value || undefined)
        : value || undefined;
    },
    // Retain the object returned by the active hook.
    activeStyle(value) {
      style = value || undefined;
    },
    // Only layout hooks need a synchronous DOM commit.
    publish(running, className, commit) {
      publish({ running, className, style }, commit);
    }
  });
}
