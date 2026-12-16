// SSR emits the controlled element before any options or calendar content are requested.
import { expect } from 'vitest';

/** Check every editor, including pairs of range inputs that share a single dialog. */
export function expectClosedPopups(body: string, role: 'listbox' | 'tree' | 'dialog') {
  const html = body.replace(/<!--[\s\S]*?-->/g, '');
  const fields = html.match(/<(?:input|textarea)\b[^>]*\srole="combobox"[^>]*>/g) ?? [];
  const targets = new Set<string>();
  expect(fields.length).toBeGreaterThan(0);

  for (const field of fields) {
    expect(field).toContain('aria-expanded="false"');
    expect(field).not.toContain('aria-activedescendant=');
    const id = field.match(/\saria-controls="([^"]+)"/)?.[1];
    if (!id) throw new Error(`Missing controlled ${role} on ${field}`);
    targets.add(id);
  }

  const panels = (html.match(/<div\b[^>]*>/g) ?? []).filter(tag => tag.includes(`role="${role}"`));
  expect(panels).toHaveLength(targets.size);
  for (const id of targets) {
    const identifier = ` id="${id}"`;
    expect(html.split(identifier)).toHaveLength(2);
    const panel = panels.find(tag => tag.includes(identifier));
    if (!panel) throw new Error(`Missing ${role} with id ${id}`);

    expect(panel).toMatch(/\shidden[\s=>]/);
    expect(panel).toMatch(/\sinert[\s=>]/);
    expect(panel).not.toContain('popover=');
    expect(html).toContain(`${panel}</div>`);
  }
}
