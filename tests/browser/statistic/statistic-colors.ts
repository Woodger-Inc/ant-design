// Statistic titles use the default secondary text color on the native theme.
import { secondaryText } from '../theme/contrast-expectations';

/** Preserve every authored slot value and the original React samples. */
export function statisticColors<T extends Record<string, {
  slots: { title: { color: string } | null };
}>>(source: T) {
  const expected = structuredClone(source);
  for (const { slots } of Object.values(expected)) {
    if (slots.title) slots.title.color = secondaryText(slots.title.color);
  }
  return expected;
}
