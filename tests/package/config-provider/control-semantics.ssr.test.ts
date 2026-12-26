import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import ControlSemantics from '../../browser/fixtures/ControlSemantics.svelte';

it('passes effective control settings to semantic callbacks and honors local overrides', () => {
  const { body } = render(ControlSemantics);

  for (const marker of [
    'form-filled', 'ant-input-filled', 'city-large-true-filled-error', 'search-large-true',
    'otp-large-true', 'area-large-true', 'mentions-large', 'segment-large', 'ant-input-outlined'
  ]) {
    expect(body.includes(marker), marker).toBe(true);
  }
  const descriptions = [...body.matchAll(/aria-describedby="(custom[^"]*)"/g)];
  const helpId = body.match(/id="([^"]+-help)"/)?.[1];
  const extraId = body.match(/id="([^"]+_extra)"/)?.[1];
  expect(helpId).toBeDefined();
  expect(extraId).toBeDefined();
  expect(descriptions.map(match => match[1])).toEqual([`custom ${helpId} ${extraId}`, 'custom']);
  expect(body.match(/--area:\s*small-false/)?.[0]).toBeDefined();
  expect(body.match(/<button[^>]*context-clear local-clear[^>]*color:\s*purple/)?.[0])
    .toBeDefined();
});
