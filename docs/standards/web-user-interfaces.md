**WOODGER INC.**

DRAFT ORGANIZATIONAL STANDARD

<a name="wuis-001--woodger-user-interface-standard"></a>

# WUIS 001

**Web user interfaces — Interaction, state management and accessibility of reusable controls**

**Working Draft 0.3**

| Item | Specification |
| --- | --- |
| Series | Woodger User Interface Standard |
| Draft date | 2026-12-18 |
| Review status | For technical review |
| Approval status | Not approved |
| Effective date | Not set |
| Language | English |
| Supersedes | No previous edition |
| Reference implementation | [@woodger/antd 0.2.7][release], Svelte 5. [B.10](#b10-geometry-of-code-cells) identifies the two source revisions assessed for code entry. |
| Subject of assessment | An identified control in a specified host fixture or a task in a specified application |

## Foreword

The intended readers are authors of design systems, component libraries,
applications and evaluation procedures.

This document proposes a specification for the behaviour of interactive web
controls across implementations. It is issued as a working draft. No adoption
by a standards body, industry consensus, approval by an external organisation
or certification of a product is asserted. The designation and edition are
provisional. The draft has no effect on the published API of any product.

**Technical change from [Working Draft 0.2][previous-draft].** The observations
in [B.10](#b10-geometry-of-code-cells) establish that the choice of typeface
can change the width of a row. They provide no basis for prescribing an
aspect ratio. [10.7](#107-geometry-of-code-cells) now permits any proportions
that meet the requirements for uniformity, stability and operability.
[A.7](#a7-presentation-scrolling-and-hit-testing) specifies the revised
comparisons. Earlier assessments retain their original scope and revision.

The proposal addresses failures which may occur even when two implementations
produce visually identical output. A control may display a selected item while
reporting another item to assistive technology. A dialog may close correctly
while a pending operation continues to modify a later instance. A calendar may
accept a local time against the wrong civil date. The provisions below specify
observable results, including the order in which they become effective.

The technical basis comprises published web standards, comparative observations
of Ant Design React, regression cases from the Svelte implementation and
direct examinations of popup relationships and panel resizing. The scope of each
observation is limited to the stated conditions. An implementation may satisfy
a provision by any mechanism producing the required result.

Tables in the main text and in each annex have separate numbering sequences.
Figures are numbered consecutively through the annexes. Each ASCII figure
occupies at most 80 columns. Arrows indicate the direction of a transition,
reference or transfer. In sequence diagrams, time progresses down the vertical
lines representing the participants. Horizontal timelines indicate the
direction of time with a labelled arrow.

Each figure has a caption and a text description with a link to the relevant
provision. In readers that support collapsible figures, activating the caption
hides or reveals the diagram while the description remains available.

## Contents

| Clause | Subject |
| --- | --- |
| [1](#1-scope) | Scope and allocation of responsibility |
| [2](#2-normative-references) | Normative references and resolution of conflicts |
| [3](#3-terms-and-definitions) | Terms and definitions |
| [4](#4-assessment-model) | Applicability and assessment results |
| [5](#5-semantics-and-input) | Names, relationships, input and feedback |
| [6](#6-state-and-identity) | Ownership, identity, commitments and events |
| [7](#7-keyboard-interaction) | Keyboard operation and composite controls |
| [8](#8-popups-and-modal-surfaces) | Popups, focus containment and dismissal |
| [9](#9-editing-and-validation) | Drafts, validation, ranges and civil time |
| [10](#10-presentation-and-geometry) | Appearance, target geometry and scrolling |
| [11](#11-asynchronous-operations) | Requests, cancellation and disposal |
| [12](#12-rendering-and-configuration) | Rendering, configuration, localisation and data processing |
| [13](#13-verification-and-reporting) | Verification, reporting and change control |
| [Annex A](#annex-a) | Verification procedures (proposed normative) |
| [Annex B](#annex-b) | Technical evidence (informative) |
| [Annex C](#annex-c) | Application of the assessment model (informative) |
| [Annex D](#annex-d) | Related publications (informative) |
| [Bibliography](#bibliography) | Supporting publications |

<details>
<summary>List of tables</summary>

- [Table 1 — Responsibilities of the parties to an assessment](#table-1)
- [Table 2 — Normative publications, editions and subjects incorporated](#table-2)
- [Table 3 — Terms and definitions](#table-3)
- [Table 4 — Applicability of clauses and verification procedures](#table-4)
- [Table 5 — Determinations and required evidence](#table-5)
- [Table 6 — Property ownership, transfer and reset](#table-6)
- [Table 7 — Keyboard interaction and selection by control pattern](#table-7)
- [Table 8 — Interaction and observations during the lifecycle of a surface](#table-8)
- [Table 9 — Interpretation of calendar and clock boundaries](#table-9)
- [Table 10 — Minimum contrast ratios under the applicable WCAG criteria](#table-10)
- [Table 11 — Conditions for text resizing, reflow and spacing](#table-11)
- [Table 12 — Selection of assessment conditions](#table-12)
- [Table A.1 — Verification of state transitions and item identity](#table-a-1)
- [Table A.2 — Verification of keyboard traversal and composite controls](#table-a-2)
- [Table A.3 — Test cases for temporal and numeric boundaries](#table-a-3)
- [Table A.4 — Verification of completion order, cancellation and disposal](#table-a-4)
- [Table B.1 — Types of evidence and limits on their use](#table-b-1)
- [Table B.2 — Popup references before opening, while open and after dismissal](#table-b-2)
- [Table B.3 — Keyboard traversal and pointer adjustment of the panel separator](#table-b-3)
- [Table B.4 — Document scroll range after opening the colour palette](#table-b-4)
- [Table B.5 — Observations on drafts, identity and calendar context](#table-b-5)
- [Table B.6 — Predicate calls when filtering a collapsed tree of 127 records](#table-b-6)
- [Table B.7 — Automated accessibility findings by release](#table-b-7)
- [Table B.8 — Regression test selections and results for Working Draft 0.1](#table-b-8)
- [Table B.9 — Dimensions of a single code cell by size and typeface](#table-b-9)
- [Table C.1 — Assessment of the DatePicker popup relationship](#table-c-1)
- [Table C.2 — Review of passive scrolling in a horizontal navigation strip](#table-c-2)
- [Table C.3 — External criteria, supplementary provisions and verification procedures](#table-c-3)
- [Table D.1 — ISO publications on ergonomics and usability](#table-d-1)
- [Table D.2 — ARIA Authoring Practices Guide patterns and design decisions](#table-d-2)

</details>

<details>
<summary>List of figures</summary>

- [Figure 1 — Separate findings for the same task](#figure-1)
- [Figure 2 — Determination for an assessed unit](#figure-2)
- [Figure 3 — Draft, preview and commitment](#figure-3)
- [Figure 4 — Re-entry during notification of an accepted change](#figure-4)
- [Figure 5 — Continuity of an edit across equivalent editors](#figure-5)
- [Figure 6 — Focus when a retained panel collapses](#figure-6)
- [Figure 7 — Focus and selection in a tab set with manual activation](#figure-7)
- [Figure 8 — Traversal of a partially completed code](#figure-8)
- [Figure 9 — Lifetime of popup and active item references](#figure-9)
- [Figure 10 — Active descendant during virtualised list navigation](#figure-10)
- [Figure 11 — Dismissal of a list within a modal dialog](#figure-11)
- [Figure 12 — Preservation and reversion of an invalid draft](#figure-12)
- [Figure 13 — Reconstruction of a range endpoint](#figure-13)
- [Figure 14 — Local scrolling of an off-screen navigation strip](#figure-14)
- [Figure 15 — Spacing between two undersized pointer targets](#figure-15)
- [Figure 16 — Replacement of a suffix by a clear action](#figure-16)
- [Figure 17 — Completion of superseded work](#figure-17)
- [Figure 18 — Disposal before a cancellation handle is returned](#figure-18)
- [Figure 19 — Preservation of a supported edit during hydration](#figure-19)
- [Figure 20 — Configuration of a detached popup](#figure-20)
- [Figure 21 — Predicate calls for a collapsed binary tree](#figure-21)
- [Figure 22 — Width occupied by four code cells and their gaps](#figure-22)
- [Figure 23 — Record of an individual observation](#figure-23)

</details>

## 1 Scope

### 1.1 Subject matter

<a name="clause-1-1-1"></a>

**1.1.1** This specification applies to controls delivered through HTML in a web browser.
It covers a control in isolation and in a composition, including application
code, custom content and detached surfaces that participate in the same task.
It covers initial rendering, user interaction, external updates, interruption,
removal and subsequent reuse of the same logical position.

<a name="clause-1-1-2"></a>

**1.1.2** The specification applies independently of rendering framework, programming
language, component naming, CSS class scheme and distribution format.
It does not prescribe visual branding, a token vocabulary, a particular DOM
tree, an event API, a library dependency or an application architecture.

### 1.2 Units of assessment

<a name="clause-1-2-1"></a>

**1.2.1** A **component assessment** concerns an identified control and its specified
host fixture. An **integration assessment** concerns an identified task in a specified
application, including every intervening control and surface. An assessment of a library
comprises an inventory and separate results for the identified units.

<a name="clause-1-2-2"></a>

**1.2.2** Evidence from one unit shall not be extrapolated to another unit without an
explicit demonstration of equivalence.

<a name="clause-1-2-3"></a>

**1.2.3** A report shall identify the component author, the integrating party and the
evaluator by role. One party may fulfil more than one role.

<a name="table-1"></a>

*Table 1 — Responsibilities of the parties to an assessment*

| Clause | Party | Responsibility within the scope of the assessment |
| --- | --- | --- |
| <a name="clause-1-2-4"></a>**1.2.4** | Component author | Specify defaults, states, interaction, events, supported substitutions and information required from the host. Provide an operable implementation under those conditions. |
| <a name="clause-1-2-5"></a>**1.2.5** | Integrating party | Supply contextual names, data, error explanations, configured actions and suitable destinations following navigation or removal. Preserve the required behaviour when replacing content. |
| <a name="clause-1-2-6"></a>**1.2.6** | Evaluator | Determine applicability, record actual conditions, exercise transitions and distinguish measured results from inferences. |

<a name="clause-1-2-7"></a>

**1.2.7** A shared responsibility shall be tested at the boundary between the parties.
For example, the application may supply a label while the component determines
which focusable element receives it. Neither fact alone establishes the
accessible name of that element.

### 1.3 Limits of an assessment

<a name="clause-1-3-1"></a>

**1.3.1** This specification provides supplementary requirements for the behaviour of
controls. It does not establish that a complete site, application or process conforms to
WCAG.

<a name="clause-1-3-2"></a>

**1.3.2** A WCAG claim shall be determined independently under the
[conformance requirements of WCAG 2.2][wcag-conf]. A finding against a supplementary
provision alone shall not be reported as a WCAG violation.

## 2 Normative references

### 2.1 Editions

<a name="clause-2-1-1"></a>

**2.1.1** The editions in [Table 2](#table-2) govern the subjects specified in the third column.
References to individual clauses are locators. The definitions, conditions,
exceptions and scope of those clauses remain applicable.

<a name="table-2"></a>

*Table 2 — Normative publications, editions and subjects incorporated*

| Key | Publication | Subject incorporated |
| --- | --- | --- |
| HTML | [WHATWG HTML Standard, commit snapshot of 16 December 2026][html] | Element semantics, activation, forms, focus, inert subtrees and dialogs |
| ARIA | [WAI-ARIA 1.2, W3C Recommendation of 6 June 2023][aria] | Author requirements for roles, states, properties, relationships and managed focus |
| HTML-ARIA | [ARIA in HTML, W3C Recommendation of 11 August 2026][html-aria] | Permitted use of ARIA and implicit semantics in HTML |
| ACCNAME | [Accessible Name and Description Computation 1.1, W3C Recommendation of 18 December 2018][accname] | Interpretation of computed accessible names and descriptions |
| WCAG | [Web Content Accessibility Guidelines 2.2, W3C Recommendation of 12 December 2024][wcag] | Applicable Level A and AA success criteria within the identified task and the limits of conformance claims |

<a name="clause-2-1-2"></a>

**2.1.2** An undated explanatory link shall not change the edition specified in
[Table 2](#table-2). A later edition or published correction shall be identified
separately in the assessment where it affects interpretation.

<a name="clause-2-1-3"></a>

**2.1.3** Any proposal to change a dated reference shall be considered under
[13.5](#135-change-control).

### 2.2 Order of application

<a name="clause-2-2-1"></a>

**2.2.1** Establish the behaviour and semantics of the native host element under HTML.

<a name="clause-2-2-2"></a>

**2.2.2** Apply HTML-ARIA to determine whether an explicit role or attribute is
permitted. Apply ARIA to the resulting role, including its required context, children,
states, properties and relationships. Account for equivalent host semantics.

<a name="clause-2-2-3"></a>

**2.2.3** Determine the computed name and description under ACCNAME and the applicable
host language rules. Inspect the actual exposed result.

<a name="clause-2-2-4"></a>

**2.2.4** Evaluate the applicable WCAG outcomes. A valid role assignment alone is
insufficient evidence of any interaction outcome.

<a name="clause-2-2-5"></a>

**2.2.5** Apply the additional provisions of this document within those boundaries.

<a name="clause-2-2-6"></a>

**2.2.6** A provision addressed to a user agent shall not be reassigned to a component
author. Where an observed result depends on the user agent, the report shall
identify the environment and the evidence of that dependency.

### 2.3 Conflicts and omissions

<a name="clause-2-3-1"></a>

**2.3.1** An implementation example, including an example in the W3C ARIA Authoring
Practices Guide (APG), shall not be used to waive a requirement in [2.1](#21-editions). An
observed behaviour in a reference product has no normative priority.

<a name="clause-2-3-2"></a>

**2.3.2** Where the external texts permit alternatives, this document may select a
narrower alternative. Where they establish an exception, an evaluator shall
record the exception against its original criterion. A separate, stricter
provision shall be assessed under its own identifier.

<a name="clause-2-3-3"></a>

**2.3.3** If simultaneous satisfaction appears impossible, the evaluator shall identify
the precise provisions, element, state and competing outcomes, retain a minimal
reproduction and record the affected determination as unresolved. An independently
established failure shall remain a failure. The text shall be referred for
technical review before a positive determination is issued.
[The comparison in C.4](#c4-boundaries-of-selected-provisions) illustrates
the distinction between an external criterion and an additional obligation.

<a name="figure-1"></a>

<details open>
<summary>Figure 1 — Separate findings for the same task</summary>

```text
                  +------------------------------------+
                  | Defined task, host and environment |
                  +-----------------+------------------+
                                    |
              +---------------------+---------------------+
              v                                           v
   Host and accessibility rules                Additional provisions
   HTML, HTML-ARIA, ARIA, ACCNAME              of this specification
   Applicable WCAG outcomes                    for the identified task
              |                                           |
              +---------------------+---------------------+
                                    v
                     Separate findings and reasons
                                    |
                                    v
                     Bounded assessment statement
```

</details>

For a defined task, host and environment, the evaluator records external
and supplementary findings separately. Both sets enter the assessment
statement. Evidence supporting one set does not discharge the other.
See [2.3.2](#clause-2-3-2) and [2.3.3](#clause-2-3-3).

<a name="3-terms-and-conventions"></a>

## 3 Terms and definitions

### 3.1 Interpretation

<a name="clause-3-1-1"></a>

**3.1.1** Clauses [1](#1-scope) to [13](#13-verification-and-reporting) and
[Annex A](#annex-a) constitute the proposed normative text. The foreword, illustrations,
figure captions, examples, Annexes [B](#annex-b) to [D](#annex-d) and the
[bibliography](#bibliography) are informative. A requirement remains applicable when its
illustration is omitted.

<a name="clause-3-1-2"></a>

**3.1.2** The word **shall** denotes a requirement. **Shall not** denotes a prohibition.
**Should** denotes a recommendation. **May** denotes permission. **Can** denotes
capability or possibility.

<a name="clause-3-1-3"></a>

**3.1.3** Recommendations shall be reported separately from failures.

<a name="clause-3-1-4"></a>

**3.1.4** Identifiers such as **[6.3](#63-event-delivery-and-re-entry)** refer to the
numbered subclauses of this edition. A third number identifies an individual provision,
as in [6.3.1](#clause-6-3-1). Each applicable obligation within a subclause is assessed
individually.

### 3.2 Definitions

<a name="table-3"></a>

*Table 3 — Terms and definitions*

| Term | Meaning for the purposes of this document |
| --- | --- |
| Control | A user-operable unit, including its associated label, status, instructions, actions and dependent surfaces. |
| Host | The application or enclosing control that supplies configuration, receives requests or owns state. |
| Owner | The party authorised to determine the accepted state of a particular property at a particular time. |
| Logical item | A record or choice distinguished by the identity rules of its data model, independently of its visual position. |
| Draft | An editable representation that may be incomplete, invalid or awaiting confirmation. |
| Preview | A temporary indication of a possible result, such as the fill of a rating under the pointer. |
| Proposal | A request to an owner to accept a particular transition. |
| Commitment | The acceptance of a transition by the owner. |
| Active item | The item currently addressed by navigation within a composite control. |
| Selected item | An item belonging to the accepted selection. A draft selection awaiting confirmation is identified separately. |
| Surface | A region opened to support an interaction, including a list, calendar, menu, popover or dialog. |
| Invoker | The control from which a surface or task was initiated. |
| Revision | An identity distinguishing work initiated for a particular state from work initiated for an earlier or later state. |
| Disposal | The end of a control instance's authority to publish results or handle interaction. |
| Stable observation | An observation taken after the relevant update has become effective under [3.3](#33-observation-boundaries). |

### 3.3 Observation boundaries

<a name="clause-3-3-1"></a>

**3.3.1** The evaluator shall distinguish input dispatch, each public callback, owner
acceptance, the next rendered state and completion of any relevant finite transition.
The order of those observations shall be recorded where material.

<a name="clause-3-3-2"></a>

**3.3.2** A stable observation shall be based on a stated condition, such as a committed
value becoming visible, a panel completing its exit or an operation signalling
completion. An arbitrary delay alone is insufficient.

<a name="clause-3-3-3"></a>

**3.3.3** A transient state shall also be examined if it is exposed through focus,
activation, a public callback, an accessibility event or submission. A later correct
rendering shall not conceal an earlier duplicate submission or unintended focus
transfer.

<a name="clause-3-3-4"></a>

**3.3.4** Continuous decorative animation shall not be treated as pending work that
prevents observation indefinitely.

### 3.4 Boundaries of identity

<a name="clause-3-4-1"></a>

**3.4.1** DOM identity, logical item identity, the identity of an operation and the
revision of its input are distinct. An implementation may reuse DOM nodes.

<a name="clause-3-4-2"></a>

**3.4.2** A public handle shall resolve to the current instance for the purpose
specified by the contract. Replacement of a node shall not, by itself, authorise loss of
a pending edit or transfer of a previous operation to another item.

## 4 Assessment model

### 4.1 Declaration of scope

<a name="clause-4-1-1"></a>

**4.1.1** Before execution, the evaluator shall identify the implementation and build,
the control or task, its supported configurations, the environment, the external
specifications used and the path by which the control is reached.

<a name="clause-4-1-2"></a>

**4.1.2** The declaration shall identify a default case and the supported variations
which may affect the determination.

<a name="clause-4-1-3"></a>

**4.1.3** Excluded variations and the reasons for exclusion shall be stated. A supported
variation omitted from execution shall not acquire a positive result through omission.

### 4.2 Applicability

<a name="clause-4-2-1"></a>

**4.2.1** Clauses [1](#1-scope) to [5](#5-semantics-and-input) and
[13](#13-verification-and-reporting) govern every assessment. [Table 4](#table-4)
determines the additional provisions. Rows are cumulative. Each subclause applies when
the behaviour described in it is present or is required for the declared task.

<a name="table-4"></a>

*Table 4 — Applicability of clauses and verification procedures*

| Condition within the declared task | Clauses | Procedures in [Annex A](#annex-a) |
| --- | --- | --- |
| A user can perceive or operate a control | [5](#5-semantics-and-input), [7.1](#71-entry-traversal-and-exit), [10](#10-presentation-and-geometry) | [A.1](#a1-names-state-and-actions), [A.3](#a3-traversal-and-composite-operation), [A.7](#a7-presentation-scrolling-and-hit-testing) |
| An item, value, selection or open state can change | [6](#6-state-and-identity) | [A.2](#a2-state-transitions-and-identity) |
| A control combines several interactive parts | [7](#7-keyboard-interaction) | [A.3](#a3-traversal-and-composite-operation) |
| Content is revealed, concealed or presented over another surface | [7.2](#72-concealment-and-removal), [8](#8-popups-and-modal-surfaces) | [A.3](#a3-traversal-and-composite-operation), [A.4](#a4-surfaces-and-dismissal) |
| Text, a structured value or a range can be edited or validated | [9](#9-editing-and-validation) | [A.5](#a5-editing-and-validation), [A.6](#a6-temporal-and-numeric-boundaries) |
| The control starts work that may complete asynchronously or allow disposal during initiation | [11](#11-asynchronous-operations) | [A.8](#a8-completion-order-and-disposal) |
| The host renders, configures, translates or processes a collection for a control | [12](#12-rendering-and-configuration) | [A.9](#a9-delivery-context-and-localisation), [A.10](#a10-collection-processing) |

<a name="clause-4-2-2"></a>

**4.2.2** Absence of a required facility shall be assessed as a failure of the relevant
obligation. For example, absence of keyboard support for a pointer-operated
action does not make a keyboard test inapplicable. A feature genuinely outside
the declared task may be excluded with a reason.

### 4.3 Determinations

<a name="clause-4-3-1"></a>

**4.3.1** The report shall assign one of the determinations in [Table 5](#table-5) to
each obligation in each material configuration.

<a name="table-5"></a>

*Table 5 — Determinations and required evidence*

| Determination | Evidence required |
| --- | --- |
| Pass | The recorded observation satisfies the applicable obligation, including any conditions attached to a permitted alternative. |
| Fail | A reproducible observation contradicts the obligation. |
| Not applicable | The condition for application is absent, or a documented exclusion in the governing text applies. |
| Unresolved | A relevant observation is missing, inconclusive, disputed or dependent on an unsettled interpretation. |

<a name="clause-4-3-2"></a>

**4.3.2** A test which was not executed shall be recorded as unresolved with the reason.
An automated result requiring manual inspection shall remain unresolved until adequate
evidence is supplied.

<a name="clause-4-3-3"></a>

**4.3.3** Where an exception is used, the exact criterion, exception and supporting
facts shall be recorded. An exception to one criterion shall have no effect on the
determination of another.

### 4.4 Aggregation

<a name="clause-4-4-1"></a>

**4.4.1** An identified unit fails if any applicable requirement fails. In the absence
of a failure, it remains unresolved if any applicable requirement is unresolved. It
passes only when all applicable requirements pass and every exclusion is substantiated.
An empty set of applicable requirements affords no basis for a positive determination.

<a name="clause-4-4-2"></a>

**4.4.2** The report shall preserve the individual results, including unresolved matters
in a failed unit. No numerical average or percentage shall override a failed
requirement.

<a name="figure-2"></a>

<details open>
<summary>Figure 2 — Determination for an assessed unit</summary>

```text
  Individual determinations
            |
            v
  Any applicable requirement failed? -------- Yes --> Fail
            |
            No
            v
  Any applicable requirement unresolved
  or any exclusion unsubstantiated? --------- Yes --> Unresolved
            |
            No
            v
  At least one applicable requirement? ------ No ---> No basis for a pass
            |
            Yes
            v
           Pass
```

</details>

A failure takes precedence over an unresolved finding. Otherwise, a missing
determination or an unsupported exclusion prevents a pass. A pass requires
at least one applicable requirement, all applicable requirements satisfied
and all exclusions substantiated. Individual findings remain on record.
See [4.4.1](#clause-4-4-1) and [4.4.2](#clause-4-4-2).

## 5 Semantics and input

Applicable references include HTML, HTML-ARIA, ARIA, ACCNAME and WCAG
1.1.1, 1.3.1, 1.3.2, 2.1.1, 2.5.2, 2.5.3, 2.5.7, 3.3.2, 4.1.2 and 4.1.3.
Verification is specified in [A.1](#a1-names-state-and-actions) and
[A.3](#a3-traversal-and-composite-operation).

### 5.1 Native operation

<a name="clause-5-1-1"></a>

**5.1.1** The author should select a native control where it provides the required
operation. An alternative implementation shall supply the applicable name, role, state,
keyboard behaviour, pointer behaviour and form participation.

<a name="clause-5-1-2"></a>

**5.1.2** An added role shall be permitted on its host. An attribute declaring an action
or state shall correspond to behaviour that the implementation provides.

<a name="clause-5-1-3"></a>

**5.1.3** An independent action shall have an independently operable target. An
auxiliary action within a composite shall not cause unintended activation of its parent.

<a name="clause-5-1-4"></a>

**5.1.4** The same user action shall not dispatch a second logical action through both a
native activation path and an author-supplied keyboard handler.

### 5.2 Names and descriptions

<a name="clause-5-2-1"></a>

**5.2.1** A control requiring a name shall have a non-empty computed name in every
applicable state.

<a name="clause-5-2-2"></a>

**5.2.2** Where the visible label comprises text or an image of text, the name shall
include the label text as required by WCAG 2.5.3. The visible wording should precede
added context.

<a name="clause-5-2-3"></a>

**5.2.3** A description or tooltip shall not be the sole source of information required
before an action can be undertaken.

<a name="clause-5-2-4"></a>

**5.2.4** Repeated controls shall be distinguishable in context. The context may be
provided by a labelled group, a table header, a position in a set or the name of the
control itself. A date button may add its month and year to the displayed day. A time
button displaying `05` should retain the displayed digits when adding its unit.

<a name="clause-5-2-5"></a>

**5.2.5** A decorative icon shall not create a duplicate spoken label.

### 5.3 Relationships and changing state

<a name="clause-5-3-1"></a>

**5.3.1** An author-supplied identifier reference shall resolve to the intended element
within the scope in which the platform resolves that relationship. An identifier shall
not be reassigned to an unrelated item while a live reference still designates it.

<a name="clause-5-3-2"></a>

**5.3.2** Required references shall remain valid through expansion, collapse, filtering,
virtualisation, reordering and replacement.

<a name="clause-5-3-3"></a>

**5.3.3** A hidden element may supply information where the governing computation
permits that use. This permission does not authorise focus on an unavailable item. A
relationship to an existing hidden target and a relationship to an absent target shall
be distinguished. [Clause 8.2](#82-explicit-comboboxes) governs explicit comboboxes.

### 5.4 Status and feedback

<a name="clause-5-4-1"></a>

**5.4.1** Information about selection, error, progress or completion shall be available
independently of colour.

<a name="clause-5-4-2"></a>

**5.4.2** A status message within WCAG 4.1.3 shall be programmatically determinable
without requiring focus to move to the message.

<a name="clause-5-4-3"></a>

**5.4.3** Routine progress should be consolidated where successive announcements would
interfere with the user's task. Consolidation shall preserve the terminal outcome.

<a name="clause-5-4-4"></a>

**5.4.4** An implementation shall not issue a success message for a rejected proposal or
for a superseded operation.

### 5.5 Concurrent input methods

<a name="clause-5-5-1"></a>

**5.5.1** Keyboard and pointer input shall operate on the same accepted data. A
pointer-only preview may be omitted from the keyboard path where it conveys no
additional information or function.

<a name="clause-5-5-2"></a>

**5.5.2** Author-defined pointer actions shall permit cancellation under WCAG 2.5.2.

<a name="clause-5-5-3"></a>

**5.5.3** A separate pointer alternative shall be provided for dragging where required
by WCAG 2.5.7. Keyboard access alone does not establish that the pointer alternative
exists.

<a name="clause-5-5-4"></a>

**5.5.4** An editable control shall preserve native text editing and input method
composition. A key used to select or confirm a composition candidate shall not
simultaneously submit a form, commit a tag or dismiss an enclosing surface.

<a name="clause-5-5-5"></a>

**5.5.5** The actual composition events and the committed text shall be examined in an
environment supporting the input method.

## 6 State and identity

The provisions of this clause supplement the requirements for predictable
interaction and exposure of state in WCAG 3.2.1, 3.2.2 and 4.1.2. The model
for ownership and the number of notifications are provisions of this draft.
Verification is specified in [A.2](#a2-state-transitions-and-identity).

### 6.1 Ownership of a property

<a name="clause-6-1-1"></a>

**6.1.1** Each mutable property shall have one identifiable owner at a given observation
boundary. A component may own the search query while its host owns the selected value.

<a name="clause-6-1-2"></a>

**6.1.2** Initial values, subsequent owner assignments and user proposals shall be
distinguished in the public description.

<a name="table-6"></a>

*Table 6 — Property ownership, transfer and reset*

| Clause | Circumstance | Required result |
| --- | --- | --- |
| <a name="clause-6-1-3"></a>**6.1.3** | The host supplies an authoritative value | The control presents the accepted value. An unaccepted proposal does not replace it. |
| <a name="clause-6-1-4"></a>**6.1.4** | The control owns the property | The initial default is applied once for the declared lifetime. A later render alone does not reapply it. |
| <a name="clause-6-1-5"></a>**6.1.5** | The host rejects a proposal or retains a previous value | The accepted value remains authoritative. The declared policy determines whether the draft remains editable. |
| <a name="clause-6-1-6"></a>**6.1.6** | Ownership changes during use | The documented transfer rule determines the first accepted value under the new owner. The transfer alone does not constitute a user action. |
| <a name="clause-6-1-7"></a>**6.1.7** | The host explicitly requests a reset | The documented reset values and validation state take effect. Pending work for the displaced draft loses authority. |

<a name="clause-6-1-8"></a>

**6.1.8** The representation of absence shall be defined for each property. A zero,
an empty string, a false Boolean value and an empty collection shall remain
distinguishable from absence wherever the data model permits those values.

### 6.2 Draft, preview and commitment

<a name="clause-6-2-1"></a>

**6.2.1** A preview shall be reversible without publication of a commitment.

<a name="clause-6-2-2"></a>

**6.2.2** The implementation shall specify the operation that converts a draft to a
proposal, including any effect of blur, outside activation, confirmation and
cancellation.

<a name="clause-6-2-3"></a>

**6.2.3** While a decision is pending the distinction between an unconfirmed choice and
an accepted choice shall remain available to the user.

<a name="figure-3"></a>

<details open>
<summary>Figure 3 — Draft, preview and commitment</summary>

```text
  Accepted value A --------------------------+-------------------+
         |                                   |                   |
         | edit                              | preview B         |
         v                                   v                   |
     Draft D                            Indication of B          |
         |                                   | leave             |
         | submit                            +------------------>|
         v                                                       |
   Validate revision r ---- invalid ----> Error on D             |
         |                                    |                  |
         | valid                              +-- edit --> D'    |
         v                                                       |
   Proposal P(r) --------- reject or cancel -------------------->|
         |                                                       |
         | accept current revision                               v
         v                                                 A retained
   Accepted value A'
```

</details>

The accepted value A survives a cancelled preview, an invalid draft and
a rejected proposal. Editing an invalid draft initiates a new validation
decision. Only acceptance of a current proposal replaces A. A preview
can coexist with a draft. See [6.2.1](#clause-6-2-1), [6.2.2](#clause-6-2-2) and
[6.2.3](#clause-6-2-3).

### 6.3 Event delivery and re-entry

<a name="clause-6-3-1"></a>

**6.3.1** The author shall distinguish proposal events from notifications of an accepted
change. The event description shall state the value represented, the phase of delivery,
the effect of refusal and the order of dependent events.

<a name="clause-6-3-2"></a>

**6.3.2** Distinct events may describe one action. A single transition shall produce at
most one delivery of each promised logical notification to each registered recipient.

<a name="clause-6-3-3"></a>

**6.3.3** A callback may synchronously close a surface, replace a value or dispose of
the control. On return from a callback, remaining operations shall be applied only to an
instance and revision still authorised to receive them. A new authoritative value shall
not be overwritten by the resumption of an earlier handler.

<a name="clause-6-3-4"></a>

**6.3.4** A commitment already delivered shall not be repeated by a subsequent blur or
exit handler for the same transition.

<a name="figure-4"></a>

<details open>
<summary>Figure 4 — Re-entry during notification of an accepted change</summary>

```text
  Control                                      Host
     |                                            |
     |---- notify acceptance of B --------------->|
     |                                            |
     |<--- close editor within callback ----------|
     |     blur for the same edit                 |
     |     no second notification                 |
     |                                            |
     |<--- supply new value C --------------------|
     |<--- return from callback ------------------|
     |                                            |
     |     recheck authority of original handler  |
     |     retain C                               |
```

</details>

The host receives one notification for B. Before returning, it closes
the editor and supplies C. The resulting blur does not commit B a second
time. On resumption, the original handler finds that C has displaced B
and leaves C in effect. See [6.3.3](#clause-6-3-3) and [6.3.4](#clause-6-3-4).

### 6.4 Identity of items and representations

<a name="clause-6-4-1"></a>

**6.4.1** Item identity shall be determined by the documented key or comparison
operation. Identity shall be independent of translated labels and display order unless
the declared model expressly identifies an item by one of those properties.

<a name="clause-6-4-2"></a>

**6.4.2** Where typed keys or path segments are admitted, a conversion shall not merge
distinct valid identities.

For example, where the model distinguishes the number `0` and the string `"0"`, the
paths `[0]` and `["0"]` designate different items.

<a name="clause-6-4-3"></a>

**6.4.3** A separator in a label shall not introduce an additional level in a path.

<a name="clause-6-4-4"></a>

**6.4.4** A retained selection shall continue to identify the same item when its option
is temporarily absent, filtered out or unmounted. The documented fallback
for a missing label shall be used. Substitution of a label or action belonging
to a different item is prohibited.

### 6.5 Replacement during interaction

<a name="clause-6-5-1"></a>

**6.5.1** A presentation-only change, including a change of theme, prefix, direction or
equivalent editor, shall preserve the logical value, outstanding draft, applicable
selection and focus destination. Where the replacement editor admits the same text
selection, the selection shall be restored.

<a name="clause-6-5-2"></a>

**6.5.2** A change that invalidates the draft shall follow the declared validation or
reset policy. Removal of an editing node for replacement shall not be interpreted as an
independent decision to submit.

<a name="clause-6-5-3"></a>

**6.5.3** The public focus operation shall address the replacement editor upon
completion.

<a name="clause-6-5-4"></a>

**6.5.4** Where composition is active, replacement should be deferred until composition
completes or the platform permits preservation of the active composition.

<a name="clause-6-5-5"></a>

**6.5.5** A real departure from the control shall remain distinguishable from an
internal transfer of focus.

<a name="figure-5"></a>

<details open>
<summary>Figure 5 — Continuity of an edit across equivalent editors</summary>

```text
  One logical field, committed value "York"

  +-----------------------+             +-----------------------+
  | Input A               |             | Text area B           |
  | Draft      "New York" |-- replace ->| Draft      "New York" |
  | Selection  "New"      |             | Selection  "New"      |
  | Focus      A          |             | Focus      B          |
  +-----------------------+             +-----------------------+
              ^                                     ^
              |                                     |
  Public focus operation before         Public focus operation after
```

</details>

The focused input contains the draft “New York” with “New” selected.
The replacement text area receives the same draft, selection and focus.
The public focus operation now addresses B. The accepted value remains
“York” until the user commits an edit. See [6.5.1](#clause-6-5-1) and [6.5.3](#clause-6-5-3).

## 7 Keyboard interaction

This clause applies WCAG 2.1.1, 2.1.2, 2.4.3, 2.4.7 and 2.4.11 to the
declared task. The specific keyboard conventions in this clause are proposed
interaction requirements. Selected conventions are drawn from the
[APG patterns][apg]. Verification is specified in [A.3](#a3-traversal-and-composite-operation).

### 7.1 Entry, traversal and exit

<a name="clause-7-1-1"></a>

**7.1.1** Operable functions shall be available through a keyboard interface subject to
the exceptions in WCAG 2.1.1. A user shall be able to enter, operate and leave a
control. Where departure requires a non-standard command, its use shall be explained as
required by WCAG 2.1.2.

<a name="clause-7-1-2"></a>

**7.1.2** Tab and Shift+Tab shall follow the meaningful order of the task. Modal
containment is governed by [8.4](#84-modality-and-focus-restoration).

<a name="clause-7-1-3"></a>

**7.1.3** A composite with internal directional navigation should present a single
sequential entry point for that navigation group. Independently operable auxiliary
actions may require additional stops.

<a name="clause-7-1-4"></a>

**7.1.4** A composite shall distinguish the current keyboard destination, the accepted
selection and the pointer preview.

<a name="clause-7-1-5"></a>

**7.1.5** Disabled items may remain discoverable where the pattern permits it. They
shall not execute an action represented as unavailable.

### 7.2 Concealment and removal

<a name="clause-7-2-1"></a>

**7.2.1** When a region becomes unavailable, its descendants shall cease to participate
in keyboard traversal, pointer activation and interaction through assistive
technology. An element that remains visible and operable outside that region,
such as a disclosure button, shall retain its own semantics. Clipping to zero
width or setting opacity to zero alone is insufficient.

<a name="clause-7-2-2"></a>

**7.2.2** If the region contains focus, the implementation shall provide an appropriate
destination upon concealment. It shall prefer the controlling element where that element
remains available and meaningful.

<a name="clause-7-2-3"></a>

**7.2.3** A change affecting an unrelated region shall not take focus from the user's
current task.

<a name="clause-7-2-4"></a>

**7.2.4** On re-expansion, a region configured to retain its contents shall retain the
corresponding draft.

<a name="figure-6"></a>

<details open>
<summary>Figure 6 — Focus when a retained panel collapses</summary>

```text
  Expanded region                         Collapsed region
  +----------+---------+---------+        +----------+---------+
  | Editor A | Divider | Field B |        | Divider  | Field B |
  +----------+---------+---------+        +----------+---------+
       ^                                      ^
       |                                      |
   focus in A ---- collapse accepted ----> focus transferred

   A retained in memory or DOM ----> excluded from interaction
   focus outside A ----------------> existing focus preserved
```

</details>

When panel A collapses with focus inside, focus moves to an available
control. The divider is a suitable destination only if it is operable.
The retained editor leaves the interaction order. Focus outside A remains
undisturbed. See [7.2.1](#clause-7-2-1), [7.2.2](#clause-7-2-2) and [7.2.3](#clause-7-2-3).

### 7.3 Disclosure, tabs and trees

<a name="table-7"></a>

*Table 7 — Keyboard interaction and selection by control pattern*

| Clause | Pattern | Required behaviour under this profile |
| --- | --- | --- |
| <a name="clause-7-3-1"></a>**7.3.1** | Disclosure or accordion | The header action reports expansion. Activation by Enter or Space changes the associated region when permitted. Independent header actions shall not also toggle the region. |
| <a name="clause-7-3-2"></a>**7.3.2** | Tab set | Each tab identifies its panel through the applicable relationship. Directional movement follows the orientation. In manual activation mode, moving focus does not select another panel. Enter or Space requests activation. |
| <a name="clause-7-3-3"></a>**7.3.3** | Tree | Movement follows the visible hierarchy. The applicable expansion command opens a closed branch. The corresponding collapse command closes an open branch. A removed active descendant shall cease to be referenced. |
| <a name="clause-7-3-4"></a>**7.3.4** | List of choices | Navigation identifies an available destination. Where selection requires confirmation, navigation alone does not commit it. The distinction between focus and selection shall be exposed. |

<a name="clause-7-3-5"></a>

**7.3.5** For automatic tab activation, changing focus may select a tab. The author
should use this mode only where presenting its panel does not introduce a noticeable
delay. A control shall disclose its activation mode.

<a name="clause-7-3-6"></a>

**7.3.6** Within a right-to-left presentation the relationship between physical keys and
the displayed order shall be specified and verified.

<a name="figure-7"></a>

<details open>
<summary>Figure 7 — Focus and selection in a tab set with manual activation</summary>

```text
  Horizontal order, left to right

  Initial state           After ArrowRight        After Enter
  +-----+-----+-----+     +-----+-----+-----+     +-----+-----+-----+
  |  A  |  B  |  C  |     |  A  |  B  |  C  |     |  A  |  B  |  C  |
  +-----+-----+-----+     +-----+-----+-----+     +-----+-----+-----+
     ^                             ^                       ^
   Focus                         Focus                   Focus

  Selected tab A          Selected tab A          Selected tab B
  Visible panel A         Visible panel A         Visible panel B
```

</details>

Initially, tab A has focus and its panel is visible. ArrowRight moves
focus to B while A remains selected. When the owner accepts activation
by Enter, B becomes selected and panel B replaces panel A.
See [7.3.2](#clause-7-3-2).

### 7.4 Ratings and bounded values

<a name="clause-7-4-1"></a>

**7.4.1** A single rating exposed as a radio group shall identify at most one checked
option. A non-empty accepted rating shall identify exactly one such option. If one
option represents a fractional rating, the fraction shall be available programmatically.

<a name="clause-7-4-2"></a>

**7.4.2** A pointer preview shall leave the accepted value and checked option unchanged.

<a name="clause-7-4-3"></a>

**7.4.3** A different rating model shall expose its own applicable role and value
semantics.

<a name="clause-7-4-4"></a>

**7.4.4** A keyboard-adjustable range shall disclose its bounds and current value.
Forward and reverse adjustment shall respect the configured steps, direction, disabled
values and constraints on adjacent handles. Home and End, when provided, shall reach the
respective permissible extremes.

<a name="clause-7-4-5"></a>

**7.4.5** For a multi-handle range, a handle shall keep its logical identity when the
displayed values coincide.

### 7.5 Segmented text entry

<a name="clause-7-5-1"></a>

**7.5.1** A segmented editor for a single code shall identify the group and the position
of each separately exposed cell. See [10.7](#107-geometry-of-code-cells)
for the geometry of single-character cells.

<a name="clause-7-5-2"></a>

**7.5.2** Where entry must proceed in sequence, navigating to the first empty cell shall
not prevent the next forward traversal from leaving the editor. A later unavailable cell
shall not redirect the same traversal back to the first gap.

<a name="figure-8"></a>

<details open>
<summary>Figure 8 — Traversal of a partially completed code</summary>

```text
  Code length 4, sequential entry

  Previous      1       2       3       4          Next
     |          |       |       |       |            |
     +-------> [1] --> [2] --> [ ] ----------------->|
                                ^                    |
                                +----- Shift+Tab ----+
                                     [ ] at 4 skipped
```

</details>

After two digits, cell 3 is the first empty cell. Tab from cell 3 skips
cell 4 and reaches the next control. Shift+Tab returns to cell 3. Previously
filled cells remain reachable. A single native input with visual segmentation
may provide equivalent operation without separate stops. See [7.5.2](#clause-7-5-2).

<a name="clause-7-5-3"></a>

**7.5.3** The editor shall preserve permitted paste and autofill operations.

<a name="clause-7-5-4"></a>

**7.5.4** Where authentication is involved, the integrating party shall assess the
complete authentication procedure against WCAG 3.3.8. A successful traversal test alone
gives no result for that criterion.

### 7.6 Resizing and movement

<a name="clause-7-6-1"></a>

**7.6.1** A control offering adjustment of a panel boundary shall provide a keyboard
means of reaching the permitted sizes and, where required, a single-pointer alternative
to dragging. A collapse command alone is insufficient when intermediate sizes are
material to the task.

<a name="clause-7-6-2"></a>

**7.6.2** The documented minimum, maximum and current position shall agree with the
operative limits.

<a name="clause-7-6-3"></a>

**7.6.3** Cancellation of a gesture shall release the input capture and follow the
stated policy for previewed changes.

## 8 Popups and modal surfaces

This clause concerns HTML focus and inertness, the ARIA
[combobox][aria-combo], [dialog][aria-dialog] and
[active descendant][aria-active] provisions and WCAG 1.3.1, 1.4.13, 2.1.2,
2.4.3, 2.4.7, 2.4.11 and 4.1.2. Verification is specified in
[A.4](#a4-surfaces-and-dismissal) and [A.7](#a7-presentation-scrolling-and-hit-testing).

### 8.1 Lifecycle

<a name="clause-8-1-1"></a>

**8.1.1** A surface shall have an identifiable owner and an unambiguous open state. An
implementation may mount content on demand or retain content between interactions.
Physical presence in the document shall not, by itself, determine availability for
interaction.

<a name="clause-8-1-2"></a>

**8.1.2** Opening and closing shall update the state exposed by the invoking control
where that state is applicable.

<a name="table-8"></a>

*Table 8 — Interaction and observations during the lifecycle of a surface*

| Clause | State | Permitted interaction | Required observation |
| --- | --- | --- | --- |
| <a name="clause-8-1-3"></a>**8.1.3** | Closed | Invoker and surrounding task remain available. | No unavailable content receives input. Required references resolve. |
| <a name="clause-8-1-4"></a>**8.1.4** | Opening | Input is directed according to the current operative state. | A focus destination exists before focus is assigned to it. |
| <a name="clause-8-1-5"></a>**8.1.5** | Open | The user operates the surface and any permitted surrounding controls. | The reported role, expansion, modality and active item correspond to the interaction. |
| <a name="clause-8-1-6"></a>**8.1.6** | Closing | Input follows the effective dismissal decision. | An exiting surface cannot intercept an action intended for a successor. |
| <a name="clause-8-1-7"></a>**8.1.7** | Closed after use | The user resumes the intended task. | Focus, scrolling, references and background availability are consistent with the remaining surfaces. |

<a name="clause-8-1-8"></a>

**8.1.8** An implementation which supports reopening during exit shall ensure that
completion of the previous exit cannot remove the reopened surface, revoke
its focus or restore a background state belonging to the previous opening.

### 8.2 Explicit comboboxes

<a name="clause-8-2-1"></a>

**8.2.1** For an author-assigned `combobox` role, where the relationship is not supplied
by equivalent host semantics, this profile requires a valid `aria-controls`
relationship to the associated popup throughout the lifetime of the exposed
combobox, including the initial collapsed state. The referenced element shall
belong to that combobox or to the explicitly shared interaction. A reference
to a placeholder unrelated to the actual popup is insufficient.

<a name="clause-8-2-2"></a>

**8.2.2** The operative value of `aria-expanded` shall agree with expansion. An explicit
popup role other than the implicit listbox shall be communicated through the appropriate
`aria-haspopup` value. The popup role shall be valid for the combobox.

<a name="clause-8-2-3"></a>

**8.2.3** The author shall also provide `aria-autocomplete` when required by the chosen
completion behaviour.

A conforming construction may retain a hidden, identified popup container and create its
contents upon opening. The cost of retaining a complete option list is therefore
avoidable.

<a name="clause-8-2-4"></a>

**8.2.4** Native controls with implicit semantics shall be assessed under HTML and
HTML-ARIA before adding any attribute.

<a name="figure-9"></a>

<details open>
<summary>Figure 9 — Lifetime of popup and active item references</summary>

```text
  Explicit combobox C               Popup container P
  +--------------------+           +--------------------------+
  | collapsed          |-- ID p -->| id p, hidden, no actions |
  +--------------------+           +--------------------------+
            | open                              | populate
            v                                   v
  +--------------------+           +--------------------------+
  | expanded           |-- ID p -->| id p, available          |
  | active item i      |---------->| item i, present          |
  +--------------------+           +--------------------------+
            | close                             | conceal
            v                                   v
  +--------------------+           +--------------------------+
  | collapsed          |-- ID p -->| id p, hidden             |
  | no active item     |           | contents may be released |
  +--------------------+           +--------------------------+
```

</details>

In this listbox example, the combobox refers to the same popup before,
during and after expansion. While the list is open, the editor also refers
to the active item. On closure the item reference is removed and the hidden
popup container remains available as the target of the controls relationship.
See [8.2.1](#clause-8-2-1) and [8.3.1](#clause-8-3-1).

### 8.3 Active item and focus

<a name="clause-8-3-1"></a>

**8.3.1** Where focus remains on the editor, an `aria-activedescendant` reference shall
identify a present item in an allowed relationship to the focused element.

<a name="clause-8-3-2"></a>

**8.3.2** The implementation shall expose the active item and bring its indication into
view.

<a name="clause-8-3-3"></a>

**8.3.3** A virtualised list shall provide the destination before referencing it.
Recycling a row for another record shall not silently transfer the reference.

<a name="clause-8-3-4"></a>

**8.3.4** Where operation moves DOM focus into a dialog, the implementation shall use
the dialog's focus model. An active descendant on an editor shall not be used as a
substitute for focus inside a modal dialog.

<a name="clause-8-3-5"></a>

**8.3.5** On return to the editor, an obsolete item reference shall be removed or
replaced with a valid one.

<a name="figure-10"></a>

<details open>
<summary>Figure 10 — Active descendant during virtualised list navigation</summary>

```text
  DOM focus remains on the editor throughout.

  Operation                 aria-activedescendant    Row A      Row B
  ------------------------  ---------------------    -------    -------
  Initial window            item-41                  item-41    absent
            |
            v
  Mount destination in B    item-41                  item-41    item-42
            |
            v
  Activate and reveal B     item-42                  item-41    item-42
            |
            v
  Reuse A for item 43       item-42                  item-43    item-42
```

</details>

The editor initially refers to item 41 in row A. The list mounts item 42
in row B before the editor refers to it. Once item 42 is active and visible,
row A can represent item 43 without changing the active reference. DOM
focus stays on the editor. See [8.3.1](#clause-8-3-1), [8.3.2](#clause-8-3-2) and
[8.3.3](#clause-8-3-3).

### 8.4 Modality and focus restoration

<a name="clause-8-4-1"></a>

**8.4.1** A surface presented as modal shall have an accessible name.

<a name="clause-8-4-2"></a>

**8.4.2** Upon opening, focus shall move to an appropriate destination within the modal
task. The destination shall permit the user to perceive the purpose and consequences of
the task. For an irreversible choice, initial focus should favour a non-destructive
action when appropriate.

<a name="clause-8-4-3"></a>

**8.4.3** While modality is effective, background content shall be unavailable for
interaction. Sequential focus shall remain within the active modal task.

<a name="clause-8-4-4"></a>

**8.4.4** A means of completing or dismissing the task shall be keyboard accessible. A
modal declaration alone is insufficient to establish containment.

<a name="clause-8-4-5"></a>

**8.4.5** A non-modal coach mark permitting interaction with a highlighted target shall
preserve access to that target and shall not claim exclusive modality.

<a name="clause-8-4-6"></a>

**8.4.6** On closure, the implementation shall return focus to the invoker when it
remains available and the task continues there. Where the invoker has been removed, a
new task has begun or the action creates a more appropriate destination, focus shall
move to a documented logical successor.

<a name="clause-8-4-7"></a>

**8.4.7** An explicit focus assignment by the continuing task shall take precedence over
a delayed restoration belonging to the previous task.

### 8.5 Nested dismissal

<a name="clause-8-5-1"></a>

**8.5.1** A dismissal request shall be directed to the innermost active surface that
owns the request. A handled Escape command shall not also dismiss its parent.

<a name="clause-8-5-2"></a>

**8.5.2** The owner may reject dismissal where the contract permits refusal. Refusal
shall preserve the operative surface and an accessible means of proceeding.

<a name="figure-11"></a>

<details open>
<summary>Figure 11 — Dismissal of a list within a modal dialog</summary>

```text
  Page control P
        |
        +-- opens --> Modal M
                        |
                        +-- opens --> Choice list L
                                         |
                          Escape handled by L
                                         |
                        <----------------+
                        M remains active
                        |
          Escape handled by M
                        |
        <---------------+
  P or documented successor
```

</details>

The first Escape closes the choice list and leaves the modal dialog active.
The second closes the dialog and returns focus to the invoker or its
documented successor. Both owners accept dismissal in this example and
no composition operation consumes either command. See [8.5.1](#clause-8-5-1).

### 8.6 Placement and reachability

<a name="clause-8-6-1"></a>

**8.6.1** The implementation shall permit operation of each available action even
where the surface exceeds the initial viewport. Placement above or below the
invoker, taken alone, is insufficient evidence. The user shall be able to
reach the last enabled item by the supported input methods. An overflow
mechanism shall make the item available without requiring an unrelated
change of viewport size.

<a name="clause-8-6-2"></a>

**8.6.2** A portalled surface shall preserve its task's language, direction, operative
theme, relationships and dismissal ownership.

<a name="clause-8-6-3"></a>

**8.6.3** Pointer hit testing shall respect the actual interactive area, including
clipping applied by the host.

<a name="clause-8-6-4"></a>

**8.6.4** A press inside a nested surface shall not be classified as an outside press
solely because the surface is attached to a different DOM parent.

### 8.7 Content revealed by hover or focus

<a name="clause-8-7-1"></a>

**8.7.1** For content within WCAG 1.4.13 the evaluator shall examine dismissal, pointer
movement to the revealed content and persistence under the conditions of that criterion.
Moving between the trigger and an associated surface shall not prematurely terminate a
supported interaction.

<a name="clause-8-7-2"></a>

**8.7.2** A delayed opening shall be cancelled when its originating interaction is no
longer eligible.

<a name="clause-8-7-3"></a>

**8.7.3** An essential instruction shall remain obtainable without a pointing device.

## 9 Editing and validation

Applicable WCAG provisions include 1.3.1, 3.2.2, 3.3.1, 3.3.2, 3.3.3,
3.3.4, 3.3.7 and 4.1.2. The rules for civil time and unit comparison are
additional data integrity provisions. Verification is specified in
[A.5](#a5-editing-and-validation) and [A.6](#a6-temporal-and-numeric-boundaries).

### 9.1 Separation of representations

<a name="clause-9-1-1"></a>

**9.1.1** An editor shall define its display representation, editable representation,
accepted model value and submission representation. These may differ. The
author shall specify the interpretation of empty input, invalid input,
clear, explicit confirmation, cancellation and loss of focus.

<a name="clause-9-1-2"></a>

**9.1.2** Where an invalid draft remains visible after an attempted commitment, the
editor shall retain the applicable invalid state and accessible explanation until the
error has been resolved or the draft has been replaced. Closing a popup shall not by
itself constitute correction.

<a name="clause-9-1-3"></a>

**9.1.3** If the policy restores a valid accepted value, the obsolete error belonging
solely to the discarded draft shall cease to apply.

<a name="clause-9-1-4"></a>

**9.1.4** Independent validation errors shall remain intact.

<a name="figure-12"></a>

<details open>
<summary>Figure 12 — Preservation and reversion of an invalid draft</summary>

```text
  Accepted 15.10.2026                 Accepted 15.10.2026
            |                                   |
        invalid edit                        invalid edit
            |                                   |
     close and preserve                   close and revert
            |                                   |
   invalid draft visible                15.10.2026 visible
   draft error retained                 draft error removed
            |                                   |
   accepted value unchanged             accepted value unchanged
```

</details>

Both policies retain the accepted date of 15 October 2026. Preservation
leaves the invalid draft and its error visible after dismissal. Reversion
restores the accepted text and removes the error specific to the draft.
See [9.1.2](#clause-9-1-2) and [9.1.3](#clause-9-1-3).

### 9.2 Validation and submission

<a name="clause-9-2-1"></a>

**9.2.1** A failed validation attempt shall identify the affected field and the nature
of the error.

<a name="clause-9-2-2"></a>

**9.2.2** Where a correction is known and may be disclosed, the user shall receive a
usable suggestion.

<a name="clause-9-2-3"></a>

**9.2.3** The explanation shall be associated with the affected editor. A colour change
or an invalid state alone is insufficient as the sole textual explanation of an
automatically detected input error.

<a name="clause-9-2-4"></a>

**9.2.4** The form shall apply the declared policy for unconfirmed edits before final
submission. A task shall not report an invalid draft as successfully accepted.

<a name="clause-9-2-5"></a>

**9.2.5** Where the system submits an earlier value while retaining an unsaved edit, the
distinction and the resulting action shall be apparent before submission.

<a name="clause-9-2-6"></a>

**9.2.6** Actions within WCAG 3.3.4 require the safeguards of that criterion.

### 9.3 Clear and auxiliary actions

<a name="clause-9-3-1"></a>

**9.3.1** The clear operation shall apply the documented empty representation, preserve
unrelated fields and publish the events appropriate to the actual transition.

<a name="clause-9-3-2"></a>

**9.3.2** A clear action shall not also open the popup, invoke a step action or submit
the form unless that combined operation is expressly identified to the user.

<a name="clause-9-3-3"></a>

**9.3.3** If activation removes the clear control, the user shall retain a meaningful
focus destination.

<a name="clause-9-3-4"></a>

**9.3.4** Where clearing is unavailable, an invisible target shall not continue to
intercept input.

<a name="clause-9-3-5"></a>

**9.3.5** An alternative means of clearing shall be available to keyboard users where
the pointer action is available.

### 9.4 Partial edits and range endpoints

<a name="clause-9-4-1"></a>

**9.4.1** The identity of a range endpoint shall be established before applying an edit.

<a name="clause-9-4-2"></a>

**9.4.2** A partial edit shall use the accepted context of that endpoint for the fields
omitted by the input grammar, subject to any documented rule for defaulting omitted
units. In particular, editing a time alone on an existing dated endpoint shall preserve
its civil date.

<a name="clause-9-4-3"></a>

**9.4.3** An explicitly entered date shall be interpreted under the applicable format.

<a name="clause-9-4-4"></a>

**9.4.4** Validation shall use the reconstructed candidate. Any permitted reordering
shall occur under the declared range policy after reconstruction.

<a name="clause-9-4-5"></a>

**9.4.5** The policy shall identify how a user can distinguish a rejected reversal, an
accepted reversal and automatic ordering.

<a name="clause-9-4-6"></a>

**9.4.6** The opposite endpoint shall not acquire the edited endpoint's date as an
incidental effect of parsing.

<a name="figure-13"></a>

<details open>
<summary>Figure 13 — Reconstruction of a range endpoint</summary>

```text
  Endpoint key ----> accepted date, time zone, calendar
       |                         |
       |      entered fields     |
       |             |           |
       |             v           v
       +--------> reconstruct candidate
                         |
                  validate in context
                    |            |
                  invalid      valid
                    |            |
              retain or       apply range
              revert draft    ordering policy
                                 |
                           propose to owner
```

</details>

The editor combines the entered fields with the saved date, time zone and
calendar of the identified endpoint before validation. A valid candidate
proceeds to ordering and proposal. An invalid draft is retained or reverted.
Using today's date first may reject a time that exists on the intended date.
See [9.4.1](#clause-9-4-1), [9.4.2](#clause-9-4-2) and [9.4.4](#clause-9-4-4).

### 9.5 Calendar and clock boundaries

<a name="clause-9-5-1"></a>

**9.5.1** The author shall specify the applicable calendar, time zone, week convention,
precision and resolution of missing or repeated local times.

<a name="clause-9-5-2"></a>

**9.5.2** If no endpoint exists, the fallback date shall be specified. A system clock
change shall not silently replace an existing endpoint's date.

<a name="table-9"></a>

*Table 9 — Interpretation of calendar and clock boundaries*

| Clause | Input condition | Required interpretation |
| --- | --- | --- |
| <a name="clause-9-5-3"></a>**9.5.3** | A local time lies in a clock gap | Apply the declared policy for the intended date and zone. Any adjustment of the user's stated time shall be disclosed before commitment. |
| <a name="clause-9-5-4"></a>**9.5.4** | A local time has two possible offsets | Apply the declared disambiguation rule, retain any applicable explicit offset and expose the distinction where it affects the task. |
| <a name="clause-9-5-5"></a>**9.5.5** | A week crosses a calendar year | Determine its week year and number by the declared convention. An equal week number in another week year does not establish equality. |
| <a name="clause-9-5-6"></a>**9.5.6** | Bounds apply to a period | Compare periods at the declared granularity, using the same boundary convention for typing, panel navigation and submission. |
| <a name="clause-9-5-7"></a>**9.5.7** | All values of a time unit are unavailable | Preserve a valid context for dependent constraints or omit the dependent evaluation. Do not supply an absent value to an operation requiring a number. |

<a name="clause-9-5-8"></a>

**9.5.8** A period selection policy permitting a partially bounded week shall be
distinguished from a policy constraining every individual day.

<a name="clause-9-5-9"></a>

**9.5.9** Formatting and parsing shall preserve the declared unit of selection. A round
trip shall not be required to reproduce an undisplayed weekday where the public value is
a week.

### 9.6 Numeric and enumerated constraints

<a name="clause-9-6-1"></a>

**9.6.1** A step, bound or count used to generate choices shall be validated in the
representation used for iteration. An effective zero step, a non-finite
increment or a step with the wrong direction shall not initiate a non-terminating
iteration. The author shall specify the rejection or fallback behaviour.

<a name="clause-9-6-2"></a>

**9.6.2** A field with no permissible choice shall communicate that condition and
provide a means of leaving the field. It shall not silently confirm a
disallowed option merely because that option was previously selected.

## 10 Presentation and geometry

This clause applies WCAG 1.4.1, 1.4.3, 1.4.4, 1.4.10 to 1.4.13,
2.4.7, 2.4.11 and 2.5.8. Verification is specified in
[A.7](#a7-presentation-scrolling-and-hit-testing).
Measurements in this clause are in CSS pixels unless otherwise specified.

### 10.1 Contrast in the rendered context

<a name="clause-10-1-1"></a>

**10.1.1** Contrast shall be evaluated using the foreground and adjacent background
applicable to the rendered state. The evaluator shall account for opacity,
inherited colour, overlays and the underlying surface. A token name, a
nominal palette value or a sample of a different surface shall not be used
as the sole measurement.

<a name="table-10"></a>

*Table 10 — Minimum contrast ratios under the applicable WCAG criteria*

| Clause | Subject within the scope of the cited criterion | Minimum ratio | Reference |
| --- | --- | ---: | --- |
| <a name="clause-10-1-2"></a>**10.1.2** | Ordinary text and images of text | 4.5:1 | WCAG 1.4.3 |
| <a name="clause-10-1-3"></a>**10.1.3** | Large-scale text and images of large-scale text as defined by WCAG | 3:1 | WCAG 1.4.3 |
| <a name="clause-10-1-4"></a>**10.1.4** | Required visual information identifying a component or state, and applicable graphical objects | 3:1 against adjacent colours | WCAG 1.4.11 |

<a name="clause-10-1-5"></a>

**10.1.5** [Table 10](#table-10) is subject to the definitions and exceptions of the cited criteria.
For example, an enabled date belonging to an adjacent month shall not be
classified as inactive solely because its colour is subdued. The evaluator
shall establish whether the date can be selected.

<a name="clause-10-1-6"></a>

**10.1.6** For a determined pair of colours, the ratio shall be calculated using the
relative luminance definition in WCAG. The lighter luminance is L1 and the darker
luminance is L2. The ratio is `(L1 + 0.05) / (L2 + 0.05)`. Comparison with the threshold
shall precede rounding for presentation.

<a name="clause-10-1-7"></a>

**10.1.7** If a background varies, the report shall identify the evaluated extent and
the limiting pair. A background that cannot be determined shall result in further
examination, with an unresolved result pending that examination.

### 10.2 Text adjustment and reflow

<a name="clause-10-2-1"></a>

**10.2.1** The conditions in [Table 11](#table-11) shall be evaluated separately so that a failure
can be attributed to the correct cause.

<a name="table-11"></a>

*Table 11 — Conditions for text resizing, reflow and spacing*

| Clause | Condition | Required observation |
| --- | --- | --- |
| <a name="clause-10-2-2"></a>**10.2.2** | Text resized up to 200% under WCAG 1.4.4 | Required content and functions remain available. |
| <a name="clause-10-2-3"></a>**10.2.3** | Vertically scrolling content at a width equivalent to 320 CSS pixels | The task remains available without scrolling in two dimensions, subject to WCAG 1.4.10. |
| <a name="clause-10-2-4"></a>**10.2.4** | Horizontally scrolling content at a height equivalent to 256 CSS pixels | The corresponding reflow requirement is satisfied in the other direction. |
| <a name="clause-10-2-5"></a>**10.2.5** | User text spacing under WCAG 1.4.12 | Apply the relevant overrides together. Content and functionality remain available. |

<a name="clause-10-2-6"></a>

**10.2.6** For the spacing condition the applicable minimum overrides are line height
1.5 times the font size, spacing after paragraphs 2 times, letter spacing
0.12 times and word spacing 0.16 times. The script and language qualifications
of the criterion apply. These values describe a test condition. They do not
prescribe the default theme.

<a name="clause-10-2-7"></a>

**10.2.7** Where a two-dimensional arrangement is essential, the evaluator shall identify
the specific part requiring that arrangement. An exception applicable to a
data grid shall not automatically be extended to the surrounding filters,
pagination or confirmation controls.

### 10.3 Focus and viewport exposure

<a name="clause-10-3-1"></a>

**10.3.1** Keyboard focus shall be visible. Under WCAG 2.4.11, author-created content
shall not completely obscure the focused component, subject to the conditions of that
criterion.

<a name="clause-10-3-2"></a>

**10.3.2** This profile additionally requires the active target and its identifying
focus indication to be fully exposed after automatic reveal when both can fit within the
available region. Where they cannot fit, the user shall be able to inspect the obscured
portion without losing the task.

<a name="clause-10-3-3"></a>

**10.3.3** An implementation shall consider intervening scroll containers, clipping,
fixed headers, footers, transforms and the actual viewport.

<a name="clause-10-3-4"></a>

**10.3.4** The existence of a scroll range shall not be accepted as evidence that the
last action can be activated. The evaluator shall operate that action.

### 10.4 Authority to scroll

<a name="clause-10-4-1"></a>

**10.4.1** An initial selection, passive observation of a section or layout update
shall not cause an unrelated ancestor or the document to move solely to
expose an indicator. A horizontally scrolling navigation strip may adjust
its own horizontal position to expose its active link. Explicit navigation,
user-initiated focus transfer and the reveal of an item being operated may
justify movement of the affected ancestors.

<a name="figure-14"></a>

<details open>
<summary>Figure 14 — Local scrolling of an off-screen navigation strip</summary>

```text
  Document viewport                         Navigation strip
  +---------------------------+             +------------------------+
  | Current reading position  |             | link 2   link 3   [4]  |
  |                           |             +------------------------+
  +---------------------------+                      <------ local
             ...                                     horizontal scroll
  +---------------------------+
  | Navigation below viewport | -----> maintain the active link
  +---------------------------+
             |
             +-- no implicit document navigation
```

</details>

The strip scrolls horizontally to reveal its active link while the reader's
document position remains unchanged. Activating a link is a separate
navigation request. See [10.4.1](#clause-10-4-1).

### 10.5 Pointer targets and clearance

<a name="clause-10-5-1"></a>

**10.5.1** Targets shall be evaluated under [WCAG 2.5.8][target]. Where the ordinary
size condition applies, the operative target shall be at least 24 by 24 CSS
pixels. For an undersized target the evaluator shall record the basis for
the spacing, equivalent control, inline, user agent or essential exception
where applicable.

<a name="clause-10-5-2"></a>

**10.5.2** For the spacing test, construct a circle of diameter 24 CSS pixels centred
on the bounding box of each undersized target. Examine intersection with
other targets and with the corresponding circles of other undersized targets
under the criterion. The visible dimensions of a glyph alone do not establish
the dimensions of the operative target.

<a name="figure-15"></a>

<details open>
<summary>Figure 15 — Spacing between two undersized pointer targets</summary>

```text
  Two 16 by 16 CSS pixel targets on a common horizontal centre line
  Each interval below is a diameter of a 24 CSS pixel spacing circle.
  The plus sign marks the centre. All coordinates are in CSS pixels.

  Centres 20 apart                         Horizontal extent
  A   |-----+-----|                         -12 to 12
  B             |-----+-----|                 8 to 32
                |-|                        Overlap of 4

  Centres 28 apart
  A   |-----+-----|                         -12 to 12
  B                 |-----+-----|            16 to 40
                  |-|                      Gap of 4
```

</details>

The two targets are separate in both arrangements. At a centre distance
of 20 CSS pixels, the spacing circles overlap by 4 CSS pixels along the
centre line. At 28 CSS pixels there is a gap of 4 CSS pixels. Only the
second pair satisfies the spacing test in isolation. Other targets and
any applicable exceptions require separate examination.
See [10.5.2](#clause-10-5-2).

<a name="clause-10-5-3"></a>

**10.5.3** Padding assigned to an action shall actuate that action. A neighbouring
button, a decorative overlay or an invisible trigger shall not take the action's
intended pointer events.

<a name="clause-10-5-4"></a>

**10.5.4** Where a clear action replaces a suffix in the same space, the replacement
shall occupy the intended visual position, and the displaced icon shall cease to obscure
or intercept it.

<a name="figure-16"></a>

<details open>
<summary>Figure 16 — Replacement of a suffix by a clear action</summary>

```text
  Unoccupied field end           Clear action available
  +--------------------+---+     +--------------------+---+
  | Displayed value    | v |     | Displayed value    | x |
  +--------------------+---+     +--------------------+---+
                         ^                              ^
                         |                              |
                    suffix centre                 action centre
```

</details>

The clear action occupies the former centre of the suffix. Alignment of
the centres, target size, focusability and the action receiving a pointer
event require separate observations. See [10.5.3](#clause-10-5-3) and [10.5.4](#clause-10-5-4).

### 10.6 Changes in geometry

<a name="clause-10-6-1"></a>

**10.6.1** An indicator that depends on a measured element shall reflect changes to
supported size, style, content, direction and layout settings. If the indicator is
positioned relative to a container, the measurement shall be expressed in the coordinate
system used to place it.

<a name="clause-10-6-2"></a>

**10.6.2** Recalculation shall not reset an unrelated selection, focus, history entry or
scroll position.

<a name="clause-10-6-3"></a>

**10.6.3** The implementation shall identify the events that invalidate a cached
measurement.

<a name="clause-10-6-4"></a>

**10.6.4** The report shall distinguish configuration changes, viewport changes and
changes to externally supplied content. A result established for one cause shall not
imply coverage of all causes.

### 10.7 Geometry of code cells

<a name="clause-10-7-1"></a>

**10.7.1** Where a segmented editor under [7.5](#75-segmented-text-entry)
presents a code as individually bounded cells for one character each,
cells with the same function and internal controls shall have equal widths
and equal heights within the row. Differences attributable solely to
rounding an equal allocation of fractional space are permitted.
Measurements shall use the border box of each cell and exclude gaps,
separators and external focus indicators.

<a name="clause-10-7-2"></a>

**10.7.2** Under unchanged layout conditions, entering, replacing, masking
or clearing a character shall preserve the dimensions of each cell.
Changing the typeface within the supported set shall preserve cell width
when text size, horizontal spacing, available space and internal controls
remain unchanged.

<a name="clause-10-7-3"></a>

**10.7.3** Cell dimensions may adapt to available space, control size,
theme, text size or the presence of an internal action. When the original
conditions are restored, the cells shall recover their previous dimensions.
The evaluator shall record the condition varied and assess explicit host
overrides separately from the default presentation.

<a name="clause-10-7-4"></a>

**10.7.4** The character or its mask shall remain visible without clipping.
The requirements for reflow, focus exposure and pointer targets continue to
apply. A finding under [10.5](#105-pointer-targets-and-clearance) shall be
recorded separately.

## 11 Asynchronous operations

This clause establishes additional requirements for the integrity of
interaction over time. WCAG 3.2.2, 3.3.1 and 4.1.3 apply to relevant
user-visible effects. Verification is specified in [A.8](#a8-completion-order-and-disposal).

### 11.1 Authority to publish

<a name="clause-11-1-1"></a>

**11.1.1** An operation capable of completing after the initiating interaction shall
be associated with its owner, logical subject and effective revision. Two
operations for the same subject may have different authority. The author
shall state whether they are sequential, cumulative, independent or mutually
superseding.

<a name="clause-11-1-2"></a>

**11.1.2** For a superseding operation, a completion shall be applied only while its
owner, subject and revision remain eligible.

<a name="clause-11-1-3"></a>

**11.1.3** Eligibility shall be rechecked after any suspension or callback which can
change those facts. The same rule applies to success, failure, progress, suggestions,
validation errors and status announcements.

<a name="figure-17"></a>

<details open>
<summary>Figure 17 — Completion of superseded work</summary>

```text
  Time ------------------------------------------------------------>

  Input A       Input B             Result B           Result A
     |             |                    |                  |
  revision 1    revision 2          current             obsolete
     |             |                    |                  |
  pending ------ superseded         publish B           discard A
                                        |
                                  B remains visible
```

</details>

Input B supersedes input A. B completes first and its result remains
visible when A subsequently completes. A late error for A has the same
lack of authority as a late success. An independent request for another
item is unaffected. See [11.1.2](#clause-11-1-2) and [11.1.3](#clause-11-1-3).

### 11.2 Cancellation and release

<a name="clause-11-2-1"></a>

**11.2.1** The contract shall identify who owns cancellation of each resource and
whether work may continue independently of the initiating control.

<a name="clause-11-2-2"></a>

**11.2.2** On supersession, cancellation or disposal, an obsolete operation shall lose
authority to modify the control before any cancellation callback can re-enter it.

<a name="clause-11-2-3"></a>

**11.2.3** Where the control owns a cancellable resource and the work is no longer
required, the resource shall be cancelled exactly once.

<a name="clause-11-2-4"></a>

**11.2.4** When cancellation is unavailable or ineffective, the authority check under
[11.1](#111-authority-to-publish) shall still apply. The absence of a visible change
alone is insufficient evidence that an owned timer, listener, observer or transport was
released.

### 11.3 Synchronous disposal during initiation

<a name="clause-11-3-1"></a>

**11.3.1** A provider may call the host before returning a cancellation handle.
The implementation shall account for this interval. If disposal occurs
before the handle becomes available, the implementation shall distinguish
an outstanding operation from one which has actually completed.

<a name="figure-18"></a>

<details open>
<summary>Figure 18 — Disposal before a cancellation handle is returned</summary>

```text
  Control                    Provider                 Host
     |---- begin --------------->|                      |
     |                           |---- callback ------->|
     |<------------------------------- dispose ---------|
     |  revoke authority         |                      |
     |<--- return handle --------|                      |
     |                           |                      |
     |---- cancel once --------->|  if still running    |
     |<--- late error -----------|                      |
     |  no publication           |                      |
```

</details>

The host disposes of the control during the provider's callback. The
control revokes publication authority, cancels outstanding work once the
handle arrives and ignores the resulting late error. Completed work needs
no cancellation. A separate imperative status update need not complete
the transport. See [11.2.3](#clause-11-2-3) and [11.3.1](#clause-11-3-1).

### 11.4 Batches, retries and preview generation

<a name="clause-11-4-1"></a>

**11.4.1** The owner shall state how removal, veto, partial failure and retry affect the
remaining items of a batch.

<a name="clause-11-4-2"></a>

**11.4.2** Where a callback disposes of the owner, a loop shall not start work for
subsequent items on its behalf.

<a name="clause-11-4-3"></a>

**11.4.3** A retry shall have a distinct operation identity, even if the item key is
reused.

<a name="clause-11-4-4"></a>

**11.4.4** Preview generation shall be associated with the declared inputs to the
preview. A callback updating an unrelated counter or log shall not, by that
fact alone, request another preview for the same item and revision. A policy
permitting regeneration shall specify its invalidation conditions.

### 11.5 Failure reporting

<a name="clause-11-5-1"></a>

**11.5.1** An operative failure shall remain attributable to the action and subject that
produced it. Cancellation shall be distinguished from failure. An obsolete failure may
be retained in a diagnostic record but shall not invalidate the current input.

<a name="clause-11-5-2"></a>

**11.5.2** A valid recovery action shall operate on the intended current revision.

<a name="clause-11-5-3"></a>

**11.5.3** Cleanup shall not suppress the only observable evidence of a failure that
remains relevant to the user.

## 12 Rendering and configuration

The obligations in this clause concern equivalent behaviour at delivery
boundaries. They apply together with clauses [5](#5-semantics-and-input) to
[11](#11-asynchronous-operations). Verification is
specified in [A.9](#a9-delivery-context-and-localisation) and [A.10](#a10-collection-processing).

### 12.1 Initial rendering and activation

<a name="clause-12-1-1"></a>

**12.1.1** Where server rendering is supported, the author shall identify which
operations are available before activation and which require client code. A control
awaiting activation shall not advertise an operation which cannot be performed in its
current state.

<a name="clause-12-1-2"></a>

**12.1.2** A surface delivered closed shall not take focus or expose active controls
before opening.

<a name="clause-12-1-3"></a>

**12.1.3** Hydration of equivalent server and client states shall preserve associations,
accepted values, user edits made through supported pre-activation controls and the
logical focus destination. It shall not replay an action already accepted by the server
or host.

<a name="clause-12-1-4"></a>

**12.1.4** Reconciliation shall not duplicate public identifiers.

<a name="clause-12-1-5"></a>

**12.1.5** An implementation claiming preservation of node identity shall additionally
demonstrate identity of the relevant nodes.

<a name="figure-19"></a>

<details open>
<summary>Figure 19 — Preservation of a supported edit during hydration</summary>

```text
  Server rendering        Before hydration        After hydration
  +------------------+    +------------------+    +------------------+
  | Label for city   |    | Label for city   |    | Label for city   |
  | Input id city    |--->| Input id city    |--->| Input id city    |
  | Value "York"     |    | Draft "New York" |    | Draft "New York" |
  +------------------+    +------------------+    +------------------+
                                   ^                       ^
                                   |                       |
                            User focuses and        Focus retained
                            edits the input         No action replayed
```

</details>

The server supplies a labelled field containing “York”. The user focuses
the field and enters “New York” before the client takes over. Hydration
preserves the draft, the logical focus destination and the label's unique
target. It causes no second submission. The example makes no assumption
about the identity of the underlying DOM node.
See [12.1.3](#clause-12-1-3) and [12.1.4](#clause-12-1-4).

### 12.2 Configuration and context

<a name="clause-12-2-1"></a>

**12.2.1** The author shall state the order of precedence for explicit values, inherited
settings and defaults.

<a name="clause-12-2-2"></a>

**12.2.2** A nested override shall be limited to its declared scope.

<a name="clause-12-2-3"></a>

**12.2.3** A false or empty setting shall be resolved under the property's documented
contract.

<a name="clause-12-2-4"></a>

**12.2.4** A cached result shall be invalidated or distinguished when an input that
can affect the result changes. In particular, ordered transformation lists
shall distinguish their members, their order and their length when those
properties affect the output. A list and its proper prefix shall not share
a result merely because their common members are equal.

<a name="figure-20"></a>

<details open>
<summary>Figure 20 — Configuration of a detached popup</summary>

```text
  Configuration                Affected output
  +-------------------+        +--------------------------+
  | Parent theme      |------->| Parent control           |
  +---------+---------+        +--------------------------+
            |
       local override
            |
            v
  +-------------------+        +--------------------------+
  | Effective theme   |------->| Child control            |
  +---------+---------+        +--------------------------+
            |
            |                  +--------------------------+
            +----------------->| Popup in another host    |
                               +--------------------------+
```

</details>

The parent control uses the parent theme. A local override supplies the
effective theme to both the child control and its popup. Moving the popup
to another DOM container does not, of itself, change that theme.
See [8.6.2](#clause-8-6-2) and [12.2.2](#clause-12-2-2).

### 12.3 Language, direction and alternate renderers

<a name="clause-12-3-1"></a>

**12.3.1** Generated labels, position announcements, units, validation messages and
auxiliary actions shall follow the effective locale and its declared fallback policy.

<a name="clause-12-3-2"></a>

**12.3.2** Values intended for programmatic exchange shall remain in their specified
representation. A change of language shall not reidentify a record by its translated
name.

<a name="clause-12-3-3"></a>

**12.3.3** The order and direction of displayed strings shall be verified with mixed
text, digits and punctuation.

<a name="clause-12-3-4"></a>

**12.3.4** A custom editor, icon, item renderer or replacement surface shall have a
documented allocation of responsibility for labels, focus, events, semantic
relationships and disposal.

<a name="clause-12-3-5"></a>

**12.3.5** A substitution supported as equivalent shall retain the applicable behaviour
of the original control. An integration which takes over an obligation shall supply
evidence for that obligation.

### 12.4 Collections and repeated evaluation

<a name="clause-12-4-1"></a>

**12.4.1** Filtering, sorting, pagination, virtualisation and expansion shall preserve
the declared identity and parentage of items.

<a name="clause-12-4-2"></a>

**12.4.2** A collapsed branch shall not contribute hidden keyboard stops.

<a name="clause-12-4-3"></a>

**12.4.3** An item retained outside the rendered window shall not donate its state to a
different item entering the window.

<a name="clause-12-4-4"></a>

**12.4.4** Where user code participates in a traversal, the author shall specify the
purpose of the callback, whether repeated evaluation is permitted and which effects, if
any, may occur.

<a name="clause-12-4-5"></a>

**12.4.5** A query evaluation shall not multiply user-visible side effects by
recursively reprocessing a branch.

<a name="clause-12-4-6"></a>

**12.4.6** For pure predicates, the evaluator should compare the number of calls as the
number of records, depth and active filters increase. A numerical limit shall be claimed
only for the data shape and evaluation policy under which it was established.

## 13 Verification and reporting

### 13.1 Test specification

<a name="clause-13-1-1"></a>

**13.1.1** For each applicable provision the evaluator shall identify the initial state,
stimulus, observation boundary, expected outcome, failure condition and retained
evidence.

<a name="clause-13-1-2"></a>

**13.1.2** [Annex A](#annex-a) specifies the minimum procedures for the behaviours it
addresses. Where a procedure does not exercise a particular obligation, the evaluator
shall add an observation specific to that obligation.

<a name="clause-13-1-3"></a>

**13.1.3** An equivalent procedure may be used where its equivalence is demonstrated.
For example, a native accessibility inspection may establish an exposed
role. It cannot, by itself, establish which message was announced by a
particular assistive technology during a transition.

### 13.2 Selection of conditions

<a name="clause-13-2-1"></a>

**13.2.1** The evaluation plan shall identify the supported alternatives that can
materially affect the result. [Table 12](#table-12) shall be considered.
A reduced selection shall record its rationale and residual uncertainty.

<a name="table-12"></a>

*Table 12 — Selection of assessment conditions*

| Dimension | Conditions to distinguish where applicable |
| --- | --- |
| Ownership | Initial default, local change, accepted external proposal, refusal, replacement, reset |
| Input | Keyboard traversal in both directions, pointer, touch, text composition, paste and assistive technology |
| Presentation | Default and alternate themes, compact controls, enlarged text, reflow, clipping, visible focus and motion preferences |
| Language | Default and alternate locale, long labels, right-to-left content, mixed directions, local calendar and time zone |
| Lifecycle | First render, hydration, first opening, retained opening, replacement, removal, interruption and remount |
| Data | Empty, zero, repeated display labels, distinct typed keys, invalid, boundary, large collection and reordered collection |
| Timing | Immediate, delayed, rejected, out-of-order, cancelled and synchronously completed operations |

<a name="clause-13-2-2"></a>

**13.2.2** Combinations known to interact shall be examined together. Testing direction
and compact size separately, for example, will not establish the clearance of a small
trailing action in a right-to-left field.

<a name="clause-13-2-3"></a>

**13.2.3** A supported input method shall not be omitted solely because another method
produced a passing result.

### 13.3 Evidence

<a name="clause-13-3-1"></a>

**13.3.1** The report shall identify the build, source revision, fixture, dependency
versions material to the result, browser and platform, input method, locale, clock, time
zone, viewport, zoom and device scale where relevant. It shall identify the procedure,
investigator or automated run, date and evidence location.

<a name="clause-13-3-2"></a>

**13.3.2** Test data shall be sufficient to reconstruct the observation.

<a name="clause-13-3-3"></a>

**13.3.3** A decision concerning an announcement shall include an observation with the
named assistive technology and configuration. An accessibility tree inspection shall be
described as such.

<a name="clause-13-3-4"></a>

**13.3.4** Visual determinations shall identify the rendered state and measurement
method. A screenshot alone shall not establish keyboard operation, source order, an
event count or the absence of stale callbacks.

<a name="clause-13-3-5"></a>

**13.3.5** In a comparative study the reference build and the candidate shall be
identified separately. The evaluator shall record the common input, controls
for differences in environment, observed result for each build and any
deliberate departure. Expected results derived entirely from the candidate
shall not be reported as independent reference evidence.

### 13.4 Assessment statement

<a name="clause-13-4-1"></a>

**13.4.1** A statement shall name this draft and edition, assessed unit, version, task,
applicable clauses, tested configurations, date, determinations and outstanding
limitations. It shall identify the evidence for each departure from an external
recommendation. Findings against external provisions and additional requirements shall
be distinguishable.

<a name="clause-13-4-2"></a>

**13.4.2** A result concerning one operation shall not be presented as an assessment of
a complete component.

<a name="clause-13-4-3"></a>

**13.4.3** For this working draft the appropriate designation is an evaluation against
the stated clauses of WUIS 001, Working Draft 0.3. No mark of certification
is defined.

### 13.5 Change control

<a name="clause-13-5-1"></a>

**13.5.1** A proposed amendment shall identify its affected clauses, originating
observation, existing and proposed outcomes, supporting references, effects on
previously permitted behaviour and the corresponding verification method.

<a name="clause-13-5-2"></a>

**13.5.2** A change to a requirement, exception, applicability condition or acceptance
threshold shall be identified as a technical change.

<a name="clause-13-5-3"></a>

**13.5.3** The record of a previous assessment shall retain its original edition and
evidence. A later correction in a comparison product shall be recorded against
the later version. It shall not erase an earlier observation or constitute
evidence that a separate implementation has changed.

<a name="annex-a-verification-procedures"></a>
<a name="annex-a"></a>

## Annex A (proposed normative) — Verification procedures

Each procedure applies only to the facilities identified under [4.2](#42-applicability). In
addition to the observations below, the evaluator shall collect adverse
results, including intermediate effects, and determine each result under [4.3](#43-determinations).
The named controls and example data may be replaced by equivalent controls
and data preserving the condition under examination.

### A.1 Names, state and actions

**Applicable provisions** — [5.1](#51-native-operation) to
[5.5](#55-concurrent-input-methods), [9.2](#92-validation-and-submission) and
[12.3](#123-language-direction-and-alternate-renderers).

1. Inventory the interactive elements, their host semantics, visible labels,
   instructions and expected names. Include icon-only actions, repeated
   cells, hidden descriptions and controls supplied by the integrator.
2. Inspect the computed name, description, role, value and relevant states.
   Record the source of each relationship. Check required properties and
   the number of matching elements for each identifier.
3. Change the language, label and state while retaining the logical item.
   Repeat with a supported replacement. Inspect the final computed result
   and any intermediate announcement that affects the task.
4. Operate each action independently by keyboard and pointer. Introduce
   a validation error and a subsequent correction. Record the focus target,
   error association, status output and number of actions.
5. Verify each required announcement with the named assistive technology.
   Where that verification is unavailable, record that determination as
   unresolved, independently of semantic inspection.

**Acceptance criterion** — The intended control is identified, the correct state is
exposed and only the intended action occurs. An accidental duplicate activation fails
the operation even if the final display is unchanged.

### A.2 State transitions and identity

**Applicable provisions** — [6.1](#61-ownership-of-a-property) to
[6.5](#65-replacement-during-interaction) and
[12.4](#124-collections-and-repeated-evaluation).

**Acceptance criteria** — See the required observations in [Table A.1](#table-a-1).

Use an instrumented host with an event log. Record the accepted model,
draft, visible value, active key, selected keys and submitted data separately.

<a name="table-a-1"></a>

*Table A.1 — Verification of state transitions and item identity*

| Stimulus | Observation required for acceptance |
| --- | --- |
| Initialise a supported zero or false value and then change the default | The explicit value survives. A locally owned value does not reset solely because a default changed. |
| Propose B when A is accepted. Refuse B. Repeat and accept B. | The accepted sequence is A, A, B. The refused proposal produces no false commitment. |
| Accept an edit and synchronously close its popup inside the callback | The subsequent blur and teardown deliver no second commitment for that edit. |
| Select two items with identical captions and distinct valid keys in turn | Each action identifies the intended record. Reordering and filtering preserve that identity. |
| Replace an editor during a draft and then invoke its public focus operation | The equivalent editor retains the draft and applicable selection. No transient replacement submits the draft. |
| Remove the control during a callback and create an instance for the same key | The first instance publishes no further effects to its successor. |

For a controlled boundary, an event describing a proposed size is permissible
even when the owner refuses that size. The determination shall compare the
event's declared phase with the accepted geometry.

### A.3 Traversal and composite operation

**Applicable provisions** — [5.5](#55-concurrent-input-methods),
[7.1](#71-entry-traversal-and-exit) to [7.6](#76-resizing-and-movement) and
[10.3](#103-focus-and-viewport-exposure).

**Acceptance criteria** — See the required observations in [Table A.2](#table-a-2).

Place a labelled control before and after the unit. Traverse the unit in both
directions. At each step record the focused element, active descendant,
selection, visible focus indication and reachable exit. Test a disabled,
removed or filtered item while it is active. Repeat with a nested surface.

<a name="table-a-2"></a>

*Table A.2 — Verification of keyboard traversal and composite controls*

| Test case | Required observation |
| --- | --- |
| A panel with a filled editor collapses while focused, and again while focus is outside | Focus leaves the hidden subtree in the first case and remains outside in the second. Retained and destroyed contents follow their declared policies. |
| Tabs with manual activation | Arrow navigation changes focus. The selected panel changes only on activation. |
| A checked rating of 3 is previewed at 5 | The accepted rating remains 3. Pointer departure cancels the preview. Keyboard adjustment changes the accepted rating according to the owner policy. |
| A four-cell editor contains zero, two and four characters in successive runs | A forward path reaches the following control in every run. Reverse traversal reaches an eligible position without a loop. |
| A splitter permits adjustment from 300/300 to 350/250 by dragging | Establish an equivalent keyboard operation and, where required, a single-pointer method without dragging. Verify intermediate positions and both limits. |
| A tree or list loses the active row during filtering | The resulting active item, focus and selection are valid under the declared removal policy. No active reference points to a discarded row. |

The evaluator shall also verify the effects of direction, orientation, the
first and last item, disallowed choices, an empty collection and cancellation
of an active gesture where applicable.

### A.4 Surfaces and dismissal

**Applicable provisions** — [5.3](#53-relationships-and-changing-state),
[7.1](#71-entry-traversal-and-exit), [8.1](#81-lifecycle) to
[8.7](#87-content-revealed-by-hover-or-focus) and
[10.3](#103-focus-and-viewport-exposure).

1. Begin with a new document. Before any opening, inspect the invoking
   element and every required relationship. Record absent attributes
   separately from references that resolve to zero elements.
2. Open the surface by keyboard. Inspect the operative role, expansion,
   name, focus destination, active item and number of matching targets.
   Repeat by pointer. Where two fields share a panel, exercise both.
3. Navigate to the first and last action. For a modal task, traverse past
   both ends and attempt interaction with background controls. For a
   non-modal task, exercise the explicitly permitted surrounding controls.
4. Open a child surface. Dismiss the child and then its parent. Repeat
   with a refused close, an invoker removed before restoration and a
   reopening before exit completes where these cases are supported.
5. Repeat with retained content and with content created on demand.
   For hover or focus content, move the pointer into the revealed region
   and test dismissal without moving focus where required by WCAG 1.4.13.

**Acceptance criterion** — The correct surface receives each operation, every required
relationship resolves at the relevant observation boundary and focus remains in the
continuing task. An initially absent required relationship is a separate finding from a
successful first opening.

### A.5 Editing and validation

**Applicable provisions** — [5.2](#52-names-and-descriptions) to
[5.5](#55-concurrent-input-methods), [6.2](#62-draft-preview-and-commitment),
[6.3](#63-event-delivery-and-re-entry) and [9.1](#91-separation-of-representations) to
[9.3](#93-clear-and-auxiliary-actions).

Initialise a valid accepted value. Enter an invalid draft, attempt commitment,
dismiss the editor by an outside action and inspect the text, invalid state,
error association, accepted model and form submission. Correct the draft and
repeat. Where both retention and reversion are supported, exercise each policy.

Compose text with an input method and confirm a candidate using the input
method. Distinguish that confirmation from a subsequent explicit form
submission. Repeat with a pasted value and with activation of the clear
action. Record which elements received each event.

**Acceptance criterion** — The operative error corresponds to the text to which it
relates. Unrelated errors are preserved. Each accepted action produces one logical
transition. The distinction between displayed and submitted values is intelligible.

### A.6 Temporal and numeric boundaries

**Applicable provisions** — [6.4](#64-identity-of-items-and-representations) and
[9.4](#94-partial-edits-and-range-endpoints) to
[9.6](#96-numeric-and-enumerated-constraints).

**Acceptance criteria** — See the required observations in [Table A.3](#table-a-3).

The evaluator shall fix the calendar, time zone, date source, precision,
range ordering policy and interpretation of gaps and overlaps. The
vectors in [Table A.3](#table-a-3) identify distinct failures. The specified outcomes assume strict
local-time validation and the stated week convention.

<a name="table-a-3"></a>

*Table A.3 — Test cases for temporal and numeric boundaries*

| Initial state | Action | Required observation |
| --- | --- | --- |
| In `America/New_York` the saved endpoint is on 7 March 2026. The system date is 8 March 2026. | Enter `02:31` without a date. | The candidate remains on 7 March. A gap on the system date does not invalidate it. |
| The saved endpoint is on 8 March 2026 in the same zone. The system date is 9 March. | Enter `02:31`. | Under the strict policy the non-existent time is rejected and the accepted range remains intact. |
| An interval spans midnight. | Edit the second time using a mask and then repeat with ordinary text. | Both paths use the second endpoint's date. A reordering decision uses reconstructed candidates. |
| The declared locale assigns the week beginning 30 December 2024 to week 1 of 2025. The lower bound is 30 December 2024. | Enter `2024-1`, then `2025-1`. | The earlier week is rejected. The boundary week is available subject to independent constraints. |
| A dependent unit has no enabled parent value. | Open the panel and evaluate its restrictions. | The implementation supplies the contracted argument type or avoids the dependent call. The user can leave the field. |
| The input step becomes zero in the effective representation. | Evaluate the configuration under a bounded test harness. | The implementation rejects it or applies its documented valid fallback before iterating. |

Repeat the applicable cases for each endpoint and for the corresponding
panel action. Exercise an upper bound as well as a lower bound. For a local
time repeated after a clock change, record both candidate offsets and verify
the declared choice. The clock fixtures shall be checked against the time
zone data of the test environment.

### A.7 Presentation, scrolling and hit testing

**Applicable provisions** — [5.5](#55-concurrent-input-methods),
[7.6](#76-resizing-and-movement), [8.6](#86-placement-and-reachability),
[9.3](#93-clear-and-auxiliary-actions) and [10.1](#101-contrast-in-the-rendered-context)
to [10.7](#107-geometry-of-code-cells).

1. Record foreground, underlying surfaces and interaction state. Inspect
   default, hover, focus, selected, invalid and unavailable states where
   implemented. Repeat for the declared alternate theme and a detached
   surface. Calculate contrast before rounding.
2. Apply the conditions of [10.2](#102-text-adjustment-and-reflow). Include a
   translated label and a task
   requiring transfer between two lists. Measure document overflow and
   complete the transfer. Check the distinction between necessary local
   scrolling and unrelated page overflow.
3. Record the sizes and positions of the document and intervening scroll
   containers. Initialise an off-screen navigation strip. Change its active
   item without requesting page navigation. Record each scroll position.
4. On a document initially fitting the viewport, open a surface taller than
   the available space. Reach its last action by pointer, then in a fresh
   run by keyboard. Repeat on an already scrollable document. Record
   coordinates before opening, during use and after dismissal.
5. Select a value in a field with a trailing icon and show the clear action.
   Test its centre, intended padding and the adjacent action. Record the
   actual event recipient, resulting value and focus destination. Repeat
   at the smallest declared size and in both writing directions.
6. Change a supported style affecting a measured indicator while retaining
   the active item. Compare the indicator's new position and extent with
   the new geometry of that item. Check for accidental activation.
7. In a segmented code editor, measure each cell's border box in CSS pixels
   before rounding. Record the control height, available row width, gaps and
   separators. Where rounding is cited, report the available space per cell
   and the measured distribution. Compare empty, partially filled,
   complete, replaced, masked and cleared states where supported. Change
   the typeface at fixed text size. Wait for the selected fonts to load
   and finite transitions to complete under [3.3](#33-observation-boundaries).
   Repeat for the declared control sizes and densities.
8. Reduce the available width below the measured width of the row, then
   restore it. Separately introduce and remove an internal action where
   supported. Compare the initial and restored dimensions under
   [10.7.3](#clause-10-7-3). Check character visibility, focus and pointer
   operation in each state.

**Acceptance criterion** — Content and controls remain usable under the applicable
conditions. A change in placement, scroll range or pixel coordinates is permissible
where the required operation and presentation are preserved. For code cells,
compare widths across equivalent cells and heights across equivalent cells.
Verify stability during editing and restoration under [10.7](#107-geometry-of-code-cells).

### A.8 Completion order and disposal

**Applicable provisions** — [5.4](#54-status-and-feedback),
[6.3](#63-event-delivery-and-re-entry) and [11.1](#111-authority-to-publish) to
[11.5](#115-failure-reporting).

**Acceptance criteria** — See the required observations in [Table A.4](#table-a-4).

Use a provider whose start, completion and cancellation can be controlled
individually. Count provider calls, returned handles, cancellation requests,
published status changes and live resources. Keep the native completion
boundary separate from any imperative status update.

<a name="table-a-4"></a>

*Table A.4 — Verification of completion order, cancellation and disposal*

| Sequence | Required observation |
| --- | --- |
| Start A, supersede with B, complete B, then complete A | B remains authoritative. A produces no later user-visible update. |
| Repeat with A failing after B succeeds | The failure of A does not invalidate B or cause a stale announcement. |
| Dispose during the call to the provider, then return a handle to running work owned by the control | Exactly one cancellation is requested. Re-entrant failure during cancellation causes no publication. |
| Complete synchronously, dispose and return the completed handle | No cancellation of completed work occurs. |
| Veto removal and subsequently approve it | Veto alone does not cancel retained work. Approval follows the declared ownership policy. |
| Increment an unrelated observable value in a preview callback | No additional preview is requested solely because of that increment. Replacement of the actual input follows the invalidation policy. |
| Remove an item, reuse its key and deliver its previous completion | The successor receives no status or content from the previous operation. |

Repeat disposal and check the count of cancellation requests. Confirm that
owned resources return to the expected baseline. A silent obsolete callback
and correct resource release shall be evaluated independently.

### A.9 Delivery, context and localisation

**Applicable provisions** — [5.2](#52-names-and-descriptions),
[6.5](#65-replacement-during-interaction), [8.6](#86-placement-and-reachability) and
[12.1](#121-initial-rendering-and-activation) to
[12.3](#123-language-direction-and-alternate-renderers).

Capture server output before activation, perform a supported pre-activation
edit and activate the client with the same data. Inspect the resulting
associations, value, focus, event count and, where promised, node identity.
Repeat with a surface requested open on initial rendering.

Change the parent configuration, a local override, the popup host and the
language independently. Exercise an ordered transformation list `[A, B]`,
then `[A]`, then `[A, B]` again. Introduce unrelated configurations between
visits. Compare effective values with a fresh calculation for each list.
Run the same operations through a supported custom renderer.

**Acceptance criterion** — The declared precedence, context, language and authority
survive each transition. A cache hit is not required. An incorrect result returned by a
cache is a failure.

### A.10 Collection processing

**Applicable provisions** — [6.4](#64-identity-of-items-and-representations),
[7.2](#72-concealment-and-removal) and [12.4](#124-collections-and-repeated-evaluation).

Use a collection containing nested branches, repeated labels and distinguishable
keys. Filter, reorder, expand and collapse it. Retain one selection throughout
the sequence. Record visible keys, parentage, selection, keyboard destinations,
callback invocations and externally observable side effects.

For an evaluation-cost comparison, declare the branching factor, depth,
predicate count, matching distribution, pagination and whether the run includes
rendering. Use identical data in both implementations. Report repeated predicate
calls separately from an incorrect visible result.

**Acceptance criterion** — The intended records, actions and relationships remain
identifiable. The benchmark in [B.6](#b6-evaluation-of-a-filtered-tree) illustrates one
data set. Its call count is not a universal bound for other filtering algorithms.

<a name="annex-b-technical-evidence"></a>
<a name="annex-b"></a>

## Annex B (informative) — Technical evidence

### B.1 Provenance and interpretation

The [reference package][release] is identified by Git commit
`b691d62ea8969ee63b64bd775a6a705af3143edc`. The sources, fixtures and test
configuration used for this examination matched that revision. The
[comparison baseline][upstream] for that release was Ant Design React 6.7.4.
Earlier observations retain their original product versions.

[Table B.1](#table-b-1) distinguishes three kinds of evidence.

<a name="table-b-1"></a>

*Table B.1 — Types of evidence and limits on their use*

| Evidence | Permitted use in this annex |
| --- | --- |
| Historical observation | Reproduce a previously recorded case under its stated conditions. No inference about subsequent versions is made. |
| Regression test | Identify behaviour asserted by an executable case. Its scope is the set of assertions actually exercised. |
| Direct observation | Report a separate inspection performed for this draft, including observations outside existing assertions. |

The [migration review][review] classified 202 entries from version 0.2.1.
Of these, 82 concerned architectural choices and 90 concerned intentional
corrections to observed upstream behaviour. The [subsequent verification][verification]
addresses the other 30 entries. These are counts of registry entries. They
do not constitute counts of distinct defects or normative requirements.

### B.2 Collapsed comboboxes

**Provisions examined.** [2.3](#23-conflicts-and-omissions),
[5.3](#53-relationships-and-changing-state) and [8.2](#82-explicit-comboboxes).
Procedure [A.4](#a4-surfaces-and-dismissal).

**Question.** The [ARIA 1.2 combobox definition][aria-combo] lists
`aria-controls` and `aria-expanded` as required properties. The
[APG combobox pattern][apg-combo] permits setting the controls reference
only while the popup is visible. These texts have different standing.
[Subclause 8.2](#82-explicit-comboboxes) selects the continuous relationship for an
explicit combobox
without an equivalent native relationship. The distinction matters before
the first popup has been constructed.

**Direct observation, 16 December 2026.** The package was built from the
identified source. Chromium 159.0.8154.58 ran with a 1280 by 720 viewport,
device scale factor 1, browser locale `ru-RU`, UTC and a clock fixed at
`2025-03-15T12:00:00Z`. The [fixture][examples] supplied English component
labels. Each field and theme used a new page.

1. Serve the [browser fixtures][vite-fixture] and open
   `/accessibility/?group=choices&theme=light`. Locate the combobox named
   `Team`. Repeat on a fresh page for `Folder`. Use `group=editors` for
   `Invoice date`. Repeat with `theme=dark`.
2. Before first activation, inspect the element type, explicit role, native
   `list` attribute, expansion, popup type and `aria-controls`. Where the
   reference exists, count matching IDs and inspect the target role.
3. Click the field. Wait for expansion, loaded fonts and completion of finite
   animations. Inspect the same properties and target visibility. Press
   Escape on the field, wait for collapse and repeat the inspection.
4. Repeat the entire sequence once with new pages. Each run gives 18
   observations, comprising three fields, two themes and three states.

All three fields were text inputs with an explicit combobox role and no
native `list` attribute. The expansion sequence was false, true, false.
The following observations were identical in both themes and both runs.

<a name="table-b-2"></a>

*Table B.2 — Popup references before opening, while open and after dismissal*

| Field | Before opening | Open | After Escape |
| --- | --- | --- | --- |
| Select, `Team` | Attribute absent | One visible listbox | Attribute absent |
| TreeSelect, `Folder` | Attribute absent | One visible tree | Attribute absent |
| DatePicker, `Invoice date` | Attribute absent | One visible dialog | One retained hidden dialog |

In [Table B.2](#table-b-2), “attribute” means `aria-controls`. A missing attribute provides
no evidence of a dangling identifier. A retained hidden target still exists.
All six first openings per run produced a unique visible target of the
expected role.

**Finding.** Each initial state fails the additional continuous-reference
test in [8.2.1](#clause-8-2-1). Select and TreeSelect also fail that test after dismissal.
The DatePicker reference survived dismissal. The [existing relationship
tests][relationships] check the validity of a reference if present before
opening and require it when expanded for the fields they cover. Those
assertions can pass while the initial-state determination in this draft
fails. No screen reader output or independent WCAG determination was
obtained from this experiment.

**Design consequence.** Retaining an identified popup container is one
candidate solution. Its effect on initial rendering cost, shared range
panels, the accessibility tree and focus requires evaluation before adoption.
Creating an arbitrary empty element with the same identifier would sever the
relationship to the operative popup.

### B.3 Panel retention and intermediate resizing

**Provisions examined.** [7.2](#72-concealment-and-removal) and
[7.6](#76-resizing-and-movement). Procedures
[A.3](#a3-traversal-and-composite-operation) and
[A.7](#a7-presentation-scrolling-and-hit-testing).

The [Splitter contract][splitter-doc] distinguishes destruction from retention.
The [browser cases][splitter-test] verify that a retained collapsed panel is
inert, that hidden editors are excluded from the browser accessibility tree
and that focus outside the collapsed region is preserved. A retained draft
can therefore survive concealment without remaining in the traversal order.

**Direct observation, 16 December 2026.** Two fresh runs used the browser,
viewport, scale, locale and time zone in [B.2](#b2-collapsed-comboboxes), with the
fixture clock fixed at
`2026-01-01T12:00:00Z`. The [default splitter fixture][splitter-fixture] was
opened at `/?fixture=splitter`. The two initial panel bases were 300 and
300 CSS pixels.

<a name="table-b-3"></a>

*Table B.3 — Keyboard traversal and pointer adjustment of the panel separator*

| Operation | Observation in both runs |
| --- | --- |
| Inspect the separator | The vertical separator had a DOM `tabIndex` of −1 and `aria-valuenow` of 50. |
| Focus the first draft editor and press Tab through the second | Traversal visited a button in the first panel and the two collapse buttons before reaching the second editor. The separator received no focus. |
| Drag 50 CSS pixels to the right from the horizontal centre and upper quarter of the separator | The two panel bases became 350 and 250 CSS pixels. |

The [separator implementation][splitter-code] and published contract provide
collapse buttons but no keyboard control for intermediate resizing. The
specified intermediate adjustment therefore fails [7.6.1](#clause-7-6-1) for the standalone
fixture. An integrating application may supply an equivalent size editor.
An assessment of that integration would require a separate test. The result
does not establish whether every possible single-pointer alternative has
been provided by an application.

### B.4 Geometry, scrolling and action ownership

**Provisions examined.** [8.6](#86-placement-and-reachability),
[9.3](#93-clear-and-auxiliary-actions) and [10.3](#103-focus-and-viewport-exposure) to
[10.6](#106-changes-in-geometry). Procedure
[A.7](#a7-presentation-scrolling-and-hit-testing).

**Colour palette.** The [independent React 6.6.8 observation][palette-data]
records an unmodified distribution under Chromium 157.0.8103.78. In the
[Svelte regression][palette-test], the evaluator opens the palette, scrolls
to the lower group, expands it and selects the swatch producing `#fa8c16`.
A separate path visits the presets by keyboard.

<a name="table-b-4"></a>

*Table B.4 — Document scroll range after opening the colour palette*

| Viewport | Initial document | Recorded vertical scroll range after first opening |
| --- | --- | ---: |
| 1280 by 360 | Fits the viewport | 212 CSS pixels |
| 1280 by 720 | Fits the viewport | 32 CSS pixels |
| 1280 by 720 | Minimum height of 1400 CSS pixels | 680 CSS pixels |

The short document is material to the experiment. Existing document overflow
can conceal a failure to provide access to the last colour. The figures are
fixture observations. A different implementation may use internal scrolling
and still satisfy the required outcome.

**Navigation strip.** In the [Anchor navigation cases][anchor-navigation],
mounting a horizontal strip below the fold preserves an initial page offset
of zero. A second case starts with page offset 100 and parent offset 20.
Both offsets remain unchanged while the strip brings its last link into
view, in both text directions. This case distinguishes a local reveal
operation from navigation to a document destination.

**Measured indicator.** The [historical geometry report][anchor-report]
records an increase of vertical padding from 4 to 20 CSS pixels in React
6.6.8. Link height changed from 30 to 62 and its top offset from 42 to 74.
Indicator height remained 30 and its top remained 57. The expected centre
after the change is `74 + 62 / 2 = 105`. The [regression cases][anchor-test]
exercise updates to supported semantic styles and classes. These cases do
not establish invalidation under arbitrary external stylesheets.

**Clear action.** The [date field cases][clear-test] select a date and compare
the two centres of the clear action and displaced calendar icon at small,
default and large sizes, including right-to-left variations. They verify that
the calendar icon is hidden while the action is visible, and that it returns
after clearing. The centre comparison alone supplies no determination of
WCAG 2.5.8.

### B.5 Drafts, identity and calendar context

**Provisions examined.** [6.2](#62-draft-preview-and-commitment) to
[6.5](#65-replacement-during-interaction) and [9.1](#91-separation-of-representations)
to [9.5](#95-calendar-and-clock-boundaries). Procedures
[A.2](#a2-state-transitions-and-identity), [A.5](#a5-editing-and-validation) and
[A.6](#a6-temporal-and-numeric-boundaries).

<a name="table-b-5"></a>

*Table B.5 — Observations on drafts, identity and calendar context*

| Case | Observation and design decision |
| --- | --- |
| [Preserved invalid DatePicker input][date-test] | Starting with `15.10.2026`, entering an invalid word and clicking outside closes the panel. Where preservation is configured, the text and `aria-invalid="true"` remain. Committing `16.10.2026` removes the obsolete invalid state. |
| [Replacement of a focused choice editor][editor-test] | A supported replacement preserves the live query without an unintended tag commitment. The logical edit continues across the node change. |
| [Cascader identity][path-test] | A numeric zero and a string zero can designate separate paths. Active descendants, tag removal and loading completion have to resolve the corresponding path. |
| [Week year][week-year] | In the Russian fixture the input `2023-52` retains the entered week year in single and range editors. The ordinal alone does not identify the week. |
| [Week bounds][week-bounds] | A lower bound of 30 December 2024 permits `2025-1` and excludes `2024-1` under the fixture's convention. The reciprocal upper-bound case distinguishes the same two week numbers. |
| [Local time in a saved interval][time-test] | With the clock on 8 March 2026 in New York, `02:31` on 7 March is accepted for each endpoint, including masked entry. With the clock on 9 March, the missing time on 8 March is rejected under the strict policy. |

The distinction in the last case concerns the date on which the candidate
is validated. Applying a time to the system date and then copying the saved
date can lose a valid candidate before the copy is attempted. The reverse
case is necessary to detect accidental acceptance of a missing local time.

### B.6 Evaluation of a filtered tree

**Provisions examined.** [12.4](#124-collections-and-repeated-evaluation) and
[13.5](#135-change-control). Procedure [A.10](#a10-collection-processing).

The [server rendering experiment][table-test] constructs a full binary tree
with one root and six subsequent levels. Every record matches four active
filters. Each filter has one selected value. Pagination is disabled and the
tree is collapsed. The expected visible key sequence contains only the root.

<a name="figure-21"></a>

<details open>
<summary>Figure 21 — Predicate calls for a collapsed binary tree</summary>

```text
  Level                 0    1    2    3    4    5    6
  Records               1    2    4    8   16   32   64
  Cumulative records    1    3    7   15   31   63  127

  Four independent passes over 127 records
  127 + 127 + 127 + 127 = 508 predicate calls
```

</details>

Seven levels contain 1, 2, 4, 8, 16, 32 and 64 records respectively.
Four passes over all 127 records produce 508 predicate calls even though
only the root is visible. Counting output rows alone does not measure the
work performed. See [12.4.4](#clause-12-4-4), [12.4.5](#clause-12-4-5) and [12.4.6](#clause-12-4-6).

<a name="table-b-6"></a>

*Table B.6 — Predicate calls when filtering a collapsed tree of 127 records*

| Product in the [comparison record][upgrade] | Predicate calls |
| --- | ---: |
| Ant Design React 6.6.8 | 1,198,372 |
| Ant Design React 6.7.3 | 508 |
| Svelte implementation | 508 |

The 0.2.7 regression also checks the visible root and the number of predicate
calls for the configured filter counts. An implementation using indexing or
short-circuit evaluation may produce a different count. These data justify
recording callback cost separately from correctness of the rendered tree.
They do not establish a current defect in later React releases.

### B.7 Operations, derived data and delivery

**Provisions examined.** [6.3](#63-event-delivery-and-re-entry),
[11.1](#111-authority-to-publish) to [11.5](#115-failure-reporting) and
[12.1](#121-initial-rendering-and-activation) to
[12.3](#123-language-direction-and-alternate-renderers). Procedures
[A.8](#a8-completion-order-and-disposal) and
[A.9](#a9-delivery-context-and-localisation).

The [Upload controller cases][upload-test] distinguish a provider returning
a handle after disposal from a provider which already completed before
disposal. In the outstanding case, one cancellation is recorded. A resulting
error callback produces no late change. In the completed case, no cancellation
is recorded. Repeated disposal leaves both counts unchanged. The
[Upload contract][upload-doc] also distinguishes an imperative list status
update from actual transport completion.

The [preview cases][preview-test] cover an observable counter updated by a
preview callback, replacement of the callback or source, delayed completion
for a superseded input and release of temporary resources. A change caused
by notification of an observer does not establish a new input revision.

The [theme configuration cases][theme-test] retain a result for an ordered
pair of algorithms after its single-algorithm prefix has been inserted and
evicted. The distinction between an entry and its prefix applies to the
identity of cached computations. The exact eviction schedule is an
implementation detail.

The [Modal hydration case][modal-test] examines retention of an existing
editor and mask under an initially requested transition. The [generated
picker cases][hydration-test] exercise initial server markup and client
activation with different selection modes. These examples do not cover every
combination of third-party renderer and hydration strategy.

### B.8 Accessibility audit and residual uncertainty

The [published component audit][audit] covers examples of 134 public Svelte
components in light and dark themes. It records 48 scans using axe-core
4.14.1 and Chromium 159. Counts refer to pairs of nodes and rules. Several
pairs can arise from one cause.

<a name="table-b-7"></a>

*Table B.7 — Automated accessibility findings by release*

| Release | Reported violation instances | Inconclusive instances |
| --- | ---: | ---: |
| 0.2.6 | 191 | 82 |
| 0.2.7 | 0 | 32 |

All 32 inconclusive instances in the second set concerned contrast. They
occurred in 14 scans, with 16 instances in each theme. The [additional
contrast checks][contrast] exercise selected rendered combinations. An
inconclusive instance requires its own disposition. The counts do not
establish that 32 failures exist or that every contrast case has been resolved.

The [keyboard cases][keyboard-test] examine segmented entry, rating previews,
modal tour steps and list transfer at a width of 320 CSS pixels. The transfer
case changes line height, letter spacing and word spacing. It does not
establish coverage of every text adjustment under
[10.2](#102-text-adjustment-and-reflow). The audit records no
assistive technology sessions or complete application workflows. Those
determinations remain outside the reported evidence.

<a name="b9-reproduction-record-for-this-draft"></a>

### B.9 Reproduction record for Working Draft 0.1

Targeted regression runs on 16 December 2026 used the source revision in
[B.1](#b1-provenance-and-interpretation),
Node.js 24.22.3, Svelte 5.60.2, Playwright 1.66.0 and Chromium 159.0.8154.58
on Linux. The browser suite ran with one worker, browser locale `ru-RU` and
time zone UTC except where a fixture or case selected another setting. The two sets
of browser cases are disjoint. The direct examinations in
[B.2](#b2-collapsed-comboboxes) and [B.3](#b3-panel-retention-and-intermediate-resizing)
are
excluded from the counts.

<a name="table-b-8"></a>

*Table B.8 — Regression test selections and results for Working Draft 0.1*

| Selection | Cases passed | Evidence covered |
| --- | ---: | --- |
| Upload controller and theme configuration | 36 | Disposal, cancellation, ownership and configuration |
| Server rendering of Table trees | 14 | Tree filtering, visible rows and reference cases |
| First browser selection | 224 | Accessibility, Anchor, palette access, date and time editing, editor replacement and Splitter |
| Second browser selection | 42 | Preview lifetime, typed paths, week boundaries and hydration |

The following commands identify the test selections from the root of the
reference source tree. They require the corresponding project dependencies,
reference fixtures and a compatible browser. The package and browser commands
build the library. A laboratory using a different browser executable shall
record that choice with the results.

```sh
npm test -- --maxWorkers=1 src/lib/upload/upload-controller.engine.test.ts
npm test -- --maxWorkers=1 src/lib/theme/theme-config.engine.test.ts
npm run cli -- test package -- --maxWorkers=1 tests/package/table/table-tree.ssr.test.ts
```

```sh
npm run cli -- test browser -- --workers=1 --forbid-only \
  tests/browser/accessibility/ \
  tests/browser/anchor/anchor-config.spec.ts \
  tests/browser/anchor/anchor.spec.ts \
  tests/browser/picker/date-picker-clear.spec.ts \
  tests/browser/color-picker/color-picker-short-page.spec.ts \
  tests/browser/picker/date-picker.spec.ts \
  tests/browser/picker/time-range-picker.spec.ts \
  tests/browser/select/choice-editor-replacement.spec.ts \
  tests/browser/splitter/splitter.spec.ts
```

```sh
npm run cli -- test browser -- --workers=1 --forbid-only \
  tests/browser/upload/upload-preview-reactivity.spec.ts \
  tests/browser/cascader/cascader-path-identity.spec.ts \
  tests/browser/picker/date-picker-week-bounds.spec.ts \
  tests/browser/picker/date-picker-week-year.spec.ts \
  tests/browser/modal/modal-motion-hydration.spec.ts \
  tests/browser/picker/generated-picker-hydration.spec.ts
```

A passing regression records the result of the named assertions. The draft
contains additional requirements for which these tests supply no determination.

### B.10 Geometry of code cells

**Working Draft 0.2 observation, 18 December 2026.** Two isolated pages used Ant Design
6.7.4 `Input.OTP` with React 18.3.1 and `InputOTP` at
[revision `83c9fc20`][otp-revision] with Svelte 5.60.2. The latter observation applies
only to that source revision. Chromium 159.0.8154.58 on Linux emulated a
390 by 844 CSS pixel viewport with touch input and a device scale factor
of 2. Both pages used four unmasked text cells, numeric input mode and the
standard theme with Noto Sans.

The evaluator measured the border box of each input with
`getBoundingClientRect()` after font loading and completion of transitions.
The dimensions were identical for the empty row and the code `2048`.
With the code still present, the evaluator changed only the input font
family to the CSS generic family `monospace`. [Table B.9](#table-b-9)
gives width by height in CSS pixels. All four cells agreed in each case.

<a name="table-b-9"></a>

*Table B.9 — Dimensions of a single code cell by size and typeface*

| Size | React, Noto Sans | React, monospace | Svelte, Noto Sans | Svelte, monospace |
| --- | --- | --- | --- | --- |
| Small | 54 × 24 | 40 × 24 | 24 × 24 | 24 × 24 |
| Default | 58 × 32 | 44 × 32 | 32 × 32 | 32 × 32 |
| Large | 73 × 40 | 56 × 40 | 40 × 40 | 40 × 40 |

The React inputs used the browser's intrinsic width for `size="1"`.
The [Svelte implementation examined for Working Draft 0.2][otp-cell]
kept the cell width stable. These dimensions describe the measured
revision and theme only.

<a name="figure-22"></a>

<details open>
<summary>Figure 22 — Width occupied by four code cells and their gaps</summary>

```text
  Default size, Noto Sans, height 32, gap 8 (CSS pixels)

  React     [    2    ]  [    0    ]  [    4    ]  [    8    ]
            4 x 58 + 3 x 8 = 256

  Svelte    [  2  ]  [  0  ]  [  4  ]  [  8  ]
            4 x 32 + 3 x 8 = 152
```

</details>

Both rows fitted the viewport. The three gaps occupied 24 CSS pixels in
each row. The difference of 104 CSS pixels arose entirely from the cell
widths. Changing the typeface reduced the React row from 256 to 200 CSS
pixels. The Svelte row remained at 152 CSS pixels.
See [10.7.1](#clause-10-7-1) and [10.7.2](#clause-10-7-2).

**Constrained row.** A separate Svelte row contained six cells and five
gaps of 8 CSS pixels. At a row width of 190 CSS pixels the remaining
150 CSS pixels accommodated six cells of 25 by 32. At 232 CSS pixels each
cell returned to 32 by 32. Repeating the change preserved the code
`204816`. This illustrates adaptation and restoration under
[10.7.3](#clause-10-7-3). The [original browser cases][otp-tests] cover the
default and compact sizes, font substitution, entry and constrained width.

**Working Draft 0.3 observation, 18 December 2026.** The evaluator repeated
the Svelte measurements at [revision `af2f7e3c`][otp-revised] under
the same browser and viewport conditions. This implementation derives the
preferred width from text size and horizontal spacing. Small, default and
large cells measured 28 by 24, 36 by 32 and 38 by 40 CSS pixels respectively.
All four cells in each row retained their dimensions during entry of
`2048` and after the change from Noto Sans to `monospace`.

Increasing the default vertical padding from 4 to 8 CSS pixels per edge
increased cell height from 32 to 40 CSS pixels. The four-cell row remained
168 CSS pixels wide. In the six-cell case the available width changed from
256 to 190 CSS pixels and back. Each cell narrowed from 36 to 25 CSS pixels
and returned to 36. The [revised browser cases][otp-revised-tests] exercise
these changes. The measurements alone establish no finding on pointer
targets or other devices.

<a name="annex-c-application-of-the-assessment-model"></a>
<a name="annex-c"></a>

## Annex C (informative) — Application of the assessment model

### C.1 Example of a limited determination

The following record concerns one relationship during three states of one
control. It illustrates how the same implementation can satisfy a test for
an open surface and fail a provision covering the complete relationship.

<a name="table-c-1"></a>

*Table C.1 — Assessment of the DatePicker popup relationship*

| Record field | Entry |
| --- | --- |
| Document | WUIS 001, Working Draft 0.1 |
| Subject | @woodger/antd 0.2.7, DatePicker, `Invoice date` in the editors fixture |
| Boundary | Explicit combobox and its dialog, from initial rendering through first dismissal |
| Reference | ARIA 1.2, combobox role and required properties. APG combobox guidance considered under [2.3](#23-conflicts-and-omissions). |
| Supplementary obligation | [8.2.1](#clause-8-2-1), continuity of the popup relationship |
| Method and evidence | [A.4](#a4-surfaces-and-dismissal), observations in [B.2](#b2-collapsed-comboboxes), 16 December 2026, both themes, two runs |
| Initial state | Collapsed. No native list relationship and no `aria-controls` attribute. |
| Expanded state | The reference resolves to exactly one visible dialog. |
| Dismissed state | The same reference resolves to one hidden dialog. |
| Determination for the specified obligation | Fail. The initial state breaks continuity. |
| Separate finding under the published test | The open dialog relationship satisfies the assertions in the existing test. |
| Limits | No determination of spoken output, other controls, other browsers or complete WCAG conformance. |
| Proposed corrective investigation | Evaluate a retained popup container. Measure initial rendering and repeat all three states with a shared range panel. |

The failed result is attributed to the identified obligation. The record
does not count the same observation a second time as an independently
established WCAG failure.

### C.2 Assessment record form

The following fields may be used for each observation. A report may refer
to a common environment record rather than duplicating that information.

<a name="figure-23"></a>

<details open>
<summary>Figure 23 — Record of an individual observation</summary>

```text
  ASSESSMENT RECORD
  Document and edition       ______________________________________
  Record identifier          ______________________________________
  Date and evaluator         ______________________________________
  Assessed unit and release  ______________________________________
  Source and build identity  ______________________________________
  User task and boundary     ______________________________________
  Responsible parties        ______________________________________
  Environment record         ______________________________________

  External provision         ______________________________________
  Additional provision       ______________________________________
  Applicability and reason   ______________________________________
  Permitted exception        ______________________________________
  Initial state              ______________________________________
  Stimulus and input method  ______________________________________
  Observation boundary       ______________________________________
  Expected result            ______________________________________
  Actual result              ______________________________________
  Evidence location          ______________________________________

  External determination     [ ] Pass  [ ] Fail  [ ] N/A  [ ] Open
  Additional determination   [ ] Pass  [ ] Fail  [ ] N/A  [ ] Open
  Reason and limitations     ______________________________________
  Corrective action          ______________________________________
  Reassessment reference     ______________________________________
```

</details>

The form identifies the assessed unit, evaluator, environment and task.
It records applicability, exceptions, initial state, stimulus, observation
boundary, expected and actual results, evidence, limitations and follow-up.
External and supplementary determinations are separate. N/A denotes Not
applicable and Open denotes Unresolved. Each external provision receives
its own entry. See [13.4.1](#clause-13-4-1).

### C.3 Review of a proposed departure

A proposal for different behaviour may be prepared using the following
sequence. The example concerns a horizontal navigation strip.

<a name="table-c-2"></a>

*Table C.2 — Review of passive scrolling in a horizontal navigation strip*

| Item | Example entry |
| --- | --- |
| User objective | Read the current section while its link becomes active in an off-screen navigation strip. |
| Reproduction | Set the document and parent offsets, change the observed section and record all scroll containers. |
| Governing text | The focus and reflow criteria apply where their conditions arise. The additional restriction on passive scrolling is in [10.4](#104-authority-to-scroll). |
| Permitted mechanisms | Adjust the strip's own scroll position or leave the active link visible without moving the strip. |
| Rejected outcome | The document moves solely to expose the off-screen strip. |
| Counterexample | An explicit request to navigate to a section may intentionally move the document. |
| Evidence | [B.4](#b4-geometry-scrolling-and-action-ownership) and the linked browser cases in both writing directions. |
| Residual work | Verify the same distinction under zoom and with additional nested scrolling regions. |

### C.4 Boundaries of selected provisions

[Table C.3](#table-c-3) identifies the question governed by each source and the
additional determination proposed here. It is a guide to interpretation.
The external criteria retain their complete wording, conditions and exceptions.

<a name="table-c-3"></a>

*Table C.3 — External criteria, supplementary provisions and verification procedures*

| External reference | Subject of the external determination | Additional determination under this draft | Procedure |
| --- | --- | --- | --- |
| [WCAG 2.5.3][sc-label] | Inclusion of visible label text in the accessible name | Under [5.2](#52-names-and-descriptions), examine repeated controls in context, including the position of a separately exposed code cell under [7.5](#75-segmented-text-entry). | [A.1](#a1-names-state-and-actions), [A.3](#a3-traversal-and-composite-operation) |
| [WCAG 4.1.2][sc-value] | Programmatic name, role, value and observable changes | Under [6.2](#62-draft-preview-and-commitment) and [7.4](#74-ratings-and-bounded-values), verify that a rating preview does not change the committed selection. | [A.2](#a2-state-transitions-and-identity), [A.3](#a3-traversal-and-composite-operation) |
| [WCAG 4.1.3][sc-status] | Availability of status messages through accessibility semantics | Under [11.1](#111-authority-to-publish), verify that a superseded result cannot publish a misleading message. | [A.8](#a8-completion-order-and-disposal) |
| [WCAG 2.1.1][sc-keys] | Availability of functionality through a keyboard interface | Under [7.6](#76-resizing-and-movement), reproduce an intermediate position attainable with the pointer, allowing for the declared adjustment precision. | [A.3](#a3-traversal-and-composite-operation) |
| [WCAG 2.1.2][sc-trap] | Ability to leave a component using the keyboard | Under [7.5](#75-segmented-text-entry), verify forward and reverse passage through a segmented editor with incomplete input. | [A.3](#a3-traversal-and-composite-operation) |
| [ARIA 1.2 combobox][aria-combo] | Required properties and role of the controlled popup | Under [8.2](#82-explicit-comboboxes), test the reference before first opening, while open and after dismissal. Resolve the difference in interpretation described in [B.2](#b2-collapsed-comboboxes). | [A.4](#a4-surfaces-and-dismissal) |
| [WCAG 3.3.1][sc-error] | Identification and description of automatically detected input errors | Under [9.1](#91-separation-of-representations), repeat the observation after dismissal under both preservation and reversion policies. | [A.5](#a5-editing-and-validation) |
| [WCAG 1.4.3][sc-contrast] | Contrast of text and images of text | Under [10.1](#101-contrast-in-the-rendered-context) and [12.2](#122-configuration-and-context), repeat the measurement on the actual popup surface after a change of theme or host. | [A.7](#a7-presentation-scrolling-and-hit-testing), [A.9](#a9-delivery-context-and-localisation) |
| [WCAG 1.4.10][sc-reflow] | Availability of information and operation under reflow | Under [8.6](#86-placement-and-reachability), reach and activate the last action on a page that initially has no scroll range. | [A.4](#a4-surfaces-and-dismissal), [A.7](#a7-presentation-scrolling-and-hit-testing) |
| [WCAG 2.4.11][sc-focus] | Protection against complete obstruction of keyboard focus by author-created content | Under [10.3](#103-focus-and-viewport-exposure), examine full exposure of the target and its focus indication where both fit. | [A.7](#a7-presentation-scrolling-and-hit-testing) |
| [WCAG 2.5.7][sc-drag] | Single-pointer operation without dragging where required | Under [7.6](#76-resizing-and-movement), compare the reachable adjustments with the dragging operation. Assess the keyboard route separately. | [A.3](#a3-traversal-and-composite-operation), [A.7](#a7-presentation-scrolling-and-hit-testing) |
| [WCAG 2.5.8][target] | Operative target size and applicable exceptions | Under [10.5](#105-pointer-targets-and-clearance), determine which action receives a hit in the space shared by a suffix and a clear control. | [A.7](#a7-presentation-scrolling-and-hit-testing) |

Preservation of a range endpoint's date, separation of typed data keys,
cache identity and the number of transport cancellations are engineering
requirements of this draft. They have no direct WCAG acceptance threshold.

<a name="annex-d-related-publications"></a>
<a name="annex-d"></a>

## Annex D (informative) — Related publications

### D.1 Ergonomics and usability

These ISO publications provide a framework for design and evaluation.
Their inclusion identifies relevant subject matter. No clause of an ISO
publication is incorporated by implication and no ISO conformity finding
is made in this draft.

<a name="table-d-1"></a>

*Table D.1 — ISO publications on ergonomics and usability*

| Publication | Application to this document |
| --- | --- |
| [ISO 9241-11:2018, Usability][iso11] | Definition of the user task and its context. Effectiveness, efficiency and satisfaction require evidence beyond the component assertions. |
| [ISO 9241-110:2020, Interaction principles][iso110] | Review of predictability, control, learning and error recovery in clauses [6](#6-state-and-identity), [7](#7-keyboard-interaction) and [9](#9-editing-and-validation). |
| [ISO 9241-112:2025, Principles for the presentation of information][iso112] | Interpretation of labels, status, instructions and error information in clauses [5](#5-semantics-and-input) and [9](#9-editing-and-validation). |
| [ISO 9241-125:2017, Guidance on visual presentation of information][iso125] | Visual grouping and presentation in clause [10](#10-presentation-and-geometry). |
| [ISO 9241-210:2019, Human-centred design for interactive systems][iso210] | Identification of affected users and evaluation of complete tasks during subsequent review. |

### D.2 Interaction patterns

The [W3C introduction to the APG][apg-status] explains the status of the
guidance. The following correspondences identify starting points for
design review. Each implementation still requires the applicable assessment.

<a name="table-d-2"></a>

*Table D.2 — ARIA Authoring Practices Guide patterns and design decisions*

| Subject | Related pattern | Decision requiring examination |
| --- | --- | --- |
| Disclosure | [Accordion][apg-accordion] | Relationship of the heading action to its panel and any independent actions |
| Choice editor | [Combobox][apg-combo] and [Listbox][apg-list] | Active option, selection, editing and ownership of the popup |
| Modal surface | [Modal dialog][apg-dialog] | Initial focus, containment, dismissal and return |
| Orientation and selection | [Tabs][apg-tabs] and [Tree view][apg-tree] | Whether navigation also changes selection and how removed items are handled |
| Rating | [Radio group][apg-radio] | The relation between a preview, the checked option and the focus destination |
| Range and resizing | [Slider][apg-slider] and [Window splitter][apg-split] | Reachable values, direction, constraints and an operable adjustment mechanism |

### D.3 Modelling and interchange

The [OMG Interaction Flow Modeling Language 1.0][ifml] provides a vocabulary
for modelling views, events and transitions. The diagrams in this draft
are explanatory ASCII figures. They have no machine-readable IFML semantics.

The [Design Tokens Format Module 2025.10][dtcg] describes an exchange format
published by the Design Tokens Community Group. It is a community report
outside the W3C standards track. Clauses [10](#10-presentation-and-geometry) and
[12](#12-rendering-and-configuration) concern the results
of applying configuration. They do not require a particular interchange
format. The [CSS specification index][css] identifies the modules relevant
to individual presentation mechanisms.

### D.4 Design systems

[Ant Design][ant] supplied the principal comparative material. [Material
Design][material], the [Apple Human Interface Guidelines][apple],
[Fluent 2][fluent] and the [Carbon Design System][carbon] provide additional
points of comparison. Inclusion in this list conveys no assertion that any
of those systems implements or endorses this document.

### D.5 Proposed procedure before publication

The following steps are proposed for consideration by the prospective
publisher. They describe outstanding work.

1. Identify the editor, the body responsible for decisions, the method of
   submitting comments and the terms under which the document and test
   material may be distributed.
2. Circulate an identified revision to implementers outside the originating
   project, accessibility specialists and users of assistive technology.
   Request cases that contradict a proposed obligation or demonstrate a
   less restrictive equivalent outcome.
3. Apply the procedures to an independently developed implementation and
   to a complete application workflow. Compare results obtained by different
   evaluators. Investigate disagreements about applicability, terminology
   and observation boundaries.
4. Publish a disposition for each material comment, with the provision,
   evidence, decision and reason. Review interactions with the dated
   references and revise the verification procedures where necessary.
5. Identify the approved text, if adopted, by a stable edition and revision.
   Retain earlier drafts, a record of technical changes and a means of
   reporting errors. Describe the extent of adoption supported by evidence.

Completion of the originating project's regression suite addresses only part
of this programme. Independent implementation experience, user evaluation
and a recorded publication decision remain outstanding.

## Bibliography

The following publications are informative. [Table 2](#table-2) identifies
the normative references and their applicable editions. [Annex B](#annex-b)
identifies the software revisions, fixtures and observations used in this draft.

- ISO. *Ergonomics of human-system interaction*. [ISO 9241-11:2018][iso11],
  [ISO 9241-110:2020][iso110], [ISO 9241-112:2025][iso112],
  [ISO 9241-125:2017][iso125] and [ISO 9241-210:2019][iso210].
- W3C. *[ARIA Authoring Practices Guide][apg-status]*. [Patterns][apg].
- Object Management Group. *[Interaction Flow Modeling Language][ifml]*, version 1.0.
- Design Tokens Community Group. *[Design Tokens Format Module][dtcg]*, 2025.10.
- W3C. *[CSS specification index][css]*.
- Ant Design. *[Design specification][ant]*.
- Google. *[Material Design 3][material]*.
- Apple. *[Human Interface Guidelines][apple]*.
- Microsoft. *[Fluent 2][fluent]*.
- IBM. *[Carbon Design System][carbon]*.

[html]: https://html.spec.whatwg.org/commit-snapshots/25e12555fc0c5d7156fa37c4f558dec238393625/
[aria]: https://www.w3.org/TR/2023/REC-wai-aria-1.2-20230606/
[aria-combo]: https://www.w3.org/TR/2023/REC-wai-aria-1.2-20230606/#combobox
[aria-dialog]: https://www.w3.org/TR/2023/REC-wai-aria-1.2-20230606/#dialog
[aria-active]: https://www.w3.org/TR/2023/REC-wai-aria-1.2-20230606/#aria-activedescendant
[html-aria]: https://www.w3.org/TR/2026/REC-html-aria-20260811/
[accname]: https://www.w3.org/TR/2018/REC-accname-1.1-20181218/
[wcag]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/
[wcag-conf]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#conformance-reqs
[target]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#target-size-minimum
[sc-label]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#label-in-name
[sc-value]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#name-role-value
[sc-status]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#status-messages
[sc-keys]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#keyboard
[sc-trap]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#no-keyboard-trap
[sc-drag]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#dragging-movements
[sc-error]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#error-identification
[sc-focus]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#focus-not-obscured-minimum
[sc-reflow]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#reflow
[sc-contrast]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#contrast-minimum
[apg]: https://www.w3.org/WAI/ARIA/apg/patterns/
[apg-status]: https://www.w3.org/WAI/ARIA/apg/about/introduction/
[apg-accordion]: https://www.w3.org/WAI/ARIA/apg/patterns/accordion/
[apg-combo]: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
[apg-list]: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
[apg-dialog]: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
[apg-tabs]: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
[apg-tree]: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
[apg-radio]: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
[apg-slider]: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
[apg-split]: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
[iso11]: https://www.iso.org/standard/63500.html
[iso110]: https://www.iso.org/standard/75258.html
[iso112]: https://www.iso.org/standard/87518.html
[iso125]: https://www.iso.org/standard/64839.html
[iso210]: https://www.iso.org/standard/77520.html
[ifml]: https://www.omg.org/spec/IFML/1.0
[dtcg]: https://www.designtokens.org/tr/2025.10/format/
[css]: https://www.w3.org/Style/CSS/current-work
[ant]: https://ant.design/docs/spec/introduce/
[material]: https://m3.material.io/
[apple]: https://developer.apple.com/design/human-interface-guidelines/
[fluent]: https://fluent2.microsoft.design/
[carbon]: https://carbondesignsystem.com/
[release]: https://github.com/Woodger-Inc/ant-design/tree/b691d62ea8969ee63b64bd775a6a705af3143edc
[previous-draft]: https://github.com/Woodger-Inc/ant-design/blob/73605a9d370885e8befab758154630b0734029cd/docs/standards/web-user-interfaces.md
[otp-revision]: https://github.com/Woodger-Inc/ant-design/tree/83c9fc20602b37d83e3d235f9377da571a146efd
[otp-cell]: https://github.com/Woodger-Inc/ant-design/blob/83c9fc20602b37d83e3d235f9377da571a146efd/src/lib/input/InputOTPCell.svelte
[otp-tests]: https://github.com/Woodger-Inc/ant-design/blob/83c9fc20602b37d83e3d235f9377da571a146efd/tests/browser/input/input-otp.spec.ts
[otp-revised]: https://github.com/Woodger-Inc/ant-design/blob/af2f7e3cb1966af5ccc9d95d5ed7dd0f2be17d7c/src/lib/input/InputOTPCell.svelte
[otp-revised-tests]: https://github.com/Woodger-Inc/ant-design/blob/af2f7e3cb1966af5ccc9d95d5ed7dd0f2be17d7c/tests/browser/input/input-otp.spec.ts
[upstream]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/docs/reference/ant-design-porting/upstream.md
[review]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/docs/reference/ant-design-porting/review-0.2.1.md
[verification]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/docs/reference/ant-design-porting/verification-0.2.1.md
[examples]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/fixtures/accessibility/Examples.svelte
[vite-fixture]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/vite.config.ts
[relationships]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/accessibility/relationships.spec.ts
[splitter-doc]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/docs/reference/components/splitter.md
[splitter-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/splitter/splitter.spec.ts
[splitter-fixture]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/fixtures/SplitterFixtures.svelte
[splitter-code]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/src/lib/splitter/SplitterBar.svelte
[palette-data]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/fixtures/ant-design-color-picker-short-page-source-reference.json
[palette-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/color-picker/color-picker-short-page.spec.ts
[anchor-navigation]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/anchor/anchor.spec.ts
[anchor-report]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/docs/reference/anchor-indicator-observation.md
[anchor-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/anchor/anchor-config.spec.ts
[clear-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/picker/date-picker-clear.spec.ts
[date-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/picker/date-picker.spec.ts
[editor-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/select/choice-editor-replacement.spec.ts
[path-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/cascader/cascader-path-identity.spec.ts
[week-year]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/picker/date-picker-week-year.spec.ts
[week-bounds]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/picker/date-picker-week-bounds.spec.ts
[time-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/picker/time-range-picker.spec.ts
[table-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/package/table/table-tree.ssr.test.ts
[upgrade]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/docs/reference/ant-design-porting/upgrade-6.7.3.md
[upload-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/src/lib/upload/upload-controller.engine.test.ts
[upload-doc]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/docs/reference/components/upload.md
[preview-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/upload/upload-preview-reactivity.spec.ts
[theme-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/src/lib/theme/theme-config.engine.test.ts
[modal-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/modal/modal-motion-hydration.spec.ts
[hydration-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/picker/generated-picker-hydration.spec.ts
[audit]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/docs/reference/accessibility.md
[contrast]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/accessibility/contrast.spec.ts
[keyboard-test]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/accessibility/keyboard.spec.ts
