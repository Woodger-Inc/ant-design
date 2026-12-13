import { expectTypeOf } from 'vitest';
import type {
  AvatarGroupMax, PopoverProps, RateProps, SliderTooltipConfig, TooltipProps,
  TypographyContent, TypographyEllipsisConfig
} from '@woodger/antd';

// The owner supplies the anchor. All remaining popup options must survive the package boundary.
type TooltipOptions = Omit<TooltipProps, 'children'>;
type StarTooltip = NonNullable<RateProps['tooltips']>[number];

expectTypeOf<StarTooltip>().toEqualTypeOf<string | TooltipOptions>();
expectTypeOf<TypographyEllipsisConfig['tooltip']>()
  .toEqualTypeOf<TypographyContent | TooltipOptions>();
expectTypeOf<AvatarGroupMax['popover']>()
  .toEqualTypeOf<Omit<PopoverProps, 'children'> | undefined>();

// The handle has no wrapper. Slider owns the caption, visibility and root class.
type HandleOptions = Omit<TooltipOptions, 'title' | 'defaultOpen' | 'class' | 'style' | 'classNames'>;

expectTypeOf<Omit<SliderTooltipConfig, 'formatter'>>().toEqualTypeOf<HandleOptions>();
