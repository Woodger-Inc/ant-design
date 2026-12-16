// Tour compares the original styles with a darker fill for the primary navigation action.
import { actionFill } from '../theme/contrast-expectations';

// Only the primary navigation button carries white text over the default fill.
export function tourColors<T extends { next: { 'background-color': string } | null }>(source: T) {
  const next = source.next;
  return {
    ...source,
    next: next && { ...next, 'background-color': actionFill(next['background-color']) }
  };
}
