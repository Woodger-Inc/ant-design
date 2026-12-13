// Compare observable 6.7 controls across renderers. Generated classes and wrapper elements differ.
export function readUpgradeControls() {
  function find(selector: string) {
    const node = document.querySelector<HTMLElement>(selector);
    if (!node) throw new Error(`Missing control: ${selector}`);
    return node;
  }

  const clear = find('#affixes .ant-input-clear-icon');
  const shimmer = find('.ant-typography-shimmer');
  const group = (name: string) => ['item', 'icon', 'label'].map(part =>
    find(`.${name}-group .${name}-${part}`).textContent?.trim()
  );
  return {
    variants: [
      '.ant-btn-variant-filled', '.ant-alert-filled', '.ant-tag-filled', '.ant-divider-dotted',
      '.ant-timeline.ant-steps-filled', '#steps .ant-steps-outlined'
    ].map(selector => Boolean(document.querySelector(selector))),
    alertRadius: getComputedStyle(find('.ant-alert')).borderRadius,
    tabIndex: find('a.ant-btn').tabIndex,
    step: find('#steps .ant-steps-item-icon').textContent?.trim(),
    prefix: find('#affixes .ant-input-prefix').textContent,
    suffix: find('#affixes .ant-input-suffix').textContent?.trim(),
    clear: [clear.getAttribute('aria-label'), clear.tabIndex, clear.textContent],
    disabledClear: document.querySelectorAll('#disabled-clear button').length,
    otp: Array.from(document.querySelectorAll('.ant-otp input'), node => [
      node.getAttribute('aria-label'), node.getAttribute('aria-invalid')
    ]),
    checkbox: group('choices'),
    radio: group('modes'),
    shimmer: [
      shimmer.getAttribute('aria-busy'),
      shimmer.style.getPropertyValue('--ant-typography-shimmer-motion-time'),
      shimmer.style.getPropertyValue('--ant-typography-shimmer-wait-time'),
      getComputedStyle(shimmer).animationName.replace(/^css-\w+-/, '')
    ],
    statistic: find('.ant-statistic-content-value').textContent,
    slider: Array.from(document.querySelectorAll('[role=slider], input[type=range]'), node =>
      node.getAttribute('aria-describedby')
    )
  };
}
