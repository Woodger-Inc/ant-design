import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createDesignTokenState, defaultThemeConfig, mergeThemeConfig } from './theme-config.engine';
import { theme } from './theme.engine';
import type { ThemeConfig } from '../types';
import type { MappingAlgorithm } from './theme-token.types';

type AlgorithmName = 'defaultAlgorithm' | 'darkAlgorithm' | 'compactAlgorithm';
interface SerializedConfig extends Omit<ThemeConfig, 'algorithm' | 'components'> {
  algorithm?: AlgorithmName[];
  components?: Record<string, Record<string, unknown> & {
    algorithm?: boolean | AlgorithmName[];
  }>;
}
interface ReferenceCase {
  name: string;
  configs: SerializedConfig[];
  token: Record<string, unknown>;
  tokenKeys: string[];
  cssVar: unknown;
  cssVarKeys: string[];
  hashId: string;
  map: unknown;
}

const referenceUrl = new URL(
  '../../../tests/reference/ant-design-theme-context-reference.json',
  import.meta.url
);
const reference: {
  reference: { version: string; revision: string; archiveSha256: string; source: string; };
  cases: ReferenceCase[];
} = JSON.parse(readFileSync(referenceUrl, 'utf8'));

function algorithms(names: AlgorithmName[]): MappingAlgorithm[] {
  return names.map(name => theme[name]);
}

function config(input: SerializedConfig): ThemeConfig {
  const { algorithm, components, ...rest } = input;

  return {
    ...rest,
    ...(algorithm ? { algorithm: algorithms(algorithm) } : {}),
    ...(components ? { components: Object.fromEntries(Object.entries(components)
      .map(([name, value]) => [name, {
        ...value,
        ...(Array.isArray(value.algorithm) ? { algorithm: algorithms(value.algorithm) } : {})
      }])) } : {})
  };
}

describe('Ant Design 6.7.4 official UMD ConfigProvider/useToken conformance', () => {
  it('uses the pinned source artifact and public hook output', () => {
    expect(reference.reference).toMatchObject({
      version: '6.7.4',
      revision: 'f7d669e065e0d1a4cc0f36c9afbb37a98a699812',
      archiveSha256: 'faabef25e55c24ebce25a0c220cf4f79e0f8a60f562f51c3b7d0e6fa97b2d7fb',
      source: 'package/dist/antd.js'
    });
    expect(reference.cases).toHaveLength(23);
  });

  for (const sample of reference.cases) {
    it(`reproduces current raw/CSS-variable token values and scope hash for ${sample.name}`, () => {
      let merged = defaultThemeConfig;
      for (const [index, input] of sample.configs.entries()) {
        merged = mergeThemeConfig(config(input), merged, `reference-${index}`);
      }

      const result = createDesignTokenState(merged);

      // Cache key depends on the composition of the tokens; after removing the fields, the current values are checked.
      const { _tokenKey, ...token } = result.token;

      expect(token).toStrictEqual(sample.token);
      expect(Object.keys(token)).toStrictEqual(sample.tokenKeys);
      expect(result.cssVar).toStrictEqual(sample.cssVar);
      expect(Object.keys(result.cssVar)).toStrictEqual(sample.cssVarKeys);
      const expectedHash = sample.hashId && sample.hashId.replace(
        /^css-/, process.env.NODE_ENV !== 'production' ? 'css-dev-only-do-not-override-' : 'css-'
      );

      expect(result.hashId).toBe(expectedHash);
      expect(result.theme.getDerivativeToken(theme.defaultSeed)).toStrictEqual(sample.map);
    });
  }
});
