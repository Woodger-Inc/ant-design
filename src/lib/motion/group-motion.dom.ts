// Tabs and Tree keep a mounted group while its visibility changes. Commit the DOM before
// layout hooks and invalidate frames, timers and async preparation on each transition.
// CSSMotion @rc-component/motion 1.3.3, MIT, vendor/LICENSE.rc-motion.
import type { CSSStyle } from '../style/inline-style.types';
import { createCssMotionFrame } from './css-motion-frame.dom';
import {
  getCssMotionClassName,
  type CssMotionName,
  type CssMotionPhase,
  type CssMotionStep
} from './css-motion.engine';

type MotionEvent = Event | { deadline: true };
type Prepare = (node: HTMLDivElement) => void | Promise<unknown>;
type Apply = (node: HTMLDivElement, event: null) => CSSStyle | void;
type End = (node: HTMLDivElement, event: MotionEvent) => boolean | void;
type Phase = Capitalize<CssMotionPhase>;
type GroupMotionConfig = {
  motionName?: CssMotionName;
  motionLeaveImmediately?: boolean;
  motionDeadline?: number;
  onVisibleChanged?: (visible: boolean) => void;
} & Partial<Record<`motion${Phase}`, boolean>>
  & Partial<Record<`on${Phase}Prepare`, Prepare>>
  & Partial<Record<`on${Phase}Start` | `on${Phase}Active`, Apply>>
  & Partial<Record<`on${Phase}End`, End>>;

interface GroupOwner {
  resetStyle(): void;
  startStyle(value: CSSStyle | void, prepared: boolean): void;
  activeStyle(value: CSSStyle | void, current: boolean): void;
  publish(running: boolean, className: string | undefined, commit: boolean): void;
  onVisible?: (visible: boolean) => void;
}

/** The owner retains its style representation and may supply visibility from a previous mount. */
export function createGroupMotion<Config extends GroupMotionConfig | undefined>(
  node: HTMLDivElement,
  owner: GroupOwner,
  previous?: boolean
) {
  if (!node.ownerDocument.defaultView) {
    throw new Error('Group motion requires a window');
  }
  const view = node.ownerDocument.defaultView;
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  const frames = createCssMotionFrame(view);
  const { onVisible } = owner;
  let config: Config | undefined;
  let enabled = true;
  let visible = false;
  let seen = false;
  let status: CssMotionPhase | undefined;
  let step: CssMotionStep | undefined;
  let active = true;
  let revision = 0;
  let deadline: number | undefined;
  let notification: number | undefined;

  // An omitted phase flag enables that phase.
  const supported = () => !!config?.motionName && enabled && !reduced.matches;
  const allowed = () => config?.[status === 'appear' ? 'motionAppear'
    : status === 'enter' ? 'motionEnter' : 'motionLeave'] !== false;

  // Read the latest configuration even if a prepare hook was already in flight.
  function handlers() {
    const prefix = status === 'appear' ? 'Appear' : status === 'enter' ? 'Enter' : 'Leave';
    return {
      prepare: config?.[`on${prefix}Prepare`],
      start: config?.[`on${prefix}Start`],
      active: config?.[`on${prefix}Active`],
      end: config?.[`on${prefix}End`]
    };
  }

  // A hook or a DOM commit can synchronously unmount this node or reverse the transition.
  function isCurrent(current: number) {
    return active && revision === current;
  }

  // Invalidate pending microtasks before releasing browser resources.
  function cancel() {
    revision++;
    frames.cancel();
    if (deadline !== undefined) view.clearTimeout(deadline);
    if (notification !== undefined) view.clearTimeout(notification);
    deadline = undefined;
    notification = undefined;
  }

  // A synchronous commit lets the next hook measure the updated classes and style.
  function update(commit = false) {
    const className = status && step
      ? getCssMotionClassName(config?.motionName, status, step)
      : undefined;
    owner.publish(status !== undefined, className, commit);
  }

  // CSS end events notify in a later task. Immediate completion only needs a DOM commit.
  function notifyVisible(passive: boolean) {
    const current = revision;
    const notify = () => {
      notification = undefined;
      if (!isCurrent(current)) {
        return;
      }
      if (onVisible) onVisible(visible);
      else config?.onVisibleChanged?.(visible);
    };

    if (passive) notification = view.setTimeout(notify, 0);
    else queueMicrotask(notify);
  }

  // An initially hidden group has no visibility change to report.
  function finish(passive = false) {
    cancel();
    status = undefined;
    step = undefined;
    owner.resetStyle();
    update();

    if (seen && (onVisible || config?.onVisibleChanged)) {
      notifyVisible(passive);
    }
    seen = true;
  }

  // Ignore descendant animations. The end hook may keep the transition active.
  function handleEnd(event: MotionEvent) {
    if (!active || !status || step !== 'active') {
      return;
    }
    if ('target' in event && event.target !== node) {
      return;
    }

    const current = revision;
    const result = handlers().end?.(node, event);
    if (isCurrent(current) && result !== false) finish(true);
  }

  // The deadline starts after publishing the active style.
  function activate(current: number) {
    step = 'active';
    const result = handlers().active?.(node, null);
    owner.activeStyle(result, isCurrent(current));
    if (!isCurrent(current)) {
      return;
    }

    update();
    const timeout = config?.motionDeadline;
    if (timeout && timeout > 0) {
      deadline = view.setTimeout(() => {
        deadline = undefined;
        if (isCurrent(current)) handleEnd({ deadline: true });
      }, timeout);
    }
  }

  // Even without a prepare hook, the start hook sees the prepared classes.
  function commitStart(current: number) {
    if (!isCurrent(current)) {
      return;
    }

    step = 'prepare';
    update(true);
    if (!isCurrent(current)) {
      return;
    }

    step = 'start';
    const result = handlers().start?.(node, null);
    if (!isCurrent(current)) {
      return;
    }

    owner.startStyle(result, Boolean(handlers().prepare));
    update(true);
    if (isCurrent(current)) frames.next(() => activate(current));
  }

  // Allow pending DOM updates and visibility notifications to settle before layout hooks.
  function start() {
    if (!supported()) {
      finish();
      return;
    }

    update();
    const current = revision;
    queueMicrotask(() => {
      if (isCurrent(current)) queueMicrotask(() => commitStart(current));
    });
  }

  // Resolve asynchronous measurements after the prepared DOM has had two frames.
  function prepare(measure: Prepare) {
    step = 'prepare';
    update();
    const current = revision;
    queueMicrotask(() => {
      if (!isCurrent(current)) {
        return;
      }
      update(true);
      if (!isCurrent(current)) {
        return;
      }

      const result = measure(node);
      if (!isCurrent(current)) {
        return;
      }

      frames.next(() => {
        void Promise.resolve(result).then(() => {
          if (isCurrent(current)) start();
        });
      });
    });
  }

  // Let pending measurements finish when reduced motion takes effect.
  function reduce() {
    if (reduced.matches && status && step !== 'prepare') finish();
  }

  node.addEventListener('transitionend', handleEnd);
  node.addEventListener('animationend', handleEnd);
  reduced.addEventListener('change', reduce);

  return {
    // Keep an in-flight transition when only the configuration changes.
    sync(next: boolean, options: Config, motionEnabled: boolean) {
      if (!active) {
        return;
      }
      config = options;
      enabled = motionEnabled;
      if (previous === next) {
        if (status && (!allowed() || !supported() && step !== 'prepare')) {
          finish();
        }
        else if (status) update();
        return;
      }

      const first = previous === undefined;
      previous = next;
      visible = next;
      seen ||= next || !first;
      cancel();
      if (next) {
        status = first ? 'appear' : 'enter';
      }
      else {
        status = !first || config?.motionLeaveImmediately ? 'leave' : undefined;
      }
      step = undefined;
      owner.resetStyle();

      if (!status || !allowed() || !supported() && !handlers().prepare) {
        finish();
        return;
      }

      const measure = handlers().prepare;
      if (measure) prepare(measure);
      else start();
    },
    // Discard deferred work and detach listeners from the specific document and node.
    destroy() {
      active = false;
      cancel();
      node.removeEventListener('transitionend', handleEnd);
      node.removeEventListener('animationend', handleEnd);
      reduced.removeEventListener('change', reduce);
    }
  };
}
