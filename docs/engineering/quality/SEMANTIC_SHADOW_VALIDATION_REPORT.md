# Semantic Engine V1 shadow evaluation — independent validation report

## Baseline, ownership and integration scope

Latest fetched main at start: `9d3e1e4ec6c7974bc4b013929f0c3fbb84b7f54b`, 2026-10-21. Isolated worktree `D:/Project/b3_tuvi-integ`, branch `codex/semantic-shadow-validation`. The [focused plan](SEMANTIC_SHADOW_VALIDATION_PLAN.md) follows canonical B3 implementation/verification and independent review/fix/revalidation, with project unit-first testing. B3 resolves to `D:/Project/b3_ai-engineering`; no skills were copied into the product.

Agent A owns the differential test/evidence. Agent B owns adversarial tests, eight mutation definitions and bounded desired-contract reproductions. Parent owns real HTTP isolation, shared wiring, integration discovery, full checks and this report/handoff. Exactly two subagents were used, with separate file ownership and independent cross-review. No production runtime, source decision, current binding or approval file changed.

Main contains semantic implementation #146/#148 and previous independent validation/delivery #147/#149. Current architecture has separate condition, qualifier, brightness, contradiction and diagnostics modules; the pipeline/eligibility/public routes do not import or execute the semantic runner. The diagnostics runner calls the legacy pipeline for its baseline, so calling both is not an independent oracle. The new test supplies independent literal predicates instead. There is no production legacy-to-shadow adapter on this baseline, and initial GitHub discovery found no open Claude PR. **Direct adapter integration is unavailable**, not PASS. Available merged modules/diagnostics are verified at this exact SHA; see [delivery](semantic-shadow-validation/DELIVERY.md) for final remote observation.

## Differential coverage and oracle classes

`semanticShadowDifferential.test.mjs` generates the pinned fixed cohort independently (`832ede7a…` input digest). It checks all fourteen claims against the existing independent literal host/branch/stem/adverse-star contracts, with real positive and negative witnesses for every current claim. Stored condition trees are inputs to a small explicit test-only conversion, never generators of expected eligibility.

- **16,128** current legacy decisions independently match.
- **14,976** mapped semantic decisions independently match thirteen current predicates.
- **1,152 EXPECTED_UNRESOLVED** mappings remain for formula/year-stem-bound #1. No artificial false result is forced.
- **647/1,152 charts**, **770 claim hits**, **14 withheld claims**, **zero public releases** remain unchanged.
- Default `interpretChart` output is deep-equal before/after diagnostics for every chart; charts, scenario documents and loaded profiles remain unchanged.

The oracle is `RULE_DERIVED_ORACLE` selection mathematics relative to observed placements, not independent proof of those placements, expert source approval or historical outcomes. Source/edition/profile/palace consistency is checked across all seven scenario bindings and profile hashes retained. All three brightness profiles remain unapproved. These binding checks are engineering consistency, not passage authentication.

Existing calendar evidence is reused in full backend CI: thirty published new-moon instants with 86 UTC+7 derived day-boundary checks, two exact modern Vietnamese event dates and eight separately labelled HKO UTC+8 comparisons. No new external calendar claims, golden charts, historical-time assumptions, leap labels or supported-range changes are introduced. Existing independent formation/placement, brightness-profile and source-integrity checks remain in the suite.

## Seven-claim experimental results

The new differential test compares **70,272 diagnostic reading/chart outcomes** with independent test-only scenario predicates. All 61 hypothetical packet counts agree; packet values are comparison targets, not expected-value generators. [Differential evidence](semantic-shadow-validation/differential-evidence.json) includes all per-reading counts and exact real positive/negative/unresolved birth tuples. The previous 311 packet examples and ten note counts are also retained and run through the existing scenario regression.

- #1: eight readings, including host/related/flank exclusions; I1-D4/I1-D6/I1-X have zero positive charts in this cohort, explicitly recorded as `null`.
- #2: nine readings; six-star inclusion gives 28, sole-major/six gives 5. Every represented diagnostic result matches the independent literal selector.
- #7: host-six gives 14. I7-G independently counts 16 but all diagnostics remain unresolved because year stem is not represented.
- #9: Cơ exclusion gives 74; optional note and mandatory exclusion remain distinct.
- #12: host-six exclusion gives 45, with alternative optional-note/scope readings kept separate.
- #13: male-plus-host-six independently gives 30; owner-sex readings stay unresolved rather than being approximated by diagnostics.
- #14: P-T-plus-male independently gives 29 and stays unrepresentable. Source-brightness readings remain bounded: 14L is 96 diagnostic applies/18 unresolved, 14T 96/18, 14P-T 41/15, 14P-L 41/15; independent hypothetical counts are 96, 114, 56 and 41 respectively.

Classification is **51 exact / 4 brightness-bounded / 6 unrepresentable readings**. Unrepresentable readings are unresolved on all 1,152 charts. Unknown profile evidence is not a false predicate or an approval. Even when a bounded reading's apply count happens to equal the hypothetical total, its unresolved cases remain unresolved.

## Adversarial and public isolation checks

`semanticShadowAdversarial.test.mjs` adds 384 independent host-set cases plus 384 double-negations, eighteen exclusion/mandatory-condition permutations, nine invalid qualifier approvals, nine profile cases, eight same-palace/profile/approval relation combinations, malformed relation links and nine disabled-gate shapes. Unknown grammar blocks resolver execution; built-in matching cannot be overridden. Exact condition limits are 64/65 nodes, 8/9 depth, 8/9 children; relation firing limits are explicitly pinned to 64/65. Missing/mismatched/stale profiles do not fall back. Synthetic approval shapes are fixture-only, never human decisions.

`semanticShadowIsolation.integration.test.mjs` uses the real app and a temporary SQLite database: eighteen JSON responses, twelve hostile activation attempts, twelve GET/POST/HEAD probes of diagnostic-like paths, and 122 actual internal diagnostic records before/after public requests. Client bodies, queries and forged headers cannot change public analyze/ask output. All fourteen claim IDs are scanned; interpretation/evidence/source arrays stay empty, prose null, release false, no diagnostic details escape, and later public responses stay identical. Captured console output contains neither sentinel secrets, claim IDs nor birth-field keys. SQLite `total_changes()` and horoscope rows are unchanged, with no sentinels in database files. Existing static no-import/no-direct-stream-write guards remain intact.

These prove selected app/console/SQLite boundaries, not deployed ingress, all filesystem/logging sinks, distributed isolation or an inaccessible adapter. Source absence is scoped honestly: public calculation provenance is explicitly permitted by the existing API contract. A separate strict all-source-absence probe exits 1 with ten visible provenance fields; see S-PUB-01 in the handoff. No interpretation/diagnostics HTTP leak was confirmed.

## Confirmed defects and review corrections

The bounded [desired-contract fixture](../../../backend/test/fixtures/semanticShadowFindings.mjs) and [machine findings](semantic-shadow-validation/desired-contract-findings.json) reproduce three failures, independently confirmed by both agents:

- **SHADOW-D01, medium/high confidence:** deeply nested valid JSON overflows unbounded scenario operator discovery before the compiler guard.
- **SHADOW-D02, low robustness/high confidence:** an in-process brightness approval getter is executed and throws instead of safely rejecting malformed data.
- **SHADOW-D03, medium/high confidence:** a sparse one-reviewer array with length two passes relation/brightness approval shape checks; a synthetic relation becomes internally active and a synthetic brightness grade usable. JSON-null controls reject correctly.

These probes intentionally exit **1**, with timeout/tool errors separately `INCOMPLETE`. They are not registered as green tests that lock in defective behavior. No public exploit, real approval, source disagreement resolution or production claim activation is inferred. Runtime fixes remain with Claude; the explicit [handoff](semantic-shadow-validation/CLAUDE_HANDOFF.md) gives exact inputs, actual/expected results, oracle, severity, confidence, required fixes and exposure assumptions. Overall internal robustness is **FAIL** for these contracts despite ordinary suite success.

Review corrected two low test-evidence issues: firing-bound reporting now pins the actual expected constant, and token scanning covers all fourteen claims rather than the seven scenario IDs. Focused tests were rerun. The first full backend run failed the existing no-import guard because a mutation data entry named the diagnostics runner; that selected gate mutation was replaced with a qualifier-exclusion mutation. The guard and runtime remained unchanged, and the final mutation sample is a changed selected sample, not a claimed improvement of the original mutation. Fresh independent cross-review of current files found no remaining blocker in the delivered tests/tools. Each author's files were reviewed by the other agent; parent owns the scoped verdict. Correctness, oracle independence, security, bounded/light performance, maintainability and implementation residue were reviewed. Visual/browser review is inapplicable to this backend-only change; deployed behavior and missing adapter coverage remain incomplete.

## Mutation, reliability and regression results

From `backend`, run `npm run test:mutation:shadow`. The final [selected sample](semantic-shadow-validation/mutation.json) generates **32: 32 killed, 0 survived, 0 invalid, 0 incomplete**. Eight new semantic mutations cover multi-star conjunction/exact host matching, exclusion removal, inactive qualifier activation, edition/stale-approval isolation, child bounds and unverified relation profiles; twenty-four prior definitions remain. Baseline passes, exact unique anchors, syntax checks, synchronous loader markers, assertion evidence and source/detector hashes are retained. Production files are never persistently mutated. This is selected engineering detection, not whole-engine coverage or source truth. A production shadow-adapter mutation is unavailable because that adapter is absent.

Workloads, child execution and generated set cases are finite/reproducible. Existing seeded Boolean/metamorphic tests also run. No timing threshold, speedup, load-capacity or leak-free-everywhere claim is made. The D01 finding explicitly limits the otherwise passing condition-resource claim.

Final backend `npm run test:ci` passed, with the unchanged floor holding at **95.86% lines / 91.17% branches**. Local CI/coverage and delivery identifiers are recorded in [run evidence](semantic-shadow-validation/run-evidence.json) and [delivery](semantic-shadow-validation/DELIVERY.md). Frontend checks passed 17 files/413 tests, lint and build. Research regression passed 84 of 85, zero fail, one existing Windows symlink skip; that behavior remains unverified. Full-SHA base-anchored integrity checked 2,169 frozen files/187 records/182 comparisons with zero problems/policy changes; freeze found zero additions/changed-existing files. Docs links, fixture classification and diff whitespace checks pass. No browser E2E was added or run; this diff has no browser-specific risk.

## Domain progress, remaining gaps and next steps

Calculation/calendar, placements, formations, time analysis and narrator behavior receive regression coverage; their domain/source confidence and release state are unchanged. Internal interpretation gains independent literal-versus-semantic evidence, and the seven-claim diagnostic paths now have per-chart independent selection oracles. Source validation gains binding/profile-isolation checks, not approvals. Public safeguards gain real HTTP activation/log/persistence attempts. Fourteen claims remain withheld, all brightness profiles unapproved, and expert golden charts remain absent.

Next priorities: Claude repairs the three internal fail-closed defects, then rerun desired-contract probes and add owner-approved runtime regression tests. Publish the shadow adapter PR for exact-SHA integration validation, preserving default/public output and unmapped states. Clarify public calculation provenance scope before any API change. Owner adjudication remains required for seven disputed readings, source-specific brightness, R-CO/R-ZONE and owner-sex/year-stem grammar. Historical calendar truth, expert verification, exhaustive mutation/adversarial coverage, deployed ingress and full adapter parity remain gaps. No merge, deployment or disputed interpretation activation is performed by this agent.
