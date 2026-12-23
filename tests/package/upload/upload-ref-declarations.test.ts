import { expect, test } from 'vitest';
import { checkDeclarations } from '../check-declarations';

test('checks the public UploadDragger ref and its emitted declarations in strict mode', () => {
  const fixtureURL = new URL('./upload-ref.types.ts', import.meta.url);

  expect(checkDeclarations(fixtureURL, ['vite/client'])).toBe('');
});
