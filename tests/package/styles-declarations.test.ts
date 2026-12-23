import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { checkDeclarations } from './check-declarations';

test('publishes stylesheet declarations for TypeScript consumers without ambient CSS types', () => {
  const entry = new URL('./styles.types.ts', import.meta.url);

  expect(checkDeclarations(entry, [])).toBe('');
});

test('resolves the public stylesheet to the built CSS file at runtime', () => {
  const require = createRequire(import.meta.url);
  const expected = fileURLToPath(new URL('../../dist/src/styles.css', import.meta.url));

  expect(require.resolve('@woodger/antd/styles.css')).toBe(expected);
});
