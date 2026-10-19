# TPL-REACH — Reachability confirmation

| Field | Value |
| --- | --- |
| Template ID / version | TPL-REACH / 1 |
| Layer | L4 Independent case design (confirmation) |
| Filled by | REACHABILITY_CHECKER (PROPOSED role; must not be the designer) |
| JSON skeleton | [reachability-confirmation.template.json](reachability-confirmation.template.json) |
| Process step | P7, see [PROCESS.md](../PROCESS.md) |

This form is blank. One record per designed case. Repo basis: "Synthetic metadata edits cannot prove domain correctness or reachability" (`knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md` L21) and expectations "justified independently, not by candidate implementation" (Batch 17 `source-review-preparation.json` L80).

## 1. Record header

Fill the common header in [PROCESS.md](../PROCESS.md) §8. `author.role` is REACHABILITY_CHECKER.

## 2. Case

| Field | Instruction | Value |
| --- | --- | --- |
| caseDesignRecordId | The TPL-C9 recordId. | |
| caseId | | |
| checkerIsDesigner | YES / NO. YES makes the record ineligible. | |

## 3. Method

| Field | Instruction | Value |
| --- | --- | --- |
| method.kind | INDEPENDENT_HAND_CALCULATION, INDEPENDENT_SOFTWARE, PUBLISHED_REFERENCE_TABLE or OTHER. | |
| method.toolOrReference | Name and where it can be re-obtained. | |
| method.versionOrCommit | | |
| method.isCandidateImplementation | YES / NO. YES makes the record ineligible. | |
| method.usesRuntimeTableUnderReview | YES / NO. YES is ineligible when the table is itself the subject (e.g. `tuHoaMap.json` for a Tứ Hóa row). | |

## 4. Observation

| operandId | observed value in the computed chart |
| --- | --- |
| | |

| Field | Instruction | Value |
| --- | --- | --- |
| result | REACHABLE, UNREACHABLE or UNDETERMINED. | |
| discrepanciesWithDesign[] | Any operand that differs from the designer's statement. A discrepancy goes to TPL-DISAGREE; neither side edits the other's record. | |
