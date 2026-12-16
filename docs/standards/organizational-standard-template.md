<!--
Woodger Inc. — Organizational Standard Template

Copy this file and replace each {{field}}. Remove unused examples and editorial
comments. Update the contents, numbering and links after editing the clauses.

Keep the assigned designation, including leading zeros (ICORE 1 or WUIS 001).
Use a decimal draft revision such as 0.1 and dates in YYYY-MM-DD format.
Link the reference implementation to the exact version examined, if applicable.
Identify any superseded edition by its full designation.

For an approved edition, use ORGANIZATIONAL STANDARD and append the publication
year to the designation as :YYYY. Replace the draft revision with the edition
statement. Record the approval and publication dates in place of the review
status and draft date. Update the approval status, effective date, foreword
and annex labels to match the approval decision.
-->

**WOODGER INC.**

DRAFT ORGANIZATIONAL STANDARD

# {{designation}}

**{{subject}} — {{title}}**

**Working Draft {{revision}}**

| Item | Specification |
| --- | --- |
| Series | {{series_name}} |
| Draft date | {{draft_date}} |
| Review status | {{review_status}} |
| Approval status | Not approved |
| Effective date | Not set |
| Language | English |
| Supersedes | No previous edition |
| Reference implementation | {{implementation_and_version}} |
| Subject of assessment | {{unit_under_assessment}} |

## Foreword

<!-- Describe the purpose, basis and status of this edition. Keep requirements in numbered clauses. -->

{{purpose_and_basis}}

{{relationship_to_other_standards_and_previous_editions}}

## Contents

| Clause | Subject |
| --- | --- |
| [1](#1-scope) | Scope |
| [2](#2-normative-references) | Normative references |
| [3](#3-terms-and-definitions) | Terms and definitions |
| [4](#4-requirements) | Requirements |
| [Annex A](#annex-a) | Verification procedures (proposed normative) |
| [Annex B](#annex-b) | Worked example (informative) |
| [Bibliography](#bibliography) | Supporting publications |

## 1 Scope

### 1.1 Subject matter

{{covered_subjects_and_intended_users}}

### 1.2 Limits of application

{{conditions_of_application_and_exclusions}}

## 2 Normative references

<!--
Identify the edition, link to the source and state which provisions apply.
If none apply, write "There are no normative references in this document."
-->

- {{publication_and_edition}} — {{applicable_provisions}}

## 3 Terms and definitions

### 3.1 {{term}}

{{definition}}

## 4 Requirements

<!--
Adapt the technical clauses to the subject. Give each independently verifiable
provision a number and an anchor. Identify the responsible party, the conditions
of application and the observable outcome.
-->

### 4.1 {{topic}}

<a name="clause-4-1-1"></a>

**4.1.1** {{requirement}}

<a name="clause-4-1-2"></a>

**4.1.2** {{conditional_requirement}} See [Table 1](#table-1).

<!--
Place captions above tables. Number tables independently of subclauses.
Use a separate sequence in each annex. Leave the document control table
and contents unnumbered.
-->

<a name="table-1"></a>

*Table 1 — {{table_title}}*

| Condition | Required outcome |
| --- | --- |
| {{condition}} | {{required_outcome}} |

<a name="annex-a"></a>

## Annex A (proposed normative) — Verification procedures

### A.1 {{procedure_title}}

**Applicable provisions** — [4.1.1](#clause-4-1-1) and [4.1.2](#clause-4-1-2).

1. {{preparation}}
2. {{action}}
3. {{observation_and_evidence_to_record}}

**Acceptance criterion** — {{acceptance_criterion}}

<a name="annex-b"></a>

## Annex B (informative) — Worked example

### B.1 Assessment of a single case

{{example_context}}

[Figure 1](#figure-1) illustrates the comparison recorded in [Table B.1](#table-b-1).

<!--
Number figures consecutively throughout the document, including annexes.
Use ASCII diagrams of at most 80 columns. Keep the equivalent description
and the link to the relevant provision visible when the figure is collapsed.
-->

<a name="figure-1"></a>

<details open>
<summary>Figure 1 — Comparison of observed and required outcomes</summary>

```text
Observed outcome ----+
                     +----> Comparison ----> Finding
Required outcome ----+
```

</details>

The evaluator compares the observed outcome with the outcome required under
[Clause 4.1.2](#clause-4-1-2) for the same condition and records the finding.

<a name="table-b-1"></a>

*Table B.1 — Assessment record*

| Clause | Condition | Required outcome | Observed outcome | Finding |
| --- | --- | --- | --- | --- |
| [4.1.2](#clause-4-1-2) | {{condition}} | {{required_outcome}} | {{observed_outcome}} | {{finding}} |

## Bibliography

<!-- Link to informative sources and identify the editions consulted. -->

- {{author_or_organization}}. *{{publication_title}}*. {{edition_and_date}}.
