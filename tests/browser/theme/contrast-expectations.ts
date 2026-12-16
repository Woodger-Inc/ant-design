// Translate only affected default colors in the independent React measurements.
// The browser readings, authored palettes, geometry and other style fields stay unchanged.

/** White text on the default blue needs a darker fill. */
export function actionFill(color: string) {
  return color === 'rgb(22, 119, 255)' ? 'rgb(22, 104, 220)' : color;
}

/** Blue text sits on a light surface in the default preset. */
export function actionInk(color: string) {
  return color === 'rgb(22, 119, 255)' ? 'rgb(9, 88, 217)' : color;
}

/** Apply the action fill to a button or selected calendar cell, if present. */
export function applyActionFill(style?: { 'background-color': string } | null) {
  if (style) style['background-color'] = actionFill(style['background-color']);
}

/** A numeric badge has white text. Dots and status marks keep their original colors. */
export function badgeFill(color: string) {
  if (color === 'rgb(255, 77, 79)') return 'rgb(217, 54, 62)';
  if (color === 'rgb(220, 68, 70)') return 'rgb(173, 57, 58)';
  return color;
}

/** Use secondary text on plain surfaces that would otherwise show the tertiary default. */
export function secondaryText(color: string) {
  return color === 'rgba(0, 0, 0, 0.45)' ? 'rgba(0, 0, 0, 0.65)' : color;
}

/** A configured algorithm owns its palette. These fixtures reset or leave it in three scopes. */
export function usesDefaultPalette(config: object, scope: string) {
  return !('algorithm' in config) || ['outside', 'reset', 'sibling'].includes(scope);
}
