// The archived palette and geometry come from Ant Design 6.6.8. The 6.7.3 time panel
// centers rows in the available width and removes the old leading indentation.

/** Expect zero inline padding on both LTR and RTL cells while retaining every other metric. */
export function withCenteredTimeCells<T extends {
  selectedTime: object | null;
  normalTime: object | null;
}>(metrics: T) {
  const padding = { 'padding-left': '0px', 'padding-right': '0px' };

  return {
    ...metrics,
    selectedTime: metrics.selectedTime && { ...metrics.selectedTime, ...padding },
    normalTime: metrics.normalTime && { ...metrics.normalTime, ...padding }
  };
}
