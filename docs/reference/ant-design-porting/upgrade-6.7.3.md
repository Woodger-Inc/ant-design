# Ant Design React 6.6.8 to 6.7.3

The reference for `@woodger/antd` 0.2.3 is
[Ant Design 6.7.3](https://github.com/ant-design/ant-design/tree/bf7ab6fd4f786344d96bc8b818e14bdb09150522).
Applications keep their named imports from `@woodger/antd`. The Svelte package
has no new runtime dependencies or entry points.

[Registry](registry.json) · [Coverage](status.md) · [Intentional differences](../ant-design-differences.md)

## Reference and evidence

The [source comparison](https://github.com/ant-design/ant-design/compare/6.6.8...6.7.3)
covers all four releases. The [npm archive](https://registry.npmjs.org/antd/-/antd-6.7.3.tgz)
has SHA-256 `f3fd854e5549d0266e6a9be222dcb42e998dc8f01384d077691ae145747fc488`.
The registry stores this pin as `upstream` and keeps the original 6.6.8 pin as
`baseline`. Historical observations keep their version, including reproductions
of defects. A 6.6.8 fixture alone cannot establish current React behavior.

The review compared the source tree, published declarations, CSS and locale
exports. For the 46 direct dependencies listed in the component records, the
published `antd.js.map` sources matched 630 distributed files in 44 dependency
archives. Two more files matched the source map shipped by
`throttle-debounce` 5.0.2. The six embedded Day.js plugins match multiple
patches. The comparison harness uses Day.js 1.11.23. This is a reference
version, not proof of the patch installed by the upstream build.

The [React loader](../../../tests/browser/fixtures/ant-design-react-source.mjs)
checks both the archive and executable bytes. The 6.7.3 UMD reads a global
`window` on load, so the server harness aliases the VM global without creating a
document. React and ReactDOM stay at 18.3.1 to isolate the Ant Design changes.

## Changes by release

### [6.7.0](https://github.com/ant-design/ant-design/releases/tag/6.7.0)

| Area | Public behavior and checks |
| --- | --- |
| [ConfigProvider](../config-provider.md) | Button, Tag, Alert, Steps and Timeline read the shared variant. Divider accepts its own variant. Alert uses `containerBorderRadius`. [Control measurements](../../../tests/reference/ant-design-upgrade-controls-6.7.3.json) |
| [InputNumber](../components/input-number.md), Input, TextArea, Mentions | Clear actions accept tab order, accessible labels and disabled state. InputNumber can clear zero and publishes the proposed value before `onClear`. OTP has localized labels and per-cell error state. InputSearch puts its root class on the wrapper. |
| [Select and AutoComplete](../../../tests/browser/select/select-controls.spec.ts), TreeSelect and Cascader | Suffix content, localized clear actions, provider defaults and decorative icons. Select accepts browser autocomplete settings. Virtual options announce position, count and group. Cascader supports independent parent and child checks. TreeSelect separates control and popup styling. |
| [Date and time pickers](../../../tests/browser/picker/picker-controls.spec.ts) | The single, range and generated families support suffixes, tab order on clear, and independent Now and OK components. Localized parsing follows the component locale. Arrow keys move through available time values. Enter and Space select. |
| [Tree](../../../tests/browser/tree/tree-key-release.spec.ts) | Explicitly undefined keys permit defaults and uncontrolled updates. Dragging preserves caller data, handles nested first children and cancels delayed expansion at teardown. Title focus does not force a scroll. |
| [Table](../../../tests/browser/table/table-page-expansion.spec.ts) | Page-scoped expansion, custom controls and column title content. Localized selection controls and keyboard access to selection menus. The existing tree filtering optimization agrees with upstream. |
| [Listy](../../../tests/browser/listy/listy-horizontal.spec.ts), [Pagination](../../../tests/browser/pagination/pagination-producers.spec.ts) | Indexed row keys, wide virtual rows and hover control. Size changes can report `info.recommendPage`. Navigation preserves zero content and accessible disabled state. |
| [Form](../forms.md), Checkbox and Radio | Logical label alignment and inherited validation status on unstyled fields. Group slots cover the root, item, icon and label. Pointer entry and exit use the complete label. |
| [Display and motion](../../../tests/browser/config-provider/upgrade-controls.spec.ts) | Per-item BorderBeam settings, Space stretch, Typography shimmer, precise Statistic formatting, Slider descriptions and Splitter collapse labels. Touch cancellation and drag cleanup preserve input state. |
| [Overlays](../components/dropdown.md) | Dropdown menu and ColorPicker container slots. Tabs overflow uses `open` and `onOpenChange`. Local icons take precedence. Card delivers nested and owner tab changes in order. Menu handles Escape at the open submenu. |
| [Upload](../components/upload.md), [theme](../design-tokens.md) | Upload reports focus on its wrapper and ignores slashes in URL queries when detecting thumbnails. An empty algorithm chain uses the default calculation in both static and provider APIs. |

### [6.7.1](https://github.com/ant-design/ant-design/releases/tag/6.7.1)

Changing Table columns updates the live sort criteria. The header expansion
control aligns with row icons in compact sizes. Table and Anchor honor reduced
motion on scroll. BackTop already handles this preference. OTP waits for IME
composition to end. The stylesheet update includes Card link actions, time
columns and disabled submenu items. The [Modal lifecycle checks](../../../tests/browser/modal/modal-lifecycle.spec.ts)
exercise completion and motion reversal with the Svelte owner.

### [6.7.2](https://github.com/ant-design/ant-design/releases/tag/6.7.2)

- Table handles initial grouping sort and passes the original search text to
  custom filters. Layout parts already accept root classes and local prefixes.
- Calendar includes both boundary days with timed limits. The existing Form
  validation label preserves numeric field name zero. Checkbox restores an
  unchanged mixed state after activation.
- Malformed Upload link JSON leaves the link usable. ColorPicker retains at
  least two gradient stops. Typography avoids duplicate edit starts and tolerates
  fractional horizontal layout noise. Mentions recognizes line boundaries.
- Button transitions, spinner spacing, Watermark fonts, DirectoryTree range
  traversal, and the public timer and Slider types were reviewed. The Svelte
  tab strip uses native scroll coordinates. Message and Modal own their queues
  and destruction callbacks separately from the React holder.

### [6.7.3](https://github.com/ant-design/ant-design/releases/tag/6.7.3)

- Table keeps the fixed header aligned at maximum horizontal scroll and
  controls in measurement rows outside keyboard navigation. Zero is a valid
  summary. Listy forwards native attributes.
- Form labels follow explicit field IDs in the mounted DOM. Pass `htmlFor`
  to name an ID inside an opaque snippet during SSR. Explicit empty status
  clears inherited visual styling while field errors remain available.
- Select refreshes options after cancellation of a pending close. Zero works
  as option content and as a Menu, Steps or Tour icon. Nested controls keep
  their own keyboard activation. Switch suppresses redundant arrow changes.
- [Badge](../../../tests/browser/badge/badge-digit-motion.spec.ts) updates the
  previous count when a digit stays still. CheckboxGroup distinguishes numeric
  keys from strings. Transfer uses isolated checkboxes. InputNumber blocks
  read-only steps. Image and Slider skip cancellation on non-cancelable events.
- BackTop preserves horizontal scroll. Drawer preserves a usable size for empty
  lengths and supports leave during entry. Dropdown can focus a wrapped menu.
  Dark mode reuses only preset palettes. Falsy token overrides survive fallback.

The locale catalog was regenerated for all 73 locales, including the new
clear, OTP, time-column, Table and Splitter labels. The stylesheet recipes
cover canonical selectors, prefix variants and motion, including the Typography
shimmer keyframes. See [source and regeneration instructions](readme.md).

## Compatibility

The following names were part of the 0.2.2 public API. They still work in
0.2.3 so applications can migrate one control at a time.

| Component | Existing code | Preferred in 0.2.3 |
| --- | --- | --- |
| Select, AutoComplete, Cascader, TreeSelect | `suffixIcon` | `suffix` |
| Tabs | `more.visible`, `more.onVisibleChange` | `more.open`, `more.onOpenChange` |
| Form, FormItem | `labelAlign="left"`, `labelAlign="right"` | `labelAlign="start"`, `labelAlign="end"` |
| ColorPicker | `styles.popupOverlayInner` | `styles.popup.container` |
| Table | `expandable.expandIcon` | `components.ExpandIcon` with separate row and page cases |

For custom time picker actions, pass `components.nowButton` and
`components.okButton` independently. The port does not add previously
omitted deprecated props, List, React Fragment refs, React Activity or React
development diagnostics.

Use `theme.components.Alert.containerBorderRadius` for the Alert container.
Svelte keeps an explicitly supplied `borderRadius` as a fallback. React
6.7.3 no longer uses the old key as a direct override. Without either
setting the standard radius is 8 px, including with `algorithm: true`.

The [23 theme profiles](../../../tests/reference/ant-design-theme-context-reference.json)
were captured twice using the current public `theme.useToken()` hook.
The supported token values and field order stayed the same. The default
production class changed from `css-1y106cm` to `css-1rwa7y7`. Treat
`hashId` as opaque and deploy the client and SSR build together.

The Svelte port keeps independent named exports and optional Table controls.
Time cells are native buttons with selection state. Table selection labels
include the row key. A numeric summary uses a valid table row and cell for SSR
and hydration. See [Table composition](../ant-design-differences.md#table-controls).

## Rechecking previous differences

| Probe | React 6.6.8 | React 6.7.3 | Svelte |
| --- | --- | --- | --- |
| [127 matching rows, four filters](../../../tests/package/table/table-tree.ssr.test.ts) | 1,198,372 predicate calls | 508 | 508 |
| [Invalid Upload link JSON](../../../tests/browser/config-provider/upgrade-controls.spec.ts) | Rendering throws | Ignores malformed metadata | Ignores malformed metadata |
| [Empty algorithm chain](../../../src/lib/theme/theme-reference.test.ts) | Static calculation throws | Default tokens | Default tokens |
| [Tree unmounted during drag](../../../tests/browser/tree/tree-drag-native.spec.ts) | Delayed `onExpand` fires | Timer canceled | Timer canceled |
| [Unchanged units digit](../../../tests/browser/fixtures/ant-design-badge-digit-motion-reference.json) | 17 → 7 → 8 rolls down | Rolls up | Rolls up |

Two further runs with each React release checked the following cases.

- With a draggable Tree, hovering above a collapsed folder expanded it
  after 800 ms. Unmounting 60 ms after entering the target prevented
  the delayed callback only in 6.7.3.
- Closing the first static Message handle before mount resolved `then(true)`
  only in 6.7.3. Closing a visible message removed it without `onClose`
  or promise completion within 525 ms in both versions.
- Both releases removed a contextual Modal on `destroy()` and `destroyAll()`.
  Neither produced a promise result within 530 ms. Only the first path
  called `afterClose`. Svelte settles both with `false`.
- Standalone Layout Header and Footer received `rootClassName` in 6.7.3.
  With `headerHeight: 72` and `footerPadding: '14px 30px'`, both releases
  still measured 22 px in header height and 0 px in footer padding outside
  Layout. Svelte gives standalone sections their own variables.

[DirectoryTree](../components/tree.md) illustrates a partial fix. Expand a
folder containing A and B, accept the selection of A, then stop supplying
`expandedKeys` and `selectedKeys`. Shift-click Z, the next top-level leaf.
React 6.6.8 throws. In two 6.7.3 runs, the selection disappeared on release
and the next callback reported A and Z, skipping B. Svelte keeps the last
accepted keys and includes B in the range.

Replaying all 15 DirectoryTree cases also exposed a
[hover regression](../../../tests/reference/ant-design-directory-tree-hover-6.7.3.json).
In RTL with a custom prefix, React 6.7.3 changes the selected text from
`#f0f0f0` to `rgba(0, 0, 0, 0.88)` while keeping the `#123456` background.
Svelte preserves both selection tokens as in 6.6.8 and uses the 6.7.3
muted color for unselectable titles.

Other probes still reproduce the original behavior in 6.7.3. Examples include
a split surrogate pair with Select `maxTagTextLength=1`, disabled pasted files
reaching Upload callbacks, and TreeSelect mutating frozen children. Russian
week input `2023-52` can still resolve to `2022-52`. A lower bound of
2024-12-30 can admit week `2024-1`. With every minute disabled, the time
panel can call `disabledSeconds` with an undefined minute. The Svelte fixes
for these cases remain in place.

A separate difference remains when an uncontrolled multiple Select loses
and regains focus synchronously in one task. Its Svelte popup closes on
native blur. React can keep the popup open and clear the search text.
The controlled, canceled-close test covers subsequent option updates.

## Verification scope

The [coverage registry](status.md) lists 73 families and 134 public Svelte
components. The 71 target families meet all 234 required v1 criteria. Icon
belongs to a separate package and List is deprecated. The upgrade adds 26
supported feature groups and one documented DirectoryTree correction.
Tree drag cleanup moved from partial to supported. No historical feature
entries were removed.

Of the 1,710 feature entries in the target families, 1,538 are supported,
167 are partial and five are missing. The last five concern ColorPicker,
Transfer, Calendar, Listy and Spin. They include React diagnostics, internal
composition and framework-specific APIs. A partial entry can represent an
intentional Svelte contract or a correction to upstream behavior. The
[0.2.1 review](review-0.2.1.md) classifies the earlier release. Its count of
upstream corrections is historical.

Compared with 0.2.2, the package retains all 1,468 named exports and adds 11
type exports. The export map, peer dependencies and scripts are unchanged.
The CSS comparison covers 152 recipes. All 73 locale modules were regenerated
from the pinned release. Application-specific `integration:` references need
verification by the consumer.
