// Check the built declarations in isolation from the project's ambient types and skipLibCheck.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Use the installed compiler with the fixture's explicit list of ambient type packages.
export function checkDeclarations(fixture: URL, types: string[]) {
  const manifest = import.meta.resolve('typescript/package.json');
  const compiler = fileURLToPath(new URL('./bin/tsc', manifest));

  return execFileSync(process.execPath, [
    compiler,
    '--ignoreConfig',
    '--target', 'esnext',
    '--module', 'esnext',
    '--moduleResolution', 'bundler',
    '--noEmit',
    '--strict',
    '--noUncheckedSideEffectImports',
    '--skipLibCheck', 'false',
    '--types', types.join(','),
    fileURLToPath(fixture)
  ], { encoding: 'utf8' });
}
