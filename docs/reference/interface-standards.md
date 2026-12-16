# User interface standards and guidelines

`@woodger/antd` follows the [Ant Design](https://ant.design/docs/spec/introduce/)
design system and targets [WCAG 2.2 level AA](../development.md#accessibility).
When upstream behavior creates an accessibility barrier, preserve access and
record the [difference from Ant Design React](ant-design-differences.md).

## Woodger User Interface Standard (WUIS)

The [WUIS series register](../standards/readme.md) identifies the working
drafts, proposed subjects and the boundaries between them.

- [WUIS 001 — Web User Interfaces](../standards/web-user-interfaces.md)
  covers observable control behaviour. The [pilot](wuis-001-pilot.md)
  tests keyboard commands and the lifetime of accessible relationships
  in W3C APG examples and Ant Design React.
- [WUIS 002 — Design Tokens and Theming](../standards/design-tokens-and-theming.md)
  traces a design decision from its source through resolution and delivery
  to the control. Its [measurements](../standards/design-tokens-and-theming.md#annex-b)
  include nested themes, detached dialogs and contrast in a dark theme.

## Web components and accessibility

| Reference | How to use it |
| --- | --- |
| [HTML Living Standard](https://html.spec.whatwg.org/) | Start with native elements and their built-in behavior for forms, focus and activation. |
| [CSS specifications](https://www.w3.org/Style/CSS/current-work) | Define layout, sizing and visual states. Check how controls reflow when space is limited. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Use the applicable level A and AA success criteria to evaluate keyboard access, focus visibility, contrast, error feedback and other outcomes. |
| [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) | Describe roles, states, properties and relationships that assistive technologies need. |
| [ARIA in HTML](https://www.w3.org/TR/html-aria/) | Check which roles and attributes an HTML element permits and which semantics it already provides. |

The [accessibility audit](accessibility.md) documents the tested component states,
findings and limits of automation. A WCAG conformance assessment covers complete
pages and workflows, including the application's content and customizations.

## Keyboard and focus patterns

The W3C [ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/about/introduction/)
describes recommended keyboard and focus behavior. Use the patterns below to
design interaction tests. The [keyboard guide](keyboard.md) describes how the
library handles each interaction.

| Component | APG pattern | Example check |
| --- | --- | --- |
| [Collapse](components/collapse.md) | [Accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) | Toggle a header and verify that its expanded state matches panel visibility. |
| [Select](components/select.md) | [Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | Move through options with the arrow keys. Press Enter to select or Escape to dismiss the popup. |
| [Modal](components/modal.md) | [Modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Check focus on entry, Tab and Shift+Tab inside the dialog, and focus restoration on close. |
| [Tabs](components/tabs.md) | [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) | Move focus with the arrow keys and verify that the selected panel stays visible until activation. |
| [Tree](components/tree.md) | [Tree view](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) | Expand and collapse a branch with the keyboard. Check which node retains focus. |
| [Slider](components/slider.md) | [Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) | Change the value with the arrow keys. Press Home and End to reach the first and last available values. |

## Usability and interaction design

The ISO 9241 series helps designers and developers evaluate an interface in the
context of a user's task. For example, when reviewing [DatePicker](components/date-picker.md),
check whether users can identify the expected format, spot an invalid date and
correct it without starting over.

| Standard | Design or review task |
| --- | --- |
| [ISO 9241-210:2019](https://www.iso.org/standard/77520.html) | Identify users, tasks and environments. Involve users throughout design and evaluation. |
| [ISO 9241-11:2018](https://www.iso.org/standard/63500.html) | Evaluate effectiveness, efficiency and satisfaction in the intended context of use. |
| [ISO 9241-110:2020](https://www.iso.org/standard/75258.html) | Review predictability, user control, ease of learning and recovery from errors. |
| [ISO 9241-112:2025](https://www.iso.org/standard/87518.html) | Decide how to present information so users can find, distinguish and interpret it. |
| [ISO 9241-125:2017](https://www.iso.org/standard/64839.html) | Review visual details such as the placement, grouping and readability of labels and values. |

## Describing flows and design tokens

The [OMG Interaction Flow Modeling Language (IFML) 1.0](https://www.omg.org/spec/IFML/1.0)
describes views, user actions and transitions. For example, a model can show
how selecting a table row opens an editor and where Save and Cancel lead.

The [Design Tokens Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/)
defines a JSON format for exchanging design tokens between tools. The Design
Tokens Community Group (DTCG) publishes it outside the W3C standards track.
For the library's theme API, see [static design tokens](design-tokens.md) and
[theme context](theme-context.md).

## Other design systems

For comparison with conventions on other platforms, see Google's
[Material Design](https://m3.material.io/), Apple's
[Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/),
Microsoft's [Fluent 2](https://fluent2.microsoft.design/) and IBM's
[Carbon Design System](https://carbondesignsystem.com/).
