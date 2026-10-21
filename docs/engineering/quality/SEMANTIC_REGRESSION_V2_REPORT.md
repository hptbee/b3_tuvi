# Independent domain validation and semantic regression V2 — verification report

## Baseline, plan and boundaries

Baseline: `1e82fb9e19eabecdae6b2ea4703ccf4c6740410d`, latest fetched `origin/main` at start, 2026-10-21. Worktree: `D:/Project/b3_tuvi-integ`; branch: `codex/semantic-regression-v2`. The [focused plan](SEMANTIC_REGRESSION_V2_PLAN.md) followed canonical B3 implement/problem-solving → verification → review → fix/revalidation. B3 was resolved from `.b3/home`; no skill bodies were copied. Testing follows the project unit-first policy.

PRs #128–#138 and #140 are in this baseline's ancestry. **#139 is not integrated into this main snapshot.** Its [GitHub PR](https://github.com/hptbee/b3_tuvi/pull/139) is merged into `claude/claim-semantics-08-14`; merge `ecc0c036d4992c6c5b96970231b126a6cef29f38` fails the main-ancestry check. Its accessible framework/test were independently reviewed from Git. V2 tests challenge the existing runtime rather than silently importing Claude-owned files. This prevents a false claim of combined-main verification of all requested PRs.

No file under `backend/src` or `docs/knowledge` changed. Production formulas, registry predicates, brightness profiles, research manifests, source/owner decisions, date support, grants and release permissions remain unchanged. The proposed 1800–2199 verification focus is not product approval. No merge or deployment is performed.

## Test changes and oracle classes

Four unit scripts are registered in the existing Node runner and classified once in [TEST_FIXTURES](../TEST_FIXTURES.md):

- `calendarUtc7Oracle.test.mjs`: 24 independently published new-moon instants, 70 UTC+7 month-start/adjacent-day expectations. `INDEPENDENT_SOURCE_ORACLE` for astronomy; `RULE_DERIVED_ORACLE` for the local-day convention. These are not independent month/year/leap labels or full charts. [Source rows](semantic-regression-v2/calendar-provenance.json) retain identity, URL, date, time and +7/+8 transformations.
- `semanticRegressionV2.test.mjs`: all 14 current literal predicate contracts, 16,128 decisions, plus 16 separate hypothetical selection filters for seven adjudication targets. Current expectations are `RULE_DERIVED_ORACLE` relative to observed placements. Test-only counterfactual counts are not source judgments or activated corrections. One outside-cohort latent case stays separate.
- `conditionalBoundariesV2.test.mjs`: explicit 32-case AND/OR tables across true/false/unknown/unsupported, NOT preservation, absent-star exclusion, eight nested-host/support/exclusion combinations, three profile axes and unsupported brightness within OR. Synthetic `RULE_DERIVED_ORACLE` for structural logic.
- `contradictionRegressionV2.test.mjs`: real complementary cofire, synthetic support/context cases, four target-palace unresolved declarations, exact public-projection invariance and dangling pilot-link rejection. Synthetic engineering boundaries; no real contradiction declaration or source adjudication.

The [previous V1 report](INDEPENDENT_VALIDATION_REPORT.md) remains historical. Its eight HKO cells stay UTC+8 comparators; its structure/default/purity/serialization tests are `SELF_CONSISTENCY_ONLY` except independently literal contracts. Existing placement/math age tests are reused for integration and mutation detection, not relabelled as new evidence. Full historical calendar/source truth and expert goldens remain `UNVERIFIED`; no cross-implementation agreement is called expert validation.

## Calendar provenance and result

The [2007](https://www.astropixels.com/almanac/almanac01/almanac2007gmt.html) and [2023](https://www.astropixels.com/almanac/almanac21/almanac2023gmt.html) original AstroPixels almanacs by Fred Espenak supply twelve new-moon UTC instants each. Manually transcribed instants are transformed by an explicit fixed +7-hour calculation. The new-moon-day rule is stated in Hồ Ngọc Đức's [authored article, accessible mirror](https://honguyenviet.com/amlich/calrules.html); its canonical Leipzig host and the attempted USNO data endpoints were inaccessible during this work. No unavailable source was fabricated.

All 70 expectations match: 48 first/second-day checks and 22 preceding-day checks whose expected lunar day is the independently computed 29/30-day interval. At `2007-02-17T16:14Z`, UTC+7 starts on 17 February and UTC+8 starts on 18 February; the production Vietnamese table matches the +7 day. These data extend calendar evidence without promoting HKO agreement into Vietnamese proof.

Confidence is high for the selected modern instants/arithmetic; the closest selected event is 23 minutes from local midnight. This is independent computed astronomy, not a national civil-calendar authority. New-moon instants alone do not establish month numbering or leap status, even when the 2023 leap-month starts are included. [Reingold/Dershowitz's notes, printed p.102](https://www.cs.tau.ac.il/~nachum/calendar-book/second-edition/errata.pdf) distinguish historical Hanoi +8 before 1968 from +7 later. No universal historical +7 assumption, proleptic Julian/Gregorian decision or full 1800–2199 absolute oracle is asserted.

## Eligibility and semantic preparation

All 16,128 independently expected current decisions match latest-main execution. Existing cohort applicability remains 647/1,152, 770 claim hits, nine claimed palaces. Reference values were not increased or silently updated.

[Candidate data](semantic-regression-v2/candidates.json) records the 16 alternatives, current/candidate membership counts and first gained/lost/retained/negative real inputs. Each is marked `requiresOwnerDecision: true` and `productionActivated: false`. The [Claude handoff](semantic-regression-v2/CLAUDE_HANDOFF.md) explains all seven targets and the adoption process after an exact reviewed decision:

- #1: two current hits; host/tam-phương six-adverse exclusions lose zero, flank scope loses both.
- #2: 22 current hits; six-star alias hypothesis adds six, all cohost charts. Sole-major restriction removes 17. These hypotheses depend on different unresolved source conditions.
- #7: 18 Mão hits; a host-six exclusion removes four. A genuine Dậu near miss stays outside this branch-specific claim.
- #9: 92 hits; Cơ cohost exclusion removes 18.
- #12: 88 hits; host-six, host-six-plus-Thiên-Không and related-zone scopes remove 43, 50 and 73 respectively.
- #13: 96 hits; host-six and male-perspective-only alternatives remove 40 and 48 separately.
- #14: 114 hits; host-six removes 52; union with Vũ removes 58; union with Vũ and Liêm removes 73; male-perspective-only removes 57. The union scenarios bracket an exemption assumption without executing source-brightness semantics.

No suspected over-match becomes a confirmed semantic bug solely because a filter narrows the set. Engine brightness does not stand in for a source-specific classification.

## Contradiction findings and independent review of Claude material

The real #2/#6 complementary pair can cofire without a contradiction. Synthetic declared edges remain unresolved with `winner: null`; eligible real claims may remain internally eligible while the statement's contradiction status suppresses prose. No unsupported invariant of globally clearing eligibility was imposed. Complementary support and distinct contexts do not fabricate edges. Public DTOs remain exactly invariant under synthetic metadata and contain no claim/source/eligibility/sentinel leakage.

Confirmed **V2-Q01, medium/high confidence**: the relation loop in `validateKnowledgeBundle` does not validate the type of `contradicts`/`supports`. [Twelve read-only probes](semantic-regression-v2/metadata-findings.json) produce six TypeErrors for truthy nonarrays and six silent acceptances for falsy nonarrays. Expected: structured rejection of a provided nonlist field. `node backend/scripts/verificationV2Diagnostics.mjs` intentionally exits **1**; this check is **FAIL**, not a green regression or skipped test. The defect is retained as a Claude handoff; public HTTP exploitability is not established.

Confirmed **V2-I01, medium/high confidence**: #139's target branch differs from main; its document/original test are absent from baseline. Recommended: explicit integration if that is intended, followed by the relevant checks.

**V2-D01, low/high confidence for wording**: accessible #139 framework asserts inclusion of cohost charts, while the merged semantic audit carefully says absence of an exclusion is not proof of inclusion. Its unqualified rendering description also needs the internal/public boundary. These are documentation precision recommendations, not adjudication of the source. Exact reproductions, functions, actual/expected behavior, oracle and recommended corrections are in the handoff.

## Bounded mutation results

Run `cd backend` then `npm run test:mutation:v2`. The original ten remain unchanged; nine entries add Boolean/NOT/exclusion, profile isolation, complex clauses, public projection, no fabricated winner and month-start inclusivity. The default V1 command still runs its original ten.

Initial [sample](semantic-regression-v2/mutation-initial.json): generated 19, killed 18, survived 0, invalid 0, incomplete 1. Bypassing a failed-clause null-check caused a TypeError in result construction and was **not counted as killed**. Final [changed sample](semantic-regression-v2/mutation.json): generated 19, killed 19, survived 0, invalid 0, incomplete 0. A distinct bypass of the whole clause block replaces the crashing entry and is caught by the missing-support assertion. This is not an improved kill of the same mutant.

Passing unmutated detector baselines, exact source anchors, syntax checks, actual loader markers, source/detector hashes, finite child timeouts and assertion evidence remain required. Runtime files are not persistently written. Crashes/tool failures remain incomplete. Selected detection is not full-engine mutation coverage or source correctness.

## Local regression evidence

Windows, Node `v22.23.2`; commands were executed, not inferred:

- Focused new tests, fixture classification and existing mutation harness controls: PASS. Focused contradiction test rerun after adding the genuine cofire case: PASS.
- Backend `npm run test:ci`: PASS, existing unit-first runner then integration and coverage floor. 95.39% lines / 91.49% branches. Prior V1 was 95.38% / 91.36%; [coverage artifact](semantic-regression-v2/coverage.json) is execution evidence only.
- Frontend `npm run test:ci`: PASS, 413 tests; `npm run lint`, `npm run build`: PASS. No browser E2E added/run: there is no new browser-specific behavior.
- Root `npm run docs:links:test`, `npm run docs:links`, `git diff --check`: PASS; rerun after final document edits as necessary.
- Full-SHA `RESEARCH_CI_BASE` with `node scripts/research/validate-research.mjs`: PASS, 2,169 frozen files, 187 records, 182 comparisons, zero problems/policy changes. `node scripts/research/freeze-research.mjs --check`: zero would-add/changed-existing files.
- Research CI regression files, including citation planner/integration: 85 tests, 84 pass, zero failures, one existing Windows symlink skip. The skipped behavior remains unverified.
- Desired relation-metadata diagnostic: **FAIL, twelve reproduced cases**; recorded for Claude, no CI assertion was weakened or hidden.

The combined backend suite exercises charts, formations, eligibility, withheld public HTTP output, safe DTOs, internal-only derived age and source integrity. This does not verify staging, containers, deployed ingress, legal rights or a live narrator. No deployment was attempted. Hosted statuses are recorded separately at delivery and are not inferred from local results.

## Review, delivery and next steps

An independent read-only reviewer reproduced all 16,128 decisions and candidate deltas, new conditional/calendar/contradiction tests and the metadata defect. It independently verified eight added mutations, the final complex-clause bypass and initial/final outcome separation. Review dimensions: correctness/oracle independence, provenance/scope, bounded security/reliability, light performance, maintainability/residue. No production/UI changes require visual review. Final report/evidence consistency review found no remaining blocker in the V2 changes. All nineteen detector hashes match delivered files; source-owned defects remain handoffs rather than claims of repaired runtime.

Main was fetched again before delivery and remained `1e82fb9e19eabecdae6b2ea4703ccf4c6740410d`. Implementation commit `c09a88e9bad0a6547c42732d425f2cd815f8b81c`, [Draft PR #142](https://github.com/hptbee/b3_tuvi/pull/142) and the observed queued hosted run are recorded in the [delivery note](semantic-regression-v2/DELIVERY.md). No hosted CI success is inferred from local checks.

The separate [eight-area progress report](SEMANTIC_REGRESSION_V2_PROGRESS.md) distinguishes baseline, new work, measurements, gaps, reliability and next tests for each domain. Immediate next steps are Claude's metadata-shape correction, explicit #139 integration intent, and adjudication of the seven exact claim scopes. Public source-review/release gates remain closed. No expert golden chart, universal Vietnamese calendar oracle, full formula/source proof or arbitrary correctness percentage is claimed.
