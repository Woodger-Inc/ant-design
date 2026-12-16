**WOODGER INC.**

DRAFT ORGANIZATIONAL STANDARD

# WUIS 002

**Design tokens and theming — Requirements for value resolution, delivery and verification**

**Working Draft 0.1**

| Item | Specification |
| --- | --- |
| Series | Woodger User Interface Standard |
| Draft date | 2026-12-16 |
| Review status | For technical review |
| Approval status | Not approved |
| Effective date | Not set |
| Language | English |
| Supersedes | No previous edition |
| Reference implementation | [@woodger/antd 0.2.7][release], Svelte 5 |
| Subject of assessment | A token set, its resolution and delivery mechanisms, and specified consumers in a declared environment |

## Foreword

This working draft addresses a recurrent problem in design systems. A theme
inspection tool may report the intended colour while a detached dialog uses
another colour. Conversely, two different reported values may implement a
deliberate local override. An assessment needs the source, the scope and the
observation point before it can distinguish these cases.

The document is intended for authors of token sets, tools, component
libraries and applications, and for evaluators of those products. It draws
on comparisons of two implementations, controlled browser observations
and regression cases. An implementation examined here has no privileged
standing in an assessment.

[WUIS 001][wuis] identifies outcomes for interactive web controls. This
document specifies how to trace a presentation decision from an input to
its consumer. A finding about a value and a finding about the usability of
the control have separate subjects. Their evidence may be shared.

This proposal has no effective date and confers no certification. It does
not change the public contract of a released product. The [series
register](readme.md) records the scope and status of related documents.

Tables are numbered separately in the main text and in each annex. Figure
numbers continue through the annexes. Each diagram fits within 80 columns.
Its description and reference remain available when the diagram is collapsed.

## Contents

| Clause | Subject |
| --- | --- |
| [1](#1-scope) | Scope |
| [2](#2-normative-references) | Normative references |
| [3](#3-terms-and-definitions) | Terms and definitions |
| [4](#4-token-identity-and-values) | Token identity and values |
| [5](#5-resolution) | Resolution |
| [6](#6-scopes-and-delivery) | Scopes and delivery |
| [7](#7-rendered-results) | Rendered results |
| [8](#8-changes-and-lifetime) | Changes and lifetime |
| [9](#9-interchange) | Interchange |
| [10](#10-assessment-and-reporting) | Assessment and reporting |
| [Annex A](#annex-a) | Verification procedures (proposed normative) |
| [Annex B](#annex-b) | Technical evidence and reproduction (informative) |
| [Annex C](#annex-c) | Example assessment record (informative) |
| [Bibliography](#bibliography) | Supporting publications |

<details>
<summary>List of tables</summary>

- [Table 1 — Responsibility for each boundary](#table-1)
- [Table 2 — Applicability of requirements and procedures](#table-2)
- [Table 3 — References and extent of incorporation](#table-3)
- [Table 4 — Terms used in this document](#table-4)
- [Table 5 — Distinctions to preserve in a supported value domain](#table-5)
- [Table 6 — Evidence at successive colour boundaries](#table-6)
- [Table B.1 — Computed colours in both runs](#table-b-1)
- [Table B.2 — Height by transformation sequence, in execution order](#table-b-2)
- [Table B.3 — Consumer readings at initial delivery and after reset](#table-b-3)
- [Table B.4 — Estimated text contrast for the sampled status surfaces](#table-b-4)
- [Table B.5 — Targeted regression runs, 16 December 2026](#table-b-5)
- [Table C.1 — Observation T-01](#table-c-1)
- [Table C.2 — Removing and restoring an inline override](#table-c-2)

</details>

<details>
<summary>List of figures</summary>

- [Figure 1 — Observation points for a presentation decision](#figure-1)
- [Figure 2 — Loss of a path boundary during name conversion](#figure-2)
- [Figure 3 — Overrides on opposite sides of a derivation](#figure-3)
- [Figure 4 — Shared dependency and cyclic dependency](#figure-4)
- [Figure 5 — Two owners using one physical host](#figure-5)
- [Figure 6 — A complete transformation sequence and its extension](#figure-6)
- [Figure 7 — Supersession during a change of theme](#figure-7)
- [Figure 8 — Location of alias evaluation](#figure-8)
- [Figure 9 — The configuration change precedes the painted endpoint](#figure-9)

</details>

## 1 Scope

### 1.1 Subject matter

<a name="clause-1-1-1"></a>

**1.1.1** This document applies to named design decisions used to produce
presentation properties. An assessment shall identify the product, release,
token set, supported inputs, output representation and the consumer or
consumers to which its conclusions apply.

<a name="clause-1-1-2"></a>

**1.1.2** A tool assessment ends at an identified output, such as a generated
stylesheet. A rendering assessment includes the specified consuming elements
and surfaces. A claim about an output file shall not be extended to its
appearance in an unexamined application.

<a name="clause-1-1-3"></a>

**1.1.3** The document permits generated styles, direct property assignment,
runtime calculation and combinations of these mechanisms. No particular
palette, token hierarchy, programming language, exchange format, cache
strategy or rendering framework is prescribed.

### 1.2 Responsibilities

<a name="clause-1-2-1"></a>

**1.2.1** The report shall allocate the responsibilities in [Table 1](#table-1)
to the parties participating in the assessed path. One party may fulfil
several roles. A failure at a boundary shall be recorded even if its cause
cannot yet be assigned to one party.

<a name="table-1"></a>

*Table 1 — Responsibility for each boundary*

| Party | Information or behaviour supplied |
| --- | --- |
| Token author | Identity, type, purpose, supported values, permitted references and intended scope |
| Tool or resolver author | Selection, precedence, derivation, diagnostics and translation into the target representation |
| Library author | Binding from resolved values to components, states, surfaces and update points |
| Integrating party | Theme selection, permitted local overrides, loaded resources and host constraints |
| Evaluator | Independent expected outcomes, controlled inputs, observations, exclusions and limitations |

### 1.3 Applicability

<a name="clause-1-3-1"></a>

**1.3.1** The evaluator shall select the rows of [Table 2](#table-2)
that describe the declared path. The rows are cumulative. A facility
promised for that path remains applicable when it fails to operate.

<a name="table-2"></a>

*Table 2 — Applicability of requirements and procedures*

| Facility | Provisions | Procedures |
| --- | --- | --- |
| Every path | [4](#4-token-identity-and-values), [5](#5-resolution) and [10](#10-assessment-and-reporting) within their stated conditions | [A.1](#a1-identity-and-values), [A.2](#a2-dependencies-and-order) |
| Inheritance, local overrides or detached surfaces | [6.1](#61-inheritance-and-isolation) and [6.2](#62-detached-surfaces) | [A.3](#a3-nested-and-detached-consumers) |
| CSS delivery | [6.3](#63-css-delivery) | [A.4](#a4-css-substitution) |
| Rendered output | [7](#7-rendered-results) | [A.5](#a5-colour-and-geometry) |
| Reuse, live changes or resource ownership | [8.1](#81-reuse-and-invalidation) and [8.2](#82-live-changes-and-disposal) | [A.6](#a6-reuse-and-live-changes) |
| Server rendering, client activation or alternative stylesheet delivery paths | [8.3](#83-server-delivery-and-activation) | [A.7](#a7-delivery-and-activation) |
| Exchange of token data | [9](#9-interchange) | [A.8](#a8-interchange) |

<a name="clause-1-3-2"></a>

**1.3.2** An evaluator excluding a path shall state the reason. Untested
supported paths shall be reported separately from unsupported facilities.
A rendering assessment shall identify at least one consumer of each output
for which a rendered result is claimed.

## 2 Normative references

### 2.1 Editions and extent

<a name="clause-2-1-1"></a>

**2.1.1** The sources in [Table 3](#table-3) apply only to the identified
operation. The cited editions fix the basis of this draft. Their definitions,
conditions and exceptions apply with the cited provisions.

<a name="table-3"></a>

*Table 3 — References and extent of incorporation*

| Source | Applicable subject |
| --- | --- |
| [WUIS 001, Working Draft 0.1][wuis], revision of 16 December 2026 | Conflicts, observation boundaries and determinations in 2.3, 3.3, 4.3 and 4.4. For interactive web controls, the cited interaction requirements and reporting under Clause 13. |
| [CSS Cascading and Inheritance Level 4][cascade], W3C Candidate Recommendation Snapshot, 13 January 2022 | Value processing, cascade, defaulting and inheritance for the CSS facilities covered by that edition |
| [CSS Custom Properties for Cascading Variables Level 1][variables], W3C Candidate Recommendation Snapshot, 16 June 2022 | Sections 2 and 3 for unregistered custom properties, dependencies, substitution and invalid computed values |
| [Web Content Accessibility Guidelines 2.2][wcag], W3C Recommendation, 12 December 2024 | Applicable criteria 1.4.1, 1.4.3, 1.4.4, 1.4.10, 1.4.11, 1.4.12, 2.4.7, 2.4.11 and 2.5.8 for assessed web content, including their definitions and exceptions |
| Design Tokens Community Group, [Format][format], [Color][color] and [Resolver][resolver] modules, 2025.10 | Only the corresponding exchange facilities explicitly claimed under [9.2](#92-design-tokens-community-group-modules) |

<a name="clause-2-1-2"></a>

**2.1.2** The Design Tokens Community Group (DTCG) modules are Final
Community Group Reports of 28 October 2025. Their inclusion does not imply
W3C Recommendation status. A local name such as “token” or “resolver” alone
does not constitute an exchange claim.

### 2.2 Interpretation of overlapping requirements

<a name="clause-2-2-1"></a>

**2.2.1** The evaluator shall establish the result prescribed by the
applicable host mechanism before applying additional product guarantees.
For a facility outside the cited editions, the report shall identify the
applicable specification and edition, including any additional cascade or
property registration rules on which the result depends.

<a name="clause-2-2-2"></a>

**2.2.2** Where this draft requires a result beyond an external provision,
the evaluator shall record the additional finding against its WUIS number.
A difference from a reference implementation alone supplies no ground for
failure. A conflict affecting interpretation shall be handled under
[WUIS 001, 2.3](web-user-interfaces.md#23-conflicts-and-omissions).

## 3 Terms and definitions

### 3.1 Interpretation

<a name="clause-3-1-1"></a>

**3.1.1** Clauses 1 to 10 and [Annex A](#annex-a) constitute the proposed
normative text. Examples, figures, the foreword, [Annex B](#annex-b),
[Annex C](#annex-c) and the [bibliography](#bibliography) are informative.

<a name="clause-3-1-2"></a>

**3.1.2** **Shall** denotes a requirement, **shall not** a prohibition,
**should** a recommendation and **may** permission. A recommendation shall
be reported separately from a failed requirement.

### 3.2 Vocabulary

<a name="table-4"></a>

*Table 4 — Terms used in this document*

| Term | Meaning |
| --- | --- |
| Design token | An identified design decision with a value or a rule for obtaining one and a defined interpretation |
| Token identity | The information that distinguishes the decision from other decisions in the declared namespace |
| Alias | A reference to a value or part of a value identified elsewhere |
| Derivation | An operation that computes a result from one or more inputs |
| Theme | A selection of values, references and calculation rules for a declared set of conditions |
| Scope | The consumers and properties to which a selection applies |
| Consumer | A tool, configuration record, control, element or surface that uses a value |
| Binding | The rule connecting an identified token to a particular consumer property and state |
| Resolved value | The result at a specified resolution boundary, before subsequent delivery or host processing |
| Delivered value | The representation supplied to the next consumer, including an expression that still requires host evaluation |
| Effective result | The observable property or effect at the declared consumer after applicable host processing |
| Revision | An identity distinguishing the inputs and rules authorised to supply a given result |
| Detached surface | A surface rendered outside the physical subtree of the control whose interaction it serves |

### 3.3 Observation boundaries

<a name="clause-3-3-1"></a>

**3.3.1** Each comparison shall identify the state, scope, revision, stage
and interpretation of the value observed. Where several stages are combined,
the evaluator may use an equivalent observation at the exposed boundary.

<a name="clause-3-3-2"></a>

**3.3.2** A procedure shall distinguish initial delivery, externally
observable intermediate states and settled output under
[WUIS 001, 3.3](web-user-interfaces.md#33-observation-boundaries). A finite
transition may produce intermediate values. Its endpoint shall be examined
after completion or replacement by a later authorised revision.

<a name="figure-1"></a>

<details open>
<summary>Figure 1 — Observation points for a presentation decision</summary>

```text
  Token set + inputs
          |
          v
    [Resolution] ----> value exposed by a tool or application
          |
          v
     [Delivery] -----> generated rule, variable or property
          |
          v
  [Host processing] <- cascade, inheritance, environment, state
          |
          v
      [Consumer] ----> used geometry, surface, text or motion
```

</details>

Values at successive points may differ by design. A local CSS declaration,
for example, can change the surface while the source value remains constant.
The comparison applies at the boundary identified under [3.3.1](#clause-3-3-1).

## 4 Token identity and values

### 4.1 Names and target identifiers

<a name="clause-4-1-1"></a>

**4.1.1** The token author shall specify the namespace, permitted names,
case sensitivity, treatment of path segments and any equivalence rules.
The resolver shall distinguish all identities that the declared model
treats as different, including equal values attached to different roles.

<a name="clause-4-1-2"></a>

**4.1.2** A transformation into a target naming system shall preserve the
distinctions needed by its consumers. Where two independently assignable
tokens would acquire one target identifier in the same scope, the tool
shall disambiguate them or report the collision before publishing the
ambiguous binding.

<a name="clause-4-1-3"></a>

**4.1.3** A documented synonym may share a binding with its target.
Equal current values alone shall not establish a synonym.

<a name="figure-2"></a>

<details open>
<summary>Figure 2 — Loss of a path boundary during name conversion</summary>

```text
  Path segments                 Naive target          Result
  ["a-b", "c"] ----------+
                         +----> --a-b-c ------------> collision
  ["a", "b-c"] ----------+
```

</details>

Joining path segments with a hyphen loses the distinction in this example.
The two paths must remain independently assignable if both are supported.
See [4.1.2](#clause-4-1-2).

### 4.2 Types, units and absence

<a name="clause-4-2-1"></a>

**4.2.1** Each binding shall specify its accepted value domain, units,
range and interpretation at the point of use. The declaration may refer
to a host grammar. A duration and a dimension with the same magnitude
shall retain their respective interpretations.

<a name="clause-4-2-2"></a>

**4.2.2** The implementation shall distinguish an omitted setting from
every permitted explicit value. It shall specify the treatment of an
explicit reset, an empty value and an unsupported representation when
these cases can be supplied.

<a name="table-5"></a>

*Table 5 — Distinctions to preserve in a supported value domain*

| Input | Observation |
| --- | --- |
| Absent field | The declared inheritance or default rule applies. |
| Zero duration | A permitted zero does not select the inherited nonzero duration. |
| Boolean false | A permitted false setting survives an inherited true setting. |
| Transparent colour | Its alpha is retained through the declared conversion. |
| Empty string | The declared empty-value or invalid-input rule applies. |
| Explicit reset | Only the settings identified by the reset contract are reset. |

<a name="clause-4-2-3"></a>

**4.2.3** Conversion shall preserve the declared precision and reference
basis. Relative units shall be evaluated with the applicable context of
the consumer unless the contract explicitly fixes another reference.
The report shall identify the stage of any rounding and the permitted
tolerance before the comparison.

### 4.3 Invalid input

<a name="clause-4-3-1"></a>

**4.3.1** The responsible boundary shall identify unsupported values,
unresolved dependencies and incompatible bindings. Its declared handling
shall distinguish rejection, retention of a previous result and use of
a fallback. A rejected result shall not be reported as a successful update.

<a name="clause-4-3-2"></a>

**4.3.2** A diagnostic shall identify the affected token or binding, the
stage and the reason to the responsible party. A tool may report several
dependants through one identified cause. A visual fallback alone does
not demonstrate that the intended value was supplied.

## 5 Resolution

### 5.1 Sources and precedence

<a name="clause-5-1-1"></a>

**5.1.1** The resolver author shall declare the sources of a setting,
their order of application and the rule for resolving a conflict at the
same level. A condition affecting that order shall be part of the
declaration. A theme-wide default and a component-local override shall
be distinguishable in the test inputs.

<a name="clause-5-1-2"></a>

**5.1.2** The declaration shall identify whether an override is applied
before derivation, after derivation or at the consuming property. It shall
state which related values, if any, are recalculated. Removing an override
shall expose the result for the remaining current inputs.

<a name="clause-5-1-3"></a>

**5.1.3** Selection by independent dimensions, such as colour scheme and
density, shall preserve the effect of each selected dimension on its
declared properties. A combined rule may take priority where the combination
and its precedence are specified.

<a name="figure-3"></a>

<details open>
<summary>Figure 3 — Overrides on opposite sides of a derivation</summary>

```text
  Base 8 -- replace by 12 --> derive twice the base --> output 24

  Base 8 -------------------> derive twice the base --> output 16
                                                            |
                                                   replace output by 12
                                                            |
                                                            v
                                                           12
```

</details>

Replacing an input and replacing a result produce different values even
though the same override number is supplied. The binding determines which
outcome is expected under [5.1.2](#clause-5-1-2).

### 5.2 References and dependencies

<a name="clause-5-2-1"></a>

**5.2.1** The resolver shall specify the scope and stage at which a reference
is bound. A reference resolved at the point of definition and a reference
evaluated at each consumer shall be tested according to their respective
contracts. An override of the target shall affect every current dependant
whose binding requires the new value.

<a name="clause-5-2-2"></a>

**5.2.2** An unresolved reference shall be distinguished from a valid
reference to a value equal to the fallback. The evaluator shall change the
target to a second permitted value to distinguish these cases where the
first observation is ambiguous.

<a name="clause-5-2-3"></a>

**5.2.3** A resolution path shall terminate for a missing target, a
self-reference or a cycle. The applicable reference rules shall determine
which values are invalid. An implementation shall not publish a partial
traversal as a valid resolution of a cycle.

<a name="clause-5-2-4"></a>

**5.2.4** On correction of a supported live input, affected dependants
shall be evaluated against the corrected state. Retaining an earlier error
as the current result solely because the identity of the reference is
unchanged constitutes a failure.

<a name="figure-4"></a>

<details open>
<summary>Figure 4 — Shared dependency and cyclic dependency</summary>

```text
  action.fill ----> accent <---- link.text      A ----> B
                                                ^       |
  Both paths reach one value.                   |       v
                                                +------ C
```

</details>

Two visits to a shared target can be valid. Following the active path
from A reaches A again before a value has been obtained. The cases exercise
[5.2.1](#clause-5-2-1) and [5.2.3](#clause-5-2-3).

### 5.3 Ordered transformations

<a name="clause-5-3-1"></a>

**5.3.1** For each ordered transformation the contract shall state the
initial input, the inputs available at each step, the interpretation of a
repeated step and the outcome for an empty sequence. An absent sequence
and a supplied empty sequence may select different policies.

<a name="clause-5-3-2"></a>

**5.3.2** The result shall be equivalent to executing the declared operations
in their specified order. The evaluator shall include non-commuting
operations where permitted. Equal output for one seed does not establish
that the order was respected for another seed.

<a name="clause-5-3-3"></a>

**5.3.3** Where a component recalculates derived values locally, its
calculation shall use the declared local inputs. A component-local calculation
shall not modify the effective inputs of its parent or a sibling outside
its scope.

## 6 Scopes and delivery

### 6.1 Inheritance and isolation

<a name="clause-6-1-1"></a>

**6.1.1** The implementation shall identify the source of inherited values
and the properties inherited across each supported boundary. A local
replacement shall affect only the declared consumers. An unrelated root
shall retain its own effective values.

<a name="clause-6-1-2"></a>

**6.1.2** A reset shall identify separately the treatment of design values,
component settings and delivery metadata. Retaining a namespace or a
stylesheet registration policy across a reset does not by itself establish
that a design value was inherited.

<a name="clause-6-1-3"></a>

**6.1.3** Where two consumers use the same local key, prefix or generated
class, their results shall remain distinguishable whenever the supported
scope rules require different results. If shared identifiers are reserved
for intentionally shared settings, the restriction shall be declared.

### 6.2 Detached surfaces

<a name="clause-6-2-1"></a>

**6.2.1** The integrating party shall identify the theme source for each
surface, including a surface created outside a component tree. Where there
is no invoking control, the declaration shall identify the application
default or explicit context used to create the surface.

<a name="clause-6-2-2"></a>

**6.2.2** A change of physical host alone shall not change a binding
assigned to the logical owner. A surface using a separately declared
theme shall receive that theme. For interactive web controls the effective
theme of the task remains subject to [WUIS 001, 8.6.2](web-user-interfaces.md#clause-8-6-2).

<a name="clause-6-2-3"></a>

**6.2.3** A surface shall follow its declared update policy while open.
For a live binding, a later opening and a surface already open shall both
reflect the current revision after settlement. A captured binding shall
identify when capture takes place and when that capture expires.

<a name="figure-5"></a>

<details open>
<summary>Figure 5 — Two owners using one physical host</summary>

```text
  Logical owners                    Shared document host
  +--------------------+            +-------------------------+
  | Root A, dark       |----------->| Dialog A, dark          |
  |   Local red accent |----------->|   Action A, red         |
  +--------------------+            |                         |
  +--------------------+            |                         |
  | Root B, light      |----------->| Dialog B, light         |
  |   Blue accent      |----------->|   Action B, blue        |
  +--------------------+            +-------------------------+
```

</details>

Closing A leaves B and its bindings in use. Host identity alone cannot
select the correct values in this example. See [6.2.1](#clause-6-2-1)
and [6.2.2](#clause-6-2-2).

### 6.3 CSS delivery

<a name="clause-6-3-1"></a>

**6.3.1** For CSS delivery the evaluator shall identify the declaration
that applies, the element where any custom property is computed and the
property that consumes it. The evaluator shall compare the computed or
used result of the consuming property with the expected result for the
same state. Reading a declaration on an ancestor alone is insufficient.

<a name="clause-6-3-2"></a>

**6.3.2** A claim that two delivery mechanisms are equivalent shall identify
the properties, contexts and states included. The same observations shall
be made under each mechanism. Different serialisations of an equivalent
value are permitted unless the serialisation itself is part of the contract.

<a name="clause-6-3-3"></a>

**6.3.3** For an unregistered custom property the evaluator shall distinguish
a missing or guaranteed-invalid value from a substituted value that is
invalid for the receiving property. A fallback in `var()` shall be assessed
under [CSS Custom Properties, Sections 2 and 3][variables]. The values
observed in [B.2](#b2-css-reference-cases) illustrate this distinction.

<a name="clause-6-3-4"></a>

**6.3.4** Where supported application styles take precedence, the evaluator
shall record that source separately. A local CSS override need not change
the value reported by a configuration API. Removal of the override shall
restore the result of the current cascade.

## 7 Rendered results

### 7.1 Colour and contrast

<a name="clause-7-1-1"></a>

**7.1.1** For every colour role examined, the assessment shall identify
the corresponding foreground, adjacent surface, state and applicable
criterion. It shall include a contrasting alternate theme where supported.
Separate semantic roles that happen to share a colour shall remain
independently testable.

<a name="clause-7-1-2"></a>

**7.1.2** A colour conversion shall account for the source and target colour
spaces, alpha and the declared treatment of out-of-gamut values. A comparison
of encoded channel numbers alone shall not be used across different colour
spaces. A fallback representation shall be evaluated on the path that uses it.

<a name="clause-7-1-3"></a>

**7.1.3** A web contrast finding shall follow [WUIS 001, 10.1](web-user-interfaces.md#101-contrast-in-the-rendered-context)
and the applicable [WCAG 2.2][wcag] criterion. The evaluator shall record the
effective backdrop, opacity and compositing assumptions. An indeterminate
backdrop requires further examination. A limit shall be applied before
rounding the reported ratio.

<a name="clause-7-1-4"></a>

**7.1.4** A switch of theme shall preserve the means of identifying a
required state independently of colour under
[WUIS 001, 5.4.1](web-user-interfaces.md#clause-5-4-1). A passing text
contrast result alone cannot establish that a state is distinguishable.

<a name="table-6"></a>

*Table 6 — Evidence at successive colour boundaries*

| Claim | Observation needed |
| --- | --- |
| Two presets provide the same status background | Resolve the named role in both configurations, including its alpha and colour space. |
| Two controls receive that background | Inspect the consuming property in the specified state and scope of each control. |
| The text meets the applicable minimum | Establish the effective foreground and background at the text, the text category and any applicable exception. |
| The status remains identifiable | Operate the control and inspect the additional cue or programmatically available state required for that task. |

### 7.2 Typography, geometry and movement

<a name="clause-7-2-1"></a>

**7.2.1** A change of type scale, density, spacing, border or direction
shall preserve the applicable text, layout, focus and pointer outcomes in
[WUIS 001, Clause 10](web-user-interfaces.md#10-presentation-and-geometry).
The evaluator shall examine the actual actionable area and focused target.
The configured dimensions of an icon alone are insufficient.

<a name="clause-7-2-2"></a>

**7.2.2** A measurement used to position a dependent element shall be
updated when an effective theme change invalidates it. The comparison
shall use the same coordinate system for the reference and the dependent
element. The procedure shall include an already open surface where supported.

<a name="clause-7-2-3"></a>

**7.2.3** For a configurable transition, the author shall specify the
interpretation of zero duration and any supported user preference.
When the chosen policy suppresses movement, completion shall not depend
on an event that occurs only during an animation.

<a name="clause-7-2-4"></a>

**7.2.4** Where the host substitutes colours, fonts or motion settings,
the evaluator shall record the active host policy and examine the resulting
task. A reference colour equality check under a different policy shall not
substitute for that assessment.

## 8 Changes and lifetime

### 8.1 Reuse and invalidation

<a name="clause-8-1-1"></a>

**8.1.1** Reuse of a result shall be observationally equivalent to a
fresh calculation for the same effective inputs. A particular data
structure, number of cache entries or cache hit is not required.

<a name="clause-8-1-2"></a>

**8.1.2** An evaluator shall vary each material input to a reused result,
including the order and length of a transformation sequence where relevant.
A repeated function, a shorter sequence and an extended sequence shall be
distinguished when their results differ. The underlying interaction rule
is [WUIS 001, 12.2.4](web-user-interfaces.md#clause-12-2-4).

<a name="clause-8-1-3"></a>

**8.1.3** Removal of a stored result shall not invalidate the independent
result of another live consumer. An implementation may recompute either
result. The value and its scope shall remain correct after recomputation.

<a name="figure-6"></a>

<details open>
<summary>Figure 6 — A complete transformation sequence and its extension</summary>

```text
  Input 32
     |
     v
  A (+4) ----> endpoint [A] = 36
     |
     v
  B (x2) ----> endpoint [A, B] = 72
```

</details>

The first step is both a complete calculation and part of a longer one.
Eviction of the shorter result leaves the longer result subject to its
own contract. See [8.1.3](#clause-8-1-3).

### 8.2 Live changes and disposal

<a name="clause-8-2-1"></a>

**8.2.1** The author shall identify the point at which a new theme becomes
authoritative and the facilities which follow it. On settlement, all live
bindings affected by the change shall represent the authorised revision,
subject to their declared local overrides.

<a name="clause-8-2-2"></a>

**8.2.2** A delayed calculation, stylesheet load or callback shall be
checked against the effective owner and revision before publication. A
completion for a superseded selection shall not replace a later selection
or present an obsolete failure as current. See
[WUIS 001, 11.1](web-user-interfaces.md#111-authority-to-publish).

<a name="clause-8-2-3"></a>

**8.2.3** A presentation-only change shall preserve the interaction under
[WUIS 001, 6.5](web-user-interfaces.md#65-replacement-during-interaction).
The evaluator shall observe the draft, selection, focus destination and
public events that are relevant to the task. An incidental commitment,
dismissal or loss of a pending edit constitutes a failure.

<a name="clause-8-2-4"></a>

**8.2.4** When a consumer is removed, its registrations shall cease to
affect unrelated or replacement consumers. Owned resources shall be
released under the declared lifetime policy. Shared resources may remain
available to other owners. Remaining entries in a bounded cache alone
do not establish a failure.

<a name="figure-7"></a>

<details open>
<summary>Figure 7 — Supersession during a change of theme</summary>

```text
  Time ------------------------------------------------------------>

  Selected       A          B
  Load           start A    start B     finish B          finish A
  Authority      A          B           B                 B
  Publication                           apply B           discard A
```

</details>

The completion of A is later in time and earlier in authority. The final
selection is B. A stale error for A has the same limitation under
[8.2.2](#clause-8-2-2).

### 8.3 Server delivery and activation

<a name="clause-8-3-1"></a>

**8.3.1** For server-rendered output the declaration shall identify the
inputs available at the server, the resources delivered with the initial
response and any decision deferred until client activation. Request-local
values shall not be supplied to another request through shared mutable
state.

<a name="clause-8-3-2"></a>

**8.3.2** Where server and client receive equivalent inputs, the effective
bindings shall agree at corresponding observation points. Equality of
generated class names is required only if the delivery contract depends
upon those names. A reference to an unavailable rule does not establish
delivery.

<a name="clause-8-3-3"></a>

**8.3.3** A supported difference in client inputs shall follow the declared
reconciliation policy. The evaluator shall examine the state before
activation, the change and the settled result separately. A later correction
shall not conceal an earlier observable failure. Supported interaction during
activation remains subject to [WUIS 001, 12.1](web-user-interfaces.md#121-initial-rendering-and-activation).

<a name="clause-8-3-4"></a>

**8.3.4** Where the implementation supports both prebuilt and generated
styles, the declaration shall identify which settings are fixed at build
time, captured at registration or evaluated on each update. Each path
shall be tested with the resources required by its declared configuration.

## 9 Interchange

### 9.1 Transfer of decisions

<a name="clause-9-1-1"></a>

**9.1.1** A producer or importer shall identify its accepted format,
version, supported types and treatment of unsupported features. It shall
distinguish a transfer of editable references from delivery of resolved
values for a fixed selection.

<a name="clause-9-1-2"></a>

**9.1.2** For a claimed round trip the evaluator shall compare identities,
types, units, values and each relationship within the claim. Where editable
references are promised, changing a target after reimport shall update the
corresponding dependants. Equality at the original selection alone is
insufficient.

<a name="clause-9-1-3"></a>

**9.1.3** An unsupported conversion shall be identified before a consumer
relies on the affected output as an equivalent representation. A documented
lossy export may be assessed for its narrower declared use. Its report
shall identify the information no longer recoverable.

### 9.2 Design Tokens Community Group modules

<a name="clause-9-2-1"></a>

**9.2.1** For a declared [Format 2025.10][format] operation, the author
shall identify the relevant facilities of that edition. The evaluator
shall exercise the claimed token and group types, name handling, references,
inheritance and error conditions. A product-specific flattening convention
shall not silently change the interpretation of a source reference.

<a name="clause-9-2-2"></a>

**9.2.2** For a declared [Color 2025.10][color] operation, the evaluator
shall include an explicit alpha, an omitted alpha and a supported non-default
colour space where available. The exchange result and any target fallback
shall be examined separately under [7.1.2](#clause-7-1-2).

<a name="clause-9-2-3"></a>

**9.2.3** For a declared [Resolver 2025.10][resolver] operation, selection
and ordering shall follow that module, including Section 6.2. The evaluator
shall exercise a conflicting assignment and a change of modifier context.
A host application's later CSS override is outside that resolution step.

<a name="clause-9-2-4"></a>

**9.2.4** A finding shall identify the modules and operations examined.
A successful import of one token type shall not be reported as full
conformance to a module or to all three modules.

## 10 Assessment and reporting

### 10.1 Test design

<a name="clause-10-1-1"></a>

**10.1.1** The evaluator shall define the expected result before observing
the candidate. Suitable bases include an independently calculated value,
a declared precedence rule and a separately established host result. A
value copied solely from the candidate shall not serve as its own oracle.

<a name="clause-10-1-2"></a>

**10.1.2** The evaluator shall apply the relevant procedures in
[Annex A](#annex-a) and add observations for any remaining applicable
provision. For an equivalence claim, the report shall identify the common
inputs and each permitted difference. A reduced set of combinations shall
include its rationale and remaining uncertainty.

<a name="clause-10-1-3"></a>

**10.1.3** A rendering comparison shall control the configuration, state,
host styling, viewport, scale, loaded fonts, content and observation time
where they affect the result. Where a difference is intentional, change
one factor at a time or record the factors that cannot be separated.

### 10.2 Findings

<a name="clause-10-2-1"></a>

**10.2.1** The evaluator shall record the identified edition, unit, build,
environment, procedure, expectation, observation, evidence location and
determination for each applicable provision. For web interaction, apply the
reporting requirements of [WUIS 001, Clause 13](web-user-interfaces.md#13-verification-and-reporting).

<a name="clause-10-2-2"></a>

**10.2.2** Determinations and their aggregation shall follow
[WUIS 001, 4.3](web-user-interfaces.md#43-determinations) and
[4.4](web-user-interfaces.md#44-aggregation). A missing measurement
shall remain unresolved. A failed contrast measurement and a correct
token lookup can coexist in the same record.

<a name="clause-10-2-3"></a>

**10.2.3** A finding shall identify the first evidenced boundary at which
the result differs from the declared outcome. If that boundary cannot be
isolated, the report shall identify the observations still needed. A failure
at the consumer shall remain recorded during investigation.

<a name="clause-10-2-4"></a>

**10.2.4** Where one observation supports findings under several documents,
the evaluator shall cite each affected provision and use one evidence
identifier. The number of failed provisions shall be distinguished from
the number of observed incidents.

<a name="clause-10-2-5"></a>

**10.2.5** A report shall state the limits of its claim. Results for an
individual binding, token set or rendered example do not establish product
certification or conformance of a complete web application.

<a name="annex-a"></a>

## Annex A (proposed normative) — Verification procedures

These procedures apply within the facility boundaries in [Table 2](#table-2).
Where a step depends on an unsupported facility, the evaluator shall record
the exclusion under [1.3.2](#clause-1-3-2) and carry out the remaining steps.
Equivalent values and controls may be substituted where the distinguishing
conditions are retained. The numerical examples specify test inputs only.

### A.1 Identity and values

**Applicable provisions** — [4.1](#41-names-and-target-identifiers),
[4.2](#42-types-units-and-absence) and [4.3](#43-invalid-input).

1. Choose two independent tokens with the same initial value. Where the
   naming system allows it, use paths that would collide after conversion.
2. Change the first token alone and then the second. Observe the resolved
   identities, the delivered names and each bound consumer.
3. Exercise the supported cases in [Table 5](#table-5), including replacement
   of an inherited nonzero value by zero. Supply an incompatible unit.
4. Record any rejected input, fallback and diagnostic. Restore a valid value.

**Acceptance criterion** — Each change reaches only the intended binding.
Values retain their stated meaning. An ambiguous or invalid input follows
the disclosed error policy and recovery yields the current valid result.

### A.2 Dependencies and order

**Applicable provisions** — [5.1](#51-sources-and-precedence),
[5.2](#52-references-and-dependencies) and [5.3](#53-ordered-transformations).

1. Set a base value, override it before derivation and repeat with a final
   override. Record the derived value and the effect of removal in each case.
2. Bind two decisions to one target. Change that target, introduce a missing
   target and then restore it. Where the input model permits cycles, test a
   self-reference and a cycle involving several references.
3. For an ordered calculation, select transformations whose order affects
   the result. Compare the longer sequence, its prefix, the reversed sequence
   and a repeated step. Exercise the empty sequence and absence separately.
4. Repeat in a component scope with an independently observed sibling.

**Acceptance criterion** — Resolution terminates, each supported case
matches the declared order and binding time, and a failure cannot be
mistaken for a successful resolution. Changes stay within their scope.

### A.3 Nested and detached consumers

**Applicable provisions** — [6.1](#61-inheritance-and-isolation) and
[6.2](#62-detached-surfaces).

1. Create two roots with distinct colours and sizes. Within one root
   override only the colour. Retain an unmodified sibling.
2. Open a surface from each root into the same physical container. Where
   the contract permits only one open surface, exercise successive openings
   in both orders. Compare the surface, heading and primary action with
   the expected local bindings.
3. While a surface is open, change the parent size and the local colour.
   Inspect the open surface, then dismiss and reopen it. Exercise a reset
   and remove the local override.
4. Remove one root and operate the other. Exercise a separately invoked
   application surface if that facility is supplied.

**Acceptance criterion** — Each observation follows its assigned source
and capture policy. The reset affects the declared fields. Neither the
mounting order nor removal of another owner changes a surviving binding.

### A.4 CSS substitution

**Applicable provisions** — [6.3](#63-css-delivery).

1. Record the configuration value, the custom property at the declaring
   and consuming elements, and the computed receiving property.
2. Override the referenced property below the declaration of an alias.
   Repeat with the alias declared at the consuming element.
3. Compare a missing custom property, a cycle, a valid value of an
   incompatible type and a valid value of the required type. Use an
   identifiable fallback and a different inherited value.
4. Add and remove a permitted inline override. Repeat on each delivery
   path for which equivalence is claimed.

**Acceptance criterion** — The result follows the applicable cascade and
substitution rules and the declared binding at the consuming element.
Differences from the configuration value have an identified cause.

### A.5 Colour and geometry

**Applicable provisions** — [7.1](#71-colour-and-contrast) and
[7.2](#72-typography-geometry-and-movement).

1. Select a text role, a non-text indicator, a status and an actionable
   target as applicable. Record each relevant state in the supported themes.
2. Establish the adjacent surface and compositing path. Measure contrast
   before rounding. Examine the additional cue for the status and the focus
   indication separately.
3. Change density, text scale and spacing. Use translated text and a
   detached surface where supported. Compare the measured indicator,
   operative target, available content and keyboard destination.
4. Request a zero duration and any supported reduced-motion setting.
   Record the terminal state and completion count for each action.

**Acceptance criterion** — Applicable visual and interaction requirements
hold under each tested condition. A suppressed animation cannot leave an
action incomplete. Unknown visual conditions remain unresolved.

### A.6 Reuse and live changes

**Applicable provisions** — [8.1](#81-reuse-and-invalidation) and
[8.2](#82-live-changes-and-disposal).

1. Establish independent expected results for the calculations in
   [A.2](#a2-dependencies-and-order). Alternate a sequence with its prefix.
   Introduce other configurations and revisit both. If eviction is claimed,
   supply evidence that it occurred.
2. Focus an editor with an uncommitted draft and a non-empty selection.
   Change theme, prefix or density. Record the active element, selection,
   draft, accepted value and event log at each boundary.
3. Where updates can be delayed, initiate A and then B, complete B first
   and deliver A. Repeat with A failing. Remove the owner before completion
   and reuse its key in a new instance.
4. Record outstanding registrations before and after releasing the last
   owner. Distinguish shared resources from obsolete registrations.

**Acceptance criterion** — Reused results agree with the independent
expectations. Each update respects the authority and lifetime of its owner.
The edit survives presentation-only changes without an extra commitment.

### A.7 Delivery and activation

**Applicable provisions** — [8.3](#83-server-delivery-and-activation).

1. Render distinct configurations in the same server process in both
   orders. Interleave requests if supported. Retain the response bodies
   and the rules on which they depend.
2. Load the declared resources and examine the initial output before
   client activation. Perform a supported edit before activation.
3. Activate with equivalent inputs. Repeat with a documented client-only
   preference. Compare the bindings, edit, focus and registration counts.
4. Repeat under each supported prebuilt and generated stylesheet policy,
   including a non-default namespace if supported.

**Acceptance criterion** — Responses remain isolated. Every binding
required at a given stage is available at that stage. Reconciliation
preserves the supported edit and produces the declared settled result.

### A.8 Interchange

**Applicable provisions** — [9.1](#91-transfer-of-decisions) and
[9.2](#92-design-tokens-community-group-modules) where claimed.

1. Identify the format, module editions and features under assessment.
   Retain the original source, selected contexts and exported result.
2. Transfer a typed value, an alias, a relative dimension and a colour
   with alpha where supported. Include an unsupported feature.
3. Reimport an editable export. Compare the relationship after changing
   the referenced target. Compare a fixed export under the original
   selection. Examine any stated limitations on further editing.
4. For a resolver, reverse two conflicting sources and change a modifier
   selection. Compare with the expected assignments for the declared order.

**Acceptance criterion** — The supported information survives to the
extent claimed. A fixed export can be reproduced for its stated selection.
An unsupported conversion is identified, and a loss of editability is
disclosed where applicable.

<a name="annex-b"></a>

## Annex B (informative) — Technical evidence and reproduction

### B.1 Conditions and limits

The observations were made on 16 December 2026. The [reference release][release]
is `@woodger/antd 0.2.7`, revision
`b691d62ea8969ee63b64bd775a6a705af3143edc`. The examined source, tests,
tools and dependency manifests matched that revision. Direct browser
observations used Fedora Linux 44, Node.js 24.22.3, Svelte 5.60.2,
Playwright 1.66.0 and system Chromium 159.0.8154.58 in headless mode.
The viewport was 1280 by 720 CSS pixels, at default zoom and device scale
factor 1, with locale `ru-RU`, time zone UTC and a light host colour scheme.

The CSS, scope and status observations below used two fresh browser contexts.
The static calculation comparison used a separate server-side harness.
[Table B.5](#table-b-5) records existing regression assertions run for this
draft. Repetition of a measurement by the same evaluator does not establish
agreement between independent evaluators.

### B.2 CSS reference cases

The following example isolates the host rules from any component library.
Load it in a standards-mode document with no additional author styles.
Read `getComputedStyle(element).color` on each span.

```html
<style>
  #p {
    --brand: #123456;
    --alias: var(--brand);
    color: #333;
  }

  #p span {
    --brand: #abcdef;
    color: var(--alias);
  }

  #p #b {
    --alias: var(--brand);
  }

  #p #c {
    --bad: 4px;
    color: var(--bad, #ff00ff);
  }

  #p #d {
    --one: var(--two);
    --two: var(--one);
    color: var(--one, #ff00ff);
  }

  #p #e {
    color: var(--absent, #ff00ff);
  }
</style>

<div id="p">
  <span id="a">A</span>
  <span id="b">B</span>
  <span id="c">C</span>
  <span id="d">D</span>
  <span id="e">E</span>
</div>
```

<a name="table-b-1"></a>

*Table B.1 — Computed colours in both runs*

| Element | Computed colour | Explanation under [CSS Custom Properties][variables] |
| --- | --- | --- |
| A | `rgb(18, 52, 86)` | The inherited alias was computed on the parent. |
| B | `rgb(171, 205, 239)` | The local alias was computed against the local brand. |
| C | `rgb(51, 51, 51)` | Substitution supplies a length. The resulting colour declaration is invalid at computed-value time and the element inherits its colour. |
| D | `rgb(255, 0, 255)` | The cycle makes the referenced custom property invalid. The fallback in the consuming expression supplies the colour. |
| E | `rgb(255, 0, 255)` | The custom property is absent. The same fallback applies as in D. |

The colour alone cannot distinguish D from E. The declarations establish
the cause. In C the custom property exists and supplies a value, so the
fallback in the expression does not remedy the invalid colour.

<a name="figure-8"></a>

<details open>
<summary>Figure 8 — Location of alias evaluation</summary>

```text
  Parent: brand = #123456     alias resolves to #123456
                |                        |
                v                        v
  A: brand = #abcdef          inherited alias = #123456
  B: brand = #abcdef -------> local alias     = #abcdef
```

</details>

Changing the local brand alone leaves A with the parent's resolved value.
A promise that every alias follows a local override would require another
binding at A. See [5.2.1](#clause-5-2-1) and [6.3.1](#clause-6-3-1).

### B.3 Transformation order and shared prefixes

The initial control height was 32. Transformation A adds 4. Transformation
B doubles the previous height. In each operation the absent previous map
is the default map for the original seed. No explicit height override was
applied after derivation.

```js
function A(seed, previous = theme.defaultAlgorithm(seed)) {
  return { ...previous, controlHeight: previous.controlHeight + 4 };
}

function B(seed, previous = theme.defaultAlgorithm(seed)) {
  return { ...previous, controlHeight: previous.controlHeight * 2 };
}
```

Use each implementation's own theme object. For the static observations,
read `theme.getDesignToken({ algorithm }).controlHeight`. For the Svelte
configuration observation, use the [configuration engine][config-engine]
and read `createDesignTokenState({ ...defaultThemeConfig, algorithm }).token.controlHeight`
with the same algorithm array. The [verified loader][loader] supplied Ant Design
React 6.7.4 through its current reference and server context. The Svelte
modules were evaluated with Vite's server module loader.

<a name="table-b-2"></a>

*Table B.2 — Height by transformation sequence, in execution order*

| Sequence | Independent calculation | React static | Svelte static | Svelte configuration |
| --- | --- | ---: | ---: | ---: |
| A, B | (32 + 4) × 2 | 72 | 72 | 72 |
| A | 32 + 4 | 36 | 36 | 36 |
| B, A | 32 × 2 + 4 | 68 | 68 | 68 |
| A, A | 32 + 4 + 4 | 40 | 40 | 40 |
| A, B revisited | (32 + 4) × 2 | 72 | 72 | 72 |

Two successive runs produced the same sequence. These are numeric results
before CSS delivery. They demonstrate order sensitivity and repeatability
for these inputs. They supply no evidence of eviction by themselves.

A separate [configuration regression][config-tests] registers a longer
chain, inserts its prefix and introduces 25 other transformations while
revisiting the longer chain. The shorter entry is replaced and the longer
one retains its identity. Object identity is a test of this implementation.
The portable requirement is the result in [8.1.3](#clause-8-1-3).

### B.4 Scope, cascade and settlement

Load the [theme context fixture][context-fixture] at `/?fixture=theme-context`.
At each named consumer read the primary output, the computed
`--ant-color-primary` value and the primary button's computed background
and height. Leave the algorithm at its default. Clear the checkbox labelled
“Child inherits source tokens” and repeat after the finite transitions
on the reset button finish.

<a name="table-b-3"></a>

*Table B.3 — Consumer readings at initial delivery and after reset*

| Consumer | Configuration value | CSS custom property | Button background | Height |
| --- | --- | --- | --- | --- |
| Root | `#189cff` | `#189cff` | `rgb(24, 156, 255)` | 40 px |
| Inheriting child | `#189cff` | `#189cff` | `rgb(24, 156, 255)` | 40 px |
| Local colour | `#f5222d` | `#f5222d` | `rgb(245, 34, 45)` | 40 px |
| Inline CSS override | `#123456` | `#abcdef` | `rgb(171, 205, 239)` | 40 px |
| Reset child before the change | `#189cff` | `#189cff` | `rgb(24, 156, 255)` | 40 px |
| Reset child after the change | `#1677ff` | `#1677ff` | `rgb(22, 104, 220)` | 32 px |
| Outside the root | `#1677ff` | `#1677ff` | `rgb(22, 104, 220)` | 32 px |

Only the reset child changed. Its local 18 px font size survived. The
configuration value and the button background outside the root differ
because the [theme rules][theme-css] assign the default action fill
`#1668dc` separately from the primary seed. The [button rules][button-css]
consume that fill. The [context assertions][context-tests] cover both
paths. Equality between an arbitrary global token and a component
background is an unsuitable general criterion.

In an initial pair of runs, sampling as soon as the configuration output
changed yielded `rgb(24, 155, 255)` and `rgb(24, 154, 254)`. The two readings
disagreed. A repeat inspection found active transitions for
`background-color` and `box-shadow`. After the configuration update,
wait one animation frame, collect the button's finite animations with
`getAnimations()`, await settlement of their `finished` promises and
observe two further frames. Both repeated runs produced the final value
in [Table B.3](#table-b-3). The early readings are timing observations,
not reference colours for other machines.

<a name="figure-9"></a>

<details open>
<summary>Figure 9 — The configuration change precedes the painted endpoint</summary>

```text
  Observation       initial      new configuration        settled
  Token             #189cff ----> #1677ff ----------------> #1677ff
  Height            40 px ------> 32 px ------------------> 32 px
  Background        old --------> intermediate -----------> final
```

</details>

The event marking a configuration update does not demonstrate completion
of the presentation change. Both observations have a purpose under
[3.3.2](#clause-3-3-2).

### B.5 Status colours in a dark theme

Load the [status fixture][status-fixture] at `/?fixture=status-theme`.
Compare the dark preset, the preset with `cssVar: {}` and the explicit
dark algorithm. For each configuration inspect the four alerts, including
the computed title and description colours and the adjacent background.
The two runs gave the same results for all three configurations.

The text colour was `rgba(255, 255, 255, 0.85)`. The title was 16 CSS pixels
at weight 400. The sampled backgrounds were opaque and the title's ancestor
opacity values were 1. For the simple sRGB pairs examined, composite each
white channel over its background as `0.85 × 255 + 0.15 × background`.
Apply the [WCAG relative luminance definition][luminance] to the resulting
channels and the background separately. The [contrast helper][contrast]
uses this procedure. Ratios below are rounded for display only.

<a name="table-b-4"></a>

*Table B.4 — Estimated text contrast for the sampled status surfaces*

| Status | Background in sRGB | Ratio | Ordinary text criterion |
| --- | --- | ---: | --- |
| Information | `rgb(17, 26, 44)` | 12.75:1 | Pass |
| Success | `rgb(22, 35, 18)` | 12.09:1 | Pass |
| Warning | `rgb(43, 33, 17)` | 11.73:1 | Pass |
| Error | `rgb(44, 22, 24)` | 12.49:1 | Pass |

The comparison uses the 4.5:1 threshold for ordinary text under
[WCAG 2.2, 1.4.3][minimum]. The results concern these foreground and
background pairs. They do not cover every state, icon, image, forced colour
mode or application background. A colour-space conversion or an additional
compositing layer would require its own calculation.

### B.6 Detached dialogs and live updates

The [dialog cases][dialog-tests] compare a regular dialog with an independently
created confirmation. The cases include attachment to the document body
and a local container. The measured dark surface was `rgb(31, 31, 31)`.
In the live change case the primary button changed from `rgb(22, 104, 220)`
to `rgb(211, 32, 41)`. The same dialog remained open and the primary
button retained focus.

The [prebuilt style cases][prebuilt-tests] retain a draft and selection
offsets 4 and 11 across live changes. They also check release of the
observed prefix and scope styles. These comparisons cover a single active
dialog and selected consumers. They leave the simultaneous two-owner
case in [A.3](#a3-nested-and-detached-consumers) open.

### B.7 Reproduction record

<a name="table-b-5"></a>

*Table B.5 — Targeted regression runs, 16 December 2026*

| Selection | Cases passed | Evidence boundary |
| --- | ---: | --- |
| Token and provider unit tests | 89 | Static and configuration values, recorded reference cases, component derivation and cache behaviour |
| Package and server rendering | 15 | Public token access, inherited and reset values, emitted declarations and style delivery choices |
| Browser | 38 | Status colours, live context, detached confirmations, prefixes and prebuilt styles |

The following selections use the repository root, installed dependencies
and a compatible Chromium executable. The package and browser checks build
the package before use. The browser run used a temporary configuration
derived from the project settings to point to the system executable and
keep reports outside the project. The commands identify the selections,
independently of the local executable path.

```sh
npm test -- --maxWorkers=1 \
  src/lib/theme/theme.engine.test.ts \
  src/lib/theme/theme-config.engine.test.ts \
  src/lib/theme/theme-reference.test.ts \
  src/lib/theme/theme-context-reference.test.ts

npm run cli -- test package -- --maxWorkers=1 \
  tests/package/theme/theme-context.ssr.test.ts \
  tests/package/theme/theme-tokens.ssr.test.ts \
  tests/package/theme/theme-zero-runtime.ssr.test.ts

npm run cli -- test browser -- --workers=1 \
  tests/browser/theme/status-theme.spec.ts \
  tests/browser/theme/theme-context.spec.ts \
  tests/browser/theme/theme-zero-runtime.spec.ts \
  tests/browser/modal/modal-static-theme.spec.ts
```

The [server rendering cases][ssr-tests] include a dark compact fixture with
a 28 px control height and a reset fixture with a 32 px control height.
They examine server output. They do not establish that edits survive client
activation or that concurrent requests are isolated. Neither a full exercise
of [A.7](#a7-delivery-and-activation) nor a DTCG interchange assessment was
part of these runs.

<a name="annex-c"></a>

## Annex C (informative) — Example assessment record

### C.1 A deliberate difference at the consuming property

The following record applies to one observation in [Table B.3](#table-b-3).
It illustrates how a correct local override can be mistaken for a stale
configuration value.

<a name="table-c-1"></a>

*Table C.1 — Observation T-01*

| Field | Entry |
| --- | --- |
| Document | WUIS 002, Working Draft 0.1 |
| Unit | Inline override on the primary button in the [theme context fixture][context-fixture], @woodger/antd 0.2.7 |
| Evaluator and environment | Automated browser inspection, 16 December 2026, conditions in [B.1](#b1-conditions-and-limits) |
| Question | Does the supported local override reach the action without rewriting the configuration value? |
| Applicable requirement | [6.3.4](#clause-6-3-4), local precedence at initial delivery |
| Method | Initial readings under [A.4](#a4-css-substitution), repeated with a fresh context |
| Independent expectation | Configuration remains `#123456`. Inline `--ant-color-primary: #abcdef` supplies the custom action fill. |
| Observation | The configuration reads `#123456`. The button receives `#abcdef` and its background is `rgb(171, 205, 239)` in both runs. |
| Determination | Pass for initial precedence. The fixture supplies a constant override. A separate experiment in [C.2](#c2-removal-and-restoration) examines changes. |
| Other determinations | Text contrast on the button, keyboard operation and other states require separate observations. |

### C.2 Removal and restoration

Observation T-02 addresses [6.3.4](#clause-6-3-4) under the conditions
in [B.1](#b1-conditions-and-limits). Mount the following component in an
otherwise empty document. The expected primary colour after removal is
the inner provider's explicit value, `#123456`. Both the outer provider
and the application override supply distinguishable alternatives.

```svelte
<script>
  import { Button, ConfigProvider } from '@woodger/antd';
  let overridden = $state(true);
</script>

<ConfigProvider theme={{ token: { colorPrimary: '#189cff' } }}>
  <ConfigProvider theme={{ token: { colorPrimary: '#123456' } }}
    style={overridden ? '--ant-color-primary:#abcdef' : undefined}>
    <Button id="sample" type="primary">Save</Button>
  </ConfigProvider>
</ConfigProvider>
<label><input type="checkbox" bind:checked={overridden} />Apply override</label>
```

Clear the checkbox and select it again. At each step wait two animation
frames, await settlement of the button's finite animations and wait two
more frames. Read the computed `--ant-color-primary`, `--ant-action-fill`
and `background-color` on `#sample`.

For a separate diagnostic run, start again and leave the checkbox selected.
On the nearest `.ant-svelte-theme` ancestor of the button use
`style.removeProperty('--ant-color-primary')` and then
`style.setProperty('--ant-color-primary', '#abcdef')`. Take the same
readings. Each sequence was repeated in a fresh browser context.

<a name="table-c-2"></a>

*Table C.2 — Removing and restoring an inline override*

| Sequence and step | Primary | Action fill | Button background |
| --- | --- | --- | --- |
| Both, initial | `#abcdef` | `#abcdef` | `rgb(171, 205, 239)` |
| Provider, checkbox cleared | `#123456` | `#123456` | `rgb(18, 52, 86)` |
| DOM intervention, declaration removed | `#1677ff` | `#1677ff` | `rgb(22, 119, 255)` |
| Both, restored | `#abcdef` | `#abcdef` | `rgb(171, 205, 239)` |

**Determination** — Pass for removal and restoration through the provider
in T-02. Direct removal edits the emitted declaration while the provider
still receives the override. That experiment tests the remaining cascade.
It cannot establish how the provider responds to a changed input.

### C.3 Limits of a claim

These observations address one local binding in two identified fixtures.
They do not establish equivalence across delivery mechanisms or a result
for all of [A.4](#a4-css-substitution). The unexamined conditions remain
unresolved under [10.2.2](#clause-10-2-2).

## Bibliography

The following sources describe the mechanisms and test material examined.
The editions incorporated in the requirements are listed separately in
[Table 3](#table-3).

- Woodger Inc. *[Static design tokens][static-guide]* and
  *[Theme tokens in ConfigProvider][context-guide]*, release 0.2.7.
- Woodger Inc. *[Static token reference cases][static-data]* and
  *[Provider reference cases][provider-data]*, captured from Ant Design
  React 6.7.4.
- Ant Design. *[Theme calculation][upstream-theme]*, release 6.7.4.
- W3C. *[Compositing and Blending Level 1][compositing]*, Section 5.1,
  simple alpha compositing.
- W3C Web Accessibility Initiative. *[Understanding Success Criterion
  1.4.3 — Contrast (Minimum)][understanding]*.

[wuis]: https://github.com/Woodger-Inc/ant-design/blob/7ab955bf1053fc973c1c87abc00a7b28bb5d888d/docs/standards/web-user-interfaces.md
[cascade]: https://www.w3.org/TR/2022/CR-css-cascade-4-20220113/
[variables]: https://www.w3.org/TR/2022/CR-css-variables-1-20220616/
[wcag]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/
[minimum]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#contrast-minimum
[luminance]: https://www.w3.org/TR/2024/REC-WCAG22-20241212/#dfn-relative-luminance
[format]: https://www.designtokens.org/tr/2025.10/format/
[color]: https://www.designtokens.org/tr/2025.10/color/
[resolver]: https://www.designtokens.org/tr/2025.10/resolver/
[compositing]: https://www.w3.org/TR/compositing-1/#simplealphacompositing
[understanding]: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
[upstream-theme]: https://github.com/ant-design/ant-design/blob/f7d669e065e0d1a4cc0f36c9afbb37a98a699812/components/theme/getDesignToken.ts
[release]: https://github.com/Woodger-Inc/ant-design/tree/b691d62ea8969ee63b64bd775a6a705af3143edc
[config-engine]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/src/lib/theme/theme-config.engine.ts
[config-tests]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/src/lib/theme/theme-config.engine.test.ts
[loader]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/fixtures/ant-design-react-source.mjs
[context-fixture]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/fixtures/ThemeContextFixtures.svelte
[theme-css]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/src/lib/theme.css
[button-css]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/src/lib/button/button.css
[context-tests]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/theme/theme-context.spec.ts
[status-fixture]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/fixtures/StatusThemeFixtures.svelte
[contrast]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/theme/contrast.ts
[dialog-tests]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/modal/modal-static-theme.spec.ts
[prebuilt-tests]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/theme/theme-zero-runtime.spec.ts
[ssr-tests]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/package/theme/theme-context.ssr.test.ts
[static-guide]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/docs/reference/design-tokens.md
[context-guide]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/docs/reference/theme-context.md
[static-data]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/reference/ant-design-theme-reference.json
[provider-data]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/reference/ant-design-theme-context-reference.json
