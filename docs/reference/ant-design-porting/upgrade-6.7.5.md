# Ant Design React 6.7.4 to 6.7.5

[Release notes](https://github.com/ant-design/ant-design/releases/tag/6.7.5) ·
[Source comparison](https://github.com/ant-design/ant-design/compare/6.7.4...6.7.5) ·
[Previous update](upgrade-6.7.4.md) · [Registry](registry.json)

The Svelte package keeps its existing imports and dependencies. Applications
using SSR should deploy server and client builds together because the theme
class names include the upstream version.

## Controls and forms

- [Masonry](../components/masonry.md) accepts native div attributes and event
  handlers. Capturing resource events still schedules a layout update.
  [Browser test](../../../tests/browser/masonry/masonry.spec.ts)
- Form inherits `ConfigProvider.form.variant`. FormItem describes visible
  help, including zero. Hidden help and fields without a layout do not
  introduce dangling description IDs. [Form tests](../../../tests/browser/form/form-item-messages.spec.ts)
- Semantic callbacks receive effective size and disabled state in TextArea,
  InputSearch and InputOTP. AutoComplete also supplies status and variant.
  Mentions and Segmented expose inherited size. Cascader accepts `clear`
  in both semantic maps. [Public package test](../../../tests/package/config-provider/control-semantics.ssr.test.ts)
- [Pagination](../components/pagination.md) uses the small size on XS screens
  when responsive sizing is enabled and no size is configured. A Row with
  fixed alignment, justification and gutters skips breakpoint observation.
  [Browser test](../../../tests/browser/config-provider/responsive-controls.spec.ts)

## Data and selection

- [Table](../components/table.md) infers the key `"0"` from `dataIndex={0}`.
  Numeric and boolean defaults survive sorting while filter options load.
  Linked bulk selection preserves unloaded keys until cleared.
  [Keys](../../../tests/browser/table/table-column-keys.spec.ts) ·
  [Filters](../../../tests/browser/table/table-filter-state.spec.ts) ·
  [Selection](../../../tests/browser/table/table-selection.spec.ts)
- [CheckboxGroup](../../../tests/browser/checkbox/checkbox-features.spec.ts)
  keeps a selected value while any matching option remains mounted.
  CheckboxGroup and Transfer reuse indexed selections for membership checks.
- With `maxCount={1}`, [Upload](../components/upload.md) reports only the
  retained file from a batch. A rejected removal leaves the file and its
  active request in place. [Controller tests](../../../src/lib/upload/upload-controller.engine.test.ts)

## Presentation and accessibility

- Timeline isolates its root from `ConfigProvider.steps`. Filled Steps and
  Timeline dots behind custom icons have transparent backgrounds.
  [Configuration](../../../tests/browser/steps/steps-config.spec.ts) ·
  [Icons](../../../tests/browser/steps/steps-variants.spec.ts)
- Input, InputNumber, Mentions and the picker family use transparent
  border colors in `borderless` mode to prevent a flash when changing variants.
  [Variants](../../../tests/browser/config-provider/config-variants.spec.ts)
- Alert keeps custom close text as the accessible name. Typography falls
  back to the localized edit label for rich tooltips. In icon-only mode
  Collapse keeps the panel title as the native button name and describes
  the default action in the active language.
  [Alert](../../../tests/browser/alert/alert.spec.ts) ·
  [Typography](../../../tests/package/typography/typography.ssr.test.ts) ·
  [Collapse](../../../tests/browser/collapse/collapse.spec.ts)
- Progress rounds step counts without premature division. Steps clamps
  the progress ring and its ARIA value to 0–100. Statistic treats separators
  such as `$&` literally. Spin renders a zero description.

## Existing coverage and scope

The existing Svelte implementations already handle local preview read errors,
synchronous action errors in Modal and Popconfirm, hidden Notification close
buttons, zero-valued Popconfirm icons, stable Space children and switching
CheckableTagGroup modes. Table keeps header event handling separate from
user-supplied attributes. Transfer already indexes bulk removal keys.
Fixed-size Avatar skips responsive subscriptions. InputNumber already
exposes the `action` slot.

The [Svelte API decisions](../ant-design-differences.md) still apply. Tree
uses `filterTreeNode`. The deprecated `filterAntTreeNode` and Table
`onSelectMultiple` APIs remain outside the port.

## Reference data

The [checkout](upstream.md) is pinned to `af60454534dc4d241b7e8d1264c94a77d1eacc93`.
The [npm archive](https://registry.npmjs.org/antd/-/antd-6.7.5.tgz) has SHA-256
`028821f06d66d0c05714d37f6eacf178c37e8223c7945fce15d624523ca2e4ec`.
The [browser measurements](../../../tests/reference/ant-design-browser-6.7.5.json)
supplement historical recordings. Their original archive pins remain available.

- The official bundle supplies 52 `Input.otpCell` and 52 `global.clear` labels
  across 73 locales. Azerbaijani, Finnish, Hindi and Turkish OTP labels now
  come from the bundle. [Supplementary translations](../../../tools/locale-labels.json)
  cover the remaining 21 OTP labels. Egyptian Arabic and Turkish include
  corrected wording.
- All [24 static token cases](../../../tests/reference/ant-design-theme-reference.json)
  retained their values. In the [23 provider cases](../../../tests/reference/ant-design-theme-context-reference.json)
  only the versioned hashes changed. The default production class is `css-ewzz7c`.
- Of the 152 CSS extraction outputs, nine changed beyond their source headers.
  They cover Input, InputNumber, Mentions, DatePicker and Steps, including
  prefix templates. The default Input stylesheet has the same border correction
  in [its component styles](../../../src/lib/input/input.css).
