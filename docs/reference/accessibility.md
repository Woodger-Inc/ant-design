# Accessibility audit

The [development target](../development.md#accessibility) is WCAG 2.2 AA.
The browser suite checks the default components in both themes. The results apply
to these examples and states. Assess complete pages and workflows with assistive
technologies before making a [conformance claim](https://www.w3.org/TR/WCAG22/#conformance-reqs).

## Reproduce the audit

Run the default audit with Chromium or select the additional
[desktop projects](../development.md#browser-coverage). Each command builds the current package.

```sh
npm run cli -- test browser -- --workers=1 tests/browser/accessibility
npm run cli -- test browser -- --workers=1 --project=firefox --project=webkit tests/browser/accessibility
```

Every axe violation fails the test. The `axe` attachment contains the affected
markup, selectors, messages and inconclusive results. Review those results even
after a successful run. Add interaction tests for issues that static scans miss.

For manual checks, run `npm run build` and then
`npm exec -- vite --config tests/browser/vite.config.ts`. Open
[the editors page](http://127.0.0.1:4175/accessibility/?group=editors&theme=light).
Replace `editors` with a group below and `light` with `dark` for the dark preset.

## Scope

The examples import all 134 public Svelte components through the package entry point.
The table counts each component once, even when several groups use it as a trigger.
They cover 70 families with a UI in the [porting registry](ant-design-porting/status.md).
The other three entries are type helpers, an external icon package and the removed List.
Listy and the built-in icons rendered by the controls are included.

| Group | Components | What the examples exercise |
| --- | ---: | --- |
| [layout](../../tests/browser/fixtures/accessibility/LayoutExamples.svelte) | 24 | Button, Typography, Divider, Flex, Grid, Layout, Masonry, Space, Splitter, Watermark, Affix, BorderBeam |
| [navigation](../../tests/browser/fixtures/accessibility/Navigation.svelte) | 10 | Anchor, Breadcrumb, Dropdown, Menu, Pagination, Steps, Tabs, FloatButton |
| [editors](../../tests/browser/fixtures/accessibility/Editors.svelte) | 22 | Form, Input, InputNumber, Mentions, DatePicker, TimePicker, Upload |
| [choices](../../tests/browser/fixtures/accessibility/Choices.svelte) | 22 | Select, AutoComplete, Cascader, Checkbox, ColorPicker, Radio, Rate, Slider, Switch, Segmented, TreeSelect, Tree, Transfer |
| [display](../../tests/browser/fixtures/accessibility/Display.svelte) | 30 | Avatar, Badge, Calendar, Card, Carousel, Collapse, Descriptions, Empty, Image, Listy, QRCode, Statistic, Table, Tag, Timeline |
| [feedback](../../tests/browser/fixtures/accessibility/Feedback.svelte) | 24 | Alert, Drawer, Message, Modal, Notification, Popconfirm, Popover, Tooltip, Tour, Progress, Result, Skeleton, Spin |
| [Shared context](../../tests/browser/fixtures/accessibility/Examples.svelte) | 2 | ConfigProvider and App wrap each page |

Each group runs in both default themes. The [18 additional scenarios](../../tests/browser/accessibility/scenarios.ts)
open menus, pickers, the table filter, the image viewer, dialogs, notices and other overlays
in each theme. Each of those scans targets the open surface, including content outside
the trigger's DOM subtree. The initial page scans include the surrounding document.

The [import check](../../tools/test-boundaries.test.mjs) detects missing exports in the
examples. The [browser check](../../tests/browser/accessibility/audit.spec.ts) verifies that
each example renders and that requested overlays open. Wrappers, column declarations,
providers and holders are exercised through their owners. This is representative coverage.
It does not exhaust props, consumer snippets, errors, all locales or every interaction.

## Interaction checks

The [keyboard tests](../../tests/browser/accessibility/keyboard.spec.ts) cover the English
examples and a multi-step Tour with Russian controls in Chromium, Firefox and WebKit.
See the [keyboard guide](keyboard.md) for application behavior.

- **Comboboxes.** The [relationship tests](../../tests/browser/accessibility/relationships.spec.ts)
  check Select, TreeSelect and date and time pickers in both themes. Before opening,
  while expanded and after Escape, each field must reference exactly one popup
  of the expected role. The closed popup stays outside the accessibility tree.
  Both ends of a range refer to the same dialog. See [custom popup requirements](ant-design-differences.md#combobox-popup-references).
- **InputOTP.** With zero, two or four digits in four cells, Tab moves from the first
  empty cell or the last filled cell to Amount. Shift+Tab returns to the same cell.
- **Rate.** With keyboard support enabled, Tab visits the group once. The selected
  radio follows the committed rating. Hover updates only the visible fill. The
  selected radio describes fractional ratings.
- **Tour.** A step that masks the entire page receives focus as a named dialog.
  Tab and Shift+Tab wrap inside it. Escape and Finish return focus to the opener.
  A step that allows interaction with a highlighted target leaves that target available.
- **Transfer.** At 320 CSS pixels the lists stack. With
  [increased text spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html),
  both titles fit and the action moves the selected row without horizontal page scrolling.

## Browser results

### Chromium baseline for 0.2.6 and 0.2.7

Both runs used Chromium 159, a 1280 × 720 viewport, UTC and a fixed date of
15 March 2025. [The scanner](../../tests/browser/accessibility/scan.ts) uses axe-core 4.14.1
and enables all 70 rules tagged for WCAG 2.0 through 2.2 at levels A or AA, including
rules off by default such as `target-size`. Which rules apply depends on the page
and whether the context is a document or a subtree.

The initial audit of `@woodger/antd` 0.2.6 reported the following node and rule pairs.
Several instances can share a cause, for example the individual buttons in a time column.

| axe rule | Light | Dark | Review against WCAG 2.2 |
| --- | ---: | ---: | --- |
| `label-content-name-mismatch` | 47 | 47 | [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) |
| `color-contrast` | 40 | 29 | [1.4.3 Contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| `target-size` | 6 | 6 | [2.5.8 Target Size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
| `listitem` | 5 | 5 | [1.3.1 Info and Relationships](https://www.w3.org/TR/WCAG22/#info-and-relationships) |
| `list` | 3 | 3 | [1.3.1 Info and Relationships](https://www.w3.org/TR/WCAG22/#info-and-relationships) |
| **Total** | **101** | **90** | **191 node and rule pairs across 48 scans** |

In `@woodger/antd` 0.2.7, the same 48 scans returned **zero violations**.
The number of inconclusive results fell from 82 to 32 across 14 scans.
All 32 concern contrast, with 16 in each theme.

- **Names and structure.** Date and time controls expose the visible label with
  its date or unit. Time labels keep leading zeros and follow the displayed
  clock, including 12-hour mode. The built-in ColorPicker text is part of the trigger name.
  The time columns expose list items and Rate exposes radios in a group.
- **Relationships.** The [panel tests](../../tests/browser/accessibility/relationships.spec.ts)
  check that closed picker and TreeSelect controls have no dangling references.
  All 11 fields in both themes reference one visible dialog or tree when expanded.
  Escape clears the expanded state. Select names its listbox directly.
- **Pointer targets.** The editor actions, palette controls and calendar navigation
  provide more room for pointer input. Check nearby controls as well as the icon
  when overriding sizes or spacing.
- **Contrast.** The default styles use separate colors for filled actions and text.
  Enabled dates outside the current month, secondary labels, dark layout regions,
  status indicators and the image counter have their own surfaces to consider.
  Typography links use an underline as an additional cue.

The [contrast tests](../../tests/browser/accessibility/contrast.spec.ts) check the
computed colors of the visible text and its background against 4.5:1 without rounding.
They cover short labels, selected days, labels under transparent Select editors and
overlays where axe cannot infer the painted background. Review these combinations
visually over real content, especially translucent overlays and watermarks.
Repeat the checks for custom colors, snippets, locales and interaction states.

### Cross-browser audit

With Playwright 1.66.1 on Linux, all 48 scans per engine reported zero axe violations
in Chromium 159, Firefox 162 and WebKit 27.2. The [layout example](../../tests/browser/fixtures/accessibility/LayoutExamples.svelte)
uses the library Button inside Splitter. Check native controls supplied by the application
separately. In this WebKit build, a plain HTML button under `color-scheme: dark` had
white text on `#c0c0c0` even on a page without the library.

## Further verification

Use this map of [level A and AA criteria](https://www.w3.org/TR/WCAG22/) to plan
acceptance checks. A criterion number identifies work to verify. It carries no pass
or fail status. Test the relevant component states and then the complete workflow.

| Criteria | What to verify |
| --- | --- |
| 1.1.1, 1.3.1–1.3.3 | Check alternatives for icons, images and QR codes. Verify reading order, table headers and instructions that rely on position, shape or color. |
| 1.2.1–1.2.5, 1.4.2 | Review captions, alternatives, descriptions and audio controls when applications embed media. The samples contain no time-based media. |
| 1.3.4–1.3.5 | Rotate the device. Check input purposes and autocomplete in forms that collect personal information. |
| 1.4.1, 1.4.3–1.4.5, 1.4.10–1.4.12 | Check status cues, text and control contrast, images of text, 200% text resize, 400% zoom, reflow and custom text spacing. Include focus, selection and error states. |
| 1.4.13 | Verify that additional content shown on hover or focus can be dismissed, reached and kept open as required. |
| 2.1.1–2.1.2, 2.1.4, 2.4.3, 2.4.7, 2.4.11 | Operate each widget in both directions. Check shortcuts, focus order, visibility and obstruction, including virtualized options, nested overlays and removal. |
| 2.2.1–2.2.2, 2.3.1 | Check time limits, autoplay, pause controls, moving content and flashing. Verify notices remain available long enough to act. |
| 2.4.1–2.4.2, 2.4.4–2.4.6 | Check skip navigation, page titles, link purpose, alternative navigation, headings and labels in the application. |
| 2.5.1–2.5.4, 2.5.7–2.5.8 | Test touch, cancellation, voice commands, target spacing and alternatives to gesture, motion and drag actions. Check Slider, Splitter, Upload and ColorPicker with a single pointer. |
| 3.1.1–3.1.2, 3.2.1–3.2.4, 3.2.6 | Check page and content languages, changes triggered by focus or input, consistent navigation, control names and help. |
| 3.3.1–3.3.4, 3.3.7–3.3.8 | Check labels, instructions, error recovery, transaction confirmation, repeated entry and accessible authentication including paste and autofill. |
| 4.1.2–4.1.3 | Verify names, roles, values, changes of state and announcements with assistive technology. Include validation, queues, loading and live results. |

No assistive technology sessions or full consumer workflows were run for this audit.
Automated scans and browser accessibility snapshots cannot substitute for them.
