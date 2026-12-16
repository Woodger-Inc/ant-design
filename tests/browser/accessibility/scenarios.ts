// The page groups keep widget examples independent. Overlays mount on demand outside the trigger.
export const groups = {
  layout: [
    'button', 'typography', 'divider', 'flex', 'grid', 'layout', 'masonry', 'space',
    'splitter', 'watermark', 'affix', 'border-beam'
  ],
  navigation: [
    'anchor', 'breadcrumb', 'dropdown', 'menu', 'pagination', 'steps', 'tabs', 'float-button'
  ],
  editors: ['form', 'input', 'input-number', 'mentions', 'date-picker', 'time-picker', 'upload'],
  choices: [
    'select', 'auto-complete', 'cascader', 'checkbox', 'color-picker', 'radio', 'rate', 'slider',
    'switch', 'segmented', 'tree-select', 'tree', 'transfer'
  ],
  display: [
    'avatar', 'badge', 'calendar', 'card', 'carousel', 'collapse', 'descriptions', 'empty',
    'image', 'listy', 'qr-code', 'statistic', 'table', 'tag', 'timeline'
  ],
  feedback: [
    'alert', 'drawer', 'message', 'modal', 'notification', 'popconfirm', 'popover', 'tooltip',
    'tour', 'progress', 'result', 'skeleton', 'spin'
  ]
};

interface Overlay {
  group: keyof typeof groups;
  name: string;
  trigger: string;
  surface: string;
  action?: 'focus';
}

export const overlays: Overlay[] = [
  {
    group: 'navigation',
    name: 'dropdown',
    trigger: 'role=button[name="File actions"]',
    surface: '[data-ant-dropdown-popup]:popover-open'
  },
  {
    group: 'editors',
    name: 'date-picker',
    trigger: '[aria-label="Invoice date"]',
    surface: '[data-picker-popup]:popover-open'
  },
  {
    group: 'editors',
    name: 'time-picker',
    trigger: '[aria-label="Opening time"]',
    surface: '[role="dialog"]:visible'
  },
  {
    group: 'choices',
    name: 'color-picker',
    trigger: '.ant-color-picker-trigger',
    surface: '[role="dialog"]:visible'
  },
  {
    group: 'choices',
    name: 'select',
    trigger: '[data-example="select"] .ant-select',
    surface: '.ant-select-dropdown:visible'
  },
  {
    group: 'choices',
    name: 'cascader',
    trigger: '[data-example="cascader"] .ant-select',
    surface: '.ant-cascader-dropdown:visible'
  },
  {
    group: 'choices',
    name: 'tree-select',
    trigger: '[data-example="tree-select"] .ant-select',
    surface: '.ant-tree-select-dropdown:visible'
  },
  {
    group: 'display',
    name: 'image',
    trigger: '[data-example="image"] img',
    surface: 'role=dialog'
  },
  {
    group: 'display',
    name: 'table-filter',
    trigger: '.ant-table-filter-trigger',
    surface: 'role=dialog'
  },
  {
    group: 'feedback',
    name: 'drawer',
    trigger: 'text="Open drawer"',
    surface: 'dialog[open]'
  },
  {
    group: 'feedback',
    name: 'modal',
    trigger: 'text="Open modal"',
    surface: 'dialog[open]'
  },
  {
    group: 'feedback',
    name: 'modal-holder',
    trigger: 'text="Confirm order"',
    surface: 'dialog[open]'
  },
  {
    group: 'feedback',
    name: 'message',
    trigger: 'text="Show message"',
    surface: '[data-ant-message-notice]'
  },
  {
    group: 'feedback',
    name: 'notification',
    trigger: 'text="Notify me"',
    surface: '[data-ant-notification-notice]'
  },
  {
    group: 'feedback',
    name: 'popconfirm',
    trigger: 'role=button[name="Delete"]',
    surface: 'role=dialog'
  },
  {
    group: 'feedback',
    name: 'popover',
    trigger: '[data-example="popover"] button',
    surface: 'role=dialog'
  },
  {
    group: 'feedback',
    name: 'tooltip',
    trigger: '[data-example="tooltip"] button',
    surface: 'role=tooltip',
    action: 'focus'
  },
  {
    group: 'feedback',
    name: 'tour',
    trigger: '[data-example="tour"] button',
    surface: '.ant-tour'
  }
];
