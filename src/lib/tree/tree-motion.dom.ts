// The branch owner supplies previous visibility and consumes serialized group styles.
import { createGroupMotion } from '../motion/group-motion.dom';
import { inlineStyleText } from '../style/inline-style-layers.engine';
import type { CSSStyle } from '../style/inline-style.types';
import type { TreeMotionConfig } from './tree-motion.types';

export interface TreeGroupMotionState {
  running: boolean;
  className?: string;
  style?: string;
}

/** Allow a newly mounted group to continue a transition from the previous branch state. */
export function createTreeGroupMotion(
  node: HTMLDivElement,
  publish: (state: TreeGroupMotionState, commit?: boolean) => void,
  onVisible: (visible: boolean) => void,
  previous?: boolean
) {
  let style: string | undefined;
  return createGroupMotion<TreeMotionConfig>(node, {
    onVisible,
    // A new transition must not inherit a previous height.
    resetStyle() {
      style = undefined;
    },
    // Match the hook's style representation so its transition can override the default.
    startStyle(value, prepared) {
      let transition: CSSStyle | undefined;
      if (prepared) {
        transition = value && typeof value === 'object' ? { transition: 'none' } : 'transition:none';
      }
      style = inlineStyleText(transition, value || undefined) || undefined;
    },
    // A canceled hook must not trigger serialization of an obsolete style object.
    activeStyle(value, current) {
      if (current) style = inlineStyleText(value || undefined) || undefined;
    },
    // Only layout hooks need a synchronous DOM commit.
    publish(running, className, commit) {
      publish({ running, className, style }, commit);
    }
  }, previous);
}
