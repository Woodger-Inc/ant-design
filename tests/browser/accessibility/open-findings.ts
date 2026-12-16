// Open axe findings from the 0.2.6 audit. Each entry identifies a rule, an example and
// the affected element in that scenario. Counts include repeated cells. An absent row means zero.
// Keep the raw results for review. Remove an entry when its underlying issue is resolved.
interface Counts {
  light: number;
  dark: number;
}

export const openFindings: Record<string, Record<string, Counts>> = {
  layout: {
    'color-contrast button span': { light: 1, dark: 1 },
    'color-contrast layout ant-layout-header': { light: 1, dark: 0 },
    'color-contrast layout ant-layout-sider-children': { light: 1, dark: 0 }
  },
  navigation: {
    'color-contrast breadcrumb ant-breadcrumb-link': { light: 1, dark: 0 },
    'color-contrast steps ant-steps-item-title': { light: 1, dark: 0 },
    'color-contrast tabs ant-tabs-tab-label': { light: 1, dark: 1 }
  },
  editors: {
    'target-size input ant-input-clear-icon': { light: 1, dark: 1 },
    'target-size input ant-input-password-icon': { light: 1, dark: 1 },
    'target-size input-number ant-input-number-input': { light: 1, dark: 1 },
    'target-size input-number ant-input-number-clear-icon': { light: 1, dark: 1 }
  },
  choices: {
    'label-content-name-mismatch color-picker ant-color-picker-trigger': { light: 1, dark: 1 },
    'listitem rate ant-rate-star': { light: 5, dark: 5 }
  },
  display: {
    'color-contrast badge ant-ribbon-content': { light: 1, dark: 1 },
    'color-contrast calendar ant-picker-calendar-date-value': { light: 12, dark: 12 },
    'color-contrast card ant-card-meta-description': { light: 1, dark: 0 },
    'color-contrast descriptions ant-descriptions-item-label': { light: 1, dark: 0 },
    'color-contrast empty ant-empty-description': { light: 1, dark: 0 },
    'color-contrast statistic ant-statistic-title': { light: 2, dark: 0 },
    'color-contrast tag ant-tag-content': { light: 1, dark: 0 }
  },
  feedback: {
    'color-contrast spin ant-spin-description': { light: 1, dark: 1 }
  },
  'open-date-picker': {
    'color-contrast date-picker ant-picker-cell-inner': { light: 6, dark: 6 },
    'color-contrast date-picker ant-picker-today-btn': { light: 1, dark: 1 },
    'label-content-name-mismatch date-picker ant-picker-month-btn': { light: 1, dark: 1 },
    'label-content-name-mismatch date-picker ant-picker-year-btn': { light: 1, dark: 1 },
    'label-content-name-mismatch date-picker ant-picker-cell-inner': { light: 14, dark: 14 }
  },
  'open-time-picker': {
    'color-contrast time-picker ant-picker-now-btn': { light: 1, dark: 1 },
    'label-content-name-mismatch time-picker ant-picker-time-panel-cell-inner': {
      light: 30,
      dark: 30
    },
    'list time-picker ant-picker-time-panel-column': { light: 3, dark: 3 }
  },
  'open-color-picker': {
    'target-size popup ant-color-picker-clear': { light: 1, dark: 1 },
    'target-size popup ant-color-picker-handler': { light: 1, dark: 1 }
  },
  'open-image': {
    'color-contrast popup bdi': { light: 1, dark: 0 }
  },
  'open-table-filter': {
    'color-contrast table span': { light: 1, dark: 1 }
  },
  'open-modal': {
    'color-contrast modal span': { light: 1, dark: 1 }
  },
  'open-modal-holder': {
    'color-contrast modal span': { light: 1, dark: 1 }
  },
  'open-popconfirm': {
    'color-contrast popconfirm span': { light: 1, dark: 1 }
  },
  'open-tour': {
    'color-contrast popup span': { light: 1, dark: 1 }
  }
};
