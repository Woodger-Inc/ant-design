// Captures from the 6.6.8 campaign retain their own archive and revision. New
// comparisons explicitly use the current target. Both share the public export map.
import registry from '../docs/reference/ant-design-porting/registry.json' with { type: 'json' };

export const current = registry;
export default { upstream: registry.baseline, components: registry.components };
