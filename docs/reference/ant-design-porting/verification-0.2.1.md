# Verification of the 0.2.1 migration review

This follow-up covers the [202 findings in the released package](review-0.2.1.md).
These changes are part of [0.2.2](../../../CHANGELOG.md#022). The baseline is
[Ant Design React 6.6.8](https://github.com/ant-design/ant-design/tree/984592267de88fbf9cdaecc96a56629e721c709d). The original review remains a snapshot.

Of the 202 entries, **30** moved from `partial` to `supported`. They cover one
missing capability, three defect records and 26 requests for verification.
The comparisons also exposed two problems with retained state, in RangePicker
and in the editor shared by Select and AutoComplete.
The full browser run also caught stylesheet order regressions in Form and
Tour and an unsafe read of picker state during removal.

The [registry](registry.json) has 1,683 feature entries in the 71 target families.
1,511 are supported, 167 are partial and five are missing. The remaining 172
entries correspond to the 82 [architectural differences](review-0.2.1.md#agreed-architectural-differences)
and 90 [corrections to upstream behavior](review-0.2.1.md#intentional-corrections-to-upstream-behavior).
They keep their previous states so the [coverage report](status.md) still shows the boundaries
of the port. The five missing entries concern diagnostics, internal React APIs
or composition conventions in ColorPicker, Transfer, Calendar, Listy and Spin.

## Changes to observable behavior

| Component | Result and regression coverage |
| --- | --- |
| [Rate](../../../tests/browser/rate/rate-theme.spec.ts) | `starHoverScale` reads arrays and CSSObject values in declaration order. The last supported transform wins. Empty alternatives keep `scale(1.1)`. The browser resolves unsupported alternatives after SSR. React drops the structured variable. |
| [Drawer and Modal](../../../tests/browser/dialog/dialog-svg-clip.spec.ts) | In the original perspective scenes, a click at (234, 247) preserves the editor, focus and selection. A click at (250, 165) dismisses the dialog and returns focus to the opener. Checks cover live SVG text, mixed shapes and both external clip units. See the [projection limits](../components/drawer.md). |
| [Upload](../../../tests/browser/upload/upload-theme.spec.ts) | At a configured size of zero, the center of the first picture card or circle downloads `note.txt`. The original opens the neighboring preview for `broken.txt`. The minimum side fits three actions and two borders, 74 px with default tokens. |
| [RangePicker](../../../tests/browser/picker/picker-retained-render.spec.ts) | Changing `disabledDate` while closed updates the retained date and datetime calendars. The reference disables 21 cells and the Today or Now action. The rule receives the displayed range context. |
| [Select and AutoComplete](../../../tests/browser/select/choice-editor-replacement.spec.ts) | Replacing a focused built-in or custom input with a composite textarea preserves the draft without submitting a tag or reporting a blur. The public focus method follows the new editor. A real blur and full disposal retain their own behavior. |
| [FormItem](../../../tests/browser/form/form-columns.spec.ts) | A late Form stylesheet could cancel the Grid offset in both directions. A 360 px row now keeps its 15 px offset, including with a custom prefix. The responsive control changes from 0 to 15 to 30 px at viewport widths of 575, 576 and 768 px. |
| [Date and time pickers](../../../tests/browser/picker/picker-confirmation-owner.spec.ts) | Synchronous removal during a callback no longer makes the portal listener read disposed state. Tests keep the callback sequence, receivers and native blur checks for single and range fields. |
| [Tour](../../../tests/browser/tour/tour-prefix.spec.ts) | The primary panel keeps its own hover background. Next uses Button text and border colors on hover and press, even when Tour styles load last. The [theme checks](../../../tests/browser/tour/tour-theme.spec.ts) cover 15 presets. |

## Final comparisons

The table groups the 26 verification entries by behavior. The identifiers match
the [review](review-0.2.1.md#implemented-awaiting-final-verification) and the
registry. Each result applies to the scenarios linked here and in the registry.

| Family and entry | Verified behavior |
| --- | --- |
| [ConfigProvider](../../../tests/browser/theme/theme-factory-roots.spec.ts) · `gap-1`, `shared-prefix` | Checked 67 component token aliases on actual roots and portals, including hash and variable classes, prefix changes, reset and reapplication. Svelte keeps the variable class missing on the React Masonry root. |
| [ConfigProvider](../../../tests/browser/popup/popup-container.spec.ts) · `popup-container` | Checked getter precedence, omitted and explicit undefined settings, host replacement and exceptions for Tour and Mentions. |
| [ConfigProvider](../../../tests/browser/config-provider/config-virtual.spec.ts) · `virtual-list-default` | With 80 rows at 120 px, virtual trees render six rows, choices five and Listy or Table four. A width of zero keeps virtualization. Tree and TreeSelect inherit provider false on explicit undefined. Table takes its own flag. |
| [Drawer](../../../tests/browser/drawer/drawer-focus-hydration.spec.ts) · `popup-container` | Strict hydration retains the initial field. Replacing the destination inside the opening callback mounts a new editor and sends one opening per committed host. Escape restores the opener. |
| [Avatar](../../../tests/browser/avatar/avatar-group-popover.spec.ts) · `advanced-api`, [Popover](../../../tests/browser/popover/popover-lifecycle.spec.ts) · `gap-1` | The group supplies its +N trigger. Controlled visibility, replaced content, placement, motion and retained popovers use the shared popup behavior. |
| [Rate](../../../tests/browser/rate/rate-tooltip-anchor.spec.ts) · `extended-api`, [Typography](../../../tests/browser/typography/typography-tooltip-semantics.spec.ts) · `advanced-source-api` | Both owners supply the trigger and forward the other public Tooltip options. Covered delayed requests, removal and custom container precedence. |
| [Slider](../../../tests/browser/slider/slider-tooltip-styles.spec.ts) · `range-tooltip` | Compared single, active and pinned handles. Slider controls the caption, visibility and trigger. [Package type checks](../../../tests/package/delegated-popup-props.types.ts) cover the delegated option sets. |
| [Breadcrumb](../../../tests/browser/breadcrumb/breadcrumb.spec.ts) · `global-config` | The nested menu accepts Dropdown menu options. Native link navigation and command cancellation remain distinct. |
| [Card](../../../tests/browser/card/card-tab-owner.spec.ts) · `global-config`, [Tabs](../../../tests/browser/tabs/tabs-more-selection.spec.ts) · `overflow` | Shrinking from 800 to 312 px keeps Beta focused. More contains Alpha and Gamma. Declining removal keeps Gamma available. Tab click precedes change. Widening restores Add. |
| [Cascader](../../../tests/browser/cascader/cascader-prefix.spec.ts) · `source-local-popup-padding` | Two columns measure 222 × 180 px with both prefixes and the React zero-padding control. The uncorrected local React prefix yields 230 × 188 px. |
| [Form](../../../tests/browser/tree-select/tree-select-surface-hydration.spec.ts) · `feedback-icons` | After strict hydration, toggling feedback retains InputPassword, InputNumber and Select editors. Input, TextArea and InputSearch replace the editor. InputSearch restores focus. |
| [InputNumber](../../../tests/browser/theme/control-theme.spec.ts) · `advanced-theme` | Compact token overrides preserve the focus shadow. The 19 px controls expand to 36 px on hover. Keyboard focus also exposes them in Svelte. |
| [Radio](../../../tests/browser/radio/radio-prefix.spec.ts) · `source-wrapper-badge-observations` | Badge-wrapped buttons keep the 1 px overlap before and after selecting the middle button. |
| [Tree](../../../tests/browser/tree/tree-prefix.spec.ts) · `native-nonselectable-selection` | A global `selectable={false}` still allows checking and keyboard expansion. Svelte keeps the selected highlight on the supplied key. |
| [Table](../../../tests/browser/table/table-scroll-theme.spec.ts) · `component-theme` | Ordinary and virtual scrollbar colors follow token updates. [Sticky scrollbars](../../../tests/browser/table/table-summary.spec.ts) retain their own thumb styles. [Local cell padding](../../../tests/browser/table/table-theme.spec.ts) stays at 11 px where React resets it to 7 px on duplicate registration. |
| [DatePicker](../../../tests/browser/picker/generated-picker.spec.ts) · `extended-api` | The strict adapter agrees through clock confirmation. React passes an undefined format on reopening. The Dayjs control covers the later sequence. Svelte keeps the custom editor, calendar source `time` and empty strings on clear. |
| [DatePicker](../../../tests/browser/picker/picker-portal-motion.spec.ts) · `global-parity` | The trigger at 92vh flips to top left before the custom fade. The panel survives leave. Rotated range offsets and RTL arrows follow the measured layout. |
| [AutoComplete](../../../tests/browser/auto-complete/auto-complete-query-owner.spec.ts) · `extended-api` | An edit keeps its original change and search handlers. The open request uses the updated owner. Separate traces cover controlled text, multiline paste and dismissal. |
| [Select](../../../tests/browser/select/select-query-owner.spec.ts) · `extended-api`, `native-empty-zero-and-close` | Change precedes select in all three modes. Closing preserves controlled search. Immediate and settled Escape then Enter both retain the active raw tag. React can trim a settled submission. Svelte displays numeric zero as empty content. |
| [AutoComplete and Select](../../../tests/browser/select/choice-editor-replacement.spec.ts) · `component-renderers` in each | After replacement, null clears the textarea. At 172 px one tag is visible, two remain inert and removing the first reports change before deselect. Unmount clears the bindings. |

## Regression results

Lint passed. Both the library and test type checks finished without errors
or warnings. All 4,784 unit tests and 7,655 package and SSR tests passed.
The registry check verified the upstream revision, 73 families and 134 public
Svelte components. All 151 generated stylesheet checks matched.

The full Chromium run used one worker. Of 25,790 scenarios, 25,638 passed
and 152 failed. Two failures occurred when the worker exhausted its JavaScript
heap in Descriptions and Table. The reruns used a larger local heap.

- After corrections, 140 of those scenarios and 11 new ones passed together
  against a fresh build. Checks distinguish Tab confirmation from focus traversal,
  pending search disposal from synchronous dismissal, and a controlled Popover
  accepting or declining Escape.
- The other 12 failures came from font-dependent Canvas measurements.
  All 39 [Watermark scenarios](../components/watermark.md) passed. For the
  12 themes, the tests compared drawing parameters and complete PNGs against
  Ant Design 6.6.8 in the same browser.

Matching the results by file and test title, including the renamed Select
Tab test, accounts for all **25,801** scenarios in the final inventory.
Every scenario passed at least once across these runs. The entire suite
was not rerun from scratch after the last correction.

## Evidence and limits

The [React loader](../../../tests/browser/fixtures/ant-design-react-source.mjs)
checks the published archives and executable scripts before comparisons.
The reference runs use React 18.3.1 and the pinned Ant Design build independently
of the Svelte fixtures. Original failures remain in the measurements. Svelte
assertions distinguish deliberate corrections from matching behavior.

The [development guide](../../development.md#installation-build-and-checks)
lists the package, type, SSR and browser commands. The [registry check](readme.md#registry)
validates paths and the pinned checkout. The 33 external integration references
require verification by their consumers. Standalone icons, deprecated List and
other deprecated APIs remain outside the [agreed scope](../ant-design-differences.md#scope).
