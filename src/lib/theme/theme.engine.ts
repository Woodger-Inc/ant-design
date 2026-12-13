import defaultSeed from './theme-seed';
import { defaultAlgorithm, darkAlgorithm, compactAlgorithm } from './theme-algorithms.engine';
import { formatAliasToken } from './theme-alias.engine';
import type { AliasToken, MapToken } from './theme-token.types';
import type { ThemeConfig } from '../types';

/** Use the default algorithm for an empty chain, just like ConfigProvider. */
export function getDesignToken(config?: ThemeConfig): AliasToken {
  const algorithm = config?.algorithm;
  const chain = typeof algorithm === 'function' ? [algorithm] : algorithm;
  const algorithms = chain?.length ? chain : [defaultAlgorithm];
  const seed = { ...defaultSeed, ...config?.token };
  const override = config?.token;

  const mapToken = algorithms.reduce<MapToken | undefined>(
    (previous, derive) => derive(seed, previous),
    undefined
  );

  return formatAliasToken({ ...mapToken!, override });
}

/** Static part of theme API; context/useToken are located in theme-context.svelte.ts. */
export const theme = {
  defaultSeed,
  defaultAlgorithm,
  darkAlgorithm,
  compactAlgorithm,
  getDesignToken
};
