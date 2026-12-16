import { applyActionFill } from '../theme/contrast-expectations';

// The archived palette and geometry come from Ant Design 6.6.8. The 6.7.3 time panel
// centers rows in the available width and removes the old leading indentation.

/** Expect zero inline padding on both LTR and RTL cells and check the default action fills. */
export function withCenteredTimeCells<T extends {
  selectedDate?: { 'background-color': string } | null;
  ok?: { 'background-color': string } | null;
  selectedTime: object | null;
  normalTime: object | null;
}>(metrics: T, defaultPalette = true) {
  const padding = { 'padding-left': '0px', 'padding-right': '0px' };

  const expected = structuredClone(metrics);
  if (defaultPalette) {
    applyActionFill(expected.selectedDate);
    applyActionFill(expected.ok);
  }

  return {
    ...expected,
    selectedTime: metrics.selectedTime && { ...metrics.selectedTime, ...padding },
    normalTime: metrics.normalTime && { ...metrics.normalTime, ...padding }
  };
}
