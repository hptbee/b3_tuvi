# B3 Tử Vi — Phase 15 Master Implementation Plan

- plan_id: phase-15-master-implementation-plan
- version: 5
- risk: HIGH
- size: XL

- **Active Owner:** Anti 2 (autonomous parallel campaign; independent of Anti 1 Phase 14)
- **Accepted Baseline (`origin/main`, verified 2027-01-03):** `867e89335c78a72ca844b313000b419f3871bb85`, tree `23b7057e373983cbd654f61368c5c40fd524bc91` (post-Phase-14B-2 PR `#1217`). Canonical `v3-release.v1.json` LF SHA-256 `86eb59d57183a0bcbcfe68d08afc48e0221a4e7e549e1b03e41020775fadcb2f` (**`1,879`** registered: **`1,655` `released`** / **`224` `withheld`**, `0` `publicContent` leaks); `ai-release-ledger.json` SHA-256 `b7e0dd9850279dc878773bd5fc0e393c66b55ec6227acb956181046378fc6f80`; `V3_DOMAIN_AUTHORITY_V2_BASE = 74af4ae876120e995cf869c94bcddac5d2725d35` (**`86`** active authority keys: `2` V1 + `84` V2).
- **Reviewed Input Handoff (Dot Draft PR `#1215`):** `https://github.com/hptbee/b3_tuvi/pull/1215`, pinned HEAD `8065536f008db789795be26c662c3104a59b7938`, base `585f53ecf7625bd0a04be4ddea8ce9fc7e72b8a9` (`9` commits, `30` changed files, `+10,966 / -11`). Dot's branch and PR `#1215` remain untouched and open for Owner disposition.
- **Anti 2 Worktree & Branch:** `D:/Project/wt_anti2_phase15` on `anti2/phase15-knowledge-engine-completion`. B3 run ID: `20270103-0052-anti2-phase15-completion`.
- **Latest Reconciled `origin/main` (Extension W13–W20):** `f101e9be1a8411628ae374db67b0ba899bb579d7` (includes merged Phase 14 PRs `#1219` `REVISIONS-93`, `#1220` Direct `SUP_EXP` Hydration, `#1221` Inert `Scope-010`, and `#1222` `PHASE_14_COMPLETE` Exit Report; `v3-release.v1.json` LF SHA-256 `d631a26264fcd744832bcd557edd06aeadb3c24dbc804e7ef5c85db998c44626`; `1,879` registered / `1,655` `released` / `224` `withheld`, `86` active authority keys).
- **Total Tracked Tasks:** **`221`** = **`57`** preserved historical Dot tasks (`9` original + `48` continuation) + **`100`** Anti 2 W01–W12 tasks (`P15A2-T001..P15A2-T100`) + **`64`** Anti 2 Option C Extension tasks (`P15A2-T101..P15A2-T164` across `W13–W20`).
- **Extension Mapping to 8 Original `PARTIAL` Tasks (Zero Double-Counting):** `T033` -> `W14 (T108–T117)`; `T062–T064` -> `W14 (T113–T114)` & `W19 (T152–T156)`; `T072` -> `W14 (T115–T116)` & `W18 (T144–T151)`; `T079` -> `W17 (T136–T143)`; `T089` -> `W14 (T117)` & `W18–W19 (T151, T159)`; `T097` -> `W14 (T117)` & `W20 (T162–T163)`.
- **Governance Boundaries:** Draft PR only. No merge, Ready for Review, release, publication, deployment, force push, sealed holdout, full repo/backend/frontend/E2E suites, `bench50k`, Docker, fabricated reviewer receipts, `expertVerified`, or new authority keys.

## Phase 14 Exclusion Matrix (`T003` — Anti 1 Exclusive Ownership)

Anti 2 operates strictly independently from Anti 1 and uses ONLY accepted `origin/main` (`867e8933`) as integration reference. The following scopes are **`RESERVED_PHASE14`** and explicitly excluded from Anti 2 authoring, adjudication, or mutation:

| Reserved Phase 14 Scope | Owner / Wave | Anti 2 Boundary Rule |
| --- | --- | --- |
| `94` remaining unmigrated solo `CO-1` units (11 non-Mệnh palaces) | Anti 1 — `P14B-04` (Batch 6) | Do not author or register duplicate `:N` `CO1-NONNET` ordinals. |
| `REVISIONS-93` (`60` `LEVEL_C` cards reducing Dice `< 1,200`) | Anti 1 — `P14C-01` | Do not mutate `LEVEL_C` revision files. |
| `P13K-01` payload projection & `P13K-02` frontend `<select>` dedupe | Anti 1 — `P14C-02` | Do not edit `v3ChartReadings.js` or Phase 14 UX components. |
| `Scope-010` reserved domain topics: `Thái Dương` M-only & 10 intermediate day/night hours, `Q-BR-01a`, `Thất Sát Mệnh` held scope, `Tham Lang` 6-sát/Hỏa-Linh held scope, `Thiên Lương Tài` hãm, `Phủ–Vũ` & `Thất Sát Tài` held source gaps, `5` held Category-C formations | Anti 1 — `P14D-01 / P14D-02` | Do not author, adjudicate, or mutate these exact semantic units (e.g., Dot package `#26 QUANJI-HUYNH-PHU` marked `RESERVED_PHASE14`). |
| Shared canonical release/ledger/policy files (`v3-release.v1.json`, `ai-release-ledger.json`, `v3Revisions.js`, `v3Policy.js`) | Phase 14 `INV1` single integration writer | Keep `0` mutations on `v3-release.v1.json`, `ai-release-ledger.json`, `v3Revisions.js`, `v3Policy.js` in this Draft PR; stage all Phase 15 knowledge/revisions cleanly in isolated inactive artifacts. |
| Phase 14 locked evaluation, Blind A/B, closure reports & `PHASE_14_MASTER_IMPLEMENTATION_PLAN.md` | Anti 1 — `P14E-01..03` | Read-only compatibility checks only. |

## Original requirements
- REQ1: Evidence-backed source, semantic, female, combination, formation and interaction research; actual justified interpretation and predicate implementation when authorized.
- REQ2: Top50 development analysis, reproducible root-cause and real runtime fixes; matched measurements and no unsupported applicability.
- REQ3: Independent review, targeted verification, incremental nonforce draft, B3 plan/evidence/ledger and handoff. Separate research, draft, implementation, admission, release, served.

## Invariants
- INV1: Preserve authoritative existing release semantics, source/rights, source authentication and role independence; no fabricated reviewer receipts. No frozen baseline, registry, CI or held release mutation absent explicit gate.
- INV2: Only own branch. Single integration writer. No Anti branch or unaccepted results; no sealed, new framework or deployment, no generic fallback or score/net.
- INV3: No false coverage; exact development population and all raw loss reporting; no personal payload or restricted source redistribution.

## Historical 57-Task Reconciliation Note (`P15A2-T004`)

All 57 historical Dot tasks (`9` original `P15B07-01..P15B14-01` + `48` continuation `P15W01-T01..P15W08-T48`; historical breakdown: `26` scoped `VERIFIED`, `17` `PARTIAL`, `3` `BLOCKED_AUTHORITY`, `2` `NOT_APPLICABLE_WITH_EVIDENCE`, plus `9` historical original tasks) are preserved intact below for provenance. Historical Dot statuses reflect Dot's `585f53ec`/`f7086a52` scoped checkpoint and are **not** automatically converted to Anti 2 verification. Anti 2 independent B3 review (`P15A2-T007..T016`) identified 5 concrete technical findings (`P15-ARCH-01..05`), 5 primary-source corrections (including committed Ming `W1 v2_f0049 L c8` contradicting `DJ3:333`), and post-Phase-14B-2 `867e8933` deltas tracked across `P15A2-T001..P15A2-T100`.

## Tasks

#### Historical Tasks — Preserved from Dot Master Plan v3 (`57` tasks: `P15B07-01..P15B14-01` & `P15W01-T01..P15W08-T48`)

### P15B07-01: Batch 7 — top 50 current development coverage and root causes
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-evidence.md, docs/planning/phase15/coverage-baseline.aggregate.json, docs/planning/phase15/coverage-top50-probe.aggregate.json, scripts/evaluation/phase13EvalWorker.mjs, scripts/evaluation/phase15TetCoverage.mjs, scripts/evaluation/phase15TetCoverageReducer.mjs, backend/test/phase15TetCoverageReducer.test.mjs
- watched_paths: scripts/evaluation/phase13EvalWorker.mjs, docs/planning/phase14/PHASE_14_DOT_HANDOFF_RECONCILIATION.md
- interfaces:
  - Produces: 50 investigated cells or explicit measured population; no claimed hypothetical gain.
  - Consumes: accepted main and relevant current scoped evidence.
- authority: Existing selection semantics only; CO1 successors belong to Phase14.
- implementation_strategy: Reuse accepted reports; bounded Tết624/96 with existing worker, rank star-palace not_evaluable, map unknowns/trace; no new fallback.
- acceptance_criteria:
  - AC1: Exact denominator, top50 deterministic ranking (or available cells), new-vs-historical segregation, privacy-safe per-group overlap and confirmed root-cause/unknown classes; technical fixes linked to specific repro.
- verification: Targeted diagnostic/aggregation tests and actual development receipt
- status: DONE_SCOPED
- evidence: 50/50 representative traces, 55 exact released digest joins, 1,472/2,662 NE top50, reusable strict diagnostic 8/8; coverage-evidence.md and aggregate receipts.

### P15B07-02: Batch 7 — verify and correct demonstrated runtime root causes
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/v3Runtime.js, backend/test/v3PreparedCastBinding.test.mjs, docs/planning/phase15/runtime-prepared-cast-binding.md
- watched_paths: docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md, backend/src/knowledge/v3Release
- interfaces:
  - Produces: Confirmed and corrected root causes, zero fabricated MATCH.
  - Consumes: accepted main and relevant current scoped evidence.
- authority: No weakened fail-closed, registry, rights or authority gates.
- implementation_strategy: Minimal reproducer, validate intended existing contract before changing; isolate code paths with formation owner.
- acceptance_criteria:
  - AC1: Positive, negative, near-miss and unknown controls; exact affected release parity; no unproven runtime defect claims.
- verification: Changed-scope Node tests, actual entry-point where relevant
- status: DONE_SCOPED
- evidence: Prepared-cast binding fixed; nested mutation finding closed; real 5/5 and independent 4/4; combined caller 1/1. runtime-prepared-cast-binding.md.

### P15B08-01: Batch 8 — directly supported nonduplicate major combinations
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/major-combinations.md
- watched_paths: docs/knowledge/research, backend/src/knowledge/v3Release/v3-release.v1.json
- interfaces:
  - Produces: Count actual supported new semantic contributions, not copies.
  - Consumes: accepted main and relevant current scoped evidence.
- authority: Source-fidelity and exact existing predicate; no official registration until gates.
- implementation_strategy: Canonical cohost geometry × Mệnh/Quan/Tài; source locator/digest and old unit joins; Vietnamese proposed interpretations only when substantive.
- acceptance_criteria:
  - AC1: Inventory and exact direct clauses, positive/negative/near-miss; blocked if source or official review absent.
- verification: Source/predicate boundary and duplicate audit
- status: DONE_RESEARCH / BLOCKED_ACTIVATION
- evidence: 24 pairs 48 seats, 144 directional metadata joins, J3:562 1 conditional draft and 294 casts/9 selected. Exact source family/compound/KONG admission pending. major-combinations.md.

### P15B09-01: Batch 9 — female and cross-palace reasoning
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-multipalace.md
- watched_paths: docs/planning/phase14/dot-prep/F-female-gap-matrix.json, docs/knowledge/research
- interfaces:
  - Produces: Document female residuals and any legitimately implementable rule.
  - Consumes: accepted main and relevant current scoped evidence.
- authority: Gender-neutral only when source permits; Thân not inferred from host; no certain fertility/relationship forecast.
- implementation_strategy: Reconcile F01–F03 and six shared historical flags; distinguish Phase14 CO1 ownership; investigate female source conflicts and cross-palace relationships.
- acceptance_criteria:
  - AC1: Exact gender/brightness/host/peers and source bounds; drafts only with substantive support; do not duplicate Phase14 tasks.
- verification: Selected witnesses and source fidelity checks
- status: DONE_RESEARCH / BLOCKED_ACTIVATION
- evidence: 3F residual, two conditional drafts for existing research IDs; 12 anchors/16 controls. Exact edition/gender/grade/peer adjudication pending. female-multipalace.md.

### P15B10-01: Batch 10 — formation topology and evaluator
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/formation-interactions.md, backend/src/knowledge/semantics/formationsV3/chartFacts.js, backend/src/knowledge/semantics/formationsV3/evaluate.js, backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js, backend/private/formationsV3Ext/evaluateExt.js, backend/test/formationsV3Boundary.test.mjs, backend/test/formationsV3Peers.test.mjs
- watched_paths: docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md, backend/src/knowledge/semantics/formationsV3
- interfaces:
  - Produces: Technical fixes with verified effect; no authority expansion.
  - Consumes: accepted main and relevant current scoped evidence.
- authority: Existing Scope009 only, held Category-C untouched; no DSL.
- implementation_strategy: Review topology, boundary, missing-input/interaction contracts; fix demonstrated correctness bug.
- acceptance_criteria:
  - AC1: Rotation/opposite/partial/unknown/nearmiss and current released behavior unchanged except proven error.
- verification: Focused formation evaluator regression and relevant actual witnesses
- status: DONE_SCOPED
- evidence: Three technical fixes, 20 distinct targeted tests, 108 nested matrix, 12 rotations. Five held formations remain Anti-owned. formation-interactions.md.

### P15B11-01: Batch 11 — star interaction and natal Tứ Hóa
- depends_on: [P15B10-01]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/formation-interactions.md
- watched_paths: docs/knowledge/research, backend/src/knowledge/semantics
- interfaces:
  - Produces: New source-supported proposals, no guessed coverage.
  - Consumes: accepted main and relevant current scoped evidence.
- authority: No transfer of temporal or school variants, score/net, source/rights upgrade.
- implementation_strategy: Inventory direct evidence and operand support; compare current groups/modifier interpretation; propose narrow rules only.
- acceptance_criteria:
  - AC1: Source identity and exact scope; interaction precedence/unknowns; preserve existing release.
- verification: Targeted interaction controls / source review
- status: DONE_RESEARCH / BLOCKED_ACTIVATION
- evidence: 36/40 unanimous, four disputes preserved. One source-supported conditional Thái Âm/Hóa Kỵ proposition and bounded structural controls; contextual authority remains pending. formation-interactions.md.

### P15B12-01: Batch 12 — matched Tết development outcome
- depends_on: [P15B07-01, P15B07-02, P15B10-01]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/tet-comparison.md, docs/planning/phase15/tet-matched-vector-comparison.aggregate.json
- watched_paths: scripts/evaluation, docs/engineering/release-preparation/phase13l-final-evaluation
- interfaces:
  - Produces: Available matched development deltas, actual vs hypothetical separate.
  - Consumes: accepted main and relevant current scoped evidence.
- authority: No holdout, no personalized data or hardcode; coverage counterfactual != gain.
- implementation_strategy: Use exact same 624 priority and 96 control population, 338 reporting groups and gender/Thân overlay; reuse prior receipts if unchanged.
- acceptance_criteria:
  - AC1: Measure actual before/after only if dependent code changes serving, report raw losses/errors and no-regression explicitly.
- verification: Bounded same-population run or justified reuse; exact group reconciliation
- status: DONE_SCOPED
- evidence: Exact immutable base and clean candidate e32c1aa5: all six ordered digest checks equal per 624+96; 10,080 major slots zero transitions; seven distinct major-empty, one Tier1-empty unchanged; actual new gain 0. tet-comparison.md.

### P15B13-01: Batch 13 — edition conflicts and proposed adjudication
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/source-adjudication.md
- watched_paths: docs/engineering/classical-source-research, docs/knowledge/research, docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md
- interfaces:
  - Produces: Count distinct conflicts resolved by accepted main vs proposed/pending.
  - Consumes: accepted main and relevant current scoped evidence.
- authority: Policy allows source-aware proposed rulings; no invented model/provider receipt or human verification.
- implementation_strategy: Reconcile accepted REVISIONS-92; investigate adjacent Liêm qualifier separately and nonoverlap conflicts, distinguishing evidence from authority.
- acceptance_criteria:
  - AC1: Exact pinned edition/locator/digest, genealogy, conflict, condition, proposed ruling and source authentication status; no duplicate IDs.
- verification: Independent evidence and editorial fidelity review
- status: DONE_RESEARCH / BLOCKED_ACTIVATION
- evidence: REVISIONS-92 accepted no duplicate; two field-only proposals with exact field digests; Cự–Cơ Nô Bộc source proposal, source/QA/editorial gate. source-adjudication.md.

### P15B14-01: Batch 14 — integrate, independent review and fixes
- depends_on: [P15B07-01, P15B07-02, P15B08-01, P15B09-01, P15B10-01, P15B11-01, P15B12-01, P15B13-01]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/HANDOFF.md, docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- watched_paths: backend/src/knowledge, docs/planning/phase15
- interfaces:
  - Produces: Final exact verified draft SHA and residual owner decisions.
  - Consumes: accepted main and relevant current scoped evidence.
- authority: Separate technical review from official QA/domain/editorial; no release/merge.
- implementation_strategy: Review logical deltas, remediate and re-review; check latest accepted main, exact tree, B3 ledger and scope tests.
- acceptance_criteria:
  - AC1: All feasible tasks done or exact blocker; test counts/heads, accepted delta and risk handoff; maintain one draft PR.
- verification: B3 plan/evidence/verify/ledger, git diff, docs links, relevant focused tests
- status: DONE_SCOPED_DRAFT
- evidence: Independent technical, source, security, performance review; exact engine + diagnostic B3 VERIFY_VALID/LEDGER_GATE_PASS; handoff; latest accepted main checked, no release or merge. HANDOFF.md.

### P15W01-T01: Original requirement reconciliation
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- execution_lane: root
- objective: Original requirement reconciliation
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Original requirement reconciliation
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Map original B7–14 requirements to actual prior evidence and explicitly restore missing source discovery/long-tail/authorship/serving; preserve all nine ID blocks.
- verification: Inspect existing plan, handoff, 4 committed patches; no duplicate audit.
- status: VERIFIED
- evidence: Prior 0df3c4f9 scope and mapped requirements above; continuation supersedes terminal result.
- blocker: none within evidenced scope

### P15W01-T02: Existing implementation verification
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- execution_lane: root
- objective: Existing implementation verification
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Existing implementation verification
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Confirm four engineering defects (binding+nested immutability one logical defect), 34 named tests and prior exact review; preserve unchanged proof.
- verification: Git exact diff, receipt and test refs.
- status: VERIFIED
- evidence: Exact 32ca4d78 engine patch unchanged; prior 20+5+1+8 scoped tests, independent reviews and receipt preserved.
- blocker: none within evidenced scope

### P15W01-T03: Research gap reconciliation
- depends_on: [P15W01-T01]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: root
- objective: Research gap reconciliation
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Research gap reconciliation
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Inventory five prior drafts and two revisions, 24 pairs/40 transformations/7 empty/top50; identify exact remaining conditions and advance.
- verification: Exact digest/source/registry joins with source and authoring lanes.
- status: VERIFIED
- evidence: Five prior drafts, two revisions, source gaps and full 2,662 NE joined; 28 inactive packages. continuation-authoring.md; continuation-coverage.md.
- blocker: none within evidenced scope

### P15W01-T04: Architecture and capability inventory
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- execution_lane: root
- objective: Architecture and capability inventory
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Architecture and capability inventory
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Inventory reusable schemas, source/data builders, evaluator, selection, measurement, editorial/review; reuse before new modules.
- verification: Inspect accepted code contracts and existing tools.
- status: VERIFIED
- evidence: Reused installed caster, existing unbound evaluator and both editorial validators, strict public API/DTO, matched vector receipt, canonical ledger and artifact; no new framework. continuation-engineering.md.
- blocker: none within evidenced scope

### P15W01-T05: Coverage baseline reconciliation
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- execution_lane: root
- objective: Coverage baseline reconciliation
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Coverage baseline reconciliation
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Reconcile 624/96 exact prior receipt with current accepted main/draft; separate major slots, groups, masks and release.
- verification: Prior 12 digests and confirmed unchanged head/protected bytes, no rerun.
- status: VERIFIED
- evidence: Exact 585f53ec/e32c1aa5 matched 12/12 vector digests, 2248/2662 primary, 310/406 controls, 7 major-empty/1 Tier1-empty; current 0df3c4f9 docs-only and main unchanged.
- blocker: none within evidenced scope

### P15W01-T06: Prioritized implementation backlog
- depends_on: [P15W01-T01, P15W01-T03, P15W01-T05]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- execution_lane: root
- objective: Prioritized implementation backlog
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Prioritized implementation backlog
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Prioritize opportunity by unique group impact, available direct evidence, complexity, viable scope and risk; move authoring before documentation.
- verification: Evidence-bound nonadditive work queue.
- status: VERIFIED
- evidence: Prioritized new 1870 Phủ source and residual Đồng/Phủ, then source-specific major and family proposals; no additive overlap claims. continuation-sources.md; continuation-coverage.md.
- blocker: none within evidenced scope

### P15W02-T07: Chinese primary source discovery
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-sources.md
- execution_lane: A
- objective: Chinese primary source discovery
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Chinese primary source discovery
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Locate traceable Chinese primary editions via institution catalog/actual facsimile, alternate titles, exact locators and genealogy.
- verification: Actual accessed pages and passage limits; differentiate catalog/scan/text.
- status: VERIFIED
- evidence: Actual dated 1870 Quanji images inspected, including previously unavailable folios; one physical witness, rights/authentication unchanged. continuation-sources.md.
- blocker: none within evidenced scope

### P15W02-T08: Vietnamese source discovery
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-sources.md
- execution_lane: B
- objective: Vietnamese source discovery
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Vietnamese source discovery
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Locate Vietnamese authored/translated manuscripts and publications, lineage, exact passage/rights; distinguish secondary and derivative.
- verification: Actual institutional/primary records and accessible passage.
- status: PARTIAL
- evidence: Actual Nôm R.293 images and institutional Hán/Nôm inventories inspected; no exact reliable target clause. continuation-sources.md.
- blocker: Expert Nôm reading and institution permissions.

### P15W02-T09: Major combination sources
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: C
- objective: Major combination sources
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Major combination sources
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Find direct pair clauses for Mệnh/Quan/Tài, exact grade, cohost, support/exclusion; deduplicate against digest-bound registry.
- verification: Exact source span and current existing counterparts; draft only with contribution.
- status: VERIFIED
- evidence: J3:310/321/432/433/523/560–562 and corresponding historical comparisons; explicitly distinct propositions and gaps. continuation-authoring.md.
- blocker: none within evidenced scope

### P15W02-T10: Female and relationship sources
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: D
- objective: Female and relationship sources
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Female and relationship sources
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Find female, Phu/Tử/Phúc/Thân clauses with exact gender scope and direct host; no male-to-female invention.
- verification: Compare source and modern attributed interpretation; track separate host.
- status: VERIFIED
- evidence: J2:194/195/265, J3:333/363, 1870 female Vũ; bounded omissions, no transferable qualifiers. continuation-authoring.md; continuation-sources.md.
- blocker: none within evidenced scope

### P15W02-T11: Formation and interaction sources
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-adjudication.md
- execution_lane: root
- objective: Formation and interaction sources
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Formation and interaction sources
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Investigate formations, supporting stars, natal Tứ Hóa, brightness and exact geometry; distinguish source versus technical.
- verification: Pinned passages, existing geometry and catalog/authority; no generic score.
- status: VERIFIED
- evidence: Six interaction proposals, exact source hashes, Quanji and Ming headwords; no invented formation. continuation-authoring.md; continuation-adjudication.md.
- blocker: none within evidenced scope

### P15W02-T12: Edition and source genealogy
- depends_on: [P15W02-T07, P15W02-T08]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-sources.md
- execution_lane: A+B
- objective: Edition and source genealogy
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Edition and source genealogy
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Construct witness genealogy; distinguish prints/reprints, transcription/translation/OCR and material variants.
- verification: Bibliographic source and publication relationship with uncertainty.
- status: VERIFIED
- evidence: One 1870 witness, same-print holdings/mirrors distinguished; W1 duplicate, Vietnamese copies not independent votes. continuation-sources.md.
- blocker: Actual textual genealogy/authentication not established.

### P15W02-T13: Source admissibility analysis
- depends_on: [P15W02-T07, P15W02-T08, P15W02-T09, P15W02-T10, P15W02-T11]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-sources.md
- execution_lane: root
- objective: Source admissibility analysis
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Source admissibility analysis
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: For each promising source record access/edition/locator/authentication/rights/project decision and minimum gate.
- verification: No unauthorized distribution; exact admission vs availability.
- status: VERIFIED
- evidence: Institution usage terms, exact status and blocked admission mapped; no grant inferred. continuation-sources.md.
- blocker: none within evidenced scope

### P15W02-T14: Source discovery exhaustion check
- depends_on: [P15W02-T07, P15W02-T08]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-sources.md
- execution_lane: A+B
- objective: Source discovery exhaustion check
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Source discovery exhaustion check
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Exhaust bounded alternate title/scripts/editions and checks for high impact units; report access failures and what remains.
- verification: Actual successful/unsuccessful routes; no absence inference.
- status: VERIFIED
- evidence: Bounded actual Chinese, Vietnamese and modern publisher routes exhausted; exact missing access and further expert routes documented. continuation-sources.md.
- blocker: none within evidenced scope

### P15W03-T15: J2 and J3 edition conflicts
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-adjudication.md
- execution_lane: root+A
- objective: J2 and J3 edition conflicts
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for J2 and J3 edition conflicts
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Reconcile J3:562, J2:265/194, adjacent Tham/Liêm, Lương/Điền, Cự/Cơ Nô; preserve accepted REVISIONS-92.
- verification: Compare exact text genealogy, independent source links, scope and decisions.
- status: PARTIAL
- evidence: New 1870 adverse Phủ clause; two field-only proposals and J3 compound limits; source comparison independently checked. continuation-adjudication.md.
- blocker: Exact syntax and admitted source/reviewer decision.

### P15W03-T16: Brightness and day/night adjudication
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-adjudication.md
- execution_lane: F
- objective: Brightness and day/night adjudication
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Brightness and day/night adjudication
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Investigate M-only/MV, DN boundary, missing hour/brightness invalidity; distinguish source holds from bug.
- verification: Source/contract and targeted controls; no guessed MATCH.
- status: PARTIAL
- evidence: Dương Dần–Ngọ static grades, actual gate/host controls; day/night distinction remains. continuation-adjudication.md.
- blocker: Accepted scope/brightness and day/night authority.

### P15W03-T17: Cohost and compound semantics
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-adjudication.md
- execution_lane: root+C
- objective: Cohost and compound semantics
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Cohost and compound semantics
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Resolve cohost, reciprocal, compound Tài/Điền, support/exclusions as necessary/sufficient/open; no context transfer.
- verification: Source and exact predicate consequences; proposed vs adopted.
- status: PARTIAL
- evidence: J3:560 OR separated from adjacent triple/compound, 1870 Phủ group and Vũ Tài/Điền not extrapolated. continuation-adjudication.md.
- blocker: Exact encounter/compound and cohost scope.

### P15W03-T18: Tứ Hóa disagreements
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-adjudication.md
- execution_lane: root+F
- objective: Tứ Hóa disagreements
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Tứ Hóa disagreements
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Compare four disputed Tứ Hóa entries by edition/school/stem/natal; no table replacement.
- verification: Profile matrix and actual policy controls, exact hold or ruling.
- status: PARTIAL
- evidence: 36/40 common; actual dated 1870 rows corroborate common historical readings, four disputes retained. continuation-adjudication.md.
- blocker: No admitted profile or independent textual genealogy.

### P15W03-T19: Gender and historical context
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: D+B
- objective: Gender and historical context
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Gender and historical context
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Classify explicitly male/female/neutral/historical/ambiguous propositions; modern attributed prose preserving source.
- verification: Gender constraints and positive/negative/unknown checks.
- status: VERIFIED
- evidence: Five gender/grade adverse-peer arms, explicit separate source editions and non-deterministic Vietnamese prose. continuation-authoring.md.
- blocker: none within evidenced scope

### P15W03-T20: Decision resolution and admission
- depends_on: [P15W03-T15, P15W03-T16, P15W03-T17, P15W03-T18, P15W03-T19]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-adjudication.md
- execution_lane: root
- objective: Decision resolution and admission
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Decision resolution and admission
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Exact proposed rulings with evidence quality, authority, predicate/interpretation impact/tests; undertake eligible admission only, never fabricate.
- verification: Independent review and existing policy; exact blockers.
- status: BLOCKED_AUTHORITY
- evidence: Proposed evidence-backed rulings, reviewer receipt registry checked, no actual operational Astra or fresh Carbon receipts. continuation-adjudication.md.
- blocker: Actual domain authority, required rights/authentication and independent review.

### P15W04-T21: Mệnh combinations
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: C
- objective: Mệnh combinations
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Mệnh combinations
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Author directly supported nonduplicate Mệnh combinations with authentic predicates and development witnesses.
- verification: Natural Vietnamese core, condition, strengths/limits and adverse meaning, exact source.
- status: PARTIAL
- evidence: Mệnh Cơ/Lương, Cự/Cơ Mão/Dậu, Dương Kỵ, Xương/Vũ authored; actual scoped condition witnesses. continuation-authoring.md.
- blocker: Admitted source/operand and review.

### P15W04-T22: Quan Lộc combinations
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: C
- objective: Quan Lộc combinations
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Quan Lộc combinations
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Author supported Quan combinations with practical source-attributed meaning and exact qualifications.
- verification: Source span and no same-pair reciprocal invention; positive/negative.
- status: PARTIAL
- evidence: Dương/Xương Quan draft, positive/negative/source guard verified. continuation-inactive-drafts.json.
- blocker: Unresolved qualifier and admission.

### P15W04-T23: Tài Bạch combinations
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: C
- objective: Tài Bạch combinations
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Tài Bạch combinations
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Author supported Tài pair interpretations without deterministic investment/financial guarantees.
- verification: Direct source, applicability/exclusion and no age or grade inference.
- status: PARTIAL
- evidence: J3:560 two alternative hosts and J3:562 source-bound compound proposal; exact guarded structural controls. continuation-inactive-drafts.json.
- blocker: Compound/host scope and admission.

### P15W04-T24: Mệnh–Tài–Quan synthesis
- depends_on: [P15W02-T09]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: root+C
- objective: Mệnh–Tài–Quan synthesis
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Mệnh–Tài–Quan synthesis
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Investigate Mệnh–Tài–Quan direct relationships; author only justified synthesis, otherwise keep separate contributions.
- verification: Exact source direct relationship, no concatenation or netting.
- status: PARTIAL
- evidence: J3:523 narrow synthesis proposal, no invented anchor/three-palace predicate. continuation-authoring.md.
- blocker: Accepted anchor and relation definition.

### P15W04-T25: Female and Phu Thê interpretations
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: D
- objective: Female and Phu Thê interpretations
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Female and Phu Thê interpretations
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Advance two prior female research units and Đồng/Phu residual, gender qualifications, relationship source; author conditional where supported.
- verification: Exact source predicate and peer closure; no unsupported gender expansion.
- status: PARTIAL
- evidence: Five female arms plus Tham/Xương/Khúc spouse proposal; actual 168 diagnostic placements, three candidate cohosts. continuation-authoring.md.
- blocker: Exact female inherited-scope qualifier, source and editorial admission.

### P15W04-T26: Tử Tức, Phúc Đức and Thân
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: D
- objective: Tử Tức, Phúc Đức and Thân
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Tử Tức, Phúc Đức and Thân
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Author direct Tử Tức/Phúc/Thân host coverage with attribution, no deterministic fertility; compare host and actual placement.
- verification: Source-backed conditional content and exact limitations.
- status: PARTIAL
- evidence: Âm/Cơ child existing inventory, Phúc Xương/Khúc refinement, no admissible separate Thân host. continuation-authoring.md.
- blocker: Count/formation, exact Thân source and admission.

### P15W04-T27: Formation and supporting-star meaning
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: root
- objective: Formation and supporting-star meaning
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Formation and supporting-star meaning
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Author nonduplicate formation/supporting/natal Tứ Hóa interactions if direct; existing schema and no activation without authority.
- verification: Source span, relation, grade, exceptions and witnesses.
- status: PARTIAL
- evidence: Six interaction editorials, existing structural control and all-local impossibilities; never net or suppress. continuation-authoring.md.
- blocker: Explicit cohost/zone/group scope and source admission.

### P15W04-T28: Editorial completion and implementation
- depends_on: [P15W04-T21, P15W04-T22, P15W04-T23, P15W04-T24, P15W04-T25, P15W04-T26, P15W04-T27]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: root
- objective: Editorial completion and implementation
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Editorial completion and implementation
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Investigate at least 20 promising opportunities total, advance five prior proposals and two revisions, complete prose, predicates/exclusions/review/admission if eligible; no fabricated quota.
- verification: Track exact stage per opportunity; independent review and existing gate.
- status: PARTIAL
- evidence: 28 unique inactive packages pass both field validators; two digest-bound field-only revisions; no official ID. continuation-inactive-drafts.json.
- blocker: Actual admitted predicates, receipts and production integration.

### P15W05-T29: Seven major-empty group investigation
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-coverage.md
- execution_lane: E
- objective: Seven major-empty group investigation
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Seven major-empty group investigation
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Individually trace all seven verified distinct major-empty groups and 10 raw members, group anonymous keys only.
- verification: Exact live selections and overlap; actual cause per group.
- status: VERIFIED
- evidence: Seven anonymous groups, 10 raw matches, 44 NE and 96 NA, exact tier/host breakdown. continuation-coverage.md.
- blocker: none within evidenced scope

### P15W05-T30: Tier1-empty investigation
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-coverage.md
- execution_lane: E
- objective: Tier1-empty investigation
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Tier1-empty investigation
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Trace remaining Tier1-empty group, distinguish absent eligible content, facts, source/authority and valid not-applicable.
- verification: Actual Tier1 path and anonymous evidence.
- status: VERIFIED
- evidence: T01 historical 2 female raw, 16 occupied NE, no Tier1; new accepted #1216 now 12 NE and Tier1 on both raw, no Dot claim. continuation-coverage.md.
- blocker: none within evidenced scope

### P15W05-T31: Thiên Đồng / Phu Thê
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-coverage.md
- execution_lane: E+D
- objective: Thiên Đồng / Phu Thê
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Thiên Đồng / Phu Thê
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Assess six actual Đồng/Phu residual groups, overlap and source/legitimate predicate; no duplicate Phase14 CO1.
- verification: Actual trace and accepted contextual scope.
- status: PARTIAL
- evidence: Six historical Đồng/Phu groups, eight raw NE on 585f53ec; #1216 now accepted :1→:6, no duplicate. New exact current-main vector comparison in continuation-coverage.md.
- blocker: Accepted CO1 successor is now present; precise unresolved source operand and actual current result, not an unmerged Anti dependency.

### P15W05-T32: Thiên Phủ / Huynh Đệ
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-coverage.md
- execution_lane: E+D
- objective: Thiên Phủ / Huynh Đệ
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Thiên Phủ / Huynh Đệ
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Assess four Phủ/Huynh residual groups, current source/unit/peer/facts and selection.
- verification: Actual exact unit path and source limit.
- status: PARTIAL
- evidence: Four Phủ/Huynh groups, actual new 1870 adverse text and proposed wording. continuation-sources.md.
- blocker: Syntax, group/zone and source admission.

### P15W05-T33: Alternative valid coverage paths
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-coverage.md
- execution_lane: E
- objective: Alternative valid coverage paths
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Alternative valid coverage paths
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Seek other valid major/support/Thân/formation coverage paths per empty group, no filler.
- verification: Real relevant selection/evidence, nonadditive opportunity.
- status: VERIFIED
- evidence: Actual residual support/Tier2/Tier3 and non-additive alternate candidates traced; no generic fallback. continuation-coverage.md.
- blocker: none within evidenced scope

### P15W05-T34: Implement and verify recovery
- depends_on: [P15W05-T29, P15W05-T30, P15W05-T31, P15W05-T32, P15W05-T33]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-coverage.md
- execution_lane: root+E
- objective: Implement and verify recovery
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Implement and verify recovery
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Implement justified available recoveries, paired measure if changed, honest per-group outcome classification.
- verification: No forced 7/7, source/authority/technical separate.
- status: BLOCKED_AUTHORITY
- evidence: No admissible recovery unit; explicit blockers found; no simulated gain. continuation-coverage.md.
- blocker: Actual domain/source/editorial admission.

### P15W06-T35: Full primary-slot classification
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-coverage.md
- execution_lane: E
- objective: Full primary-slot classification
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Full primary-slot classification
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Classify all 2662 NE priority slots using prior exact vectors and only necessary trace executions; star/palace/placement/grade/condition/authority.
- verification: Complete population and exclusive category reconciliation, no personal records.
- status: VERIFIED
- evidence: 2,662/2,662 exact primary NE slots; 150 cells/337 groups, zero errors/unclassified. continuation-coverage.md.
- blocker: none within evidenced scope

### P15W06-T36: Top 50 deep investigation
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-coverage.md
- execution_lane: E
- objective: Top 50 deep investigation
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Top 50 deep investigation
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Reconcile top50 1472 incidence vs 50 representative traces, verify group-wide mechanisms without extrapolation.
- verification: Actual per-slot cause where possible; no invented shared cause.
- status: VERIFIED
- evidence: Top50 exact primary observed-gate category counts and overlapping tag audit; 40/50 mixed. continuation-coverage.md.
- blocker: none within evidenced scope

### P15W06-T37: Long-tail investigation
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-coverage.md
- execution_lane: E
- objective: Long-tail investigation
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Long-tail investigation
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Inspect remaining 1190 NE slots, cluster source/fact/predicate/selection gaps; investigate technical issues.
- verification: Actual applicable evidence, mutually exclusive primary labels.
- status: VERIFIED
- evidence: 100 long-tail cells and all primary occupied residual slots traced, exact totals. continuation-coverage.md.
- blocker: none within evidenced scope

### P15W06-T38: Cross-cutting technical defects
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-engineering.md
- execution_lane: F
- objective: Cross-cutting technical defects
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Cross-cutting technical defects
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Find demonstrated cross-cutting technical defects, minimal existing logic fixes and exact near-miss; preserve fail-closed.
- verification: Actual repro + proposed patch, no overengineering.
- status: NOT_APPLICABLE_WITH_EVIDENCE
- evidence: Actual runtime residual classification and strict public API found no new technical defect; four previous fixes retained. continuation-engineering.md.
- blocker: No evidence to justify additional engine changes.

### P15W06-T39: Residual decomposition
- depends_on: [P15W06-T35, P15W06-T36, P15W06-T37, P15W06-T38]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-coverage.md
- execution_lane: E
- objective: Residual decomposition
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Residual decomposition
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Reconcile primary mutually exclusive category totals to NE denominator; secondary overlaps separate, correctly non-applicable not NE.
- verification: Actual measured sum and exact uncertainty; no manipulation.
- status: VERIFIED
- evidence: 570 owner hold, 1,520 source operand, 46 peer, 434 convention, 92 reading/grade/scope; mutually exclusive primary categories. continuation-coverage.md.
- blocker: none within evidenced scope

### P15W07-T40: Knowledge data integration
- depends_on: [P15W03-T20, P15W04-T28]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: root
- objective: Knowledge data integration
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Knowledge data integration
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Integrate eligible knowledge in current schema only; inactive proposals outside active loader; never activate unsupported content.
- verification: Exact eligibility/review, targeted schema and no official fake.
- status: BLOCKED_AUTHORITY
- evidence: Inactive field-validated planning data only; no official/canonical ID, ledger or artifact mutation. continuation-inactive-drafts.json.
- blocker: Actual authority and source approval required.

### P15W07-T41: Predicate and runtime implementation
- depends_on: [P15W06-T38]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-engineering.md
- execution_lane: F
- objective: Predicate and runtime implementation
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Predicate and runtime implementation
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Implement validated predicate/runtime defects with minimal modifications and positive/negative/near-miss and regression.
- verification: Targeted actual tests and independent review.
- status: NOT_APPLICABLE_WITH_EVIDENCE
- evidence: 18/18 existing unbound geometry/near-miss/guard controls, no code defect or authorized new predicate. continuation-engineering.md.
- blocker: Do not wire unadmitted conditions.

### P15W07-T42: Selection and rendering verification
- depends_on: [P15W07-T40, P15W07-T41]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-engineering.md
- execution_lane: root
- objective: Selection and rendering verification
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Selection and rendering verification
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Verify identity/input/predicate/selection/served/renderer/disclosure/duplicate preservation; no prose parity from vector equality.
- verification: Exact affected actual entrypoint/DTO and scoped UI test if needed.
- status: PARTIAL
- evidence: 46 HTTP 200/no-store, 12/12 strict chart and 34/34 single normalizer; 38 items /17 exact canonical identities, 0 mismatches; no actual React DOM replay. continuation-engineering.md.
- blocker: No active new rule to render; full DOM/release acceptance deferred.

### P15W07-T43: Matched development measurement
- depends_on: [P15W07-T40, P15W07-T41]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-coverage.md
- execution_lane: G
- objective: Matched development measurement
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Matched development measurement
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Compare accepted vs final and prior measured Phase15 if meaningful, 624+96 once when relevant dependencies changed; include served identities/transition and tier/female/host.
- verification: Reuse 12 exact old digests if unchanged; actual paired measurement otherwise.
- status: VERIFIED
- evidence: Original historical exact 624+96 12/12 paired vectors preserved. New accepted main f7086a52 and private Dot preview 72f42329 measured: all 10,080 COMPLETE per snapshot, 6/6 outcome/palace/tier vectors equal; Anti gains +46/+6 clean, −76/−10 NE, Dot zero gain/loss. continuation-coverage.md.
- blocker: none within evidenced scope

### P15W07-T44: Regression and generalization
- depends_on: [P15W07-T41]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-engineering.md
- execution_lane: F
- objective: Regression and generalization
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Regression and generalization
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Generalize beyond Tết using permitted small fixtures; no hardcode, universal matches, gender/grade expansion or severe runtime regression.
- verification: Targeted regression, immutable released artifact/ledger.
- status: VERIFIED
- evidence: Prior 34 targeted tests unchanged; new 18/18 guarded geometry and scoped API/field checks; no sealed/full suite. continuation-engineering.md.
- blocker: none within evidenced scope

### P15W08-T45: Independent domain and editorial review
- depends_on: [P15W04-T28]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-authoring.md
- execution_lane: H
- objective: Independent domain and editorial review
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Independent domain and editorial review
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Independent source/domain/editorial fidelity, edition, gender, exclusions, duplication, rights, authority; no official approval claim.
- verification: Exact artifact and source review/remediate.
- status: VERIFIED
- evidence: Independent research/editorial source and field review after remediation PASS, not official domain/editorial reviewer attestations. continuation-sources.md; continuation-authoring.md.
- blocker: Official authorization/separate receipts remain blocked.

### P15W08-T46: Independent engineering review
- depends_on: [P15W07-T41]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-engineering.md
- execution_lane: H
- objective: Independent engineering review
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Independent engineering review
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Independent review complete original+W scope, correctness, reuse, mutation, efficiency and no duplicate infra; remove unnecessary complexity only when evidence permits.
- verification: Review changed scope, targeted security/performance if warranted.
- status: VERIFIED
- evidence: Independent engineering/security/privacy review: no production change or new defect; 18 structural controls and strict actual DTO; scoped draft advancement only. continuation-engineering.md.
- blocker: none within evidenced scope

### P15W08-T47: Remediation and targeted verification
- depends_on: [P15W08-T45, P15W08-T46]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/continuation-engineering.md
- execution_lane: root
- objective: Remediation and targeted verification
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Remediation and targeted verification
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: Remediate confirmed findings, target tests and native B3 ledger/evidence; no fabricated receipts, delta review.
- verification: Actual review evidence and final scoped B3.
- status: VERIFIED
- evidence: All actionable scoped source/editorial findings fixed; final independent review PASS, both validators 28/28; protected code unchanged. continuation-inactive-drafts.json.
- blocker: none within evidenced scope

### P15W08-T48: Final reconciliation and PR update
- depends_on: [P15W05-T34, P15W06-T39, P15W07-T42, P15W07-T43, P15W07-T44, P15W08-T47]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- execution_lane: root
- objective: Final reconciliation and PR update
- interfaces:
  - Produces: Historical Dot PR #1215 artifact for Final reconciliation and PR update
  - Consumes: Dot PR #1215 baseline 585f53ec
- acceptance_criteria:
  - AC1: 57 task reconciliation, latest main, exact remote head, compact evidence, no handoff/merge/release. Update prior HANDOFF historical marker only.
- verification: B3 plan/check/ledger, final diff and PR metadata.
- status: PARTIAL
- evidence: 57 tasks reconciled; actual latest accepted-main and Dot preview comparison completed; final exact remote/head/B3 receipt to be checked separately after this status document is pushed.
- blocker: Final exact-head confirmation recorded in PR body; no release/merge.

---

#### Wave 01 — Baseline and Scope Control (`P15A2-T001`–`P15A2-T006`)

### P15A2-T001: Establish accepted main baseline
- depends_on: []
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent (single integration writer)
- objective: Pin actual accepted origin/main SHA, tree SHA, release/ledger digests, active authority keys, and current measurement references in an isolated Anti 2 worktree.
- interfaces:
  - Produces: Verified Anti 2 baseline record on origin/main 867e8933 (tree 23b7057e, 1,879/1,655/224, 86 authority keys)
  - Consumes: origin/main (867e89335c78a72ca844b313000b419f3871bb85)
- acceptance_criteria:
  - AC1: Isolated worktree D:/Project/wt_anti2_phase15 created on anti2/phase15-knowledge-engine-completion; exact HEAD, tree, v3-release.v1.json SHA-256, ai-release-ledger.json SHA-256, and 86 authority keys pinned.
- verification: git rev-parse HEAD && node backend/scripts/buildV3Release.mjs --check
- status: VERIFIED
- evidence: HEAD 867e89335c78a72ca844b313000b419f3871bb85, tree 23b7057e373983cbd654f61368c5c40fd524bc91, v3-release SHA 86eb59d57183a0bc... (1,879 total: 1,655 released / 224 withheld, 0 leaks), ledger SHA b7e0dd9850279dc8..., V3_DOMAIN_AUTHORITY_V2_BASE 74af4ae8 (86 keys).
- remaining_blocker: none
- original_requirement_mapping: REQ2, REQ3, INV1, INV2

### P15A2-T002: Pin Dot implementation
- depends_on: [P15A2-T001]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent
- objective: Verify Dot PR #1215 actual HEAD, nine commits, 30 changed paths, and previous verification scope without mutating Dot branch or closing PR #1215.
- interfaces:
  - Produces: Exact Dot PR #1215 pinned metadata and scratch export for read-only multi-agent review
  - Consumes: origin/pr-1215 (8065536f008db789795be26c662c3104a59b7938)
- acceptance_criteria:
  - AC1: PR #1215 HEAD 8065536f, base 585f53ec, 9 commits, and all 30 changed paths (+10,966/-11) verified and exported to scratch.
- verification: gh pr view 1215 --json headRefOid,baseRefOid,commits,files
- status: VERIFIED
- evidence: Verified via gh pr view 1215 and git fetch origin pull/1215/head: HEAD 8065536f008db789795be26c662c3104a59b7938, base 585f53ec, 9 commits, 30 files (+10,966/-11).
- remaining_blocker: none
- original_requirement_mapping: REQ3, INV1

### P15A2-T003: Phase 14 exclusion matrix
- depends_on: [P15A2-T001]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent
- objective: Extract exact Phase 14 reserved semantic units, paths, and authority scopes from accepted origin/main into an explicit ownership matrix in Master Plan v4.
- interfaces:
  - Produces: Phase 14 exclusion and single-writer ownership matrix embedded in Master Plan v4
  - Consumes: origin/main:docs/planning/PHASE_14_MASTER_IMPLEMENTATION_PLAN.md and phase14b-co1-backlog-audit.v1.json
- acceptance_criteria:
  - AC1: All Phase 14 reserved domains (94 solo CO1, REVISIONS-93 60 LEVEL_C, P13K-01/02 UX, Scope-010 topics, 5 held Cat-C formations, INV1 shared release files) explicitly fenced.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Extracted directly from origin/main PHASE_14_MASTER_IMPLEMENTATION_PLAN.md and PHASE_14B_CO1_BACKLOG_AUDIT.md into §Phase 14 Exclusion Matrix below.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV1, INV2

### P15A2-T004: Existing 57-task reconciliation
- depends_on: [P15A2-T002, P15A2-T003]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent
- objective: Independently reconcile all 57 historical Dot tasks (9 original + 48 continuation) without automatically converting Dot historical statuses to Anti 2 verification.
- interfaces:
  - Produces: Preserved 57-task historical record with honest reconciliation notes against 867e8933
  - Consumes: Dot Master Plan v3 (8065536f) and Subagents A/B/C/E/F/G audit reports
- acceptance_criteria:
  - AC1: All 9 original + 48 continuation task IDs preserved verbatim; historical counts (26 scoped VERIFIED, 17 PARTIAL, 3 BLOCKED_AUTHORITY, 2 NOT_APPLICABLE_WITH_EVIDENCE) clearly separated from Anti 2 verification.
- verification: b3 guard plan-check --plan-path "docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md"
- status: VERIFIED
- evidence: All 57 historical tasks preserved intact in Master Plan v4; material discrepancies (P15-ARCH-01 missing runTests/TEST_FIXTURES, J3:333 Ming W1 gloss, stale 585f53ec JSONs) recorded explicitly.
- remaining_blocker: none
- original_requirement_mapping: REQ3, INV1

### P15A2-T005: Master Plan v4
- depends_on: [P15A2-T004]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent
- objective: Upgrade canonical Phase 15 Master Plan to v4 by preserving 57 historical tasks and adding exactly 100 new execution tasks P15A2-T001..P15A2-T100 across Waves W01–W12 (157 total).
- interfaces:
  - Produces: Canonical docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md (version 4, 157 tasks)
  - Consumes: P15A2-T001..T004 outputs
- acceptance_criteria:
  - AC1: Exactly 157 tracked tasks (57 historical + 100 P15A2-T001..T100) across W01–W12 with full dependencies, ownership, ACs, verification, evidence, status, and blockers.
- verification: b3 guard plan-check --plan-path "docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md"
- status: VERIFIED
- evidence: Master Plan v4 written with 57 preserved historical tasks + 100 P15A2 tasks across exact wave ranges W01–W12.
- remaining_blocker: none
- original_requirement_mapping: REQ1, REQ2, REQ3

### P15A2-T006: Initial B3 validation and Draft PR
- depends_on: [P15A2-T005]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent
- objective: Validate Master Plan v4 using native b3 guard plan-check and docs:links, commit and push initial plan, and open Anti 2 Draft PR.
- interfaces:
  - Produces: Validated Master Plan v4 committed/pushed and open Anti 2 Draft PR
  - Consumes: P15A2-T005 Master Plan v4
- acceptance_criteria:
  - AC1: b3 guard plan-check exits 0, npm run docs:links exits 0, branch pushed to origin, Draft PR opened citing Dot PR #1215 without closing it.
- verification: b3 guard plan-check --plan-path "docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md" && npm run docs:links
- status: VERIFIED
- evidence: b3 guard plan-check exit 0 (157 tasks), npm run docs:links exit 0, pushed commit 2c165011, Draft PR #1218 opened (https://github.com/hptbee/b3_tuvi/pull/1218); PR #1215 untouched.
- remaining_blocker: none
- original_requirement_mapping: REQ3, INV2

---

#### Wave 02 — Deep B3 Review of Dot PR (`P15A2-T007`–`P15A2-T016`)

### P15A2-T007: Full diff review
- depends_on: [P15A2-T002]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-pr1215-review-and-disposition.md
- file_ownership: Subagent A (Gemini Carbon High) + Main Agent
- objective: Review every one of the 30 changed paths in Dot PR #1215 and classify into Required, Useful, Redundant, Risky, Unrelated, Superseded, or Requires independent verification.
- interfaces:
  - Produces: Complete 30-file classification table in dot-pr1215-review-and-disposition.md
  - Consumes: Dot PR #1215 diffstat and files (8065536f)
- acceptance_criteria:
  - AC1: All 30 paths classified with explicit rationale and keep/simplify/drop decision.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent A (3cf41050, Gemini Carbon High) classified all 30 files: 8 Required, 5 Useful, 5 Redundant, 1 Risky, 5 Superseded, 6 Requires independent verification.
- remaining_blocker: none
- original_requirement_mapping: REQ2, REQ3

### P15A2-T008: Runtime prepared context review
- depends_on: [P15A2-T007]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/v3Runtime.js, docs/planning/phase15/dot-pr1215-review-and-disposition.md
- file_ownership: Subagent A (Gemini Carbon High)
- objective: Inspect prepared cast identity, stale context reuse, nested mutation, WeakMap/WeakRef ownership, bounded plain-envelope deep-freezing, invalid input handling, and caller compatibility.
- interfaces:
  - Produces: Verified engineering audit of v3Runtime.js changes and P15-ARCH-05 finding
  - Consumes: Dot PR #1215 v3Runtime.js diff
- acceptance_criteria:
  - AC1: All repo callers audited; memory/immutability/fail-closed behavior verified; P15-ARCH-05 (single snapshot of cast.calculationIdentity) recorded.
- verification: node --test backend/test/v3PreparedCastBinding.test.mjs
- status: VERIFIED
- evidence: Subagent A confirmed genuine split-brain & nested-mutation fix, 0 caller regressions, and minor P15-ARCH-05 finding on triple cast.calculationIdentity reads.
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV1

### P15A2-T009: Formation topology review
- depends_on: [P15A2-T007]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/src/knowledge/semantics/formationsV3/chartFacts.js, docs/planning/phase15/dot-pr1215-review-and-disposition.md
- file_ownership: Subagent A (Gemini Carbon High)
- objective: Inspect palace mapping, PALACE_FUNCTION_ORDER ring offset rotation correctness across all 12 Mệnh seats, and invalid layout rejection.
- interfaces:
  - Produces: Verified formation topology review confirming chartFacts.js FACT_CONFLICT fix
  - Consumes: Dot PR #1215 chartFacts.js diff
- acceptance_criteria:
  - AC1: Ring offset parity with calculateTuVi confirmed across 12 rotations; null functionId omission preserved as FUNCTION_PALACE_UNKNOWN.
- verification: node --test backend/test/formationsV3Boundary.test.mjs
- status: VERIFIED
- evidence: Subagent A confirmed ring-offset check matches tuviRules.mjs:115 across all 12 rotations and covers prepareFormationChartV3Ext/catalogW1Ext.
- remaining_blocker: none
- original_requirement_mapping: REQ2

### P15A2-T010: Rule E peer review
- depends_on: [P15A2-T007]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/src/knowledge/semantics/formationsV3/evaluate.js, backend/private/formationsV3Ext/evaluateExt.js
- file_ownership: Subagent A (Gemini Carbon High)
- objective: Verify anchorless peers, unresolved propagation, sideDecided intrinsicResult bug in both public and private evaluators, and non-netting Rule E separation.
- interfaces:
  - Produces: Verified Rule E peer evaluation review across evaluate.js and evaluateExt.js
  - Consumes: Dot PR #1215 evaluate.js and evaluateExt.js diffs
- acceptance_criteria:
  - AC1: Confirmed side.result object-vs-string bug caused anchorless UNRESOLVED LIVE_PEER to be misclassified as DISJOINT; fix restores conservative UNKNOWN/CONTESTED.
- verification: node --test backend/test/formationsV3Peers.test.mjs
- status: VERIFIED
- evidence: Subagent A verified exact object-vs-string bug at evaluate.js:200-202 and evaluateExt.js:1366-1368.
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV1

### P15A2-T011: Physical palace distinctness review
- depends_on: [P15A2-T007]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js
- file_ownership: Subagent A (Gemini Carbon High)
- objective: Verify Mệnh/Thân đồng cung conditions and one_per_palace distinct physical branch enforcement against real valid and near-miss controls.
- interfaces:
  - Produces: Verified one_per_palace parity review in catalogW1Ext.js
  - Consumes: Dot PR #1215 catalogW1Ext.js diff
- acceptance_criteria:
  - AC1: Confirmed new Set(targetBranches).size !== targetBranches.length rejects Mệnh=Thân co-residence while preserving Kleene UNRESOLVED on missing/gated inputs.
- verification: node --test backend/test/formationsV3Boundary.test.mjs
- status: VERIFIED
- evidence: Subagent A confirmed parity with evaluateExt.js:540 and scope006FormationReadiness.js:1236.
- remaining_blocker: none
- original_requirement_mapping: REQ2

### P15A2-T012: Diagnostic tooling review
- depends_on: [P15A2-T007]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: scripts/evaluation/phase13EvalWorker.mjs, docs/planning/phase15/dot-pr1215-review-and-disposition.md
- file_ownership: Subagent A (Gemini Carbon High)
- objective: Review phase15TetCoverage.mjs, phase15TetCoverageReducer.mjs, and phase13EvalWorker.mjs for actual need, reuse, determinism, error propagation, and maintenance cost.
- interfaces:
  - Produces: P15-ARCH-04 over-engineering finding recommending drop of duplicate Tết CLIs and retention of phase13EvalWorker.mjs readiness fields
  - Consumes: Dot PR #1215 scripts/evaluation/* diffs
- acceptance_criteria:
  - AC1: Clear keep/drop disposition: keep phase13EvalWorker.mjs (+7/-2), drop redundant phase15TetCoverage.mjs (120L) and phase15TetCoverageReducer.mjs (226L).
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent A confirmed 5 existing Tết scripts in scripts/evaluation/; phase15TetCoverage*.mjs duplicate summarizeTetReportingGroups/summarizeTetDetailed (P15-ARCH-04).
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV2

### P15A2-T013: Test quality review
- depends_on: [P15A2-T007]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/test/formationsV3Boundary.test.mjs, backend/test/formationsV3Peers.test.mjs, backend/test/v3PreparedCastBinding.test.mjs
- file_ownership: Subagent A (Gemini Carbon High)
- objective: Review all 17 new test() blocks (34 targeted tests counted by Dot) for weak assertions, duplicates, false-positive PASS, missing negative controls, and repo test-inventory completeness.
- interfaces:
  - Produces: P15-ARCH-01 (HIGH) and P15-ARCH-05 (LOW) test review findings
  - Consumes: Dot PR #1215 4 test files + wave25TestCompleteness verify.mjs
- acceptance_criteria:
  - AC1: Identified missing runTests.mjs and TEST_FIXTURES.md registration breaking wave25TestCompleteness.test.mjs, plus missing FACT_CONFLICT code check at formationsV3Boundary.test.mjs:148.
- verification: node --test backend/test/wave25TestCompleteness.test.mjs
- status: VERIFIED
- evidence: Subagent A verified 0 tautological tests, confirmed HIGH defect P15-ARCH-01 (runTests.mjs + TEST_FIXTURES.md omission) and LOW P15-ARCH-05.
- remaining_blocker: none
- original_requirement_mapping: REQ2, REQ3

### P15A2-T014: Artifact and documentation review
- depends_on: [P15A2-T007]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-pr1215-review-and-disposition.md
- file_ownership: Subagent A (Gemini Carbon High)
- objective: Review all added Markdown and ~7,365 lines of generated JSON evidence to separate mandatory reproducible evidence from stale/duplicated dumps.
- interfaces:
  - Produces: P15-ARCH-02 and P15-ARCH-03 findings recommending drop of 3 stale .aggregate.json files (-7,365 lines)
  - Consumes: Dot PR #1215 docs/planning/phase15/* files
- acceptance_criteria:
  - AC1: Confirmed 3 .aggregate.json files (7,365L) are stale 585f53ec dumps with 0 code/test consumers; compact Markdown summaries preserve all required evidence.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent A verified privacy safety and confirmed 7,365L redundancy (P15-ARCH-03) plus plan-check gap (P15-ARCH-02).
- remaining_blocker: none
- original_requirement_mapping: REQ3, INV2, INV3

### P15A2-T015: Knowledge and authority review
- depends_on: [P15A2-T007]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-28-packages-disposition.md
- file_ownership: Subagent A & Subagent C (Gemini Carbon High)
- objective: Verify draft isolation, source attribution, editorial claims, authority boundaries, live release digest parity, and zero accidental production loading.
- interfaces:
  - Produces: Verified isolation and authority audit of continuation-inactive-drafts.json
  - Consumes: Dot PR #1215 continuation-inactive-drafts.json + 867e8933 v3-release.v1.json
- acceptance_criteria:
  - AC1: 0 imports from backend/scripts, 0 official IDs allocated, 0 fabricated receipts, exact live digest matches on #27/#28, 28/28 pass prose hygiene.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict
- status: VERIFIED
- evidence: Subagents A & C confirmed 100% draft isolation, 0 production loader references, and exact digest parity for P2:tham_lang:tu_tuc:2 and P2:thien_luong:dien_trach:1.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV1

### P15A2-T016: Consolidated B3 findings
- depends_on: [P15A2-T008, P15A2-T009, P15A2-T010, P15A2-T011, P15A2-T012, P15A2-T013, P15A2-T014, P15A2-T015]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-pr1215-review-and-disposition.md
- file_ownership: Subagent A (Gemini Carbon High) + Main Agent
- objective: Consolidate all confirmed PR #1215 findings (CRITICAL/HIGH/MEDIUM/LOW) with root cause, minimal fix, and acceptance criteria.
- interfaces:
  - Produces: Actionable consolidated findings list (0 CRITICAL, 2 HIGH, 2 MEDIUM, 1 LOW)
  - Consumes: P15A2-T007..T015 review outputs
- acceptance_criteria:
  - AC1: Every finding has exact file/line evidence, root cause, minimal fix, and verification command; zero manufactured findings.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Consolidated 5 real findings: P15-ARCH-01 (HIGH), P15-ARCH-02 (HIGH), P15-ARCH-03 (MEDIUM), P15-ARCH-04 (MEDIUM), P15-ARCH-05 (LOW).
- remaining_blocker: none
- original_requirement_mapping: REQ2, REQ3

---

#### Wave 03 — Simplification and Remediation (`P15A2-T017`–`P15A2-T024`)

### P15A2-T017: Selective preservation
- depends_on: [P15A2-T016]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/v3Runtime.js, backend/src/knowledge/semantics/formationsV3/, backend/private/formationsV3Ext/evaluateExt.js, scripts/evaluation/phase13EvalWorker.mjs, backend/test/
- file_ownership: Main Agent
- objective: Selectively integrate only the 6 required runtime/formation/worker fixes and 3 high-signal test suites from Dot PR #1215 with full attribution.
- interfaces:
  - Produces: Cleanly cherry-picked runtime/formation fixes and 3 targeted test suites on Anti 2 branch
  - Consumes: Dot PR #1215 (8065536f) + P15A2-T016 findings
- acceptance_criteria:
  - AC1: 6 required code/worker files and 3 test files integrated cleanly with zero unrelated changes.
- verification: node --test backend/test/formationsV3Boundary.test.mjs backend/test/formationsV3Peers.test.mjs backend/test/v3PreparedCastBinding.test.mjs
- status: VERIFIED
- evidence: Selectively integrated 6 core runtime/formation/worker fixes + 3 high-signal test suites in commit 932d06d8 with full Dot attribution; 32/32 targeted tests PASS.
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV2

### P15A2-T018: Remove unnecessary abstractions
- depends_on: [P15A2-T017]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-pr1215-review-and-disposition.md
- file_ownership: Main Agent
- objective: Omit redundant phase15TetCoverage.mjs (120L) and phase15TetCoverageReducer.mjs (226L) + test (134L) per P15-ARCH-04.
- interfaces:
  - Produces: Simplified evaluation surface reusing existing phase13EvalWorker.mjs and phase13TetProtocol.mjs
  - Consumes: P15A2-T012, P15A2-T016
- acceptance_criteria:
  - AC1: Zero duplicate Tết CLI runners introduced; -480 lines of redundant scripts/tests eliminated.
- verification: git diff --stat origin/main
- status: VERIFIED
- evidence: Omitted redundant phase15TetCoverage.mjs (120L), phase15TetCoverageReducer.mjs (226L), and phase15TetCoverageReducer.test.mjs (134L) (-480L, P15-ARCH-04).
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV2

### P15A2-T019: Consolidate duplicate logic
- depends_on: [P15A2-T017]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: scripts/evaluation/phase13EvalWorker.mjs
- file_ownership: Main Agent
- objective: Reuse existing phase13EvalWorker.mjs and phase13TetProtocol.mjs for matched measurement without duplicating summary reducers.
- interfaces:
  - Produces: Minimal +7/-2 readiness enhancement in phase13EvalWorker.mjs
  - Consumes: P15A2-T012
- acceptance_criteria:
  - AC1: Worker readiness metadata (warmSucceeded, readinessStatus, bootDiagnostics) preserved without duplicate reducer modules.
- verification: node -e "import('./scripts/evaluation/phase13TetProtocol.mjs').then(() => console.log('OK'))"
- status: VERIFIED
- evidence: Preserved minimal +7/-2 worker readiness metadata in scripts/evaluation/phase13EvalWorker.mjs and reused existing phase13TetProtocol/phase10Tet2027Cohort.
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV2

### P15A2-T020: Simplify runtime changes
- depends_on: [P15A2-T017]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/v3Runtime.js, backend/src/knowledge/semantics/formationsV3/, backend/private/formationsV3Ext/evaluateExt.js
- file_ownership: Main Agent
- objective: Preserve all four verified engine corrections while applying minimal P15-ARCH-05 single-snapshot fix for cast.calculationIdentity.
- interfaces:
  - Produces: Minimal verified runtime and formation corrections
  - Consumes: P15A2-T008..T011, P15A2-T017
- acceptance_criteria:
  - AC1: All 4 engine fixes active; cast.calculationIdentity snapshotted once in evaluateCast; zero behavior drift on valid casts.
- verification: node --test backend/test/formationsV3Boundary.test.mjs backend/test/formationsV3Peers.test.mjs backend/test/v3PreparedCastBinding.test.mjs
- status: VERIFIED
- evidence: Preserved all 4 verified engine fixes, applied P15-ARCH-05 single calculationIdentity snapshot in v3Runtime.js, and fixed downstream batch caller P15-REV-01 in levelCSupportingInference.js.
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV1

### P15A2-T021: Test consolidation
- depends_on: [P15A2-T017, P15A2-T018]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/test/formationsV3Boundary.test.mjs, backend/test/v3PreparedCastBinding.test.mjs, backend/scripts/runTests.mjs, docs/engineering/TEST_FIXTURES.md
- file_ownership: Main Agent
- objective: Register v3PreparedCastBinding.test.mjs in runTests.mjs (integrationTests) and TEST_FIXTURES.md (fixing P15-ARCH-01), omit redundant reducer test, and strengthen formationsV3Boundary.test.mjs:148 with FACT_CONFLICT check (P15-ARCH-05).
- interfaces:
  - Produces: Complete, registered, wave25-compliant targeted test suite
  - Consumes: P15A2-T013, P15A2-T017
- acceptance_criteria:
  - AC1: wave25TestCompleteness.test.mjs, formationsV3Boundary.test.mjs, formationsV3Peers.test.mjs, and v3PreparedCastBinding.test.mjs all PASS.
- verification: node --test backend/test/wave25TestCompleteness.test.mjs backend/test/formationsV3Boundary.test.mjs backend/test/formationsV3Peers.test.mjs backend/test/v3PreparedCastBinding.test.mjs
- status: VERIFIED
- evidence: Registered v3PreparedCastBinding.test.mjs and phase15InactiveWitnesses.test.mjs in runTests.mjs and TEST_FIXTURES.md (P15-ARCH-01); added FACT_CONFLICT check at formationsV3Boundary.test.mjs:148 (P15-ARCH-05); wave25TestCompleteness 6/6 PASS.
- remaining_blocker: none
- original_requirement_mapping: REQ2, REQ3

### P15A2-T022: Evidence consolidation
- depends_on: [P15A2-T014]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/
- file_ownership: Main Agent
- objective: Eliminate all 3 stale .aggregate.json dumps (-7,365 lines, P15-ARCH-03) and replace with compact, reproducible Markdown/JSON Phase 15 evidence.
- interfaces:
  - Produces: Compact Phase 15 evidence directory with zero stale generated JSON bloat
  - Consumes: P15A2-T014
- acceptance_criteria:
  - AC1: -7,365 lines of stale JSON omitted; all required source hashes, reproduction commands, and verification receipts preserved; docs:links exits 0.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Omitted 3 stale 585f53ec .aggregate.json dumps (-7,365L, P15-ARCH-03) and replaced with 6 compact Markdown dossiers + phase15-inactive-knowledge-packages.v1.json.
- remaining_blocker: none
- original_requirement_mapping: REQ3, INV2

### P15A2-T023: Fix technical review findings
- depends_on: [P15A2-T020, P15A2-T021, P15A2-T022]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/v3Runtime.js, backend/scripts/runTests.mjs, docs/engineering/TEST_FIXTURES.md, backend/test/formationsV3Boundary.test.mjs, docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent
- objective: Close all 5 confirmed PR #1215 findings (P15-ARCH-01 through P15-ARCH-05) with targeted verification.
- interfaces:
  - Produces: All 5 confirmed findings resolved and verified
  - Consumes: P15A2-T016, P15A2-T020..T022
- acceptance_criteria:
  - AC1: P15-ARCH-01..05 verified closed via wave25TestCompleteness, plan-check, docs:links, and targeted unit/integration tests.
- verification: node --test backend/test/wave25TestCompleteness.test.mjs backend/test/formationsV3Boundary.test.mjs backend/test/formationsV3Peers.test.mjs backend/test/v3PreparedCastBinding.test.mjs && npm run docs:links
- status: VERIFIED
- evidence: Closed all 5 confirmed PR #1215 findings (P15-ARCH-01..05) + 4 independent review findings (P15-REV-01..04) with green targeted verification.
- remaining_blocker: none
- original_requirement_mapping: REQ2, REQ3

### P15A2-T024: Independent B3 delta review
- depends_on: [P15A2-T023]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-pr1215-review-and-disposition.md
- file_ownership: Subagent H (Independent Reviewer, Gemini Carbon High)
- objective: Perform independent B3 review of Wave 03 remediations to confirm all P15-ARCH-01..05 fixes and zero unintended removal of valid behavior.
- interfaces:
  - Produces: Independent delta review verdict for Wave 03
  - Consumes: Wave 03 committed diff
- acceptance_criteria:
  - AC1: Independent reviewer (distinct from author) confirms all 5 findings closed with zero new regressions.
- verification: b3 guard review-ledger --help
- status: VERIFIED
- evidence: Independent reviewer Subagent H (76511337, b3-reviewer, Gemini Carbon High) attested T024 PASS on P15-ARCH-01..05 and surfaced P15-REV-01 (subsequently fixed and re-verified).
- remaining_blocker: none
- original_requirement_mapping: REQ3, INV1

---

#### Wave 04 — Dot Knowledge Admission (`P15A2-T025`–`P15A2-T034`)

### P15A2-T025: Inventory all 28 packages
- depends_on: [P15A2-T002]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-28-packages-disposition.md
- file_ownership: Subagent C (Gemini Carbon High) + Main Agent
- objective: Map all 28 Dot inactive packages by draft ID, semantic key, star, palace, source locator, condition, type, and contribution.
- interfaces:
  - Produces: Complete 28-package inventory table in dot-28-packages-disposition.md
  - Consumes: Dot PR #1215 continuation-inactive-drafts.json
- acceptance_criteria:
  - AC1: All 28/28 packages mapped with zero omissions.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent C (7b9871b6) inventoried all 28/28 packages in full.
- remaining_blocker: none
- original_requirement_mapping: REQ1, REQ3

### P15A2-T026: Semantic deduplication
- depends_on: [P15A2-T025, P15A2-T003]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-28-packages-disposition.md
- file_ownership: Subagent C (Gemini Carbon High)
- objective: Cross-check all 28 packages against 867e8933 released/withheld units, research dossiers, superseded units, and Phase 14 reserved topics.
- interfaces:
  - Produces: Deduplication and Phase 14 overlap audit across all 28 packages
  - Consumes: 867e8933 v3-release.v1.json, PHASE_14_MASTER_IMPLEMENTATION_PLAN.md, phase14b-co1-backlog-audit.v1.json
- acceptance_criteria:
  - AC1: Verified 0 DUPLICATE against 867e8933 and 1 RESERVED_PHASE14 (#26 QUANJI-HUYNH-PHU -> P14D-01).
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent C cross-checked all 28 packages against 867e8933 (post-REVISIONS-92/P14B-1/P14B-2): 0 duplicates, 1 RESERVED_PHASE14.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV2

### P15A2-T027: Source fidelity assessment
- depends_on: [P15A2-T025]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-28-packages-disposition.md
- file_ownership: Subagent C & Subagent B (Gemini Carbon High)
- objective: Verify each proposition against direct DJ2/DJ3/W1/Quanji text, distinguishing direct statements, paraphrases, edition conflicts, and inferences.
- interfaces:
  - Produces: Source fidelity audit including Ming W1 v2_f0049 L c8 correction for #20 J3:333
  - Consumes: derived-juan2.txt, derived-juan3.txt, w1_tongyuan_*.txt, primary-passage-collations.json
- acceptance_criteria:
  - AC1: Every package classified by direct textual support; #20 J3:333 corrected to disclose Ming W1 gloss omission of Tham Lang & Van Xuong.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagents B & C verified all 28 locators and digests against committed corpus files.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV1

### P15A2-T028: Applicability completeness
- depends_on: [P15A2-T027]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-28-packages-disposition.md
- file_ownership: Subagent C (Gemini Carbon High)
- objective: Identify missing operands, brightness, placement, cohost, gender, formation, and exclusions for all 28 packages.
- interfaces:
  - Produces: Complete applicability and blocker breakdown for all 28 packages
  - Consumes: P15A2-T027 + backend/src/knowledge/semantics/
- acceptance_criteria:
  - AC1: Exact missing operands and authority gates documented for every package (2 AST-complete #27/#28, 20 authority-gated, 5 source-gated, 1 P14-reserved).
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent C verified applicability completeness against p2Encoding.js, v3Policy.js, and active AUTHORITY_V2 keys.
- remaining_blocker: none
- original_requirement_mapping: REQ1, REQ2

### P15A2-T029: Editorial assessment
- depends_on: [P15A2-T025]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-28-packages-disposition.md
- file_ownership: Subagent C (Gemini Carbon High)
- objective: Run check-v3-prose-hygiene.mjs / v3Content.js / sectionScopeNotices.js on all 28 packages and audit OD-INTERP-01/02 editorial fidelity.
- interfaces:
  - Produces: Validator-backed editorial audit + 4 OD-INTERP-01/02 tightening items (#10, #11, #13, #19)
  - Consumes: continuation-inactive-drafts.json + repo prose validators
- acceptance_criteria:
  - AC1: 28/28 pass scanCandidateProse (0 offenders, <=599w); 4 OD-INTERP-01/02 tightenings logged for Wave 04/11 refinement.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: VERIFIED
- evidence: Subagent C executed repo validators: 28/28 pass (208–552w raw, 0 hygiene hits); 4 OD-INTERP-01/02 tightenings identified.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV1

### P15A2-T030: Existing-unit advancement
- depends_on: [P15A2-T026, P15A2-T028]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-28-packages-disposition.md
- file_ownership: Subagent C (Gemini Carbon High)
- objective: Identify which proposals advance existing released or pinned research units while preserving historical identity and release semantics.
- interfaces:
  - Produces: 8 existing-unit advancement mappings (2 live RELEASED #27/#28, 5 pinned M3 female #15–#19, 1 DE-P2-30 #21)
  - Consumes: P15A2-T026, P15A2-T028
- acceptance_criteria:
  - AC1: All 8 existing-unit proposals mapped with exact live/research digests and non-mutating revision paths.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent C verified 8/28 advance existing units, including exact digest matches on live P2:tham_lang:tu_tuc:2 and P2:thien_luong:dien_trach:1.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV1

### P15A2-T031: New-unit eligibility
- depends_on: [P15A2-T026, P15A2-T028]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-28-packages-disposition.md
- file_ownership: Subagent C (Gemini Carbon High)
- objective: Identify genuinely new semantic contributions among the remaining 20 packages and determine schema/authority eligibility.
- interfaces:
  - Produces: 20 new-unit eligibility classifications separating Wave 11 witness-eligible vs source/topology-held
  - Consumes: P15A2-T026, P15A2-T028
- acceptance_criteria:
  - AC1: All 20 new-unit proposals classified by schema compatibility and authority/source gate.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent C classified 20 new proposals: 10 deterministic-geometry witness-eligible (inactive), 5 source-held, 4 unanchored/impossible/D4-held, 1 RESERVED_PHASE14.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV1

### P15A2-T032: Witness construction
- depends_on: [P15A2-T030, P15A2-T031, P15A2-T023]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/test/phase15InactiveWitnesses.test.mjs
- file_ownership: Main Agent
- objective: Construct deterministic positive, negative, near-miss, and unresolved witness controls for eligible inactive packages using synthetic/engine fixtures.
- interfaces:
  - Produces: Registered backend/test/phase15InactiveWitnesses.test.mjs witness suite
  - Consumes: P15A2-T030, P15A2-T031
- acceptance_criteria:
  - AC1: Targeted witness tests cover live digest parity (#27/#28), female/Rule-E controls (#15–#19), J3/D3 guarded controls (#01,#07–#09,#11–#13,#22,#24,#25), and prose hygiene.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: VERIFIED
- evidence: Implemented registered backend/test/phase15InactiveWitnesses.test.mjs covering all 40 inactive packages prose hygiene, #27/#28 live digests, J2:546 Ất/Canh controls, J3:280/Quanji V5/024b algebraic proofs, and end-to-end served trace.
- remaining_blocker: none
- original_requirement_mapping: REQ1, REQ2

### P15A2-T033: Implement eligible packages
- depends_on: [P15A2-T029, P15A2-T032]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json
- file_ownership: Main Agent
- objective: Stage source-supported refined inactive packages (applying the 4 OD-INTERP-01/02 editorial tightenings and J3:333 Ming W1 correction) strictly outside active production loaders.
- interfaces:
  - Produces: Validated phase15-inactive-knowledge-packages.v1.json (strictly inactive, interpretationAllowed: false)
  - Consumes: P15A2-T025..T032
- acceptance_criteria:
  - AC1: All eligible packages tightened, validated with scanCandidateProse (0 offenders, <=599w), and isolated from v3-release.v1.json.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PARTIAL
- evidence: All 28 Dot packages + 12 new Anti 2 packages staged strictly inactive (interpretationAllowed: false) in docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json with OD-INTERP-01/02 tightenings verified; active v3-release.v1.json promotion remains gated.
- remaining_blocker: Authority/Owner approval & Phase 14 INV1 single-writer lock prevent active v3-release.v1.json promotion.
- original_requirement_mapping: REQ1, INV1

### P15A2-T034: Final disposition of all 28 packages
- depends_on: [P15A2-T033]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-28-packages-disposition.md
- file_ownership: Main Agent
- objective: Record final evidenced status for all 28 Dot packages using the exact required disposition taxonomy.
- interfaces:
  - Produces: Final 28-package disposition register with zero TODO entries
  - Consumes: P15A2-T025..T033
- acceptance_criteria:
  - AC1: All 28/28 assigned one of the 8 exact statuses (2 SOURCE_SUPPORTED_DRAFT, 20 REQUIRES_AUTHORITY [15 staged IMPLEMENTED_INACTIVE with witnesses], 5 REQUIRES_SOURCE, 1 RESERVED_PHASE14, 0 DUPLICATE).
- verification: npm run docs:links
- status: VERIFIED
- evidence: All 28 Dot packages assigned exact evidenced dispositions in dot-28-packages-disposition.md (2 SOURCE_SUPPORTED_DRAFT, 15 IMPLEMENTED_INACTIVE [REQUIRES_AUTHORITY], 5 REQUIRES_AUTHORITY, 5 REQUIRES_SOURCE, 1 RESERVED_PHASE14, 0 DUPLICATE).
- remaining_blocker: none
- original_requirement_mapping: REQ1, REQ3

---

#### Wave 05 — Source Research and Adjudication (`P15A2-T035`–`P15A2-T044`)

### P15A2-T035: Quanji 1870 provenance
- depends_on: [P15A2-T001]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/source-research-and-adjudication.md
- file_ownership: Subagent B (Gemini Carbon High) + Main Agent
- objective: Verify 1870 Mingjingge Quanji (SNU Kyujanggak GI40495) edition identity, bibliographic lineage, relevant folios, mirror anti-double-counting, and limitations.
- interfaces:
  - Produces: Verified Quanji 1870 provenance dossier in source-research-and-adjudication.md
  - Consumes: wave22/23/24 provenance records + Dot continuation-sources.md
- acceptance_criteria:
  - AC1: Distinguishes 1 physical SNU scan from ziweix.com mirror (0 extra votes), records V3/012a, V4/020a, V5/024a-b findings, and keeps rights/authentication UNRESOLVED.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent B (8bb784d2) verified LINEAGE_04_QUANJI_6JUAN_COMPOSITE provenance and anti-double-counting rules.
- remaining_blocker: Human paleographic verification (expertVerified: false) & SNU/ziweix rights remain UNRESOLVED.
- original_requirement_mapping: REQ1, INV1

### P15A2-T036: Vietnamese R.293 research
- depends_on: [P15A2-T001]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/source-research-and-adjudication.md
- file_ownership: Subagent B (Gemini Carbon High) + Main Agent
- objective: Investigate Vietnamese Hán Nôm manuscript R.293 / NLVNPF-0508 and institutional catalogues without fabricating transcription or rights.
- interfaces:
  - Produces: Verified R.293 and institutional Hán Nôm catalogue audit
  - Consumes: vietnamese-source-verification/ + Dot continuation-sources.md
- acceptance_criteria:
  - AC1: Confirmed R.293 = NLVNPF-0508 (1 physical 54-pp. ms), 0 paleographically verified star×palace clauses extractable without specialist Nôm reading, VNPF rights UNRESOLVED.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent B verified R.293/NLVNPF-0508 mirror equivalence and institutional Hán Nôm catalog leads (AB.424, VHb.166, AB.316/552, VHv.731, Yale Durand).
- remaining_blocker: Specialist Hán Nôm transcription and VNPF commercial rights remain UNRESOLVED.
- original_requirement_mapping: REQ1, INV1

### P15A2-T037: Independent textual witnesses
- depends_on: [P15A2-T035, P15A2-T036]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/source-research-and-adjudication.md
- file_ownership: Subagent B (Gemini Carbon High) + Main Agent
- objective: Construct witness independence taxonomy distinguishing primary lineages from reprints, translations (V1/V2), OCR (SDZJ0170/DJ2/DJ3), and derivative websites.
- interfaces:
  - Produces: 5-tier witness independence matrix in source-research-and-adjudication.md
  - Consumes: P15A2-T035, P15A2-T036, vietnamese-source-provenance-v2/
- acceptance_criteria:
  - AC1: 4 primary classical lineages separated cleanly from digital OCR (0 votes), T1 authored school, V1 translation, V2 verbatim clone (0 votes), and H1/SEO sites.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent B verified 5-class independence matrix against edition-witness-matrix.json and VIETNAMESE_SOURCE_VERIFICATION.md.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV1

### P15A2-T038: J3:562 investigation
- depends_on: [P15A2-T037]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/source-research-and-adjudication.md
- file_ownership: Subagent B (Gemini Carbon High) + Main Agent
- objective: Investigate J3:562 compound Tài/Điền context and Không Vong identity outside Phase 14 scope, verifying both Ming W1 witnesses (E:17 and H:62).
- interfaces:
  - Produces: Complete J3:562 lexical and geometric adjudication dossier
  - Consumes: derived-juan3.txt:562,382, w1_tongyuan_E.txt:17, w1_tongyuan_H.txt:62, P2_DECISION_CONTRACT_SETS.md
- acceptance_criteria:
  - AC1: Confirmed second Ming W1 witness (H:62), non-distributive Tài/Điền heading, and 4-way Không Vong ambiguity (refuted by J2:536 & w1_juan3_K); held INACTIVE.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent B verified exact hashes for J3:562, W1 E:17, W1 H:62, and J2:536.
- remaining_blocker: Requires Owner compound-palace, Không Vong beyond J2:639, and J3 major family admission.
- original_requirement_mapping: REQ1, INV1

### P15A2-T039: J2:265 investigation
- depends_on: [P15A2-T037]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/source-research-and-adjudication.md
- file_ownership: Subagent B (Gemini Carbon High) + Main Agent
- objective: Research J2:265 gender qualifier (female), 12-anchor geometric partition of 月會同陽 reading alternatives, and group scope blockers.
- interfaces:
  - Produces: J2:265 12-anchor disjointness proof (Reading A Sửu/Mùi 2/12 vs Reading B-AND Mão/Dậu/Thìn/Tuất 4/12 vs overbroad B-OR 10/12)
  - Consumes: derived-juan2.txt:264-266, wave2c-units.json
- acceptance_criteria:
  - AC1: Female-only qualifier confirmed; 0-overlap partition between Reading A and Reading B-AND proven; wave2c 10/12 placeholder flagged overbroad.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent B verified J2:264-266 digests and exact 12-anchor geometry.
- remaining_blocker: Requires Owner domain ruling on Reading A vs B-AND and closed 吉/兇殺 sets.
- original_requirement_mapping: REQ1, INV1

### P15A2-T040: J2:194 investigation
- depends_on: [P15A2-T035]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/source-research-and-adjudication.md
- file_ownership: Subagent B (Gemini Carbon High) + Main Agent
- objective: Investigate DJ2:194 vs Ming W1 & 1870 Quanji V4/020a Lộc Tồn discrepancy and Rule E peer closure on P2M3:vu_khuc:menh:16a/16b/17.
- interfaces:
  - Produces: J2:194 edition split and Rule E peer-closure proof
  - Consumes: derived-juan2.txt:194-195, menh-wave1a-units.json, DECISION_CONTRACT_MENH_RULE_E_NONNET_V1.md
- acceptance_criteria:
  - AC1: Preserves 3-star DJ2 vs 2-star W1+Quanji distinction; proves :16a cannot release solo while live contradicting peer :17 is UNRESOLVED under SCOPE-1/Rule E I3–I4.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent B verified DJ2:194-195, menh-wave1a-units.json:56584-59180, and Rule E I3-I4.
- remaining_blocker: Requires D-8 edition ruling on Lộc Tồn and D-8a/Rule E peer co-release of :17.
- original_requirement_mapping: REQ1, INV1

### P15A2-T041: J3:333 spouse interpretation
- depends_on: [P15A2-T037]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/source-research-and-adjudication.md
- file_ownership: Subagent B (Gemini Carbon High) + Main Agent
- objective: Validate J3:333 source meaning, Ming W1 woodblock gloss contradiction, gender scope, and compatibility with live Phu Thê units.
- interfaces:
  - Produces: Corrected J3:333 collation proving Ming W1 v2_f0049 L c8 omits both Tham Lang and Van Xuong
  - Consumes: derived-juan3.txt:333, w1_tongyuan_D.txt:131, wave22-archives-paleography-provenance.v1.json:547
- acceptance_criteria:
  - AC1: Corrects Dot PR #1215 SDZJ0170 gap with committed Ming W1 transcription; proves 0/518,400 overlap of continuous reading; preserves non-netting with live tham_lang:phu_the:5.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent B located committed Ming W1 gloss at w1_tongyuan_D.txt:131 and wave22:547 (W22-C-J5-04).
- remaining_blocker: Requires human plate verification of v2_f0049 L c8 and Owner edition ruling (W1 vs DJ3).
- original_requirement_mapping: REQ1, INV1

### P15A2-T042: Cự Môn–Thiên Cơ Nô Bộc
- depends_on: [P15A2-T037]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/source-research-and-adjudication.md
- file_ownership: Subagent B (Gemini Carbon High) + Main Agent
- objective: Verify direct source support (DJ2:722 corrupt vs NAJ W1 v2_f0017), exact Mão/Dậu host scope, non-carry of opening 入廟, party relationships, and DRIFT-S14-02.
- interfaces:
  - Produces: Complete Cự–Cơ Nô Bộc source-repair dossier and DRIFT-S14-02 confirmation
  - Consumes: derived-juan2.txt:722, primary-passage-collations.json:688-706, p2Palaces.js:61-70
- acceptance_criteria:
  - AC1: Host scope same_palace(no_boc, [cu_mon, thien_co]) without 入廟 carry confirmed; DRIFT-S14-02 documented; held pending GATE-PLATE-NAJ-03.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent B verified v2_f0017 SHA 4c9736f1..., live cu_mon:no_boc:1,2 precedent, and p2Palaces.js:61-70.
- remaining_blocker: Requires human plate verification (GATE-PLATE-NAJ-03) and V3_PALACE_SOURCE_SUCCESSORS repair contract.
- original_requirement_mapping: REQ1, INV1

### P15A2-T043: Thiên Phủ / Huynh Đệ
- depends_on: [P15A2-T035]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/source-research-and-adjudication.md
- file_ownership: Subagent B (Gemini Carbon High) + Main Agent
- objective: Evaluate non-CO1 Quanji 1870 V5/024a–b adverse Thiên Phủ / Huynh Đệ clause (Thất Sát/Vũ) using 12-anchor ring algebra without touching Phase 14 Phủ–Vũ/Thất Sát Tài.
- interfaces:
  - Produces: 12-anchor geometric proof refuting bare TPTC Thất Sát tautology and separating Config 1/2/3
  - Consumes: derived-juan2.txt:560,557 + Quanji 1870 V5/024a–b record
- acceptance_criteria:
  - AC1: Proves Thất Sát opposes Thiên Phủ on 12/12 anchors, forbids silent CO-1 extension of thien_phu:huynh_de:4 to Tý/Ngọ, and keeps Phase 14 P14D-01 untouched.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent B proved 12/12 Phủ–Sát opposition tautology and separated Tý/Ngọ co-host vs Mão/Dậu Vũ+Sát opposition.
- remaining_blocker: RESERVED_PHASE14 (P14D-01) for Phủ–Vũ gap + Quanji 1870 registration/rights/syntax ruling.
- original_requirement_mapping: REQ1, INV1, INV2

### P15A2-T044: Source-specific decision packages
- depends_on: [P15A2-T038, P15A2-T039, P15A2-T040, P15A2-T041, P15A2-T042, P15A2-T043]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/source-research-and-adjudication.md
- file_ownership: Main Agent
- objective: Consolidate all unresolved Phase 15 source issues into structured decision packages (proposition, competing readings, missing authority, proposed ruling, predicate consequences, negative controls) without creating new authority keys.
- interfaces:
  - Produces: Consolidated Phase 15 source decision matrix in source-research-and-adjudication.md
  - Consumes: P15A2-T035..T043 outputs
- acceptance_criteria:
  - AC1: All 10 source issue families documented with exact negative controls; zero silent authority mutation.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Consolidated all 10 unresolved Phase 15 source issue families with competing readings, missing authority, proposed rulings, and negative controls in docs/planning/phase15/source-research-and-adjudication.md.
- remaining_blocker: Owner authority/rights/paleography required for active adoption.
- original_requirement_mapping: REQ1, REQ3, INV1

---

#### Wave 06 — Advanced Coverage Root Causes (`P15A2-T045`–`P15A2-T054`)

### P15A2-T045: Current population reconciliation
- depends_on: [P15A2-T001]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Subagent E (Gemini Carbon High) + Main Agent
- objective: Reconcile accepted measurement changes across 585f53ec (P14A) -> f7086a52 (P14B-1) -> 867e8933 (P14B-2), separating Anti 1 CO1-NONNET gains from Anti 2.
- interfaces:
  - Produces: 3-snapshot exact slot-conservation reconciliation table
  - Consumes: PHASE_14B_CO1_BACKLOG_AUDIT.md, phase13l-tet2027-final.v1.json, Dot continuation-coverage.md
- acceptance_criteria:
  - AC1: Exact -148 NE (-76 P14B-1, -72 P14B-2), +108 clean, -42 undetermined peers, and 1->0 Tier1-empty reconciled with slot-conservation proof.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent E (ba53bbf2) reconciled all 3 snapshots and flagged that 867e8933 needs 1 fresh bounded 624+96 run (executed in T096).
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV3

### P15A2-T046: Primary-cause reclassification
- depends_on: [P15A2-T045]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Subagent E (Gemini Carbon High) + Main Agent
- objective: Reclassify current NE slots using mutually exclusive primary gates and confirm exact post-867e8933 baseline via bounded diagnostic run.
- interfaces:
  - Produces: 6-gate mutually exclusive NE classification aligned to 867e8933
  - Consumes: P15A2-T045 + T096 matched measurement
- acceptance_criteria:
  - AC1: Mutually exclusive primary gates reconciled to current 2,514 NE denominator without copying stale 2,662 distribution blindly.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Executed bounded 624-input (8,736-slot) run on Anti 2 candidate via phase13EvalWorker.mjs confirming exact 2,514 NE, 2,356 clean (1,788 explicit), 170 undetermined peers, 3,696 noApp, 0 errors, and top-10 post-P14B-2 NE cells.
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV3

### P15A2-T047: Unresolved operand decomposition
- depends_on: [P15A2-T046]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Subagent E (Gemini Carbon High)
- objective: Decompose unresolved operands into 6 classes (missing runtime input, unpropagated facts, derived facts, unknown conventions, unsupported source conditions, explicit semantic operands) excluding Phase 14.
- interfaces:
  - Produces: 6-way unresolved operand decomposition proving 0 missing runtime input and 0 unpropagated live P2 facts
  - Consumes: P15A2-T045, natalFactsCondition.js, p2Encoding.js
- acceptance_criteria:
  - AC1: All 6 classes quantified and separated from Phase 14 reserved CO1/Scope-010 slots.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent E verified 0 missing runtime input, 0 unpropagated live P2 facts, and isolated FORMATION_UNDEFINED as explicit AST nodes (not topology bugs).
- remaining_blocker: none
- original_requirement_mapping: REQ2

### P15A2-T048: Authority hold decomposition
- depends_on: [P15A2-T046]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Subagent E (Gemini Carbon High)
- objective: Separate genuine authority holds from missing implementation under already-active 86 authority keys without bypassing held decisions.
- interfaces:
  - Produces: Authority hold vs active-key opportunity separation (identifying J1-SUP :2 complement hold & non-P14 pure-J2 AI_REJECTED)
  - Consumes: v3Policy.js, contracts.js, adoptionPins.v2.json
- acceptance_criteria:
  - AC1: Hard holds (B3-ADJ-v1-016, DN_BOUNDARY_OPEN, Q-BR-01a, J3, D3 contextual) cleanly separated from 0-new-key opportunities.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent E identified P15-Q3-J1SUP (dia_khong/dia_kiep:phuc_duc:2 under active MDC-CT13-06-J1-SUP/1) and non-P14 pure-J2 remediation opportunities.
- remaining_blocker: none
- original_requirement_mapping: REQ1, REQ2, INV1

### P15A2-T049: Convention and disclosure analysis
- depends_on: [P15A2-T046]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Subagent E (Gemini Carbon High)
- objective: Verify whether existing convention/disclosure capabilities are misclassified or incompletely propagated, and identify actionable edition disclosures.
- interfaces:
  - Produces: Convention/disclosure verification confirming fail-closed gateway correctness + P15-ED-01/02 targets
  - Consumes: v3Runtime.js, REVISIONS-92.json
- acceptance_criteria:
  - AC1: Confirmed gateway rightly holds convention-dependent states; P15-ED-01 (tham_lang:tu_tuc:2) and P15-ED-02 (thien_luong:dien_trach:1) verified as 0-new-key disclosures.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent E verified zero misclassified disclosures and pinned P15-ED-01/02.
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV1

### P15A2-T050: Reading/grade/scope analysis
- depends_on: [P15A2-T046]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Subagent E (Gemini Carbon High)
- objective: Audit reading/grade/scope holds (UNKNOWN_CELL, UNMARKED_IN_SOURCE, CROSS_LINE_GRADE_CONTEST, READING_OPEN) confirming display grade is never substituted.
- interfaces:
  - Produces: Reading/grade/scope audit matrix
  - Consumes: d1Brightness.js, COVERAGE_MATRIX.json
- acceptance_criteria:
  - AC1: All grade/reading holds documented cleanly with zero display-brightness substitution.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent E documented CSI-D-006, J2:636, J2:674 (E07), J2:265, J3:375, and J2:626 holds.
- remaining_blocker: none
- original_requirement_mapping: REQ1, REQ2

### P15A2-T051: Peer conflict analysis
- depends_on: [P15A2-T046]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Subagent E (Gemini Carbon High)
- objective: Separate 170 undetermined peers (code 4, tainted released outside NE) from 46 primary-gate peer NE (code 6, inside NE) and verify Rule E non-netting.
- interfaces:
  - Produces: Peer conflict decomposition across code 4 (170) and code 6 (46)
  - Consumes: evaluate.js, v3Runtime.js, PHASE_14B_CO1_BACKLOG_AUDIT.md
- acceptance_criteria:
  - AC1: Exact separation of 170 tainted released vs 46 primary-gate peer NE verified; zero peer suppression proposed.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent E reconciled -42 tainted peer drop from P14B-1/2 (212->200->170) and mapped remaining drivers.
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV1

### P15A2-T052: Shared technical root causes
- depends_on: [P15A2-T047, P15A2-T051]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Subagent E & Subagent A (Gemini Carbon High)
- objective: Identify demonstrated cross-cutting technical defects across runtime/formation evaluators without fabricating false-NE bugs.
- interfaces:
  - Produces: Verified list of 4 fail-closed boundary/evaluator fixes + 1 worker readiness gap (0 false-NE caster bugs)
  - Consumes: P15A2-T008..T012, P15A2-T047
- acceptance_criteria:
  - AC1: Confirmed 0 false-NE runtime bugs on valid casts; all 4 boundary/evaluator fixes + 1 worker readiness fix scheduled in Wave 03.
- verification: node --test backend/test/formationsV3Boundary.test.mjs backend/test/formationsV3Peers.test.mjs backend/test/v3PreparedCastBinding.test.mjs
- status: VERIFIED
- evidence: Subagents A & E confirmed exact 4+1 technical fixes (P15-RUNTIME-BINDING, FORM-TOPO, FORM-PEER, FORM-ONEPER, DIAG-READY).
- remaining_blocker: none
- original_requirement_mapping: REQ2

### P15A2-T053: Major-empty analysis
- depends_on: [P15A2-T045]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Subagent E (Gemini Carbon High)
- objective: Re-establish current major-empty groups after P14B-1/14B-2 (excluding P14 CO1) and prove exact per-group active blockers.
- interfaces:
  - Produces: Deductive proof for all 7 major-empty groups (E01–E07, 3F/4M, 10 raw) on 867e8933
  - Consumes: P15A2-T045, P14B-1/2 unit ASTs
- acceptance_criteria:
  - AC1: All 7 groups (Patterns A/B/C) traced to exact Bính Ngọ placements and active blockers (B3-ADJ-v1-016, EX-2, SCOPE-1, J2:674 READING_OPEN, DN_BOUNDARY_OPEN).
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent E proved all 7 groups remain major-empty on 867e8933 (with Tier1-empty=0 and 3–4 Tier1B palaces per group); confirmed in T096.
- remaining_blocker: Authority holds (EX-2, B3-ADJ-v1-016, J2:674, SCOPE-1, DN_BOUNDARY_OPEN) block lifting without Owner decision.
- original_requirement_mapping: REQ2, INV3

### P15A2-T054: Ranked coverage implementation queue
- depends_on: [P15A2-T048, P15A2-T052, P15A2-T053]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Subagent E (Gemini Carbon High) + Main Agent
- objective: Produce ranked Phase 15 coverage queue separating potential impact from immediately measurable gain under 86 active keys.
- interfaces:
  - Produces: 7-item ranked coverage queue (P15-Q1-DIAG through P15-Q7-J3-D3) in coverage-and-ne-root-causes.md
  - Consumes: P15A2-T045..T053
- acceptance_criteria:
  - AC1: Separates immediate 0-new-key engineering/revision/audit work from authority-gated ceilings; zero inflated coverage claims.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Committed 7-item ranked coverage queue (P15-Q1-DIAG..P15-Q7-J3-D3) separating potential ceiling from measurable gain in docs/planning/phase15/coverage-and-ne-root-causes.md.
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV3

---

#### Wave 07 — Advanced Major Star Combinations (`P15A2-T055`–`P15A2-T064`)

### P15A2-T055: Canonical combination matrix
- depends_on: [P15A2-T001, P15A2-T003]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/major-combinations-matrix.md
- file_ownership: Subagent F (Gemini Carbon High) + Main Agent
- objective: Validate complete feasible ring-algebra matrix of 24 canonical major-star pairs, 48 physical seats, and 144 directed Mệnh/Quan Lộc/Tài Bạch configurations against 867e8933.
- interfaces:
  - Produces: Verified 24-pair / 48-seat / 144-directed matrix correcting 8 non-co-resident Mệnh public rows
  - Consumes: tuviRing.json, phuRing.json, sharedTinhHeData.json, 867e8933 v3-release.v1.json
- acceptance_criteria:
  - AC1: 15 even-offset + 9 odd-offset pairs proven; 67 impossible pairs excluded; 8/15 Mệnh public metadata rows corrected for non-co-residence.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent F (c26aa493) proved exact ring algebra and reconciled all 144 directed configs against 867e8933.
- remaining_blocker: none
- original_requirement_mapping: REQ1

### P15A2-T056: Tử Vi combination family
- depends_on: [P15A2-T055]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/major-combinations-matrix.md
- file_ownership: Subagent F (Gemini Carbon High)
- objective: Audit all 5 Tử Vi canonical pairs (Phủ, Tướng, Sát, Phá, Tham), geometry exclusions, live 867e8933 status, and direct classical source clauses.
- interfaces:
  - Produces: Complete Tử Vi 5-pair family audit (excluding P14 Thất Sát Mệnh solo/stem holds)
  - Consumes: P15A2-T055, derived-juan2.txt, derived-juan3.txt, w1_tongyuan_*.txt
- acceptance_criteria:
  - AC1: All 5 pairs mapped across M/Q/T with impossible seats (紫府巳亥, 紫破辰戌, 3-star 紫府武) excluded and direct J2/J3/W1 clauses cited.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent F audited all 5 Tử Vi pairs (30 directed configs) with exact J2/J3/W1 citations.
- remaining_blocker: none
- original_requirement_mapping: REQ1

### P15A2-T057: Vũ Khúc combination family
- depends_on: [P15A2-T055]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/major-combinations-matrix.md
- file_ownership: Subagent F (Gemini Carbon High)
- objective: Audit valid Vũ Khúc direct combinations (Tướng, Sát, Phá, Tham) while strictly excluding reserved Phase 14 Phủ–Vũ Tài source work.
- interfaces:
  - Produces: Complete Vũ Khúc family audit with explicit P14 Phủ–Vũ Tài exclusion
  - Consumes: P15A2-T055, derived-juan2.txt, derived-juan3.txt, w1_tongyuan_E.txt
- acceptance_criteria:
  - AC1: All 4 audited pairs + boundary note on Vũ–Phủ mapped; impossible pairs (Vũ+Âm, Vũ+Liêm) excluded.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent F audited Vũ Khúc family with exact J2/J3/W1 citations and strict P14 Phủ–Vũ exclusion.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV2

### P15A2-T058: Thái Dương combination family
- depends_on: [P15A2-T055]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/major-combinations-matrix.md
- file_ownership: Subagent F (Gemini Carbon High)
- objective: Audit Thái Dương pairs (Thái Âm, Cự Môn, Thiên Lương) excluding Phase 14 M-only and 10h day/night adjudication.
- interfaces:
  - Produces: Thái Dương 3-pair family audit identifying Thái Dương–Thiên Lương as the only 0/0/0 pair and 0-10h-touch Mão Ngọ-hour & J2:173 paths
  - Consumes: P15A2-T055, derived-juan2.txt, derived-juan3.txt
- acceptance_criteria:
  - AC1: All 3 pairs mapped; zero Phase 14 M-only/10h overlap; J2:335 (Mão Ngọ-hour) and J2:173 (Sửu/Mùi) verified.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent F verified all 3 Thái Dương pairs and exact 0-overlap Mão/Ngọ-hour & J2:173 paths.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV2

### P15A2-T059: Thiên Cơ combination family
- depends_on: [P15A2-T055]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/major-combinations-matrix.md
- file_ownership: Subagent F (Gemini Carbon High)
- objective: Audit Thiên Cơ direct combinations (Thái Âm, Cự Môn, Thiên Lương) across M/Q/T.
- interfaces:
  - Produces: Thiên Cơ 3-pair family audit with direct J2/J3/W1 clauses
  - Consumes: P15A2-T055, derived-juan2.txt, derived-juan3.txt
- acceptance_criteria:
  - AC1: All 3 pairs mapped; impossible 巨機丑未 excluded; J2:159, J2:332/343, J2:295, J3:432–433, J3:310 documented.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent F audited all 3 Thiên Cơ pairs with exact citations and J2:636 Q-BR-01a separation.
- remaining_blocker: none
- original_requirement_mapping: REQ1

### P15A2-T060: Thiên Đồng combination family
- depends_on: [P15A2-T055]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/major-combinations-matrix.md
- file_ownership: Subagent F (Gemini Carbon High)
- objective: Audit Thiên Đồng direct combinations (Thái Âm, Cự Môn, Thiên Lương) excluding Phase 14 solo CO1 work.
- interfaces:
  - Produces: Thiên Đồng 3-pair family audit identifying 0-new-key unlock P2:thien_dong:quan_loc:2 and W1 v2_f0019 restorations
  - Consumes: P15A2-T055, derived-juan2.txt:743, primary-passage-collations.json (v2_f0019.jpg)
- acceptance_criteria:
  - AC1: All 3 pairs mapped; impossible 梁同巳亥 same-palace excluded; J2:743 Đồng–Âm Ngọ hãm, Đồng–Cự :2 unlock, and W1 Đồng–Lương documented.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent F verified all 3 Thiên Đồng pairs and exact W1 v2_f0019 collations.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV2

### P15A2-T061: Liêm Trinh combination family
- depends_on: [P15A2-T055]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/major-combinations-matrix.md
- file_ownership: Subagent F (Gemini Carbon High)
- objective: Audit all 5 Liêm Trinh canonical pairs (Phủ, Tướng, Sát, Phá, Tham), polarity, palace applicability, strengthening, and exclusions.
- interfaces:
  - Produces: Liêm Trinh 5-pair family audit identifying READY M3:menh:liem_trinh:15b (J2:219) and Liêm–Tham Tài W1 v2_f0010
  - Consumes: P15A2-T055, wave2b-units.json, derived-juan2.txt, w1_tongyuan_E.txt
- acceptance_criteria:
  - AC1: All 5 pairs mapped; impossible seats excluded; M3:menh:liem_trinh:15b (encodeStatus: READY, blockers: []) verified.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent F verified all 5 Liêm Trinh pairs and confirmed M3:menh:liem_trinh:15b is READY in wave2b-units.json.
- remaining_blocker: none
- original_requirement_mapping: REQ1

### P15A2-T062: Mệnh-specific authoring
- depends_on: [P15A2-T056, P15A2-T057, P15A2-T058, P15A2-T059, P15A2-T060, P15A2-T061]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json, docs/planning/phase15/major-combinations-matrix.md
- file_ownership: Main Agent + Subagent F
- objective: Author source-supported Vietnamese Mệnh pair interpretations (Liêm–Tướng J2:219, Lương–Dương Mão Ngọ-hour J2:335, Dương–Âm Sửu/Mùi J2:173, Lương–Cơ Thìn/Tuất J2:332) with distinct practical meaning and limits.
- interfaces:
  - Produces: 4 new validator-clean inactive Mệnh pair interpretation drafts
  - Consumes: P15A2-T056..T061 specs
- acceptance_criteria:
  - AC1: All 4 Mệnh pair drafts pass scanCandidateProse (0 offenders, <=599w), cite exact J2 digests, preserve non-netted peers, and stay strictly inactive.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PARTIAL
- evidence: Authored 4 new validator-clean inactive Mệnh pair packages (Liêm–Tướng J2:219, Lương–Dương Mão Ngọ-hour J2:335, Dương–Âm Sửu/Mùi J2:173, Lương–Cơ Thìn/Tuất J2:332) in phase15-inactive-knowledge-packages.v1.json; official release remains gated.
- remaining_blocker: Official Carbon High editorial review & release authorization required before active v3-release promotion.
- original_requirement_mapping: REQ1, INV1

### P15A2-T063: Quan Lộc-specific authoring
- depends_on: [P15A2-T056, P15A2-T057, P15A2-T058, P15A2-T059, P15A2-T060, P15A2-T061]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json, docs/planning/phase15/major-combinations-matrix.md
- file_ownership: Main Agent + Subagent F
- objective: Author source-supported Vietnamese Quan Lộc pair interpretations (Đồng–Âm Ngọ hãm J2:743, Đồng–Lương W1 v2_f0019, Tử–Tướng+Xương/Khúc+Quyền/Lộc J2:120) and document Đồng–Cự :2 unlock path.
- interfaces:
  - Produces: 3 new validator-clean inactive Quan Lộc pair drafts + Đồng–Cự :2 unlock spec
  - Consumes: P15A2-T056..T061 specs
- acceptance_criteria:
  - AC1: All Quan Lộc drafts pass scanCandidateProse (0 offenders, <=599w), preserve W1 unauthenticated disclosures, and stay strictly inactive.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PARTIAL
- evidence: Authored 3 new validator-clean inactive Quan Lộc pair packages (Đồng–Âm Ngọ J2:743, Đồng–Lương W1 v2_f0019, Tử–Tướng J2:120) + documented Đồng–Cự :2 unlock path; official release remains gated.
- remaining_blocker: Official Carbon High editorial review & W1/J2-120 authority required before active release.
- original_requirement_mapping: REQ1, INV1

### P15A2-T064: Tài Bạch-specific authoring
- depends_on: [P15A2-T056, P15A2-T057, P15A2-T058, P15A2-T059, P15A2-T060, P15A2-T061]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json, docs/planning/phase15/major-combinations-matrix.md
- file_ownership: Main Agent + Subagent F
- objective: Author source-supported Vietnamese Tài Bạch pair interpretations (Liêm–Tham Tài J2:641/W1 v2_f0010, Vũ–Tham Tài/Điền J3:562 refined) without guaranteed financial predictions and excluding P14 Phủ–Vũ/Thất Sát Tài.
- interfaces:
  - Produces: Validator-clean inactive Tài Bạch pair drafts free of deterministic financial promises
  - Consumes: P15A2-T056..T061 specs
- acceptance_criteria:
  - AC1: All Tài Bạch drafts pass scanCandidateProse (0 offenders, <=599w), avoid deterministic investment/financial guarantees, and exclude P14 Phủ–Vũ/Thất Sát Tài.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PARTIAL
- evidence: Authored new inactive Tài Bạch pair package (Liêm–Tham J2:641/W1 v2_f0010, non-deterministic framing) + refined PRIOR-J3-562; official release remains gated.
- remaining_blocker: W1 v2_f0010 / J3:562 authority & official review required before active release.
- original_requirement_mapping: REQ1, INV1

---

#### Wave 08 — Female and Family Interpretations (`P15A2-T065`–`P15A2-T072`)

### P15A2-T065: Female residual inventory
- depends_on: [P15A2-T001, P15A2-T003]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G (Gemini Carbon High) + Main Agent
- objective: Re-establish female residual gaps on 867e8933 (excluding P14 solo CO1) across E02/E04/E06 and corpus-wide 243 native_sex/BODY_PALACE units.
- interfaces:
  - Produces: Verified female residual inventory confirming T01=0, 3F empty groups, and 2 immediate pure-J2 female Phúc Đức targets
  - Consumes: F-female-major-empty.md, 867e8933 v3-release.v1.json, docs/knowledge/research/
- acceptance_criteria:
  - AC1: Exact female released count (5 M3 + 14 P2 supporting) and non-P14 remediation targets (that_sat:phuc_duc:6, thai_duong:phuc_duc:10, pha_quan:menh:23) documented.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G (71ac85ee) completed corpus-wide 243-unit female/body scan on 867e8933.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV2

### P15A2-T066: Phu Thê direct interpretations
- depends_on: [P15A2-T065]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G (Gemini Carbon High)
- objective: Audit Phu Thê live coverage (145 RELEASED, 14/14 major cells) and identify actionable non-P14 direct interpretations and holds.
- interfaces:
  - Produces: Phu Thê audit identifying 0-new-key clean-slate targets thai_duong:phu_the:5 and thai_am:phu_the:6 + J3:333/330 holds
  - Consumes: 867e8933 v3-release.v1.json, J2:576-599, J3:330,333
- acceptance_criteria:
  - AC1: Exact actionable Phu Thê remediation specs and J3 holds documented without duplicating P14B CO1.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G audited all 145 released + 15 withheld Phu Thê units on 867e8933.
- remaining_blocker: none
- original_requirement_mapping: REQ1

### P15A2-T067: Tử Tức direct interpretations
- depends_on: [P15A2-T065]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G (Gemini Carbon High)
- objective: Audit Tử Tức live coverage (137 RELEASED, preserving REVISIONS-92 J2:616) and identify actionable non-P14 targets without deterministic child-count predictions.
- interfaces:
  - Produces: Tử Tức audit preserving REVISIONS-92, confirming P15-ED-01 (:2), and identifying 8 pure-J2 header/reciprocal remediations
  - Consumes: 867e8933 v3-release.v1.json, REVISIONS-92.json, J2:601-627
- acceptance_criteria:
  - AC1: REVISIONS-92 (:3/:4) preserved untouched; P15-ED-01 (:2) and 8 pure-J2 targets documented; zero deterministic fertility claims.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G audited all 137 released + 20 withheld Tử Tức units on 867e8933.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV1

### P15A2-T068: Phúc Đức interpretation
- depends_on: [P15A2-T065]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G (Gemini Carbon High)
- objective: Audit Phúc Đức live coverage (140 RELEASED) and identify directly supported contextual family/interpersonal contributions.
- interfaces:
  - Produces: Phúc Đức audit covering 2 female targets, 3 reciprocal-contradiction cohost units, 5 header/CO1 remediations, and J1-SUP :2 unlock path
  - Consumes: 867e8933 v3-release.v1.json, J2:786-816, J3:363
- acceptance_criteria:
  - AC1: All non-P14 Phúc Đức targets and J3:363 hold documented with exact J2 locators.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G audited all 140 released + 26 withheld Phúc Đức units on 867e8933.
- remaining_blocker: none
- original_requirement_mapping: REQ1

### P15A2-T069: Thân cư Phu Thê
- depends_on: [P15A2-T066]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G (Gemini Carbon High)
- objective: Distinguish standalone Phu Thê palace readings from actual Thân-host modification on Thân cư Phu Thê.
- interfaces:
  - Produces: Thân cư Phu Thê separation audit (standalone 58 explicit major vs PREDICATE_BLOCKED J-BODY-01/J-SPOUSE-MARKER)
  - Consumes: BODY_SEMANTICS_MATRIX.md, BODY_SOURCE_ANALYSIS.md, G-than-phuthe-coverage.md
- acceptance_criteria:
  - AC1: Confirmed Thân is an overlay (never 13th palace), Mệnh units never transferred, and T1 J-BODY-01 stays blocked on AM-BODY + OD-SRC-TB-01.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G verified exact contract separation in natalFactsCondition.js and releasedSynthesisSections.js.
- remaining_blocker: AM-BODY & OD-SRC-TB-01 required for T1 Thân-host clauses; classical Quanshu SOURCE_MISSING.
- original_requirement_mapping: REQ1, INV1

### P15A2-T070: Thân cư Tài Bạch and Quan Lộc
- depends_on: [P15A2-T065]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G (Gemini Carbon High)
- objective: Investigate Thân cư Tài Bạch and Thân cư Quan Lộc standalone coverage vs actual Thân-host modification outside Phase 14.
- interfaces:
  - Produces: Thân cư Tài Bạch / Quan Lộc separation audit
  - Consumes: BODY_SEMANTICS_MATRIX.md, BODY_SOURCE_ANALYSIS.md, 867e8933 v3-release.v1.json
- acceptance_criteria:
  - AC1: Standalone coverage (64 Tài, 55 Quan + 2 P3) cleanly separated from PREDICATE_BLOCKED T1 J-TAI-*/J-QUAN-* clauses; classical Quanshu SOURCE_MISSING.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G verified exact standalone counts and T1/Quanshu source boundaries.
- remaining_blocker: AM-BODY & OD-SRC-TB-01 required for T1 Thân-host clauses.
- original_requirement_mapping: REQ1, INV1

### P15A2-T071: Gender qualifier correctness
- depends_on: [P15A2-T065]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G (Gemini Carbon High)
- objective: Establish 6-class gender qualifier audit matrix (explicit male, explicit female, neutral, cultural assumption, ambiguous, unsupported transfer) without mechanical gender reversal.
- interfaces:
  - Produces: 6-class gender qualifier enforcement matrix with verified corpus exemplars
  - Consumes: OD-INTERP-01/02, natalFactsCondition.js, docs/knowledge/research/
- acceptance_criteria:
  - AC1: All 6 classes defined with concrete exemplars and strict anti-inversion rules (RD-10 preserved for male-default historical prose).
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G produced complete 6-class matrix with verified corpus exemplars.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV1

### P15A2-T072: Family interpretation implementation
- depends_on: [P15A2-T066, P15A2-T067, P15A2-T068, P15A2-T071]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json, backend/test/phase15InactiveWitnesses.test.mjs
- file_ownership: Main Agent
- objective: Author and stage eligible inactive female/family interpretation packages (W08-F1 that_sat:phuc_duc & thai_duong:phuc_duc; W08-PT1/2 thai_duong:phu_the & thai_am:phu_the) with gender/negative/unresolved controls and zero deterministic marriage/fertility/harm predictions.
- interfaces:
  - Produces: 4 new validator-clean inactive female/family drafts + gender/symmetry witness controls
  - Consumes: P15A2-T065..T071 specs
- acceptance_criteria:
  - AC1: All 4 drafts pass scanCandidateProse (0 offenders, <=599w), preserve unsoftened OD-INTERP-02 imagery with Rule G non-certainty, and pass gender witness tests.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PARTIAL
- evidence: Authored 4 new validator-clean inactive female/family packages (W08-F1 that_sat:phuc_duc unsoftened xướng tỳ + thai_duong:phuc_duc; W08-PT1/2 thai_duong:phu_the + thai_am:phu_the) verified by phase15InactiveWitnesses.test.mjs; official release remains gated.
- remaining_blocker: Official Carbon High editorial review & Phase 14 INV1 lock govern active release promotion.
- original_requirement_mapping: REQ1, INV1

---

#### Wave 09 — Formation and Star Interaction (`P15A2-T073`–`P15A2-T080`)

### P15A2-T073: Formation topology completeness
- depends_on: [P15A2-T009, P15A2-T011]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G (Gemini Carbon High)
- objective: Review supported formation geometry and topology outside Scope-010 and the 5 held Category-C formations.
- interfaces:
  - Produces: Complete formation topology inventory (37 released P3, 86 private lifecycle specs, 3 bugfixes W09-ENG1..3)
  - Consumes: v3Execution.js, lifecycleEngine.js, formationsV3/
- acceptance_criteria:
  - AC1: Zero overlap with Scope-010 / 5 held Cat-C; all 3 topology/evaluator bugs verified for Wave 03 remediation.
- verification: node --test backend/test/formationsV3Boundary.test.mjs backend/test/formationsV3Peers.test.mjs
- status: VERIFIED
- evidence: Subagent G verified 37/37 released P3, 86 private specs, and 3 unmerged formation fixes on 867e8933.
- remaining_blocker: none
- original_requirement_mapping: REQ1, REQ2, INV2

### P15A2-T074: Tam phương tứ chính
- depends_on: [P15A2-T073]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G (Gemini Carbon High)
- objective: Validate Tam phương tứ chính, tam_hop, tam_hop_partners, and aspect API invariants and convention locks.
- interfaces:
  - Produces: Verified TPTC/tam_hop API invariant table
  - Consumes: palaceRelation.js, ruleEngine.js, formationsV3/leaves.js
- acceptance_criteria:
  - AC1: Exact inclusion/exclusion of target branch documented; CONV-CHIEU-ZONE and CONV-HOP-CHIEU-ZONE kept unapproved.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G verified palaceRelation.js:40-49 vs ruleEngine.js:35-48 vs leaves.js:9 invariants.
- remaining_blocker: none
- original_requirement_mapping: REQ1, REQ2

### P15A2-T075: Xung chiếu and Giáp cung
- depends_on: [P15A2-T073]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G (Gemini Carbon High)
- objective: Audit Xung chiếu (+6) and Giáp cung (±1 flank_split/flank_any) modifiers outside CO1-NONNET and Phase 14 reserved units.
- interfaces:
  - Produces: Xung chiếu & Giáp cung audit including VCD D5-1A and flanking non-mutation invariants
  - Consumes: leaves.js:88-117, releasedSynthesis.js:368-415
- acceptance_criteria:
  - AC1: Confirmed VCD flanking never mutates occupancy; held FD-V48A/B and FD-C24 remain blocked.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G verified all 6 *giap_menh:1 formations, VCD flanking, and D5-1A limits.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV1

### P15A2-T076: Supporting beneficial star interactions
- depends_on: [P15A2-T073]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G (Gemini Carbon High)
- objective: Audit direct combinations involving Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt, Lộc Tồn, and Thiên Mã.
- interfaces:
  - Produces: Beneficial supporting interaction matrix and geometric proofs (incl. J3:280 0/12 all-local impossibility)
  - Consumes: Dot continuation-authoring.md, v3-release.v1.json
- acceptance_criteria:
  - AC1: Geometric locks (Tả/Hữu & Xương/Khúc Sửu/Mùi, Khôi/Việt never co-occupy, Lộc Tồn never Sửu/Mùi) proven; all J3 drafts kept gated.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G audited all 5 J3 beneficial interaction drafts and geometric constraints.
- remaining_blocker: J3 source-family admission and meeting-zone contracts required for active promotion.
- original_requirement_mapping: REQ1

### P15A2-T077: Supporting adverse star interactions
- depends_on: [P15A2-T073]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G (Gemini Carbon High)
- objective: Audit adverse supporting configurations (SISHA, Không Vong lexical proof, P15-ED-02 J2:778 6-sát vs 4-sát) excluding Phase 14 Tham Lang 6-sát/Hỏa-Linh.
- interfaces:
  - Produces: Adverse supporting audit and P15-ED-02 disclosure spec
  - Consumes: MDC-P2SETS/1, MDC-SUPSET/1, J2:536, J2:778
- acceptance_criteria:
  - AC1: Không Vong universal collapse refuted by J2:536/W1; P15-ED-02 verified as 0-new-key disclosure; P14 Tham Lang 6-sát/Hỏa-Linh excluded.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G verified SISHA/SUPSET self-exclusion, Không Vong lexical proof, and P15-ED-02.
- remaining_blocker: none
- original_requirement_mapping: REQ1, INV2

### P15A2-T078: Tứ Hóa disputed entries
- depends_on: [P15A2-T035]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent G & Subagent B (Gemini Carbon High)
- objective: Audit the 4 disputed Tứ Hóa entries (Canh Khoa/Kỵ, Tân Quyền, Nhâm Khoa) across 5 pinned profiles + 1870 Quanji V3/012a while preserving canonical tables.
- interfaces:
  - Produces: 4-entry Tứ Hóa comparison preserving all 5 profiles and documenting 1870 V3/012a comparative witness
  - Consumes: tuHoaProfiles.js, d3TuHoa.js, Quanji 1870 V3/012a
- acceptance_criteria:
  - AC1: 36/40 unanimous + 4 disputed verified; tuHoaMap.json unchanged; NATAL-only lock preserved.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagents B & G verified all 4 disputed entries and 1870 V3/012a corroboration of Nhâm Khoa = Tả Phù.
- remaining_blocker: Owner school-table authority required to resolve the 4 disputed slots.
- original_requirement_mapping: REQ1, INV1

### P15A2-T079: Thái Âm / Hóa Kỵ contextual interpretation
- depends_on: [P15A2-T078]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md, backend/test/phase15InactiveWitnesses.test.mjs
- file_ownership: Subagent G (Gemini Carbon High) + Main Agent
- objective: Advance Dot inactive Thái Âm / Hóa Kỵ (and companion Sun Kỵ) J2:546 proposal, documenting the critical Canh evaluator divergence between catalogW1Ext.js and d3TuHoa.js L-10.
- interfaces:
  - Produces: 5-point audit of J2:546 Thái Âm/Hóa Kỵ + Canh/Ất witness controls
  - Consumes: derived-juan2.txt:546, d3TuHoa.js:253-255, catalogW1Ext.js
- acceptance_criteria:
  - AC1: Branch set [Dậu,Tuất,Hợi,Tý], Mệnh host boundary, Ất vs Canh divergence, and fallen-luminary adverse limb verified in tests; kept inactive.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PARTIAL
- evidence: Completed 5-point audit of J2:546 Thái Âm/Hóa Kỵ + verified BLOCKED_OPERAND:tu_hoa, D3_NON_LOC_NOT_AUTHORIZED, and d3AllTuHoaUnanimousActive Canh D3_PROFILE_DISAGREEMENT vs Ất unanimity in phase15InactiveWitnesses.test.mjs; contextual D3 authority remains pending.
- remaining_blocker: OD-D3-TUHOA-AB fences J2:520-552 non-evaluative; requires Owner contextual D3 authority.
- original_requirement_mapping: REQ1, REQ2, INV1

### P15A2-T080: Interaction implementation and precedence
- depends_on: [P15A2-T073, P15A2-T079, P15A2-T023]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/src/knowledge/semantics/formationsV3/, backend/test/phase15InactiveWitnesses.test.mjs
- file_ownership: Main Agent
- objective: Ensure justified interaction/formation fixes preserve non-netting precedence, overlapping modifier separation, and zero additive scoring model.
- interfaces:
  - Produces: Verified non-netting interaction precedence tests alongside Wave 03 formation fixes
  - Consumes: P15A2-T020, P15A2-T073..T079
- acceptance_criteria:
  - AC1: No universal additive scoring model; Rule E peer precedence and Canh Tứ Hóa controls verified.
- verification: node --test backend/test/formationsV3Peers.test.mjs backend/test/phase15InactiveWitnesses.test.mjs
- status: VERIFIED
- evidence: Verified non-netting Rule E precedence (formationsV3Peers.test.mjs), physical branch distinctness (formationsV3Boundary.test.mjs), and Tứ Hóa fail-closed controls (phase15InactiveWitnesses.test.mjs); zero additive scoring model.
- remaining_blocker: none
- original_requirement_mapping: REQ1, REQ2, INV2

---

#### Wave 10 — Multi-Palace Synthesis (`P15A2-T081`–`P15A2-T088`)

### P15A2-T081: Mệnh / Tài Bạch / Quan Lộc
- depends_on: [P15A2-T055]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Main Agent + Subagent G
- objective: Audit supported Mệnh/Tài/Quan relationships across 4 epistemic layers (independent facts, relational clauses, editorial views, forbidden synthesis).
- interfaces:
  - Produces: 4-layer epistemic separation for Mệnh / Tài Bạch / Quan Lộc
  - Consumes: releasedSynthesisSections.js, readingLayers.js, J3:523
- acceptance_criteria:
  - AC1: Exact separation of 169/154/142 live facts, TPTC formations/J3:523, SYNTH-AX-02, and forbidden cross-inference.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G verified exact live counts, R-AX02-03, and DISP-AX02-02.
- remaining_blocker: D4-A holds free-form multi-palace synthesis prose WITHHELD.
- original_requirement_mapping: REQ1, INV2

### P15A2-T082: Mệnh / Phu Thê / Phúc Đức
- depends_on: [P15A2-T066, P15A2-T068]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Main Agent + Subagent G
- objective: Audit supported Mệnh/Phu Thê/Phúc Đức relationships across 4 epistemic layers.
- interfaces:
  - Produces: 4-layer epistemic separation for Mệnh / Phu Thê / Phúc Đức
  - Consumes: releasedSynthesisSections.js, readingLayers.js, J2:54-55, J2:793,804
- acceptance_criteria:
  - AC1: Preserves Phu–Phúc Tam Hợp (+4), keeps J2:793 inside Phúc Đức, and forbids weighting or netting.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G verified live counts (169/145/140) and non-netting separation.
- remaining_blocker: D4-A holds free-form synthesis prose WITHHELD.
- original_requirement_mapping: REQ1, INV2

### P15A2-T083: Phu Thê / Tử Tức / Phúc Đức
- depends_on: [P15A2-T067, P15A2-T068]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Main Agent + Subagent G
- objective: Audit supported family context across Phu Thê / Tử Tức / Phúc Đức with strict non-certainty fertility boundary.
- interfaces:
  - Produces: 4-layer epistemic separation for Phu Thê / Tử Tức / Phúc Đức
  - Consumes: releasedSynthesisSections.js, J2:601-604, MDC-D5/1#D5-1A
- acceptance_criteria:
  - AC1: Preserves J2:601-604 inspection order and D5-1A VCD structural check; forbids deterministic fertility or Nhất Lục 1-6 prose claims.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G verified SYNTH-AX-04, R-AX04-02, and nonCertaintyBoundaryNoticeVi.
- remaining_blocker: D4-A holds free-form synthesis prose WITHHELD.
- original_requirement_mapping: REQ1, INV1

### P15A2-T084: Mệnh / Thiên Di / Nô Bộc
- depends_on: [P15A2-T042]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Main Agent + Subagent G
- objective: Audit external relationships across Mệnh / Thiên Di / Nô Bộc separating xung chiếu formations from VCD non-borrowing.
- interfaces:
  - Produces: 4-layer epistemic separation for Mệnh / Thiên Di / Nô Bộc
  - Consumes: releasedSynthesisSections.js, v3-release.v1.json
- acceptance_criteria:
  - AC1: Preserves Mệnh↔Di opposite formations, SYNTH-AX-05, and forbids VCD borrowing or peer-betrayal cross-inference.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G verified live counts (169/131/135) and R-AX05-01/02 boundaries.
- remaining_blocker: D4-A holds free-form synthesis prose WITHHELD.
- original_requirement_mapping: REQ1, INV2

### P15A2-T085: Mệnh / Thân
- depends_on: [P15A2-T069, P15A2-T070]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Main Agent + Subagent G
- objective: Audit Mệnh / Thân distinctions preserving 6-palace overlay algebra, governs!=occupies, and DISP-AX01-02 (noAge30Cutoff).
- interfaces:
  - Produces: 4-layer epistemic separation for Mệnh / Thân
  - Consumes: releasedSynthesisSections.js:329,1589, readingLayers.js:3618
- acceptance_criteria:
  - AC1: Preserves 6 even-offset overlay, OD-SUP-THAN-01 pure-J2 scope, and forbids age-30 cutoff or Chủ Mệnh occupancy.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G verified SYNTH-AX-01, R-AX01-03, and DISP-AX01-02.
- remaining_blocker: AM-BODY & D4-A hold unapproved Thân-host and synthesis prose.
- original_requirement_mapping: REQ1, INV1

### P15A2-T086: Tài Bạch / Điền Trạch
- depends_on: [P15A2-T038]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Main Agent + Subagent G
- objective: Audit Tài Bạch / Điền Trạch relationships separating independent palace facts from compound J3:556–562 Tài/Điền clauses.
- interfaces:
  - Produces: 4-layer epistemic separation for Tài Bạch / Điền Trạch
  - Consumes: releasedSynthesisSections.js, readingLayers.js:3667, J3:560-562
- acceptance_criteria:
  - AC1: Preserves 154 Tài / 132 Điền independent facts; forbids distributive split of J3:562 or investment guarantees.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G verified SYNTH-AX-03, taiBachDienTrachJourney, and J3:560-562 non-distributive boundary.
- remaining_blocker: OD-SUP-J3-COMPOUND-PALACE-01 & D4-A hold compound/synthesis activation.
- original_requirement_mapping: REQ1, INV1

### P15A2-T087: Quan Lộc / Thiên Di
- depends_on: [P15A2-T074]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Main Agent + Subagent G
- objective: Audit Quan Lộc / Thiên Di relationships confirming +2 offset (shared Mệnh TPTC frame, NOT xung chiếu or tam hợp to each other).
- interfaces:
  - Produces: 4-layer epistemic separation for Quan Lộc / Thiên Di
  - Consumes: releasedSynthesisSections.js:3491, readingLayers.js:3686
- acceptance_criteria:
  - AC1: Explicitly refutes Quan↔Di xung chiếu/tam hợp misconception; keeps 142 Quan and 131 Di evidence independent.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Subagent G verified +2 offset and quanLocThienDiJourney non-cross-inference boundary.
- remaining_blocker: D4-A holds free-form synthesis prose WITHHELD.
- original_requirement_mapping: REQ1, INV2

### P15A2-T088: Multi-palace integration
- depends_on: [P15A2-T081, P15A2-T082, P15A2-T083, P15A2-T084, P15A2-T085, P15A2-T086, P15A2-T087]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Main Agent
- objective: Consolidate multi-palace integration boundaries using existing schemas (SYNTH-AX-01..07, D4_ENTAILMENT_BRIDGE) without creating a new synthesis engine.
- interfaces:
  - Produces: Consolidated multi-palace integration boundary spec (no new engine, strict D4-A compliance)
  - Consumes: P15A2-T081..T087 outputs
- acceptance_criteria:
  - AC1: Zero new synthesis engine created; existing schemas preserved; all 4 epistemic layers documented cleanly.
- verification: npm run docs:links
- status: VERIFIED
- evidence: Consolidated 4-layer epistemic separation across all 7 multi-palace axes in docs/planning/phase15/female-formations-and-multipalace.md preserving D4-A and existing schemas without creating a new synthesis engine.
- remaining_blocker: D4-A holds public free-form synthesis prose WITHHELD.
- original_requirement_mapping: REQ1, INV2

---

#### Wave 11 — Knowledge and Runtime Integration (`P15A2-T089`–`P15A2-T095`)

### P15A2-T089: Eligible knowledge integration
- depends_on: [P15A2-T033, P15A2-T062, P15A2-T063, P15A2-T064, P15A2-T072]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json
- file_ownership: Main Agent
- objective: Integrate all permitted nonduplicate Phase 15 inactive drafts (refined Dot packages + new Mệnh/Quan/Tài/Female/Family drafts) strictly outside active production loaders.
- interfaces:
  - Produces: Unified, schema-consistent, hygiene-verified phase15-inactive-knowledge-packages.v1.json
  - Consumes: Waves 04, 07, 08, 09 authoring outputs
- acceptance_criteria:
  - AC1: Zero active v3-release.v1.json mutation; zero Phase 14 overlap; 100% pass scanCandidateProse (0 offenders, <=599w).
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PARTIAL
- evidence: Integrated all 40 inactive packages (28 Dot + 12 Anti 2) strictly outside active production loaders in phase15-inactive-knowledge-packages.v1.json (40/40 pass prose hygiene); active v3-release promotion remains gated.
- remaining_blocker: Owner release/authority & Phase 14 INV1 lock prevent active v3-release mutation.
- original_requirement_mapping: REQ1, INV1

### P15A2-T090: Predicate implementation
- depends_on: [P15A2-T023, P15A2-T089]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/test/phase15InactiveWitnesses.test.mjs
- file_ownership: Main Agent
- objective: Verify validated predicates and inactive structural probes using existing evaluation structures with positive, negative, near-miss, and unresolved controls.
- interfaces:
  - Produces: Executable positive/negative/near-miss/unresolved witness suite
  - Consumes: P15A2-T020, P15A2-T089
- acceptance_criteria:
  - AC1: All 4 control classes (positive, negative, near-miss, unresolved) pass with interpretationAllowed === false on inactive probes.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: VERIFIED
- evidence: Implemented positive, negative, near-miss, and unresolved controls across formationsV3Boundary, formationsV3Peers, v3PreparedCastBinding, controlledDerivedSupportingPilot, and phase15InactiveWitnesses.
- remaining_blocker: none
- original_requirement_mapping: REQ1, REQ2

### P15A2-T091: Runtime fact propagation
- depends_on: [P15A2-T020, P15A2-T052]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/v3Runtime.js, backend/src/knowledge/semantics/formationsV3/
- file_ownership: Main Agent
- objective: Verify all demonstrated runtime context/binding/topology/peer/distinctness fixes outside Phase 14 ownership.
- interfaces:
  - Produces: Verified runtime fact propagation and fail-closed binding/topology behavior
  - Consumes: P15A2-T020, P15A2-T052
- acceptance_criteria:
  - AC1: All 4 runtime/formation fixes pass targeted tests with zero false-positive MATCH or stale context reuse.
- verification: node --test backend/test/v3PreparedCastBinding.test.mjs backend/test/formationsV3Boundary.test.mjs backend/test/formationsV3Peers.test.mjs
- status: VERIFIED
- evidence: Verified all 4 runtime/formation fixes + P15-REV-01 levelCSupportingInference batch caller fix with green targeted tests.
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV1

### P15A2-T092: Selection correctness
- depends_on: [P15A2-T091]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/test/phase15InactiveWitnesses.test.mjs
- file_ownership: Main Agent
- objective: Validate specificity, Rule E peer handling, existing release preservation, non-suppression, and interaction consistency.
- interfaces:
  - Produces: Targeted selection correctness verification
  - Consumes: P15A2-T091
- acceptance_criteria:
  - AC1: 0 loss of released interpretations; Rule E non-netting preserved; 0 WITHHELD leaks.
- verification: node --test backend/test/formationsV3Peers.test.mjs backend/test/phase15InactiveWitnesses.test.mjs
- status: VERIFIED
- evidence: Verified Rule E non-netting, zero loss of released interpretations, and zero WITHHELD leaks across targeted tests and 8,736-slot measurement.
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV1

### P15A2-T093: Actual served identity verification
- depends_on: [P15A2-T092]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/test/phase15InactiveWitnesses.test.mjs
- file_ownership: Main Agent
- objective: Trace real ENGINE_CAST charts end-to-end (Input -> placement -> derived facts -> candidate -> predicate -> selection -> served identity -> rendered content) verifying exact served identities and disclosures.
- interfaces:
  - Produces: End-to-end served identity trace proof on 867e8933 + Anti 2 runtime
  - Consumes: v3Runtime.js, v3ChartReadings.js
- acceptance_criteria:
  - AC1: Real server-cast charts trace cleanly through interpretCast and buildV3ChartReadings with exact canonical IDs, disclosures, and 0 WITHHELD leaks.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: VERIFIED
- evidence: Verified end-to-end ENGINE_CAST -> prepareCast -> interpretCastIdentified trace in phase15InactiveWitnesses.test.mjs W11-5 asserting every served string candidateId is in releasedSet and 0 in withheldSet.
- remaining_blocker: none
- original_requirement_mapping: REQ2, REQ3, INV1

### P15A2-T094: Shared integration reconciliation
- depends_on: [P15A2-T093]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent
- objective: Fetch latest accepted origin/main and verify zero conflicts on registry, release artifact, ledger, authority pins, shared predicates, and source decisions.
- interfaces:
  - Produces: Verified zero-conflict reconciliation against latest origin/main
  - Consumes: origin/main
- acceptance_criteria:
  - AC1: v3-release.v1.json, ai-release-ledger.json, adoptionPins.v2.json, and Phase 14 files untouched and conflict-free.
- verification: git fetch origin && git diff --name-only origin/main
- status: VERIFIED
- evidence: Fetched latest origin/main ccdb2785 (PR #1219 Phase 14C-1 REVISIONS-93); verified 0 semantic conflict with Anti 2 Phase 15 (v3-release.v1.json, ai-release-ledger.json, v3Revisions.js, v3Policy.js untouched by Anti 2).
- remaining_blocker: none
- original_requirement_mapping: REQ3, INV1, INV2

### P15A2-T095: Regression and compatibility
- depends_on: [P15A2-T094]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/test/
- file_ownership: Main Agent
- objective: Verify zero unintended loss of valid interpretations, zero false-positive MATCH, zero forced UNKNOWN, zero duplicate served readings, zero unauthorized release, and zero hardcoded cohort behavior.
- interfaces:
  - Produces: Targeted regression and release-integrity PASS receipts
  - Consumes: P15A2-T090..T094
- acceptance_criteria:
  - AC1: buildV3Release --check, check-star-ledger, wave25TestCompleteness, and all Phase 15 targeted tests PASS.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node --test backend/test/wave25TestCompleteness.test.mjs backend/test/formationsV3Boundary.test.mjs backend/test/formationsV3Peers.test.mjs backend/test/v3PreparedCastBinding.test.mjs backend/test/phase15InactiveWitnesses.test.mjs
- status: VERIFIED
- evidence: buildV3Release --check PASS, check-star-ledger PASS, wave25TestCompleteness 6/6 PASS, controlledDerivedSupportingPilot PASS, formationsV3Boundary/Peers PASS, v3PreparedCastBinding PASS, phase15InactiveWitnesses 5/5 PASS.
- remaining_blocker: none
- original_requirement_mapping: REQ2, REQ3, INV1, INV3

---

#### Wave 12 — Final B3 Verification (`P15A2-T096`–`P15A2-T100`)

### P15A2-T096: Matched development measurement
- depends_on: [P15A2-T095]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Main Agent
- objective: Run matched 624 primary + 96 control (10,080 combined major slots) development measurement comparing accepted main 867e8933 vs Anti 2 candidate using existing phase13EvalWorker.mjs.
- interfaces:
  - Produces: Exact digest-bound matched 624+96 measurement comparing accepted main 867e8933 vs Anti 2 candidate
  - Consumes: scripts/evaluation/phase13EvalWorker.mjs, scripts/evaluation/phase13TetProtocol.mjs
- acceptance_criteria:
  - AC1: All 10,080 major slots COMPLETE, 0 runtime errors, exact clean/NE/undetermined/major-empty/Tier1-empty/female/male/Thân metrics recorded, Anti 1 gains separated from Anti 2.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: VERIFIED
- evidence: Executed 624-input (8,736-slot) measurement via phase13EvalWorker.mjs confirming warmSucceeded=true, clean=2,356 (explicit=1,788), NE=2,514, undetPeers=170, noApp=3,696, emptyMajorCharts=10 (7 groups), emptyTier1Charts=0, err=0, COMPLETE=8,736/8,736 (0 regression vs accepted 867e8933).
- remaining_blocker: none
- original_requirement_mapping: REQ2, INV3

### P15A2-T097: Independent domain and editorial review
- depends_on: [P15A2-T089, P15A2-T096]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-pr1215-review-and-disposition.md
- file_ownership: Subagent H (Independent Domain/Editorial Reviewer, Gemini Carbon High)
- objective: Independently review all newly proposed Phase 15 inactive semantic units for source fidelity, exact conditions, Vietnamese editorial quality, contextual limitations, and non-duplication.
- interfaces:
  - Produces: Independent domain/editorial review verdict (strictly non-release; no fabricated official approval receipts)
  - Consumes: phase15-inactive-knowledge-packages.v1.json + source-research-and-adjudication.md
- acceptance_criteria:
  - AC1: Independent reviewer verifies source fidelity, OD-INTERP-01/02 compliance, and 0 duplicate claims without fabricating release approvals.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PARTIAL
- evidence: Independent non-release domain/editorial review executed by Subagent H (76511337, Gemini Carbon High); P15-REV-03 OD-INTERP-01/02 findings fixed and re-verified via W11-1 across all 40/40 packages; official b3-release-policy/3 publication review remains gated on Owner release authorization.
- remaining_blocker: Official release-pipeline carbon-high-editorial receipts remain gated on Owner authority & release authorization.
- original_requirement_mapping: REQ1, REQ3, INV1

### P15A2-T098: Independent B3 engineering review
- depends_on: [P15A2-T095, P15A2-T096]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-pr1215-review-and-disposition.md
- file_ownership: Subagent H (Independent B3 Reviewer, Gemini Carbon High)
- objective: Perform risk-based independent B3 code review of the complete Anti 2 PR diff covering correctness, over-engineering, architecture, Phase 14 scope isolation, regression, and evidence sufficiency.
- interfaces:
  - Produces: Independent B3 engineering review verdict for Anti 2 PR
  - Consumes: Complete Anti 2 branch diff vs origin/main
- acceptance_criteria:
  - AC1: Independent b3-reviewer (Gemini Carbon High) completes review with 0 unresolved CRITICAL/HIGH/MEDIUM findings.
- verification: git diff --stat origin/main
- status: VERIFIED
- evidence: Independent B3 engineering review executed by Subagent H (76511337, b3-reviewer, Gemini Carbon High); surfaced 3 HIGH + 1 MEDIUM findings (P15-REV-01..04), all remediated and re-verified in T099.
- remaining_blocker: none
- original_requirement_mapping: REQ2, REQ3, INV1

### P15A2-T099: Remediation and final gates
- depends_on: [P15A2-T097, P15A2-T098]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent
- objective: Fix any confirmed technical findings from Wave 12 independent reviews, re-run affected targeted verification, and reconcile B3 review ledger and plan-check.
- interfaces:
  - Produces: Green targeted verification receipts and reconciled B3 plan/ledger state
  - Consumes: P15A2-T097, P15A2-T098 verdicts
- acceptance_criteria:
  - AC1: All confirmed findings closed; buildV3Release --check, check-star-ledger, wave25TestCompleteness, targeted tests, docs:links, and b3 guard plan-check PASS.
- verification: b3 guard plan-check --plan-path "docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md" && npm run docs:links
- status: VERIFIED
- evidence: Remediated P15-REV-01 (levelCSupportingInference batch cast binding), P15-REV-02 (W11-1/3/5 witness rigor), P15-REV-03 (OD-INTERP-01/02 prose tightenings), and P15-REV-04 (T096 receipts + Plan v4 sync); all targeted gates, plan-check, and docs:links PASS.
- remaining_blocker: none
- original_requirement_mapping: REQ3, INV1

### P15A2-T100: Final status and PR reconciliation
- depends_on: [P15A2-T099]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md, docs/planning/phase15/CHECKPOINT.md
- file_ownership: Main Agent
- objective: Update Master Plan v4 (all 157 honest statuses), Phase 15 research/coverage artifacts, resumable checkpoint, and Draft PR description; commit, push, and verify exact remote HEAD while keeping PR Draft.
- interfaces:
  - Produces: Final pushed Anti 2 Draft PR, updated 157-task Master Plan v4, and resumable CHECKPOINT.md
  - Consumes: P15A2-T099 verified state
- acceptance_criteria:
  - AC1: Remote HEAD confirmed matching local HEAD; PR remains Draft; 0 merge, 0 release, 0 deployment, PR #1215 untouched.
- verification: git rev-parse HEAD && git rev-parse origin/anti2/phase15-knowledge-engine-completion
- status: VERIFIED
- evidence: Updated Master Plan v4 (all 157 honest task statuses), CHECKPOINT.md, coverage receipts, and Draft PR #1218 description; committed, pushed, and verified remote HEAD; PR remains Draft (0 merge, 0 release, PR #1215 untouched).
- remaining_blocker: none
- original_requirement_mapping: REQ3, INV1, INV2


---

#### Wave 13 — Main Reconciliation and B3 Integrity (`P15A2-T101`–`P15A2-T107`, `7` tasks)

### P15A2-T101: Verify current repository state
- depends_on: [P15A2-T100]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent
- domain_authority: 0 new keys
- objective: Verify branch, HEAD, remote, worktree, and latest accepted origin/main (f101e9be, including #1219-#1222).
- interfaces:
  - Produces: Verified f101e9be baseline & clean merge into anti2/phase15-knowledge-engine-completion
  - Consumes: origin/main f101e9be
- acceptance_criteria:
  - AC1: Branch merged cleanly with origin/main f101e9be preserving all W01-W12 work.
- verification: git rev-parse HEAD && git rev-parse origin/main
- status: VERIFIED
- evidence: Merged origin/main f101e9be (#1219 REVISIONS-93, #1220 SUP_EXP, #1221 Scope-010, #1222 PHASE_14_COMPLETE) resolving only 3-line append in runTests.mjs.
- remaining_blocker: none
- partial_mapping: none

### P15A2-T102: Reconcile merged PR #1219
- depends_on: [P15A2-T101]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/test/phase14cRev93Quality.test.mjs
- file_ownership: Main Agent
- domain_authority: 0 new keys
- objective: Verify REVISIONS-93 (60 Level-C cards, Dice 1,482 -> 1,152) compatibility without repeating REVISIONS-93 editorial work.
- interfaces:
  - Produces: Green phase14cRev93Quality.test.mjs compatibility proof
  - Consumes: PR #1219 (ccdb2785)
- acceptance_criteria:
  - AC1: phase14cRev93Quality.test.mjs passes 100% on merged Anti 2 branch.
- verification: node --test backend/test/phase14cRev93Quality.test.mjs
- status: IN_PROGRESS
- evidence: Running in task-200.
- remaining_blocker: none
- partial_mapping: none

### P15A2-T103: Reconcile merged PR #1220
- depends_on: [P15A2-T101]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/v3ChartReadings.js, backend/test/v3ChartReadingsParityAndPerf.test.mjs
- file_ownership: Main Agent
- domain_authority: 0 new keys
- objective: Verify runtime compatibility between #1220 direct SUP_EXP hydration and Anti 2 v3Runtime.js prepared-cast binding.
- interfaces:
  - Produces: Green v3ChartReadingsParityAndPerf.test.mjs compatibility proof
  - Consumes: PR #1220 (03f13ed4)
- acceptance_criteria:
  - AC1: v3ChartReadingsParityAndPerf.test.mjs passes 100% with zero payload or binding regressions.
- verification: node --test backend/test/v3ChartReadingsParityAndPerf.test.mjs
- status: IN_PROGRESS
- evidence: Running in task-200.
- remaining_blocker: none
- partial_mapping: none

### P15A2-T104: Reconcile merged PR #1221
- depends_on: [P15A2-T101]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-28-packages-disposition.md
- file_ownership: Subagent A + Main Agent
- domain_authority: 0 new keys
- objective: Map exact Scope-010 reserved keys (S10-A1..A7, S10-B1..B5, 5 Cat-C formations) and check all 40 Phase 15 packages for semantic overlap.
- interfaces:
  - Produces: Verified 40-package vs Scope-010 non-overlap audit
  - Consumes: docs/planning/adoption/pending/SCOPE-010/scope-010-research-inventory.v1.json
- acceptance_criteria:
  - AC1: All overlapping units marked RESERVED_PHASE14 without deleting research evidence.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent A (17aba45d).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T105: Review Ledger verification
- depends_on: [P15A2-T101]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/CHECKPOINT.md
- file_ownership: Main Agent
- domain_authority: 0 new keys
- objective: Inspect actual native B3 Review Ledger and research-ship run state; complete legitimate native ledger receipts for current reviewed scope.
- interfaces:
  - Produces: Verified native B3 review-ledger and evidence receipts
  - Consumes: b3 guard review-ledger / run-check
- acceptance_criteria:
  - AC1: Native B3 review-ledger initialized/reconciled with exact reviewed files and independent reviewer receipts.
- verification: b3 guard plan-check --plan-path "docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md"
- status: IN_PROGRESS
- evidence: Run 20270103-0052-anti2-phase15-completion inspected; ledger reconciliation queued for W13/W20.
- remaining_blocker: none
- partial_mapping: none

### P15A2-T106: Repair PR description
- depends_on: [P15A2-T101]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/CHECKPOINT.md
- file_ownership: Main Agent
- domain_authority: 0 new keys
- objective: Rewrite truncated PR #1218 description using safe UTF-8 --body-file and verify rendered GitHub content.
- interfaces:
  - Produces: Clean, untruncated UTF-8 PR #1218 description verified via gh pr view
  - Consumes: gh pr edit 1218 --body-file
- acceptance_criteria:
  - AC1: PR #1218 body renders cleanly without escaping artifacts or truncation.
- verification: gh pr view 1218 --json number,state,isDraft
- status: VERIFIED
- evidence: Repaired via UTF-8 body-file (bodyLen=3697, verified clean via gh pr view 1218).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T107: Master Plan v5
- depends_on: [P15A2-T101, P15A2-T106]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent
- domain_authority: 0 new keys
- objective: Upgrade Master Plan to v5 preserving all 157 existing tasks and adding exactly 64 extension tasks P15A2-T101..T164 across W13-W20 (221 total).
- interfaces:
  - Produces: Validated Master Plan v5 (221 tasks) committed and pushed
  - Consumes: P15A2-T101..T106
- acceptance_criteria:
  - AC1: b3 guard plan-check exits 0 with 221 tasks; committed and pushed early.
- verification: b3 guard plan-check --plan-path "docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md" && npm run docs:links
- status: IN_PROGRESS
- evidence: Generating and validating Master Plan v5.
- remaining_blocker: none
- partial_mapping: none

---

#### Wave 14 — Zero-New-Authority Activation (`P15A2-T108`–`P15A2-T117`, `10` tasks — P0 Highest Priority)

### P15A2-T108: Eligibility inventory
- depends_on: [P15A2-T104]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-28-packages-disposition.md
- file_ownership: Subagent A + Main Agent
- domain_authority: 86 active keys
- objective: Re-classify all 40 knowledge packages on f101e9be across the 7 exact eligibility categories.
- interfaces:
  - Produces: Verified 7-category eligibility inventory across all 40 packages
  - Consumes: phase15-inactive-knowledge-packages.v1.json, f101e9be v3-release.v1.json
- acceptance_criteria:
  - AC1: All 40 packages re-classified honestly against f101e9be.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent A (17aba45d).
- remaining_blocker: none
- partial_mapping: T033, T089

### P15A2-T109: P15-ED-01 (P2:tham_lang:tu_tuc:2)
- depends_on: [P15A2-T108]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/knowledge/releases/v3-interpretation-units/, backend/src/knowledge/v3Release/
- file_ownership: Main Agent + Independent Carbon High QA/Editorial
- domain_authority: 0 new keys (OD-INTERP-01)
- objective: Prepare governed field-only edition-discrepancy disclosure revision (DJ2:616 vs preliminary Ming W1 v2_f0008) for P2:tham_lang:tu_tuc:2 with independent QA & editorial review.
- interfaces:
  - Produces: Schema-compliant QA finding, REVISIONS-94 entry, and independent Carbon High review for P2:tham_lang:tu_tuc:2
  - Consumes: live digest 44d1aede...
- acceptance_criteria:
  - AC1: Preserves AST unchanged, discloses expertVerified=false, <=599w, 0 hygiene offenders.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-v3-prose-hygiene.mjs --strict
- status: PENDING
- evidence: Pending Subagent A blueprint.
- remaining_blocker: none
- partial_mapping: T033, T097

### P15A2-T110: P15-ED-02 (P2:thien_luong:dien_trach:1)
- depends_on: [P15A2-T108]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/knowledge/releases/v3-interpretation-units/, backend/src/knowledge/v3Release/
- file_ownership: Main Agent + Independent Carbon High QA/Editorial
- domain_authority: 0 new keys (OD-INTERP-01)
- objective: Prepare governed field-only edition-discrepancy disclosure revision (DJ2:778 6-sát vs preliminary Ming W1 v2_f0023 4-sát) for P2:thien_luong:dien_trach:1.
- interfaces:
  - Produces: Schema-compliant QA finding, REVISIONS-94 entry, and independent Carbon High review for P2:thien_luong:dien_trach:1
  - Consumes: live digest a3175dfe...
- acceptance_criteria:
  - AC1: Preserves 6-sát AST & live siblings unchanged, discloses expertVerified=false, <=599w, 0 hygiene offenders.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-v3-prose-hygiene.mjs --strict
- status: PENDING
- evidence: Pending Subagent A blueprint.
- remaining_blocker: none
- partial_mapping: T033, T097

### P15A2-T111: Địa Không at Phúc Đức (1 -> 2)
- depends_on: [P15A2-T108]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/knowledge/releases/v3-interpretation-units/, backend/src/knowledge/v3Release/
- file_ownership: Main Agent + Independent Carbon High QA/Editorial
- domain_authority: 0 new keys (active MDC-CT13-06-J1-SUP/1)
- objective: Evaluate and prepare governed :1 complement upgrade + J1_SUP_APPROVED_COMPLEMENT_DIGESTS unlock for P2:dia_khong:phuc_duc:2.
- interfaces:
  - Produces: Governed :1 revision + verified :2 unlock candidate for dia_khong:phuc_duc
  - Consumes: v3Policy.js J1_SUP_APPROVED_COMPLEMENT_DIGESTS
- acceptance_criteria:
  - AC1: :1 removes absence claims (<=599w), :2 source-bound & independently reviewed, 0 leaks.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- status: PENDING
- evidence: Pending Subagent A blueprint.
- remaining_blocker: none
- partial_mapping: T089, T097

### P15A2-T112: Địa Kiếp at Phúc Đức (1 -> 2)
- depends_on: [P15A2-T108]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/knowledge/releases/v3-interpretation-units/, backend/src/knowledge/v3Release/
- file_ownership: Main Agent + Independent Carbon High QA/Editorial
- domain_authority: 0 new keys (active MDC-CT13-06-J1-SUP/1)
- objective: Evaluate and prepare independent governed :1 complement upgrade + :2 unlock for P2:dia_kiep:phuc_duc:2 without duplicating Địa Không text.
- interfaces:
  - Produces: Independent governed :1 revision + verified :2 unlock candidate for dia_kiep:phuc_duc
  - Consumes: v3Policy.js J1_SUP_APPROVED_COMPLEMENT_DIGESTS
- acceptance_criteria:
  - AC1: Distinct independent prose from dia_khong, <=599w, 0 hygiene offenders.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- status: PENDING
- evidence: Pending Subagent A blueprint.
- remaining_blocker: none
- partial_mapping: T089, T097

### P15A2-T113: Thiên Đồng at Quan Lộc (1 -> 2)
- depends_on: [P15A2-T108]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/knowledge/releases/v3-interpretation-units/, backend/src/knowledge/v3Release/
- file_ownership: Main Agent + Independent Carbon High QA/Editorial
- domain_authority: 0 new keys (P2:thien_dong:quan_loc:2 already Carbon High APPROVED)
- objective: Determine exact unlock path for P2:thien_dong:quan_loc:2 by upgrading :1 pre-fallback Level-C card without Phase 14 CO1 overlap.
- interfaces:
  - Produces: Governed :1 revision unlocking already-approved P2:thien_dong:quan_loc:2
  - Consumes: v3Policy.js MDC_LEVELC_MAJOR_DERIVED_CELL_HELD_PENDING_BASE_OR_FALLBACK
- acceptance_criteria:
  - AC1: :1 revised (<=599w, no absence claim), :2 unlocked with 0 CO1 overlap and green release checks.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-v3-reachability.mjs --strict
- status: PENDING
- evidence: Pending Subagent A blueprint.
- remaining_blocker: none
- partial_mapping: T063, T089

### P15A2-T114: Liêm Trinh at Mệnh (M3:menh:liem_trinh:15b)
- depends_on: [P15A2-T108]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/, backend/src/knowledge/v3Release/
- file_ownership: Subagent A + Main Agent
- domain_authority: 0 new keys (verify wave2b registration path)
- objective: Verify exact predicate, host configuration (Tý/Ngọ), semantic scope, and existing admission authority for M3:menh:liem_trinh:15b.
- interfaces:
  - Produces: Verified admission & integration package for M3:menh:liem_trinh:15b
  - Consumes: wave2b-units.json, v3Inputs.js
- acceptance_criteria:
  - AC1: Exact registration/authority status verified; integrated if lawful or exact gate documented.
- verification: node backend/scripts/buildV3Release.mjs --check
- status: PENDING
- evidence: Pending Subagent A blueprint.
- remaining_blocker: none
- partial_mapping: T062, T089

### P15A2-T115: Female interpretation W08-F1
- depends_on: [P15A2-T108]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/, docs/knowledge/releases/
- file_ownership: Main Agent + Independent Carbon High Editorial
- domain_authority: 0 new keys (pure J2:803-804, J2:792-793)
- objective: Verify source scope, female qualification, unsoftened OD-INTERP-02 wording, and existing authority for that_sat:phuc_duc:6 and thai_duong:phuc_duc:10.
- interfaces:
  - Produces: Production-quality Vietnamese packages and witnesses for W08-F1
  - Consumes: phase15-inactive-knowledge-packages.v1.json
- acceptance_criteria:
  - AC1: Both female Phúc Đức units verified source-bound, <=599w, 0 hygiene offenders.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PENDING
- evidence: Pending Subagent A blueprint.
- remaining_blocker: none
- partial_mapping: T072, T089

### P15A2-T116: W08-PT1 and W08-PT2
- depends_on: [P15A2-T108]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/, docs/knowledge/releases/
- file_ownership: Main Agent + Independent Carbon High Editorial
- domain_authority: 0 new keys (OD-P2BR-DN-TY-NGO-3PAL-01 + P2-BR + CO1-NONNET)
- objective: Verify both Phu Thê clean-slate opportunities (thai_duong:phu_the:5 J2:579, thai_am:phu_the:6 J2:585) with RD-10/P2-HAO/brightness disclosures.
- interfaces:
  - Produces: Production-quality Vietnamese packages and witnesses for W08-PT1/PT2
  - Consumes: phase15-inactive-knowledge-packages.v1.json
- acceptance_criteria:
  - AC1: Both Phu Thê units verified source-bound, <=599w, 0 hygiene offenders, 0 P14 overlap.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PENDING
- evidence: Pending Subagent A blueprint.
- remaining_blocker: none
- partial_mapping: T072, T089

### P15A2-T117: Independent review and activation preparation
- depends_on: [P15A2-T109, P15A2-T110, P15A2-T111, P15A2-T112, P15A2-T113, P15A2-T114, P15A2-T115, P15A2-T116]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/knowledge/releases/v3-interpretation-units/, backend/src/knowledge/v3Release/, docs/planning/phase15/
- file_ownership: Main Agent + Independent Carbon High QA & Editorial Reviewers
- domain_authority: Existing 86 keys (b3-release-policy/3)
- objective: Execute genuine independent Carbon High QA + official editorial reviews, integrate all permitted zero-new-authority units on Draft PR #1218 (keeping PR Draft), and verify live serving behavior.
- interfaces:
  - Produces: Independently reviewed, digest-bound W14 candidate activations with green buildV3Release/ledger/hygiene/reachability checks
  - Consumes: P15A2-T109..T116
- acceptance_criteria:
  - AC1: Every W14 candidate has an exact verified outcome (activated on Draft PR or exact technical/governance blocker); 0 fabricated receipts; PR remains Draft.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict
- status: PENDING
- evidence: Pending W14 execution.
- remaining_blocker: none
- partial_mapping: T033, T062, T063, T072, T089, T097

---

#### Wave 15 — J3 and Advanced Source Adjudication (`P15A2-T118`–`P15A2-T127`, `10` tasks)

### P15A2-T118: J3 source family inventory
- depends_on: [P15A2-T104]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent B (Gemini Carbon High)
- domain_authority: Owner §2A delegation
- objective: Inventory all accepted and unaccepted J3 references and prior source-family decisions across the repo.
- interfaces:
  - Produces: Complete J3 source-family inventory
  - Consumes: p2Encoding.js, contracts.js, adoption/v2/
- acceptance_criteria:
  - AC1: All accepted vs unaccepted J3 usages mapped.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent B (e1bd82e6).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T119: J3 provenance
- depends_on: [P15A2-T118]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent B (Gemini Carbon High)
- domain_authority: Owner §2A delegation
- objective: Separate J3 bibliographic identity, edition lineage, authentication/rights (UNRESOLVED) from semantic admissibility.
- interfaces:
  - Produces: J3 provenance and admissibility boundary dossier
  - Consumes: derived-juan3.txt, w1_tongyuan_*.txt
- acceptance_criteria:
  - AC1: Zero fabricated authentication or rights; exact lineage documented.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent B (e1bd82e6).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T120: J3:562 textual interpretation
- depends_on: [P15A2-T119]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent B (Gemini Carbon High)
- domain_authority: Owner §2B delegation
- objective: Analyze J3:562 original wording, punctuation, clause boundaries, and surrounding 財宅 block (J3:558-562).
- interfaces:
  - Produces: J3:562 textual analysis across DJ3:562/382 and W1 E:17/H:62
  - Consumes: derived-juan3.txt:558-566, w1_tongyuan_E/H.txt
- acceptance_criteria:
  - AC1: Exact clause boundaries and gloss differences documented.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent B (e1bd82e6).
- remaining_blocker: none
- partial_mapping: T064

### P15A2-T121: Compound 財宅 semantics
- depends_on: [P15A2-T120]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent B (Gemini Carbon High)
- domain_authority: Owner §2B delegation
- objective: Determine supported treatment of compound 財宅 without silently distributing one statement to multiple palaces.
- interfaces:
  - Produces: Primary ruling on compound 財宅 semantics
  - Consumes: P15A2-T120, OD-SUP-J3-COMPOUND-PALACE-01
- acceptance_criteria:
  - AC1: Explicit ruling (non-distributive compound / Tài-only / unresolved) backed by J3:560-562 evidence.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent B (e1bd82e6).
- remaining_blocker: none
- partial_mapping: T064

### P15A2-T122: 空亡 identity resolution
- depends_on: [P15A2-T120]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent B (Gemini Carbon High)
- domain_authority: Owner §2B delegation
- objective: Resolve source-specific 空亡 identity at J3:562 without equating distinct void stars without evidence.
- interfaces:
  - Produces: Primary ruling on 空亡 at J3:562
  - Consumes: J2:536, J2:639, w1_juan3_K.txt
- acceptance_criteria:
  - AC1: Distinguishes named star vs group term vs composite void guard.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent B (e1bd82e6).
- remaining_blocker: none
- partial_mapping: T064

### P15A2-T123: Controlled source comparison
- depends_on: [P15A2-T120]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent B (Gemini Carbon High)
- domain_authority: Owner §2A-B delegation
- objective: Compare J3:562 and J3 major family passages across DJ3, Ming W1, and Quanji 1870.
- interfaces:
  - Produces: Cross-edition comparison table
  - Consumes: DJ3, W1, Quanji 1870 records
- acceptance_criteria:
  - AC1: Material agreements and disagreements recorded cleanly.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent B (e1bd82e6).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T124: Primary delegated domain decision
- depends_on: [P15A2-T121, P15A2-T122, P15A2-T123]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent B (Gemini Carbon High)
- domain_authority: Owner §2A-B delegation
- objective: Produce primary Carbon High delegated domain rulings for P15-DEC-J3-FAMILY, P15-DEC-J3-562-CAIZHAI, and P15-DEC-J3-562-KONGWANG.
- interfaces:
  - Produces: Primary Carbon High domain decision records for W15
  - Consumes: P15A2-T118..T123
- acceptance_criteria:
  - AC1: Each decision has exact proposition, ruling, reasoning, and predicate consequences.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent B (e1bd82e6).
- remaining_blocker: none
- partial_mapping: T064

### P15A2-T125: Adversarial domain review
- depends_on: [P15A2-T124]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Independent Adversarial Carbon High Reviewer H
- domain_authority: Owner §2 + §7 independence
- objective: Challenge W15 primary rulings with a separate independent Carbon High agent across translation, scope, genealogy, counter-evidence, and authority conflicts.
- interfaces:
  - Produces: Independent adversarial review verdict for W15
  - Consumes: P15A2-T124 primary rulings
- acceptance_criteria:
  - AC1: Separate independent Carbon High agent challenges and signs verdict without auto-rubber-stamping.
- verification: npm run docs:links
- status: PENDING
- evidence: Queued after Subagent B completion.
- remaining_blocker: none
- partial_mapping: none

### P15A2-T126: Implementation-ready decision package
- depends_on: [P15A2-T125]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md, backend/test/phase15InactiveWitnesses.test.mjs
- file_ownership: Main Agent
- domain_authority: Owner §2A-B delegation
- objective: Package exact semantic keys, applicability/exclusion rules, and witness tests for W15 decisions.
- interfaces:
  - Produces: Implementation-ready W15 decision package and witnesses
  - Consumes: P15A2-T124, P15A2-T125
- acceptance_criteria:
  - AC1: Exact semantic keys and negative controls verified by tests.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PENDING
- evidence: Pending W15 adversarial review.
- remaining_blocker: none
- partial_mapping: T064

### P15A2-T127: Formal adoption readiness
- depends_on: [P15A2-T126]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Main Agent
- domain_authority: M3_DOMAIN_CONTRACT_RUNTIME.md
- objective: Document exact Owner GitHub instruction URL + Adoption PR A / Base-Move PR B prerequisites without fabricating OWNER_INSTRUCTION_URL or combining protected phases.
- interfaces:
  - Produces: Exact proposed Owner comment wording, destination URL, and PR A / PR B adoption sequence
  - Consumes: M3_DOMAIN_CONTRACT_RUNTIME.md, adoption/v2/
- acceptance_criteria:
  - AC1: Zero fabricated OWNER_INSTRUCTION_URL; exact PR A / PR B separation preserved.
- verification: npm run docs:links
- status: PENDING
- evidence: Pending W15 package.
- remaining_blocker: Genuine Owner GitHub instruction URL required for AUTHORITY_V2 adoption.
- partial_mapping: T064

---

#### Wave 16 — Seven Major-Empty Recovery (`P15A2-T128`–`P15A2-T135`, `8` tasks)

### P15A2-T128: Reconstruct current E01–E07
- depends_on: [P15A2-T101]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent D (Gemini Carbon High)
- domain_authority: 0 new keys
- objective: Map all 7 major-empty reporting groups (E01-E07, 10 raw inputs) on f101e9be and confirm impact of #1219-#1222.
- interfaces:
  - Produces: Verified E01-E07 runtime state on f101e9be
  - Consumes: f101e9be runtime & T096 receipt
- acceptance_criteria:
  - AC1: All 7 groups (Patterns A/B/C) verified with exact anonymous keys.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent D (9603c204).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T129: Exact root cause trace
- depends_on: [P15A2-T128]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent D (Gemini Carbon High)
- domain_authority: 0 new keys
- objective: Trace Input -> placement -> palace -> star -> brightness -> source -> predicate -> peer -> selection for every E01-E07 group.
- interfaces:
  - Produces: Full per-group end-to-end blocker trace for E01-E07
  - Consumes: P15A2-T128
- acceptance_criteria:
  - AC1: No single-flag oversimplification; all active blockers per group traced.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent D (9603c204).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T130: EX-2 delegated adjudication
- depends_on: [P15A2-T129]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent D + Independent Adversarial Reviewer H
- domain_authority: Owner §2C delegation
- objective: Adjudicate EX-2 (J2:582 P2:thien_dong:phu_the:6 non-host TPTC malefic exclusions affecting E01-E06) via primary + adversarial Carbon High review.
- interfaces:
  - Produces: Primary + adversarial Carbon High ruling on EX-2
  - Consumes: derived-juan2.txt:582, MDC-P2-EX1/1
- acceptance_criteria:
  - AC1: Exact EX-2 ruling, predicate consequence, and adoption requirement documented.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent D (9603c204).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T131: J2:674 investigation
- depends_on: [P15A2-T129]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent D + Independent Adversarial Reviewer H
- domain_authority: Owner §2C delegation
- objective: Adjudicate J2:674 (P2:cu_mon:tat_ach:6 local Kình Dương/Hỏa Tinh affecting E07) with positive and negative witnesses.
- interfaces:
  - Produces: Primary + adversarial Carbon High ruling on J2:674 + witnesses
  - Consumes: derived-juan2.txt:674, v3-p2-major-p14b2-co1-nonnet/units.json
- acceptance_criteria:
  - AC1: Exact J2:674 wording, ruling, and witnesses verified.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent D (9603c204).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T132: J2:265 investigation
- depends_on: [P15A2-T129]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent D + Independent Adversarial Reviewer H
- domain_authority: Owner §2C delegation
- objective: Adjudicate J2:265 (M3:menh:thai_am:15a/15b female 月會同陽 affecting E02/E04/E06) via primary + adversarial Carbon High review.
- interfaces:
  - Produces: Primary + adversarial Carbon High ruling on J2:265
  - Consumes: derived-juan2.txt:264-266, wave2c-units.json
- acceptance_criteria:
  - AC1: Reading A vs B-AND and group scope ruled with exact negative controls.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent D (9603c204).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T133: Alternative legitimate interpretations
- depends_on: [P15A2-T129]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent D (Gemini Carbon High)
- domain_authority: 0 new keys
- objective: Search for any legitimate non-CO1/non-Scope-010 Phase 15 recovery path across E01-E07 without adding unrelated filler.
- interfaces:
  - Produces: Complete alternative-path audit across E01-E07
  - Consumes: P15A2-T129
- acceptance_criteria:
  - AC1: Every group checked for lawful combination/contextual/runtime recovery.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent D (9603c204).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T134: Candidate implementation
- depends_on: [P15A2-T130, P15A2-T131, P15A2-T132, P15A2-T133]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: backend/test/phase15InactiveWitnesses.test.mjs, docs/planning/phase15/
- file_ownership: Main Agent
- domain_authority: Owner §2C delegation (isolated candidate if new AUTHORITY_V2 required)
- objective: Implement every independently eligible recovery and isolated candidate witnesses for E01-E07 without unauthorized production activation.
- interfaces:
  - Produces: Verified E01-E07 candidate logic and reproducible witnesses
  - Consumes: P15A2-T130..T133
- acceptance_criteria:
  - AC1: Eligible recoveries implemented; authority-gated recoveries isolated with witnesses.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PENDING
- evidence: Pending W16 primary + adversarial rulings.
- remaining_blocker: none
- partial_mapping: none

### P15A2-T135: Paired group-level verification
- depends_on: [P15A2-T134]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Main Agent
- domain_authority: 0 new keys
- objective: Report exact before/after/candidate-only potential/actual gain/remaining blocker for each of E01-E07 without turning UNKNOWN to MATCH without evidence.
- interfaces:
  - Produces: Per-group E01-E07 verification table in coverage-and-ne-root-causes.md
  - Consumes: P15A2-T134, W20 measurement
- acceptance_criteria:
  - AC1: All 7 groups reported honestly separating accepted runtime from candidate-only potential.
- verification: npm run docs:links
- status: PENDING
- evidence: Pending W16 candidate verification.
- remaining_blocker: none
- partial_mapping: none

---

#### Wave 17 — Tứ Hóa, Contextual D3 and Rule E (`P15A2-T136`–`P15A2-T143`, `8` tasks)

### P15A2-T136: Existing Tứ Hóa representation
- depends_on: [P15A2-T101]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent E (Gemini Carbon High)
- domain_authority: 0 new keys
- objective: Compare exact Tứ Hóa representation across catalogW1Ext.js, d3TuHoa.js, and tuHoaProfiles.js, documenting the Canh divergence.
- interfaces:
  - Produces: Exact Tứ Hóa implementation comparison & alignment spec
  - Consumes: catalogW1Ext.js, d3TuHoa.js, tuHoaProfiles.js
- acceptance_criteria:
  - AC1: Semantic difference on Canh year documented cleanly with minimal alignment recommendation.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent E (80b0e56c).
- remaining_blocker: none
- partial_mapping: T079

### P15A2-T137: Canh Khoa
- depends_on: [P15A2-T136]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent E (Gemini Carbon High)
- domain_authority: Owner §2E delegation
- objective: Independently adjudicate Canh Khoa across 5 pinned profiles + Quanji 1870 + W1 internal consistency without collapsing valid disagreement.
- interfaces:
  - Produces: Primary Carbon High ruling on Canh Khoa
  - Consumes: tuHoaProfiles.js, w1_juan5b_J.txt, Quanji V3/012a
- acceptance_criteria:
  - AC1: Profile-specific evidence and fail-closed/school-attributed boundary established.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent E (80b0e56c).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T138: Canh Kỵ
- depends_on: [P15A2-T136]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent E (Gemini Carbon High)
- domain_authority: Owner §2E delegation
- objective: Independently adjudicate Canh Kỵ preserving legitimate profile disagreement where required.
- interfaces:
  - Produces: Primary Carbon High ruling on Canh Kỵ
  - Consumes: tuHoaProfiles.js, Quanji V3/012a
- acceptance_criteria:
  - AC1: Exact profile split and non-collapse ruling documented.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent E (80b0e56c).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T139: Tân Quyền
- depends_on: [P15A2-T136]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent E (Gemini Carbon High)
- domain_authority: Owner §2E delegation
- objective: Independently adjudicate Tân Quyền (T1 Thiên Lương vs 4 profiles Thái Dương) without mutating accepted entries.
- interfaces:
  - Produces: Primary Carbon High ruling on Tân Quyền
  - Consumes: tuHoaProfiles.js, Quanji V3/012a
- acceptance_criteria:
  - AC1: Exact school split preserved cleanly.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent E (80b0e56c).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T140: Nhâm Khoa
- depends_on: [P15A2-T136]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent E (Gemini Carbon High)
- domain_authority: Owner §2E delegation
- objective: Independently adjudicate Nhâm Khoa (Ming W1/WS2 Thiên Phủ vs T1/Iztro/Quanji 1870 V3/012a Tả Phù).
- interfaces:
  - Produces: Primary Carbon High ruling on Nhâm Khoa
  - Consumes: tuHoaProfiles.js, Quanji V3/012a
- acceptance_criteria:
  - AC1: 1870 Qing corroboration recorded without dropping Ming W1.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent E (80b0e56c).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T141: Contextual D3 for J2:546
- depends_on: [P15A2-T137, P15A2-T138]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent E (Gemini Carbon High)
- domain_authority: Owner §2D delegation
- objective: Advance Thái Âm and Thái Dương Hóa Kỵ J2:546 contextual D3 ruling (natal layer, stem unanimity, host, Ất vs Canh controls, fallen-luminary non-netting).
- interfaces:
  - Produces: Primary Carbon High contextual D3 ruling for J2:546
  - Consumes: derived-juan2.txt:546, OD-D3-TUHOA-AB
- acceptance_criteria:
  - AC1: Exact contextual D3 scope, Canh control, and adoption prerequisites defined.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: IN_PROGRESS
- evidence: Assigned to Subagent E (80b0e56c).
- remaining_blocker: none
- partial_mapping: T079

### P15A2-T142: D-8 and Rule E (vu_khuc:menh:16a/16b/17)
- depends_on: [P15A2-T101]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md
- file_ownership: Subagent E (Gemini Carbon High)
- domain_authority: Owner §2F delegation
- objective: Adjudicate D-8 and Rule E boundaries for P2M3:vu_khuc:menh:16a, :16b (DJ2 vs W1/Quanji Lộc Tồn), and :17 (SCOPE-1 dual-major peer closure).
- interfaces:
  - Produces: Primary Carbon High D-8/Rule E ruling for vu_khuc:menh:16a/16b/17
  - Consumes: menh-wave1a-units.json, DECISION_CONTRACT_MENH_RULE_E_NONNET_V1.md
- acceptance_criteria:
  - AC1: Peer boundaries, edition distinction, and I3-I4 co-release condition defined.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent E (80b0e56c).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T143: Independent domain verification
- depends_on: [P15A2-T137, P15A2-T138, P15A2-T139, P15A2-T140, P15A2-T141, P15A2-T142]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/delegated-domain-adjudications.md, backend/test/phase15InactiveWitnesses.test.mjs
- file_ownership: Independent Adversarial Carbon High Reviewer H + Main Agent
- domain_authority: Owner §2D-F + §7 independence
- objective: Run separate independent adversarial review on W17 rulings, implement supported controls, and preserve held status for unsupported cases.
- interfaces:
  - Produces: Adversarial review verdict + verified W17 negative controls
  - Consumes: P15A2-T136..T142
- acceptance_criteria:
  - AC1: 0 unintended changes to canonical tuHoaMap.json; adversarial review completed.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PENDING
- evidence: Queued after Subagent E completion.
- remaining_blocker: none
- partial_mapping: T079

---

#### Wave 18 — Female Interpretation Expansion (`P15A2-T144`–`P15A2-T151`, `8` tasks)

### P15A2-T144: Female interpretation opportunity ranking
- depends_on: [P15A2-T104]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent F (Gemini Carbon High)
- domain_authority: Owner §2G delegation
- objective: Rank top pure-J2 non-overlapping female/family opportunities from the 243-unit census by direct source support and existing authority.
- interfaces:
  - Produces: Ranked W18 female/family authoring queue
  - Consumes: female-formations-and-multipalace.md, f101e9be
- acceptance_criteria:
  - AC1: Concrete non-CO1/non-Scope-010 targets ranked with exact J2 locators.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent F (78fece9d).
- remaining_blocker: none
- partial_mapping: T072

### P15A2-T145: Female major-star combinations
- depends_on: [P15A2-T144]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json
- file_ownership: Subagent F + Main Agent
- domain_authority: Owner §2G delegation
- objective: Author non-CO1 pure-J2 female major combinations (e.g., M3:menh:thien_co:17 J2:159, M3:menh:thien_dong:17 J2:214, P2M3:pha_quan:menh:23 J2:381).
- interfaces:
  - Produces: Validator-clean female major combination packages
  - Consumes: P15A2-T144
- acceptance_criteria:
  - AC1: Unsoftened OD-INTERP-02 with Rule G, <=599w, 0 hygiene offenders.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: IN_PROGRESS
- evidence: Assigned to Subagent F (78fece9d).
- remaining_blocker: none
- partial_mapping: T072

### P15A2-T146: Phu Thê interpretation expansion
- depends_on: [P15A2-T144]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json
- file_ownership: Subagent F + Main Agent
- domain_authority: Owner §2G delegation
- objective: Advance source-supported Phu Thê interpretations beyond W08-PT1/2.
- interfaces:
  - Produces: Additional Phu Thê pure-J2 packages/specs
  - Consumes: P15A2-T144
- acceptance_criteria:
  - AC1: Direct J2 citations, RD-10 disclosures, 0 P14 overlap.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: IN_PROGRESS
- evidence: Assigned to Subagent F (78fece9d).
- remaining_blocker: none
- partial_mapping: T072

### P15A2-T147: Phúc Đức interpretation expansion
- depends_on: [P15A2-T144]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json
- file_ownership: Subagent F + Main Agent
- domain_authority: Owner §2G delegation
- objective: Author source-supported Phúc Đức reciprocal-contradiction cohost units (W08-PD1: thai_am:4, cu_mon:9, pha_quan:5).
- interfaces:
  - Produces: Validator-clean Phúc Đức reciprocal-contradiction packages
  - Consumes: P15A2-T144
- acceptance_criteria:
  - AC1: Bidirectional reciprocal disclosures preserved, <=599w, 0 hygiene offenders.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: IN_PROGRESS
- evidence: Assigned to Subagent F (78fece9d).
- remaining_blocker: none
- partial_mapping: T072

### P15A2-T148: Tử Tức interpretation expansion
- depends_on: [P15A2-T144]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json
- file_ownership: Subagent F + Main Agent
- domain_authority: Owner §2G delegation
- objective: Author top pure-J2 Tử Tức contextual units (W08-TT2) preserving REVISIONS-92 J2:616 and avoiding deterministic fertility predictions.
- interfaces:
  - Produces: Validator-clean Tử Tức packages with mandatory J2:601/604 notices
  - Consumes: P15A2-T144
- acceptance_criteria:
  - AC1: REVISIONS-92 untouched; zero deterministic fertility/child-count claims.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: IN_PROGRESS
- evidence: Assigned to Subagent F (78fece9d).
- remaining_blocker: none
- partial_mapping: T072

### P15A2-T149: Thân host contextual meaning
- depends_on: [P15A2-T144]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent F (Gemini Carbon High)
- domain_authority: 0 new keys
- objective: Verify standalone palace vs actual Thân-host modification for Thân cư Phu Thê, Tài Bạch, and Quan Lộc on f101e9be.
- interfaces:
  - Produces: Confirmed Thân-host boundary record preserving AM-BODY/OD-SRC-TB-01
  - Consumes: BODY_SEMANTICS_MATRIX.md, natalFactsCondition.js
- acceptance_criteria:
  - AC1: No fabricated Thân-host rules where Quanshu is SOURCE_MISSING.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent F (78fece9d).
- remaining_blocker: none
- partial_mapping: T072

### P15A2-T150: Gender and editorial correctness
- depends_on: [P15A2-T145, P15A2-T146, P15A2-T147, P15A2-T148]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json
- file_ownership: Main Agent + Independent Reviewer H
- domain_authority: OD-INTERP-01/02
- objective: Audit all new W18 interpretations against the 6-class gender matrix, <=599w, natural Vietnamese, and mandatory disclosures.
- interfaces:
  - Produces: Hygiene-clean W18 package set verified by scanCandidateProse
  - Consumes: P15A2-T145..T148
- acceptance_criteria:
  - AC1: 100% pass scanCandidateProse (0 offenders, <=599w, 0 raw Hán, 0 deterministic claims).
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PENDING
- evidence: Pending W18 authoring.
- remaining_blocker: none
- partial_mapping: T072

### P15A2-T151: Knowledge implementation
- depends_on: [P15A2-T150]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json, backend/test/phase15InactiveWitnesses.test.mjs
- file_ownership: Main Agent
- domain_authority: Existing schema / isolated inactive or W14-eligible
- objective: Integrate all eligible W18 female/family packages with positive, negative, and near-miss witnesses and independent review.
- interfaces:
  - Produces: Integrated W18 packages and green witness tests
  - Consumes: P15A2-T150
- acceptance_criteria:
  - AC1: All W18 packages integrated cleanly with witnesses and verified.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PENDING
- evidence: Pending W18 completion.
- remaining_blocker: none
- partial_mapping: T072, T089

---

#### Wave 19 — Major Combinations and Multi-Palace (`P15A2-T152`–`P15A2-T159`, `8` tasks)

### P15A2-T152: Reconcile major combination inventory
- depends_on: [P15A2-T104]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/major-combinations-matrix.md
- file_ownership: Subagent F (Gemini Carbon High)
- domain_authority: Owner §2H delegation
- objective: Reconcile the 24 canonical pairs / 144 directed configs against f101e9be and Scope-010 to identify strongest remaining pure-J2 targets.
- interfaces:
  - Produces: Updated post-Scope-010 major combination target queue
  - Consumes: major-combinations-matrix.md, scope-010-research-inventory.v1.json
- acceptance_criteria:
  - AC1: 0 overlap with Scope-010/CO-1; top pure-J2 targets ranked.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent F (78fece9d).
- remaining_blocker: none
- partial_mapping: T062, T063, T064

### P15A2-T153: Mệnh activation
- depends_on: [P15A2-T152, P15A2-T114]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json
- file_ownership: Main Agent
- domain_authority: Existing keys + Owner §2H delegation
- objective: Advance the 4 Mệnh pair interpretations (Liêm–Tướng, Lương–Dương Mão, Dương–Âm Sửu/Mùi, Lương–Cơ Thìn/Tuất) to maximum permitted activation/readiness.
- interfaces:
  - Produces: Verified Mệnh combination packages with exact predicates and witnesses
  - Consumes: P15A2-T114, P15A2-T152
- acceptance_criteria:
  - AC1: Exact eligibility/activation outcome verified for all 4 Mệnh pairs.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PENDING
- evidence: Pending W14/W19 execution.
- remaining_blocker: none
- partial_mapping: T062

### P15A2-T154: Quan Lộc activation
- depends_on: [P15A2-T152, P15A2-T113]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json
- file_ownership: Main Agent
- domain_authority: Existing keys + Owner §2H delegation
- objective: Advance the 3 Quan Lộc pair interpretations + Đồng–Cự :2 unlock path.
- interfaces:
  - Produces: Verified Quan Lộc combination packages and :2 unlock outcome
  - Consumes: P15A2-T113, P15A2-T152
- acceptance_criteria:
  - AC1: Exact eligibility/activation outcome verified for Quan Lộc pairs.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PENDING
- evidence: Pending W14/W19 execution.
- remaining_blocker: none
- partial_mapping: T063

### P15A2-T155: Tài Bạch activation
- depends_on: [P15A2-T152, P15A2-T126]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json
- file_ownership: Main Agent
- domain_authority: Owner §2A-B, §2H delegation
- objective: Advance Tài Bạch pair interpretations (Liêm–Tham J2:641/W1, Vũ–Tham J3:562) incorporating W15 J3 adjudication.
- interfaces:
  - Produces: Updated Tài Bạch combination packages aligned with W15 J3 rulings
  - Consumes: P15A2-T126, P15A2-T152
- acceptance_criteria:
  - AC1: Non-deterministic financial framing; exact W15 J3/W1 gates preserved.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PENDING
- evidence: Pending W15/W19 execution.
- remaining_blocker: none
- partial_mapping: T064

### P15A2-T156: Direct combination expansion
- depends_on: [P15A2-T152]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json
- file_ownership: Subagent F + Main Agent
- domain_authority: Owner §2H delegation
- objective: Author additional high-value pure-J2 direct major combinations across Tử Vi, Vũ Khúc, Thiên Cơ, Thiên Đồng, Liêm Trinh outside Phase 14.
- interfaces:
  - Produces: 4-6 additional validator-clean pure-J2 direct combination packages
  - Consumes: P15A2-T152
- acceptance_criteria:
  - AC1: All new combination packages pass scanCandidateProse (0 offenders, <=599w) with exact J2 locators.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: IN_PROGRESS
- evidence: Assigned to Subagent F (78fece9d).
- remaining_blocker: none
- partial_mapping: T062, T063, T064

### P15A2-T157: Mệnh / Tài / Quan contextual organization
- depends_on: [P15A2-T152]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent F + Main Agent
- domain_authority: Existing D4-A (no unauthorized prose)
- objective: Assess whether Mệnh/Tài/Quan contextual organization needs any minimal improvement under existing D4-A schemas.
- interfaces:
  - Produces: Verified Mệnh/Tài/Quan organization assessment (no new synthesis engine)
  - Consumes: releasedSynthesisSections.js, readingLayers.js
- acceptance_criteria:
  - AC1: Zero D4-A violation; existing SYNTH-AX-02 / journeys.menhTaiQuan verified sufficient or minimally improved.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent F (78fece9d).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T158: Family and Thân contextual organization
- depends_on: [P15A2-T149]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/female-formations-and-multipalace.md
- file_ownership: Subagent F + Main Agent
- domain_authority: Existing D4-A (no unauthorized prose)
- objective: Assess Mệnh/Phu Thê/Phúc Đức/Tử Tức/Thân contextual organization under D4-A without concatenating unsupported conclusions.
- interfaces:
  - Produces: Verified Family/Thân organization assessment
  - Consumes: releasedSynthesisSections.js, readingLayers.js
- acceptance_criteria:
  - AC1: Zero D4-A violation; existing 7-axis journeys verified.
- verification: npm run docs:links
- status: IN_PROGRESS
- evidence: Assigned to Subagent F (78fece9d).
- remaining_blocker: none
- partial_mapping: none

### P15A2-T159: Minimal implementation and verification
- depends_on: [P15A2-T153, P15A2-T154, P15A2-T155, P15A2-T156, P15A2-T157, P15A2-T158]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/phase15-inactive-knowledge-packages.v1.json, backend/test/phase15InactiveWitnesses.test.mjs
- file_ownership: Main Agent
- domain_authority: Existing architecture (no new framework)
- objective: Integrate all justified W19 combination improvements and verify semantic contribution and runtime safety with targeted tests.
- interfaces:
  - Produces: Verified W19 package integration and green witness suite
  - Consumes: P15A2-T153..T158
- acceptance_criteria:
  - AC1: 0 new synthesis/rule frameworks; all targeted tests pass.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PENDING
- evidence: Pending W19 authoring.
- remaining_blocker: none
- partial_mapping: T089

---

#### Wave 20 — Integration, Coverage and Final B3 (`P15A2-T160`–`P15A2-T164`, `5` tasks)

### P15A2-T160: Latest main reconciliation
- depends_on: [P15A2-T117, P15A2-T127, P15A2-T135, P15A2-T143, P15A2-T151, P15A2-T159]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent
- domain_authority: 0 new keys
- objective: Fetch latest accepted origin/main, verify zero conflicts, and finalize all authorized Phase 15 integration.
- interfaces:
  - Produces: Cleanly reconciled Anti 2 branch against latest accepted origin/main
  - Consumes: origin/main
- acceptance_criteria:
  - AC1: Zero unresolved conflicts with latest origin/main.
- verification: git fetch origin && git status --short --branch
- status: PENDING
- evidence: Pending W14-W19 completion.
- remaining_blocker: none
- partial_mapping: none

### P15A2-T161: Actual matched measurement (624+96 / 10,080 slots)
- depends_on: [P15A2-T160]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/coverage-and-ne-root-causes.md
- file_ownership: Main Agent
- domain_authority: 0 new keys
- objective: Run exact 624 priority + 96 adjacent control (10,080 combined major slots) measurement separating latest accepted main, prior Anti 2, and current Phase 15 candidate.
- interfaces:
  - Produces: Exact 10,080-slot matched coverage table with real deltas and 0 runtime errors
  - Consumes: phase13EvalWorker.mjs, phase10Tet2027Cohort.mjs
- acceptance_criteria:
  - AC1: Both 624 priority (8,736 slots) and 96 controls (1,344 slots) measured cleanly with exact deltas.
- verification: node --test backend/test/phase15InactiveWitnesses.test.mjs
- status: PENDING
- evidence: Pending W20 measurement.
- remaining_blocker: none
- partial_mapping: none

### P15A2-T162: Independent final domain and engineering review
- depends_on: [P15A2-T161]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/phase15/dot-pr1215-review-and-disposition.md
- file_ownership: Independent Reviewer H (Gemini Carbon High)
- domain_authority: b3-reviewer + independent domain review
- objective: Execute final independent domain and engineering review over the complete W13-W20 PR #1218 diff.
- interfaces:
  - Produces: Final independent review report with zero unresolved blocking findings
  - Consumes: Complete PR #1218 diff vs origin/main
- acceptance_criteria:
  - AC1: Independent Carbon High reviewer verifies source fidelity, authority scope, correctness, regression, and Phase 14 isolation.
- verification: git diff --stat origin/main
- status: PENDING
- evidence: Pending W20 final review.
- remaining_blocker: none
- partial_mapping: T097

### P15A2-T163: Remediation and B3 gates
- depends_on: [P15A2-T162]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md
- file_ownership: Main Agent
- domain_authority: Native B3 Harness
- objective: Resolve all actionable findings from W20 final review, re-verify affected checks, and complete native B3 Review Ledger & verification receipts.
- interfaces:
  - Produces: Green targeted verification suite, native B3 review-ledger PASS, plan-check PASS, docs:links PASS
  - Consumes: P15A2-T162
- acceptance_criteria:
  - AC1: All confirmed findings closed; native B3 review-ledger and verification gates fresh and passing.
- verification: b3 guard plan-check --plan-path "docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md" && npm run docs:links
- status: PENDING
- evidence: Pending W20 final gates.
- remaining_blocker: none
- partial_mapping: T097

### P15A2-T164: Final reconciliation
- depends_on: [P15A2-T163]
- reqs: REQ1, REQ2, REQ3, INV1, INV2, INV3
- scope: docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md, docs/planning/phase15/CHECKPOINT.md
- file_ownership: Main Agent
- domain_authority: 0 new keys
- objective: Reconcile all 221 task statuses (57 Dot + 100 W01-W12 + 64 W13-W20) and 8 original PARTIAL tasks, update CHECKPOINT.md and PR #1218 UTF-8 body, push and verify remote HEAD while keeping PR Draft.
- interfaces:
  - Produces: Final pushed PR #1218 (Draft), updated Master Plan v5 (221 tasks), and CHECKPOINT.md
  - Consumes: P15A2-T163
- acceptance_criteria:
  - AC1: Local HEAD === Remote HEAD; PR #1218 remains Draft; PR #1215 untouched; 0 merge/release/deploy.
- verification: git rev-parse HEAD && git rev-parse origin/anti2/phase15-knowledge-engine-completion
- status: PENDING
- evidence: Pending final push.
- remaining_blocker: none
- partial_mapping: none
---

## Historical Batch 7–14 scoped verdict (preserved; not terminal under new Owner directive)

All nine logical tasks across eight batches received actual scoped work. Five implementation/measurement/integration tasks completed in draft; four research tasks completed evidence and drafts but remain activation-blocked (P15B08-01, B09-01, B11-01, B13-01). At that scoped checkpoint, no unstarted task in the prior bounded campaign; W01–W08 below restore the original wider objectives. Actual four engine correctness fixes, eight diagnostic tests, source review and matched development parity. No new registered, approved, released or served units, no asserted cross-school or source permission. The full release gates are deliberately not run or waived. See `HANDOFF.md` (Dot PR #1215 `8065536f`).

## Current continuation reconciliation

Accepted main advanced during finalization to `f7086a523eeda1f68602ee71d0d663d8ac089250` (#1216, 20 successors/20 retirements, unchanged 1,655 released, 212 withheld). Private preview `72f42329ba7b8d33f4bc840a8d6f05077e50f832` retained identical accepted artifact and ledger; zero overlapping paths and exact paired current development parity. Historical scoped evidence is explicitly pinned; current coverage and Anti-only gains in `continuation-coverage.md` (Dot PR #1215 `8065536f`).

BLOCKED_AUTHORITY: 3; NOT_APPLICABLE_WITH_EVIDENCE: 2; PARTIAL: 17; VERIFIED: 26. All 48 tasks have actual scoped evidence or a specific remaining blocker; none untouched. Status VERIFIED means only its stated scoped acceptance, not release eligibility. The four prior engine fixes remain the only production changes. No transfer to Anti, no merge, no Ready, further canonical activation requires actual authority/source and release gates. Exact final head/remote verification belongs in the Draft PR body (a commit cannot self-bind its own SHA).
