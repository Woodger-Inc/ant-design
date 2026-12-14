// Tag maps preset and custom colors to the chosen variant without changing provider state.

import { FastColor } from '../color/fast-color.engine';
import { darkAlgorithm } from '../theme/theme-algorithms.engine';
import { presetColors } from '../theme/theme-token.types';
import type { ResolvedThemeConfig } from '../types';
import type { TagProps, TagVariant } from './tag.types';

const statusTokens = {
  processing: 'colorInfo',
  success: 'colorSuccess',
  warning: 'colorWarning',
  error: 'colorError'
} as const;

// A CSS color string can match a property inherited from Object.prototype.
function hasStatusToken(color: string | undefined): color is keyof typeof statusTokens {
  return color !== undefined && Object.hasOwn(statusTokens, color);
}

// Resolve the tag palette with the local variant taking precedence over context.
export function getTagColor(
  props: Pick<TagProps, 'color' | 'variant'>,
  contextVariant?: TagVariant
) {
  const variant = props.variant || contextVariant || 'filled';
  let color = props.color;
  if (color === undefined && variant === 'solid') color = 'default';

  const preset = presetColors.some(preset => color === preset);
  const status = color === 'default' || hasStatusToken(color);
  const style: (readonly [string, string])[] = [];
  if (!preset && !status && color) {
    if (variant === 'solid') {
      style.push(['background-color', props.color!]);
    }
    else {
      const inputColor = new FastColor(color);
      const hsl = inputColor.toHsl();
      hsl.l = 0.95;
      const background = new FastColor(hsl);
      style.push(['background-color', background.toHexString()], ['color', props.color!]);
      if (variant === 'outlined') style.push(['border-color', props.color!]);
    }
  }

  return { variant, color, preset, internal: preset || status, style };
}

// Adapt only built-in dark pairs. An explicit foreground or surface belongs to the caller.
export function usesDarkStatusColors(
  color: TagProps['color'],
  variant: TagVariant,
  theme: ResolvedThemeConfig
) {
  if (!hasStatusToken(color)) {
    return false;
  }

  const accent = statusTokens[color];
  const pair = variant === 'solid' ? 'colorTextLightSolid' : `${accent}Bg` as const;
  const tag = theme.components?.Tag;
  if (theme.token?.[accent] !== undefined || tag?.[accent] !== undefined
    || theme.token?.[pair] !== undefined || tag?.[pair] !== undefined) {
    return false;
  }

  const algorithm = tag?.algorithm && tag.algorithm !== true ? tag.algorithm : theme.algorithm;
  if (!algorithm) {
    return theme.mode === 'dark';
  }

  return typeof algorithm === 'function'
    ? algorithm === darkAlgorithm
    : algorithm.includes(darkAlgorithm);
}
