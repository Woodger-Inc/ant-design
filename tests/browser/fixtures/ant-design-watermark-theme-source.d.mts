import type { BrowserContext } from '@playwright/test';
import type { WatermarkThemeSample } from './watermark-theme-presets';

/** Independent React measurements when the verified release archives are available. */
export function measureWatermarkSource(
  context: BrowserContext,
  config: WatermarkThemeSample['config']
): Promise<{
  metrics: WatermarkThemeSample['metrics'];
  images: Record<string, string>;
} | undefined>;
