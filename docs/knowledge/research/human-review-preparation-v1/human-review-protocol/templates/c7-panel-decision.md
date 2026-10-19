# TPL-C7 — c7 panel decision record (profile compatibility)

| Field | Value |
| --- | --- |
| Template ID / version | TPL-C7 / 1 |
| Layer | L3 Qualified human reading (formal panel) |
| Filled by | PANEL_CHAIR, with every PANEL_MEMBER's vote and signature fields |
| JSON skeleton | [c7-panel-decision.template.json](c7-panel-decision.template.json) |
| Process step | P5, see [PROCESS.md](../PROCESS.md) |
| Criterion text | `knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md` L19: c7 needs an "Actual future review decision for this scope; immutable binding only under separate engineering authorization." |

This form is blank. Recording a panel decision clears `PANEL_DECISION_PENDING`; it does **not** score c7 MET, bind a profile in the runtime, or authorize release. Dossiers (R7 `tuhoa-nham-review/`, R8 `nc01-review/`) cite this template by ID `TPL-C7`.

## 1. Record header

Fill the common header in [PROCESS.md](../PROCESS.md) §8. `author.role` is PANEL_CHAIR.

## 2. Exact scope

| Field | Instruction | Value |
| --- | --- | --- |
| scope.sourceId / editionId | Registry IDs, not titles. | |
| scope.profileId | The named profile the decision concerns. | |
| scope.subject | Candidate ID and subject (e.g. `tuhoa_nham`, stem 壬 化科 row). | |
| scope.wordingRef | Locator + sha256 of LF text + length. No passage text. | |
| scope.scopedOut[] | Anything the panel excludes (e.g. ages for NC-01). Each exclusion is explicit. | |

## 3. Prerequisites

| Field | Instruction | Value |
| --- | --- | --- |
| prerequisites.ownerDecisionRecordIds[] | TPL-OWNER records this decision depends on (e.g. HW-10 for tuhoa_nham). | |
| prerequisites.readingRecordIds[] | TPL-ADJ records relied on (e.g. HW-01, HW3-C-06). | |
| prerequisites.missingPrerequisites[] | If any prerequisite is missing the outcome must be DEFER_PENDING_EVIDENCE. | |

## 4. Operand acceptance (c3) — one row per operand

| operandId | statement (own words) | decision: ACCEPTED / ACCEPTED_NARROWED / NOT_ACCEPTED / DEFERRED | basisRefs | dissentRefs |
| --- | --- | --- | --- | --- |
| | | | | |

Also list `acceptedConditions[]` and `acceptedExclusions[]`. Silence in the source is not an accepted exclusion (reassessment proposal 4, PROPOSED).

## 4a. Optional slots (fill when the dossier needs them) [PROPOSED]

| Field | Instruction | Value |
| --- | --- | --- |
| optional.relationToRuntimeProfile | How the scope relates to the current runtime table/profile (e.g. the `tuHoaMap.json` row). Informational; binds nothing. | |
| optional.witnessBasis[] | witnessId, locator, role (decisive / supporting / rival). | |
| optional.rivalReadings[] | readingId, witnessRef, panelTreatment (excluded from scope / recorded as rival / unresolved). | |
| optional.c10Bounding[] | For each predicate-affecting ambiguity: ambiguityId, boundedBy (operand decision, scopedOut entry or open item), remainsOpen YES / NO. Recording this does not score c10. | |

## 5. Panel

| Field | Instruction | Value |
| --- | --- | --- |
| panel.panelConstitutionRecordId | The TPL-PANEL record that seated these members. | |
| panel.quorumRule | Copied from TPL-PANEL (PROPOSED default in PROCESS.md §4). | |
| panel.quorumMet | Filled after counting eligible, non-recused members. | |
| panel.sessionDate | YYYY-MM-DD | |

| reviewerIdentifier | panelRole | coiDisclosureRef | vote: FOR / AGAINST / ABSTAIN / RECUSED | ownStatementRef | signature.method | signature.value |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

## 6. Outcome

| Field | Instruction | Value |
| --- | --- | --- |
| outcome | ACCEPT_FOR_SCOPE, ACCEPT_WITH_NARROWED_SCOPE, REJECT_FOR_SCOPE, DEFER_PENDING_EVIDENCE or NO_QUORUM. | |
| outcomeRationale | | |
| disagreementRecordIds[] | Every AGAINST vote or dissent on an operand gets a TPL-DISAGREE; minority statements are kept verbatim. | |
| followUps[] | e.g. c9 design request, owner question. | |

`doesNotAuthorize` is fixed: no runtime use, no engineering binding (needs separate engineering authorization), no MET gate, no release.
