// Adjust only the default count background when comparing the archived Badge samples.
import { badgeFill } from '../theme/contrast-expectations';

/** Some samples use the same sup for a dot, or explicitly request a status color. */
export function withCountContrast<T extends {
  indicator: { background: string; dot?: boolean } | null;
  kind?: string | null;
  prefixClasses?: { indicator: string[] };
}>(sample: T | undefined, status?: string) {
  if (!sample) throw new Error('Missing badge measurement');

  const { indicator, kind, prefixClasses } = sample;
  const dot = indicator?.dot || prefixClasses?.indicator.some(name => name.endsWith('-dot'));
  if (!indicator || dot || status || (kind && kind !== 'number')) {
    return sample;
  }

  return {
    ...sample,
    indicator: { ...indicator, background: badgeFill(indicator.background) }
  };
}
