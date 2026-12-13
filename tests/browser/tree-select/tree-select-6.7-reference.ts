// The 6.6.8 traces remain intact. Only the slots that changed in the repeated
// 6.7.3 runs are recorded again. Step -1 denotes the initial render.
import changes from '../../reference/ant-design-tree-select-6.7.3.json' with { type: 'json' };

/** Project the independent server or browser measurement for the requested semantic slots. */
export function treeSelectStyleSlots(id: string, step = -1, server = false) {
  const measurements = server ? changes.serverSemantic : changes.semantic;
  const frame = measurements.find(item => item.id === id && item.step === step);
  return frame?.slots;
}

/** The same affix changes were observed in both the browser and server markup. */
export function treeSelectAffixSlots(id: string) {
  const frame = changes.surfaceAndServer.find(item => item.id === id);
  return frame?.slots;
}

/** The producer rendered the same wrapper at mount, during SSR and after fallback. */
export function treeSelectProducerSlots(profile: string) {
  const frame = changes.producer.find(item => item.id === profile);
  return frame?.slots;
}
