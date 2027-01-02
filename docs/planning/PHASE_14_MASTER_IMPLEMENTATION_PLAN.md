# B3 Tử Vi — Phase 14 Master Implementation Plan

- plan_id: phase-14-master-implementation-plan
- version: 1
- risk: HIGH
- size: L

- **Accepted Baseline (`origin/main`, `2027-01-02`):** `06c9fc0f5a9d4a5946536e5a305782dfeba1c71c` (post-Phase-13 PR `#1213`: `1,847` registered / `1,655` `RELEASED` / `192` `WITHHELD` [`0` `publicContent` leaks] / `1,644` live-served; `86` active authority keys [`2` V1 + `84` V2 on `74af4ae8`]; `MAJ_EXP=536`, `SUP_EXP=235`, `LEVEL_C=847` [`1,482` high-Dice pairs], `FORMATION=37` [`100%` Scope-009, `100%` visible])
- **Input Handoff:** Dot Draft PR `#1212` (`ee021f26`, 19 files preserved in [`docs/planning/phase14/dot-prep/`](phase14/dot-prep/README.md)) reconciled in [`PHASE_14_DOT_HANDOFF_RECONCILIATION.md`](phase14/PHASE_14_DOT_HANDOFF_RECONCILIATION.md).

---

## Scope

Phase 14 executes **Zero-New-Authority** value first (Waves `14A`–`14C`: reconciling Dot's PR `#1212` handoff against post-Phase-13 `06c9fc0f`, resolving the `J2:616` vs Ming NAJ `v2_f0008.jpg` edition-discrepancy disclosure on live `P2:tham_lang:tu_tuc:3..4` via `REVISIONS-92`, migrating remaining eligible frozen single-star `CO-1` units under already-active `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`, reducing `LEVEL_C` high-Dice pairs `< 1,200` via `REVISIONS-93`, and delivering optional `P13K-01`/`P13K-02` UX polish), followed by bounded research-only `Scope-010` Owner decision packaging (`14D`) and locked Phase 14 evaluation (`14E`).

## Exclusions

- Docker/deployment packaging (`NOT_RUN — Docker DEFERRED`), M0 Hosted CI, M1 Attestation/Signing, `P6C-T001C`, and `P7B-T005` remain `DEFERRED`.
- Zero automatic authority adoption, zero fabricated human paleographic authentication or source rights clearance, zero re-runs of Phase 13 sealed holdouts (`holdout2.4k`, `holdout3k`), and zero `WITHHELD` `publicContent` leaks.

## Original requirements

- REQ1: Preserve all `1,655` released identities (or clean-slate ordinal + atomic retirement under `MDC-CO1-NONNET/1`), zero `WITHHELD` `publicContent` leaks, `OD-INTERP-01/02`, `OD-UX-01`, and `b3-release-policy/3` (`gemini-4-carbon-high`).
- REQ2: Prioritize Zero-New-Authority execution first (Waves `14A`–`14C`: `J2:616` edition disclosure, remaining `CO1-NONNET` successors under active `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`, `LEVEL_C` Dice `< 1,200`, optional UX polish) before requesting any new Owner authority (`Scope-010` in Wave `14D`).
- REQ3: Never fabricate human paleographic authentication, source rights clearance, or Astra runtime receipts; keep `Docker`, `M0`, and `M1` `DEFERRED`; never re-run Phase 13 sealed holdouts (`holdout2.4k`, `holdout3k`) for development tuning.

## Invariants

- INV1: Single integration writer on `v3-release.v1.json`, `ai-release-ledger.json`, `v3Revisions.js`, `v3Policy.js`.
- INV2: Every prose/editorial revision passes independent `gemini-4-carbon-high` QA + editorial review and `check-v3-prose-hygiene.mjs --strict` (`0` offenders).
- INV3: Every new `CO1-NONNET` successor satisfies `netting: false`, `scoring: NONE`, `winner: null`, top-level `exclusionSourceLines` J2 SHA-256 verification, atomic retirement in `RETIRED_BY_SUCCESSOR`, and `0` unexplained clean losses.

---

## Tasks

#### Wave 14A — Dot PR `#1212` Reconciliation, `J2:616` Edition Disclosure (`REVISIONS-92`) & Plan Freeze (`3` tasks)

### P14A-01: Merge Dot PR `#1212` research artifacts & reconcile all `23` cells, `8` drafts, and Tết `15 → 7` empty groups against `06c9fc0f`
- depends_on: []
- reqs: REQ1, REQ2
- scope: docs/planning/phase14/dot-prep/, docs/planning/phase14/PHASE_14_DOT_HANDOFF_RECONCILIATION.md
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json, docs/engineering/release-preparation/phase13l-final-evaluation/phase13l-tet2027-final.v1.json
- interfaces:
  - Produces: merged verbatim Dot PR #1212 research pack and post-Phase-13 reconciliation report across 23 cells, 8 drafts, and 7 remaining Tet empty groups
  - Consumes: origin/dot/p14-knowledge-prep (ee021f26) and origin/main (06c9fc0f)
- acceptance_criteria:
  - AC1: All 19 Dot files preserved verbatim in Git ancestry; all 23 cells (`89 -> 90 REL / 21 WH`) and 7 remaining Tết empty groups (`3` distinct natal charts) reconciled with zero duplicate ID allocations.
  - AC2: `npm run docs:links` exits `0` with LF-only line endings.
- verification: npm run docs:links && node --test backend/test/phase13jWithheldDisposition.test.mjs

### P14A-02: Governed post-release edition-discrepancy disclosure (`REVISIONS-92`) for `P2:tham_lang:tu_tuc:4` & `P2:tham_lang:tu_tuc:3` (`J2:616` vs Ming NAJ `v2_f0008.jpg`)
- depends_on: [P14A-01]
- reqs: REQ1, REQ2, INV1, INV2
- scope: docs/knowledge/releases/v3-interpretation-units/qa-findings/, docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-92.json, docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json, backend/src/knowledge/v3Release/v3Revisions.js, backend/src/knowledge/v3Release/v3-release.v1.json
- watched_paths: docs/engineering/classical-source-research/historical-editions-witness-v1/primary-passage-collations.json, docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt
- interfaces:
  - Produces: independent Carbon High QA findings V3-QA-1744/1745, REVISIONS-92.json, fresh independent Carbon High editorial approvals, and regenerated v3-release.v1.json
  - Consumes: P14A-01 J2:616 edition conflict audit
- acceptance_criteria:
  - AC1: Both `P2:tham_lang:tu_tuc:4` (DJ2 "hai người con" vs preliminary Ming woodblock "ba người con") and `P2:tham_lang:tu_tuc:3` (DJ2 "ba người con" vs preliminary Ming woodblock "hai người con") transparently disclose both readings under `OD-INTERP-01` while explicitly stating the woodblock collation is preliminary and unauthenticated by a paleographic expert (`expertVerified: false`).
  - AC2: `buildV3Release.mjs --check`, `check-star-ledger.mjs`, and `check-v3-prose-hygiene.mjs --strict` (`0` offenders, `0` raw Hán, `0` internal codes) exit `0`.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14A-03: Freeze Phase 14 Master Implementation Plan & validate DAG via `b3 guard plan-check`
- depends_on: [P14A-01]
- reqs: REQ2, REQ3
- scope: docs/planning/PHASE_14_MASTER_IMPLEMENTATION_PLAN.md
- watched_paths: docs/planning/CURRENT_STATUS.md, docs/planning/MASTER_ROADMAP.md
- interfaces:
  - Produces: validated 14-task Phase 14 DAG across Waves 14A-14E with zero cycles and explicit zero-new-authority ordering
  - Consumes: P14A-01 reconciliation evidence
- acceptance_criteria:
  - AC1: `b3 guard plan-check --plan-path "docs/planning/PHASE_14_MASTER_IMPLEMENTATION_PLAN.md"` and `npm run docs:links` exit `0`.
- verification: b3 guard plan-check --plan-path "docs/planning/PHASE_14_MASTER_IMPLEMENTATION_PLAN.md" && npm run docs:links

---

#### Wave 14B — Zero-New-Authority `CO1-NONNET` Completion (`4` tasks, active `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`)

### P14B-01: Audit & rank all remaining unmigrated frozen `CO-1` single-star units (`112` solo candidates) by Tết 2027 & `dev10k` impact
- depends_on: [P14A-02, P14A-03]
- reqs: REQ2, INV3
- scope: docs/planning/phase14/phase14b-co1-backlog-audit.v1.json, docs/planning/phase14/PHASE_14B_CO1_BACKLOG_AUDIT.md
- watched_paths: docs/planning/adoption/contracts-2026-12-29/co1-nonnet-decisions.v1.json, backend/src/knowledge/v3Release/v3Policy.js
- interfaces:
  - Produces: exact ranked roster of remaining eligible CO1-NONNET units split into 3 reviewable batches prioritizing Tet 2027 3 remaining empty chart patterns and top not_evaluable cells
  - Consumes: P14A-02 live release artifact
- acceptance_criteria:
  - AC1: Separates strictly eligible `CO1-NONNET` solo units from units blocked solely by non-CO1 holds (`DN_BOUNDARY_OPEN`, `Q-BR-01a`, `M-only`); verifies `0` overlap with `RETIRED_BY_SUCCESSOR`.
- verification: npm run docs:links

### P14B-02: `CO1-NONNET` Batch 4 (Tết 2027 empty-chart & Priority-4 high-impact batch: `thien_dong:phu_the`, `that_sat:no_boc`, `thien_tuong:dien_trach`, `cu_mon:tat_ach`, `thien_tuong:tai_bach`, `thai_duong:huynh_de` + top `tet624` cells)
- depends_on: [P14B-01]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: docs/knowledge/research/v3-p2-major-p14b1-co1-nonnet/, docs/engineering/release-preparation/major-p14b1-co1-nonnet/, backend/src/knowledge/v3Release/, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/v3Release/v3Policy.js, backend/src/knowledge/v3Release/v3Inputs.js
- interfaces:
  - Produces: clean-slate ordinal :N CO1-NONNET successors with atomic retirement of superseded bases and independent gemini-4-carbon-high editorial approvals
  - Consumes: P14B-01 ranked Batch 4 roster
- acceptance_criteria:
  - AC1: Top-level `exclusionSourceLines` J2 SHA-256 verified on every unit; atomic retirement in `RETIRED_BY_SUCCESSOR`; independent `gemini-4-carbon-high` editorial review; `0` prose-hygiene offenders; `0` dead units; `0` unexplained clean losses on `tet624` & `dev10k`.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict

### P14B-03: `CO1-NONNET` Batch 5 (remaining top-`not_evaluable` palaces: `tai_bach`, `no_boc`, `huynh_de`, `dien_trach`, `tat_ach`)
- depends_on: [P14B-02]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: docs/knowledge/research/v3-p2-major-p14b2-co1-nonnet/, docs/engineering/release-preparation/major-p14b2-co1-nonnet/, backend/src/knowledge/v3Release/, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/v3Release/v3Policy.js
- interfaces:
  - Produces: clean-slate ordinal :N CO1-NONNET successors for Batch 5 with atomic retirement and independent Carbon High editorial approvals
  - Consumes: P14B-02 live release artifact
- acceptance_criteria:
  - AC1: All canonical release, ledger, prose-hygiene (`0` offenders), and reachability checks PASS with `0` unexplained clean losses.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict

### P14B-04: `CO1-NONNET` Batch 6 (final eligible tail completing 100% of lawful `MDC-CO1-NONNET/1` coverage)
- depends_on: [P14B-03]
- reqs: REQ1, REQ2, INV1, INV2, INV3
- scope: docs/knowledge/research/v3-p2-major-p14b3-co1-nonnet/, docs/engineering/release-preparation/major-p14b3-co1-nonnet/, backend/src/knowledge/v3Release/, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/v3Release/v3Policy.js
- interfaces:
  - Produces: final eligible CO1-NONNET successors and 100% reconciliation against the 162 frozen CO-1 inventory
  - Consumes: P14B-03 live release artifact
- acceptance_criteria:
  - AC1: `100%` of eligible `MDC-CO1-NONNET/1` units migrated or explicitly classified with reason; all canonical release/hygiene/reachability gates PASS.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict

---

#### Wave 14C — Zero-New-Authority Quality Depth & Deferred UX Polish (`2` tasks)

### P14C-01: `REVISIONS-93` (`60` remaining `LEVEL_C` cards reducing cross-palace Dice `1,482 -> < 1,200`)
- depends_on: [P14B-04]
- reqs: REQ1, REQ2, INV1, INV2
- scope: docs/knowledge/releases/v3-interpretation-units/qa-findings/, docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-93.json, docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json, backend/src/knowledge/v3Release/v3Revisions.js, backend/src/knowledge/v3Release/v3-release.v1.json
- watched_paths: scripts/evaluation/buildPhase13ClosureAudits.mjs
- interfaces:
  - Produces: 60 clean-room <=599w LEVEL_C upgrades reviewed independently by gemini-4-carbon-high
  - Consumes: P14B-04 live release artifact
- acceptance_criteria:
  - AC1: `847/847` `LEVEL_C` cards `<= 599w`, `0` raw Hán, `0` prose-hygiene offenders, cross-palace Dice `>= 0.80` pairs `< 1,200`.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict

### P14C-02: Optional UX & Diagnostics Polish (`P13K-01` direct `SUP_EXP` payload projection `<= 256 KiB`, `P13K-02` `<select>` dedupe, `bench50k` 5-slot `menh` attribution)
- depends_on: [P14A-03]
- reqs: REQ1, REQ2, REQ3
- scope: backend/src/knowledge/v3Release/v3ChartReadings.js, frontend/src/components/ChartReadings.jsx, frontend/src/components/ElevenLayerReadingHub.jsx, backend/test/v3ChartReadingsParityAndPerf.test.mjs
- watched_paths: frontend/src/a11y.axe.test.jsx
- interfaces:
  - Produces: direct SUP_EXP projection within <=256 KiB grid1728 cap, deduplicated star-selector UX, and verified 0 axe-core regressions
  - Consumes: P14A-03 frozen plan
- acceptance_criteria:
  - AC1: `grid1728` max payload `<= 256 KiB`, `v3ChartReadingsParityAndPerf.test.mjs` PASS, frontend Vitest + `a11y.axe.test.jsx` (`0` violations) + ESLint + `vite build` PASS.
- verification: node --test backend/test/v3ChartReadingsParityAndPerf.test.mjs && npm --prefix frontend run lint && npm --prefix frontend run build

---

#### Wave 14D — Bounded `Scope-010` Research & Owner Decision Package (`2` tasks, Research-Only until Owner Delegation)

### P14D-01: Classical source & domain research packets for non-CO1 gaps (`Thái Dương` M-only/10h, `Q-BR-01a`, `Thất Sát Mệnh`, `Tham Lang` 6-sát/Hỏa-Linh, `Thiên Lương` Tài hãm, `Phủ–Vũ` / `Thất Sát Tài` source gaps, `5` held Cat-C formations)
- depends_on: [P14B-01]
- reqs: REQ1, REQ3
- scope: docs/planning/phase14/scope010-research/
- watched_paths: docs/planning/phase14/dot-prep/HANDOFF.md, docs/planning/adoption/v2/
- interfaces:
  - Produces: source-grounded research packets and narrow Owner decision options with zero automatic authority adoption or runtime mutation
  - Consumes: P14A-01 Dot handoff and P14B-01 post-CO1 residual census
- acceptance_criteria:
  - AC1: Distinguishes `NEEDS_OWNER_DELEGATION`, `NEEDS_SOURCE_ACQUISITION`, and `PERMANENT_FAIL_CLOSED`; zero fabricated rights/authentication; `npm run docs:links` exits `0`.
- verification: npm run docs:links

### P14D-02: Consolidate Owner Decision Package `OD-DEL-CARBON-PHASE14-01` (`Scope-010`, optional — gated on Owner written instruction)
- depends_on: [P14D-01]
- reqs: REQ1, REQ3
- scope: docs/planning/phase14/scope010-research/OWNER_DECISION_PACKAGE_PHASE14_SCOPE010_VI.md
- watched_paths: docs/planning/adoption/
- interfaces:
  - Produces: concise Vietnamese Owner decision package listing narrow adoptable options and explicit non-delegable holds
  - Consumes: P14D-01 verified research packets
- acceptance_criteria:
  - AC1: Zero automatic adoption; awaits explicit Owner written decision before any `AUTHORITY_V2` mutation.
- verification: npm run docs:links

---

#### Wave 14E — Locked Phase 14 Evaluation, Blind A/B & Campaign Exit (`3` tasks)

### P14E-01: Paired non-holdout evaluation (`dev10k`, `tet624` + `96` controls, `tet168`, `grid1728`, `bench50k`) & fresh Phase 14 sealed holdout (`6`-way zero overlap)
- depends_on: [P14C-01, P14C-02, P14D-02]
- reqs: REQ1, REQ3
- scope: scripts/evaluation/evaluatePhase14.mjs, docs/engineering/release-preparation/phase14e-final-evaluation/
- watched_paths: docs/engineering/release-preparation/phase13l-final-evaluation/phase13l-comparable-matrix.v1.json
- interfaces:
  - Produces: paired Phase 13 (06c9fc0f) vs Phase 14 quantitative reports and single final replay on fresh 6-way zero-overlap sealed holdout (0 individual rows exposed)
  - Consumes: P14C-01, P14C-02 live release artifact
- acceptance_criteria:
  - AC1: Positive cluster-robust 95% CIs on fresh sealed holdout, `0` unexplained clean losses, `0` errors, `grid1728` payload `<= 256 KiB`.
- verification: npm run docs:links

### P14E-02: Independent Blind Editorial A/B (`>= 120` pairs, `4` independent `gemini-4-carbon-high` sessions)
- depends_on: [P14E-01]
- reqs: REQ1, INV2
- scope: docs/engineering/release-preparation/phase14e-final-evaluation/phase14e-blind-ab.v1.json, docs/engineering/release-preparation/phase14e-final-evaluation/PHASE14E_BLIND_AB_REPORT.md
- watched_paths: scripts/evaluation/buildPhase13BlindAbSample.mjs
- interfaces:
  - Produces: blind A/B audit with >=10 pairs/palace, 100% unchanged calibration TIE, >=80% decided win rate, 0 critical defects
  - Consumes: P14E-01 frozen candidate
- acceptance_criteria:
  - AC1: Verdict `PASS`, `0` critical defects, all 5 rubric dimensions non-regressing.
- verification: npm run docs:links

### P14E-03: Integrated Census, Coverage Matrix Sync, Planning Docs Closure & Phase 14 Exit Report
- depends_on: [P14E-02]
- reqs: REQ1, REQ3
- scope: docs/planning/CURRENT_STATUS.md, docs/planning/MASTER_ROADMAP.md, docs/planning/PHASE_14_MASTER_IMPLEMENTATION_PLAN.md, docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md, docs/engineering/release-preparation/phase14e-final-evaluation/PHASE14E_CAMPAIGN_EXIT_REPORT.md
- watched_paths: backend/test/wave16CalendarAndRuntimeIntegration.test.mjs
- interfaces:
  - Produces: synchronized canonical status/roadmap/exit docs with LF-only verification and green release/test/link/plan gates
  - Consumes: P14E-01, P14E-02 verified evidence
- acceptance_criteria:
  - AC1: `buildV3Release --check`, `check-star-ledger`, `check-v3-prose-hygiene --strict`, `check-v3-reachability --strict`, `build-chinhtinh-coverage --check`, `verify:local:test`, `docs:links`, `b3 guard plan-check`, and `wave16CalendarAndRuntimeIntegration` Test 5 all exit `0`.
- verification: npm run verify:local:test && npm run docs:links && b3 guard plan-check --plan-path "docs/planning/PHASE_14_MASTER_IMPLEMENTATION_PLAN.md"
