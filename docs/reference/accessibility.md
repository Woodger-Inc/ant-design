# Accessibility audit

The [development target](../development.md#accessibility) is WCAG 2.2 AA. The audit
of `@woodger/antd` 0.2.6 found barriers in the default components. The findings below
remain open. Assess complete pages and workflows before making a
[conformance claim](https://www.w3.org/TR/WCAG22/#conformance-reqs).

## Where to start

1. **Keyboard access.** Users who leave an OTP empty or partially filled cannot
   advance past it with Tab. Check the rating group and the masked tour at the same time.
2. **Readability.** The light preset renders plain text in the default LayoutHeader
   and LayoutSider at 1.12:1. Shared primary colors affect text in several controls.
3. **Names and structure.** Compare the displayed labels with speech input and
   screen reader output, especially in the pickers. Correct the rating and time list semantics.
4. **Touch and narrow screens.** Check the space between adjacent actions, including
   clear buttons. Verify the two lists in Transfer at 320 CSS pixels.

## Reproduce the audit

Run the existing Playwright command from the repository root with Chromium available.
It builds the current package first.

```sh
npm run cli -- test browser -- --workers=1 tests/browser/accessibility
```

The default check compares findings by scenario, theme, rule, example, element and count
against the [open findings](../../tests/browser/accessibility/open-findings.ts).
It fails on additions, removals and changes in those counts. A green run means that the
observations match. It does not establish accessibility. Review the `axe` attachment for
selectors, messages, HTML and results requiring manual review. After a fix, remove the
corresponding observation and add a test of the user interaction. Do not regenerate
the list automatically.

For a check that fails on **any** axe violation, including the open findings, run
the following command in a POSIX shell.

```sh
WCAG_STRICT=1 npm run cli -- test browser -- --workers=1 tests/browser/accessibility
```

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

## Keyboard and layout observations

These checks used Chromium, the library's English locale and the light theme.
The [keyboard guide](keyboard.md) describes the intended interactions.

### InputOTP blocks forward navigation

In `editors`, focus the first of four empty cells. Press Tab six times. Each
attempt returns to the first cell. Repeat after entering two and then four digits.

| Value | Forward Tab | Shift+Tab from Amount |
| --- | --- | --- |
| Empty | Remains on cell 1 | Reaches cell 1 and then Search |
| `12` | Stops advancing at cell 3 | Reaches cell 3, then 2, 1 and Search |
| `1234` | Reaches Amount after cell 4 | Reaches cell 4 and traverses the group backwards |

The [focus guard](../../src/lib/input/InputOTP.svelte) redirects focus to the first
empty cell. Users should be able to continue to the next field without entering a code.
The backward route matters when assessing [No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html).
Also test [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

### Rate exposes several checked radios

In `choices`, the initial value 3 exposes radios 1, 2 and 3 as checked. ArrowRight
adds a fourth. Tab visits the group and all five radios. [Rate](components/rate.md)
currently preserves the upstream cumulative checked state.

Separate the visual fill from the [programmatic value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html).
The [radio pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) calls for at most one
checked option and one Tab stop. Review half steps separately.

### Focus leaves the masked Tour

In `feedback`, press Enter on Start tour. Focus stays on the trigger.
Tab reaches Close, Finish and then the underlying page while the mask is present.
The accessibility snapshot exposes the two buttons without a named dialog.
Review whether this step should be modal. Check background access, announcement
and return focus against the [dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

### Transfer overflows at 320 CSS pixels

Open `choices` at 320 CSS px. The document grows to 416 px. Removing the
flex styling and page padding still leaves 352 px of content in 320 px.
With [increased text spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)
the Destination title needs 94 px in a 60 px slot. Check loss of text and operation
in a responsive layout. Evaluate the scope of the [reflow exception](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
for the two lists.

The other five pages fit the 320 CSS px viewport horizontally. This does not rule
out clipping within a control. Increasing word and letter spacing also flagged hidden
status text and a carousel track. Inspect those visually before treating intentional
offscreen content as lost text.

## Automated observations

The axe baseline used Chromium 159, a 1280 × 720 viewport, UTC and a fixed date of
15 March 2025. [The scanner](../../tests/browser/accessibility/scan.ts) uses axe-core 4.14.1
and enables all 70 rules tagged for WCAG 2.0 through 2.2 at levels A or AA, including
rules off by default such as `target-size`. Which rules apply depends on the page
and whether the context is a document or a subtree.

| axe rule | Light | Dark | Review against WCAG 2.2 |
| --- | ---: | ---: | --- |
| `label-content-name-mismatch` | 47 | 47 | [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) |
| `color-contrast` | 40 | 29 | [1.4.3 Contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| `target-size` | 6 | 6 | [2.5.8 Target Size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
| `listitem` | 5 | 5 | [1.3.1 Info and Relationships](https://www.w3.org/TR/WCAG22/#info-and-relationships) |
| `list` | 3 | 3 | [1.3.1 Info and Relationships](https://www.w3.org/TR/WCAG22/#info-and-relationships) |
| **Total** | **101** | **90** | **191 node and rule pairs across 48 scans** |

Axe flagged 29 scenarios. Four others returned only inconclusive results.
The remaining 15 had no flagged or inconclusive results in the scanned scope.
One underlying issue can affect many nodes. A single TimePicker accounts for
30 name comparisons per theme. Some comparisons need human judgment.

### Names, roles and values

- ColorPicker shows `#1677FF` while its button is named “Color picker”. Check whether
  the value is announced and whether the visible text can be used for voice control.
- In DatePicker the buttons showing “Mar” and “2025” are named “Choose a month”
  and “Choose a year”. Review these separately from the 14 single-digit days whose
  names contain full ISO dates. For example, the visible `1` occurs inside `2025-03-01`.
- TimePicker displays `00` through `09` in each column while the names use unpadded
  numbers with units. Review the spoken equivalents before counting these as failures.
  The three [time lists](../../src/lib/picker/PickerTimeColumn.svelte) contain
  presentational list items. Check the exposed list structure independently of the names.
- The five Rate list items have a parent with the radiogroup role. The checked state
  and Tab sequence also need the separate keyboard check above.

### Text contrast

Ratios below are the values reported by axe for ordinary text. The applicable
minimum is 4.5:1. Do not round a result up to the threshold.

| Text | Light | Dark |
| --- | --- | --- |
| LayoutHeader and LayoutSider with plain text | 1.12:1 | No flag |
| Calendar dates outside the current month | 1.83:1 | 2.24:1 |
| DatePicker dates outside the current month | 1.83:1 | 2.28:1 |
| Success Tag | 2.20:1 | No flag |
| Image preview counter over the sample image | 2.33:1 | No flag |
| Breadcrumb link, waiting step, CardMeta description, Descriptions label, Empty and Statistic labels | 3.36:1 | No flag |
| Primary Button, BadgeRibbon, selected Calendar date and primary actions in Modal, ModalHolder, Popconfirm, TableFilter and Tour | 4.10:1 | 4.10:1 |
| Active tab and Spin description | 4.10:1 | 4.48:1 |
| DatePicker Today and TimePicker Now | 4.10:1 | 4.01:1 |

The image counter depends on its backdrop. Recheck it over varied images.
Check enabled days from neighboring months separately from disabled dates.
Verify shared token changes in both themes and in hover, focus and selected states.

### Pointer targets

The default Input clear button measures 12 × 12 CSS px, and the InputPassword
visibility button measures 14 × 14. Their centers sit 10 and 11 px respectively
from the neighboring editor. In the InputNumber example with `prefix="USD"` and
`allowClear`, the editor is about 16 px wide and the clear button is 12 px wide.
Check the step controls while hovering. ColorPicker also flags its clear button
and the saturation and brightness handle.

A target under 24 × 24 CSS px can still meet 2.5.8 through spacing or another
documented exception. Check the full clickable area and nearby targets. A correctly
centered icon alone gives no evidence of sufficient spacing.

### Inconclusive results

Axe returned 82 additional node and rule pairs for manual review across both themes.
The follow-up checks below are separate from the 191 automated flags.

- 48 contrast checks involve overlapping layers, transparent inputs or short text.
- 22 ARIA value checks concern references to lazy picker panels and the TreeSelect popup.
  [Opening all 11 fields in both themes](../../tests/browser/accessibility/relationships.spec.ts)
  resolved every reference to one visible dialog or tree. Escape cleared the expanded state.
  This verifies the open state. Review whether to omit the ID reference while its target
  is absent from the closed DOM.
- 8 target checks concern DatePicker navigation buttons. Adjacent buttons are about
  22.39 px wide and accept pointer input despite `tabindex="-1"`.
- 2 checks concern an ARIA label on the generic Select popup container.
  The listbox inside it already exposes the field name.
- 2 checks concern the distinction between a Typography link and surrounding text.

Direct checks of computed colors found more text below 4.5:1. The Typography link,
active Pagination page, selected RadioButton and selected Calendar mode use
`#1677ff` on white or `#141414` (about 4.10:1 and 4.49:1). The Badge count uses
white text on `#ff4d4f` or `#dc4446` (about 3.27:1 and 4.24:1).
Check these pairs again when changing the shared tokens.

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
