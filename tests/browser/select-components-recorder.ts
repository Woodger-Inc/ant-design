// Keep event identities, component registrations and DOM references local to one fixture.
import { createSelectSurfaceRecorder } from './select-surface-producers.mjs';
import type { ComponentsObservation } from './select-components-assertions';

export type Slot = 'root' | 'input';
type Registration = HTMLElement | {
  nativeElement: HTMLElement;
  inputElement?: HTMLElement;
  focus?: (options?: FocusOptions) => void;
  blur?: () => void
};
export type ReplacementContext = {
  attributes: Record<string, unknown>;
  register: (ref: Registration) => () => void
};

/** Record both the portable event projection and the raw object graph for reference checks. */
export function createComponentRecorder() {
  const recorder = createSelectSurfaceRecorder();
  const events: unknown[] = [];
  const rawEvents: unknown[] = [];
  const lifecycle: unknown[] = [];
  const elementRefs: Record<Slot, HTMLElement | undefined> = { root: undefined, input: undefined };
  const componentObservations: ComponentsObservation[] = [];

  // Preserve event order in both recordings.
  const event = (...args: unknown[]) => {
    events.push(recorder.encode(args));
    rawEvents.push(recorder.raw(args));
  };

  // Name callbacks consistently across separately rendered scenarios.
  const handler = <Value,>(name: string, fn: Value): Value => recorder.register(
    fn,
    { callback: 'icons-' + name }
  );

  // Capture targets while currentTarget still belongs to the dispatch.
  const project = (input: Event) => ({
    type: input.type,
    key: (input as KeyboardEvent).key,
    defaultPrevented: input.defaultPrevented,
    propagationStopped: input.cancelBubble,
    target: (input.target as Element | null)?.tagName,
    currentTarget: (input.currentTarget as Element | null)?.tagName
  });

  // Retain the live node separately from the portable lifecycle record.
  function recordRef(slot: Slot, value: HTMLElement | null | undefined) {
    elementRefs[slot] = value ?? undefined;
    lifecycle.push({ slot, event: value ? 'attach' : 'detach', tag: value?.tagName ?? null });
  }

  // Snippets expose the complete native attributes and registration callback.
  function recordComponent(slot: Slot, kind: string, context: ReplacementContext) {
    const observation = {
      slot,
      kind,
      context: recorder.encode(context),
      rawContext: recorder.raw(context),
      attributes: recorder.encode(context.attributes),
      rawAttributes: recorder.raw(context.attributes),
      own: recorder.own(context.attributes),
      register: recorder.raw(context.register)
    };
    componentObservations.push(observation);
    return context.attributes;
  }

  // Composite handles forward focus and blur to the registered element.
  function connectComponent(
    slot: Slot,
    kind: string,
    context: ReplacementContext,
    element: HTMLElement
  ) {
    let registration: Registration = element;
    if (kind === 'composite-native-only') {
      registration = { nativeElement: element };
    }
    else if (kind === 'composite') {
      registration = {
        nativeElement: element,
        focus: handler('composite-focus-' + slot, function focus(...args: [FocusOptions?]) {
          event('composite-focus', slot, args);
          element.focus(...args);
        }),
        blur: handler('composite-blur-' + slot, function blur(...args: unknown[]) {
          event('composite-blur', slot, args);
          element.blur();
        })
      };
    }

    const disconnect = context.register(registration);
    if (kind === 'element') recordRef(slot, element);
    return () => {
      disconnect();
      if (kind === 'element') recordRef(slot, undefined);
    };
  }

  return {
    recorder, events, rawEvents, lifecycle, elementRefs, componentObservations,
    event, handler, project, recordRef, recordComponent, connectComponent
  };
}
