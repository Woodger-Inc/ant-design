// Compare computed foreground and opaque surface colors in the browser's sRGB color space.
import { expect } from '../test';

// Computed color-mix() values use normalized sRGB channels, unlike rgb() and rgba().
function channels(color: string) {
  const values = color.match(/[\d.]+/g)?.map(Number);
  if (!values || !/^(rgba?\(|color\(srgb )/.test(color)) {
    throw new Error(`Unexpected computed color: ${color}`);
  }

  const scale = color.startsWith('rgb') ? 255 : 1;
  return { rgb: values.slice(0, 3).map(value => value / scale), alpha: values[3] ?? 1 };
}

// WCAG 2.2 relative luminance uses linear sRGB.
function luminance(rgb: number[]) {
  const [red, green, blue] = rgb.map(value =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  );

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

// Blend translucent text with its actual surface before computing the contrast ratio.
export function contrast(text: string, background: string, backdrop?: string) {
  const ink = channels(text);
  const surface = channels(background);
  if (backdrop && surface.alpha !== 1) {
    const base = channels(backdrop);
    expect(base.alpha).toBe(1);
    surface.rgb = surface.rgb.map((value, i) =>
      value * surface.alpha + base.rgb[i] * (1 - surface.alpha));
  }
  else {
    expect(surface.alpha).toBe(1);
  }

  const visible = ink.rgb.map((value, i) => value * ink.alpha + surface.rgb[i] * (1 - ink.alpha));
  const foreground = luminance(visible);
  const backgroundLuminance = luminance(surface.rgb);

  const lighter = Math.max(foreground, backgroundLuminance);
  const darker = Math.min(foreground, backgroundLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}
