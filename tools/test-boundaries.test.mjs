// Checks the test harness boundary through source imports. Components load through the public
// package, and scenarios stay in the tests tree.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'svelte/compiler';
import * as ts from 'typescript/ast/is';
import { API } from 'typescript/sync';
import { describe, expect, it } from 'vitest';
import { registryFile } from './ant-design-common.mjs';
import { componentExportNames } from './ant-design-registry-core.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const testsRoot = join(root, 'tests');
const registryReader = join(testsRoot, 'porting-registry.ts');
const registrySource = join(root, registryFile);
const metadata = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const dependencies = new Set(Object.keys({
  ...metadata.peerDependencies,
  ...metadata.devDependencies
}));
const exactEntries = Object.keys(metadata.exports).filter(entry => !entry.includes('*'));
const publicEntries = new Set(exactEntries.map(entry =>
  entry === '.' ? metadata.name : metadata.name + entry.slice(1)
));

if (metadata.exports['./locale/*']) {
  // Allows specific locale modules from the public export pattern without requiring a build first.
  const locales = readdirSync(join(root, 'src/lib/locale'), { withFileTypes: true });
  for (const entry of locales) {
    if (entry.isFile() && /^[a-z]{2,3}_[A-Z]{2}\.ts$/.test(entry.name)) {
      const code = entry.name.slice(0, -3);
      publicEntries.add(`${metadata.name}/locale/${code}`);
    }
  }
}

// Visits only files where the harness declares JavaScript and Svelte imports.
function sourceFiles(directory) {
  const entries = readdirSync(directory, { withFileTypes: true });
  const sources = [];
  for (const entry of entries) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      sources.push(...sourceFiles(file));
    }
    else if (/\.(?:ts|mjs|svelte)$/.test(entry.name)) {
      sources.push(file);
    }
  }
  return sources;
}

// Returns both component script blocks in check order, module first and instance second.
function componentScripts(source) {
  const component = parse(source, { modern: true });
  const blocks = [component.module, component.instance].filter(Boolean);
  return blocks.map(block => source.slice(block.content.start, block.content.end));
}

// Reads static imports and exports from the AST without evaluating the files.
function* moduleReferences(api, file) {
  const source = readFileSync(file, 'utf8');
  const scripts = file.endsWith('.svelte') ? componentScripts(source) : [source];
  for (const script of scripts) {
    using ast = api.createSourceFile(file, script);
    for (const node of ast.sourceFile.statements) {
      if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) {
        yield node;
      }
    }
  }
}

// Preserve the original public name when an example uses a local alias.
function* exampleImports(api, file) {
  for (const node of moduleReferences(api, file)) {
    if (!ts.isImportDeclaration(node) || node.moduleSpecifier.text !== metadata.name) continue;

    const bindings = node.importClause?.namedBindings;
    if (node.importClause?.isTypeOnly || !bindings || !ts.isNamedImports(bindings)) continue;

    for (const item of bindings.elements) {
      if (!item.isTypeOnly) yield item.propertyName?.text ?? item.name.text;
    }
  }
}

describe('Package test import boundaries', () => {
  it('includes every public Svelte component in the accessibility example imports', () => {
    using api = new API();
    const entry = readFileSync(join(root, 'src/lib/index.ts'), 'utf8');
    const missing = new Set(componentExportNames(entry));
    const examples = join(testsRoot, 'browser/fixtures/accessibility');

    for (const file of sourceFiles(examples)) {
      if (!file.endsWith('.svelte')) continue;

      for (const name of exampleImports(api, file)) {
        missing.delete(name);
      }
    }

    expect([...missing]).toEqual([]);
  });

  const groups = Map.groupBy(sourceFiles(testsRoot), file =>
    file.endsWith('.svelte') ? 'Svelte fixtures' : 'test scripts'
  );
  it.each([...groups])('keeps %s within the allowed import boundaries', (_kind, files) => {
    using api = new API();
    const violations = [];
    for (const file of files) {
      for (const node of moduleReferences(api, file)) {
        const dependency = node.moduleSpecifier.text;
        let allowed;
        if (dependency.startsWith('.')) {
          const destination = resolve(dirname(file), dependency);
          const target = relative(testsRoot, destination);
          const localTestFile = target !== '..' && !target.startsWith('..' + sep) && !isAbsolute(target);
          const registryInput = file === registryReader && destination === registrySource;
          allowed = localTestFile || registryInput;
        }
        else if (dependency === metadata.name || dependency.startsWith(metadata.name + '/')) {
          allowed = publicEntries.has(dependency);
        }
        else {
          const packageName = dependency.startsWith('@')
            ? dependency.split('/').slice(0, 2).join('/')
            : dependency.split('/')[0];
          allowed = dependency.startsWith('node:') || dependencies.has(packageName);
        }
        if (!allowed) violations.push(`${relative(root, file)} imports ${dependency}`);
      }
    }

    expect(violations).toEqual([]);
  });
});
