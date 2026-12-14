// Captures from the 6.6.8 campaign retain their own archive and revision. New
// comparisons use the current target. Versioned captures keep the identity of their producer.
import registry from '../docs/reference/ant-design-porting/registry.json' with { type: 'json' };

export const current = registry;
export const react673 = registry.history['6.7.3'];
export default { upstream: registry.baseline, components: registry.components };
