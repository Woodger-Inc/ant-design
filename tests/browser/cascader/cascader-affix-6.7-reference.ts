import type reference from '../../reference/ant-design-cascader-affix-reference.json';

type Frame = (typeof reference.matrix)[number]['dom'];

/** The new suffix API takes precedence over suffixIcon, with feedback rendered alongside it. */
export function cascaderAffixFrame(id: string, frame: Frame) {
  if (['null', 'false', 'empty'].includes(id)) {
    return { ...frame, arrow: false, suffix: null };
  }
  if (id === 'zero') {
    const suffix = {
      tag: 'DIV', text: '0', info: null, part: null, feedback: false,
      styleAndClass: true, loadingClass: false
    };
    return { ...frame, arrow: true, suffix };
  }
  if (frame.suffix && (id === 'feedback-override' || id === 'feedback-fallback')) {
    const text = id === 'feedback-override' ? 'StatusInvalid' : 'Invalid';
    return { ...frame, suffix: { ...frame.suffix, feedback: true, text } };
  }
  return frame;
}
