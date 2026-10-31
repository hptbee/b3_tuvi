# Independent integration QA — fixed validation scope

Initial main: `6bd37328` (#314). Branch: `codex/independent-integration-qa`. Hosted CI: **PENDING_QUOTA / NOT_RUN**. No browser-only change; no Playwright work.

The single-SHA backend run starts only after implementation, focused tests, independent review and a clean commit. Use the existing canonical runner with its unchanged coverage floor. The local gate's backend step observes every unit/integration registration, including serial execution and duplicate slots. Never merge coverage or file successes from other commits into this run. Dependency state and the tested SHA are captured before execution. Evidence reports are added afterward as documentation-only changes.

## Stable coverage and pending M3 engineering

Wave1 has104 units and386 existing ENGINE_CAST witnesses; Wave2 has209 units and1051 witnesses. Their registered unit suites already execute those witnesses. Reuse those suites without another cohort cast or evaluator. Existing literal packet expectations remain source-comparative, not authenticated historical truth.

| Concern | Existing coverage / independent addition | Incoming cross-wave prerequisite |
| --- | --- | --- |
| Canonical/source/migration identity, archives, blocked units | Wave1/2 unit suites, exact registrations, pinned source clauses and migration targets | Preserve canonical identities and publication holds |
| Rule E missing/unavailable peers, conflict, unknown vs negative | Existing applicability/peer suites and frozen packet witnesses | Exact reviewed cross-wave API and peer-context contract |
| Partition invariance | Test design: evaluate identical registered peer context under reordered partitions and compare literal status/reason expectations from reviewed relation cases | Claude B implementation; do not use its output as its own oracle |
| Resource bounds | Independent actual610-handle concatenation rejects the existing512-member batch bound without partial results | Cross-wave integration must explicitly reconcile contexts; do not silently lift bounds |
| Unapproved conventions/profile mismatch | Existing Wave1/2, source profile and M5 security tests | Owner adoption remains separate from engineering success |
| P2/M5/P3/P4/P5 trust boundaries | New actual cross-subsystem capability confusion and DTO replay tests | No M5 source/chart/evaluation capability substitutes for a P2 or dossier capability |
| Cross-chart evidence | New two-chart contexts use existing Wave1 and Wave2 ENGINE_CAST witnesses | Preserve recast/digest validation and chart isolation |
| Duplicate active interpretations / release isolation | Existing Wave2 identity guards and public gateway/release tests | Do not count migrations as new executable copies or release grants |

The new tests assert identity, capability rejection, resource bounds and withholding. They add no cross-wave Rule E implementation or unapproved domain result. At initial inspection only PR #313 is open; no reviewed incoming cross-wave head was supplied. When available, fetch that exact head into a separate worktree, run its focused tests, and then validate an explicitly reconciled integration tree. Do not merge Claude's branches or infer adoption.

## PR #313 review and Claude handoff

Reviewed exact head: `509e61964eb0e4fe80f812a26a3ffdb12559be39`, merge-base `3ea8ec01`; still open at initial inspection. Domain contracts D-8, D-1/D-6, D-3 and D-8a explicitly remain recommendations pending owner adoption. No confirmed new HIGH/MEDIUM domain finding; neither source authentication nor interpretation authority is implied.

| Finding | Evidence | Owner / required follow-up |
| --- | --- | --- |
| AUTH-01 MEDIUM: whitespace authorization accepted | `authorizationStated('   ') === true`; `checkOverrides` returns no problem; a newly declared `frozenOverrides` loosening is accepted with whitespace-only `authorizedBy` | Claude C owns `scripts/research/validate-research.mjs:220`; trim and reject empty declarations, add negatives. Free text still does not authenticate owner approval |
| G01b / GAP-P1-01 | TODO asserts missing CODEOWNERS coverage for `backend/src/knowledge/attestation/` | Owner action and verified ruleset/Code Owners enforcement; remote ruleset state UNKNOWN |
| G01c / GAP-P1-03 | TODO asserts uncovered `semantics/personalPrediction.js` and `engine/palaceCatalog.js` helpers loaded by release checks | Owner determines protection scope or Claude extracts a protected helper |
| G04b / GAP-P1-02 | Non-default push fixture's adoption record absent on default branch nevertheless yields ACTIVE/PASSED | Claude M1 fix before activation: compare the record on the trusted default-branch tip, including absence |
| G04c / GAP-P1-02 | Injected `RESEARCH_CI_BASE` referencing an unmerged adoption record likewise yields ACTIVE/PASSED | Same trusted-tip fix; preserve base anchoring without allowing self-activation |

The four TODOs are confirmed gaps, not host limitations and not passed security requirements. The first two require owner-controlled repository protection; the latter two are tool-level trust bugs. Current workflow triggers and absence of injected `RESEARCH_CI_BASE` mitigate those paths; enforcement remains unwired/inert and hosted CI is quota-blocked. No current public exploit or live policy activation is claimed.

Independent pinned-branch conformance reproduces AUTH-01 with3 cases: marker controls pass, whitespace and whitespace-policy-loosening requirements fail (exit1;1 pass /2 fail). The explicit test lives outside the main backend registry because #313 is unmerged and Claude-owned. Do not edit that implementation to green this QA branch. Elevated, normal-hook PR suites produced5 governance passes /4 TODOs and5/5 EOL tests; initial sandbox Git/cleanup errors disappeared on elevated rerun and are not source findings.

The original three LF/CRLF mismatches remain BASELINE_BLOCKED. No actual override, owner authorization, frozen manifest or packet is modified. EOL simulations are NON_AUTHORITATIVE. After authentic adoption, verify the exact scope and retained manifest history, then rerun actual validator/freeze/tamper checks against the trusted corrected commit.

## Tooling fixes and dependency scope

Independent regressions cover ignored TODO/cancelled totals, dirty-tree backend execution, stale/malformed coverage, missing serial completion and misleading serial area summaries. Canonical execution receives optional observation only; no new evaluator, test framework or hosted workflow is introduced. New registry membership adds one owned cross-module test and preserves existing registration order/multiplicity.

The baseline production audit identified vulnerable locked `body-parser`, `proxy-addr` and `qs` versions. Compatible transitive updates within existing direct dependency ranges remove all reported production advisories. Direct dependency declarations and astrological/runtime source semantics are unchanged. Development-only advisories remain a separately recorded limitation; do not force unrelated major upgrades.

Review/fix work stays in independent tests, verification tooling, this evidence documentation and the narrowly scoped dependency lock. No Claude decision, M3 runtime, M1 adoption, M5 semantics, release artifact or frozen source file is edited. A final report will state the actual single-SHA result, counts, coverage, skips, dependencies and remaining handoffs.
