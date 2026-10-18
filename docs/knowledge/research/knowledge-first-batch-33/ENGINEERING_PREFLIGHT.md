# Source-to-runtime preflight contracts

This is a read-only inspection, not an implementation proposal being activated. Exact inspected files and hashes are in [contract evidence](engineering-contracts.json).

| Existing contract | Requirement for a future exact accepted claim |
| --- | --- |
| `backend/src/knowledge/sourcePalaceBinding.js` | Exact subject/source/edition/profile/locator/conditions/wording/limitations and review decisions are immutably bound. Unknown subjects or altered binding data are denied; caller-supplied approval cannot substitute. |
| `backend/src/knowledge/interpretationBinding.js` | Existing source-backed interpretation profiles and approved decisions bind exact data. Research intake cannot silently change an accepted binding. |
| `backend/src/engine/conditionEval.js` | Predicate shape and metadata are checked; missing or conflicting information must retain unknown/abstention rather than satisfy an operand. |
| `backend/src/interpretation/eligibility.js` | Source review, formula-comparison state, interpretation approval, profile and conditions govern eligibility; release permission is separate. |
| `backend/src/interpretation/pipeline.js` | Recognition, formation, grade/breaking completeness and interpretation are separate states. Unknown breaking data cannot certify an interpretation. |
| `backend/src/interpretation/synthesis.js` | Uses exact approved wording and handles contradictory claims under existing contracts; no free narration or new weighting follows from research. |
| `backend/src/engine/contradiction.js` | Conflict handling must preserve explicit contradictory evidence; new research cannot invent universal precedence. |
| `docs/knowledge/provenance-contract.json` | Source/edition, evidence and rights remain attributable; research, source review, runtime approval and public release are separate. |

A future separately authorized change must provide exact source identity, accepted profile, approved wording, predicate operands, relationship endpoints, modifiers, exclusions and limitations together with actual review decisions. It must bind these immutably, preserve unknown-data abstention, conflict handling and existing privacy contracts, and include independently justified positive/negative/boundary evidence plus appropriately labeled engineering regressions.

The fourteen existing approved internal claims are unchanged and remain publicly withheld. An accepted source for one subject does not approve another. Internal eligibility is not public release, expert verification, scientific validation or permission for AI narration. No new binding, predicate, fixture, score, source decision or release gate is implemented.

Regression and HTTP/privacy test files were inspected, with intended future requirements recorded in the JSON. They were not run here and are not reported as a fresh application PASS. Research validators are the checks appropriate to this diff.
