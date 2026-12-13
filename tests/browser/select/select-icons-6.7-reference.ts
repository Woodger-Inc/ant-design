// Both browser runs returned identical 6.7.3 measurements for all 195 actions.
// Keep the verified 6.6.8 owners, event ledgers and unchanged slots in their original files.
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { current } from '../../porting-registry';
import type { IconCase, IconPoint } from '../select-icons-reference';
import type { readSelectIconsSSR } from '../select-icons-ssr-metrics';

type SourceFrame = {
  icons: Partial<IconPoint['icons']>;
  slots?: IconPoint['dom']['view']['slots'];
  rawSlots?: IconPoint['dom']['raw']['slots'];
};
type EmptyFrame = { dom: IconPoint['dom']; svg: IconPoint['icons']['svg'] };
interface Measurements {
  reference: { version: string; revision: string; archives: { sha256: string }[] };
  ssr: Record<string, Partial<ReturnType<typeof readSelectIconsSSR>>>;
  browser: Record<string, SourceFrame[]>;
  empty: Record<string, EmptyFrame[]>;
}

// The hash covers the compressed observation, including its source references.
const url = new URL('../fixtures/ant-design-select-icons-6.7.3.json.gz', import.meta.url);
const bytes = readFileSync(url);
assert.equal(createHash('sha256').update(bytes).digest('hex'),
  '0c2ed5c8e4a1d0136ec480f6c8cf387a3bc691c43ff95c63e36ac2d1c81f39a3');
const measurements: Measurements = JSON.parse(gunzipSync(bytes).toString());
const { reference } = measurements;
assert.equal(reference.version, current.upstream.version);
assert.equal(reference.revision, current.upstream.revision);
assert.equal(reference.archives.at(-1)?.sha256, current.upstream.archiveSha256);

/** Read changed server affixes for the exact owner and prop state. */
export function currentIconMarkup(id: string, state: string) {
  return measurements.ssr[id + '/' + state];
}

/** Preserve event and producer histories while applying the new icon DOM and its layout. */
export function currentIconCase(entry: IconCase): IconCase {
  const frames = measurements.browser[entry.id];
  assert.equal(frames.length, entry.steps.length + 1);
  return {
    ...entry,
    initial: currentFrame(entry.initial, frames[0]),
    steps: entry.steps.map((step, index) => currentFrame(step, frames[index + 1]))
  };
}

/** Keep the original physical and semantic observations paired at each step. */
function currentFrame<T extends IconPoint>(point: T, frame: SourceFrame): T {
  const { raw, view } = point.dom;
  return {
    ...point,
    icons: { ...point.icons, ...frame.icons },
    dom: {
      raw: { ...raw, slots: { ...raw.slots, ...frame.rawSlots } },
      view: { ...view, slots: { ...view.slots, ...frame.slots } }
    }
  };
}

/** Compare the localized plain empty state with its own measured 6.7.3 counterpart. */
export function currentEmptyFrame(id: string, index: number, point?: IconPoint) {
  if (!point) {
    return;
  }
  const frame = measurements.empty[id][index + 1];
  return { ...point, dom: frame.dom, icons: { ...point.icons, svg: frame.svg } };
}
