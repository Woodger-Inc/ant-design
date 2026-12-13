import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import TreeSelectStyleFixtures from '../../browser/fixtures/TreeSelectStyleFixtures.svelte';

describe('TreeSelect CSS object styles in the public package', () => {
  it('renders the direct root style and the composed provider slots', () => {
    const { body } = render(TreeSelectStyleFixtures);

    expect(body).toContain('min-height:39px');
    expect(body).toContain('--tree-root:direct');
    expect(body).toContain('padding-inline-start:4px');
    expect(body).toContain('padding-inline-start:2px');
    expect(body).toContain('font-weight:500');
    expect(body).toContain('font-weight:650');
    expect(body.match(/--tree-config-unused:config/g)).toHaveLength(1);
    const popup = body.match(/<div[^>]*class="[^"]*probe-popup[^"]*"[^>]*>/)?.[0];
    expect(popup).toContain('padding-block:3px');
    expect(popup).not.toContain('--tree-root');
    expect(body).not.toContain('[object Object]');
  });
});
