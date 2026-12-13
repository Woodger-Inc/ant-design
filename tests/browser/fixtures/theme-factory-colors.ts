import type { ComponentsConfig } from '@woodger/antd';

// Distinguish a component's own declaration from a global or inherited color.
const components = [
  'Addon', 'Affix', 'Alert', 'Anchor', 'App', 'Avatar', 'Badge', 'BorderBeam', 'Breadcrumb',
  'Button', 'Calendar', 'Card', 'Carousel', 'Cascader', 'Checkbox', 'Collapse', 'ColorPicker',
  'DatePicker', 'Descriptions', 'Divider', 'Drawer', 'Dropdown', 'Empty', 'Flex', 'FloatButton',
  'Form', 'Grid', 'Image', 'Input', 'InputNumber', 'Layout', 'Listy', 'Masonry', 'Mentions',
  'Menu', 'Message', 'Modal', 'Notification', 'Pagination', 'Popconfirm', 'Popover', 'Progress',
  'QRCode', 'Radio', 'Rate', 'Result', 'Segmented', 'Select', 'Skeleton', 'Slider', 'Space',
  'Spin', 'Splitter', 'Statistic', 'Steps', 'Switch', 'Table', 'Tabs', 'Tag', 'Timeline',
  'Tooltip', 'Tour', 'Transfer', 'Tree', 'TreeSelect', 'Typography', 'Upload'
] as const satisfies readonly (keyof ComponentsConfig)[];

export const rootColors = Object.fromEntries(
  components.map((name, index) => [name, `#184a${(index + 16).toString(16)}`])
);
