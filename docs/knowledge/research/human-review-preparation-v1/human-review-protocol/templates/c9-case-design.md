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

## 4. Conventions used

Calculation conventions are **not** source-defined boundaries. List every one the cases depend on, each with the decision it rests on (an owner record, or the open decision id if undecided, e.g. TP-03 birth-year stem boundary, TP-04 leap month, TP-05 子 hour, HW3-C-10 temporal boundary). [PROPOSED]

| conventionId | valueUsed | decisionRecordId |
| --- | --- | --- |
| | | |

## 5. Cases

Definitions (repo-grounded, Batch 17 `source-review-preparation.json` L80–82):

- **Positive** — a valid, reachable natal input with the source host at the target and every accepted qualifier; expected operands justified independently, not by the candidate implementation.
- **Negative** — a reachable input where exactly one named operand is changed (absent host, wrong target, changed cohost or adverse qualifier). State whether the predicate is *unsatisfied* or the *metadata is missing*; these are different results.
- **Boundary** — a source/profile mismatch, unknown or malformed metadata, or a brightness/branch/timing transition **only where the source defines it**. No arbitrary threshold (e.g. no invented age cut-off).

Boundary rows carry `boundaryKind`: SOURCE_DEFINED_PARTITION, CONVENTION_PARTITION, PROFILE_MISMATCH or MALFORMED_OR_UNKNOWN_METADATA, and `sourceDefinesThisBoundary` YES / NO. A CONVENTION_PARTITION (e.g. a case on either side of the year boundary or the 子 hour) always has `sourceDefinesThisBoundary = NO` and cites its convention in §4; it is never filed as a source-defined boundary. [PROPOSED, following the Batch 17 definition]

For every case:

| Field | Instruction |
| --- | --- |
| caseId, kind | positive / negative / boundary. |
| inputForm | FULL_SOLAR, FULL_LUNAR or PARTIAL_PER_RECORDED_SCOPE. |
| inputScope | `partialInputAllowed` YES / NO; `recordedScopeRef` naming the record or locator whose scope permits partial input (e.g. birth-year branch only); `fieldsSupplied[]`. Partial input is allowed only where that recorded scope permits it. [PROPOSED] |
| birthInput | calendar (SOLAR / LUNAR); solarDate; lunarYearStemBranch, lunarMonth, lunarMonthIsLeap (YES / NO), lunarDay; hourBranchOrTime; time zone or longitude; sex; other profile inputs. Leave unused fields empty. |
| conventionsApplied[] | conventionIds from §4. |
| operandsSatisfied / operandVaried + unsatisfiedVersusMissingMetadata / boundaryKind + partition + sourceDefinesThisBoundary | By kind, as above. |
| sourceJustification | Own words + locators. No protected text. |
| expectedResult | PREDICATE_HOLDS, PREDICATE_DOES_NOT_HOLD, OUT_OF_SCOPE or INSUFFICIENT_METADATA. |
| expectedValue | The concrete expected value, e.g. expected star and palace, or start palace and direction. |
| rivalOutcome | Only when the case discriminates between profiles: `rivalProfileId`, `expectedResultUnderRival`, `expectedValueUnderRival`. |
| notTested[] | What this case deliberately does not test. |
| reachabilityRecordId | The TPL-REACH record. |

| caseId | kind | inputForm | birthInput | expectedResult | expectedValue | rivalOutcome | notTested | reachabilityRecordId |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| | positive | | | | | | | |
| | negative | | | | | | | |
| | boundary | | | | | | | |

## 6. Coverage

| Field | Instruction | Value |
| --- | --- | --- |
| requiredPartitionsNotCovered[] | Every required partition you could not design, with the reason. | |
| knownUnreachableDesigns[] | Designs you believe cannot occur in any real chart, with reasons. | |
| designerNotes | | |

## 7. Effect on workflow state

`INDEPENDENT_CASE_DESIGN_PENDING` clears only when this record has at least one positive and one negative case, every required boundary partition (or a stated reason none exists), all independence answers NO (or LEAD-reviewed mitigations), and a TPL-REACH result REACHABLE for every case from a different person. Clearing the state does not score c9 MET.
