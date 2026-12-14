import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import FormDescriptionControls from '../../browser/fixtures/FormDescriptionControls.svelte';

it('links each server-rendered control to its own help and extra after the owner', () => {
  const { body } = render(FormDescriptionControls);
  const fields = [...body.matchAll(/aria-describedby="owner ([^" ]+)-help ([^" ]+)_extra"/g)];

  expect(fields).toHaveLength(3);
  expect(new Set(fields.map(([, id]) => id)).size).toBe(3);
  for (const [, help, extra] of fields) {
    expect(help).toBe(extra);
    expect(body).toContain(`id="${help}-help"`);
    expect(body).toContain(`id="${extra}_extra"`);
  }
});
