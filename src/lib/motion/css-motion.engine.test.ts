import { describe, expect, it } from 'vitest';
import { getCssMotionClassName } from './css-motion.engine';

describe('CSSMotion phase classes', () => {
  it('derives both phase and step classes from a string name', () => {
    expect(getCssMotionClassName('tabs-switch', 'enter', 'start'))
      .toBe('tabs-switch-enter tabs-switch-enter-start tabs-switch');
    expect(getCssMotionClassName('collapse', 'appear', 'start'))
      .toBe('collapse-appear collapse-appear-start collapse');
  });

  it('combines only the entries supplied by an object name', () => {
    const tabs = { leave: 'leaving', leaveActive: 'leaving-now' };
    const tree = { leave: 'close', leaveActive: 'closing' };

    expect(getCssMotionClassName(tabs, 'leave', 'active')).toBe('leaving leaving-now');
    expect(getCssMotionClassName(tree, 'leave', 'active')).toBe('close closing');
    expect(getCssMotionClassName({ enter: 'entering' }, 'enter', 'start')).toBe('entering');
    expect(getCssMotionClassName({ appear: 'open' }, 'appear', 'start')).toBe('open');
    expect(getCssMotionClassName(undefined, 'appear', 'prepare')).toBeUndefined();
    expect(getCssMotionClassName(undefined, 'leave', 'prepare')).toBeUndefined();
  });
});
