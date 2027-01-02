# B3 Tử Vi — Phase 14.1 Master Implementation Plan (Authority, Knowledge & Coverage Expansion)

- plan_id: phase-14-1-master-implementation-plan
- version: 1
- risk: HIGH
- size: XL

- **Accepted Baseline (`origin/main`, `2027-01-03`):** `f101e9be1a8411628ae374db67b0ba899bb579d7` (post-Phase-14 PR `#1222`)
- **Live V3 Release Inventory:** `1,879` registered / `1,655` `RELEASED` (`MAJ_EXP=536`, `SUP_EXP=235`, `LEVEL_C=847` [high-Dice `1,152 < 1,200`], `FORMATION=37` across `34` definitions) / `224` `WITHHELD` (`0` leaks: `128 AI_REJECTED`, `90 SUPERSEDED_BY_CO1_NONNET_SUCCESSOR`, `1 SUPERSEDED_BY_CU_MON_TU_TUC_2`, `4 AI_NO_DECISION`, `1 MDC_LEVELC_MAJOR_DERIVED_CELL_HELD_PENDING_BASE_OR_FALLBACK`)
- **Canonical Artifact Digests (LF SHA-256):**
  - `backend/src/knowledge/v3Release/v3-release.v1.json`: `d631a26264fcd744832bcd557edd06aeadb3c24dbc804e7ef5c85db998c44626`
  - `docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json`: `9ba1af90bb5bee3d51b954a8810c6621c00f187337a91ad68f64721d98b7ed3b`
- **Active Domain Authority:** `86` active keys (`2` V1 on `57eee207` + `84` V2 on `74af4ae8` `AUTHORITY_V2.scope-009.json`)
- **Baseline Non-Holdout Measurement (`tet624` / `tet96Controls`):** `2,356` clean released (`26.97%`), `1,788` explicit clean (`20.47%`), `2,514` `not_evaluable` (`28.78%`), `170` undetermined peers, `890` Priority-4 clean, `10` empty-major inputs (`7` groups), `0` Tier1-empty, `0` runtime errors; `0` strict prose-hygiene offenders.
- **Campaign Branch & Worktree:** `anti1/phase14-1-authority-coverage-expansion` in isolated worktree `D:/Project/wt_p14_1` (Draft PR only; no merge without separate Owner authorization).
- **Delegated Domain Authority (Owner Option C):** Gemini Carbon High (`gemini-4-carbon-high`, `google`) executes `AI_DELEGATED_DOMAIN_DECISION` primary + independent adversarial review for Scope-010 Groups A, B, and C, respecting mandatory Two-PR activation governance (`OWNER_INSTRUCTION_URL` -> Adoption PR A -> Base-Move PR B).

---

## Scope

Phase 14.1 executes 12 waves and 96 tasks (`P14X-T001` through `P14X-T096`) to expand verified interpretation coverage, finish remaining eligible solo CO1-NONNET migrations (Batch 6A-6H), adjudicate all 17 Scope-010 domain & Category-C formation items with independent primary + adversarial Carbon High reasoning, audit and recover eligible historical `128 AI_REJECTED` and `4 AI_NO_DECISION` units without erasing history, expand direct source-backed supporting-star interpretations across 12 palaces outside Phase 15 exclusions, run independent 4-session Blind Editorial A/B (`>= 120` pairs on permitted dev/editorial data), verify residual UX quality, and deliver matched non-holdout coverage measurement and B3 closure.

## Exclusions & Anti 2 / Phase 15 Isolation Boundaries

- **Complete Independence from Anti 2 (Draft PR `#1218`, Dot PR `#1215`):** Never checkout, read, depend on, wait for, or modify Anti 2 branches, worktrees, PRs, or Phase 15 planning/research files.
- **Exact Semantic-Unit `RESERVED_PHASE15` Exclusions:** Dot 28 Phase 15 packages; Anti 2's 12 additional Phase 15 packages; `J3` major source family admission; `J3:562` 財宅/空亡 adjudication; `EX-2` Phase 15 adjudication; `J2:674` & `J2:265` Phase 15 adjudication; `J2:546` contextual D3; 4 disputed Tứ Hóa profile entries; Vũ Khúc Mệnh D-8 & Rule E units; Phase 15 female expansion; Phase 15 major-pair interpretation campaign; Phase 15 multi-palace synthesis; `P15-ED-01` & `P15-ED-02`; `W08-F1`, `W08-PT1`, `W08-PT2`; `dia_khong:phuc_duc` successor; `dia_kiep:phuc_duc` successor; `thien_dong:quan_loc` successor; `M3:menh:liem_trinh:15b`.
- **Non-Delegable External Holds & Deferred Infra:** Preserve `GATE-PLATE-NAJ-03`, `GATE-HIST-AUTH-04`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SRC-TB-01`, `OD-SUP-KV-01`, `OD-SUPBR-EXT-01`, `OD-SUP-QUANTITY-01`, `B3-ADJ-v1-016`, `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `expertVerified: false`; never open sealed holdouts (`holdout2.4k`, `holdout3k`); never run full repo/backend/frontend/E2E/Docker/bench50k suites; keep PRs `DRAFT`.

## Original requirements

- REQ1: Preserve all `1,655` released identities (atomic replacement only via governed `RETIRED_BY_SUCCESSOR` or QA-finding revisions), zero `WITHHELD` `publicContent` leaks, `OD-INTERP-01/02`, `OD-UX-01`, and `b3-release-policy/3` (`gemini-4-carbon-high`).
- REQ2: Prioritize existing-authority coverage activations (`W02` CO1 Batch 6A-6H, `W06` recoverable `AI_REJECTED`, `W07` `AI_NO_DECISION`, `W08`-`W09` direct `SUP_EXP`) alongside independent delegated domain adjudications (`W03`-`W05` Scope-010 Groups A/B/C), Blind Editorial A/B (`W10`), UX residual audit (`W11`), and matched coverage verification (`W12`).
- REQ3: Enforce complete isolation from Anti 2 / Phase 15 reserved semantic units, preserve all non-delegable external holds and historical rejections, never fabricate sources/receipts/Owner GitHub URLs, keep new PRs Draft, and never open sealed holdouts.

## Invariants

- INV1: Single integration writer (Main Agent) for `v3-release.v1.json`, `ai-release-ledger.json`, `v3Revisions.js`, `v3Policy.js`, `v3Inputs.js`, and shared registries.
- INV2: Strict reviewer independence — no author may approve its own domain adjudication, QA finding, editorial review, or blind A/B ballot; all official editorial approvals use registered `carbon-high-editorial` (`gemini-4-carbon-high`).
- INV3: Fail-closed governance — `netting: false`, `scoring: NONE`, `winner: null`, `<= 599` words, `0` strict prose-hygiene offenders, `0` unexplained clean losses, and mandatory Two-PR activation for any new authority key.

---

## Tasks

#### Wave W01 — Baseline & Original Scope Recovery (5 tasks: P14X-T001–P14X-T005)

### P14X-T001: Establish Phase 14.1 baseline (SHA, release inventory, 86 authority keys, digests)
- depends_on: []
- reqs: REQ1, REQ3
- scope: docs/planning/phase14_1/PHASE_14_1_CHECKPOINT.md
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json
- authority: Existing 86 active keys
- evidence_refs: f101e9be live check
- status: DONE
- blocker: NONE
- interfaces:
  - Produces: Verified baseline snapshot on f101e9be
  - Consumes: origin/main f101e9be
- acceptance_criteria:
  - AC1: Pin exact SHA, 1,879/1,655/224 inventory, 86 active authority keys, LF SHA-256 digests
- verification: npm run docs:links

### P14X-T002: Reconcile Phase 14 completion against original Phase 14 Master Plan
- depends_on: [P14X-T001]
- reqs: REQ1, REQ2
- scope: docs/planning/phase14_1/PHASE_14_1_CHECKPOINT.md
- watched_paths: docs/planning/PHASE_14_MASTER_IMPLEMENTATION_PLAN.md
- authority: Existing 86 active keys
- evidence_refs: PHASE_14_CAMPAIGN_EXIT_REPORT.md
- status: DONE
- blocker: NONE
- interfaces:
  - Produces: Phase 14 vs Phase 14.1 reconciliation table
  - Consumes: PHASE_14_MASTER_IMPLEMENTATION_PLAN.md, PHASE_14_CAMPAIGN_EXIT_REPORT.md
- acceptance_criteria:
  - AC1: Separate completed zero-new-authority waves from deferred Batch 6, Blind A/B, P13K-02 residual, and Scope-010
- verification: npm run docs:links

### P14X-T003: Establish exact Phase 14.1 ownership & RESERVED_PHASE15 exclusion map
- depends_on: [P14X-T001]
- reqs: REQ3
- scope: docs/planning/PHASE_14_1_MASTER_IMPLEMENTATION_PLAN.md
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json
- authority: Owner Directive Section 5
- evidence_refs: Master Plan Exclusions
- status: DONE
- blocker: NONE
- interfaces:
  - Produces: Unit-level RESERVED_PHASE15 exclusion boundary
  - Consumes: Owner Directive Section 5
- acceptance_criteria:
  - AC1: Map exact excluded Phase 15 semantic units without over-excluding whole stars/palaces
- verification: npm run docs:links

### P14X-T004: Establish non-holdout measurement baseline (reuse valid Phase 14E tet624/tet96/grid1728)
- depends_on: [P14X-T001]
- reqs: REQ1, REQ2
- scope: docs/planning/phase14_1/PHASE_14_1_CHECKPOINT.md
- watched_paths: docs/planning/phase14/PHASE_14_CAMPAIGN_EXIT_REPORT.md
- authority: Existing evaluation contract
- evidence_refs: p14e-tet624-final.utf8.json
- status: DONE
- blocker: NONE
- interfaces:
  - Produces: Frozen pre-Phase-14.1 paired baseline reference
  - Consumes: PHASE_14_CAMPAIGN_EXIT_REPORT.md
- acceptance_criteria:
  - AC1: Pin tet624 (2,356 clean / 1,788 explicit / 2,514 not_evaluable / 0 Tier1-empty) & grid1728 (max 82.56 KiB)
- verification: npm run docs:links

### P14X-T005: Author & validate 96-task Phase 14.1 Master Plan, commit, push & open Draft PR
- depends_on: [P14X-T001, P14X-T002, P14X-T003, P14X-T004]
- reqs: REQ2, REQ3
- scope: docs/planning/PHASE_14_1_MASTER_IMPLEMENTATION_PLAN.md, docs/planning/phase14_1/PHASE_14_1_CHECKPOINT.md
- watched_paths: docs/planning/PHASE_14_MASTER_IMPLEMENTATION_PLAN.md
- authority: Owner Directive Section 7
- evidence_refs: b3 guard plan-check output
- status: DONE\n- blocker: NONE\n- interfaces:\n  - Produces: Validated 96-task DAG + early Draft PR on origin
  - Consumes: W01 baseline artifacts
- acceptance_criteria:
  - AC1: b3 guard plan-check exits 0; docs:links exits 0; Draft PR opened without merge
- verification: b3 guard plan-check --plan-path "docs/planning/PHASE_14_1_MASTER_IMPLEMENTATION_PLAN.md" && npm run docs:links

#### Wave W02 — CO1 Batch 6 Completion (12 tasks: P14X-T006–P14X-T017)

### P14X-T006: Complete frozen CO1 inventory reconciliation against live f101e9be
- depends_on: [P14X-T005]
- reqs: REQ1, REQ2, INV3
- scope: docs/planning/phase14_1/co1-batch6-reconciliation.v1.json
- watched_paths: docs/planning/phase14/phase14b-co1-backlog-audit.v1.json, backend/src/knowledge/v3Release/v3Policy.js
- authority: MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET
- evidence_refs: Subagent A audit
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Exact identity map of remaining solo CO1 backlog (~94 units)
  - Consumes: phase14b-co1-backlog-audit.v1.json, v3-release.v1.json
- acceptance_criteria:
  - AC1: Reconcile all migrated, retired, pending, and remaining solo CO1 units with RESERVED_PHASE15 check
- verification: npm run docs:links

### P14X-T007: Eligibility & impact ranking + 8-batch partition (6A–6H)
- depends_on: [P14X-T006]
- reqs: REQ2, INV3
- scope: docs/planning/phase14_1/co1-batch6-reconciliation.v1.json
- watched_paths: backend/src/knowledge/semantics/interpretationV3/p2Encoding.js
- authority: MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET
- evidence_refs: Subagent A ranking
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Ranked 8-batch partition (6A-6H, ~10-12 units each)
  - Consumes: P14X-T006 reconciled CO1 inventory
- acceptance_criteria:
  - AC1: Every remaining CO1 unit classified by active authority, source readiness, and impact; zero duplicate assignments
- verification: npm run docs:links

### P14X-T008: CO1-NONNET successor batch 6A (authoring, witnesses, independent Carbon High editorial review)
- depends_on: [P14X-T007]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: docs/knowledge/research/v3-p2-major-p14x-co1-batch6a/, docs/engineering/release-preparation/major-p14x-co1-batch6a/, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/semantics/interpretationV3/p2MajorCompletion.js, backend/src/knowledge/v3Release/v3Policy.js
- authority: MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET (active)
- evidence_refs: Batch research & AI review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T007 partition
- interfaces:
  - Produces: Verified clean-slate :N CO1-NONNET successors for Batch 6A with independent carbon-high-editorial reviews
  - Consumes: P14X-T007 batch partition
- acceptance_criteria:
  - AC1: Active authority verified, J2 exclusionSourceLines SHA-256 matched, netting:false/scoring:NONE/winner:null, <=599w, independent Carbon High review, 0 prose-hygiene offenders
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14X-T009: CO1-NONNET successor batch 6B (authoring, witnesses, independent Carbon High editorial review)
- depends_on: [P14X-T007]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: docs/knowledge/research/v3-p2-major-p14x-co1-batch6b/, docs/engineering/release-preparation/major-p14x-co1-batch6b/, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/semantics/interpretationV3/p2MajorCompletion.js, backend/src/knowledge/v3Release/v3Policy.js
- authority: MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET (active)
- evidence_refs: Batch research & AI review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T007 partition
- interfaces:
  - Produces: Verified clean-slate :N CO1-NONNET successors for Batch 6B with independent carbon-high-editorial reviews
  - Consumes: P14X-T007 batch partition
- acceptance_criteria:
  - AC1: Active authority verified, J2 exclusionSourceLines SHA-256 matched, netting:false/scoring:NONE/winner:null, <=599w, independent Carbon High review, 0 prose-hygiene offenders
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14X-T010: CO1-NONNET successor batch 6C (authoring, witnesses, independent Carbon High editorial review)
- depends_on: [P14X-T007]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: docs/knowledge/research/v3-p2-major-p14x-co1-batch6c/, docs/engineering/release-preparation/major-p14x-co1-batch6c/, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/semantics/interpretationV3/p2MajorCompletion.js, backend/src/knowledge/v3Release/v3Policy.js
- authority: MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET (active)
- evidence_refs: Batch research & AI review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T007 partition
- interfaces:
  - Produces: Verified clean-slate :N CO1-NONNET successors for Batch 6C with independent carbon-high-editorial reviews
  - Consumes: P14X-T007 batch partition
- acceptance_criteria:
  - AC1: Active authority verified, J2 exclusionSourceLines SHA-256 matched, netting:false/scoring:NONE/winner:null, <=599w, independent Carbon High review, 0 prose-hygiene offenders
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14X-T011: CO1-NONNET successor batch 6D (authoring, witnesses, independent Carbon High editorial review)
- depends_on: [P14X-T007]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: docs/knowledge/research/v3-p2-major-p14x-co1-batch6d/, docs/engineering/release-preparation/major-p14x-co1-batch6d/, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/semantics/interpretationV3/p2MajorCompletion.js, backend/src/knowledge/v3Release/v3Policy.js
- authority: MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET (active)
- evidence_refs: Batch research & AI review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T007 partition
- interfaces:
  - Produces: Verified clean-slate :N CO1-NONNET successors for Batch 6D with independent carbon-high-editorial reviews
  - Consumes: P14X-T007 batch partition
- acceptance_criteria:
  - AC1: Active authority verified, J2 exclusionSourceLines SHA-256 matched, netting:false/scoring:NONE/winner:null, <=599w, independent Carbon High review, 0 prose-hygiene offenders
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14X-T012: CO1-NONNET successor batch 6E (authoring, witnesses, independent Carbon High editorial review)
- depends_on: [P14X-T007]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: docs/knowledge/research/v3-p2-major-p14x-co1-batch6e/, docs/engineering/release-preparation/major-p14x-co1-batch6e/, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/semantics/interpretationV3/p2MajorCompletion.js, backend/src/knowledge/v3Release/v3Policy.js
- authority: MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET (active)
- evidence_refs: Batch research & AI review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T007 partition
- interfaces:
  - Produces: Verified clean-slate :N CO1-NONNET successors for Batch 6E with independent carbon-high-editorial reviews
  - Consumes: P14X-T007 batch partition
- acceptance_criteria:
  - AC1: Active authority verified, J2 exclusionSourceLines SHA-256 matched, netting:false/scoring:NONE/winner:null, <=599w, independent Carbon High review, 0 prose-hygiene offenders
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14X-T013: CO1-NONNET successor batch 6F (authoring, witnesses, independent Carbon High editorial review)
- depends_on: [P14X-T007]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: docs/knowledge/research/v3-p2-major-p14x-co1-batch6f/, docs/engineering/release-preparation/major-p14x-co1-batch6f/, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/semantics/interpretationV3/p2MajorCompletion.js, backend/src/knowledge/v3Release/v3Policy.js
- authority: MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET (active)
- evidence_refs: Batch research & AI review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T007 partition
- interfaces:
  - Produces: Verified clean-slate :N CO1-NONNET successors for Batch 6F with independent carbon-high-editorial reviews
  - Consumes: P14X-T007 batch partition
- acceptance_criteria:
  - AC1: Active authority verified, J2 exclusionSourceLines SHA-256 matched, netting:false/scoring:NONE/winner:null, <=599w, independent Carbon High review, 0 prose-hygiene offenders
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14X-T014: CO1-NONNET successor batch 6G (authoring, witnesses, independent Carbon High editorial review)
- depends_on: [P14X-T007]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: docs/knowledge/research/v3-p2-major-p14x-co1-batch6g/, docs/engineering/release-preparation/major-p14x-co1-batch6g/, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/semantics/interpretationV3/p2MajorCompletion.js, backend/src/knowledge/v3Release/v3Policy.js
- authority: MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET (active)
- evidence_refs: Batch research & AI review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T007 partition
- interfaces:
  - Produces: Verified clean-slate :N CO1-NONNET successors for Batch 6G with independent carbon-high-editorial reviews
  - Consumes: P14X-T007 batch partition
- acceptance_criteria:
  - AC1: Active authority verified, J2 exclusionSourceLines SHA-256 matched, netting:false/scoring:NONE/winner:null, <=599w, independent Carbon High review, 0 prose-hygiene offenders
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14X-T015: CO1-NONNET successor batch 6H (authoring, witnesses, independent Carbon High editorial review)
- depends_on: [P14X-T007]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: docs/knowledge/research/v3-p2-major-p14x-co1-batch6h/, docs/engineering/release-preparation/major-p14x-co1-batch6h/, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/semantics/interpretationV3/p2MajorCompletion.js, backend/src/knowledge/v3Release/v3Policy.js
- authority: MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET (active)
- evidence_refs: Batch research & AI review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T007 partition
- interfaces:
  - Produces: Verified clean-slate :N CO1-NONNET successors for Batch 6H with independent carbon-high-editorial reviews
  - Consumes: P14X-T007 batch partition
- acceptance_criteria:
  - AC1: Active authority verified, J2 exclusionSourceLines SHA-256 matched, netting:false/scoring:NONE/winner:null, <=599w, independent Carbon High review, 0 prose-hygiene offenders
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14X-T016: Atomic CO1 retirement & single-writer release integration (Batches 6A–6H)
- depends_on: [P14X-T008, P14X-T009, P14X-T010, P14X-T011, P14X-T012, P14X-T013, P14X-T014, P14X-T015]
- reqs: REQ1, INV1, INV3
- scope: backend/src/knowledge/v3Release/v3-release.v1.json, backend/src/knowledge/v3Release/v3Policy.js, backend/src/knowledge/semantics/interpretationV3/p2MajorCompletion.js
- watched_paths: backend/src/knowledge/v3Release/v3Inputs.js
- authority: MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET (active)
- evidence_refs: Release build & pin sync logs
- status: NOT_STARTED
- blocker: Pending Batches 6A-6H
- interfaces:
  - Produces: Integrated v3-release.v1.json with atomic RETIRED_BY_SUCCESSOR mappings & synced pins
  - Consumes: Batches 6A-6H approved successors
- acceptance_criteria:
  - AC1: Zero duplicate active meanings, zero WITHHELD leaks, buildV3Release --check / check-star-ledger / prose-hygiene / reachability all PASS
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict

### P14X-T017: Complete CO1 disposition matrix & measurable coverage delta
- depends_on: [P14X-T016]
- reqs: REQ1, REQ2
- scope: docs/planning/phase14_1/PHASE_14_1_CO1_DISPOSITION.md
- watched_paths: docs/planning/phase14_1/co1-batch6-reconciliation.v1.json
- authority: MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET
- evidence_refs: CO1 disposition matrix
- status: NOT_STARTED
- blocker: Pending P14X-T016
- interfaces:
  - Produces: 100% disposition of all remaining solo CO1 units with zero silent omissions
  - Consumes: P14X-T016 integrated artifact
- acceptance_criteria:
  - AC1: Every reference CO1 unit mapped to exact terminal disposition (Activated/Pending/Rejected/Missing/Reserved/NA) + delta recorded
- verification: npm run docs:links

#### Wave W03 — Scope-010 Group A Delegated Domain Adjudications (9 tasks: P14X-T018–P14X-T026)

### P14X-T018: S10-A1 Primary adjudication: Thái Dương tại Nô Bộc (J2:715 adverse-tail quantifier & host geometry)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/S10-A1.primary.md
- watched_paths: docs/planning/phase14/dot-prep/A-thai-duong.md
- authority: Owner Option C (Carbon High AI_DELEGATED_DOMAIN_DECISION)
- evidence_refs: Subagent B primary analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Primary Carbon High domain analysis for S10-A1
  - Consumes: J2:715, SCOPE-010 inventory
- acceptance_criteria:
  - AC1: Resolves adverse-tail quantifier, host/zone geometry, existing branch preservation, non-netting
- verification: npm run docs:links

### P14X-T019: S10-A2 Primary adjudication: Tham Lang tại Phu Thê (J2:586 single-M brightness & historical male perspective)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/S10-A2.primary.md
- watched_paths: docs/planning/phase14/dot-prep/B-coverage.md
- authority: Owner Option C (Carbon High AI_DELEGATED_DOMAIN_DECISION)
- evidence_refs: Subagent B primary analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Primary Carbon High domain analysis for S10-A2
  - Consumes: J2:586, SCOPE-010 inventory
- acceptance_criteria:
  - AC1: Resolves single-M brightness, timing scope, explicit gender restriction without unsupported generalization
- verification: npm run docs:links

### P14X-T020: S10-A3 Primary adjudication: Thiên Lương tại Tài Bạch (J2:649 Hãm at Thân + Thiên Đồng co-host)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/S10-A3.primary.md
- watched_paths: docs/planning/phase14/dot-prep/C-three-cell-source-audit.md
- authority: Owner Option C (Carbon High AI_DELEGATED_DOMAIN_DECISION)
- evidence_refs: Subagent B primary analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Primary Carbon High domain analysis for S10-A3
  - Consumes: J2:649, SCOPE-010 inventory
- acceptance_criteria:
  - AC1: Resolves Hãm at Thân + Thiên Đồng negative limb while keeping positive peer separate
- verification: npm run docs:links

### P14X-T021: S10-A4 Primary adjudication: Tham Lang tại Huynh Đệ (J2:562 six-malefic quantifier & host relation)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/S10-A4.primary.md
- watched_paths: docs/planning/phase14/dot-prep/A2-top15.md
- authority: Owner Option C (Carbon High AI_DELEGATED_DOMAIN_DECISION)
- evidence_refs: Subagent B primary analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Primary Carbon High domain analysis for S10-A4
  - Consumes: J2:562, SCOPE-010 inventory
- acceptance_criteria:
  - AC1: Resolves six-malefic quantifier & host geometry while confirming zero overlap with RESERVED_PHASE15 J3:562
- verification: npm run docs:links

### P14X-T022: S10-A5 Primary adjudication: Tham Lang tại Điền Trạch (J2:775 Hỏa/Linh adverse tail group)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/S10-A5.primary.md
- watched_paths: docs/planning/phase14/dot-prep/B2-remaining.md
- authority: Owner Option C (Carbon High AI_DELEGATED_DOMAIN_DECISION)
- evidence_refs: Subagent B primary analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Primary Carbon High domain analysis for S10-A5
  - Consumes: J2:775, SCOPE-010 inventory
- acceptance_criteria:
  - AC1: Resolves Hỏa/Linh interaction, adverse-tail group, mixed non-netted treatment
- verification: npm run docs:links

### P14X-T023: S10-A6 Primary adjudication: Thất Sát tại Mệnh (D8 EX-DOMAIN :08a and :16a sentence boundaries)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/S10-A6.primary.md
- watched_paths: docs/planning/phase14/dot-prep/C2-top15.md
- authority: Owner Option C (Carbon High AI_DELEGATED_DOMAIN_DECISION)
- evidence_refs: Subagent B primary analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Primary Carbon High domain analysis for S10-A6
  - Consumes: J2 Mệnh, SCOPE-010 inventory
- acceptance_criteria:
  - AC1: Evaluates :08a and :16a separately, respects held units, zero duplicate candidate allocation
- verification: npm run docs:links

### P14X-T024: S10-A7 Primary adjudication: Cự Môn tại Thiên Di (J2:697 non-CO1 six-malefic intensification)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/S10-A7.primary.md
- watched_paths: docs/planning/phase14/dot-prep/B-coverage.md
- authority: Owner Option C (Carbon High AI_DELEGATED_DOMAIN_DECISION)
- evidence_refs: Subagent B primary analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Primary Carbon High domain analysis for S10-A7
  - Consumes: J2:697, SCOPE-010 inventory
- acceptance_criteria:
  - AC1: Resolves non-CO1 six-malefic intensification, co-host/group quantifier, preserving solo :2
- verification: npm run docs:links

### P14X-T025: Independent adversarial Carbon High adjudication for all 7 Group A decisions (S10-A1..A7)
- depends_on: [P14X-T018, P14X-T019, P14X-T020, P14X-T021, P14X-T022, P14X-T023, P14X-T024]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/SCOPE-010-GROUP-A.adversarial.md
- watched_paths: docs/planning/adoption/pending/SCOPE-010/adjudications/
- authority: Owner Option C (independent Carbon High)
- evidence_refs: Adversarial session transcript
- status: NOT_STARTED
- blocker: Pending Group A primary analyses
- interfaces:
  - Produces: Independent adversarial verification of S10-A1..A7 by separate Carbon High session
  - Consumes: Primary analyses S10-A1..A7
- acceptance_criteria:
  - AC1: Checks exact source spans, counter-evidence, necessary/sufficient conditions, negative controls, authority conflicts
- verification: npm run docs:links

### P14X-T026: Group A formal decision records, inactive candidates & Owner Two-PR adoption handoff
- depends_on: [P14X-T025]
- reqs: REQ2, REQ3, INV3
- scope: docs/planning/adoption/pending/SCOPE-010/GROUP-A-DECISION-SUMMARY.md
- watched_paths: docs/planning/adoption/pending/SCOPE-010/scope-010-research-inventory.v1.json
- authority: AUTHORITY_V2 Two-PR governance
- evidence_refs: Group A decision records
- status: NOT_STARTED
- blocker: Pending P14X-T025
- interfaces:
  - Produces: Formal reconciled Group A decisions, inactive candidate specs & exact minimal Owner GitHub comment
  - Consumes: P14X-T025 reconciled verdicts
- acceptance_criteria:
  - AC1: Zero fabricated Owner URLs; zero auto-activation; eligible items separated from unresolved/rejected items
- verification: npm run docs:links

#### Wave W04 — Scope-010 Group B Boundary Decisions (7 tasks: P14X-T027–P14X-T033)

### P14X-T027: S10-B1 Primary adjudication: Thái Dương day/night & M-only brightness (J2:637, J2:715, 10 intermediate hours)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/S10-B1.primary.md
- watched_paths: docs/planning/phase14/dot-prep/A-thai-duong.md
- authority: Owner Option C (Carbon High)
- evidence_refs: Subagent B primary analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Primary Carbon High boundary analysis for S10-B1
  - Consumes: J2:637, J2:715
- acceptance_criteria:
  - AC1: Resolves M-only vs M/V and intermediate/missing hour behavior without forcing unsupported day/night classification
- verification: npm run docs:links

### P14X-T028: S10-B2 Primary adjudication: Thiên Phủ tại Quan Lộc :4 (J2:745 direct scope, M-only vs raw B)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/S10-B2.primary.md
- watched_paths: docs/planning/phase14/dot-prep/H-source-expansion.md
- authority: Owner Option C (Carbon High)
- evidence_refs: Subagent B primary analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Primary Carbon High boundary analysis for S10-B2
  - Consumes: J2:745
- acceptance_criteria:
  - AC1: Resolves direct source scope, brightness qualification, and compatibility with released :5
- verification: npm run docs:links

### P14X-T029: S10-B3 Primary adjudication: Tử Vi tại Quan Lộc :3 (J2:738 Tử-Tướng Thìn/Tuất Tả Phù scope)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/S10-B3.primary.md
- watched_paths: docs/planning/phase14/dot-prep/H-source-expansion.md
- authority: Owner Option C (Carbon High)
- evidence_refs: Subagent B primary analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Primary Carbon High boundary analysis for S10-B3
  - Consumes: J2:738
- acceptance_criteria:
  - AC1: Resolves exact Tử-Tướng conditions & exclusions preserving :5 and :6
- verification: npm run docs:links

### P14X-T030: S10-B4 Primary adjudication: Thiên Phủ tại Huynh Đệ :2 (J2:560 opposite Đà La boundary; Phủ-Vũ preserved absent)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/S10-B4.primary.md
- watched_paths: docs/planning/phase14/dot-prep/H-source-expansion.md
- authority: Owner Option C (Carbon High)
- evidence_refs: Subagent B primary analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Primary Carbon High boundary analysis for S10-B4
  - Consumes: J2:560
- acceptance_criteria:
  - AC1: Resolves host/opposition boundary while strictly preserving absence of direct Phủ-Vũ source text
- verification: npm run docs:links

### P14X-T031: S10-B5 Primary adjudication: Q-BR-01a Tham Lang contested brightness cells (辰戌丑未)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/S10-B5.primary.md
- watched_paths: docs/engineering/release-preparation/phase13c5-tham-lang-audit/PHASE13C5_THAM_LANG_BR_CONTEST_AUDIT.md
- authority: Owner Option C (Carbon High)
- evidence_refs: Subagent B primary analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Primary Carbon High boundary analysis for S10-B5
  - Consumes: PHASE13C5_THAM_LANG_BR_CONTEST_AUDIT.md
- acceptance_criteria:
  - AC1: Compares accepted source tables & competing profiles without silently picking a convenient mapping
- verification: npm run docs:links

### P14X-T032: Independent adversarial Carbon High verification for all 5 Group B decisions (S10-B1..B5)
- depends_on: [P14X-T027, P14X-T028, P14X-T029, P14X-T030, P14X-T031]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/adjudications/SCOPE-010-GROUP-B.adversarial.md
- watched_paths: docs/planning/adoption/pending/SCOPE-010/adjudications/
- authority: Owner Option C (independent Carbon High)
- evidence_refs: Adversarial session transcript
- status: NOT_STARTED
- blocker: Pending Group B primary analyses
- interfaces:
  - Produces: Independent adversarial verification of S10-B1..B5 with boundary counterexamples
  - Consumes: Primary analyses S10-B1..B5
- acceptance_criteria:
  - AC1: Stress-tests all 5 boundary rulings for counterexamples, intermediate hours, and authority conflicts
- verification: npm run docs:links

### P14X-T033: Group B implementation readiness (minimal predicates, inactive candidates, disclosures & witnesses)
- depends_on: [P14X-T032]
- reqs: REQ2, REQ3, INV3
- scope: docs/planning/adoption/pending/SCOPE-010/GROUP-B-DECISION-SUMMARY.md
- watched_paths: backend/src/knowledge/semantics/domainContracts/
- authority: AUTHORITY_V2 Two-PR governance
- evidence_refs: Group B summary
- status: NOT_STARTED
- blocker: Pending P14X-T032
- interfaces:
  - Produces: Reconciled Group B decision summary, inactive candidate specs & Owner activation instructions
  - Consumes: P14X-T032 reconciled verdicts
- acceptance_criteria:
  - AC1: Zero unapproved activation; targeted regression witnesses documented; exact Owner comment wording prepared
- verification: npm run docs:links

#### Wave W05 — Held Category-C Formations (7 tasks: P14X-T034–P14X-T040)

### P14X-T034: Primary formation adjudication: FD-01
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/formations/FD-01.primary.md
- watched_paths: backend/src/knowledge/semantics/formationsV3/definitions.js
- authority: Owner Option C (Carbon High)
- evidence_refs: Subagent C analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Source, geometry, witness & primary adjudication for FD-01
  - Consumes: formationsV3, Scope-009 hold
- acceptance_criteria:
  - AC1: Covers hold reason, source quote, stars/geometry/exclusions/partial rules, positive & negative witnesses
- verification: npm run docs:links

### P14X-T035: Primary formation adjudication: FD-P3-27
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/formations/FD-P3-27.primary.md
- watched_paths: backend/src/knowledge/semantics/formationsV3/definitions.js
- authority: Owner Option C (Carbon High)
- evidence_refs: Subagent C analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Source, geometry, witness & primary adjudication for FD-P3-27
  - Consumes: formationsV3, Scope-009 hold
- acceptance_criteria:
  - AC1: Covers hold reason, source quote, stars/geometry/exclusions/partial rules, positive & negative witnesses
- verification: npm run docs:links

### P14X-T036: Primary formation adjudication: W3-GATED-04-DINGGUI-01
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/formations/W3-GATED-04-DINGGUI-01.primary.md
- watched_paths: backend/src/knowledge/semantics/formationsV3/definitions.js
- authority: Owner Option C (Carbon High)
- evidence_refs: Subagent C analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Source, geometry, witness & primary adjudication for W3-GATED-04-DINGGUI-01
  - Consumes: formationsV3, Scope-009 hold
- acceptance_criteria:
  - AC1: Covers hold reason, source quote, stars/geometry/exclusions/partial rules, positive & negative witnesses
- verification: npm run docs:links

### P14X-T037: Primary formation adjudication: FD-P3-25
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/formations/FD-P3-25.primary.md
- watched_paths: backend/src/knowledge/semantics/formationsV3/definitions.js
- authority: Owner Option C (Carbon High)
- evidence_refs: Subagent C analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Source, geometry, witness & primary adjudication for FD-P3-25
  - Consumes: formationsV3, Scope-009 hold
- acceptance_criteria:
  - AC1: Covers hold reason, source quote, stars/geometry/exclusions/partial rules, positive & negative witnesses
- verification: npm run docs:links

### P14X-T038: Primary formation adjudication: W3-DISP-24-DINGFU_02
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/formations/W3-DISP-24-DINGFU_02.primary.md
- watched_paths: backend/src/knowledge/semantics/formationsV3/definitions.js
- authority: Owner Option C (Carbon High)
- evidence_refs: Subagent C analysis
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Source, geometry, witness & primary adjudication for W3-DISP-24-DINGFU_02
  - Consumes: formationsV3, Scope-009 hold
- acceptance_criteria:
  - AC1: Covers hold reason, source quote, stars/geometry/exclusions/partial rules, positive & negative witnesses
- verification: npm run docs:links

### P14X-T039: Independent adversarial & cross-formation conflict review against 37 released formations (34 definitions)
- depends_on: [P14X-T034, P14X-T035, P14X-T036, P14X-T037, P14X-T038]
- reqs: REQ1, REQ2, INV2
- scope: docs/planning/adoption/pending/SCOPE-010/formations/GROUP-C-ADVERSARIAL-CONFLICT-AUDIT.md
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json
- authority: Owner Option C (independent Carbon High)
- evidence_refs: Adversarial formation review
- status: NOT_STARTED
- blocker: Pending P14X-T034..T038
- interfaces:
  - Produces: Independent Carbon High adversarial + overlap/contradiction review of all 5 Category-C formations
  - Consumes: Primary formation analyses + 37 released formations
- acceptance_criteria:
  - AC1: Verifies zero duplicates, overlap/false-positive traps, partial-match leaks, and prose contradictions
- verification: npm run docs:links

### P14X-T040: Category-C formation implementation readiness & inactive candidate packaging
- depends_on: [P14X-T039]
- reqs: REQ2, REQ3, INV3
- scope: docs/planning/adoption/pending/SCOPE-010/GROUP-C-DECISION-SUMMARY.md
- watched_paths: backend/src/knowledge/semantics/formationsV3/
- authority: AUTHORITY_V2 Two-PR governance
- evidence_refs: Group C summary
- status: NOT_STARTED
- blocker: Pending P14X-T039
- interfaces:
  - Produces: Individual eligibility & inactive candidate specs / witnesses for all 5 Category-C formations
  - Consumes: P14X-T039 adversarial review
- acceptance_criteria:
  - AC1: Each of the 5 formations independently dispositioned; zero unauthorized runtime activation; exact Owner adoption steps prepared
- verification: npm run docs:links

#### Wave W06 — AI_REJECTED Remediation (10 tasks: P14X-T041–P14X-T050)

### P14X-T041: Complete census of all 128 historical AI_REJECTED records against ledger, reports & live replacements
- depends_on: [P14X-T005]
- reqs: REQ1, REQ2
- scope: docs/planning/phase14_1/ai-rejected-census.v1.json
- watched_paths: docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- authority: b3-release-policy/3
- evidence_refs: Subagent D census
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: 128/128 AI_REJECTED census linking every unit to rejection receipt, source digest & live successor state
  - Consumes: ai-release-ledger.json, ai-reviews/*.json
- acceptance_criteria:
  - AC1: Zero double-counting of already-replaced units; exact 128-record reconciliation
- verification: npm run docs:links

### P14X-T042: Root-cause clustering across all 128 AI_REJECTED records
- depends_on: [P14X-T041]
- reqs: REQ2
- scope: docs/planning/phase14_1/ai-rejected-census.v1.json
- watched_paths: docs/knowledge/releases/v3-interpretation-units/ai-reviews/
- authority: b3-release-policy/3
- evidence_refs: Subagent D clustering
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Cluster breakdown across AST/prose, disclosure, source conflict, predicate, brightness, cohost, gender, hygiene, authority, invalid
  - Consumes: P14X-T041 census
- acceptance_criteria:
  - AC1: Every one of 128 records assigned primary root cause with receipt citation
- verification: npm run docs:links

### P14X-T043: Recoverable backlog prioritization (Buckets A–F incl. RESERVED_PHASE15)
- depends_on: [P14X-T042]
- reqs: REQ2, REQ3
- scope: docs/planning/phase14_1/PHASE_14_1_AI_REJECTED_DISPOSITION.md
- watched_paths: docs/planning/phase14_1/ai-rejected-census.v1.json
- authority: Existing 86 active keys
- evidence_refs: Subagent D prioritization
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Prioritized recovery queue separating existing-authority Bucket A from B/C/D/E/F
  - Consumes: P14X-T042 clusters
- acceptance_criteria:
  - AC1: Buckets A-F sum to exact 128; RESERVED_PHASE15 overlaps explicitly isolated
- verification: npm run docs:links

### P14X-T044: AST vs prose remediation for recoverable Bucket A AI_REJECTED units
- depends_on: [P14X-T043]
- reqs: REQ1, REQ2, INV3
- scope: docs/knowledge/releases/v3-interpretation-units/revisions/
- watched_paths: docs/planning/phase14_1/ai-rejected-census.v1.json
- authority: Existing 86 active keys
- evidence_refs: Revision/successor artifacts
- status: NOT_STARTED
- blocker: Pending P14X-T043
- interfaces:
  - Produces: Compliant text revisions or clean-slate successors fixing AST/prose mismatches
  - Consumes: P14X-T043 Bucket A list
- acceptance_criteria:
  - AC1: Every modified unit matches AST conditions exactly, <=599w, 0 hygiene/Rule-G defects
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14X-T045: Disclosure remediation for recoverable Bucket A AI_REJECTED units
- depends_on: [P14X-T043]
- reqs: REQ1, REQ2, INV3
- scope: docs/knowledge/releases/v3-interpretation-units/revisions/
- watched_paths: docs/planning/phase14_1/ai-rejected-census.v1.json
- authority: Existing 86 active keys
- evidence_refs: Disclosure revisions
- status: NOT_STARTED
- blocker: Pending P14X-T043
- interfaces:
  - Produces: Compliant revisions restoring source-specific qualifications, uncertainty & historical context
  - Consumes: P14X-T043 Bucket A list
- acceptance_criteria:
  - AC1: All required source disclosures restored without weakening polarity or inventing certainty
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14X-T046: Predicate & condition remediation for recoverable Bucket A AI_REJECTED units
- depends_on: [P14X-T043]
- reqs: REQ1, REQ2, INV3
- scope: backend/src/knowledge/semantics/interpretationV3/
- watched_paths: docs/planning/phase14_1/ai-rejected-census.v1.json
- authority: Existing 86 active keys
- evidence_refs: Predicate witnesses & tests
- status: NOT_STARTED
- blocker: Pending P14X-T043
- interfaces:
  - Produces: Targeted predicate/successor fixes under accepted authority with positive/negative witnesses
  - Consumes: P14X-T043 Bucket A list
- acceptance_criteria:
  - AC1: Demonstrated predicate defects fixed using accepted authority only; unit tests PASS
- verification: node backend/scripts/buildV3Release.mjs --check

### P14X-T047: Semantic & editorial prose remediation for recoverable Bucket A AI_REJECTED units
- depends_on: [P14X-T043]
- reqs: REQ1, REQ2, INV3
- scope: docs/knowledge/releases/v3-interpretation-units/revisions/
- watched_paths: docs/planning/phase14_1/ai-rejected-census.v1.json
- authority: Existing 86 active keys
- evidence_refs: Editorial revisions
- status: NOT_STARTED
- blocker: Pending P14X-T043
- interfaces:
  - Produces: Natural Vietnamese rewrites preserving full classical meaning and polarity
  - Consumes: P14X-T043 Bucket A list
- acceptance_criteria:
  - AC1: All prose natural, <=599w, 0 Rule-G/superlative/hygiene offenders
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14X-T048: Source conflict investigation for Bucket B/C AI_REJECTED units
- depends_on: [P14X-T043]
- reqs: REQ2, REQ3
- scope: docs/planning/phase14_1/PHASE_14_1_AI_REJECTED_DISPOSITION.md
- watched_paths: docs/knowledge/sources/
- authority: Owner Option C / OD-INTERP-01
- evidence_refs: Source conflict notes
- status: NOT_STARTED
- blocker: Pending P14X-T043
- interfaces:
  - Produces: Evidence-backed source-conflict dispositions keeping unresolved conflicts honestly held
  - Consumes: P14X-T043 Bucket B/C list
- acceptance_criteria:
  - AC1: Every source conflict investigated via committed texts; unresolved conflicts kept WITHHELD with exact blocker
- verification: npm run docs:links

### P14X-T049: Independent Carbon High official editorial review of all remediated AI_REJECTED successors/revisions
- depends_on: [P14X-T044, P14X-T045, P14X-T046, P14X-T047]
- reqs: REQ1, INV2
- scope: docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- watched_paths: docs/knowledge/releases/v3-interpretation-units/revisions/
- authority: b3-release-policy/3 (OD-REV-DEFAULT-AGY-01)
- evidence_refs: Committed ai-reviews/*.json
- status: NOT_STARTED
- blocker: Pending T044-T047
- interfaces:
  - Produces: Genuine independent carbon-high-editorial reports bound to exact new digests
  - Consumes: Remediated candidates from T044-T047
- acceptance_criteria:
  - AC1: Historical rejections strictly preserved; fresh independent reviews recorded with valid provenanceEvidence
- verification: node scripts/release/check-star-ledger.mjs

### P14X-T050: Rejection recovery integration & final 128-record disposition matrix
- depends_on: [P14X-T048, P14X-T049]
- reqs: REQ1, INV1, INV3
- scope: backend/src/knowledge/v3Release/v3-release.v1.json, docs/planning/phase14_1/PHASE_14_1_AI_REJECTED_DISPOSITION.md
- watched_paths: docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- authority: b3-release-policy/3
- evidence_refs: Final 128-record matrix
- status: NOT_STARTED
- blocker: Pending T048-T049
- interfaces:
  - Produces: Integrated approved recoveries + complete 128-record disposition matrix
  - Consumes: T048 & T049 verified outcomes
- acceptance_criteria:
  - AC1: Historical rejection count preserved separately; zero duplicate active meanings; zero unsupported activation; release gates PASS
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict

#### Wave W07 — AI_NO_DECISION Recovery (6 tasks: P14X-T051–P14X-T056)

### P14X-T051: Identify & verify all 4 current AI_NO_DECISION records (digests, sources, blockers, RESERVED_PHASE15 check)
- depends_on: [P14X-T005]
- reqs: REQ1, REQ2, REQ3
- scope: docs/planning/phase14_1/PHASE_14_1_AI_NO_DECISION_DISPOSITION.md
- watched_paths: docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- authority: b3-release-policy/3
- evidence_refs: Subagent D audit
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Exact census of all 4 live AI_NO_DECISION records
  - Consumes: v3-release.v1.json, ai-release-ledger.json
- acceptance_criteria:
  - AC1: Exact unitId, digest, history, authority, and Phase 15 overlap verified for all 4 records
- verification: npm run docs:links

### P14X-T052: Resolve AI_NO_DECISION record 1 via evidence & legitimate independent review/disposition
- depends_on: [P14X-T051]
- reqs: REQ1, REQ2, INV2
- scope: docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/planning/phase14_1/PHASE_14_1_AI_NO_DECISION_DISPOSITION.md
- watched_paths: docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- authority: b3-release-policy/3
- evidence_refs: Record #1 review/disposition
- status: NOT_STARTED
- blocker: Pending P14X-T051
- interfaces:
  - Produces: Substantive disposition for AI_NO_DECISION #1
  - Consumes: P14X-T051 record #1 profile
- acceptance_criteria:
  - AC1: Reviewed or honestly classified (Approved/Rejected/Replaced/Blocked/Reserved) without fabricated decision
- verification: node scripts/release/check-star-ledger.mjs

### P14X-T053: Resolve AI_NO_DECISION record 2 via evidence & legitimate independent review/disposition
- depends_on: [P14X-T051]
- reqs: REQ1, REQ2, INV2
- scope: docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/planning/phase14_1/PHASE_14_1_AI_NO_DECISION_DISPOSITION.md
- watched_paths: docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- authority: b3-release-policy/3
- evidence_refs: Record #2 review/disposition
- status: NOT_STARTED
- blocker: Pending P14X-T051
- interfaces:
  - Produces: Substantive disposition for AI_NO_DECISION #2
  - Consumes: P14X-T051 record #2 profile
- acceptance_criteria:
  - AC1: Reviewed or honestly classified without fabricated decision
- verification: node scripts/release/check-star-ledger.mjs

### P14X-T054: Resolve AI_NO_DECISION record 3 via evidence & legitimate independent review/disposition
- depends_on: [P14X-T051]
- reqs: REQ1, REQ2, INV2
- scope: docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/planning/phase14_1/PHASE_14_1_AI_NO_DECISION_DISPOSITION.md
- watched_paths: docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- authority: b3-release-policy/3
- evidence_refs: Record #3 review/disposition
- status: NOT_STARTED
- blocker: Pending P14X-T051
- interfaces:
  - Produces: Substantive disposition for AI_NO_DECISION #3
  - Consumes: P14X-T051 record #3 profile
- acceptance_criteria:
  - AC1: Reviewed or honestly classified without fabricated decision
- verification: node scripts/release/check-star-ledger.mjs

### P14X-T055: Resolve AI_NO_DECISION record 4 via evidence & legitimate independent review/disposition
- depends_on: [P14X-T051]
- reqs: REQ1, REQ2, INV2
- scope: docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/planning/phase14_1/PHASE_14_1_AI_NO_DECISION_DISPOSITION.md
- watched_paths: docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- authority: b3-release-policy/3
- evidence_refs: Record #4 review/disposition
- status: NOT_STARTED
- blocker: Pending P14X-T051
- interfaces:
  - Produces: Substantive disposition for AI_NO_DECISION #4
  - Consumes: P14X-T051 record #4 profile
- acceptance_criteria:
  - AC1: Reviewed or honestly classified without fabricated decision
- verification: node scripts/release/check-star-ledger.mjs

### P14X-T056: Final AI_NO_DECISION integration & reconciliation report
- depends_on: [P14X-T052, P14X-T053, P14X-T054, P14X-T055]
- reqs: REQ1, INV1
- scope: backend/src/knowledge/v3Release/v3-release.v1.json, docs/planning/phase14_1/PHASE_14_1_AI_NO_DECISION_DISPOSITION.md
- watched_paths: docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- authority: b3-release-policy/3
- evidence_refs: Final AI_NO_DECISION report
- status: NOT_STARTED
- blocker: Pending P14X-T052..T055
- interfaces:
  - Produces: Reconciled 4/4 AI_NO_DECISION disposition & verified release build
  - Consumes: P14X-T052..T055 outcomes
- acceptance_criteria:
  - AC1: Every one of 4 records has substantive verified outcome; buildV3Release --check & check-star-ledger PASS
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs

#### Wave W08 — Supporting-Star Knowledge Expansion (10 tasks: P14X-T057–P14X-T066)

### P14X-T057: Canonical supporting-star × 12-palace inventory (235 SUP_EXP + 847 LEVEL_C vs direct sources)
- depends_on: [P14X-T005]
- reqs: REQ2, REQ3
- scope: docs/planning/phase14_1/supporting-star-inventory.v1.json
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json
- authority: Existing 86 active keys
- evidence_refs: Subagent E inventory
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Exact supporting-star × 12-palace coverage & direct-source matrix
  - Consumes: v3-release.v1.json, docs/knowledge/sources/
- acceptance_criteria:
  - AC1: Separates existing SUP_EXP, LEVEL_C, eligible direct-source gaps, NEEDS_SOURCE, and external/Phase-15 holds
- verification: npm run docs:links

### P14X-T058: Supporting-star direct source research: Tả Phù & Hữu Bật across 12 palaces
- depends_on: [P14X-T057]
- reqs: REQ2
- scope: docs/planning/phase14_1/supporting-star-research.md
- watched_paths: docs/knowledge/sources/
- authority: Existing supporting contracts
- evidence_refs: Subagent E family audit
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Direct source mapping for Tả Phù & Hữu Bật
  - Consumes: P14X-T057 inventory
- acceptance_criteria:
  - AC1: Exact J2/approved citations verified; no unsupported cross-products
- verification: npm run docs:links

### P14X-T059: Supporting-star direct source research: Văn Xương & Văn Khúc across 12 palaces
- depends_on: [P14X-T057]
- reqs: REQ2
- scope: docs/planning/phase14_1/supporting-star-research.md
- watched_paths: docs/knowledge/sources/
- authority: Existing supporting contracts
- evidence_refs: Subagent E family audit
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Direct source mapping for Văn Xương & Văn Khúc
  - Consumes: P14X-T057 inventory
- acceptance_criteria:
  - AC1: Exact J2/approved citations verified; no unsupported cross-products
- verification: npm run docs:links

### P14X-T060: Supporting-star direct source research: Thiên Khôi & Thiên Việt (preserving OD-SUP-KV-01)
- depends_on: [P14X-T057]
- reqs: REQ2, REQ3
- scope: docs/planning/phase14_1/supporting-star-research.md
- watched_paths: docs/knowledge/sources/
- authority: OD-SUP-KV-01 preserved
- evidence_refs: Subagent E family audit
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Permitted-scope source mapping for Thiên Khôi & Thiên Việt
  - Consumes: P14X-T057 inventory
- acceptance_criteria:
  - AC1: Strictly preserves OD-SUP-KV-01 restrictions; zero unauthorized expansion
- verification: npm run docs:links

### P14X-T061: Supporting-star direct source research: Lộc Tồn & Thiên Mã (natal vs temporal distinction)
- depends_on: [P14X-T057]
- reqs: REQ2
- scope: docs/planning/phase14_1/supporting-star-research.md
- watched_paths: docs/knowledge/sources/
- authority: Existing supporting contracts
- evidence_refs: Subagent E family audit
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Direct natal palace source mapping for Lộc Tồn & Thiên Mã
  - Consumes: P14X-T057 inventory
- acceptance_criteria:
  - AC1: Strictly separates natal palace meanings from temporal rules
- verification: npm run docs:links

### P14X-T062: Supporting-star direct source research: Kình Dương & Đà La across 12 palaces
- depends_on: [P14X-T057]
- reqs: REQ2
- scope: docs/planning/phase14_1/supporting-star-research.md
- watched_paths: docs/knowledge/sources/
- authority: Existing supporting contracts
- evidence_refs: Subagent E family audit
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Direct source mapping for Kình Dương & Đà La
  - Consumes: P14X-T057 inventory
- acceptance_criteria:
  - AC1: Exact source-backed positioning & contextual meanings verified
- verification: npm run docs:links

### P14X-T063: Supporting-star direct source research: Hỏa Tinh & Linh Tinh (no Scope-010 duplication)
- depends_on: [P14X-T057]
- reqs: REQ2, REQ3
- scope: docs/planning/phase14_1/supporting-star-research.md
- watched_paths: docs/knowledge/sources/
- authority: Existing supporting contracts
- evidence_refs: Subagent E family audit
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Direct source mapping for Hỏa Tinh & Linh Tinh outside Scope-010
  - Consumes: P14X-T057 inventory
- acceptance_criteria:
  - AC1: Zero duplication with Scope-010 S10-A5 or existing released units
- verification: npm run docs:links

### P14X-T064: Supporting-star direct source research: Địa Không & Địa Kiếp (excluding RESERVED_PHASE15 Phúc Đức)
- depends_on: [P14X-T057]
- reqs: REQ2, REQ3
- scope: docs/planning/phase14_1/supporting-star-research.md
- watched_paths: docs/knowledge/sources/
- authority: Existing supporting contracts
- evidence_refs: Subagent E family audit
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Direct source mapping for Địa Không & Địa Kiếp excluding reserved Phase 15 Phúc Đức successors
  - Consumes: P14X-T057 inventory
- acceptance_criteria:
  - AC1: Strictly excludes dia_khong:phuc_duc and dia_kiep:phuc_duc successors (RESERVED_PHASE15)
- verification: npm run docs:links

### P14X-T065: Remaining canonical supporting stars gap & source-readiness audit
- depends_on: [P14X-T057]
- reqs: REQ2
- scope: docs/planning/phase14_1/supporting-star-research.md
- watched_paths: docs/knowledge/sources/
- authority: Existing supporting contracts
- evidence_refs: Subagent E family audit
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Prioritized direct-source candidates among remaining supporting stars
  - Consumes: P14X-T057 inventory
- acceptance_criteria:
  - AC1: Ranked by development occurrence, committed source availability, and active authority
- verification: npm run docs:links

### P14X-T066: Supporting-star Vietnamese interpretation authoring, witnesses & review-ready packaging
- depends_on: [P14X-T058, P14X-T059, P14X-T060, P14X-T061, P14X-T062, P14X-T063, P14X-T064, P14X-T065]
- reqs: REQ1, REQ2, INV3
- scope: docs/knowledge/research/, docs/engineering/release-preparation/
- watched_paths: docs/planning/phase14_1/supporting-star-research.md
- authority: Existing active supporting authority
- evidence_refs: Authored SUP_EXP candidates
- status: NOT_STARTED
- blocker: Pending T058-T065
- interfaces:
  - Produces: Production-quality Vietnamese SUP_EXP candidates, predicates & positive/negative witnesses for all eligible gaps
  - Consumes: W08 T058-T065 direct-source findings
- acceptance_criteria:
  - AC1: Natural Vietnamese, <=599w, 0 generic boilerplate, 0 unsupported cross-products, 0 Rule-G/hygiene offenders
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict

#### Wave W09 — Twelve-Palace Supporting Coverage Integration (10 tasks: P14X-T067–P14X-T076)

### P14X-T067: Mệnh supporting coverage integration & verification (Priority-4)
- depends_on: [P14X-T066]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/, docs/knowledge/releases/v3-interpretation-units/, docs/planning/phase14_1/PHASE_14_1_12_PALACE_SUPPORTING_MATRIX.md
- watched_paths: backend/src/interpretation/v3ChartReadings.js
- authority: Existing active supporting authority + b3-release-policy/3
- evidence_refs: Palace supporting audit & review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T066
- interfaces:
  - Produces: Palace-level supporting-star audit, eligible integration, independent editorial review & selection verification for Mệnh
  - Consumes: P14X-T066 authored supporting units
- acceptance_criteria:
  - AC1: Verified existing released SUP_EXP, no semantic duplicates, independent Carbon High review for any newly activated unit, RESERVED_PHASE15 keys untouched
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs

### P14X-T068: Quan Lộc supporting coverage integration & verification (Priority-4)
- depends_on: [P14X-T066]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/, docs/knowledge/releases/v3-interpretation-units/, docs/planning/phase14_1/PHASE_14_1_12_PALACE_SUPPORTING_MATRIX.md
- watched_paths: backend/src/interpretation/v3ChartReadings.js
- authority: Existing active supporting authority + b3-release-policy/3
- evidence_refs: Palace supporting audit & review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T066
- interfaces:
  - Produces: Palace-level supporting-star audit, eligible integration, independent editorial review & selection verification for Quan Lộc
  - Consumes: P14X-T066 authored supporting units
- acceptance_criteria:
  - AC1: Verified existing released SUP_EXP, no semantic duplicates, independent Carbon High review for any newly activated unit, RESERVED_PHASE15 keys untouched
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs

### P14X-T069: Tài Bạch supporting coverage integration & verification (Priority-4)
- depends_on: [P14X-T066]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/, docs/knowledge/releases/v3-interpretation-units/, docs/planning/phase14_1/PHASE_14_1_12_PALACE_SUPPORTING_MATRIX.md
- watched_paths: backend/src/interpretation/v3ChartReadings.js
- authority: Existing active supporting authority + b3-release-policy/3
- evidence_refs: Palace supporting audit & review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T066
- interfaces:
  - Produces: Palace-level supporting-star audit, eligible integration, independent editorial review & selection verification for Tài Bạch
  - Consumes: P14X-T066 authored supporting units
- acceptance_criteria:
  - AC1: Verified existing released SUP_EXP, no semantic duplicates, independent Carbon High review for any newly activated unit, RESERVED_PHASE15 keys untouched
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs

### P14X-T070: Phu Thê supporting coverage integration & verification (Priority-4)
- depends_on: [P14X-T066]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/, docs/knowledge/releases/v3-interpretation-units/, docs/planning/phase14_1/PHASE_14_1_12_PALACE_SUPPORTING_MATRIX.md
- watched_paths: backend/src/interpretation/v3ChartReadings.js
- authority: Existing active supporting authority + b3-release-policy/3
- evidence_refs: Palace supporting audit & review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T066
- interfaces:
  - Produces: Palace-level supporting-star audit, eligible integration, independent editorial review & selection verification for Phu Thê
  - Consumes: P14X-T066 authored supporting units
- acceptance_criteria:
  - AC1: Verified existing released SUP_EXP, no semantic duplicates, independent Carbon High review for any newly activated unit, RESERVED_PHASE15 keys untouched
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs

### P14X-T071: Tử Tức supporting coverage integration & verification
- depends_on: [P14X-T066]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/, docs/knowledge/releases/v3-interpretation-units/, docs/planning/phase14_1/PHASE_14_1_12_PALACE_SUPPORTING_MATRIX.md
- watched_paths: backend/src/interpretation/v3ChartReadings.js
- authority: Existing active supporting authority + b3-release-policy/3
- evidence_refs: Palace supporting audit & review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T066
- interfaces:
  - Produces: Palace-level supporting-star audit, eligible integration, independent editorial review & selection verification for Tử Tức
  - Consumes: P14X-T066 authored supporting units
- acceptance_criteria:
  - AC1: Verified existing released SUP_EXP, no semantic duplicates, independent Carbon High review for any newly activated unit, RESERVED_PHASE15 keys untouched
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs

### P14X-T072: Phúc Đức supporting coverage integration & verification (excluding RESERVED_PHASE15 Không/Kiếp)
- depends_on: [P14X-T066]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/, docs/knowledge/releases/v3-interpretation-units/, docs/planning/phase14_1/PHASE_14_1_12_PALACE_SUPPORTING_MATRIX.md
- watched_paths: backend/src/interpretation/v3ChartReadings.js
- authority: Existing active supporting authority + b3-release-policy/3
- evidence_refs: Palace supporting audit & review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T066
- interfaces:
  - Produces: Palace-level supporting-star audit, eligible integration, independent editorial review & selection verification for Phúc Đức
  - Consumes: P14X-T066 authored supporting units
- acceptance_criteria:
  - AC1: Verified existing released SUP_EXP, no semantic duplicates, independent Carbon High review for any newly activated unit, RESERVED_PHASE15 keys untouched
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs

### P14X-T073: Thiên Di & Nô Bộc supporting coverage integration & verification
- depends_on: [P14X-T066]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/, docs/knowledge/releases/v3-interpretation-units/, docs/planning/phase14_1/PHASE_14_1_12_PALACE_SUPPORTING_MATRIX.md
- watched_paths: backend/src/interpretation/v3ChartReadings.js
- authority: Existing active supporting authority + b3-release-policy/3
- evidence_refs: Palace supporting audit & review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T066
- interfaces:
  - Produces: Palace-level supporting-star audit, eligible integration, independent editorial review & selection verification for Thiên Di & Nô Bộc
  - Consumes: P14X-T066 authored supporting units
- acceptance_criteria:
  - AC1: Verified existing released SUP_EXP, no semantic duplicates, independent Carbon High review for any newly activated unit, RESERVED_PHASE15 keys untouched
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs

### P14X-T074: Điền Trạch & Phụ Mẫu supporting coverage integration & verification
- depends_on: [P14X-T066]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/, docs/knowledge/releases/v3-interpretation-units/, docs/planning/phase14_1/PHASE_14_1_12_PALACE_SUPPORTING_MATRIX.md
- watched_paths: backend/src/interpretation/v3ChartReadings.js
- authority: Existing active supporting authority + b3-release-policy/3
- evidence_refs: Palace supporting audit & review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T066
- interfaces:
  - Produces: Palace-level supporting-star audit, eligible integration, independent editorial review & selection verification for Điền Trạch & Phụ Mẫu
  - Consumes: P14X-T066 authored supporting units
- acceptance_criteria:
  - AC1: Verified existing released SUP_EXP, no semantic duplicates, independent Carbon High review for any newly activated unit, RESERVED_PHASE15 keys untouched
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs

### P14X-T075: Tật Ách & Huynh Đệ supporting coverage integration & verification
- depends_on: [P14X-T066]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/, docs/knowledge/releases/v3-interpretation-units/, docs/planning/phase14_1/PHASE_14_1_12_PALACE_SUPPORTING_MATRIX.md
- watched_paths: backend/src/interpretation/v3ChartReadings.js
- authority: Existing active supporting authority + b3-release-policy/3
- evidence_refs: Palace supporting audit & review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T066
- interfaces:
  - Produces: Palace-level supporting-star audit, eligible integration, independent editorial review & selection verification for Tật Ách & Huynh Đệ
  - Consumes: P14X-T066 authored supporting units
- acceptance_criteria:
  - AC1: Verified existing released SUP_EXP, no semantic duplicates, independent Carbon High review for any newly activated unit, RESERVED_PHASE15 keys untouched
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs

### P14X-T076: Complete 12-palace supporting coverage reconciliation matrix
- depends_on: [P14X-T067, P14X-T068, P14X-T069, P14X-T070, P14X-T071, P14X-T072, P14X-T073, P14X-T074, P14X-T075]
- reqs: REQ1, REQ2
- scope: docs/planning/phase14_1/PHASE_14_1_12_PALACE_SUPPORTING_MATRIX.md
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json
- authority: Existing active supporting authority
- evidence_refs: 12-palace matrix
- status: NOT_STARTED
- blocker: Pending P14X-T067..T075
- interfaces:
  - Produces: Compact 12-palace supporting matrix (Existing/Missing/Researched/Draft/Eligible/Implemented/Served/Activated/Blocked/NA)
  - Consumes: P14X-T067..T075 verified outputs
- acceptance_criteria:
  - AC1: Every palace reconciled with exact counts and zero double-counting of chart improvements
- verification: npm run docs:links

#### Wave W10 — Blind Editorial A/B Review (8 tasks: P14X-T077–P14X-T084)

### P14X-T077: Recover original Phase 14E Blind A/B acceptance scope
- depends_on: [P14X-T005]
- reqs: REQ1, REQ2
- scope: docs/planning/phase14_1/PHASE_14_1_BLIND_AB_PROTOCOL.md
- watched_paths: docs/planning/PHASE_14_MASTER_IMPLEMENTATION_PLAN.md
- authority: OD-INTERP-01 / Phase 14E spec
- evidence_refs: Subagent F recovery
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Recovered Phase 14E Blind A/B rubric, pair count (>=120), calibration & blinding spec
  - Consumes: PHASE_14_MASTER_IMPLEMENTATION_PLAN.md, buildPhase13BlindAbSample.mjs
- acceptance_criteria:
  - AC1: Exact original acceptance criteria documented; zero sealed holdout usage
- verification: npm run docs:links

### P14X-T078: Prepare eligible Blind A/B comparison population (>=120 distinct pairs, non-holdout)
- depends_on: [P14X-T016, P14X-T050, P14X-T056, P14X-T076, P14X-T077]
- reqs: REQ1, REQ3
- scope: docs/engineering/release-preparation/phase14_1-blind-ab/phase14_1-blind-ab-sample.v1.json
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json
- authority: Phase 14.1 non-holdout protocol
- evidence_refs: Sample JSON manifest
- status: NOT_STARTED
- blocker: Pending W02/W06/W07/W09 integration
- interfaces:
  - Produces: Deterministic >=120-pair comparison sample from Phase 14.1 revised/new + calibration units
  - Consumes: Integrated W02/W06/W07/W09 artifact
- acceptance_criteria:
  - AC1: Zero sealed holdout data; >=120 distinct pairs across all 12 palaces plus unchanged calibration ties
- verification: npm run docs:links

### P14X-T079: Establish reproducible blinding & anonymization protocol (A/B order, author stripped)
- depends_on: [P14X-T078]
- reqs: REQ1, INV2
- scope: docs/engineering/release-preparation/phase14_1-blind-ab/blind-key-private.json
- watched_paths: docs/engineering/release-preparation/phase14_1-blind-ab/phase14_1-blind-ab-sample.v1.json
- authority: Independent blind review protocol
- evidence_refs: Blinding packet script
- status: NOT_STARTED
- blocker: Pending P14X-T078
- interfaces:
  - Produces: Anonymized reviewer packets with deterministic seed-based A/B assignment and stripped metadata
  - Consumes: P14X-T078 sample
- acceptance_criteria:
  - AC1: Author/version/agent IDs stripped from reviewer bundles; reproducible unblinding key preserved
- verification: npm run docs:links

### P14X-T080: Independent Blind Editorial A/B Reviewer Session 1 (Gemini Carbon High)
- depends_on: [P14X-T079]
- reqs: REQ1, INV2
- scope: docs/engineering/release-preparation/phase14_1-blind-ab/session-1.v1.json
- watched_paths: docs/engineering/release-preparation/phase14_1-blind-ab/phase14_1-blind-ab-sample.v1.json
- authority: Independent Gemini Carbon High session
- evidence_refs: Blind reviewer session 1 transcript
- status: NOT_STARTED
- blocker: Pending P14X-T079
- interfaces:
  - Produces: Independent Carbon High blind ballot for session 1 across assigned distinct pairs
  - Consumes: P14X-T079 anonymized packets
- acceptance_criteria:
  - AC1: Distinct independent Carbon High subagent session; scores source fidelity, clarity, specificity, usefulness, Vietnamese, repetition, uncertainty, consistency, disclosure
- verification: npm run docs:links

### P14X-T081: Independent Blind Editorial A/B Reviewer Session 2 (Gemini Carbon High)
- depends_on: [P14X-T079]
- reqs: REQ1, INV2
- scope: docs/engineering/release-preparation/phase14_1-blind-ab/session-2.v1.json
- watched_paths: docs/engineering/release-preparation/phase14_1-blind-ab/phase14_1-blind-ab-sample.v1.json
- authority: Independent Gemini Carbon High session
- evidence_refs: Blind reviewer session 2 transcript
- status: NOT_STARTED
- blocker: Pending P14X-T079
- interfaces:
  - Produces: Independent Carbon High blind ballot for session 2 across assigned distinct pairs
  - Consumes: P14X-T079 anonymized packets
- acceptance_criteria:
  - AC1: Distinct independent Carbon High subagent session; scores source fidelity, clarity, specificity, usefulness, Vietnamese, repetition, uncertainty, consistency, disclosure
- verification: npm run docs:links

### P14X-T082: Independent Blind Editorial A/B Reviewer Session 3 (Gemini Carbon High)
- depends_on: [P14X-T079]
- reqs: REQ1, INV2
- scope: docs/engineering/release-preparation/phase14_1-blind-ab/session-3.v1.json
- watched_paths: docs/engineering/release-preparation/phase14_1-blind-ab/phase14_1-blind-ab-sample.v1.json
- authority: Independent Gemini Carbon High session
- evidence_refs: Blind reviewer session 3 transcript
- status: NOT_STARTED
- blocker: Pending P14X-T079
- interfaces:
  - Produces: Independent Carbon High blind ballot for session 3 across assigned distinct pairs
  - Consumes: P14X-T079 anonymized packets
- acceptance_criteria:
  - AC1: Distinct independent Carbon High subagent session; scores source fidelity, clarity, specificity, usefulness, Vietnamese, repetition, uncertainty, consistency, disclosure
- verification: npm run docs:links

### P14X-T083: Independent Blind Editorial A/B Reviewer Session 4 (Gemini Carbon High)
- depends_on: [P14X-T079]
- reqs: REQ1, INV2
- scope: docs/engineering/release-preparation/phase14_1-blind-ab/session-4.v1.json
- watched_paths: docs/engineering/release-preparation/phase14_1-blind-ab/phase14_1-blind-ab-sample.v1.json
- authority: Independent Gemini Carbon High session
- evidence_refs: Blind reviewer session 4 transcript
- status: NOT_STARTED
- blocker: Pending P14X-T079
- interfaces:
  - Produces: Independent Carbon High blind ballot for session 4 across assigned distinct pairs
  - Consumes: P14X-T079 anonymized packets
- acceptance_criteria:
  - AC1: Distinct independent Carbon High subagent session; scores source fidelity, clarity, specificity, usefulness, Vietnamese, repetition, uncertainty, consistency, disclosure
- verification: npm run docs:links

### P14X-T084: Blind A/B unblinding, statistical analysis & justified editorial remediation
- depends_on: [P14X-T080, P14X-T081, P14X-T082, P14X-T083]
- reqs: REQ1, REQ2, INV2
- scope: docs/engineering/release-preparation/phase14_1-blind-ab/PHASE_14_1_BLIND_AB_REPORT.md
- watched_paths: docs/engineering/release-preparation/phase14_1-blind-ab/
- authority: OD-INTERP-01 / b3-release-policy/3
- evidence_refs: Blind A/B report
- status: NOT_STARTED
- blocker: Pending T080-T083
- interfaces:
  - Produces: Complete Blind A/B analysis report (preference, ties, disagreements, weakness clusters, confidence limits) + editorial fixes
  - Consumes: Sessions 1-4 ballots + blinding key
- acceptance_criteria:
  - AC1: All >=120 distinct pairs reconciled; truthful supplemental-dev label if formal frozen gate pending; actionable weaknesses remediated
- verification: npm run docs:links

#### Wave W11 — User-Facing Quality & UX Residual Audit (6 tasks: P14X-T085–P14X-T090)

### P14X-T085: Phase 14 UX residual audit (P13K-02 <select> dedupe & diagnostic attribution)
- depends_on: [P14X-T005]
- reqs: REQ1, REQ2
- scope: docs/planning/phase14_1/PHASE_14_1_UX_AUDIT.md
- watched_paths: frontend/src/components/ChartReadings.jsx, frontend/src/components/StarPalaceLayers.jsx
- authority: OD-UX-01
- evidence_refs: Subagent F UX audit
- status: IN_PROGRESS
- blocker: NONE
- interfaces:
  - Produces: Verified audit of P13K-02 residual items and any concrete UX defects
  - Consumes: Subagent F UX inspection
- acceptance_criteria:
  - AC1: Confirms exact residual defects vs already-clean behavior; fixes only demonstrated gaps
- verification: npm --prefix frontend run lint

### P14X-T086: Supporting reading visibility check (direct SUP_EXP across 12 palaces & fallback)
- depends_on: [P14X-T085]
- reqs: REQ1, REQ2
- scope: backend/src/interpretation/v3ChartReadings.js, frontend/src/tuvi/chartReadings.js
- watched_paths: frontend/src/components/ChartReadings.jsx
- authority: OD-UX-01
- evidence_refs: Backend/FE parity tests
- status: NOT_STARTED
- blocker: Pending P14X-T085
- interfaces:
  - Produces: Verified direct SUP_EXP rendering and neutral unavailable/overflow fallback
  - Consumes: P14X-T085 audit + W09 updates
- acceptance_criteria:
  - AC1: Direct SUP_EXP visible across palaces; unavailable/overflow fallback preserves OD-UX-01
- verification: node --test backend/test/v3ChartReadingsParityAndPerf.test.mjs

### P14X-T087: Duplicate content detection (repeated SUP_EXP, redundant headlines & duplicate disclosures)
- depends_on: [P14X-T085]
- reqs: REQ1, REQ2
- scope: docs/planning/phase14_1/PHASE_14_1_UX_AUDIT.md
- watched_paths: backend/src/interpretation/v3ChartReadings.js, frontend/src/components/ChartReadings.jsx
- authority: OD-UX-01
- evidence_refs: Duplicate output audit
- status: NOT_STARTED
- blocker: Pending P14X-T085
- interfaces:
  - Produces: Verified zero duplicate rendered SUP_EXP/headlines/disclosures across representative charts
  - Consumes: P14X-T085 audit
- acceptance_criteria:
  - AC1: Zero duplicate supporting readings or stacked duplicate provenance disclosures on rendered cards
- verification: node --test backend/test/v3ChartReadingsParityAndPerf.test.mjs

### P14X-T088: Vietnamese readability audit on representative user-facing outputs
- depends_on: [P14X-T085]
- reqs: REQ1, REQ2
- scope: docs/planning/phase14_1/PHASE_14_1_UX_AUDIT.md
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json
- authority: OD-INTERP-01 / OD-INTERP-02
- evidence_refs: Readability audit
- status: NOT_STARTED
- blocker: Pending P14X-T085
- interfaces:
  - Produces: Readability check covering headings, structure, terminology, raw Hán, internal IDs & absolute claims
  - Consumes: Representative live chart outputs
- acceptance_criteria:
  - AC1: Zero internal IDs, zero raw Hán leaks, zero unsupported absolute claims; concrete issues remediated
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14X-T089: Payload cap (<= 256 KiB) & interaction regression check on grid1728
- depends_on: [P14X-T086, P14X-T087, P14X-T088]
- reqs: REQ1, REQ3
- scope: backend/test/v3ChartReadingsParityAndPerf.test.mjs
- watched_paths: backend/src/interpretation/v3ChartReadings.js
- authority: 256 KiB hard cap
- evidence_refs: grid1728 measurement log
- status: NOT_STARTED
- blocker: Pending T086-T088
- interfaces:
  - Produces: Verified grid1728 max payload <= 256 KiB with zero overflow failures and preserved public contract
  - Consumes: Updated release artifact & UX fixes
- acceptance_criteria:
  - AC1: grid1728 1,728/1,728 charts <= 256 KiB, 0 derived leaks, 0 contract regressions
- verification: node --test backend/test/v3ChartReadingsParityAndPerf.test.mjs

### P14X-T090: Targeted frontend verification (affected Vitest, a11y, lint, build — no full suite)
- depends_on: [P14X-T089]
- reqs: REQ1, REQ3
- scope: frontend/src/components/ChartReadings.jsx
- watched_paths: frontend/src/a11y.axe.test.jsx
- authority: B3 Testing Policy
- evidence_refs: Frontend targeted logs
- status: NOT_STARTED
- blocker: Pending P14X-T089
- interfaces:
  - Produces: Targeted Vitest + a11y + ESLint + vite build PASS for touched frontend scope
  - Consumes: T085-T089 changes
- acceptance_criteria:
  - AC1: Affected component/HTTP/a11y tests + lint + build PASS with zero unrelated UI redesign
- verification: npm --prefix frontend run lint && npm --prefix frontend run build

#### Wave W12 — Final Integration, Matched Coverage Measurement & B3 Review (6 tasks: P14X-T091–P14X-T096)

### P14X-T091: Accepted origin/main reconciliation (fetch & preserve any concurrent accepted work)
- depends_on: [P14X-T017, P14X-T026, P14X-T033, P14X-T040, P14X-T050, P14X-T056, P14X-T076, P14X-T084, P14X-T090]
- reqs: REQ1, REQ3, INV1
- scope: backend/src/knowledge/v3Release/v3-release.v1.json
- watched_paths: docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- authority: Single-writer contract
- evidence_refs: Git ancestry check
- status: NOT_STARTED
- blocker: Pending W02-W11
- interfaces:
  - Produces: Clean reconciliation with latest accepted origin/main preserving all concurrent accepted changes
  - Consumes: All W02-W11 outputs + origin/main
- acceptance_criteria:
  - AC1: git fetch origin verified; zero overwritten concurrent changes; shared registries cleanly reconciled
- verification: git status --short --branch

### P14X-T092: Full V3 release integrity verification (sources, digests, ledger, retirement, WITHHELD isolation, pins)
- depends_on: [P14X-T091]
- reqs: REQ1, INV1, INV3
- scope: backend/src/knowledge/v3Release/v3-release.v1.json
- watched_paths: backend/test/v3Publication.test.mjs, backend/test/v3PostReleaseCorrection.test.mjs
- authority: b3-release-policy/3
- evidence_refs: Release integrity logs
- status: NOT_STARTED
- blocker: Pending P14X-T091
- interfaces:
  - Produces: All deterministic release, ledger, hygiene, reachability, pin & publication tests PASS
  - Consumes: P14X-T091 reconciled tree
- acceptance_criteria:
  - AC1: buildV3Release --check, check-star-ledger, prose-hygiene --strict, reachability --strict, supportingCanonical948Successor, v3Publication, v3PostReleaseCorrection all PASS
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict

### P14X-T093: Matched non-holdout coverage measurement (tet624, tet96Controls, grid1728 — zero sealed holdouts)
- depends_on: [P14X-T092]
- reqs: REQ1, REQ2, REQ3
- scope: docs/planning/phase14_1/PHASE_14_1_COVERAGE_MEASUREMENT.md
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json
- authority: Non-holdout evaluation contract
- evidence_refs: Matched measurement JSON/MD
- status: NOT_STARTED
- blocker: Pending P14X-T092
- interfaces:
  - Produces: Matched A/B/C/D coverage delta report across tet624, tet96Controls, grid1728 & synthetic witnesses
  - Consumes: P14X-T092 verified release artifact
- acceptance_criteria:
  - AC1: Separates Phase 14 baseline, accepted main, Phase 14.1 candidate, and actual runtime; 0 errors; 0 sealed holdout touch
- verification: npm run docs:links

### P14X-T094: Independent B3 technical, domain, architecture & editorial review
- depends_on: [P14X-T093]
- reqs: REQ1, REQ3, INV2
- scope: docs/planning/phase14_1/PHASE_14_1_CHECKPOINT.md
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json
- authority: B3 independent review gate
- evidence_refs: b3-reviewer transcript
- status: NOT_STARTED
- blocker: Pending P14X-T093
- interfaces:
  - Produces: Independent b3-reviewer audit across correctness, source fidelity, false positives, KISS/YAGNI, scope & privacy
  - Consumes: P14X-T093 integrated diff
- acceptance_criteria:
  - AC1: Independent b3-reviewer executed on full Phase 14.1 diff with findings cataloged honestly
- verification: npm run docs:links

### P14X-T095: Remediation of actionable review findings & final B3 verification gates
- depends_on: [P14X-T094]
- reqs: REQ1, INV1, INV2, INV3
- scope: backend/src/knowledge/v3Release/v3-release.v1.json
- watched_paths: docs/planning/PHASE_14_1_MASTER_IMPLEMENTATION_PLAN.md
- authority: B3 Verification & Review Loop
- evidence_refs: Remediation & delta-review receipts
- status: NOT_STARTED
- blocker: Pending P14X-T094
- interfaces:
  - Produces: All actionable findings fixed, delta-reviewed & re-verified with fresh evidence
  - Consumes: P14X-T094 review findings
- acceptance_criteria:
  - AC1: Zero unresolved blocking findings; fresh release/test/docs:links/plan-check PASS
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && npm run docs:links && b3 guard plan-check --plan-path "docs/planning/PHASE_14_1_MASTER_IMPLEMENTATION_PLAN.md"

### P14X-T096: Campaign reconciliation (96/96 task statuses, checkpoint, Draft PR update, remote SHA confirm & Owner report)
- depends_on: [P14X-T095]
- reqs: REQ1, REQ2, REQ3
- scope: docs/planning/PHASE_14_1_MASTER_IMPLEMENTATION_PLAN.md, docs/planning/phase14_1/PHASE_14_1_CHECKPOINT.md
- watched_paths: docs/planning/CURRENT_STATUS.md, docs/planning/MASTER_ROADMAP.md
- authority: Owner Directive Section 28-29
- evidence_refs: Final remote SHA & Draft PR URL
- status: NOT_STARTED
- blocker: Pending P14X-T095
- interfaces:
  - Produces: Final reconciled 96-task Master Plan, checkpoint, updated Draft PR & Vietnamese Owner report
  - Consumes: P14X-T095 verified final SHA
- acceptance_criteria:
  - AC1: Accepted production status separated from unmerged Draft candidate; remote HEAD confirmed; PR remains Draft; zero remaining independent executable tasks
- verification: git status --short --branch && npm run docs:links && b3 guard plan-check --plan-path "docs/planning/PHASE_14_1_MASTER_IMPLEMENTATION_PLAN.md"

