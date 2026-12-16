// Plain headers and dark sidebars no longer inherit dark text on the default navy surface.
const defaultInks = new Set([
  'rgba(0, 0, 0, 0.88)', 'rgba(0, 0, 0, 0.85)', 'rgba(255, 255, 255, 0.85)', 'rgb(31, 41, 51)'
]);

interface LayoutSurface {
  background?: string;
  'background-color'?: string;
  color: string;
  borderTopColor?: string;
}

/** The unpainted border follows currentColor, as does the content of the Sider body. */
function useLightText(surface: LayoutSurface) {
  if (surface.borderTopColor === surface.color) surface.borderTopColor = 'rgb(255, 255, 255)';
  surface.color = 'rgb(255, 255, 255)';
}

/** Change only the default surface and its inherited foreground in a copy of the measurements. */
export function applyLayoutColors(slots: {
  header: LayoutSurface;
  sider?: LayoutSurface;
  body?: LayoutSurface;
  'standalone-header'?: LayoutSurface;
  'standalone-sider'?: LayoutSurface;
}) {
  for (const part of [slots.header, slots.sider, slots['standalone-header'], slots['standalone-sider']]) {
    if (!part || (part.background ?? part['background-color']) !== 'rgb(0, 21, 41)') continue;
    if (!defaultInks.has(part.color)) continue;

    if (part === slots.sider && slots.body?.color === part.color) useLightText(slots.body);
    useLightText(part);
  }
}
