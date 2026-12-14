// Verifies the official builds used for browser and server comparisons with Ant Design React.
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { current as registry } from '../../porting-registry.ts';
import keyboard from '../../reference/ant-design-picker-keyboard-reference.json' with { type: 'json' };
import editor from '../../reference/ant-design-picker-editor-options-reference.json' with { type: 'json' };

const { version, revision, archives, locale, timeZone } = keyboard.reference;
const { dayjs: dayjsPin } = editor.reference;
export const antDesignReactServerRecord = keyboard.reference.serverRecord;
export const antDesignReactReference = { version, revision, archives, dayjs: dayjsPin, locale, timeZone };

// Only the Ant Design bundle changes. Keep React, ReactDOM and Day.js identical
// across the two runs so an observation can be attributed to the new release.
const target = registry.upstream;
export const currentAntDesignReactReference = {
  ...antDesignReactReference,
  version: target.version,
  revision: target.revision,
  archives: [
    archives[0],
    archives[1],
    {
      name: `antd-${target.version}.tgz`,
      member: 'package/dist/antd.js',
      sha256: target.archiveSha256,
      scriptSha256: '1686b5c514590d9c702abdce0d37daba7efe73b65db99c3f6dab15f69b2e6b56'
    }
  ]
};

/** Identifies the archive and executable bytes independently. */
function digest(data) {
  return createHash('sha256').update(data).digest('hex');
}

/** Verifies a package and extracts its published script. */
function readScript({ name, member, sha256, scriptSha256 }) {
  const path = `.upstream/artifacts/${name}`;
  assert.equal(digest(readFileSync(path)), sha256, name);
  const script = execFileSync('tar', ['-xOzf', path, member], { maxBuffer: 16 * 1024 ** 2 });
  assert.equal(digest(script), scriptSha256, member);
  return script.toString();
}

/** Returns the verified source scripts in their browser load order. */
export function loadAntDesignReactScripts(reference = antDesignReactReference) {
  const [react, reactDOM, antd] = reference.archives.map(readScript);
  const dayjs = readFileSync('node_modules/dayjs/dayjs.min.js', 'utf8');
  assert.equal(digest(dayjs), dayjsPin.sha256);
  return [react, reactDOM, dayjs, antd];
}

/** Loads the same releases in a DOM-free context with the verified server renderer. */
export function createAntDesignReactServerContext(reference = antDesignReactReference) {
  const [react, reactDOM, dayjs, antd] = loadAntDesignReactScripts(reference);
  const server = readScript(antDesignReactServerRecord);
  const context = createContext({ TextEncoder, TextDecoder, URL, console });
  // The Turbopack bundle reads window.antdCssinjs on load even during SSR.
  // No document is provided, so DOM-dependent features remain unavailable.
  if (reference === currentAntDesignReactReference) context.window = context;
  runInContext('globalThis.self = globalThis;', context);
  for (const script of [react, reactDOM, server, dayjs, antd]) {
    runInContext(script, context);
  }

  assert.equal(runInContext('antd.version', context), reference.version);
  return context;
}
