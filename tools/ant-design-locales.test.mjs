// Check source dictionaries and additions without importing dist or requiring an archive.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'svelte/compiler';
import { describe, expect, it } from 'vitest';
import { checkLocale } from '../tests/locale-coverage.ts';
import catalog from '../tests/package/fixtures/ant-design-locales-reference.json';
import additions from './locale-labels.json';

const files = import.meta.glob('../src/lib/locale/*.ts', { eager: true, import: 'default' });
const locales = Object.fromEntries(Object.entries(files).map(([file, locale]) => {
  const code = file.slice(file.lastIndexOf('/') + 1, -3);
  return [code, locale];
}));

// Group matching paths by language set so a shared phrase only needs reviewing once.
function reviewMatches(matches) {
  if (!matches.length) return;

  const byField = Object.groupBy(matches, match => match.path);
  const byLanguages = new Map();
  for (const [path, entries] of Object.entries(byField)) {
    const languages = entries.map(entry => entry.code).join(', ');
    const paths = byLanguages.get(languages) ?? [];
    paths.push(path);
    byLanguages.set(languages, paths);
  }

  const details = Array.from(byLanguages, ([codes, paths]) => `${codes}\n  ${paths.join(', ')}`);
  const summary = `${matches.length} labels match English. Review these translations:`;
  console.warn([summary, ...details].join('\n'));
}

// Only direct literals can be diagnosed here. The browser exercises computed accessible names.
function literalLabel(attribute) {
  const parts = attribute.value;
  const part = Array.isArray(parts) && parts.length === 1 ? parts[0] : parts;
  if (part.type === 'Text') return part.data;
  const expression = part.expression;
  if (expression?.type === 'Literal') return expression.value;
  if (expression?.type === 'TemplateLiteral' && !expression.expressions.length) {
    return expression.quasis[0].value.cooked;
  }
}

// Inspect parsed markup only. Text in scripts, documentation and comments is not a label.
function collectLabels(node, file, violations) {
  if (!node || typeof node !== 'object') return;
  if (node.type === 'Attribute' && ['aria-label', 'ariaLabelForHandle'].includes(node.name)) {
    const label = literalLabel(node);
    // An explicit renderPanel: undefined requests the original rc-tour panel, including its copy.
    if (file === 'tour/TourDefaultPanel.svelte' && label === 'Close') return;
    if (label) violations.push(`${file}: ${node.name}="${label}"`);
    return;
  }
  for (const child of Object.values(node)) collectLabels(child, file, violations);
}

describe('Control label coverage', () => {
  it('keeps literal accessible names out of component markup', () => {
    const root = new URL('../src/lib/', import.meta.url);
    const violations = [];
    for (const name of readdirSync(root, { recursive: true })) {
      if (!name.endsWith('.svelte')) continue;
      const source = readFileSync(new URL(name, root), 'utf8');
      if (!/aria-label|ariaLabelForHandle/.test(source)) continue;
      const { fragment } = parse(source, { modern: true });
      collectLabels(fragment, name.replaceAll('\\', '/'), violations);
    }
    expect(violations).toEqual([]);
  });

  it('requires regeneration after editing or removing translations', () => {
    const digest = createHash('sha256').update(JSON.stringify(additions)).digest('hex');
    expect(digest, 'Run node tools/ant-design-locales.mjs').toBe(catalog.additionsSha256);
  });

  it('checks every source dictionary before English fallback', () => {
    const codes = Object.keys(catalog.locales).sort();
    expect(Object.keys(locales).sort()).toEqual(codes);
    expect(Object.keys(additions).sort()).toEqual(codes);
    const errors = [];
    const identical = [];

    for (const code of codes) {
      const locale = locales[code];
      const result = checkLocale(code, locales.en_US, locale);
      errors.push(...result.errors);
      identical.push(...result.identical.map(path => ({ code, path })));
      expect(locale, `${code}: regenerate with node tools/ant-design-locales.mjs`)
        .toMatchObject(additions[code]);
      expect(locale.Calendar).toBe(locale.DatePicker);
    }

    reviewMatches(identical);
    expect(errors).toEqual([]);
  });
});
