# TPL-C9 — c9 independent case-design record (positive / negative / boundary)

| Field | Value |
| --- | --- |
| Template ID / version | TPL-C9 / 1 |
| Layer | L4 Independent case design |
| Filled by | DESIGNER (a human; see independence rules IND-02 to IND-06 in [PROCESS.md](../PROCESS.md) §3) |
| JSON skeleton | [c9-case-design.template.json](c9-case-design.template.json) |
| Process step | P6, then P7 reachability (TPL-REACH) |
| Criterion text | `knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md` L21: "Source-justified reachable positives, valid negatives and required boundary partitions after operand acceptance." |

This form is blank. **No AI proposal is a c9 case.** Researcher example proposals in the packets are not entries on this form and must not be copied into it. Dossiers (R7, R8) cite this template by ID `TPL-C9`.

## 1. Record header

Fill the common header in [PROCESS.md](../PROCESS.md) §8. `author.role` is DESIGNER.

## 2. Independence attestation (answer YES / NO; any YES needs explanation and LEAD review)

| Question | Answer |
| --- | --- |
| authoredResearchPacket — did you write or edit any research packet for this scope? | |
| implementedCandidateCode — did you implement or review the candidate code? | |
| ranCandidateImplementationToDeriveExpectations | |
| sawResearcherExampleProposalsBeforeSubmitting | |
| panelMemberForSameScope (voting) | |
| aiGeneratedAnyCase — did an AI tool generate any input or expected result? | |

## 3. Basis

| Field | Instruction | Value |
| --- | --- | --- |
| basis.operandAcceptanceRecordId | The TPL-C7 (or TPL-ADJ) record that accepted the operands. Design does not start without it. | |
| basis.sourceLocators[] | Locators + hashes you reasoned from. No protected text. | |
| basis.scopedOut[] | Copied from the panel's scopedOut. | |

## 4. Cases

Definitions (repo-grounded, Batch 17 `source-review-preparation.json` L80–82):

- **Positive** — a valid, reachable natal input with the source host at the target and every accepted qualifier; expected operands justified independently, not by the candidate implementation.
- **Negative** — a reachable input where exactly one named operand is changed (absent host, wrong target, changed cohost or adverse qualifier). State whether the predicate is *unsatisfied* or the *metadata is missing*; these are different results.
- **Boundary** — a source/profile mismatch, unknown or malformed metadata, or a brightness/branch/timing transition **only where the source defines it**. No arbitrary threshold (e.g. no invented age cut-off).

For every case:

| caseId | kind | birthInput (calendar, date, time, time zone or longitude, sex, other profile inputs) | operandsSatisfied / operandVaried / partition | sourceJustification (own words + locators) | expectedResult | reachabilityRecordId |
| --- | --- | --- | --- | --- | --- | --- |
| | positive | | | | | |
| | negative | | | | | |
| | boundary | | | | | |

`expectedResult`: PREDICATE_HOLDS, PREDICATE_DOES_NOT_HOLD, OUT_OF_SCOPE or INSUFFICIENT_METADATA. Negative rows also fill `unsatisfiedVersusMissingMetadata`; boundary rows also fill `sourceDefinesThisBoundary`.

## 5. Coverage

| Field | Instruction | Value |
| --- | --- | --- |
| requiredPartitionsNotCovered[] | Every required partition you could not design, with the reason. | |
| knownUnreachableDesigns[] | Designs you believe cannot occur in any real chart, with reasons. | |
| designerNotes | | |

## 6. Effect on workflow state

`INDEPENDENT_CASE_DESIGN_PENDING` clears only when this record has at least one positive and one negative case, every required boundary partition (or a stated reason none exists), all independence answers NO (or LEAD-reviewed mitigations), and a TPL-REACH result REACHABLE for every case from a different person. Clearing the state does not score c9 MET.
