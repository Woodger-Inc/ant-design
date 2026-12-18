# Woodger User Interface Standard (WUIS)

Woodger Inc. develops the WUIS series for authors and evaluators of user
interfaces. This register identifies the scope of each document and where
to find the original requirements, procedures and evidence.

## Register

As of 18 December 2026, two working drafts are available for technical
review. Neither has been approved or given an effective date. The other
four entries are proposed subjects and designations only.

| Designation | Subject | Status | Scope |
| --- | --- | --- | --- |
| [WUIS 001](web-user-interfaces.md) | Web User Interfaces | Working Draft 0.3 | Observable behaviour of reusable controls and tasks, including semantics, state, input, focus, presentation and accessibility. Common assessment model. |
| [WUIS 002](design-tokens-and-theming.md) | Design Tokens and Theming | Working Draft 0.1 | Token identity, resolution, exchange, delivery to consumers and changes over time. Verification from a source value to the rendered result. |
| WUIS 003 | Forms and Data Validation | Proposed | Relationships among fields, validation across a form, submission, recovery and correction of dependent values. |
| WUIS 004 | Internationalization and Localization | Proposed | Locale selection and fallback, translation coverage, formatting, parsing and changes of language or direction during a task. |
| WUIS 005 | Interaction and Navigation | Proposed | Movement between controls and views, task continuity across navigation, restoration of position and focus on return. |
| WUIS 006 | Conformance Testing | Proposed | Reproducible assessment across implementations and evaluators, test material, repeatability and reconciliation of conflicting observations. |

## How to use the series

Start with the subject of the assessment. For a web control, use the
[WUIS 001 assessment model](web-user-interfaces.md#4-assessment-model).
For a token processor, start with the
[WUIS 002 applicability table](design-tokens-and-theming.md#table-2).
A report on an exported stylesheet ends at that output. A claim about a
button in a running application also needs observations of the button.

Each requirement has one source. A related document cites the designation,
revision and provision that define the shared rule. It adds only the
conditions, outcomes or procedures specific to its subject. For example,
[WUIS 001, 12.2.4](web-user-interfaces.md#clause-12-2-4) governs cache
invalidation. [WUIS 002, A.6](design-tokens-and-theming.md#a6-reuse-and-live-changes)
exercises that rule with ordered transformations and changes of theme.
The proposed testing document would address comparison between evaluators.
The acceptance criterion for a particular behaviour stays with its source.

Use the editions and limits cited in the applicable document. External
requirements retain their conditions and exceptions. Record any additional
WUIS finding separately. If requirements appear incompatible, follow
[WUIS 001, 2.3](web-user-interfaces.md#23-conflicts-and-omissions).
A later draft does not amend an earlier citation or a released product's
public contract. A result under one document gives no automatic result
under another.

### Example of shared evidence

Open a dialog in the document body from a themed region. Change the
region's theme while the dialog is open. Record the intended binding,
the declarations on the dialog and the rendered colours before and after
the change.

- [WUIS 001, 8.6.2](web-user-interfaces.md#clause-8-6-2) addresses whether
  the dialog retains the operative theme of its task across the portal.
- [WUIS 002, 6.2](design-tokens-and-theming.md#62-detached-surfaces)
  identifies the owner and distinguishes an incorrect initial binding from
  a missed update to a live binding.
- A text contrast finding requires the foreground and adjacent background
  under [WUIS 001, 10.1](web-user-interfaces.md#101-contrast-in-the-rendered-context).
  A stale colour alone cannot establish that finding.

Keep one evidence identifier for the observation and a determination for
each applicable provision, as illustrated by
[WUIS 002, 10.2.4](design-tokens-and-theming.md#clause-10-2-4).

## Evidence and further work

The [WUIS 001 pilot](../reference/wuis-001-pilot.md) examines independent
implementations of tabs and comboboxes and a form submission. The
[WUIS 002 measurements](design-tokens-and-theming.md#annex-b) cover
resolution order, CSS substitution, nested providers, live changes and
selected rendered states. Each report identifies its limits.

The [proposed review procedure](web-user-interfaces.md#d5-proposed-procedure-before-publication)
describes the work leading to a publication decision. A new subject merits
a separate draft when it has distinct, verifiable obligations and evidence
that the existing documents cannot express without expanding their scope.
Use the [organizational standard template](organizational-standard-template.md)
for document structure and status.
