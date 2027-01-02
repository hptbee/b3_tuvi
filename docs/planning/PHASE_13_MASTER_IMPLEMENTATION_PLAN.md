# B3 Tử Vi — Phase 13 Master Implementation Plan

- plan_id: phase-13-master-implementation-plan
- version: 3
- risk: HIGH
- size: XL

- **Audited Canonical Baseline (`origin/main`, `2026-12-30`):** **`78bac5bee56b6476227f459c8d6d2fec4cd2a65e`** (Phase 12C PR [`#1195`](https://github.com/hptbee/b3_tuvi/pull/1195) MERGED; Phase 12B PR [`#1194`](https://github.com/hptbee/b3_tuvi/pull/1194) `67a5914e` MERGED; Phase 12A PR [`#1193`](https://github.com/hptbee/b3_tuvi/pull/1193) `177d073d` MERGED; Phase 11B PR [`#1192`](https://github.com/hptbee/b3_tuvi/pull/1192) `402c9274` MERGED; `0` stale pending merges)
- **Active Authority Baseline:** `74` active keys (`2` V1 on `57eee2073cd44fc8c19cfb8aad15f92f2804af3f` + `72` V2 on `V3_DOMAIN_AUTHORITY_V2_BASE = a4d1dd919f99771bd0484d9f01517e79edc9de9e`, [`AUTHORITY_V2.scope-008.json`](adoption/v2/AUTHORITY_V2.scope-008.json))
- **Canonical Artifact Baseline (`78bac5be`):** [`v3-release.v1.json`](../../backend/src/knowledge/v3Release/v3-release.v1.json) LF SHA-256 `eabbe5bdcecc7a7ae395eb17a0ce0b9db79832a795e0d43a7acddf05102baed5` (**`1,616`** registered = **`1,593` `RELEASED`** [`MAJ_EXP=487`, `SUP_EXP=230`, `LEVEL_C=847` (`3,132` high-Dice pairs), `FORMATION=29` (`15/15` Cat-B Scope-006; **`19/29` invisible in `releasedSynthesisSections.js:433-489`**)] + **`23` `WITHHELD`** [`0` `publicContent`]; **`1,587` `SERVED`** [`6` unservable deficit]); [`ai-release-ledger.json`](../knowledge/releases/v3-interpretation-units/ai-release-ledger.json) LF SHA-256 `9570e81bdb2d8694fcef3777f0e22507052370b36058a2ed22c225dbf5a9c5b3` (`1,616` entries, `0` `req_*`); `check-v3-prose-hygiene.mjs --strict` `offenders=0`; `24/24` dual-major symmetry
- **Governance & Orchestration:** Native Antigravity orchestration (`THREE_ANTI_KNOWLEDGE_ACTIVATION.md`, `[Anti1]` PR prefixes, `anti1/*` branches, single integration writer on shared release/authority files); bounded Owner delegation `OD-DEL-CARBON-PHASE13-01` (`OWNER-DELEGATION-2026-12-30`) tracked on Issue [`#1149`](https://github.com/hptbee/b3_tuvi/issues/1149); `Docker`, `M0`, `M1`, `P6C-T001C`, `P7B-T005` remain **`DEFERRED`**
- **Companion Deliverables:** [Domain Gap Audit](PHASE_13_DOMAIN_GAP_AUDIT.md) · [Chart Coverage Matrix](PHASE_13_CHART_COVERAGE_MATRIX.md) · [Tết 2027 Priority Cohort](PHASE_13_TET_2027_PRIORITY_COHORT.md) · [Research & Decision Backlog](PHASE_13_RESEARCH_AND_DECISION_BACKLOG.md) · [Evaluation & Exit Criteria](PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md)

---

## Scope

This Master Implementation Plan (`version: 3`; preserves the v1 locked task graph) sequences **`72` cleanly decomposed, non-overlapping, genuinely actionable tasks** across **`12` Waves (`13A`–`13L`)** from canonical baseline `78bac5bee56b6476227f459c8d6d2fec4cd2a65e`. Phase 13 establishes non-gamed multi-tier meaningful palace coverage (`TIER_1`–`TIER_4` + `thanHostPalace`) with a sharded `50,000`-chart (stretch `100,000`) benchmark and fresh sealed `3,000`-chart 5-way zero-overlap holdout (`13A`), executes bounded Scope-009 Two-PR `AUTHORITY_V2` governance across `5` narrow contracts (`13B`), unlocks high-volume empty-chart & `NOT_EVALUABLE` placements via `CO1-OPPOSING-NONNET`, Mệnh Rule-E non-netting, and `tham_lang` `BR-MV-PAIR` (`13C`), prioritizes the 13-day Tết Đinh Mùi 2027 cohort (`13D`), deepens major-star (`13E`) and local `J1` supporting-star (`13F`) readings, releases all `13` Category-C Scope-006 formations (`29 -> 42`, stretch `50`, `13G`), eliminates the `19`-invisible-formation synthesis defect and wires `NHAT_LUC_1_6` / `KHI_SO_VI_1_9` / `6` cross-palace journeys (`13H`), reduces `LEVEL_C` high-Dice pairs from `3,132 -> 1,482` (`< 1,500`, `13I`), resolves all `23` `WITHHELD` and `6` unservable units (`13J`), eliminates `SUP_EXP` click latency and UI duplication (`13K`), and executes independent multi-cohort, sealed-holdout, and blind editorial exit verification (`13L`).

---

## Exclusions

- **Docker, container packaging, deployment, staging, and DevOps** remain `DEFERRED` per `AGENTS.md` (`2026-11-02`); packaging-only tests are reported honestly as `NOT_RUN — Docker DEFERRED`.
- **M0 (hosted CI governance), M1 (attestation/provenance governance), `P6C-T001C`, and `P7B-T005`** remain `DEFERRED` and out of scope.
- **Non-delegable external holds remain locked fail-closed:** `Q-BR-01a`, `DN_BOUNDARY_OPEN` (`10` intermediate Thái Dương hours), `OD-SUPBR-EXT-01`, `OD-SUP-KV-01`, `OD-SUP-QUANTITY-01`, `B3-ADJ-v1-016` (`REJECT`), `GATE-PLATE-NAJ-03`, `GATE-HIST-AUTH-04`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SRC-TB-01`, `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `expertVerified: false`, absent local `J1 問天梁`, and human expert casebook verification.
- **Zero hardcoded Tết 2027 date rules** or relaxed classical AST predicates to manufacture coverage metrics.
- **Zero numerical scoring, polarity netting, euphemising, or silent school blending** (`OD-INTERP-01/02`, `INV1`–`INV5`).
- **Zero bulk embedding of `847` `LEVEL_C` cards into `/api/released-interpretations/v3/chart`** (`<= 256 KiB` cap preserved at `v3ChartReadings.js:131`) and **zero whole-card truncation** of `conditionVi`/`exclusionVi`/`cautionVi`/`sourceDisclosureVi`.
- **Zero contamination of sealed holdouts (`holdout2.4k`, `holdout3k`)** prior to the single final replay in Wave 13L.
- **Zero edits to immutable historical artifacts, hash-pinned `contracts-2026-12-13/*`, `FD-P57`, `FD-P58`, `FREL-01`, `OD-PP-1` rejections, or retired base cohorts.**
- **Zero non-`.test.mjs` files or subdirectories inside `backend/test/**`** (`wave25-test-completeness/verify.mjs`).

---

## Original requirements

- REQ1: Reproduce Phase 10 `dev10k`, `2.4k` holdout reference, `624`-input (`338`-group) Tết 2027, `168`-input legacy, and pinned `1,728`-chart grid on `78bac5be`; prove the `1,683 -> 1,681` zero-regression measurement drift; define non-gamed `TIER_1`/`TIER_1A`/`TIER_1B`/`TIER_1C`/`TIER_2`/`TIER_3`/`TIER_4` palace coverage + separate `thanHostPalace`; build a sharded resumable `50,000`-chart (stretch `100,000`) benchmark and fresh sealed Phase 13 `3,000`-chart 5-way zero-overlap holdout; freeze the Phase 13A baseline & empty-chart root-cause inventory (`P13A-01`..`P13A-06`).
- REQ2: Record Owner delegation `OD-DEL-CARBON-PHASE13-01` (`OWNER-DELEGATION-2026-12-30`) in Issue `#1149` and `delegatedDecision.js`; execute paired independent `Gemini Carbon High` `PRIMARY_ANALYSIS` + `INDEPENDENT_ADVERSARIAL_REVIEW` for `5` narrow Scope-009 contracts (`MDC-SCOPE009-FORM/1`, `MDC-LEVELC-MAJOR/2`, `MDC-MENH-RULE-E-NONNET/1`, `MDC-P2BR-DN-EXT/1`, `MDC-CT13-06-J1/1`); land Scope-009 Adoption PR A (`AUTHORITY_V2.scope-009.json`, `adoptionPins.v2.json`) and separate Base-Move PR B (`v3Runtime.js`); preserve all `9` non-delegable external holds (`P13B-01`..`P13B-08`).
- REQ3: Unlock empty-chart and `NOT_EVALUABLE` placements via active `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET` (`6,449` dev-10k placements) using clean-slate `:N` + atomic retirement cohorts, unlock Mệnh Rule-E `CONTESTED` (`1,295` placements: `P2M3:pha_quan:menh:25..28` & `M3:menh:that_sat:02`) post-Scope-009, audit `tham_lang` `BR_CONTEST` (`739` placements) for `BR-MV-PAIR` eligibility, and recompute marginal coverage after each wave (`P13C-01`..`P13C-06`).
- REQ4: Prioritize the 13-day Tết Đinh Mùi 2027 cohort (`2027-01-30..2027-02-11`, `624` inputs / `338` groups + `96` controls) with female natal depth, 7-palace (`Mệnh/Thân/Tài/Quan/Phu Thê/Phúc Đức/Tử Tức`) coverage matrix, Giao Thừa & `E-4b` boundary parity, zero hardcoded Tết-only rules, and strict medical non-prediction (`P13D-01`..`P13D-05`).
- REQ5: Expand major-star depth by activating `MDC-LEVELC-MAJOR/2` to unlock already-approved `P2:thien_phu:phu_the:2` and explicit co-host clauses across all `8` derived major cells, plus pure-`J2` waves across `Mệnh` branch+stem, `Tử Tức`/`Phúc Đức`, `Tài Bạch`/`Quan Lộc`/`Phu Thê` (+ bounded `Tý`/`Ngọ` `DN-EXT`), and the remaining `6` palaces (`P13E-01`..`P13E-08`).
- REQ6: Expand supporting-star depth beyond pure-`J2` via bounded local `J1` `iztro` Q&A (`qa-assistants-excerpt.txt`) & *Phát Vi Luận* (`juan1-fawei-excerpt.txt`) (`~10–18` units post-`MDC-CT13-06-J1/1`), conservative `P2:van_khuc:tai_bach:5..6` fail-closed `家忌` successor assessment, and authorized source-gap inventory (`P13F-01`..`P13F-04`).
- REQ7: Wire Neon AST/evaluator updates (`NEON-P5C-01..05`) and release all `13` Category-C Scope-006 formations post-`MDC-SCOPE009-FORM/1` in `3` clean batches (`FORMATION: 29 -> 42`), verify 4-axis lifecycle & order invariance, and research stretch pure-source classical formations (`42 -> 50`) (`P13G-01`..`P13G-06`).
- REQ8: Fix `releasedSynthesisSections.js:433-489` to bind all `29` (and later `42`) released `P3:formation:*` units (eliminating `19` invisible formations), wire `NHAT_LUC_1_6` & `KHI_SO_VI_1_9` & all `6` core cross-palace reader journeys, align `/api/v3/structural-synthesis` backend/frontend parity, and improve deduplication, contradiction display & deterministic priority ordering without scoring/netting (`P13H-01`..`P13H-05`).
- REQ9: Execute `5` clean 60-card `LEVEL_C` personalization cohorts (`REVISIONS-86..90`, `300` cards across the top `25` `66`-pair families) reducing high-Dice pairs `3,132 -> 1,482` (`-1,650`, `< 1,500`), plus optional Batch 6 (`REVISIONS-91`, next `5` families -> `1,152`) (`P13I-01`..`P13I-06`).
- REQ10: Audit and resolve all `23` `WITHHELD` units and `6` released-but-unservable units with full immutable archival traceability (`P13J-01`..`P13J-04`).
- REQ11: Improve user-visible reading quality by surfacing `SUP_EXP` directly in `v3ChartReadings.js` (within `256 KiB` cap) or Layer 4/11 without click latency, deduplicating `<ChartReadings>` / `<ElevenLayerReadingHub>` / duplicate `<select>` dropdowns, adding clickable jump navigation & evidence status badges on Layers 2 and 5, and verifying leak guards & `axe-core` accessibility (`P13K-01`..`P13K-04`).
- REQ12: Execute full multi-cohort re-evaluation (`dev10k`, `tet624`, `tet168`, `grid1728`, `bench50k`, single final replay on sealed `holdout2.4k` + `holdout3k`), comparable Phase 10/11/12/13 matrix, zero-regression check, blind editorial spot-check, integrated test census, documentation reconciliation, final `b3 guard plan-check`, and campaign exit report (`P13L-01`..`P13L-10`).

---

## Invariants

- INV1: Preserve classical meaning and polarity (favourable and unfavourable side-by-side); never euphemise or suppress sensitive topics (`OD-INTERP-01/02`).
- INV2: Never emit certain medical, mortality, fertility, or dated future-event predictions (`datedEventProblems() === 0`, `RULE_G_CERTAINTY = 0`).
- INV3: Never compute numerical scores, weighted sums, or polarity netting (`scoring: 'NONE'`, `netting: false`, `winner: null`).
- INV4: All star, palace, formation, and journey matching uses canonical identity (`starId`, `palaceId`, `formationId`, `unitId`), never prose parsing (`OD-UX-01`).
- INV5: Never silently blend conflicting classical schools; school disagreements remain visible until explicit Owner adoption.
- INV6: `conditionVi`, `exclusionVi`, `cautionVi`, and `sourceDisclosureVi` remain visible and uncollapsed (`OD-UX-01`); zero raw Hán or internal codes (`check-v3-prose-hygiene.mjs --strict` `offenders = 0`).
- INV7: `/api/released-interpretations/v3/chart` stays `<= 256 KiB` fail-closed (`v3ChartReadings.js:131`); zero bulk embedding of `847` `LEVEL_C` cards; zero whole-card truncation.
- INV8: Zero birth-date/name PII in server logs, error logs, URL query params, or cross-request caches (`logPrivacy.integration.test.mjs`).
- INV9: `AUTHORITY_V2` Two-PR discipline (`Adoption PR A -> Base-Move PR B`), `adoptionPins.v2.json` append-only pins, source-span SHA-256 pins, and `b3-release-policy/3` digest binding are never weakened; `0` `req_*` fabrications.
- INV10: Non-delegable external holds (`Q-BR-01a`, `DN_BOUNDARY_OPEN` 10h, `OD-SUPBR-EXT-01`, `OD-SUP-KV-01`, `OD-SUP-QUANTITY-01`, `B3-ADJ-v1-016`, `GATE-PLATE-NAJ-03`, `GATE-HIST-AUTH-04`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SRC-TB-01`) stay strictly fail-closed.
- INV11: Sealed holdouts (`holdout2.4k`, `holdout3k`) are strictly quarantined from tuning and replayed ONCE at Wave 13L; zero clean placement losses across all `12` palaces and `thanHostPalace`.
- INV12: Historical immutable artifacts, `FD-P57`, `FD-P58`, `FREL-01`, `OD-PP-1` rejections, and retired base cohorts are never overwritten or deleted; all `23` `WITHHELD` records keep `0` `publicContent` unless lawfully promoted by fresh `b3-release-policy/3` review.

---

## Shared contracts

- **`SC-01` Non-Gamed Multi-Tier Coverage Schema (`b3.phase13-coverage-eval/1`):** Strictly separates `TIER_1A` (explicit major), `TIER_1B` (explicit supporting), `TIER_1C` (released formation), `TIER_1` (`1A ∪ 1B ∪ 1C` with mandatory component breakdown), `TIER_2` (derived major), `TIER_3` (`LEVEL_C` supporting), `TIER_4` (structural geometry/synthesis), and independent `thanHostPalace` (`Cung Thân`) across all corpora with deterministic SHA-256 outcome vectors.
- **`SC-02` Scope-009 Bounded Authority Bundle (`AUTHORITY_V2.scope-009.json`):** Enforces verbatim `OWNER-DELEGATION-2026-12-30` registration in `delegatedDecision.js`, distinct-`AGENT_ID` `PRIMARY_ANALYSIS` + `INDEPENDENT_ADVERSARIAL_REVIEW` for the `5` narrow contracts (`MDC-SCOPE009-FORM/1`, `MDC-LEVELC-MAJOR/2`, `MDC-MENH-RULE-E-NONNET/1`, `MDC-P2BR-DN-EXT/1`, `MDC-CT13-06-J1/1`), strict Two-PR separation (`Adoption PR A -> Base-Move PR B`), and explicit fail-closed locks on all `9` external holds.
- **`SC-03` Clean-Slate `:N` + Atomic Retirement Protocol (`CO1-OPPOSING-NONNET` & Successor Cohorts):** Retired `:1` base units remain immutable in historical cohorts; clean-slate `:N` additive units expose coexisting opposing polarities (`scoring: 'NONE'`, `netting: false`, `winner: null`) only with fresh `b3-release-policy/3` approvals and `>= 1` positive + `>= 1` negative `ENGINE_CAST` witness.
- **`SC-04` Canonical Formation Synthesis Catalog Binding (`releasedSynthesisSections.js:433-489`):** Replaces the stale 11-entry `CANONICAL_P3_FORMATION_BINDINGS` hardcode with deterministic catalog-backed binding covering all `29` (and dynamically all `42` post-13G) released `P3:formation:*` units, verifying `publication === 'released'`, `contentDigest` SHA-256, and `sourceAttribution` while failing closed on `WITHHELD` units.
- **`SC-05` Cross-Palace Geometry & `6`-Journey Synthesis DTO (`POST /api/v3/structural-synthesis`):** Additive non-netted fields exposing `NHAT_LUC_1_6`, `KHI_SO_VI_1_9`, and all `6` core reader journeys (`Mệnh–Thân`, `Mệnh–Tài–Quan–Di`, `Phu Thê–Phúc Đức`, `Tài Bạch–Điền Trạch`, `Quan Lộc–Thiên Di`, `Tử Tức–Phúc Đức`) with deterministic deduplication, explicit contradiction display, `D5-S2` zero-borrowing lock, and `datedEventProblems() === 0`.
- **`SC-06` Bounded `SUP_EXP` Pre-Hydration & Unified Reading Hub Contract (`v3ChartReadings.js` ↔ `ElevenLayerReadingHub.jsx`):** Surfaces `SUP_EXP` readings directly in `/api/released-interpretations/v3/chart` (or bounded Layer 4/11 projection) strictly under the `256 KiB` byte ceiling with deterministic fallback, keeping `847` `LEVEL_C` cards lazy, removing duplicate palace `<select>` controls, and preserving `OD-UX-01` disclosures and `axe-core` `0`-violation accessibility.

---

## Wave specifications

- **Wave 13A (`P13A-01`..`P13A-06`, `6` tasks):** Baseline reproduction, `1,683 -> 1,681` drift proof, `TIER_1..4` + `thanHostPalace` schema, sharded `50k`/`100k` benchmark, fresh sealed `3k` 5-way zero-overlap holdout, and frozen Phase 13A baseline & empty-chart inventory.
- **Wave 13B (`P13B-01`..`P13B-08`, `8` tasks):** `OD-DEL-CARBON-PHASE13-01` delegation, paired Carbon High reviews for `5` narrow Scope-009 contracts, explicit lock of `9` external holds, Scope-009 Adoption PR A, and Scope-009 Base-Move PR B.
- **Wave 13C (`P13C-01`..`P13C-06`, `6` tasks):** Empty-chart & `NOT_EVALUABLE` unlocking via `CO1-OPPOSING-NONNET` (`3` palace batches), Mệnh Rule-E `CONTESTED` (`1,295` placements), `tham_lang` `BR_CONTEST` (`739` placements), and marginal-coverage recomputation.
- **Wave 13D (`P13D-01`..`P13D-05`, `5` tasks):** Tết Đinh Mùi 2027 (`624` inputs / `338` groups + `96` controls) priority unlocking, female natal depth, 7-palace matrix, Giao Thừa/`E-4b` end-to-end trace, and mid-campaign checkpoint.
- **Wave 13E (`P13E-01`..`P13E-08`, `8` tasks):** `MDC-LEVELC-MAJOR/2` activation (`P2:thien_phu:phu_the:2` + all `8` derived major cells), `Mệnh` branch+stem pure-`J2` (`2` batches), `Tử Tức`/`Phúc Đức`, `Tài`/`Quan`/`Phu Thê` (+ `DN-EXT`), remaining `6` palaces, and `168`-cell symmetry checkpoint.
- **Wave 13F (`P13F-01`..`P13F-04`, `4` tasks):** Local `J1` `iztro` Q&A & *Phát Vi Luận* research & governed publication (`~10–18` units), conservative `van_khuc:tai_bach:5..6` assessment, and authorized multi-source gap inventory.
- **Wave 13G (`P13G-01`..`P13G-06`, `6` tasks):** `NEON-P5C-01..05` AST/evaluator wiring, `3` Category-C formation batches (`29 -> 42`), 4-axis lifecycle verification, and stretch pure-source formation research (`42 -> 50`).
- **Wave 13H (`P13H-01`..`P13H-05`, `5` tasks):** Fix `releasedSynthesisSections.js:433-489` (`19` invisible formations -> `100%` bound), wire `NHAT_LUC_1_6` & `KHI_SO_VI_1_9`, wire `6` cross-palace journeys, align `/api/v3/structural-synthesis` FE/BE parity, and harden deduplication/contradictions/ordering.
- **Wave 13I (`P13I-01`..`P13I-06`, `6` tasks):** `5` 60-card `LEVEL_C` cohorts (`REVISIONS-86..90`, `300` cards across top `25` `66`-pair families: Dice `3,132 -> 1,482`) + optional Batch 6 `REVISIONS-91` (`1,482 -> 1,152`) & audit.
- **Wave 13J (`P13J-01`..`P13J-04`, `4` tasks):** Complete audit & disposition of all `23` `WITHHELD` units and `6` released-but-unservable units (`0` `WITHHELD` `publicContent`).
- **Wave 13K (`P13K-01`..`P13K-04`, `4` tasks):** `SUP_EXP` direct surfacing (`<= 256 KiB` cap), `<ChartReadings>`/`<ElevenLayerReadingHub>` & `<select>` deduplication, Layer 2/5 jump navigation & badges, and leak/payload/`axe-core` audit.
- **Wave 13L (`P13L-01`..`P13L-10`, `10` tasks):** Full multi-cohort re-evaluation (`dev10k`, `tet624`, `tet168`, `grid1728`, `bench50k`), single final replay on sealed `holdout2.4k` + `holdout3k`, Tết 2027 final report, Phase 10/11/12/13 matrix, zero-regression proof, blind editorial spot-check, integrated census, docs sync, `b3 guard plan-check`, and exit report.

---

## Tasks

#### Wave 13A — Baseline Reproduction, Drift Proof, Coverage Tiers & Sharded Benchmarks (`6` tasks)

### P13A-01: Reproduce Phase 10 dev-10k, 2.4k holdout ref, Tết 2027 624/338, Tết 168 & pinned 1,728 grid on `78bac5be`
- depends_on: []
- reqs: REQ1, INV11
- scope: scripts/evaluation/evaluatePhase13A.mjs, docs/engineering/release-preparation/phase13a-baseline/phase13a-repro.v1.json, backend/test/phase13aBaselineMeasurement.test.mjs
- watched_paths: scripts/evaluation/evaluatePhase10H.mjs, docs/engineering/release-preparation/phase10h-final-evaluation/phase10h-holdout-and-dev-eval.v1.json, backend/src/knowledge/v3Release/v3-release.v1.json
- interfaces:
  - Produces: deterministic post-Phase-12 live baseline snapshots on dev10k (140,000 slots), tet624 (338 groups + 96 controls), tet168 (2,352 slots), and grid1728 (24,192 slots) plus SHA-256 verification of frozen Phase 10H holdout manifest without touching holdout rows
  - Consumes: canonical v3-release.v1.json at 78bac5be (eabbe5bd...) and frozen Phase 10A/10H corpus manifests
- acceptance_criteria:
  - AC1: Reproduces frozen Phase 10H dev-10k and Tết 2027 reference digests (`0` drift against `phase10a-diagnosis.v1.json` and `phase10a-tet2027-baseline.v1.json`) and records exact live `78bac5be` counts across `dev10k`, `tet624`, `tet168`, and `grid1728`.
  - AC2: Verifies Phase 10 `2.4k` holdout manifest SHA-256 (`bf150406...`) strictly read-only without executing or inspecting individual holdout rows.
- verification: node scripts/evaluation/evaluatePhase13A.mjs --repro --check && node --test backend/test/phase13aBaselineMeasurement.test.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `EXECUTION_READY | PARALLEL_SAFE (W13A)` · Size: `M`
- Current state: Phase 11/12 metrics exist only on `tet168` and `grid1728`; post-Phase-12 `dev10k` and `tet624` (338-group) baselines are not yet frozen.
- Domain gap: `G13-01`, `G13-06` (no unified post-Phase-12 baseline across all 5 historical corpora).
- Evidence: `CURRENT_STATUS.md` (`78bac5be`), `PHASE10H_FINAL_EVALUATION_REPORT.md` (`0b0e8a86`).
- Expected chart-level impact: Establishes zero-drift paired denominator for all Waves 13C–13L (`0` live chart mutations).
- Authority requirements: None (`0` new authority keys; read-only evaluation).
- Independent review requirements: `b3-reviewer` code & determinism check.
- Exit conditions: `--check` exits `0` with exact LF SHA-256 digests and `0` holdout contamination.
- PR & merge evidence: `[Anti1] Phase 13A: Baseline repro, 1683->1681 drift proof, coverage tiers & sealed 3k holdout` (Wave 13A PR).

### P13A-02: Prove `1,683 -> 1,681` zero-regression measurement drift on pinned `1,728`-chart grid
- depends_on: [P13A-01]
- reqs: REQ1, INV11
- scope: scripts/evaluation/diagnoseGrid1728Drift.mjs, docs/engineering/release-preparation/phase13a-baseline/grid1728-drift-proof.v1.json, docs/engineering/release-preparation/phase13a-baseline/GRID1728_DRIFT_PROOF.md
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json, docs/planning/CURRENT_STATUS.md
- interfaces:
  - Produces: exact git-historical paired replay of 402c9274 (Phase 11) vs 78bac5be (Phase 12) across gender=1, gender=-1, and alternating-gender 1,728 grids isolating the exact 2-chart delta
  - Consumes: P13A-01 pinned grid1728 manifest and git commits 402c9274 and 78bac5be
- acceptance_criteria:
  - AC1: Replays `402c9274` vs `78bac5be` on identical pinned `grid1728` parameters and attributes `100%` of the `1,683 -> 1,681` discrepancy to exact parameterization (`gender` alternation vs fixed `gender=1` or `undetermined=false` vs `availability==='released'`) or exact per-chart unit transitions (`0` unexplained charts).
  - AC2: Proves `0` true clean placement regressions between Phase 11 and Phase 12 (or logs any verified defect as a P0 fix before Wave 13C).
- verification: node scripts/evaluation/diagnoseGrid1728Drift.mjs --check && npm run docs:links
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13A-01) | W13A` · Size: `S`
- Current state: `CURRENT_STATUS.md` reports `1,683/1,728` in Phase 11B vs `1,681/1,728` in Phase 12B/12C under differing grid scripts.
- Domain gap: `G13-06` (measurement drift ambiguity undermines zero-regression trust).
- Evidence: `docs/planning/CURRENT_STATUS.md` Phase 11 vs Phase 12 live metrics.
- Expected chart-level impact: Eliminates ad-hoc grid parameterization drift for all future waves (`0` live chart mutations).
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` independent verification of paired delta table.
- Exit conditions: `GRID1728_DRIFT_PROOF.md` + JSON digest checked with `0` unexplained charts.
- PR & merge evidence: Bundled in Wave 13A PR (`[Anti1] Phase 13A`).

### P13A-03: Implement non-gamed `TIER_1`–`TIER_4` meaningful palace coverage + separate `thanHostPalace` metric
- depends_on: [P13A-01]
- reqs: REQ1, INV3, INV4
- scope: scripts/evaluation/phase13CoverageMetrics.mjs, backend/test/phase13aBaselineMeasurement.test.mjs
- watched_paths: backend/src/knowledge/v3Release/v3Runtime.js, backend/src/knowledge/v3Release/v3ChartReadings.js, backend/src/engine/palaceCatalog.js
- interfaces:
  - Produces: SC-01 pure evaluator computing TIER_1A, TIER_1B, TIER_1C, TIER_1 (decomposed), TIER_2, TIER_3, TIER_4, and independent thanHostPalace per chart and palace
  - Consumes: P13A-01 runtime harness and canonical palaceCatalog.js
- acceptance_criteria:
  - AC1: Implements exact `SC-01` tier separation proving `TIER_3` (`LEVEL_C`) and `TIER_4` (geometry) can never inflate `TIER_1` (`1A ∪ 1B ∪ 1C`) or unlock empty charts; every `TIER_1` aggregate emits its exact `1A/1B/1C` components.
  - AC2: Tracks `thanHostPalace` (`Cung Thân`) independently across all `6` `Thân cư` palaces with unit tests covering VCD, dual-major, `undetermined: true` peers, and `BOUNDARY_UNCERTAIN` dates.
- verification: node --test backend/test/phase13aBaselineMeasurement.test.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13A-01) | W13A` · Size: `M`
- Current state: Prior evaluators measure only major-star placements and lack explicit `TIER_1A/1B/1C/2/3/4` and `thanHostPalace` separation.
- Domain gap: `G13-01`, `G13-06` (no anti-gaming multi-tier palace coverage standard).
- Evidence: `docs/planning/PHASE_13_CHART_COVERAGE_MATRIX.md` §1.
- Expected chart-level impact: Enables truthful tracking of major, supporting, formation, derived, synthesis, and `Cung Thân` progress.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` check on anti-gaming invariants.
- Exit conditions: All unit tests pass proving zero cross-tier inflation.
- PR & merge evidence: Bundled in Wave 13A PR (`[Anti1] Phase 13A`).

### P13A-04: Build sharded resumable `50,000`-chart (stretch `100,000`) benchmark runner
- depends_on: [P13A-03]
- reqs: REQ1, INV8, INV11
- scope: scripts/evaluation/runPhase13Benchmark50k.mjs, scripts/evaluation/phase13BenchmarkWorker.mjs, docs/engineering/release-preparation/phase13a-baseline/phase13-bench50k-manifest.v1.json
- watched_paths: scripts/evaluation/phase13CoverageMetrics.mjs, backend/scripts/runTests.mjs
- interfaces:
  - Produces: deterministic seeded 50,000-chart (configurable --size 100000) stratified corpus manifest and sharded resumable worker-pool runner with per-shard SHA-256 checkpoints
  - Consumes: P13A-03 phase13CoverageMetrics.mjs and frozen Phase 8/9/10/Tet manifests for zero-overlap filtering
- acceptance_criteria:
  - AC1: Generates deterministic `50,000`-chart stratified manifest (`1900..2199`, `144/144` layouts, `288/288` layout×gender, leap/Tết/Lập Xuân strata) with `0` overlap against Phase 10 `2.4k` holdout and Phase 13 `3k` holdout.
  - AC2: Supports `--shards`, `--workers`, `--resume`, and `--check`, verifying bit-identical merged digest between uninterrupted and resumed runs (`0` PII logged).
- verification: node scripts/evaluation/runPhase13Benchmark50k.mjs --smoke-shards 2 --resume-test && node --test backend/test/phase13aBaselineMeasurement.test.mjs
- Priority: `P1` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13A-03) | W13A` · Size: `M`
- Current state: Largest existing evaluation corpus is `10,000` charts (`dev10k`), which has low statistical power for rare formations and edge seats.
- Domain gap: `G13-06` (need high-power sharded benchmark for Phase 13 rare-formation and multi-tier telemetry).
- Evidence: `docs/planning/PHASE_13_CHART_COVERAGE_MATRIX.md` §3.
- Expected chart-level impact: Provides `700,000` major-placement (`1.4M` stretch) telemetry with deterministic resumability.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-performance-reviewer` worker memory & determinism check.
- Exit conditions: Smoke-shard resume test passes with identical merged SHA-256; manifest committed LF-only.
- PR & merge evidence: Bundled in Wave 13A PR (`[Anti1] Phase 13A`).

### P13A-05: Generate & freeze fresh sealed Phase 13 `3,000`-chart 5-way zero-overlap holdout manifest
- depends_on: [P13A-04]
- reqs: REQ1, INV11
- scope: scripts/evaluation/generatePhase13Holdout3k.mjs, docs/engineering/release-preparation/phase13a-baseline/phase13a-holdout3k-manifest.v1.json
- watched_paths: docs/engineering/release-preparation/phase10a-baseline-and-tet2027/phase10a-holdout-manifest.v1.json, docs/engineering/release-preparation/phase13a-baseline/phase13-bench50k-manifest.v1.json
- interfaces:
  - Produces: hash-committed sealed 3,000-chart Phase 13 holdout manifest (SEALED_FOR_PHASE_13L_ONLY) proving strict 5-way zero normalized-group overlap without exposing individual holdout inputs in docs
  - Consumes: Phase 8 10k, Phase 9 2.4k holdout, Phase 10 2.4k holdout, Tet 2027 624+96 & curated witnesses, and P13A-04 bench50k manifest
- acceptance_criteria:
  - AC1: Verifies `overlapWithPhase8 === 0`, `overlapWithPhase9Holdout === 0`, `overlapWithPhase10Holdout === 0`, `overlapWithTet2027AndWitnesses === 0`, and `overlapWithBench50k === 0` across all `3,000` charts (`144/144` layouts, `288/288` layout×gender).
  - AC2: Commits seed commitment, `holdoutRowsDigest`, strata counts, and `manifestSha256` with `0` individual holdout rows serialized in public reports; locked until Wave 13L (`P13L-03`).
- verification: node scripts/evaluation/generatePhase13Holdout3k.mjs --check && node --test backend/test/phase13aBaselineMeasurement.test.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13A-04) | W13A` · Size: `S`
- Current state: Phase 10 `2.4k` holdout was consumed in Phase 10H; Phase 13 requires a fresh uncontaminated sealed holdout before any Wave 13B–13K edits.
- Domain gap: `G13-06` (statistical validity gate for Phase 13 exit).
- Evidence: `docs/planning/PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md` §1.
- Expected chart-level impact: Guarantees unbiased 95% cluster-CI inference across `42,000` unseen major placements in Wave 13L.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` anti-contamination & 5-way zero-overlap proof review.
- Exit conditions: `--check` exits `0` with all 5 overlap counters strictly `0`.
- PR & merge evidence: Bundled in Wave 13A PR (`[Anti1] Phase 13A`).

### P13A-06: Freeze Phase 13A baseline & empty-chart / `NOT_EVALUABLE` root-cause inventory
- depends_on: [P13A-02, P13A-04, P13A-05]
- reqs: REQ1, INV11
- scope: docs/engineering/release-preparation/phase13a-baseline/PHASE13A_BASELINE_AND_GAP_REPORT.md, docs/engineering/release-preparation/phase13a-baseline/phase13a-empty-and-unknown-inventory.v1.json
- watched_paths: scripts/evaluation/evaluatePhase13A.mjs, scripts/evaluation/runPhase13Benchmark50k.mjs
- interfaces:
  - Produces: frozen Phase 13A baseline report on 78bac5be covering dev10k, tet624, tet168, grid1728, and bench50k plus ranked empty-chart and NOT_EVALUABLE root-cause table feeding Waves 13B–13E
  - Consumes: P13A-01..P13A-05 outputs
- acceptance_criteria:
  - AC1: Reconciles `100%` of `dev10k` (`140,000` slots) and `bench50k` (`700,000` slots) across `TIER_1A/1B/1C/2/3/4` and `thanHostPalace` with `0` unexplained outcomes and exact counts for `CO1-OPPOSING-NONNET`, Mệnh Rule-E, and `tham_lang` `BR_CONTEST`.
  - AC2: Ranks every remaining empty chart on `dev10k` and `tet624` by root cause and distinct-chart leverage without touching `holdout2.4k` or `holdout3k`.
- verification: node scripts/evaluation/evaluatePhase13A.mjs --check && npm run docs:links
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13A-02, P13A-04, P13A-05) | W13A` · Size: `M`
- Current state: Empty-chart and `NOT_EVALUABLE` rankings reflect Phase 10C/10H (`0b0e8a86`), predating `+129` Phase 11–12 released units.
- Domain gap: `G13-01` (waves 13C–13E need post-Phase-12 marginal-ROI rankings).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §2.
- Expected chart-level impact: Directs Waves 13C–13E to the exact highest-leverage empty-chart and `NOT_EVALUABLE` cohorts.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` reconciliation check (`0` unexplained slots).
- Exit conditions: Frozen baseline JSON + MD committed LF-only; `docs:links` exits `0`.
- PR & merge evidence: Final commit in Wave 13A PR (`[Anti1] Phase 13A`, merged before Wave 13C–13K content PRs).

---

#### Wave 13B — Scope-009 Owner Delegation, Paired Carbon High Reviews & Two-PR `AUTHORITY_V2` Activation (`8` tasks)

### P13B-01: Record Owner delegation `OD-DEL-CARBON-PHASE13-01` (`OWNER-DELEGATION-2026-12-30`) in Issue `#1149` & `delegatedDecision.js`
- depends_on: []
- reqs: REQ2, INV9, INV10
- scope: docs/planning/adoption/OD-DEL-CARBON-PHASE13-01.decision.md, backend/src/knowledge/semantics/domainContracts/delegatedDecision.js, backend/test/domainContractsUnit.test.mjs
- watched_paths: docs/planning/adoption/OD-DEL-CARBON-PHASE10-01.decision.md, backend/src/knowledge/semantics/domainContracts/authorityV2.js
- interfaces:
  - Produces: verbatim registered OWNER-DELEGATION-2026-12-30 instruction in delegatedDecision.js and OD-DEL-CARBON-PHASE13-01.decision.md referencing real GitHub Issue #1149 comment permalink
  - Consumes: explicit Owner delegation comment on Issue #1149
- acceptance_criteria:
  - AC1: Quotes the real Owner Issue `#1149` comment verbatim in `DELEGATION_INSTRUCTIONS` (`OWNER-DELEGATION-2026-12-30`) with exact scope limited to the `5` Scope-009 contracts and explicit exclusion of all `9` non-delegable external holds (`0` fabricated comments).
  - AC2: Existing `DELEGATION_INSTRUCTIONS` (`2026-11-09` through `2026-12-29`) stay byte-identical; `domainContractsUnit.test.mjs` passes with `0` regressions.
- verification: node --test backend/test/domainContractsUnit.test.mjs && npm run docs:links
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `OWNER_DELEGATION_COMMENT_REQUIRED (Issue #1149) | W13B` · Size: `S`
- Current state: `delegatedDecision.js` ends at `OWNER-DELEGATION-2026-12-29` (Phase 10 Scope-008).
- Domain gap: `G13-01`..`G13-04` (Scope-009 requires bounded Phase 13 delegation record).
- Evidence: `backend/src/knowledge/semantics/domainContracts/delegatedDecision.js:27-57`.
- Expected chart-level impact: Governance foundation (`0` direct chart changes until `P13B-08` + Waves 13C–13G).
- Authority requirements: Real Owner written instruction permalink on Issue `#1149`.
- Independent review requirements: `b3-security-reviewer` verification of verbatim Owner quote & non-delegable exclusions.
- Exit conditions: `delegatedDecision.js` & `OD-DEL-CARBON-PHASE13-01.decision.md` ready for Scope-009 Adoption PR A.
- PR & merge evidence: Included in Scope-009 Adoption PR A (`P13B-07`).

### P13B-02: Paired Carbon High primary + adversarial review for `MDC-SCOPE009-FORM/1` (Category-C formations)
- depends_on: [P13A-06, P13B-01]
- reqs: REQ2, INV1, INV3, INV5, INV9, INV12
- scope: docs/planning/adoption/contracts-2026-12-30/DECISION_CONTRACT_SCOPE009_FORM_V1.md, docs/planning/adoption/contracts-2026-12-30/scope009-form-decisions.v1.json, docs/planning/adoption/records-2026-12-30/PHASE13-SCOPE009-FORM.primary-analysis.md, docs/planning/adoption/records-2026-12-30/PHASE13-SCOPE009-FORM.adversarial-review.md, docs/planning/adoption/v2/SCOPE009-FORM.ai-delegated.v2.json
- watched_paths: docs/planning/adoption/contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md, backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js
- interfaces:
  - Produces: audited MDC-SCOPE009-FORM/1 contract, JSON spec, paired distinct-AGENT_ID primary & adversarial Carbon High analyses, and delegated v2 record for the 13 Category-C formations
  - Consumes: P13A-06 baseline, P13B-01 delegation, existing Phase 5C Scope-006 v2 decision delta
- acceptance_criteria:
  - AC1: Adjudicates `OD-S6-HOIHOP-01`, `OD-S6-PREFACE-BREAKERS-01`, `OD-S6-BARE-LOC-01`, `OD-S6-MULTI-SCHOOL-CONTESTED-01`, and `OD-S6-COMBO19-ANCHOR-01` across all `13` Category-C formations with explicit counterexamples, keeping `CONV-CHIEU-ZONE`/`CONV-HOP-CHIEU-ZONE` unapproved, breaking `undefined_set` clauses fail-closed, `D-5` borrowing blocked, and `FD-P57`/`FD-P58`/`FREL-01` immutable.
  - AC2: Primary and adversarial reviews come from two distinct `gemini-4-carbon-high` sessions (`AGENT_ID` `/^a[0-9a-f]{16}$/`) with exact LF SHA-256 hashes and zero placeholder tokens.
- verification: node --test backend/test/domainContractsUnit.test.mjs && npm run docs:links
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13A-06, P13B-01) | PARALLEL_SAFE (W13B)` · Size: `M`
- Current state: `15/15` Cat-B formations are released; all `13` Cat-C Scope-006 formations remain blocked awaiting bounded rulings.
- Domain gap: `G13-04` (`FORMATION` stuck at `29` despite `13` researched Cat-C candidates).
- Evidence: `docs/planning/adoption/contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md`.
- Expected chart-level impact: Governance unblock enabling `FORMATION: 29 -> 42` in Wave 13G (`0` automatic releases).
- Authority requirements: `OD-DEL-CARBON-PHASE13-01` + paired `gemini-4-carbon-high` sessions.
- Independent review requirements: Distinct-session `gemini-4-carbon-high` `INDEPENDENT_ADVERSARIAL_REVIEW`.
- Exit conditions: Validated `SCOPE009-FORM.ai-delegated.v2.json` with `0` `delegatedRecordProblems`.
- PR & merge evidence: Included in Scope-009 Adoption PR A (`P13B-07`).

### P13B-03: Paired Carbon High primary + adversarial review for `MDC-LEVELC-MAJOR/2` (`8` derived major cells)
- depends_on: [P13A-06, P13B-01]
- reqs: REQ2, INV1, INV6, INV9, INV10
- scope: docs/planning/adoption/contracts-2026-12-30/DECISION_CONTRACT_LEVELC_MAJOR_V2.md, docs/planning/adoption/contracts-2026-12-30/levelc-major-decisions.v2.json, docs/planning/adoption/records-2026-12-30/PHASE13-LEVELC-MAJOR2.primary-analysis.md, docs/planning/adoption/records-2026-12-30/PHASE13-LEVELC-MAJOR2.adversarial-review.md, docs/planning/adoption/v2/MAJ-LEVELC-V2.ai-delegated.v2.json
- watched_paths: docs/planning/adoption/contracts-2026-12-07/DECISION_CONTRACT_LEVELC_MAJOR.md, docs/planning/adoption/v2/SUP-LEVELC-V2.ai-delegated.v2.json
- interfaces:
  - Produces: audited MDC-LEVELC-MAJOR/2 contract authorizing derived_fallback on the 8 derived major cells strictly when explicitResults.every(r => r.conventionFree && r.result === 'DOES_NOT_APPLY')
  - Consumes: P13A-06 baseline, P13B-01 delegation, proven MDC-LEVELC/2 supporting precedent
- acceptance_criteria:
  - AC1: Explicitly forbids `derived_fallback` on `EXCLUDED`, `undetermined`, or `not_evaluable`, keeps `formation_peer` non-suppressing, preserves `0` *Tân Biên* prose (`OD-SRC-TB-01`), and requires concise complement revision on any `:1` derived major card sharing a cell with explicit co-host clauses (e.g., `P2:thien_phu:phu_the:2`).
  - AC2: Paired distinct-`AGENT_ID` `gemini-4-carbon-high` analyses attached with verified LF SHA-256 hashes and `0` placeholder tokens.
- verification: node --test backend/test/domainContractsUnit.test.mjs && npm run docs:links
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13A-06, P13B-01) | PARALLEL_SAFE (W13B)` · Size: `M`
- Current state: PR `#1188` F1 guard blocks `MDC-LEVELC-MAJOR` fallback, holding already-approved `P2:thien_phu:phu_the:2` `WITHHELD` and blocking explicit co-hosts across all `8` derived major cells.
- Domain gap: `G13-02` (`8` derived major cells locked out of explicit co-host enrichment).
- Evidence: `backend/src/knowledge/v3Release/majorCompletionCohorts.js:68-174`.
- Expected chart-level impact: Enables explicit classical co-host readings on `8` major cells (`~6,577` dev-10k placements) without losing `DOES_NOT_APPLY` fallback.
- Authority requirements: `OD-DEL-CARBON-PHASE13-01` + paired `gemini-4-carbon-high` sessions.
- Independent review requirements: Distinct-session `gemini-4-carbon-high` `INDEPENDENT_ADVERSARIAL_REVIEW`.
- Exit conditions: Validated `MAJ-LEVELC-V2.ai-delegated.v2.json` with `0` `delegatedRecordProblems`.
- PR & merge evidence: Included in Scope-009 Adoption PR A (`P13B-07`).

### P13B-04: Paired Carbon High primary + adversarial review for `MDC-MENH-RULE-E-NONNET/1` (Mệnh Rule-E `1,295` placements)
- depends_on: [P13A-06, P13B-01]
- reqs: REQ2, INV1, INV3, INV5, INV9, INV12
- scope: docs/planning/adoption/contracts-2026-12-30/DECISION_CONTRACT_MENH_RULE_E_NONNET_V1.md, docs/planning/adoption/contracts-2026-12-30/menh-rule-e-nonnet-decisions.v1.json, docs/planning/adoption/records-2026-12-30/PHASE13-MENH-RULE-E.primary-analysis.md, docs/planning/adoption/records-2026-12-30/PHASE13-MENH-RULE-E.adversarial-review.md, docs/planning/adoption/v2/MENH-RULE-E-NONNET.ai-delegated.v2.json
- watched_paths: docs/planning/adoption/contracts-2026-12-29/DECISION_CONTRACT_CO1_NONNET_V1.md, backend/src/knowledge/v3Release/v3Runtime.js
- interfaces:
  - Produces: audited MDC-MENH-RULE-E-NONNET/1 contract authorizing non-netted side-by-side serving of Mệnh Rule-E CONTESTED readings (P2M3:pha_quan:menh:25..28 and M3:menh:that_sat:02)
  - Consumes: P13A-06 Mệnh Rule-E witness trace, P13B-01 delegation, MDC-CO1-NONNET/1 precedent
- acceptance_criteria:
  - AC1: Strictly enforces `scoring: 'NONE'`, `netting: false`, `winner: null`, side-by-side disclosure of competing classical clauses, and `0` mutation to Mệnh `D8A-SOLO` isolation or `OD-PP-1` rejected units (`pha_quan:menh:{04a,05,07,12,14}`).
  - AC2: Paired distinct-`AGENT_ID` `gemini-4-carbon-high` analyses include positive, negative, and near-miss Mệnh witnesses (`that_sat:19` vs `that_sat:02`, `pha_quan:25..28`).
- verification: node --test backend/test/domainContractsUnit.test.mjs && npm run docs:links
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13A-06, P13B-01) | PARALLEL_SAFE (W13B)` · Size: `M`
- Current state: `4` released `pha_quan:menh:25..28` units and `1` released `that_sat:02` unit serve `0` charts due to Mệnh Rule-E `CONTESTED` lock (`1,295` Mệnh placements).
- Domain gap: `G13-01` (largest single Mệnh `SERVED` deficit & peer blocker).
- Evidence: `PHASE10C_PREDICATE_OPERAND_HARDENING_REPORT.md` §4.1 (`704` Rule-E peer collisions + `not_evaluable` placements).
- Expected chart-level impact: Unlocks up to `1,295` Mệnh placements and `5/6` released-but-unservable units in Wave 13C (`P13C-04`).
- Authority requirements: `OD-DEL-CARBON-PHASE13-01` + paired `gemini-4-carbon-high` sessions.
- Independent review requirements: Distinct-session `gemini-4-carbon-high` `INDEPENDENT_ADVERSARIAL_REVIEW`.
- Exit conditions: Validated `MENH-RULE-E-NONNET.ai-delegated.v2.json` with `0` `delegatedRecordProblems`.
- PR & merge evidence: Included in Scope-009 Adoption PR A (`P13B-07`).

### P13B-05: Paired Carbon High primary + adversarial review for `MDC-P2BR-DN-EXT/1` (`Tý`/`Ngọ` anchors only)
- depends_on: [P13A-06, P13B-01]
- reqs: REQ2, INV5, INV9, INV10
- scope: docs/planning/adoption/contracts-2026-12-30/DECISION_CONTRACT_P2BR_DN_EXT_V1.md, docs/planning/adoption/contracts-2026-12-30/p2br-dn-ext-decisions.v1.json, docs/planning/adoption/records-2026-12-30/PHASE13-P2BR-DN-EXT.primary-analysis.md, docs/planning/adoption/records-2026-12-30/PHASE13-P2BR-DN-EXT.adversarial-review.md, docs/planning/adoption/v2/P2BR-DN-EXT.ai-delegated.v2.json
- watched_paths: backend/src/knowledge/semantics/interpretationV3/p2Encoding.js, docs/planning/adoption/contracts-2026-12-29/PHASE10_SCOPE008_DECISION_REGISTER.md
- interfaces:
  - Produces: audited MDC-P2BR-DN-EXT/1 contract strictly bounded to explicit Tý(1)/Ngọ(7) anchors (or honest DEFER if adversarial review finds overlap with DN_BOUNDARY_OPEN)
  - Consumes: P13A-06 baseline, P13B-01 delegation, DN-AGREE/1 boundary proof
- acceptance_criteria:
  - AC1: Explicitly guarantees ALL `10` intermediate hours (`2,3,4,5,6,8,9,10,11,12`) remain strictly `UNRESOLVED` (`DN_BOUNDARY_OPEN`) and `DN_GRADE_DISAGREE` stays fail-closed; permits `Tý`/`Ngọ` anchor extensions ONLY where primary `J2` text explicitly specifies `Tý`/`Ngọ` day/night seats.
  - AC2: Paired distinct-`AGENT_ID` `gemini-4-carbon-high` analyses preserve dissent and permit honest `DEFER` if evidence is insufficient.
- verification: node --test backend/test/domainContractsUnit.test.mjs && npm run docs:links
- Priority: `P1` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13A-06, P13B-01) | PARALLEL_SAFE (W13B)` · Size: `S`
- Current state: `DN-AGREE/1` handles `Tý`/`Ngọ` on existing cells, while additional `Tý`/`Ngọ` explicit branch clauses in `Tài Bạch`/`Quan Lộc`/`Phu Thê` lack explicit `P2BR-DN-EXT` authorization.
- Domain gap: `G13-02` (narrow unambiguous `Tý`/`Ngọ` Thái Dương/Thái Âm clauses).
- Evidence: `PHASE10C_PREDICATE_OPERAND_HARDENING_REPORT.md` §3.2 (`DN-AGREE/1` 12-branch audit).
- Expected chart-level impact: Safely unlocks unambiguous `Tý`/`Ngọ` placements (~`1/6` of Thái Dương/Thái Âm charts) without weakening `DN_BOUNDARY_OPEN`.
- Authority requirements: `OD-DEL-CARBON-PHASE13-01` + paired `gemini-4-carbon-high` sessions.
- Independent review requirements: Distinct-session `gemini-4-carbon-high` `INDEPENDENT_ADVERSARIAL_REVIEW`.
- Exit conditions: Validated `P2BR-DN-EXT.ai-delegated.v2.json` (or honest `DEFER` record) with `0` `delegatedRecordProblems`.
- PR & merge evidence: Included in Scope-009 Adoption PR A (`P13B-07`).

### P13B-06: Paired Carbon High review for `MDC-CT13-06-J1/1` (local `J1` excerpts) & explicit lock of `9` non-delegable external holds
- depends_on: [P13A-06, P13B-01]
- reqs: REQ2, INV9, INV10, INV12
- scope: docs/planning/adoption/contracts-2026-12-30/DECISION_CONTRACT_CT13_06_J1_V1.md, docs/planning/adoption/contracts-2026-12-30/ct13-06-j1-decisions.v1.json, docs/planning/adoption/contracts-2026-12-30/PHASE13_SCOPE009_DECISION_REGISTER.md, docs/planning/adoption/records-2026-12-30/PHASE13-CT13-06-J1.primary-analysis.md, docs/planning/adoption/records-2026-12-30/PHASE13-CT13-06-J1.adversarial-review.md, docs/planning/adoption/v2/CT13-06-J1.ai-delegated.v2.json
- watched_paths: docs/knowledge/research/knowledge-first-batch-9/qa-assistants-excerpt.txt, docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt
- interfaces:
  - Produces: audited MDC-CT13-06-J1/1 contract strictly scoped to SHA-256-pinned local qa-assistants-excerpt.txt and juan1-fawei-excerpt.txt plus canonical Scope-009 register locking all 9 non-delegable external holds
  - Consumes: P13A-06 baseline, P13B-01 delegation, local J1 excerpt SHA-256 pins
- acceptance_criteria:
  - AC1: Authorizes bounded `J1` P2 encoding strictly on locally present `qa-assistants-excerpt.txt` and `juan1-fawei-excerpt.txt`, explicitly keeping locally absent `J1 問天梁` (`that_sat:dien_trach`, `tham_lang:tat_ach`, `thien_luong:tat_ach`) BLOCKED (`J1_THIEN_LUONG_QA_MISSING_LOCALLY`).
  - AC2: `PHASE13_SCOPE009_DECISION_REGISTER.md` explicitly locks all `9` non-delegable external holds (`Q-BR-01a`, `DN_BOUNDARY_OPEN` 10h, `OD-SUPBR-EXT-01`, `OD-SUP-KV-01`, `OD-SUP-QUANTITY-01`, `B3-ADJ-v1-016`, `GATE-PLATE-NAJ-03`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SRC-TB-01`) as `OUT_OF_SCOPE_PRESERVED`.
- verification: node --test backend/test/domainContractsUnit.test.mjs && npm run docs:links
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13A-06, P13B-01) | PARALLEL_SAFE (W13B)` · Size: `M`
- Current state: `qa-assistants-excerpt.txt` and `juan1-fawei-excerpt.txt` exist locally in `knowledge-first-batch-9/` but have no active `MDC-CT13-06-J1/1` contract.
- Domain gap: `G13-03` (`SUP_EXP` exhausted pure-`J2` in Phase 12C).
- Evidence: `PHASE10D_MULTISOURCE_AND_SUPPORTING_AUDIT.md` §1 Class (a) #2.
- Expected chart-level impact: Unblocks `~10–18` source-grounded supporting explicit units in Wave 13F without weakening external holds.
- Authority requirements: `OD-DEL-CARBON-PHASE13-01` + paired `gemini-4-carbon-high` sessions.
- Independent review requirements: Distinct-session `gemini-4-carbon-high` `INDEPENDENT_ADVERSARIAL_REVIEW`.
- Exit conditions: Validated `CT13-06-J1.ai-delegated.v2.json` & register with `0` `delegatedRecordProblems`.
- PR & merge evidence: Included in Scope-009 Adoption PR A (`P13B-07`).

### P13B-07: Scope-009 Adoption PR A (`AUTHORITY_V2.scope-009.json`, `adoptionPins.v2.json`, zero base move)
- depends_on: [P13B-01, P13B-02, P13B-03, P13B-04, P13B-05, P13B-06]
- reqs: REQ2, INV9, INV10, INV12
- scope: docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json, backend/src/knowledge/semantics/domainContracts/contracts.js, backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json, backend/src/knowledge/semantics/domainContracts/authorityV2.js, backend/test/domainContractsUnit.test.mjs
- watched_paths: backend/src/knowledge/v3Release/v3Runtime.js, docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json
- interfaces:
  - Produces: append-only AUTHORITY_V2.scope-009.json and adoptionPins.v2.json for the approved Scope-009 subset only, keeping V3_DOMAIN_AUTHORITY_V2_BASE unchanged at a4d1dd91
  - Consumes: P13B-01..P13B-06 audited contracts, specs, and delegated records
- acceptance_criteria:
  - AC1: Registers ONLY the subset approved by paired Carbon High reviews (`0` automatic releases, `0` runtime activation, `V3_DOMAIN_AUTHORITY_V2_BASE` untouched at `a4d1dd91`), preserving append-only `adoptionPins.v2.json` and immutable `scope-001..008` records.
  - AC2: `npm run verify:authority-contract` and `domainContractsUnit.test.mjs` PASS; all `9` non-delegable external holds remain closed.
- verification: npm run verify:authority-contract && node --test backend/test/domainContractsUnit.test.mjs && npm run docs:links
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13B-01..06) | SINGLE_WRITER_AUTHORITY (PR A)` · Size: `M`
- Current state: `AUTHORITY_V2` ends at `AUTHORITY_V2.scope-008.json` (`74` active keys).
- Domain gap: `G13-01`..`G13-04` (Two-PR adoption step A required before runtime activation).
- Evidence: Phase 10B precedent PR `#1184` (`a4d1dd91`).
- Expected chart-level impact: `0` live chart change on PR A merge (strict Two-PR governance invariant).
- Authority requirements: Merged `OD-DEL-CARBON-PHASE13-01` + `0` `delegatedRecordProblems`.
- Independent review requirements: `b3-security-reviewer` + `b3-architecture-reviewer` audit of exact bytes, digests, and ancestry.
- Exit conditions: Scope-009 Adoption PR A merged cleanly to `origin/main` (recording exact merge SHA for `P13B-08`).
- PR & merge evidence: `[Anti1] Phase 13B (PR A): Scope-009 Adoption — AUTHORITY_V2.scope-009.json & append-only pins`.

### P13B-08: Scope-009 Base-Move PR B (advance `v3Runtime.js` `V3_DOMAIN_AUTHORITY_V2_BASE`)
- depends_on: [P13B-07]
- reqs: REQ2, INV9, INV10, INV11
- scope: backend/src/knowledge/v3Release/v3Runtime.js, backend/test/wave16CalendarAndRuntimeIntegration.test.mjs, backend/test/v3RuntimeSelection.test.mjs, docs/engineering/release-preparation/phase13b-scope009-activation/PHASE13B_SCOPE009_ACTIVATION_REPORT.md
- watched_paths: backend/src/knowledge/semantics/domainContracts/authorityV2.js, docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json
- interfaces:
  - Produces: active Scope-009 authority keys on V3_DOMAIN_AUTHORITY_V2_BASE pinned to P13B-07 merge SHA, with before/after allowed-vs-denied key proof and zero automatic V3 releases
  - Consumes: P13B-07 merged commit SHA on origin/main
- acceptance_criteria:
  - AC1: Advances `V3_DOMAIN_AUTHORITY_V2_BASE` in `v3Runtime.js` to the exact `P13B-07` merge SHA on `origin/main`, proves exact active key delta (`74 -> 74 + K`), and asserts all `9` non-delegable external holds remain `false`/denied.
  - AC2: Confirms `claimedReleasedDelta === 0`, `0` clean placement losses on `grid1728`, and clean single-commit rollback path back to `a4d1dd91`.
- verification: npm run verify:authority-contract && node --test backend/test/v3RuntimeSelection.test.mjs backend/test/wave16CalendarAndRuntimeIntegration.test.mjs && node backend/scripts/buildV3Release.mjs --check
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13B-07 MERGED) | SINGLE_WRITER_AUTHORITY (PR B)` · Size: `S`
- Current state: `V3_DOMAIN_AUTHORITY_V2_BASE` is pinned at `a4d1dd919f99771bd0484d9f01517e79edc9de9e`.
- Domain gap: `G13-01`..`G13-04` (runtime activation of Scope-009 keys).
- Evidence: Phase 10B precedent PR `#1185` (`2ee91631`).
- Expected chart-level impact: Activates Scope-009 authority keys cleanly (`0` automatic prose releases; unlocks Waves 13C/13E/13F/13G).
- Authority requirements: `P13B-07` merged on `origin/main`.
- Independent review requirements: `b3-security-reviewer` verification of ancestry, allowed/denied keys, and rollback safety.
- Exit conditions: Base-Move PR B merged cleanly to `origin/main`; all authority & runtime tests PASS.
- PR & merge evidence: `[Anti1] Phase 13B (PR B): Advance V3_DOMAIN_AUTHORITY_V2_BASE to Scope-009`.

---

#### Wave 13C — Empty-Chart & `NOT_EVALUABLE` Marginal-Coverage Unlocking (`6` tasks)

### P13C-01: `CO1-OPPOSING-NONNET` Batch 1 — Top Empty-Chart & `Tài Bạch` / `Quan Lộc` / `Phu Thê` Clean-Slate `:N` Cohort
- depends_on: [P13A-06]
- reqs: REQ3, INV1, INV3, INV6, INV9, INV12
- scope: docs/knowledge/research/v3-p2-p13c-co1-batch1/, docs/engineering/release-preparation/major-p13c-co1-batch1/, backend/src/knowledge/v3Release/majorCompletionCohorts.js, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/v3Release/v3Runtime.js, docs/planning/adoption/v2/CO1-NONNET.ai-delegated.v2.json
- interfaces:
  - Produces: clean-slate :N + atomic retirement cohort leveraging already-active MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET across top empty-chart and Tài Bạch/Quan Lộc/Phu Thê placements
  - Consumes: P13A-06 ranked CO1-OPPOSING-NONNET placement table (0 new authority keys needed!)
- acceptance_criteria:
  - AC1: Every `:N` unit uses `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET` cleanly with `scoring: 'NONE'`, `netting: false`, `winner: null`, `>= 1` positive + `>= 1` negative `ENGINE_CAST` witness, and independent `gemini-4-carbon-high` editorial review in `ai-release-ledger.json`.
  - AC2: Passes `check-v3-prose-hygiene.mjs --strict` (`offenders = 0`), `check-v3-reachability.mjs --strict` (`24/24` symmetry, `0` non-allowlisted dead), `buildV3Release.mjs --check`, and `0` clean placement losses on `dev10k` and `tet624`.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13A-06) | ZERO_NEW_AUTHORITY | SINGLE_WRITER_RELEASE` · Size: `L`
- Current state: `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET` is active on `main` (`a4d1dd91`) yet `6,449` dev-10k placements remain blocked by legacy `:1` exclusion arms.
- Domain gap: `G13-01` (highest-volume zero-new-authority unlocking lever in the entire repo!).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §2.1 & `PHASE10C_PREDICATE_OPERAND_HARDENING_REPORT.md`.
- Expected chart-level impact: Substantial `not_evaluable -> clean_explicit` lifts across `Tài Bạch`, `Quan Lộc`, `Phu Thê` and top empty charts.
- Authority requirements: None (`MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET` already active on `a4d1dd91`).
- Independent review requirements: `gemini-4-carbon-high` (`b3-release-policy/3`) editorial review + `b3-reviewer` code/reachability audit.
- Exit conditions: All approved units live in `v3-release.v1.json`; `0` hygiene offenders; `0` clean losses.
- PR & merge evidence: `[Anti1] Phase 13C-1: CO1-OPPOSING-NONNET clean-slate cohort (Tai Bach, Quan Loc, Phu The)`.

### P13C-02: `CO1-OPPOSING-NONNET` Batch 2 — `Tật Ách`, `Huynh Đệ`, `Điền Trạch`, `Nô Bộc` Clean-Slate `:N` Cohort
- depends_on: [P13C-01]
- reqs: REQ3, INV1, INV2, INV3, INV6, INV9
- scope: docs/knowledge/research/v3-p2-p13c-co1-batch2/, docs/engineering/release-preparation/major-p13c-co1-batch2/, backend/src/knowledge/v3Release/majorCompletionCohorts.js, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/v3Release/v3Runtime.js
- interfaces:
  - Produces: clean-slate :N + atomic retirement CO1-OPPOSING-NONNET cohort for Tật Ách, Huynh Đệ, Điền Trạch, and Nô Bộc
  - Consumes: P13C-01 merged release artifact & P13A-06 residual rankings
- acceptance_criteria:
  - AC1: Strict `OD-INTERP-01/02` + `RULE_G_CERTAINTY = 0` on `Tật Ách` and family palaces; `100%` independent `gemini-4-carbon-high` editorial review; `0` raw Hán / `0` internal codes.
  - AC2: `check-v3-reachability.mjs --strict`, `buildV3Release.mjs --check`, `check-star-ledger.mjs` PASS; `0` clean losses across `dev10k` and `tet624`.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13C-01) | ZERO_NEW_AUTHORITY | SINGLE_WRITER_RELEASE` · Size: `L`
- Current state: `Tật Ách` (`394` CO-1 arms) and `Huynh Đệ` (`686` CO-1 arms) carry massive `FORMATION_UNDEFINED` supporting-star exclusions.
- Domain gap: `G13-01` (secondary-palace `NOT_EVALUABLE` concentration).
- Evidence: `PHASE10C_PREDICATE_OPERAND_HARDENING_REPORT.md` §5.2–5.3.
- Expected chart-level impact: Major `not_evaluable` reductions and empty-chart unlocks across `Tật Ách`, `Huynh Đệ`, `Điền Trạch`, `Nô Bộc`.
- Authority requirements: None (`CO1-OPPOSING-NONNET` already active).
- Independent review requirements: `gemini-4-carbon-high` editorial review + `b3-reviewer` audit.
- Exit conditions: All approved units released cleanly; `0` hygiene offenders; `0` clean losses.
- PR & merge evidence: `[Anti1] Phase 13C-2: CO1-OPPOSING-NONNET clean-slate cohort (Tat Ach, Huynh De, Dien Trach, No Boc)`.

### P13C-03: `CO1-OPPOSING-NONNET` Batch 3 — `Tử Tức`, `Phúc Đức`, `Phụ Mẫu`, `Thiên Di` Clean-Slate `:N` Cohort
- depends_on: [P13C-02]
- reqs: REQ3, INV1, INV2, INV3, INV6, INV9
- scope: docs/knowledge/research/v3-p2-p13c-co1-batch3/, docs/engineering/release-preparation/major-p13c-co1-batch3/, backend/src/knowledge/v3Release/majorCompletionCohorts.js, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/v3Release/v3Runtime.js
- interfaces:
  - Produces: clean-slate :N + atomic retirement CO1-OPPOSING-NONNET cohort completing all 11 non-Mệnh palaces
  - Consumes: P13C-02 merged release artifact & P13A-06 residual rankings
- acceptance_criteria:
  - AC1: Strict `OD-INTERP-01/02` non-certainty on `Tử Tức` & `Phụ Mẫu` (`RULE_G_CERTAINTY = 0`), `100%` independent `gemini-4-carbon-high` review, `>= 1` positive + `>= 1` negative witness per unit.
  - AC2: Passes all release, hygiene, reachability (`24/24` symmetry), and zero-loss gates.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13C-02) | ZERO_NEW_AUTHORITY | SINGLE_WRITER_RELEASE` · Size: `L`
- Current state: `Tử Tức` (`995` clean) and `Phụ Mẫu` (`963` clean) remain the two sparsest palaces on `dev10k`.
- Domain gap: `G13-01` (completes non-Mệnh `CO1-OPPOSING-NONNET` rollout across all 11 palaces).
- Evidence: `PHASE_13_CHART_COVERAGE_MATRIX.md` §4.
- Expected chart-level impact: Lifts the two lowest-coverage palaces (`Tử Tức`, `Phụ Mẫu`) and unlocks remaining empty charts.
- Authority requirements: None (`CO1-OPPOSING-NONNET` already active).
- Independent review requirements: `gemini-4-carbon-high` editorial review + `b3-reviewer` audit.
- Exit conditions: All `11` non-Mệnh palaces complete `CO1-OPPOSING-NONNET` rollout with `0` regressions.
- PR & merge evidence: `[Anti1] Phase 13C-3: CO1-OPPOSING-NONNET clean-slate cohort (Tu Tuc, Phuc Duc, Phu Mau, Thien Di)`.

### P13C-04: Unlock Mệnh Rule-E `CONTESTED` (`1,295` placements; `pha_quan:menh:25..28` & `that_sat:02`) post-Scope-009
- depends_on: [P13B-08, P13C-03]
- reqs: REQ3, INV1, INV3, INV5, INV9, INV12
- scope: backend/src/knowledge/v3Release/v3Execution.js, backend/src/knowledge/v3Release/v3Runtime.js, backend/test/v3MenhRuleENonNet.test.mjs, backend/scripts/runTests.mjs
- watched_paths: docs/planning/adoption/v2/MENH-RULE-E-NONNET.ai-delegated.v2.json, backend/src/knowledge/v3Release/v3-release.v1.json
- interfaces:
  - Produces: gated runtime activation of MDC-MENH-RULE-E-NONNET/1 unlocking P2M3:pha_quan:menh:25..28 and M3:menh:that_sat:02 side-by-side without netting
  - Consumes: P13B-08 active MDC-MENH-RULE-E-NONNET/1 key on V3_DOMAIN_AUTHORITY_V2_BASE
- acceptance_criteria:
  - AC1: When `MDC-MENH-RULE-E-NONNET/1` is active, `P2M3:pha_quan:menh:25..28` and `M3:menh:that_sat:02` serve side-by-side with competing Mệnh clauses (`scoring: 'NONE'`, `netting: false`, `winner: null`), raising `SERVED` by `+5` units (`6 -> 1` unservable deficit).
  - AC2: Negative controls prove Mệnh `D8A-SOLO` isolation and `OD-PP-1` rejected units (`pha_quan:menh:{04a,05,07,12,14}`) stay strictly fail-closed and `WITHHELD`.
- verification: node --test backend/test/v3MenhRuleENonNet.test.mjs && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13B-08, P13C-03) | SCOPE009_GATED` · Size: `M`
- Current state: `5` already-released Mệnh units (`pha_quan:menh:25..28`, `that_sat:02`) serve `0` charts due to Rule-E `CONTESTED` lock (`1,295` Mệnh placements).
- Domain gap: `G13-01` (Mệnh `SERVED` deficit & `that_sat:19` vs `that_sat:02` peer collisions).
- Evidence: `PHASE_13_RESEARCH_AND_DECISION_BACKLOG.md` §5.2.
- Expected chart-level impact: Unlocks `5` already-released Mệnh units across up to `1,295` dev-10k Mệnh placements (`0` clean losses).
- Authority requirements: Active `MDC-MENH-RULE-E-NONNET/1` via `P13B-08`.
- Independent review requirements: `b3-security-reviewer` + `b3-reviewer` audit of non-netting & `D8A-SOLO` isolation.
- Exit conditions: `check-v3-reachability.mjs --strict` shows `pha_quan:menh:25..28` & `that_sat:02` reachable (`> 0` charts) with `0` regressions.
- PR & merge evidence: `[Anti1] Phase 13C-4: Activate MDC-MENH-RULE-E-NONNET/1 unlocking 5 Menh units`.

### P13C-05: Audit `tham_lang` `BR_CONTEST` (`739` placements) for `BR-MV-PAIR` eligibility & governed updates
- depends_on: [P13C-04]
- reqs: REQ3, INV1, INV5, INV9, INV10
- scope: docs/knowledge/research/v3-p2-p13c-tham-lang-brmv/, docs/engineering/release-preparation/major-p13c-tham-lang-brmv/, backend/src/knowledge/v3Release/majorCompletionCohorts.js, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/semantics/interpretationV3/d1Brightness.js, docs/planning/adoption/v2/BR-COMPLETE.ai-delegated.v2.json
- interfaces:
  - Produces: clause-by-clause J2 textual audit of all tham_lang BR_CONTEST cells (739 placements) and governed BR-MV-PAIR (['M','V']) clean-slate updates ONLY where J2 text explicitly states 廟旺
  - Consumes: P13C-04 artifact and already-active MDC-BR-COMPLETE/1#BR-MV-PAIR
- acceptance_criteria:
  - AC1: Audits every `tham_lang` `BR_CONTEST` cell across `tai_bach` (`287`), `huynh_de` (`162`), `dien_trach`, etc.; applies `['M', 'V']` ONLY where local `J2` line span explicitly states `廟旺`; leaves single-letter `['M']` disputes and `Q-BR-01a` (`閑` at `Dần`/`Thìn`) strictly fail-closed!
  - AC2: Any authored `:N` unit passes `gemini-4-carbon-high` editorial review, `check-v3-prose-hygiene.mjs --strict`, `check-v3-reachability.mjs --strict`, and `0` clean losses.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node --test backend/test/phase10cPredicateAndOperandHardening.test.mjs
- Priority: `P1` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13C-04) | ZERO_NEW_AUTHORITY | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: `tham_lang` accumulates `739` dev-10k `CROSS_LINE_GRADE_CONTEST` unknowns despite `BR-MV-PAIR` being active for explicit `廟旺` clauses.
- Domain gap: `G13-01` (under-audited `tham_lang` `BR_CONTEST` seats).
- Evidence: `PHASE10C_PREDICATE_OPERAND_HARDENING_REPORT.md` §1.3 & §3.1.
- Expected chart-level impact: Resolves legitimate `廟旺` `tham_lang` contested seats cleanly across `Tài Bạch`, `Huynh Đệ`, and `Điền Trạch`.
- Authority requirements: None (`MDC-BR-COMPLETE/1#BR-MV-PAIR` already active; `Q-BR-01a` stays closed).
- Independent review requirements: `gemini-4-carbon-high` editorial review + `b3-reviewer` audit of adjacent-seat controls.
- Exit conditions: Audit report + approved updates merged with `0` weakened `Q-BR-01a` or single-grade controls.
- PR & merge evidence: `[Anti1] Phase 13C-5: tham_lang BR_CONTEST audit and BR-MV-PAIR governed updates`.

### P13C-06: Wave 13C iterative marginal-coverage recomputation & empty-chart re-ranking
- depends_on: [P13C-05]
- reqs: REQ3, INV11
- scope: docs/engineering/release-preparation/phase13c-checkpoint/PHASE13C_MARGINAL_COVERAGE_REPORT.md, docs/engineering/release-preparation/phase13c-checkpoint/phase13c-dev10k-delta.v1.json
- watched_paths: scripts/evaluation/evaluatePhase13A.mjs, docs/engineering/release-preparation/phase13a-baseline/phase13a-repro.v1.json
- interfaces:
  - Produces: paired post-13C vs 13A delta report on dev10k and grid1728 recomputing exact marginal coverage and remaining empty-chart priorities for Waves 13D–13E
  - Consumes: P13C-05 live release artifact and P13A-06 frozen baseline
- acceptance_criteria:
  - AC1: Reports exact gross gains (`unknown->clean`, `no_app->clean`, `peer->clean`, `unknown->no_app`), `0` clean losses across all `12` palaces + `thanHostPalace`, and updated empty-chart rankings.
  - AC2: Sealed holdouts (`holdout2.4k`, `holdout3k`) remain completely untouched.
- verification: node scripts/evaluation/evaluatePhase13A.mjs --checkpoint phase13c --check && npm run docs:links
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13C-05) | W13C` · Size: `S`
- Current state: Marginal priorities shift after `CO1-OPPOSING-NONNET`, Rule-E, and `tham_lang` unlock thousands of placements.
- Domain gap: `G13-01` (prevents redundant authoring in Waves 13D–13E).
- Evidence: `PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md` §1.
- Expected chart-level impact: Verifies zero-regression cumulative gains of Wave 13C and targets Waves 13D–13E accurately.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` zero-loss check.
- Exit conditions: Checkpoint JSON & MD committed LF-only; `0` losses verified.
- PR & merge evidence: `[Anti1] Phase 13C-6: Marginal coverage checkpoint and remaining empty-chart re-ranking`.

---

#### Wave 13D — Tết Đinh Mùi 2027 Priority Cohort Unlocking (`5` tasks)

### P13D-01: Freeze post-13C Tết Đinh Mùi 2027 (`624` inputs / `338` groups + `96` controls) female & empty-group diagnosis
- depends_on: [P13C-06]
- reqs: REQ4, INV2, INV11
- scope: scripts/evaluation/evaluateTet2027Phase13.mjs, docs/engineering/release-preparation/phase13d-tet2027/phase13d-post13c-diagnosis.v1.json, docs/engineering/release-preparation/phase13d-tet2027/PHASE13D_DIAGNOSIS.md
- watched_paths: docs/engineering/release-preparation/phase10h-final-evaluation/phase10h-tet2027-before-after.v1.json, docs/planning/PHASE_13_TET_2027_PRIORITY_COHORT.md
- interfaces:
  - Produces: per-date, per-hour-branch, per-gender (male vs female), and 7-palace + thanHostPalace breakdown of all 624 priority inputs, 338 distinct natal groups, and 96 adjacent controls post-Wave 13C
  - Consumes: P13C-06 live release artifact and P13A-03 multi-tier metrics
- acceptance_criteria:
  - AC1: Enumerates every remaining empty natal group (`0` Tier-1 hits) and every female-chart coverage gap across `Mệnh/Thân/Tài/Quan/Phu Thê/Phúc Đức/Tử Tức` without hardcoding any Tết-specific rule.
  - AC2: Verifies Calendar V4 `dateMatrix` byte-identical across all `15` dates (`2027-01-29..2027-02-12`) and `0` runtime errors.
- verification: node scripts/evaluation/evaluateTet2027Phase13.mjs --diagnose --check && npm run docs:links
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13C-06) | W13D` · Size: `S`
- Current state: Phase 10H ended with `15/338` empty Tết groups (`26/624` inputs) and no male-vs-female or `thanHostPalace` stratification.
- Domain gap: `G13-01` (targeted Tết 2027 reader depth and female natal visibility).
- Evidence: `docs/planning/PHASE_13_TET_2027_PRIORITY_COHORT.md` §2–3.
- Expected chart-level impact: Pinpoints exact general classical clauses needed to unlock remaining Tết 2027 empty groups and female natal depth.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` verification of group deduplication & zero holdout overlap.
- Exit conditions: Post-13C Tết diagnosis frozen and checked.
- PR & merge evidence: `[Anti1] Phase 13D-1: Post-13C Tet 2027 female and empty-group diagnosis`.

### P13D-02: General source-backed unlocking of remaining Tết 2027 empty groups & female natal depth
- depends_on: [P13D-01]
- reqs: REQ4, INV1, INV2, INV6, INV9
- scope: docs/knowledge/research/v3-p2-p13d-tet-female-depth/, docs/engineering/release-preparation/major-p13d-tet-female-depth/, backend/src/knowledge/v3Release/majorCompletionCohorts.js, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/v3Release/v3Runtime.js, scripts/release/check-v3-prose-hygiene.mjs
- interfaces:
  - Produces: general pure-J2 (incl. classical 女命 and gender-neutral) clauses prioritized by remaining Tet 2027 empty groups and female natal depth
  - Consumes: P13D-01 ranked source-ready clause queue
- acceptance_criteria:
  - AC1: Zero hardcoded `2027` or Tết-window predicates — every authored unit applies identically to any birth date (`1900..2199`), has `>= 1` non-2027 near-miss witness, and passes `gemini-4-carbon-high` editorial review.
  - AC2: Strict `OD-INTERP-01/02` + medical/fertility/mortality non-prediction (`RULE_G_CERTAINTY = 0`, `datedEventProblems() === 0`); unlocks `>= 50%` of remaining post-13C Tết empty groups with `0` clean losses.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13D-01) | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: Remaining Tết 2027 empty groups and female natal charts (`gender = -1`, `312` inputs) lack several general pure-`J2` classical clauses.
- Domain gap: `G13-01`, `G13-02` (female natal & empty-group coverage depth).
- Evidence: `docs/planning/PHASE_13_TET_2027_PRIORITY_COHORT.md` §3.
- Expected chart-level impact: Direct general-rule gains on Tết 2027 (`>= 50%` remaining empty groups unlocked) plus broad lifts across `dev10k`/`bench50k`.
- Authority requirements: None beyond active `AUTHORITY_V2` (`0` new keys).
- Independent review requirements: `gemini-4-carbon-high` editorial review (explicitly checking `OD-INTERP-02` & `Rule G`) + `b3-reviewer`.
- Exit conditions: All approved units released cleanly; `0` hygiene offenders; `0` losses on `tet624` and `dev10k`.
- PR & merge evidence: `[Anti1] Phase 13D-2: General classical clauses for Tet 2027 empty groups and female natal depth`.

### P13D-03: Implement 7-palace (`Mệnh/Thân/Tài/Quan/Phu Thê/Phúc Đức/Tử Tức`) & per-date/hour/gender Tết 2027 tracker
- depends_on: [P13D-02]
- reqs: REQ4, INV3, INV11
- scope: scripts/evaluation/evaluateTet2027Phase13.mjs, docs/engineering/release-preparation/phase13d-tet2027/phase13d-7palace-matrix.v1.json, backend/test/phase13dTet2027Cohort.test.mjs, backend/scripts/runTests.mjs
- watched_paths: scripts/evaluation/phase13CoverageMetrics.mjs
- interfaces:
  - Produces: automated 13-day × 12-hour-branch (retaining 00:00 and 23:00) × 2-gender × 7-palace + thanHostPalace coverage tracker and regression test suite
  - Consumes: P13D-02 live release artifact and P13A-03 multi-tier metrics
- acceptance_criteria:
  - AC1: Emits full `TIER_1A/1B/1C/2/3/4` and `thanHostPalace` breakdown across all `13` dates, `338` distinct natal groups, `male` vs `female` cohorts, and all `7` priority palaces.
  - AC2: Automated test asserts `0` clean placement losses across all `8,736` priority slots and `1,344` control slots, plus `0` overlap with `holdout3k`.
- verification: node scripts/evaluation/evaluateTet2027Phase13.mjs --matrix --check && node --test backend/test/phase13dTet2027Cohort.test.mjs
- Priority: `P1` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13D-02) | W13D` · Size: `S`
- Current state: Existing Tết 2027 script lacks 7-palace, `thanHostPalace`, and female-stratified `TIER_1..4` matrices.
- Domain gap: `G13-06` (granular Tết 2027 telemetry).
- Evidence: `docs/planning/PHASE_13_TET_2027_PRIORITY_COHORT.md` §3.
- Expected chart-level impact: Guarantees transparent per-date/hour/gender/palace accountability through Wave 13L.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` audit of test & matrix math.
- Exit conditions: `phase13dTet2027Cohort.test.mjs` registered in `runTests.mjs` and passing.
- PR & merge evidence: `[Anti1] Phase 13D-3: Tet 2027 7-palace, thanHostPalace and gender matrix tracker`.

### P13D-04: End-to-end Giao Thừa (`Feb 5–6`) & Lập Xuân `E-4b` (`Feb 3–5`) parity trace through engine, V3 API, synthesis & UI
- depends_on: [P13D-03]
- reqs: REQ4, INV2, INV6, INV8
- scope: backend/test/phase13dTet2027Cohort.test.mjs, frontend/src/components/ElevenLayerReadingHub.test.jsx, docs/engineering/release-preparation/phase13d-tet2027/PHASE13D_BOUNDARY_TRACE.md
- watched_paths: backend/src/calendar/b3Calendar.js, backend/src/time/sharedTemporalDisplay.js, frontend/src/tuvi/readingLayers.js
- interfaces:
  - Produces: verified end-to-end traces across 2027-02-05 22:00/23:00, 2027-02-06 00:00/01:00 (Giao Thừa), and 2027-02-03..05 (Lập Xuân E-4b) plus adjacent controls 2027-01-29 and 2027-02-12
  - Consumes: P13D-03 cohort suite, /api/released-interpretations/v3/chart, /api/v3/structural-synthesis, ElevenLayerReadingHub
- acceptance_criteria:
  - AC1: Proves `APPROXIMATE_SOLAR_TERM_WINDOW` on `2027-02-03..05`, `NO_TET_LAP_XUAN_DIVERGENCE` on `2027-02-06`, late-Tý `23:00` disclosure parity, `datedEventProblems() === 0`, and uncollapsed `OD-UX-01` disclosures on both sides of Tết.
  - AC2: Verifies `0` birth-name PII in logs/responses and `0` runtime errors across all boundary witnesses.
- verification: node --test backend/test/phase13dTet2027Cohort.test.mjs && npm --prefix frontend test -- ElevenLayerReadingHub && npm run docs:links
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13D-03) | W13D` · Size: `S`
- Current state: Boundary parity was checked at API level in Phase 10H, not across the full post-Phase-13 UI + synthesis path.
- Domain gap: `G13-06` (full-stack boundary assurance on Tết 2027).
- Evidence: `docs/planning/PHASE_13_TET_2027_PRIORITY_COHORT.md` §3.4.
- Expected chart-level impact: Guarantees truthful calendar/temporal boundaries for all Giao Thừa and Lập Xuân births.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` boundary parity check.
- Exit conditions: All backend + frontend boundary tests pass with `0` errors.
- PR & merge evidence: `[Anti1] Phase 13D-4: Tet 2027 Giao Thua and Lap Xuan E-4b full-stack parity trace`.

### P13D-05: Mid-campaign Tết 2027 checkpoint & adjacent-control (`Jan 29` / `Feb 12`) regression proof
- depends_on: [P13D-04]
- reqs: REQ4, INV11
- scope: docs/engineering/release-preparation/phase13d-tet2027/PHASE13D_MIDCAMPAIGN_CHECKPOINT.md, docs/engineering/release-preparation/phase13d-tet2027/phase13d-midcampaign.v1.json
- watched_paths: scripts/evaluation/evaluateTet2027Phase13.mjs
- interfaces:
  - Produces: verified mid-campaign Tet 2027 before/after delta report (338 groups + 96 controls + 168 legacy continuity) with concrete Vietnamese reading examples on both sides of Tet
  - Consumes: P13D-01..P13D-04 verified artifacts
- acceptance_criteria:
  - AC1: Reports exact group-level and placement-level deltas vs Phase 10H and Phase 13A (`0` clean losses across `8,736` priority slots + `1,344` control slots), plus male vs female and `thanHostPalace` gains.
  - AC2: Includes concrete pre-Tết (`Bính Ngọ`), post-Tết (`Đinh Mùi`), and adjacent-control (`Jan 29`/`Feb 12`) reader examples traced to exact `contentDigest`s.
- verification: node scripts/evaluation/evaluateTet2027Phase13.mjs --checkpoint --check && npm run docs:links
- Priority: `P1` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13D-04) | W13D` · Size: `S`
- Current state: Mid-campaign checkpoint establishes measurable Wave 13C+13D impact before Waves 13E–13K further enrich Tết 2027.
- Domain gap: `G13-06` (incremental reader-value tracking).
- Evidence: `docs/planning/PHASE_13_TET_2027_PRIORITY_COHORT.md` §3.5.
- Expected chart-level impact: Confirms positive Tết 2027 trajectory with `0` regressions.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` audit.
- Exit conditions: Checkpoint JSON & MD committed LF-only; `--check` exits `0`.
- PR & merge evidence: `[Anti1] Phase 13D-5: Tet 2027 mid-campaign checkpoint and control proof`.

---

#### Wave 13E — Major-Star Depth Expansion & `MDC-LEVELC-MAJOR/2` Unlocking (`8` tasks)

### P13E-01: Activate `MDC-LEVELC-MAJOR/2` `derived_fallback` runtime & unlock already-approved `P2:thien_phu:phu_the:2`
- depends_on: [P13B-08, P13D-02]
- reqs: REQ5, INV1, INV4, INV6, INV9, INV10
- scope: backend/src/knowledge/v3Release/v3Runtime.js, backend/src/knowledge/v3Release/v3Revisions.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/, backend/test/v3MajorLevelCFallback.test.mjs, backend/scripts/runTests.mjs
- watched_paths: docs/planning/adoption/v2/MAJ-LEVELC-V2.ai-delegated.v2.json, backend/src/knowledge/v3Release/majorCompletionCohorts.js
- interfaces:
  - Produces: active MDC-LEVELC-MAJOR/2 derived_fallback evaluation on the 8 derived major cells, concise complement revision on P2:thien_phu:phu_the:1, and live publication of already-approved P2:thien_phu:phu_the:2
  - Consumes: P13B-08 active MDC-LEVELC-MAJOR/2 key and already-approved P2:thien_phu:phu_the:2 review
- acceptance_criteria:
  - AC1: Emits `derived_fallback` on the `8` derived major cells strictly when `explicitResults.length > 0 && explicitResults.every(r => r.conventionFree === true && r.result === 'DOES_NOT_APPLY')`; negative tests prove `EXCLUDED`, `undetermined`, and `not_evaluable` NEVER emit `derived_fallback`.
  - AC2: Unlocks `P2:thien_phu:phu_the:2` (`WITHHELD -> RELEASED`) with concise clean-room complement revision on `P2:thien_phu:phu_the:1` reviewed by `gemini-4-carbon-high` (`0` *Tân Biên* prose, `0` prose-hygiene offenders).
- verification: node --test backend/test/v3MajorLevelCFallback.test.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13B-08, P13D-02) | SCOPE009_GATED | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: `P2:thien_phu:phu_the:2` is already editorially approved yet held `WITHHELD` by PR `#1188` F1 guard until `MDC-LEVELC-MAJOR/2` exists.
- Domain gap: `G13-02` (blocks explicit co-host clauses across all `8` derived major cells).
- Evidence: `CURRENT_STATUS.md` Phase 10 (`MAJOR_LEVELC_OVERLAP_HELD`), `majorCompletionCohorts.js:68-174`.
- Expected chart-level impact: Immediately unlocks `P2:thien_phu:phu_the:2` on real charts and enables explicit co-host clauses on all `8` derived major cells.
- Authority requirements: Active `MDC-LEVELC-MAJOR/2` via `P13B-08`.
- Independent review requirements: `gemini-4-carbon-high` review of `:1` complement revision + `b3-security-reviewer` fail-closed audit.
- Exit conditions: `P2:thien_phu:phu_the:2` `RELEASED` & reachable; all negative fallback controls PASS.
- PR & merge evidence: `[Anti1] Phase 13E-1: Activate MDC-LEVELC-MAJOR/2 derived_fallback and unlock P2:thien_phu:phu_the:2`.

### P13E-02: Author explicit co-host clauses & complement revisions across all `8` derived major cells
- depends_on: [P13E-01]
- reqs: REQ5, INV1, INV2, INV6, INV9
- scope: docs/knowledge/research/v3-p2-p13e-derived8-cohost/, docs/engineering/release-preparation/major-p13e-derived8-cohost/, backend/src/knowledge/v3Release/majorCompletionCohorts.js, backend/src/knowledge/v3Release/v3Revisions.js, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/v3Release/v3Runtime.js
- interfaces:
  - Produces: verified pure-J2 explicit co-host units and clean-room :1 complement revisions across remaining 7 derived major cells (that_sat:tai_bach, thien_luong:phuc_duc, that_sat:dien_trach, tham_lang:tat_ach, thien_luong:tat_ach, thien_dong:quan_loc, thien_phu:thien_di)
  - Consumes: P13E-01 active MDC-LEVELC-MAJOR/2 runtime
- acceptance_criteria:
  - AC1: Every authored co-host unit cites exact local `J2` line span + SHA-256, has `>= 1` positive + `>= 1` negative `ENGINE_CAST` witness, preserves `J1 問天梁` honest boundary (`0` fabricated `J1` text), and passes `gemini-4-carbon-high` editorial review.
  - AC2: Every touched `:1` derived major card receives a concise reviewed complement disclaimer; `check-v3-prose-hygiene.mjs --strict` and `check-v3-reachability.mjs --strict` PASS (`0` clean losses).
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13E-01) | SINGLE_WRITER_RELEASE` · Size: `L`
- Current state: `7` remaining derived major cells serve only generic `TIER_2` derived prose even when explicit `J2` co-host clauses exist.
- Domain gap: `G13-02` (`TIER_2 -> TIER_1A` upgrade across `8` derived major cells).
- Evidence: `majorCompletionCohorts.js:68-174`.
- Expected chart-level impact: Upgrades dual-major charts across `Tài Bạch`, `Phúc Đức`, `Điền Trạch`, `Tật Ách`, `Quan Lộc`, `Thiên Di`, `Phu Thê` from generic `TIER_2` to specific `TIER_1A` explicit readings.
- Authority requirements: Active `MDC-LEVELC-MAJOR/2` (`P13E-01`).
- Independent review requirements: `gemini-4-carbon-high` editorial review + `b3-reviewer` reachability check.
- Exit conditions: All source-grounded co-host clauses released; `0` hygiene offenders; `0` losses.
- PR & merge evidence: `[Anti1] Phase 13E-2: Explicit co-host clauses across all 8 derived major cells`.

### P13E-03: `Mệnh` branch+stem pure-`J2` major wave Batch 1 (`tham_lang`, `thien_co`, `thien_dong`, `that_sat`, `thai_duong`)
- depends_on: [P13E-02]
- reqs: REQ5, INV1, INV2, INV6, INV9, INV10
- scope: docs/knowledge/research/v3-p2-p13e-menh-batch1/, docs/engineering/release-preparation/major-p13e-menh-batch1/, backend/src/knowledge/v3Release/majorCompletionCohorts.js, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/v3Release/v3Runtime.js, backend/src/knowledge/semantics/interpretationV3/d1Brightness.js
- interfaces:
  - Produces: verified pure-J2 Mệnh branch+stem explicit units for tham_lang, thien_co, thien_dong, that_sat, and thai_duong
  - Consumes: P13E-02 artifact and local derived-juan2.txt (LF SHA-256 b824c61e...)
- acceptance_criteria:
  - AC1: Every unit strictly respects Mệnh `D8A-SOLO`, `DN-AGREE/1` (`Tý`/`Ngọ` only; 10h `DN_BOUNDARY_OPEN` preserved), `Q-BR-01a` fail-closed, and `MDC-D3/1#L-10` 5-profile unanimity; `100%` independent `gemini-4-carbon-high` editorial review.
  - AC2: `check-v3-reachability.mjs --strict` proves `100%` new units reachable (`0` dead units) with `0` Mệnh clean losses.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13E-02) | SINGLE_WRITER_RELEASE` · Size: `L`
- Current state: `Mệnh` had `0` new explicit units added in Phase 10–12 (`3,236` clean in `dev10k`, `2,386` unresolved peers).
- Domain gap: `G13-02` (unauthored pure-`J2` Mệnh branch & birth-stem clauses).
- Evidence: `PHASE10H_FINAL_EVALUATION_REPORT.md` §4.2 (`menh: 3,236 -> 3,236`).
- Expected chart-level impact: Direct `TIER_1A` explicit Mệnh depth gains across 5 high-frequency major stars.
- Authority requirements: None beyond active `AUTHORITY_V2` (optional `MDC-P2BR-DN-EXT/1` if adopted).
- Independent review requirements: `gemini-4-carbon-high` editorial review + `b3-reviewer` audit.
- Exit conditions: All approved units live; `0` hygiene offenders; `0` dead units; `0` losses.
- PR & merge evidence: `[Anti1] Phase 13E-3: Menh branch+stem pure-J2 major wave Batch 1`.

### P13E-04: `Mệnh` branch+stem pure-`J2` major wave Batch 2 (`tu_vi`, `liem_trinh`, `thien_luong`, `thien_tuong`)
- depends_on: [P13E-03]
- reqs: REQ5, INV1, INV2, INV6, INV9
- scope: docs/knowledge/research/v3-p2-p13e-menh-batch2/, docs/engineering/release-preparation/major-p13e-menh-batch2/, backend/src/knowledge/v3Release/majorCompletionCohorts.js, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/v3Release/v3Runtime.js
- interfaces:
  - Produces: verified pure-J2 Mệnh branch+stem explicit units for tu_vi, liem_trinh, thien_luong, and thien_tuong
  - Consumes: P13E-03 artifact and local derived-juan2.txt
- acceptance_criteria:
  - AC1: Preserves `D8A-SOLO`, `OD-INTERP-01/02`, and `24/24` dual-major symmetry; `100%` independent `gemini-4-carbon-high` review; `>= 1` positive + `>= 1` negative `ENGINE_CAST` witness per unit.
  - AC2: `check-v3-prose-hygiene.mjs --strict`, `check-v3-reachability.mjs --strict`, and `buildV3Release.mjs --check` PASS with `0` losses.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13E-03) | SINGLE_WRITER_RELEASE` · Size: `L`
- Current state: Remaining `4` Mệnh major stars (`tu_vi`, `liem_trinh`, `thien_luong`, `thien_tuong`) still have unauthored pure-`J2` branch+stem clauses.
- Domain gap: `G13-02` (completes Mệnh branch+stem pure-`J2` depth wave).
- Evidence: `docs/planning/PHASE_13_CHART_COVERAGE_MATRIX.md` §4.
- Expected chart-level impact: Raises Mệnh `TIER_1A` explicit coverage and deepens the headline palace on real charts.
- Authority requirements: None beyond active `AUTHORITY_V2`.
- Independent review requirements: `gemini-4-carbon-high` editorial review + `b3-reviewer` audit.
- Exit conditions: All approved units released; `0` hygiene offenders; `0` losses.
- PR & merge evidence: `[Anti1] Phase 13E-4: Menh branch+stem pure-J2 major wave Batch 2`.

### P13E-05: `Tử Tức` & `Phúc Đức` pure-`J2` major-star depth wave
- depends_on: [P13E-04]
- reqs: REQ5, INV1, INV2, INV6, INV9
- scope: docs/knowledge/research/v3-p2-p13e-tutuc-phucduc/, docs/engineering/release-preparation/major-p13e-tutuc-phucduc/, backend/src/knowledge/v3Release/majorCompletionCohorts.js, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/v3Release/v3Runtime.js
- interfaces:
  - Produces: verified pure-J2 major-star explicit clauses across Tử Tức and Phúc Đức (strictly observing OD-INTERP-01/02 fertility/longevity non-certainty)
  - Consumes: P13E-04 artifact and P13C-06 marginal rankings
- acceptance_criteria:
  - AC1: `100%` `RULE_G_CERTAINTY = 0` and `datedEventProblems() === 0` across all `Tử Tức` & `Phúc Đức` cards; preserves classical favourable and unfavourable polarities without euphemising (`OD-INTERP-02`).
  - AC2: `100%` independent `gemini-4-carbon-high` editorial approval; `0` hygiene offenders; `0` dead units; `0` clean losses.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13E-04) | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: `Tử Tức` (`995` clean) is among the lowest-coverage palaces and a key Tết 2027 & family-journey palace.
- Domain gap: `G13-02` (`Tử Tức` & `Phúc Đức` pure-`J2` depth).
- Evidence: `PHASE_13_CHART_COVERAGE_MATRIX.md` §4 & `PHASE_13_TET_2027_PRIORITY_COHORT.md` §3.3.
- Expected chart-level impact: Directly boosts `Tử Tức`, `Phúc Đức`, `Phu Thê–Phúc Đức`, `Tử Tức–Phúc Đức` journeys, and Tết 2027 charts.
- Authority requirements: None beyond active `AUTHORITY_V2`.
- Independent review requirements: `gemini-4-carbon-high` editorial review + `b3-reviewer` audit.
- Exit conditions: All approved units released; `0` Rule G or hygiene hits; `0` losses.
- PR & merge evidence: `[Anti1] Phase 13E-5: Tu Tuc and Phuc Duc pure-J2 major depth wave`.

### P13E-06: `Tài Bạch`, `Quan Lộc` & `Phu Thê` pure-`J2` depth wave (+ bounded `Tý`/`Ngọ` `DN-EXT` clauses if adopted)
- depends_on: [P13E-05]
- reqs: REQ5, INV1, INV2, INV6, INV9, INV10
- scope: docs/knowledge/research/v3-p2-p13e-tai-quan-phuthe/, docs/engineering/release-preparation/major-p13e-tai-quan-phuthe/, backend/src/knowledge/v3Release/majorCompletionCohorts.js, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: docs/planning/adoption/v2/P2BR-DN-EXT.ai-delegated.v2.json, backend/src/knowledge/v3Release/v3Runtime.js
- interfaces:
  - Produces: verified pure-J2 major-star explicit clauses across Tài Bạch, Quan Lộc, and Phu Thê (including Tý/Ngọ DN-EXT clauses strictly if P13B-05/08 adopted MDC-P2BR-DN-EXT/1)
  - Consumes: P13E-05 artifact and P13B-08 Scope-009 active key set
- acceptance_criteria:
  - AC1: Any `DN-EXT` clause strictly enforces `Tý (1)` / `Ngọ (7)` anchors while keeping all `10` intermediate hours `DN_BOUNDARY_OPEN` fail-closed (skipped cleanly if `P13B-05` deferred `MDC-P2BR-DN-EXT/1`).
  - AC2: `100%` independent `gemini-4-carbon-high` editorial review; `0` hygiene offenders; `0` dead units; `0` clean losses on `dev10k` and `tet624`.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13E-05) | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: Priority-4 palaces (`Tài Bạch`, `Quan Lộc`, `Phu Thê`) remain core reader demand drivers and carry residual pure-`J2` & `Tý`/`Ngọ` branch opportunities.
- Domain gap: `G13-02` (Priority-4 major-star explicit depth).
- Evidence: `PHASE10H_FINAL_EVALUATION_REPORT.md` §4.2 & `PHASE_13_CHART_COVERAGE_MATRIX.md` §4.
- Expected chart-level impact: Direct Priority-4 explicit coverage lift (`TIER_1A`) on `dev10k`, `tet624`, and `holdout3k`.
- Authority requirements: Active `AUTHORITY_V2` (`MDC-P2BR-DN-EXT/1` only for `Tý`/`Ngọ` extension subset).
- Independent review requirements: `gemini-4-carbon-high` editorial review + `b3-reviewer` audit.
- Exit conditions: All approved units live; `DN_BOUNDARY_OPEN` 10h negative controls PASS; `0` losses.
- PR & merge evidence: `[Anti1] Phase 13E-6: Tai Bach, Quan Loc and Phu The pure-J2 and DN-EXT major wave`.

### P13E-07: Remaining `6` palaces (`Điền Trạch`, `Phụ Mẫu`, `Tật Ách`, `Huynh Đệ`, `Nô Bộc`, `Thiên Di`) pure-`J2` wave
- depends_on: [P13E-06]
- reqs: REQ5, INV1, INV2, INV6, INV9
- scope: docs/knowledge/research/v3-p2-p13e-remaining6/, docs/engineering/release-preparation/major-p13e-remaining6/, backend/src/knowledge/v3Release/majorCompletionCohorts.js, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/v3Release/v3Runtime.js
- interfaces:
  - Produces: verified pure-J2 major-star explicit clauses across Điền Trạch, Phụ Mẫu, Tật Ách, Huynh Đệ, Nô Bộc, and Thiên Di
  - Consumes: P13E-06 artifact and P13C-06 residual rankings
- acceptance_criteria:
  - AC1: Strict `OD-INTERP-01/02` + `RULE_G_CERTAINTY = 0` (especially `Tật Ách` & `Phụ Mẫu`); `100%` independent `gemini-4-carbon-high` review; `>= 1` positive + `>= 1` negative `ENGINE_CAST` witness per unit.
  - AC2: Passes `check-v3-prose-hygiene.mjs --strict`, `check-v3-reachability.mjs --strict` (`24/24` symmetry), `buildV3Release.mjs --check`, and `0` clean losses.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P1` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13E-06) | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: Secondary palaces (`Phụ Mẫu`, `Huynh Đệ`, `Nô Bộc`) still lag Priority-4 palaces in `TIER_1A` explicit coverage.
- Domain gap: `G13-02` (12-palace balanced major-star explicit depth).
- Evidence: `PHASE_13_CHART_COVERAGE_MATRIX.md` §4.
- Expected chart-level impact: Broadens whole-chart palace coverage across the remaining 6 palaces with `0` regressions.
- Authority requirements: None beyond active `AUTHORITY_V2`.
- Independent review requirements: `gemini-4-carbon-high` editorial review + `b3-reviewer` audit.
- Exit conditions: All approved units released; `0` hygiene offenders; `0` losses.
- PR & merge evidence: `[Anti1] Phase 13E-7: Remaining 6 palaces pure-J2 major depth wave`.

### P13E-08: Wave 13E `168`-cell coverage, `24/24` dual-major symmetry & marginal-coverage checkpoint
- depends_on: [P13E-07]
- reqs: REQ5, INV11
- scope: docs/engineering/release-preparation/phase13e-checkpoint/PHASE13E_MAJOR_DEPTH_REPORT.md, docs/engineering/release-preparation/phase13e-checkpoint/phase13e-168-cell-delta.v1.json, docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md
- watched_paths: scripts/planning/build-chinhtinh-coverage.mjs, scripts/evaluation/evaluatePhase13A.mjs
- interfaces:
  - Produces: refreshed COVERAGE_MATRIX.md, 168-cell post-13E delta report on dev10k/grid1728, and verified 24/24 dual-major symmetry proof
  - Consumes: P13E-07 live release artifact and P13A-06 baseline
- acceptance_criteria:
  - AC1: `build-chinhtinh-coverage.mjs --check` exits `0`; `check-v3-reachability.mjs --strict` confirms `24/24` dual-major symmetry (`0` asymmetric, `0` unreleased).
  - AC2: Confirms `0` clean placement losses across all `12` palaces + `thanHostPalace` on `dev10k` and `tet624` (`0` holdout touch).
- verification: node scripts/planning/build-chinhtinh-coverage.mjs --check && node scripts/evaluation/evaluatePhase13A.mjs --checkpoint phase13e --check && npm run docs:links
- Priority: `P1` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13E-07) | W13E` · Size: `S`
- Current state: `COVERAGE_MATRIX.md` must stay synchronized with newly released Wave 13C–13E major units.
- Domain gap: `G13-02` (checkpoint & matrix synchronization).
- Evidence: `docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md`.
- Expected chart-level impact: Quantifies cumulative Waves 13C–13E `TIER_1A` explicit coverage lift cleanly.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` audit.
- Exit conditions: `COVERAGE_MATRIX.md` + checkpoint report committed LF-only; `--check` exits `0`.
- PR & merge evidence: `[Anti1] Phase 13E-8: 168-cell coverage matrix and Wave 13E checkpoint`.

---

#### Wave 13F — Supporting-Star Expansion Beyond Pure-`J2` (`4` tasks)

### P13F-01: Research & source-pin `J1` `iztro` Q&A (`qa-assistants-excerpt.txt`) & *Phát Vi Luận* (`juan1-fawei-excerpt.txt`) candidates
- depends_on: [P13A-06]
- reqs: REQ6, INV1, INV2, INV5, INV10
- scope: docs/knowledge/research/v3-p2-p13f-j1-supporting/units.json, docs/knowledge/research/v3-p2-p13f-j1-supporting/RESEARCH_MEMO.md
- watched_paths: docs/knowledge/research/knowledge-first-batch-9/qa-assistants-excerpt.txt, docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt
- interfaces:
  - Produces: source-pinned research packet of ~10–18 bounded J1 supporting/contextual candidate units with exact line spans, LF SHA-256 hashes, polarities, negative controls, and ENGINE_CAST witnesses
  - Consumes: local qa-assistants-excerpt.txt and juan1-fawei-excerpt.txt (read-only)
- acceptance_criteria:
  - AC1: Every candidate pins exact local file path, line span, LF SHA-256, `>= 1` positive + `>= 1` negative `ENGINE_CAST` witness, and `0` overlap with barred holds (`OD-SUPBR-EXT-01`, `OD-SUP-KV-01`, `OD-SUP-QUANTITY-01`, `OD-SRC-TB-01`, `GATE-PLATE-NAJ-03`).
  - AC2: Strictly `RESEARCH_ONLY` (`0` runtime or release artifact edits); explicitly confirms `J1 問天梁` remains absent locally.
- verification: npm run docs:links
- Priority: `P1` · Readiness: `RESEARCH_REQUIRED` · Execution eligibility: `WAITING_PREREQ (P13A-06) | PARALLEL_RESEARCH_TRACK` · Size: `M`
- Current state: Pure-`J2` supporting explicit units reached exhaustion in Phase 12C (`SUP_EXP=230`); local `J1` excerpts sit unused.
- Domain gap: `G13-03` (supporting-star explicit expansion beyond `J2`).
- Evidence: `PHASE10D_MULTISOURCE_AND_SUPPORTING_AUDIT.md` §1 Class (a) #2.
- Expected chart-level impact: Prepares `~10–18` source-grounded `TIER_1B` explicit supporting units for `P13F-02`.
- Authority requirements: None for research packet (`P13F-02` requires active `MDC-CT13-06-J1/1`).
- Independent review requirements: `Carbon Medium` (`gemini-4-carbon-medium`) primary-text verification.
- Exit conditions: Research memo & SHA-256-pinned `units.json` committed LF-only.
- PR & merge evidence: `[Anti1] Phase 13F-1: Local J1 Q&A and Fawei Lun supporting research packet`.

### P13F-02: Governed publication of `J1` Q&A & *Phát Vi Luận* supporting cohort (`~10–18` units post-`MDC-CT13-06-J1/1`)
- depends_on: [P13B-08, P13E-08, P13F-01]
- reqs: REQ6, INV1, INV2, INV6, INV9, INV10
- scope: docs/engineering/release-preparation/supporting-p13f-j1-explicit/, backend/src/knowledge/semantics/interpretationV3/supporting-p13f-j1-registry-pins.v1.json, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/, backend/test/supportingP13fJ1Explicit.test.mjs, backend/scripts/runTests.mjs
- watched_paths: docs/planning/adoption/v2/CT13-06-J1.ai-delegated.v2.json, backend/src/knowledge/v3Release/v3Runtime.js
- interfaces:
  - Produces: ~10–18 released SUP_EXP units from local J1 Q&A and Phát Vi Luận wired cleanly into v3Inputs.js with 0 shadowed LEVEL_C cells
  - Consumes: P13B-08 active MDC-CT13-06-J1/1 key, P13F-01 verified research packet, P13E-08 release artifact
- acceptance_criteria:
  - AC1: Every published unit passes independent `gemini-4-carbon-high` editorial review (`b3-release-policy/3`), `check-v3-prose-hygiene.mjs --strict` (`offenders = 0`), `check-v3-reachability.mjs --strict` (`0` dead units, `0` shadowed `LEVEL_C`), and `buildV3Release.mjs --check`.
  - AC2: Any unit interacting with an existing `LEVEL_C` cell preserves `MDC-LEVELC/2` `derived_fallback` behavior (`0` shadowed cells); locally absent `J1 問天梁` stays strictly blocked.
- verification: node --test backend/test/supportingP13fJ1Explicit.test.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P1` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13B-08, P13E-08, P13F-01) | SCOPE009_GATED | SINGLE_WRITER_RELEASE` · Size: `L`
- Current state: `SUP_EXP=230` (100% pure-`J2` / early cohorts); `0` local `J1` Q&A supporting explicit units released.
- Domain gap: `G13-03` (first bounded `J1` supporting explicit cohort).
- Evidence: `PHASE_13_RESEARCH_AND_DECISION_BACKLOG.md` §2 #5 & §4.1.
- Expected chart-level impact: Raises `SUP_EXP` from `230 -> ~240–248`, expanding `TIER_1B` explicit supporting coverage on real charts.
- Authority requirements: Active `MDC-CT13-06-J1/1` via `P13B-08`.
- Independent review requirements: `gemini-4-carbon-high` editorial review + `b3-reviewer` audit.
- Exit conditions: All approved `J1` supporting units live and reachable; `0` shadowed `LEVEL_C` cells; `0` regressions.
- PR & merge evidence: `[Anti1] Phase 13F-2: Publish bounded J1 Q&A and Fawei Lun supporting cohort`.

### P13F-03: Conservative `P2:van_khuc:tai_bach:5..6` fail-closed `家忌` successor assessment
- depends_on: [P13F-02]
- reqs: REQ6, INV1, INV6, INV9, INV12
- scope: docs/knowledge/research/v3-p2-p13f-van-khuc-tai-bach/, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- interfaces:
  - Produces: conservative textual audit of J2:654 separating clean non-家忌 limbs from VH-B2-04 scribal hold, authoring P2:van_khuc:tai_bach:5..6 ONLY if independently sound and reachable (otherwise recording honest NO_CLEAN_SUCCESSOR_WITHOUT_SCRIBAL_RULING)
  - Consumes: P13F-02 release artifact and Phase 12C rejection records for P2:van_khuc:tai_bach:3..4
- acceptance_criteria:
  - AC1: Preserves `P2:van_khuc:tai_bach:3` and `:4` permanently `WITHHELD` (`0` `publicContent`); strictly refuses to guess or silently emend `家忌` (`VH-B2-04`).
  - AC2: If clean non-`家忌` `:5..:6` limbs qualify, publishes them only after independent `gemini-4-carbon-high` approval and full hygiene/reachability pass; otherwise commits the honest fail-closed disposition report with `0` forced releases.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && npm run docs:links
- Priority: `P2` · Readiness: `RESEARCH_REQUIRED` · Execution eligibility: `WAITING_PREREQ (P13F-02) | SINGLE_WRITER_RELEASE` · Size: `S`
- Current state: `P2:van_khuc:tai_bach:3..4` were honestly `AI_REJECTED` / `WITHHELD` in Phase 12C due to `VH-B2-04` `家忌` scribal hold.
- Domain gap: `G13-03` (clean disposition of Phase 12C `van_khuc:tai_bach` rejection).
- Evidence: `CURRENT_STATUS.md` Phase 12C (`23` `WITHHELD`).
- Expected chart-level impact: Adds up to `2` clean `Tài Bạch` supporting explicit readings if source-sound, or records an honest fail-closed hold.
- Authority requirements: None (`0` new authority keys; strict fail-closed on scribal corruption).
- Independent review requirements: `Carbon Medium` scribal audit + `gemini-4-carbon-high` editorial review if `:5..:6` authored.
- Exit conditions: Either `:5..:6` cleanly released or formal fail-closed disposition recorded; `:3..:4` stay `WITHHELD`.
- PR & merge evidence: `[Anti1] Phase 13F-3: Conservative P2:van_khuc:tai_bach:5..6 assessment`.

### P13F-04: Authorized multi-source gap inventory & research queue (honestly preserving external holds)
- depends_on: [P13F-03]
- reqs: REQ6, INV5, INV10, INV12
- scope: docs/knowledge/research/phase13f-source-gap-inventory/PHASE13F_SOURCE_GAP_INVENTORY.md, docs/knowledge/research/phase13f-source-gap-inventory/source-gap-queue.v1.json
- watched_paths: docs/engineering/release-preparation/phase10d-multisource-and-supporting/PHASE10D_MULTISOURCE_AND_SUPPORTING_AUDIT.md, docs/knowledge/sources.json
- interfaces:
  - Produces: post-Wave-13F ranked source-acquisition and paleographic clearance backlog quantifying exact chart-level leverage of each externally blocked source family
  - Consumes: P13F-01..03 outcomes and P13A-06 residual unknowns
- acceptance_criteria:
  - AC1: Explicitly documents and preserves `OD-SRC-TB-01`, `GATE-PLATE-NAJ-03` (`27` W1 supporting cells), `OD-RIGHTS-WIKISOURCE-02` (`23` WS1/WS2 supporting cells), `OD-SUP-KV-01`, `OD-SUPBR-EXT-01`, `OD-SUP-QUANTITY-01`, absent local `J1 問天梁`, and print *Trung Châu*/*Khâm Thiên*/Ming `J6` casebooks.
  - AC2: Ranks future Owner acquisition priorities by distinct empty-chart impact with `0` fabricated excerpts or rights claims.
- verification: npm run docs:links
- Priority: `P2` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13F-03) | DOCS_ONLY` · Size: `S`
- Current state: Multi-source inventory dates to Phase 10D (`f9bf2132`), predating Phases 11, 12, and 13F.
- Domain gap: `G13-03` (clear post-13F visibility into external source boundaries).
- Evidence: `PHASE_13_RESEARCH_AND_DECISION_BACKLOG.md` §3–4.
- Expected chart-level impact: Honest roadmap transparency (`0` runtime changes).
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` provenance check.
- Exit conditions: Inventory JSON + MD committed LF-only; `docs:links` exits `0`.
- PR & merge evidence: `[Anti1] Phase 13F-4: Post-13F authorized multi-source gap inventory`.

---

#### Wave 13G — Category-C Formations (`29 -> 42`, Stretch `50`) & Multi-Star Logic (`6` tasks)

### P13G-01: Wire Neon AST/evaluator & `scope006FormationReadiness.js` updates (`NEON-P5C-01..05`)
- depends_on: [P13B-08]
- reqs: REQ7, INV3, INV4, INV9, INV12
- scope: backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js, backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js, backend/src/knowledge/semantics/formationsV3/d2FormationAuthority.js, backend/src/knowledge/semantics/formationsV3/lifecycleEngine.js, backend/test/scope006FormationReadiness.test.mjs
- watched_paths: backend/src/knowledge/semantics/formationsV3/catalogV1.js, backend/src/knowledge/semantics/formationsV3/definitions.js, docs/planning/adoption/v2/SCOPE009-FORM.ai-delegated.v2.json
- interfaces:
  - Produces: hardened AST/evaluator implementations for all 13 Category-C formations (NEON-P5C-01..05: combo_15 Menh/Than fix, dinggui-01 AST, dingfu-02 anchors+caveat, dingfu-03 v2 re-pin, FD-V05A/V11A/V38B tie-breaks, combo_03/27 CONV-HOI-HOP-ZONE, combo_19 anchor) while preserving FD-P57, FD-P58, and FREL-01 byte-identical
  - Consumes: P13B-08 active MDC-SCOPE009-FORM/1 authority keys
- acceptance_criteria:
  - AC1: All `13` Category-C definitions pass deterministic AST evaluation (`positive`, `near_miss`, and `unresolved` witnesses), preserving `FD-P57` (`284e9ab5...`), `FD-P58` (`46e7cd0b...`), and `FREL-01` byte-identical and keeping `CONV-CHIEU-ZONE`/`CONV-HOP-CHIEU-ZONE`, `D-5` borrowing, and breaking `undefined_set` clauses strictly fail-closed.
  - AC2: Zero automatic V3 editorial releases (`v3-release.v1.json` untouched in `P13G-01`); `scope006FormationReadiness.test.mjs` and all formation tests PASS.
- verification: node --test backend/test/scope006FormationReadiness.test.mjs backend/test/formationsV3*.test.mjs && node backend/scripts/buildV3Release.mjs --check
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13B-08) | PARALLEL_SAFE_WITH_13E_13F` · Size: `L`
- Current state: `NEON-P5C-01..05` AST/readiness updates for Category-C formations remain unwired pending `MDC-SCOPE009-FORM/1`.
- Domain gap: `G13-04` (runtime AST prerequisite for all `13` Cat-C formations).
- Evidence: `docs/planning/adoption/contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md` & `OWNER_DECISION_DELTA_PHASE5C.md`.
- Expected chart-level impact: Engine readiness for `13` Category-C formations (`0` live prose changes until `P13G-02..04`).
- Authority requirements: Active `MDC-SCOPE009-FORM/1` via `P13B-08`.
- Independent review requirements: `b3-architecture-reviewer` + `b3-security-reviewer` audit of fail-closed AST boundaries & `FD-P57`/`FD-P58` immutability.
- Exit conditions: All `13` Cat-C AST evaluators tested and green; `0` unauthorized releases.
- PR & merge evidence: `[Anti1] Phase 13G-1: Wire NEON-P5C-01..05 Category-C formation ASTs and readiness`.

### P13G-02: Release Category-C Formations Batch 1 (`tai_loc_giap_ma:1`, `combo_01`, `combo_03`, `combo_19`, `combo_27`; `29 -> 34`)
- depends_on: [P13F-03, P13G-01]
- reqs: REQ7, INV1, INV3, INV6, INV9, INV12
- scope: docs/engineering/release-preparation/formations-p13g-catc-batch1/, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/, backend/test/interpretationV3P3Runtime.test.mjs
- watched_paths: backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js, backend/src/knowledge/v3Release/v3Runtime.js
- interfaces:
  - Produces: 5 newly released P3:formation:* units (tai_loc_giap_ma:1 unlocked from WITHHELD, combo_01 Tu Phu Dong Cung, combo_03 Co Nguyet Dong Luong, combo_19, combo_27) advancing FORMATION 29 -> 34
  - Consumes: P13G-01 ASTs, P13B-08 active MDC-SCOPE009-FORM/1 keys, P13F-03 merged release artifact
- acceptance_criteria:
  - AC1: Every unit carries exact `OD-S6-*` mandatory disclosures (`Hóa Lộc` note on `tai_loc_giap_ma:1`, `tam_hop` disclosure + `Thiên Di` near-miss on `combo_03`/`combo_27`, `3.30. Thiên Mã` omission note on `combo_19`, fail-closed breaking `undefined_set` on `combo_01`/`combo_27`) and fresh independent `gemini-4-carbon-high` editorial review.
  - AC2: Passes `check-v3-prose-hygiene.mjs --strict` (`offenders = 0`), `check-v3-reachability.mjs --strict` (`5/5` reachable on real `ENGINE_CAST` charts), `buildV3Release.mjs --check`, and `check-star-ledger.mjs`.
- verification: node --test backend/test/interpretationV3P3Runtime.test.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13F-03, P13G-01) | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: `tai_loc_giap_ma:1` is `WITHHELD` (`0` `publicContent`); `combo_01`, `combo_03`, `combo_19`, `combo_27` are unregistered in `v3-release.v1.json`.
- Domain gap: `G13-04` (iconic classical formations like *Cơ Nguyệt Đồng Lương* and *Tử Phủ Đồng Cung* absent from public V3).
- Evidence: `DECISION_CONTRACT_SCOPE006_FORM_V2.md` & `OWNER_DECISION_DELTA_PHASE5C.md`.
- Expected chart-level impact: Unlocks `5` high-frequency classical formations (`TIER_1C`), lifting `FORMATION: 29 -> 34` across real charts & Tết 2027.
- Authority requirements: Active `MDC-SCOPE009-FORM/1` (`P13B-08`).
- Independent review requirements: `gemini-4-carbon-high` (`b3-release-policy/3`) editorial review + `b3-reviewer` audit.
- Exit conditions: `5/5` Batch-1 formations `RELEASED` & reachable (`0` hygiene offenders, `0` clean losses).
- PR & merge evidence: `[Anti1] Phase 13G-2: Release Category-C Formations Batch 1 (FORMATION 29->34)`.

### P13G-03: Release Category-C Formations Batch 2 (`combo_05`, `combo_11`, `combo_15`, `combo_38`; `34 -> 38`)
- depends_on: [P13G-02]
- reqs: REQ7, INV1, INV3, INV6, INV9
- scope: docs/engineering/release-preparation/formations-p13g-catc-batch2/, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/, backend/test/interpretationV3P3Runtime.test.mjs
- watched_paths: backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js
- interfaces:
  - Produces: 4 newly released P3:formation:* units (combo_05/FD-V05A, combo_11/FD-V11A, combo_15/W3-GATED-01-COMBO_15, combo_38/FD-V38B) advancing FORMATION 34 -> 38
  - Consumes: P13G-02 release artifact and P13G-01 ASTs
- acceptance_criteria:
  - AC1: Preserves `PROOF-09` partial-impossibility notices (`combo_05`, `combo_38` `FD-V38A` Sửu impossibility), `combo_15` `Mệnh`/`Thân` AST & `w1_tongyuan_E:77` pin, `winner: null` multi-school peer disclosure, and fresh `gemini-4-carbon-high` reviews.
  - AC2: Passes `check-v3-prose-hygiene.mjs --strict`, `check-v3-reachability.mjs --strict` (`4/4` reachable), `buildV3Release.mjs --check`, and `check-star-ledger.mjs`.
- verification: node --test backend/test/interpretationV3P3Runtime.test.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13G-02) | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: `combo_05`, `combo_11`, `combo_15`, `combo_38` remain gated behind `OD-S6-MULTI-SCHOOL-CONTESTED-01`.
- Domain gap: `G13-04` (multi-school contested formations).
- Evidence: `OWNER_DECISION_DELTA_PHASE5C.md:71`.
- Expected chart-level impact: Advances `FORMATION: 34 -> 38` with transparent multi-school peer attribution (`winner: null`).
- Authority requirements: Active `MDC-SCOPE009-FORM/1` (`P13B-08`).
- Independent review requirements: `gemini-4-carbon-high` editorial review + `b3-reviewer` audit.
- Exit conditions: `4/4` Batch-2 formations `RELEASED` & reachable (`0` hygiene offenders, `0` clean losses).
- PR & merge evidence: `[Anti1] Phase 13G-3: Release Category-C Formations Batch 2 (FORMATION 34->38)`.

### P13G-04: Release Category-C Formations Batch 3 (`combo_25`, `dinggui-01`, `dinggui-25`, `dingfu-02`; `38 -> 42`)
- depends_on: [P13G-03]
- reqs: REQ7, INV1, INV3, INV6, INV9
- scope: docs/engineering/release-preparation/formations-p13g-catc-batch3/, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/, backend/test/interpretationV3P3Runtime.test.mjs
- watched_paths: backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js
- interfaces:
  - Produces: final 4 Category-C P3:formation:* units (combo_25 with strict CONTESTED/UNRESOLVED bare-Loc boundary if scoped, dinggui-01, dinggui-25, dingfu-02 with anchors ["menh","tai_bach"]) completing 13/13 Category-C closure (FORMATION 38 -> 42)
  - Consumes: P13G-03 release artifact and P13G-01 ASTs
- acceptance_criteria:
  - AC1: Honors exact `MDC-SCOPE009-FORM/1` disposition for `combo_25` (if `P13B-02` keeps `combo_25` `CONTESTED/UNRESOLVED`, leaves it honestly held and records `41/42` transparently; never overrides an adversarial hold!), pins `dingfu-02` *Thái Vi Phú* / `加吉曜` non-gating caveat, and keeps `dinggui-01` breaking `undefined_set` fail-closed.
  - AC2: Every released unit carries fresh `gemini-4-carbon-high` approval and passes strict hygiene, reachability, and ledger checks.
- verification: node --test backend/test/interpretationV3P3Runtime.test.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `CONDITIONAL` · Execution eligibility: `WAITING_PREREQ (P13G-03) | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: Final `4` Category-C formations complete the `29`-formation Scope-006 campaign (`15` Cat-B + `13` Cat-C + `dinggui-08` already handled in Scope-007).
- Domain gap: `G13-04` (closes remaining Scope-006 Category-C queue).
- Evidence: `DECISION_CONTRACT_SCOPE006_FORM_V2.md` & `OWNER_DECISION_DELTA_PHASE5C.md`.
- Expected chart-level impact: Advances `FORMATION: 38 -> 42` (`100%` of authorized Category-C formations live).
- Authority requirements: Active `MDC-SCOPE009-FORM/1` (`P13B-08`).
- Independent review requirements: `gemini-4-carbon-high` editorial review + `b3-reviewer` audit.
- Exit conditions: All authorized Batch-3 formations `RELEASED` & reachable (`0` hygiene offenders, `0` clean losses).
- PR & merge evidence: `[Anti1] Phase 13G-4: Release Category-C Formations Batch 3 (FORMATION 38->42)`.

### P13G-05: Verify 4-axis lifecycle (`Thành/Phá/Biến/Cứu Giải`), order-invariance & multi-formation non-netting across all `42` formations
- depends_on: [P13G-04]
- reqs: REQ7, INV3, INV4, INV5
- scope: backend/src/knowledge/semantics/formationsV3/lifecycleEngine.js, backend/test/phase13gFormationLifecycle42.test.mjs, backend/scripts/runTests.mjs
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json, backend/src/knowledge/v3Release/v3Execution.js
- interfaces:
  - Produces: exhaustive 42-formation lifecycle regression suite verifying thanhCach/phaCach/bienCach/cuuGiai witness triples, permutation order-invariance, and non-netted simultaneous formation serving
  - Consumes: P13G-04 42-formation release artifact
- acceptance_criteria:
  - AC1: Verifies every released formation (`1..42`) has canonical `formationId`/`definitionId`/`unitId` parity, `winner: null`, `scoring: 'NONE'`, `netting: false`, and deterministic order-invariant output under reversed input permutations.
  - AC2: Confirms `0` legacy `formulaV1` prose exposure and `0` double counting of formation-only hits on `grid1728`.
- verification: node --test backend/test/phase13gFormationLifecycle42.test.mjs && node scripts/release/check-v3-reachability.mjs --strict
- Priority: `P1` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13G-04) | W13G` · Size: `M`
- Current state: Lifecycle parity was verified up to `28`/`29` formations in Phase 10F/12C.
- Domain gap: `G13-04` (multi-formation interaction stability at `42` formations).
- Evidence: `PHASE10H_FINAL_EVALUATION_REPORT.md` §7 (`10F`).
- Expected chart-level impact: Guarantees deterministic, contradiction-preserving multi-formation behavior across real charts.
- Authority requirements: None (`0` new authority keys).
- Independent review requirements: `b3-reviewer` + `b3-performance-reviewer` check.
- Exit conditions: `phase13gFormationLifecycle42.test.mjs` registered in `runTests.mjs` and green.
- PR & merge evidence: `[Anti1] Phase 13G-5: 42-formation 4-axis lifecycle and order-invariance suite`.

### P13G-06: Stretch pure-source classical formation research & optional governed additions (`42 -> 50` stretch)
- depends_on: [P13G-05]
- reqs: REQ7, INV1, INV3, INV6, INV9
- scope: docs/knowledge/research/v3-p3-p13g-stretch-formations/, docs/engineering/release-preparation/formations-p13g-stretch/, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js
- interfaces:
  - Produces: classical source audit of up to 8 additional pure-source Ming W1 / J2 formations requiring zero unapproved conventions beyond Scope-009, releasing only verified candidates that pass full editorial and reachability gates
  - Consumes: P13G-05 42-formation baseline and locally pinned Ming W1 / J2 transcriptions
- acceptance_criteria:
  - AC1: Every stretch formation requires `0` new authority keys beyond active `AUTHORITY_V2`, cites exact local SHA-256 source span, has `>= 1` positive + `>= 1` near-miss `ENGINE_CAST` witness, and passes independent `gemini-4-carbon-high` editorial review.
  - AC2: Strictly non-blocking stretch task — if fewer than `8` qualify without new authority, publishes only the verified subset and documents the remainder honestly in the research memo (`0` gate weakening).
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P2` · Readiness: `RESEARCH_REQUIRED` · Execution eligibility: `WAITING_PREREQ (P13G-05) | OPTIONAL_STRETCH | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: `42` formations cover the Scope-006 queue; additional pure Ming `W1` / `J2` formations exist in `catalogW1Ext.js` (`33` definitions).
- Domain gap: `G13-04` (stretch formation depth `42 -> 50`).
- Evidence: `backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js`.
- Expected chart-level impact: Optional `+1..+8` classical formations (`TIER_1C`) on real charts without new authority.
- Authority requirements: None beyond Scope-009 (`0` new keys).
- Independent review requirements: `Carbon Medium` source verification + `gemini-4-carbon-high` editorial review.
- Exit conditions: Research memo committed; any qualifying units released cleanly with `0` hygiene offenders.
- PR & merge evidence: `[Anti1] Phase 13G-6: Stretch classical formations research and verified additions`.

---

#### Wave 13H — Deep Cross-Palace Interpretation & Structural Synthesis (`5` tasks)

### P13H-01: Fix `releasedSynthesisSections.js:433-489` to bind all `29` (and dynamically all `42+`) released `P3:formation:*` units
- depends_on: [P13A-06]
- reqs: REQ8, INV4, INV9, INV12
- scope: backend/src/interpretation/releasedSynthesisSections.js, backend/test/releasedSynthesisSections.test.mjs, backend/test/releasedSynthesis.test.mjs
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json, backend/src/knowledge/semantics/formationsV3/catalogV1.js, backend/src/knowledge/semantics/formationsV3/catalogW1.js, backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js
- interfaces:
  - Produces: SC-04 canonical catalog-driven getReleasedP3FormationCatalog() binding 100% of released P3:formation:* units (immediately fixing 19 invisible formations at 78bac5be and automatically picking up all Wave 13G releases!)
  - Consumes: canonical v3-release.v1.json and trusted formation catalogs (catalogV1, catalogW1, catalogW1Ext)
- acceptance_criteria:
  - AC1: Replaces the stale 11-entry `CANONICAL_P3_FORMATION_BINDINGS` hardcode at `releasedSynthesisSections.js:433-489` with canonical catalog binding covering **all `29/29`** currently released `P3:formation:*` units (and automatically `42/42`+ after Wave 13G), verifying `publication === 'released'`, `SHA256_HEX_RE.test(contentDigest)`, and non-empty `attributionVi`.
  - AC2: Strictly fails closed on `WITHHELD` formations (`tai_loc_giap_ma:1` returns `null` while withheld), never imports private experimental modules, and adds regression tests proving all `19` previously invisible formations now resolve cleanly in `releasedSynthesisSections` and `/api/v3/structural-synthesis`.
- verification: node --test backend/test/releasedSynthesisSections.test.mjs backend/test/releasedSynthesis.test.mjs backend/test/wave16CalendarAndRuntimeIntegration.test.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13A-06) | ZERO_NEW_AUTHORITY | PARALLEL_SAFE_WITH_13B_13C` · Size: `M`
- Current state: `releasedSynthesisSections.js:439-451` hardcodes only `11` formation bindings (`10` released + `1` withheld), silently hiding **`19/29` released formations** from synthesis!
- Domain gap: `G13-04` (critical P0 production visibility bug!).
- Evidence: `backend/src/interpretation/releasedSynthesisSections.js:433-489` inspected verbatim.
- Expected chart-level impact: Immediately surfaces `19` already-released formations (and later all `42+`) across whole-chart structural synthesis on real charts!
- Authority requirements: None (`0` new authority keys; pure bugfix reading canonical `v3-release.v1.json`).
- Independent review requirements: `b3-security-reviewer` + `b3-architecture-reviewer` audit of fail-closed `WITHHELD` guard & digest binding.
- Exit conditions: `Object.keys(getReleasedP3FormationCatalog()).length === releasedFormationCount` (`29` at 13H-01, `42+` after 13G); all synthesis tests PASS.
- PR & merge evidence: `[Anti1] Phase 13H-1: Bind all released P3 formations in releasedSynthesisSections (fix 19 invisible formations)`.

### P13H-02: Wire `NHAT_LUC_1_6` (Nhị Hợp 1–6) & `KHI_SO_VI_1_9` (Khí Số Vị 1–9) structural geometry
- depends_on: [P13H-01]
- reqs: REQ8, INV3, INV4, INV5, INV12
- scope: backend/src/interpretation/releasedSynthesisSections.js, backend/src/engine/palaceRelation.js, backend/test/releasedSynthesisSections.test.mjs
- watched_paths: backend/src/knowledge/semantics/domainContracts/contracts.js, backend/src/interpretation/d5VoChinhDieu.js
- interfaces:
  - Produces: deterministic NHAT_LUC_1_6 and KHI_SO_VI_1_9 structural geometry nodes in releasedSynthesisSections.js with causalRelation: 'NOT_ASSERTED', method: 'NONE', and canonical palaceId identities
  - Consumes: P13H-01 synthesis module and palaceRelation.js
- acceptance_criteria:
  - AC1: Computes exact `NHAT_LUC_1_6` (branch Nhị Hợp pairs: Tý–Sửu, Dần–Hợi, Mão–Tuất, Thìn–Dậu, Tỵ–Thân, Ngọ–Mùi) and `KHI_SO_VI_1_9` (1–9 palace khí-số relation) for every palace using canonical `palaceId` / `functionId` identities (`0` prose parsing).
  - AC2: Strictly structural/evidence-indexed (`scoring: 'NONE'`, `netting: false`, `winner: null`, `borrowedStarsMutateOccupancy: false`, `datedEventProblems() === 0`), failing closed on `BOUNDARY_UNCERTAIN` dates.
- verification: node --test backend/test/releasedSynthesisSections.test.mjs backend/test/releasedSynthesis.test.mjs backend/test/palaceRelation.test.mjs
- Priority: `P1` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13H-01) | W13H` · Size: `M`
- Current state: Layer 5 displays basic `nhiHop` geometry in UI, while backend structural synthesis lacks canonical `NHAT_LUC_1_6` and `KHI_SO_VI_1_9` cross-palace linkage nodes.
- Domain gap: `G13-06` (structural cross-palace geometry depth in `TIER_4`).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §6.2.
- Expected chart-level impact: Enriches `TIER_4` cross-palace structural context across all `12` palaces on every real chart.
- Authority requirements: None (`0` new authority keys; strictly geometry/index linkage under existing `MDC-D4-SUMMARY/1` & `MDC-D5-MENH-STRUCT/1`).
- Independent review requirements: `b3-architecture-reviewer` check on `D5-S2` zero-borrowing & no-prose-invention invariant.
- Exit conditions: All 12 branch pairs & 1–9 relations verified by unit tests with `0` regressions.
- PR & merge evidence: `[Anti1] Phase 13H-2: Wire NHAT_LUC_1_6 and KHI_SO_VI_1_9 cross-palace geometry`.

### P13H-03: Wire all `6` core cross-palace reader journeys (`Mệnh–Thân`, `Mệnh–Tài–Quan–Di`, `Phu Thê–Phúc Đức`, `Tài Bạch–Điền Trạch`, `Quan Lộc–Thiên Di`, `Tử Tức–Phúc Đức`)
- depends_on: [P13H-02]
- reqs: REQ8, INV1, INV3, INV4, INV6
- scope: backend/src/interpretation/releasedSynthesisSections.js, backend/src/routes/v3StructuralSynthesisRoutes.js, backend/test/phase13hCrossPalaceJourneys.test.mjs, backend/scripts/runTests.mjs
- watched_paths: backend/src/interpretation/releasedSynthesis.js, backend/src/knowledge/v3Release/v3ChartReadings.js
- interfaces:
  - Produces: SC-05 canonical 6-journey cross-palace synthesis projections citing released unitIds, formationIds, and NHAT_LUC_1_6 / KHI_SO_VI_1_9 geometry without scoring or netting
  - Consumes: P13H-01 formation catalog and P13H-02 cross-palace geometry
- acceptance_criteria:
  - AC1: Delivers all `6` journeys (`menh_than`, `menh_tai_quan_di`, `phu_the_phuc_duc`, `tai_bach_dien_trach`, `quan_loc_thien_di`, `tu_tuc_phuc_duc`) citing exact released `unitId`s / `formationId`s, preserving `tu_tuc` deduplication and explicit `not_evaluable` disclosures (`0` fabricated prose).
  - AC2: Enforces payload cap `<= 256 KiB`, `scoring: 'NONE'`, `netting: false`, `winner: null`, `datedEventProblems() === 0`, and `0` private leak keys (`m6m7ConsistencyAuditor.js` leak ban respected).
- verification: node --test backend/test/phase13hCrossPalaceJourneys.test.mjs backend/test/releasedSynthesisSections.test.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13H-02) | W13H` · Size: `M`
- Current state: Phase 9F delivered `Mệnh–Tài–Quan` and `Phu Thê–Mệnh–Phúc Đức–Tử Tức`; `Mệnh–Thân`, `Tài Bạch–Điền Trạch`, `Quan Lộc–Thiên Di`, and `Tử Tức–Phúc Đức` lack dedicated canonical journeys.
- Domain gap: `G13-06` (holistic cross-palace reader comprehension).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §6.2.
- Expected chart-level impact: Connects isolated single-palace cards into coherent `6`-journey whole-chart narratives (`TIER_4` + `thanHostPalace`).
- Authority requirements: None (`0` new authority keys; reuses authorized `MDC-D4-SUMMARY/1` & `MDC-D5-MENH-STRUCT/1` boundaries).
- Independent review requirements: `b3-architecture-reviewer` + `b3-security-reviewer` leak-guard audit.
- Exit conditions: `phase13hCrossPalaceJourneys.test.mjs` registered in `runTests.mjs` and green across all `6` journeys.
- PR & merge evidence: `[Anti1] Phase 13H-3: Wire all 6 core cross-palace reader journeys`.

### P13H-04: Align `/api/v3/structural-synthesis` backend/frontend DTO parity & contract tests
- depends_on: [P13H-03]
- reqs: REQ8, INV4, INV7, INV8
- scope: frontend/src/tuvi/readingLayers.js, frontend/src/tuvi/v3PublicInterpretations.js, frontend/src/tuvi/v3PublicClient.js, backend/test/publicApiContract.test.mjs, frontend/src/tuvi/readingLayers.test.js, docs/engineering/PUBLIC_API_CONTRACT_V1.md
- watched_paths: backend/src/routes/v3StructuralSynthesisRoutes.js, backend/src/interpretation/releasedSynthesisSections.js
- interfaces:
  - Produces: 100% FE/BE DTO parity on POST /api/v3/structural-synthesis covering all 29..42 bound formations, NHAT_LUC_1_6, KHI_SO_VI_1_9, and 6 cross-palace journeys plus updated PUBLIC_API_CONTRACT_V1.md
  - Consumes: P13H-03 route payload
- acceptance_criteria:
  - AC1: Frontend parser consumes exact backend fields (`formationId`, `definitionId`, `journeys`, `nhatLuc16`, `khiSoVi19`, `reasonCodes`) with zero `normalizeFormationName` fallback joins and zero silent field drops.
  - AC2: Backend `publicApiContract.test.mjs`, frontend `readingLayers.test.js`, and `npm run docs:links` PASS with `0` PII exposure.
- verification: node --test backend/test/publicApiContract.test.mjs && npm --prefix frontend test -- readingLayers v3PublicInterpretations && npm run docs:links
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13H-03) | W13H` · Size: `M`
- Current state: Frontend synthesis layers lag newly added backend formation bindings and 6-journey DTOs.
- Domain gap: `G13-06` (FE/BE structural synthesis parity).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §6.2.
- Expected chart-level impact: Ensures every backend formation & cross-palace journey reaches the live reader UI accurately.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` contract parity audit.
- Exit conditions: Contract tests and Vitest suites green; `PUBLIC_API_CONTRACT_V1.md` synced.
- PR & merge evidence: `[Anti1] Phase 13H-4: Align /api/v3/structural-synthesis FE/BE DTO parity`.

### P13H-05: Harden cross-palace deduplication, contradiction display & deterministic priority ordering (zero scoring/netting)
- depends_on: [P13H-04]
- reqs: REQ8, INV1, INV3, INV4, INV6
- scope: backend/src/interpretation/releasedSynthesisSections.js, frontend/src/tuvi/readingLayers.js, backend/test/phase13hCrossPalaceJourneys.test.mjs, frontend/src/tuvi/readingLayers.test.js
- watched_paths: backend/src/knowledge/semantics/formationsV3/structure.js
- interfaces:
  - Produces: canonical unitId/formationPeerDedupeKey deduplication, explicit side-by-side countervailing contradiction grouping, and deterministic epistemic priority ordering (TIER_1A > TIER_1C > TIER_1B > TIER_2 > TIER_3 > TIER_4) with scoring: 'NONE', netting: false, winner: null
  - Consumes: P13H-04 aligned FE/BE synthesis pipeline
- acceptance_criteria:
  - AC1: Proves `0` duplicate evidence cards across overlapping cross-palace journeys, `100%` preservation of coexisting favourable + unfavourable evidence (`0%` polarity starvation), and identical ordering under input permutation.
  - AC2: Explicit tests verify `scoring === 'NONE'`, `netting === false`, `winner === null`, and `0` suppression of unresolved caveats.
- verification: node --test backend/test/phase13hCrossPalaceJourneys.test.mjs backend/test/releasedSynthesisSections.test.mjs && npm --prefix frontend test -- readingLayers
- Priority: `P1` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13H-04) | W13H` · Size: `M`
- Current state: Multi-palace journeys can surface repeated star cards or bury high-signal explicit findings under verbose `LEVEL_C` cards.
- Domain gap: `G13-06` (reader signal-to-noise clarity without scoring/netting).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §6.2.
- Expected chart-level impact: Cleaner, non-repetitive whole-chart readings preserving 100% of classical contradictions.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` audit of non-netting & permutation determinism.
- Exit conditions: Deduplication, contradiction, and ordering tests pass across both backend and frontend.
- PR & merge evidence: `[Anti1] Phase 13H-5: Cross-palace deduplication, contradiction display and deterministic ordering`.

---

#### Wave 13I — `LEVEL_C` Quality & Personalization (`3,132 -> 1,482` High-Dice Pairs, `< 1,500`) (`6` tasks)

### P13I-01: `REVISIONS-86` (`60` cards: `thien_quan`, `thien_phuc`, `thien_giai`, `dia_giai`, `thien_y` × 12 palaces; Dice `3,132 -> 2,802`)
- depends_on: [P13G-06]
- reqs: REQ9, INV1, INV2, INV6, INV9, INV10
- scope: docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-86.json, docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json, backend/src/knowledge/v3Release/v3Revisions.js, backend/src/knowledge/v3Release/v3-release.v1.json
- watched_paths: backend/src/knowledge/v3Release/supportingLevelCCohorts.js, scripts/release/check-v3-prose-hygiene.mjs
- interfaces:
  - Produces: 60 clean-room palace-specific LEVEL_C revisions (V3-QA-1443..1502) across thien_quan, thien_phuc, thien_giai, dia_giai, thien_y × 12 palaces with independent gemini-4-carbon-high reviews
  - Consumes: released supporting-star-release.v1.json + supporting-general-basis-79.txt + palaceCatalog.js (0 Tân Biên contact!)
- acceptance_criteria:
  - AC1: `60/60` cards `<= 599` served words, `0` raw Hán, `0` *Tân Biên* violations (`OD-SRC-TB-01`), `0` invented classical rules, `60/60` independent `gemini-4-carbon-high` approvals in `ai-release-ledger.json`.
  - AC2: `check-v3-prose-hygiene.mjs --strict` confirms `offenders = 0` and `LEVEL_C` Dice `>= 0.80` pairs drop `3,132 -> <= 2,802` (`-330`).
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13G-06) | ZERO_NEW_AUTHORITY | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: `thien_quan`, `thien_phuc`, `thien_giai`, `dia_giai`, `thien_y` each carry `66` high-Dice pairs (`330` total).
- Domain gap: `G13-05` (`LEVEL_C` cross-palace repetition).
- Evidence: `check-v3-prose-hygiene.mjs --strict` (`3,132` pairs / `847` cards) & Phase 12A PR `#1193` precedent.
- Expected chart-level impact: Eliminates `330` high-Dice repetitive supporting pairs across all `12` palaces on real charts.
- Authority requirements: None (`0` new authority keys; governed by `AI-QA-POST-RELEASE-01` + `MDC-LEVELC/1..2`).
- Independent review requirements: `gemini-4-carbon-high` (`b3-release-policy/3`) on all `60` cards.
- Exit conditions: `REVISIONS-86.json` pinned, `Dice <= 2,802`, `offenders = 0`.
- PR & merge evidence: `[Anti1] Phase 13I-1: REVISIONS-86 (60 Tier-C LEVEL_C cards; Dice 3132->2802)`.

### P13I-02: `REVISIONS-87` (`60` cards: `thien_duc`, `nguyet_duc`, `phuc_duc`, `long_tri`, `phuong_cac` × 12 palaces; Dice `2,802 -> 2,472`)
- depends_on: [P13I-01]
- reqs: REQ9, INV1, INV2, INV6, INV9, INV10
- scope: docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-87.json, docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json, backend/src/knowledge/v3Release/v3Revisions.js, backend/src/knowledge/v3Release/v3-release.v1.json
- watched_paths: scripts/release/check-v3-prose-hygiene.mjs
- interfaces:
  - Produces: 60 clean-room LEVEL_C revisions across thien_duc, nguyet_duc, phuc_duc, long_tri, phuong_cac × 12 palaces
  - Consumes: P13I-01 release artifact and clean-room supporting-star-release.v1.json
- acceptance_criteria:
  - AC1: `60/60` cards `<= 599` words, `0` *Tân Biên* text, `60/60` independent `gemini-4-carbon-high` approvals.
  - AC2: `check-v3-prose-hygiene.mjs --strict` confirms `offenders = 0` and `LEVEL_C` Dice `>= 0.80` pairs `<= 2,472` (`-330`).
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13I-01) | ZERO_NEW_AUTHORITY | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: `thien_duc`, `nguyet_duc`, `phuc_duc`, `long_tri`, `phuong_cac` each carry `66` high-Dice pairs (`330` total).
- Domain gap: `G13-05` (`LEVEL_C` personalization Batch 2).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §5.
- Expected chart-level impact: Eliminates `330` high-Dice pairs across all `12` palaces.
- Authority requirements: None (`0` new authority keys).
- Independent review requirements: `gemini-4-carbon-high` (`b3-release-policy/3`) on all `60` cards.
- Exit conditions: `REVISIONS-87.json` pinned, `Dice <= 2,472`, `offenders = 0`.
- PR & merge evidence: `[Anti1] Phase 13I-2: REVISIONS-87 (60 Tier-C LEVEL_C cards; Dice 2802->2472)`.

### P13I-03: `REVISIONS-88` (`60` cards: `tam_thai`, `bat_toa`, `an_quang`, `thien_quy`, `quoc_an` × 12 palaces; Dice `2,472 -> 2,142`)
- depends_on: [P13I-02]
- reqs: REQ9, INV1, INV2, INV6, INV9, INV10
- scope: docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-88.json, docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json, backend/src/knowledge/v3Release/v3Revisions.js, backend/src/knowledge/v3Release/v3-release.v1.json
- watched_paths: scripts/release/check-v3-prose-hygiene.mjs
- interfaces:
  - Produces: 60 clean-room LEVEL_C revisions across tam_thai, bat_toa, an_quang, thien_quy, quoc_an × 12 palaces
  - Consumes: P13I-02 release artifact and clean-room supporting-star-release.v1.json
- acceptance_criteria:
  - AC1: `60/60` cards `<= 599` words, `0` *Tân Biên* text, `60/60` independent `gemini-4-carbon-high` approvals.
  - AC2: `check-v3-prose-hygiene.mjs --strict` confirms `offenders = 0` and `LEVEL_C` Dice `>= 0.80` pairs `<= 2,142` (`-330`).
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13I-02) | ZERO_NEW_AUTHORITY | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: `tam_thai`, `bat_toa`, `an_quang`, `thien_quy`, `quoc_an` each carry `66` high-Dice pairs (`330` total).
- Domain gap: `G13-05` (`LEVEL_C` personalization Batch 3).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §5.
- Expected chart-level impact: Eliminates `330` high-Dice pairs across all `12` palaces.
- Authority requirements: None (`0` new authority keys).
- Independent review requirements: `gemini-4-carbon-high` (`b3-release-policy/3`) on all `60` cards.
- Exit conditions: `REVISIONS-88.json` pinned, `Dice <= 2,142`, `offenders = 0`.
- PR & merge evidence: `[Anti1] Phase 13I-3: REVISIONS-88 (60 Tier-C LEVEL_C cards; Dice 2472->2142)`.

### P13I-04: `REVISIONS-89` (`60` cards: `duong_phu`, `van_tinh`, `thien_tru`, `thien_tho`, `thien_hy` × 12 palaces; Dice `2,142 -> 1,812`)
- depends_on: [P13I-03]
- reqs: REQ9, INV1, INV2, INV6, INV9, INV10
- scope: docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-89.json, docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json, backend/src/knowledge/v3Release/v3Revisions.js, backend/src/knowledge/v3Release/v3-release.v1.json
- watched_paths: scripts/release/check-v3-prose-hygiene.mjs
- interfaces:
  - Produces: 60 clean-room LEVEL_C revisions across duong_phu, van_tinh, thien_tru, thien_tho, thien_hy × 12 palaces
  - Consumes: P13I-03 release artifact and clean-room supporting-star-release.v1.json
- acceptance_criteria:
  - AC1: `60/60` cards `<= 599` words, `0` *Tân Biên* text, `60/60` independent `gemini-4-carbon-high` approvals.
  - AC2: `check-v3-prose-hygiene.mjs --strict` confirms `offenders = 0` and `LEVEL_C` Dice `>= 0.80` pairs `<= 1,812` (`-330`).
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13I-03) | ZERO_NEW_AUTHORITY | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: `duong_phu`, `van_tinh`, `thien_tru`, `thien_tho`, `thien_hy` each carry `66` high-Dice pairs (`330` total).
- Domain gap: `G13-05` (`LEVEL_C` personalization Batch 4).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §5.
- Expected chart-level impact: Eliminates `330` high-Dice pairs across all `12` palaces.
- Authority requirements: None (`0` new authority keys).
- Independent review requirements: `gemini-4-carbon-high` (`b3-release-policy/3`) on all `60` cards.
- Exit conditions: `REVISIONS-89.json` pinned, `Dice <= 1,812`, `offenders = 0`.
- PR & merge evidence: `[Anti1] Phase 13I-4: REVISIONS-89 (60 Tier-C LEVEL_C cards; Dice 2142->1812)`.

### P13I-05: `REVISIONS-90` (`60` cards: `thien_khoc`, `thien_hu`, `dieu_khach`, `phuc_binh`, `tu_phu` × 12 palaces; Dice `1,812 -> 1,482`, `< 1,500`)
- depends_on: [P13I-04]
- reqs: REQ9, INV1, INV2, INV6, INV9, INV10
- scope: docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-90.json, docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json, backend/src/knowledge/v3Release/v3Revisions.js, backend/src/knowledge/v3Release/v3-release.v1.json
- watched_paths: scripts/release/check-v3-prose-hygiene.mjs
- interfaces:
  - Produces: 60 clean-room LEVEL_C revisions across thien_khoc, thien_hu, dieu_khach, phuc_binh, tu_phu × 12 palaces bringing total LEVEL_C high-Dice pairs below 1,500 (1,482, -1,650 total!)
  - Consumes: P13I-04 release artifact and clean-room supporting-star-release.v1.json
- acceptance_criteria:
  - AC1: `60/60` cards `<= 599` words, `0` *Tân Biên* text, strict `OD-INTERP-02` non-euphemising on unfavourable stars (`thien_khoc`, `thien_hu`, `dieu_khach`, `phuc_binh`), `60/60` independent `gemini-4-carbon-high` approvals.
  - AC2: `check-v3-prose-hygiene.mjs --strict` confirms `offenders = 0` and **`LEVEL_C` Dice `>= 0.80` pairs `<= 1,482` (`< 1,500` target achieved!)**.
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13I-04) | ZERO_NEW_AUTHORITY | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: `thien_khoc`, `thien_hu`, `dieu_khach`, `phuc_binh`, `tu_phu` complete the top `25` `66`-pair families.
- Domain gap: `G13-05` (crosses the `< 1,500` high-Dice stretch threshold!).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §5.
- Expected chart-level impact: Cuts total `LEVEL_C` high-Dice pairs by **`52.7%`** (`3,132 -> 1,482`, `-1,650`) across all `12` palaces.
- Authority requirements: None (`0` new authority keys).
- Independent review requirements: `gemini-4-carbon-high` (`b3-release-policy/3`) on all `60` cards.
- Exit conditions: `REVISIONS-90.json` pinned, `Dice <= 1,482`, `offenders = 0`.
- PR & merge evidence: `[Anti1] Phase 13I-5: REVISIONS-90 (60 Tier-C LEVEL_C cards; Dice 1812->1482 <1500)`.

### P13I-06: Optional Batch 6 `REVISIONS-91` (next `5` `66`-pair families; Dice `1,482 -> 1,152`) & `LEVEL_C` quality audit
- depends_on: [P13I-05]
- reqs: REQ9, INV1, INV2, INV6, INV9, INV10
- scope: docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-91.json, docs/knowledge/releases/v3-interpretation-units/ai-reviews/, docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json, backend/src/knowledge/v3Release/v3Revisions.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/engineering/release-preparation/phase13i-levelc-audit/PHASE13I_LEVELC_QUALITY_REPORT.md
- watched_paths: scripts/release/check-v3-prose-hygiene.mjs, backend/test/supportingLevelCQualityAudit.test.mjs
- interfaces:
  - Produces: optional 60-card REVISIONS-91 cohort (Dice 1,482 -> 1,152) if schedule capacity permits plus complete 847-card LEVEL_C quality, word-cap, fallback, and OD-SRC-TB-01 compliance report
  - Consumes: P13I-05 release artifact
- acceptance_criteria:
  - AC1: Verifies `847/847` `LEVEL_C` cards `<= 599` served words, `0` *Tân Biên* prose leaks, `0` shadowed fallback cells, and `supportingLevelCQualityAudit.test.mjs` PASS.
  - AC2: If capacity permits `REVISIONS-91`, all `60` cards pass `gemini-4-carbon-high` review reducing Dice to `<= 1,152`; if skipped cleanly, records `REVISIONS-91 DEFERRED_CAPACITY` while preserving `<= 1,482` exit gate.
- verification: node --test backend/test/supportingLevelCQualityAudit.test.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node backend/scripts/buildV3Release.mjs --check && npm run docs:links
- Priority: `P2` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13I-05) | OPTIONAL_STRETCH_PLUS_AUDIT | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: After `REVISIONS-90`, `<= 1,482` pairs remain across smaller/remaining supporting families.
- Domain gap: `G13-05` (stretch personalization & full `847`-card quality certification).
- Evidence: `PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md` §3.2.
- Expected chart-level impact: Certifies `847/847` `LEVEL_C` cards and optionally reduces repetition an extra `-330` pairs (`-> 1,152`).
- Authority requirements: None (`0` new authority keys).
- Independent review requirements: `gemini-4-carbon-high` (if `REVISIONS-91` authored) + `b3-reviewer` audit.
- Exit conditions: `PHASE13I_LEVELC_QUALITY_REPORT.md` committed; `supportingLevelCQualityAudit.test.mjs` PASS.
- PR & merge evidence: `[Anti1] Phase 13I-6: LEVEL_C quality audit and optional REVISIONS-91`.

---

#### Wave 13J — Complete Audit & Disposition of `23` `WITHHELD` + `6` Released-But-Unservable Units (`4` tasks)

### P13J-01: Reconcile all `6` released-but-unservable units & post-Scope-009 unlocked units (`thien_phu:phu_the:2`, `tai_loc_giap_ma:1`)
- depends_on: [P13C-04, P13E-01, P13G-02]
- reqs: REQ10, INV9, INV10, INV12
- scope: docs/engineering/release-preparation/phase13j-withheld-and-unservable/unservable-6-reconciliation.v1.json, backend/test/phase13jWithheldDisposition.test.mjs, backend/scripts/runTests.mjs
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json, scripts/release/check-v3-reachability.mjs
- interfaces:
  - Produces: machine-verified reconciliation of all 6 released-but-unservable units (M3:menh:thai_duong:02a, M3:menh:that_sat:02, P2M3:pha_quan:menh:25..28) plus live serving witnesses for unlocked P2:thien_phu:phu_the:2 and P3:formation:tai_loc_giap_ma:1
  - Consumes: P13C-04, P13E-01, P13G-02 merged release artifacts
- acceptance_criteria:
  - AC1: Proves live `ENGINE_CAST` reachability (`> 0` charts) for `P2M3:pha_quan:menh:25..28`, `M3:menh:that_sat:02`, `P2:thien_phu:phu_the:2`, and `P3:formation:tai_loc_giap_ma:1`.
  - AC2: Audits `M3:menh:thai_duong:02a` exhaustively and either proves a lawful `Tý`/`Ngọ` witness or documents it honestly as permanently `ALLOWLISTED_DEAD_DN_BOUNDARY_OPEN` (`0` predicate relaxation).
- verification: node --test backend/test/phase13jWithheldDisposition.test.mjs && node scripts/release/check-v3-reachability.mjs --strict
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13C-04, P13E-01, P13G-02) | W13J` · Size: `S`
- Current state: `6` released units (`1,593 - 1,587`) are unservable on `78bac5be`, plus `2` ready-to-unlock `WITHHELD` units (`thien_phu:phu_the:2`, `tai_loc_giap_ma:1`).
- Domain gap: `G13-02`, `G13-04` (closes `SERVED` vs `RELEASED` deficit).
- Evidence: `PHASE_13_RESEARCH_AND_DECISION_BACKLOG.md` §5.1–5.2.
- Expected chart-level impact: Confirms `+7` newly servable units across Mệnh, Phu Thê, and Tài Bạch.
- Authority requirements: Scope-009 already active from `P13B-08`.
- Independent review requirements: `b3-reviewer` reachability proof audit.
- Exit conditions: `phase13jWithheldDisposition.test.mjs` registered and green.
- PR & merge evidence: `[Anti1] Phase 13J-1: Reconcile 6 unservable units and unlocked Scope-009 units`.

### P13J-02: Audit & clean-successor disposition for `4` unsuperseded Phase 11B major rejections & `2` Phase 12C rejections
- depends_on: [P13I-06, P13J-01]
- reqs: REQ10, INV1, INV6, INV9, INV12
- scope: docs/knowledge/research/v3-p2-p13j-rejected-successors/, docs/engineering/release-preparation/major-p13j-rejected-successors/, backend/src/knowledge/v3Release/majorCompletionCohorts.js, backend/src/knowledge/v3Release/v3Inputs.js, backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/
- watched_paths: docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- interfaces:
  - Produces: clause-by-clause audit of P2:liem_trinh:tai_bach:4, P2:liem_trinh:tai_bach:6, P2:thien_co:quan_loc:5, P2:thai_duong:phu_the:3 (plus P13F-03 cross-reference for P2:van_khuc:tai_bach:3..4), authoring clean additive successors ONLY where editorial defects are genuinely resolvable under pure-J2
  - Consumes: P13I-06 release artifact and exact Phase 11B/12C AI rejection findings in ai-reviews/
- acceptance_criteria:
  - AC1: Never overwrites or deletes any rejected `:4`/`:6`/`:5`/`:3` `WITHHELD` record (`0` `publicContent` preserved); any new additive successor carries fresh independent `gemini-4-carbon-high` approval, `>= 1` positive + `>= 1` negative witness, and `0` prose-hygiene offenders.
  - AC2: Any unit whose rejection stemmed from genuine source ambiguity or external hold is honestly recorded as `PERMANENT_WITHHELD_SOURCE_AMBIGUOUS` (`0` forced releases).
- verification: node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs
- Priority: `P1` · Readiness: `RESEARCH_REQUIRED` · Execution eligibility: `WAITING_PREREQ (P13I-06, P13J-01) | SINGLE_WRITER_RELEASE` · Size: `M`
- Current state: `4` Phase 11B major rejections (`liem_trinh:tai_bach:4,6`, `thien_co:quan_loc:5`, `thai_duong:phu_the:3`) have no clean successor or final archival disposition yet.
- Domain gap: `G13-02` (closes remaining unsuperseded editorial rejections).
- Evidence: `PHASE_13_RESEARCH_AND_DECISION_BACKLOG.md` §5.1.
- Expected chart-level impact: Adds up to `4` clean Priority-4 (`Tài Bạch`/`Quan Lộc`/`Phu Thê`) explicit readings if source-sound, or cleanly closes them.
- Authority requirements: None (`0` new authority keys).
- Independent review requirements: `gemini-4-carbon-high` editorial review on any authored successor + `b3-reviewer` audit.
- Exit conditions: All `6` (`4` major + `2` supporting) rejections have explicit final disposition; `0` hygiene offenders.
- PR & merge evidence: `[Anti1] Phase 13J-2: Clean-successor disposition for unsuperseded Phase 11B/12C rejections`.

### P13J-03: Verify immutable archival & 1-to-1 successor traceability for all `15` permanently superseded/rejected `WITHHELD` records
- depends_on: [P13J-02]
- reqs: REQ10, INV9, INV12
- scope: docs/engineering/release-preparation/phase13j-withheld-and-unservable/withheld-15-immutable-audit.v1.json, backend/test/phase13jWithheldDisposition.test.mjs
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json, docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json
- interfaces:
  - Produces: automated ledger & artifact verification proving all 15 permanently superseded/rejected WITHHELD records (5 OD-PP-1 pha_quan + 2 pre-P10 + 8 P10/11B/11C superseded) remain immutable with 0 publicContent and exact successor unitId links
  - Consumes: P13J-02 release artifact and ai-release-ledger.json
- acceptance_criteria:
  - AC1: Verifies every one of the `15` records has `publication === 'withheld'`, `publicContent === null` (or absent), exact immutable ledger digest, and verified `supersededByUnitId` (or `OD-PP-1` permanent rejection code).
  - AC2: Automated test in `phase13jWithheldDisposition.test.mjs` fails immediately if any permanently withheld record gains `publicContent` or disappears from `v3-release.v1.json`.
- verification: node --test backend/test/phase13jWithheldDisposition.test.mjs && node scripts/release/check-star-ledger.mjs
- Priority: `P1` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13J-02) | W13J` · Size: `S`
- Current state: `15` permanently superseded/rejected `WITHHELD` records exist across Phases 5–12 without a unified automated traceability ledger.
- Domain gap: `G13-02` (audit completeness & immutability lock).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §4.
- Expected chart-level impact: Hardens `INV12` immutability & public/private isolation (`0` live chart mutations).
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-security-reviewer` leak-guard verification.
- Exit conditions: `15/15` immutable records verified green.
- PR & merge evidence: `[Anti1] Phase 13J-3: Immutable archival verification for 15 permanently superseded WITHHELD units`.

### P13J-04: Publish canonical `23` `WITHHELD` + `6` unservable closure ledger & enforce `0` `WITHHELD` `publicContent` invariants
- depends_on: [P13J-03]
- reqs: REQ10, INV9, INV12
- scope: docs/engineering/release-preparation/phase13j-withheld-and-unservable/PHASE13J_WITHHELD_CLOSURE_LEDGER.md, docs/engineering/release-preparation/phase13j-withheld-and-unservable/phase13j-closure-ledger.v1.json
- watched_paths: backend/src/knowledge/v3Release/v3-release.v1.json
- interfaces:
  - Produces: complete 29-row (23 WITHHELD + 6 unservable) Phase 13J disposition ledger reconciled 1-to-1 with live v3-release.v1.json and ai-release-ledger.json
  - Consumes: P13J-01..P13J-03 outputs
- acceptance_criteria:
  - AC1: Every single `WITHHELD` and unservable record on `78bac5be` (plus any honest Phase 13 rejection) is accounted for `100%` (`0` untracked units, `0` `WITHHELD` units with `publicContent`).
  - AC2: `check-v3-prose-hygiene.mjs --strict`, `buildV3Release.mjs --check`, and `npm run docs:links` exit `0`.
- verification: node --test backend/test/phase13jWithheldDisposition.test.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && npm run docs:links
- Priority: `P1` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13J-03) | W13J` · Size: `S`
- Current state: Scattered disposition notes across Phase 8B, 10E, 11B, 12C docs.
- Domain gap: `G13-02` (single auditable closure ledger).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §4.
- Expected chart-level impact: Guarantees transparent release-state accounting ahead of Wave 13L exit.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` reconciliation check.
- Exit conditions: Closure ledger JSON + MD committed LF-only; all checks exit `0`.
- PR & merge evidence: `[Anti1] Phase 13J-4: Canonical 23-WITHHELD and 6-unservable closure ledger`.

---

#### Wave 13K — User-Visible Reading Quality, `SUP_EXP` Latency Elimination & Accessibility (`4` tasks)

### P13K-01: Surface `SUP_EXP` directly in `v3ChartReadings.js` (bounded within `256 KiB` cap) or Layer 4/11 eliminating click latency
- depends_on: [P13H-05]
- reqs: REQ11, INV4, INV6, INV7, INV8
- scope: backend/src/knowledge/v3Release/v3ChartReadings.js, frontend/src/tuvi/chartReadings.js, frontend/src/tuvi/v3PublicClient.js, backend/test/productChartReadings.test.mjs, backend/test/v3ChartReadingsParityAndPerf.test.mjs, frontend/src/components/ChartReadings.test.jsx
- watched_paths: backend/src/knowledge/v3Release/v3Runtime.js, frontend/src/components/PalaceDetails.jsx
- interfaces:
  - Produces: SC-06 direct SUP_EXP explicit supporting reading delivery in /api/released-interpretations/v3/chart (measured ~31 KiB baseline vs 256 KiB cap) with deterministic overflow fallback to cached /v3 fetches and 0 LEVEL_C bulk embedding
  - Consumes: P13H-05 deduplicated ordering contract and v3ChartReadings.js
- acceptance_criteria:
  - AC1: Surfaces `SUP_EXP` (`regime === 'explicit_rule'`) readings directly in `/api/released-interpretations/v3/chart` (or pre-hydrated Layer 4/11 response) while **NEVER embedding `847` `LEVEL_C` derived cards** and strictly enforcing `Buffer.byteLength <= 256 * 1024` fail-closed (`0` whole-card truncation of `conditionVi`/`exclusionVi`/`cautionVi`/`sourceDisclosureVi`).
  - AC2: Measured across all `1,728` `grid1728` charts: `max payload <= 180 KiB` (safely under `256 KiB` cap), `0` click-latency round-trips for `SUP_EXP` cards when opening a palace, and `0` PII in payloads/logs.
- verification: node --test backend/test/productChartReadings.test.mjs backend/test/v3ChartReadingsParityAndPerf.test.mjs && npm --prefix frontend test -- ChartReadings
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13H-05) | W13K` · Size: `M`
- Current state: `v3ChartReadings.js` averages `~31 KiB` (12% of `256 KiB` cap) yet sends only `supportingSummary` counts, forcing per-star client fetches for `SUP_EXP` prose.
- Domain gap: `G13-06` (`SUP_EXP` click latency & fragmented reading fetch).
- Evidence: `backend/src/knowledge/v3Release/v3ChartReadings.js:88-132`.
- Expected chart-level impact: Instant zero-click-latency rendering of explicit supporting readings alongside major stars and formations on every palace.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-performance-reviewer` (`grid1728` byte-cap sweep) + `b3-security-reviewer` (`INV7`/`INV8`).
- Exit conditions: All payload/parity tests green; `1,728/1,728` charts comfortably under `256 KiB`.
- PR & merge evidence: `[Anti1] Phase 13K-1: Direct bounded SUP_EXP surfacing in v3ChartReadings within 256 KiB cap`.

### P13K-02: Consolidate `<ChartReadings>` / `<ElevenLayerReadingHub>` UX & deduplicate palace `<select>` dropdowns
- depends_on: [P13K-01]
- reqs: REQ11, INV4, INV6
- scope: frontend/src/components/ChartReadings.jsx, frontend/src/components/ElevenLayerReadingHub.jsx, frontend/src/components/TuViChart.jsx, frontend/src/components/PalaceDetails.jsx, frontend/src/components/ChartReadings.test.jsx, frontend/src/components/ElevenLayerReadingHub.test.jsx, frontend/src/components/TuViChart.test.jsx, frontend/src/App.flow.test.jsx
- watched_paths: frontend/src/tuvi/readingLayers.js, frontend/src/components/ReleasedV3Readings.jsx
- interfaces:
  - Produces: single synchronized active-palace selector eliminating duplicate <select> controls across TuViChart/ChartReadings and unified non-overlapping reading presentation between <ChartReadings> and <ElevenLayerReadingHub>
  - Consumes: P13K-01 direct SUP_EXP payload and P13H-04/05 aligned readingLayers
- acceptance_criteria:
  - AC1: Eliminates duplicate palace `<select>` dropdowns (`TuViChart.jsx:198` vs `ChartReadings.jsx:415`) into one clear, synchronized palace control while preserving keyboard navigation, chart-switch reset, mobile scroll, and print summary parity.
  - AC2: Preserves `100%` of `OD-UX-01` uncollapsed disclosures (`conditionVi`, `exclusionVi`, `cautionVi`, `sourceDisclosureVi`), truthful VCD copy, and neutral `"Không khớp điều kiện"` / unavailable states.
- verification: npm --prefix frontend test -- ChartReadings ElevenLayerReadingHub TuViChart PalaceDetails App.flow
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13K-01) | W13K` · Size: `M`
- Current state: Readers see duplicate `"Cung đang xem"` (`TuViChart.jsx:198`) and `"Cung đang đọc"` (`ChartReadings.jsx:415`) `<select>` controls and overlapping palace reading sections.
- Domain gap: `G13-06` (UX fragmentation & control duplication).
- Evidence: `frontend/src/components/ChartReadings.jsx:415` & `frontend/src/components/TuViChart.jsx:198`.
- Expected chart-level impact: Cleaner, unified reading workspace on every chart with zero lost clinical/classical disclosures.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` UI & accessibility review.
- Exit conditions: All affected Vitest suites + `eslint .` + `vite build` PASS.
- PR & merge evidence: `[Anti1] Phase 13K-2: Consolidate ChartReadings/ElevenLayerReadingHub and deduplicate palace selectors`.

### P13K-03: Add clickable jump navigation & epistemic evidence status badges on Layer 2 (`Mệnh–Thân`) & Layer 5 (`Tam Phương / Nhị Hợp / Giáp Cung`)
- depends_on: [P13K-02]
- reqs: REQ11, INV3, INV4, INV6
- scope: frontend/src/components/ElevenLayerReadingHub.jsx, frontend/src/tuvi/epistemicBadges.js, frontend/src/tuvi/readingLayers.js, frontend/src/components/ElevenLayerReadingHub.test.jsx
- watched_paths: frontend/src/components/TuViChart.jsx, frontend/src/components/PalaceDetails.jsx
- interfaces:
  - Produces: accessible clickable palace-jump buttons/links and truthful epistemic status badges (released explicit, derived fallback, no_applicable, not_evaluable, VCD) on Layer 2 (Mệnh–Thân) and Layer 5 (Tam Phương Tứ Chính / Nhị Hợp / Giáp Cung)
  - Consumes: P13K-02 unified palace focus handler and P13H-02/04 NHAT_LUC_1_6 / KHI_SO_VI_1_9 geometry
- acceptance_criteria:
  - AC1: Clicking any palace chip on Layer 2 (`Mệnh` / `Thân` host palace) or Layer 5 (`Tam Phương`, `Đối Cung`, `Nhị Hợp`, `Giáp Cung`) focuses that exact `palaceId` cleanly with keyboard (`Enter`/`Space`) and screen-reader `aria-label` support.
  - AC2: Epistemic status badges reflect exact backend status (`released`, `derived_fallback`, `no_applicable`, `not_evaluable`, `VCD`) with zero numerical scores, zero polarity netting, and zero misleading `"Chưa phát hành"` copy.
- verification: npm --prefix frontend test -- ElevenLayerReadingHub epistemicBadges readingLayers
- Priority: `P1` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13K-02) | W13K` · Size: `M`
- Current state: Layer 2 (`Mệnh–Thân`) and Layer 5 (`Tam Phương / Nhị Hợp / Giáp Cung`) display static text without interactive palace jumping or per-palace evidence badges.
- Domain gap: `G13-06` (interactive cross-palace exploration & `thanHostPalace` UX).
- Evidence: `PHASE_13_DOMAIN_GAP_AUDIT.md` §6.3.
- Expected chart-level impact: Makes `Mệnh–Thân` and cross-palace structural relationships immediately navigable on every chart.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` UX & WCAG 2.2 AA check.
- Exit conditions: Interactive jump & badge tests green; `eslint .` `0` errors.
- PR & merge evidence: `[Anti1] Phase 13K-3: Layer 2 Menh-Than and Layer 5 cross-palace jump navigation and evidence badges`.

### P13K-04: Public/private leak guard audit, `grid1728` payload-cap sweep & `axe-core` accessibility verification (`0` violations)
- depends_on: [P13K-03]
- reqs: REQ11, INV6, INV7, INV8, INV12
- scope: backend/test/logPrivacy.integration.test.mjs, backend/test/v3ChartReadingsParityAndPerf.test.mjs, frontend/src/a11y.axe.test.jsx, docs/engineering/release-preparation/phase13k-ux-qa/PHASE13K_UX_LEAK_A11Y_REPORT.md
- watched_paths: backend/src/knowledge/v3Release/v3ChartReadings.js, frontend/src/components/ElevenLayerReadingHub.jsx
- interfaces:
  - Produces: verified zero-leak, <=256 KiB payload sweep across all 1,728 grid1728 charts, and 0-violation axe-core WCAG 2.2 AA audit report across all updated routes/components
  - Consumes: P13K-01..03 merged frontend & backend UX updates
- acceptance_criteria:
  - AC1: `0` private keys/regexes leaked (`m6m7ConsistencyAuditor.js` leak ban), `0` birth-name PII in logs/caches (`logPrivacy.integration.test.mjs`), `0` `WITHHELD` `publicContent` exposure, and `1,728/1,728` charts strictly `<= 256 KiB` with `0` truncation.
  - AC2: `axe-core` accessibility suite (`a11y.axe.test.jsx`), full frontend Vitest suite, `eslint .` (`0` errors), and `vite build` PASS.
- verification: node --test backend/test/logPrivacy.integration.test.mjs backend/test/v3ChartReadingsParityAndPerf.test.mjs && npm --prefix frontend test -- a11y.axe && npm --prefix frontend run lint && npm --prefix frontend run build
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13K-03) | W13K` · Size: `S`
- Current state: New `SUP_EXP` payload, consolidated reading hub, and Layer 2/5 interactive controls require dedicated security, payload, and `axe-core` verification.
- Domain gap: `G13-06` (production quality & WCAG 2.2 AA compliance).
- Evidence: `PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md` §3.1 #5.
- Expected chart-level impact: Proves safe, fast, accessible delivery of all Phase 13 features across `1,728` real charts.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-security-reviewer` leak/PII sign-off + `b3-reviewer` a11y check.
- Exit conditions: `0` leaks, `0` `axe-core` violations, `0` ESLint errors, `vite build` PASS.
- PR & merge evidence: `[Anti1] Phase 13K-4: Public/private leak audit, payload sweep and axe-core verification`.

---

#### Wave 13L — Independent Multi-Cohort Evaluation, Sealed Holdout Replay, Blind Spot-Check & Campaign Exit (`10` tasks)

### P13L-01: Full `dev10k`, `tet624` (338-group), `tet168`, `grid1728` & `50,000`-chart (stretch `100,000`) sharded re-evaluation
- depends_on: [P13G-06, P13J-04, P13K-04]
- reqs: REQ12, INV11
- scope: scripts/evaluation/evaluatePhase13L.mjs, docs/engineering/release-preparation/phase13l-final-evaluation/phase13l-dev-and-bench50k.v1.json
- watched_paths: scripts/evaluation/evaluatePhase13A.mjs, scripts/evaluation/runPhase13Benchmark50k.mjs, backend/src/knowledge/v3Release/v3-release.v1.json
- interfaces:
  - Produces: deterministic frozen final candidate metrics across dev10k (140k slots), tet624 (8,736 slots / 338 groups + 96 controls), tet168 (2,352 slots), grid1728 (24,192 slots), and bench50k (700k slots; stretch 100k = 1.4M slots) across TIER_1..4 + thanHostPalace
  - Consumes: frozen final Phase 13 candidate commit after Waves 13A–13K merge
- acceptance_criteria:
  - AC1: Re-evaluates all `5` non-holdout corpora on the frozen final candidate SHA with exact LF SHA-256 outcome vectors, `0` runtime errors, and exact `TIER_1A/1B/1C/2/3/4` + `thanHostPalace` tables.
  - AC2: Verifies `bench50k` sharded merge determinism (`--check` exits `0`); records optional `100,000`-chart stretch separately if executed.
- verification: node scripts/evaluation/evaluatePhase13L.mjs --non-holdout --check
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13G-06, P13J-04, P13K-04) | W13L_FROZEN_CANDIDATE` · Size: `M`
- Current state: Final candidate evaluation runs strictly after all Waves 13A–13K are merged and frozen.
- Domain gap: `G13-06` (comprehensive multi-corpus proof).
- Evidence: `PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md` §1.
- Expected chart-level impact: Quantifies exact end-to-end Phase 13 gains across `> 62,000` (`> 112,000` stretch) real server-cast charts.
- Authority requirements: None (`0` authority changes; strictly read-only evaluation).
- Independent review requirements: `b3-reviewer` determinism & SHA-256 verification.
- Exit conditions: `phase13l-dev-and-bench50k.v1.json` committed LF-only; `--check` exits `0`.
- PR & merge evidence: Part of Phase 13L Closure PR (`[Anti1] Phase 13L: Final Evaluation & Campaign Exit`).

### P13L-02: Single final replay on sealed Phase 10 `2,400`-chart holdout (`holdout2.4k`)
- depends_on: [P13L-01]
- reqs: REQ12, INV11
- scope: docs/engineering/release-preparation/phase13l-final-evaluation/phase13l-holdout2400.v1.json
- watched_paths: docs/engineering/release-preparation/phase10a-baseline-and-tet2027/phase10a-holdout-manifest.v1.json, scripts/evaluation/evaluatePhase13L.mjs
- interfaces:
  - Produces: exact longitudinal paired replay on the Phase 10 2,400-chart holdout (33,600 slots, 2,396 natal groups) comparing Phase 9H -> Phase 10H -> Phase 12 (78bac5be) -> Phase 13 final with cluster 95% CIs
  - Consumes: P13L-01 frozen candidate SHA and immutable phase10a-holdout-manifest.v1.json (bf150406...)
- acceptance_criteria:
  - AC1: Verifies `phase10a-holdout-manifest.v1.json` `manifestSha256` byte-identical (`bf150406...`), executes strictly ONCE on the frozen candidate, and reports `0` clean placement losses across all `12` palaces + `thanHostPalace` and `0` errors.
  - AC2: Exposes `0` individual holdout birth rows in public markdown or JSON summaries.
- verification: node scripts/evaluation/evaluatePhase13L.mjs --holdout2400 --check
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13L-01) | SINGLE_FINAL_REPLAY` · Size: `S`
- Current state: Sealed Phase 10 `2.4k` holdout provides exact longitudinal continuity from Phase 10H (`+3.015 pp` explicit).
- Domain gap: `G13-06` (longitudinal holdout continuity).
- Evidence: `PHASE10H_FINAL_EVALUATION_REPORT.md` §4.1.
- Expected chart-level impact: Proves sustained cumulative unseen-chart improvement across Phases 10 -> 13.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` manifest hash & CI audit.
- Exit conditions: `phase13l-holdout2400.v1.json` committed LF-only; `--check` exits `0`.
- PR & merge evidence: Part of Phase 13L Closure PR (`[Anti1] Phase 13L`).

### P13L-03: Single final replay on fresh sealed Phase 13 `3,000`-chart 5-way zero-overlap holdout (`holdout3k`) & joint-gate statistical proof
- depends_on: [P13L-01, P13A-05]
- reqs: REQ12, INV11
- scope: docs/engineering/release-preparation/phase13l-final-evaluation/phase13l-holdout3k.v1.json
- watched_paths: docs/engineering/release-preparation/phase13a-baseline/phase13a-holdout3k-manifest.v1.json, scripts/evaluation/evaluatePhase13L.mjs
- interfaces:
  - Produces: primary unbiased Phase 13 joint-improvement verdict (jointImprovementClaimAllowed) on 3,000 unseen charts (42,000 major slots) with 95% CIs clustered by normalized natal group across TIER_1A, TIER_1B, TIER_1C, TIER_1, TIER_2, TIER_4, and thanHostPalace
  - Consumes: P13L-01 frozen candidate SHA and immutable P13A-05 phase13a-holdout3k-manifest.v1.json
- acceptance_criteria:
  - AC1: Verifies `phase13a-holdout3k-manifest.v1.json` SHA-256 immutable and all `5` overlap counters `=== 0`, executes ONCE on `78bac5be` vs frozen Phase 13 candidate, and requires strictly positive lower 95% CI (`> 0`) on `TIER_1A` explicit & `TIER_1` meaningful coverage, `0` losses across all `12` palaces + `thanHostPalace`, `0` unknown-to-peer gaming shifts, and `0` errors.
  - AC2: If any sub-gate misses honestly, sets `jointImprovementClaimAllowed: false` and reports the exact root cause without altering thresholds or re-tuning on `holdout3k`.
- verification: node scripts/evaluation/evaluatePhase13L.mjs --holdout3k --check
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13L-01, P13A-05) | SINGLE_FINAL_REPLAY` · Size: `S`
- Current state: Fresh `3,000`-chart holdout remains sealed from `P13A-05` until this single final evaluation step.
- Domain gap: `G13-06` (unbiased statistical proof of Phase 13 value).
- Evidence: `PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md` §1 & §3.1.
- Expected chart-level impact: Primary statistical exit verdict across `42,000` unseen major placements.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` statistical CI & zero-contamination check.
- Exit conditions: `phase13l-holdout3k.v1.json` committed LF-only; `--check` exits `0`.
- PR & merge evidence: Part of Phase 13L Closure PR (`[Anti1] Phase 13L`).

### P13L-04: Dedicated Phase 13 Tết Đinh Mùi 2027 final before/after report (`624` inputs / `338` groups + `96` controls)
- depends_on: [P13L-01, P13D-05]
- reqs: REQ12, REQ4, INV2, INV11
- scope: docs/engineering/release-preparation/phase13l-final-evaluation/phase13l-tet2027-final.v1.json, docs/engineering/release-preparation/phase13l-final-evaluation/PHASE13L_TET2027_FINAL_REPORT.md
- watched_paths: scripts/evaluation/evaluateTet2027Phase13.mjs, docs/planning/PHASE_13_TET_2027_PRIORITY_COHORT.md
- interfaces:
  - Produces: complete final 13-day, 338-group, male-vs-female, 7-palace + thanHostPalace, Giao Thừa & E-4b before/after report comparing Phase 10H -> Phase 12 (78bac5be) -> Phase 13 final
  - Consumes: P13L-01 non-holdout run and P13D-05 mid-campaign baseline
- acceptance_criteria:
  - AC1: Reports `100%` of `624` priority inputs + `96` adjacent controls + `168` legacy window continuity (`0` clean losses across all `8,736` priority slots and `1,344` control slots, `0` runtime errors, `E-4b` & Giao Thừa intact).
  - AC2: Includes verified Vietnamese before/after examples on both sides of Tết (`Bính Ngọ` & `Đinh Mùi`, male + female, plus adjacent control) traced to exact `contentDigest`s.
- verification: node scripts/evaluation/evaluateTet2027Phase13.mjs --final --check && npm run docs:links
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13L-01, P13D-05) | W13L` · Size: `S`
- Current state: Mid-campaign checkpoint in Wave 13D predates Waves 13E–13K gains on Tết 2027 charts.
- Domain gap: `G13-06` (final P0 cohort verification).
- Evidence: `PHASE_13_TET_2027_PRIORITY_COHORT.md`.
- Expected chart-level impact: Demonstrates full Phase 13 cumulative impact for Tết Đinh Mùi 2027 births with `0` hardcoded rules.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` verification of group math & non-prediction invariants.
- Exit conditions: Final Tết 2027 JSON + MD committed LF-only; `--check` exits `0`.
- PR & merge evidence: Part of Phase 13L Closure PR (`[Anti1] Phase 13L`).

### P13L-05: Comparable Phase 10 / 11 / 12 / 13 longitudinal coverage & quality matrix
- depends_on: [P13L-02, P13L-03, P13L-04]
- reqs: REQ12, INV3, INV11
- scope: docs/engineering/release-preparation/phase13l-final-evaluation/phase13l-comparable-matrix.v1.json, docs/engineering/release-preparation/phase13l-final-evaluation/PHASE13L_COMPARABLE_MATRIX.md
- watched_paths: docs/planning/PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md
- interfaces:
  - Produces: unified apples-to-apples Phase 10 -> 11 -> 12 -> 13 matrix across identical denominators (dev10k, tet624, tet168, grid1728, holdout2.4k, holdout3k, bench50k, TIER_1..4, thanHostPalace, FORMATION, LEVEL_C Dice)
  - Consumes: P13L-01..P13L-04 verified JSON artifacts and P13A-01 historical snapshots
- acceptance_criteria:
  - AC1: Separates every tier (`TIER_1A`, `TIER_1B`, `TIER_1C`, `TIER_1`, `TIER_2`, `TIER_3`, `TIER_4`, `thanHostPalace`) and separates hard exit gates from stretch targets (`bench100k`, `FORMATION 50`, `REVISIONS-91`) honestly.
  - AC2: Every single number traces deterministically to a committed JSON digest (`0` hand-estimated figures).
- verification: node scripts/evaluation/evaluatePhase13L.mjs --matrix --check && npm run docs:links
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13L-02, P13L-03, P13L-04) | W13L` · Size: `S`
- Current state: Historical Phases 10, 11, and 12 used differing subsets of corpora (`dev10k` vs `grid1728`/`tet168`).
- Domain gap: `G13-06` (apples-to-apples cross-phase comparability).
- Evidence: `PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md` §2.
- Expected chart-level impact: Transparent longitudinal accountability across four consecutive phases.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` cross-check against JSON digests.
- Exit conditions: Comparable matrix JSON + MD committed LF-only; `--check` exits `0`.
- PR & merge evidence: Part of Phase 13L Closure PR (`[Anti1] Phase 13L`).

### P13L-06: Gross gains, transition decomposition & zero-regression proof
- depends_on: [P13L-05]
- reqs: REQ12, INV11
- scope: docs/engineering/release-preparation/phase13l-final-evaluation/phase13l-zero-regression-proof.v1.json
- watched_paths: scripts/evaluation/evaluatePhase13L.mjs
- interfaces:
  - Produces: full placement-level transition matrix (unknown->clean, no_app->clean, peer->clean, unknown->excluded, unknown->dna, no_app->unknown, clean->other) across all 6 corpora proving 0 clean losses and 0 unknown-to-peer gaming shifts
  - Consumes: P13L-01..05 paired vectors
- acceptance_criteria:
  - AC1: Asserts `cleanLosses === 0` across all `12` palaces + `thanHostPalace` on `dev10k`, `tet624`, `tet168`, `grid1728`, `bench50k`, `holdout2.4k`, and `holdout3k`, plus `errors === 0` and net `unresolvedPeers` delta `<= 0` (no unknown-to-peer shift).
  - AC2: Attributes `100%` of newly introduced `no_app -> not_evaluable` transitions (if any) to exact verified fail-closed guards (`0` unexplained transitions).
- verification: node scripts/evaluation/evaluatePhase13L.mjs --zero-regression --check
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13L-05) | W13L` · Size: `S`
- Current state: Net deltas alone can hide offsetting gains and losses unless gross transitions are decomposed.
- Domain gap: `G13-06` (zero-regression mathematical proof).
- Evidence: `PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md` §3.1 #2.
- Expected chart-level impact: Proves every Phase 13 gain came with `0` regressions on existing reader charts.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` verification of gross transition matrix.
- Exit conditions: Zero-regression JSON committed LF-only; `--check` exits `0`.
- PR & merge evidence: Part of Phase 13L Closure PR (`[Anti1] Phase 13L`).

### P13L-07: Independent blind editorial quality spot-check (`>= 120` stratified pairs across all `12` palaces + `LEVEL_C` + journeys)
- depends_on: [P13L-01]
- reqs: REQ12, INV1, INV2, INV3, INV6, INV11
- scope: scripts/evaluation/buildPhase13BlindAbSample.mjs, docs/engineering/release-preparation/phase13l-final-evaluation/phase13l-blind-ab.v1.json, docs/engineering/release-preparation/phase13l-final-evaluation/PHASE13L_BLIND_AB_REPORT.md
- watched_paths: docs/engineering/release-preparation/phase10h-final-evaluation/phase10h-blind-ab-and-cross-model.v1.json
- interfaces:
  - Produces: blinded randomized >=120-pair evaluation (>=10/palace, 0 holdout overlap, covering CO1-NONNET unlocks, Mệnh Rule-E, Cat-C formations, REVISIONS-86..90 LEVEL_C, 6 cross-palace journeys, and unchanged calibration controls) scored by independent gemini-4-carbon-high sessions
  - Consumes: P13L-01 frozen candidate vs 78bac5be baseline (strictly 0 holdout rows)
- acceptance_criteria:
  - AC1: `0` overlap with `holdout2.4k` and `holdout3k`; `100%` unchanged-control calibration TIE; `>= 80%` decided win rate for Phase 13 on changed/newly-available prose; all `5` rubric dimensions (`sourceFidelity`, `specificity`, `modifierExplanation`, `uncertaintyHonesty`, `vietnameseClarity`) non-regressing; **`0` critical policy/doctrinal defects**.
  - AC2: Optionally includes a separate `advisoryOnly: true` `gemini-4-hydrogen-high` cross-model spot-check clearly separated from `b3-release-policy/3`.
- verification: node scripts/evaluation/buildPhase13BlindAbSample.mjs --check && npm run docs:links
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13L-01) | PARALLEL_SAFE (W13L)` · Size: `M`
- Current state: Quantitative coverage gains must be paired with blinded human-readable Vietnamese editorial quality proof.
- Domain gap: `G13-05`, `G13-06` (reader quality gate).
- Evidence: Phase 10H `P10H-01` blind A/B precedent (`127` pairs, `87.06%` decided wins).
- Expected chart-level impact: Proves Phase 13 readings are substantively clearer, more specific, and doctrinally faithful.
- Authority requirements: None (`b3-release-policy/3` independent `gemini-4-carbon-high` sessions).
- Independent review requirements: `4` independent `gemini-4-carbon-high` blind review sessions.
- Exit conditions: Blind A/B verdict `PASS` (`0` critical defects, `100%` unchanged TIE); JSON + MD committed LF-only.
- PR & merge evidence: Part of Phase 13L Closure PR (`[Anti1] Phase 13L`).

### P13L-08: Full non-deferred integrated test, lint, build, release, reachability & hygiene census
- depends_on: [P13L-06, P13L-07]
- reqs: REQ12, INV6, INV7, INV8, INV9, INV10
- scope: docs/engineering/release-preparation/phase13l-final-evaluation/phase13l-integrated-census.v1.json
- watched_paths: backend/scripts/runTests.mjs, scripts/release/check-v3-prose-hygiene.mjs, scripts/release/check-v3-reachability.mjs
- interfaces:
  - Produces: complete executed evidence census covering all backend unit/integration/serial suites, full frontend Vitest + eslint + vite build + axe-core, authority/release/ledger/reachability/hygiene/M6M7 gates, and explicit NOT_RUN — Docker DEFERRED labeling for packaging-only tests
  - Consumes: P13L-06 & P13L-07 frozen candidate
- acceptance_criteria:
  - AC1: **`0` non-deferred backend failures** (`starRuntimePackaging.test.mjs` and `v3PublicGateway.test.mjs` honestly reported `NOT_RUN — Docker DEFERRED` if blocked by deferred Docker env), `100%` frontend Vitest PASS, `eslint .` `0` errors, `vite build` PASS, `axe-core` `0` violations.
  - AC2: `buildV3Release.mjs --check`, `check-star-ledger.mjs`, `check-v3-prose-hygiene.mjs --strict` (`offenders = 0`, `LEVEL_C` Dice `<= 1,500`), `check-v3-reachability.mjs --strict` (`24/24` symmetry), `verify:authority-contract`, and `wave16CalendarAndRuntimeIntegration.test.mjs` ALL PASS.
- verification: node backend/scripts/buildV3Release.mjs --check && node scripts/release/check-star-ledger.mjs && node scripts/release/check-v3-prose-hygiene.mjs --strict && node scripts/release/check-v3-reachability.mjs --strict && npm run verify:authority-contract && npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13L-06, P13L-07) | W13L` · Size: `M`
- Current state: Final pre-closure integrated verification required across all backend, frontend, and governance gates.
- Domain gap: `G13-06` (end-to-end release confidence).
- Evidence: `PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md` §3.1.
- Expected chart-level impact: Certifies zero regressions across the entire B3 Tử Vi application.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` + `b3-security-reviewer` final gate sign-off.
- Exit conditions: `phase13l-integrated-census.v1.json` records exact executed commands, SHAs, and pass counts (`0` unverified claims).
- PR & merge evidence: Part of Phase 13L Closure PR (`[Anti1] Phase 13L`).

### P13L-09: Documentation reconciliation (`CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, `COVERAGE_MATRIX.md`, `docs:links` exit `0`)
- depends_on: [P13L-08]
- reqs: REQ12, INV12
- scope: docs/planning/CURRENT_STATUS.md, docs/planning/MASTER_ROADMAP.md, docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md
- watched_paths: backend/test/wave16CalendarAndRuntimeIntegration.test.mjs, scripts/check-doc-links.mjs
- interfaces:
  - Produces: updated live Phase 13 canonical counts, artifact LF SHA-256 hashes, PR ledger, and preserved verbatim historical checkpoints passing wave16CalendarAndRuntimeIntegration.test.mjs test 5 and npm run docs:links
  - Consumes: P13L-05..P13L-08 verified census & evaluation reports
- acceptance_criteria:
  - AC1: Updates `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, and `COVERAGE_MATRIX.md` with exact disk-verified Phase 13 counts, LF SHA-256 digests, Scope-009 keys, `0` stale "pending merge" wording, and honest separation of `REGISTERED` / `RELEASED` / `SERVED` / `DEPLOYED (NOT_RUN — Docker DEFERRED)`.
  - AC2: Preserves all verbatim historical blocks below `<!-- END VERIFIED STATUS 2026-11-16 -->` and `## Historical execution roadmap — Knowledge Activation, Wave 5`; `wave16CalendarAndRuntimeIntegration.test.mjs` test 5, `build-chinhtinh-coverage.mjs --check`, and `npm run docs:links` exit `0` with `CR=0`.
- verification: node --test --test-name-pattern="CURRENT_STATUS" backend/test/wave16CalendarAndRuntimeIntegration.test.mjs && node scripts/planning/build-chinhtinh-coverage.mjs --check && npm run docs:links
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13L-08) | SINGLE_WRITER_DOCS` · Size: `S`
- Current state: Canonical status/roadmap/coverage docs must reflect final Phase 13 state without breaking historical byte-for-byte guards.
- Domain gap: `G13-06` (canonical single-source-of-truth docs).
- Evidence: `backend/test/wave16CalendarAndRuntimeIntegration.test.mjs:281-354`.
- Expected chart-level impact: Accurate live dashboard for subsequent campaigns (`0` runtime mutations).
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` link & digest verification.
- Exit conditions: All 3 verification commands exit `0` with LF-only files.
- PR & merge evidence: Part of Phase 13L Closure PR (`[Anti1] Phase 13L`).

### P13L-10: Final `b3 guard plan-check` verification & Phase 13 Campaign Exit Report
- depends_on: [P13L-09]
- reqs: REQ12, INV9, INV10, INV12
- scope: docs/engineering/release-preparation/phase13l-final-evaluation/PHASE13L_CAMPAIGN_EXIT_REPORT.md, docs/planning/PHASE_13_MASTER_IMPLEMENTATION_PLAN.md
- watched_paths: docs/planning/CURRENT_STATUS.md, docs/planning/MASTER_ROADMAP.md
- interfaces:
  - Produces: final 72-task disposition ledger (PRs, merge SHAs, hard-gate verdicts, stretch outcomes, preserved external holds, rollback pointers) and verified b3 guard plan-check exit 0
  - Consumes: P13L-01..P13L-09 verified evidence
- acceptance_criteria:
  - AC1: Reconciles all `72/72` Phase 13 tasks (`P13A-01`..`P13L-10`) with exact PR numbers, merge SHAs, hard-gate vs stretch outcomes, preserved non-delegable external holds, deferred infra (`Docker`, `M0`, `M1`, `P6C-T001C`, `P7B-T005`), and clean rollback guidance.
  - AC2: `b3 guard plan-check --plan-path "docs/planning/PHASE_13_MASTER_IMPLEMENTATION_PLAN.md"` and `npm run docs:links` exit `0` with `CR_FILES = 0`.
- verification: b3 guard plan-check --plan-path "docs/planning/PHASE_13_MASTER_IMPLEMENTATION_PLAN.md" && npm run docs:links
- Priority: `P0` · Readiness: `READY` · Execution eligibility: `WAITING_PREREQ (P13L-09) | CAMPAIGN_CLOSURE` · Size: `S`
- Current state: Campaign closure requires a single auditable executive exit report and green plan-check gate.
- Domain gap: `G13-06` (audit-grade campaign closure).
- Evidence: `PHASE10H_FINAL_EVALUATION_REPORT.md` & `PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md`.
- Expected chart-level impact: Formal closure of Phase 13 with verified evidence and zero inflated claims.
- Authority requirements: None (`0` authority changes).
- Independent review requirements: `b3-reviewer` final closure audit.
- Exit conditions: `PHASE13L_CAMPAIGN_EXIT_REPORT.md` committed LF-only; `b3 guard plan-check` and `docs:links` exit `0`.
- PR & merge evidence: Final commit in Phase 13L Closure PR (`[Anti1] Phase 13L: Final Evaluation & Campaign Exit`).

---

## Execution DAG, Wave Parallelism & Single-Writer Ownership Matrix

### 1. Wave-Level Execution Graph (`12` Waves, `72` Tasks, Zero Cycles)

```mermaid
flowchart TD
  W13A["Wave 13A (P13A-01..06): Baseline, Drift Proof, Tiers, 50k Bench & Sealed 3k Holdout"]
  W13B["Wave 13B (P13B-01..08): OD-DEL-CARBON-PHASE13-01 & Scope-009 Two-PR Adoption/Base-Move"]
  W13C["Wave 13C (P13C-01..06): CO1-NONNET (3 Batches), Menh Rule-E & tham_lang BR-MV"]
  W13D["Wave 13D (P13D-01..05): Tet Dinh Mui 2027 Priority Unlocking & Boundary Trace"]
  W13E["Wave 13E (P13E-01..08): MDC-LEVELC-MAJOR/2 (8 Cells) & Pure-J2 Major Expansion"]
  W13F["Wave 13F (P13F-01..04): Local J1 Q&A/Fawei Supporting Cohort & Source-Gap Inventory"]
  W13G["Wave 13G (P13G-01..06): NEON-P5C-01..05 & 13 Cat-C Formations (29->42, Stretch 50)"]
  W13H["Wave 13H (P13H-01..05): Fix 19 Invisible Formations, 1-6/1-9 Geometry & 6 Journeys"]
  W13I["Wave 13I (P13I-01..06): REVISIONS-86..90 (300 LEVEL_C Cards; Dice 3132->1482) + Opt 91"]
  W13J["Wave 13J (P13J-01..04): Complete Audit & Disposition of 23 WITHHELD + 6 Unservable"]
  W13K["Wave 13K (P13K-01..04): Direct SUP_EXP (<256 KiB), UI Dedupe, Layer 2/5 Jumps & a11y"]
  W13L["Wave 13L (P13L-01..10): 50k + Sealed 2.4k/3k Holdouts, Blind A/B, Census & Exit"]

  W13A --> W13B
  W13A --> W13C
  W13A --> W13F
  W13A --> W13H
  W13B --> W13C
  W13B --> W13E
  W13B --> W13F
  W13B --> W13G
  W13C --> W13D
  W13D --> W13E
  W13E --> W13F
  W13F --> W13G
  W13G --> W13I
  W13G --> W13J
  W13I --> W13J
  W13H --> W13K
  W13G --> W13L
  W13J --> W13L
  W13K --> W13L
```

### 2. Safe Parallel Tracks vs Strict Single-Writer Serialization

- **Parallel Track A (Evaluation & Synthesis/UX Engineering — zero overlap with `v3-release.v1.json`):** `P13A-01..06` -> `P13H-01..05` -> `P13K-01..04` (can run concurrently with Scope-009 research `P13B-02..06`, `P13F-01` research, and `P13G-01` AST wiring!).
- **Parallel Track B (Governance Authority — single writer on `adoptionPins.v2.json` & `v3Runtime.js`):** `P13B-01` -> parallel `P13B-02..06` -> `P13B-07` (`Adoption PR A`) -> `P13B-08` (`Base-Move PR B`).
- **Serialized Release Track (Single Integration Writer on `v3-release.v1.json`, `ai-release-ledger.json`, `v3Inputs.js`, `majorCompletionCohorts.js`, `v3Revisions.js`):**
  `P13C-01 -> P13C-02 -> P13C-03 -> P13C-04 -> P13C-05 -> P13D-02 -> P13E-01 -> P13E-02 -> P13E-03 -> P13E-04 -> P13E-05 -> P13E-06 -> P13E-07 -> P13F-02 -> P13F-03 -> P13G-02 -> P13G-03 -> P13G-04 -> P13G-06 -> P13I-01 -> P13I-02 -> P13I-03 -> P13I-04 -> P13I-05 -> P13I-06 -> P13J-02` *(zero concurrent writers on canonical release artifacts; independent research & editorial authoring proceed in parallel branches before integration!).*

| Shared High-Contention File | Strict Sequential Owner Order | Conflict Prevention |
| :--- | :--- | :--- |
| `backend/src/knowledge/v3Release/v3-release.v1.json` & `ai-release-ledger.json` | Serialized Release Track (`13C -> 13D -> 13E -> 13F -> 13G -> 13I -> 13J`) | Single `[Anti1]` integration writer; `buildV3Release.mjs --check` after every merge |
| `backend/src/knowledge/semantics/domainContracts/delegatedDecision.js`, `contracts.js`, `adoptionPins.v2.json`, `authorityV2.js` | `P13B-01` -> `P13B-07` (`Adoption PR A`) | Append-only pins; immutable `scope-001..008` |
| `backend/src/knowledge/v3Release/v3Runtime.js` | `P13B-08` (`Base-Move PR B`) -> `P13C-04` -> `P13E-01` | Strict DAG edges (`P13B-08 -> P13C-04` and `P13B-08 -> P13E-01`, serialized merge queue) |
| `backend/src/interpretation/releasedSynthesisSections.js` | `P13H-01` -> `P13H-02` -> `P13H-03` -> `P13H-05` | Strict sequential chain inside Wave 13H |
| `backend/src/knowledge/v3Release/v3ChartReadings.js` | `P13K-01` (sole writer) | Zero concurrent edits |
| `frontend/src/components/ElevenLayerReadingHub.jsx` & `ChartReadings.jsx` | `P13K-02` -> `P13K-03` | Strict DAG chain inside Wave 13K |
| `docs/planning/CURRENT_STATUS.md` & `MASTER_ROADMAP.md` | Initial planning commit (`anti1/p13-plan-and-baseline`) -> `P13L-09` | Zero intermediate docs churn across Waves 13A–13K |

---

## Plan changes

- **`v1` (`2026-12-30`, Baseline `78bac5bee56b6476227f459c8d6d2fec4cd2a65e`):** Initial frozen Phase 13 Master Implementation Plan (`72` concrete tasks across `12` Waves `13A`–`13L`) plus `5` companion planning documents (`PHASE_13_DOMAIN_GAP_AUDIT.md`, `PHASE_13_CHART_COVERAGE_MATRIX.md`, `PHASE_13_TET_2027_PRIORITY_COHORT.md`, `PHASE_13_RESEARCH_AND_DECISION_BACKLOG.md`, `PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md`) reconciled against live post-Phase-12 `origin/main` `78bac5be` (`1,616 / 1,593 / 23`, `1,587` servable, `74` active `AUTHORITY_V2` keys, `0` prose-hygiene offenders, `3,132` `LEVEL_C` high-Dice pairs, `29` released formations, `19/29` invisible in `releasedSynthesisSections.js:433-489`).

- **`v2` (2027-01-01, owner-directed recovery):** Retain v1 accepted baseline, all 72 task IDs, original DAG, all requirements/invariants and exit criteria. This append-only recovery mapping provides execution order and status; it is not approval, new authority, a release, or task completion.

## Recovery coordination (v2; 2027-01-01 20:44 ICT)

The current accepted main is `0f96d3ff79fc2c26bf278a2ceb37cdaecead7dbc`. The recovered private integration `ed31fa92` / tree `6a1de3b79a3c2bfaa65c7537d5c2d5733abea2fb` includes all seven referenced draft heads. It is not a remote merged candidate. B3 Recovery Plan v28 maintains 89 recovery units; its **Owner-20270101-R52..R66** labels map to U075..U089 to avoid colliding with prior R52..R66. Product remains exactly 72 tasks. Draft push, verification, merge and release are separate states. No native Windows, independent editorial/QA, source authentication or rights receipt is inferred from owner delegation. Hosted Actions, Docker/deploy, M0/M1 and all existing deferrals remain unchanged.

| Owner recovery ID / B3 unit | Lane | Product mapping | Target PR | Scope / verification | Checkpoint / next action |
| --- | --- | --- | --- | --- | --- | --- |
| R52 / U075 | A | P13C–G, P13J | #1210 | Canonical registration, 224 distinct WITHHELD-only; exact 1616 predecessor rows/cards; no release or source rights; ledger + artifact; builder; strict scope tests; B3 prior U073 diagnostic; real builder sync/write/check twice, old/new bijection, runtime boot, G, 48 witnesses; clean remote check | READY; one writer |
| R53 / U076 | B | P13B, P13I, P13L-07 | #1211 | Inactive receipt intake validator and regression controls; scripts/release validator/tests/schema; V2 86/86 is prior synthetic-only; exact native adapter parsing and fail-closed negative cases | READY; no actual provider receipt |
| R54 / U077 | B | P13B, P13I, P13L-07 | #1208, #1211, #1204 | Role-specific QA/editorial/domain adapter, policy then registration then review; QA/editorial/domain intake contracts; never active registry before trusted policy; R53 code, actual executed identity if available, role proof and no fallback; no activation from catalog | READY infrastructure; BLOCKED_EXTERNAL live profile |
| R55 / U078 | C | P13C, P13E, P13F, P13G, P13I, P13J | #1203, #1207 | 224 candidate census and independent R25/R43 queues; safe source-bound metadata manifest, private review bundles; Count distinct IDs, cohorts, digests, predecessors, blockers; preserve eight source-bound drafts and historical rejections | READY metadata; BLOCKED_EXTERNAL actual reviewers |
| R56 / U079 | C | P13I-04, P13I-05 | #1203 | Preserve new REV89/90 60+60 private drafts; no fabricated extra three; safe version/digest manifest, private drafts and restoration instructions; Exact V2 checksums, 120 roster/predecessor source; projected Dice only | READY metadata; BLOCKED_EXTERNAL QA/editorial |
| R57 / U080 | D | P13G-02–04, P13H | #1209, #1210 | 13 formation identity/alias/lineage audit and safe witness inventory; formation audit and separate patch to single writer if needed; 29→42 target; distinguish registered/released/reachable/visible; no duplicate or false authority | READY inventory; BLOCKED_EXTERNAL for unsupported source/review |
| R58 / U081 | A | P13G, P13I, P13J, P13L-01 | #1210 | Historical vs live exact-registry regression separation; tests and pinned historical reference, no circular oracle; Missing/extra/duplicate/withheld public must fail; strict equality and historic snapshot unchanged | READY; actual registration prerequisite for live candidate |
| R59 / U082 | D | P13D-01–05, P13L-04 | #1209 | Non-holdout Tet candidate applicability and paired comparator; development diagnostic only; no artifact writes; 624+96, 338/312 and 52/48, 15 major-empty/2 Tier1-empty; report unknown; no gain from self comparison | READY diagnostic; final gain waits actual C |
| R60 / U083 | E | P13L-01, P13L-08 | #1207 | R39 exact dependency/rights/auth graph and static isolation; dependency audit tool; private path-level graph; 264 distinct, 164+100 unresolved; 114 observed/150 not observed; 38 withheld subset; no removal claim | READY inventory |
| R61 / U084 | E | P13L-01, P13L-08 | #1207 | Real permitted build-time/runtime decoupling; actual loader path only where rights allow, not Dockerfile; Before/after exact runtime, provenance, absent dependency, negative controls; no synthetic progress | BLOCKED_EXTERNAL if no rights/trust anchor |
| R62 / U085 | F | P13B-07/08, P13F | #1204 | R45 historical vs live simulation regression delta; backend/test/domainContracts.integration.test.mjs only; Real scoped 9 cases, 8-key historical zero and 10-key negative-only, EX1 pre/live; B3 receipt | READY; draft push not merge |
| R63 / U086 | G | P13A-01–L-10 | #1203 | Update product Master v2 and B3 recovery v28; exact 72 DAG tasks; docs/planning/PHASE_13_MASTER_IMPLEMENTATION_PLAN.md and recovery mapping; private ledger; Native plan-check and exact baseline preservation; scoped status, evidence and next action, no gate movement | READY single docs writer |
| R64 / U087 | H | P13L-01, P13L-08 | #1207, #1210 | Linux canonical applicable verification on clean eligible candidate; CI runner census and native logs; no code edits absent diagnosed failure; Exact Node22/SHA/tree; registered/started/completed/missing, coverage floors; no redundant suites | READY inventory; WAITING_DEPENDENCY final stable candidate |
| R65 / U088 | H | P13L-01, P13L-08 | #1207, #1210 | Windows native exact verification; resume script/checklist and actual receipt only on native Windows; autocrlf true/false, raw 4 pins plus prior set, EOL/docs/backend/coverage; Linux not substitute | BLOCKED_EXTERNAL PC offline; READY script |
| R66 / U089 | I | P13C–L | #1204, #1208, #1211, #1203, #1210 | Independent actual reviewer and gated publication batches; role-appropriate profiles only after trusted acceptance; release single writer; Priority R25/R43, eligible cohorts; actual QA old digest and editorial new digest; no held publication | BLOCKED_EXTERNAL actual authority/rights; review engineering independent |

Mandatory P13I-06 audit remains dependent on P13I-05: 847/847 cards ≤599 words, zero Tân Biên prose leak and shadowed fallback, passing audit and committed named report; only REV91 stretch is optional. If deferred, record REVISIONS-91 DEFERRED_CAPACITY and preserve ≤1,482 task and ≤1,500 phase requirements. P13J-02 still requires P13I-06 and P13J-01.

## Task evidence census at recovered checkpoint (not gate completion)

| Task | Original prerequisites | Scoped state | Evidence and next dependency |
| --- | --- | --- | --- |
| P13A-01 | none | MERGED_EVIDENCE_RECONCILE | #1197 8b61d276 accepted main; retain original baseline and historical receipts, no replay of holdout. Final comparable gate separate. |
| P13A-02 | P13A-01 | SCOPED_FEMALE_VERIFIED_ORIGINAL_DRIFT_GAP | Exact historical 402c9274 vs78bac5be fixed female-only: actual two exits0, compare exit0, 24192 COMPLETE each; released 5222→5422 and clean4638→4828, 0 placement/chart losses/palace drift, independent vector review PASS. Existing male/alt receipts preserved; original ad-hoc 1683 config still unproven. |
| P13A-03 | P13A-01 | MERGED_EVIDENCE_RECONCILE | #1197 8b61d276 accepted main; retain original baseline and historical receipts, no replay of holdout. Final comparable gate separate. |
| P13A-04 | P13A-03 | MERGED_EVIDENCE_RECONCILE | #1197 8b61d276 accepted main; retain original baseline and historical receipts, no replay of holdout. Final comparable gate separate. |
| P13A-05 | P13A-04 | MERGED_SEALED | #1197 8b61d276 accepted manifest/artifact history. No sealed outcome read/eval; verify authorized manifest identity at final candidate. |
| P13A-06 | P13A-02,P13A-04,P13A-05 | MERGED_EVIDENCE_RECONCILE | #1197 8b61d276 accepted main; retain original baseline and historical receipts, no replay of holdout. Final comparable gate separate. |
| P13B-01 | none | MERGED_EVIDENCE_RECONCILE | #1200 74af4ae8 actual adopted Scope009 records and immutable pins; current accepted history, separate later Astra domain #1204. Individual task receipts per original scope remain subject to final audit. |
| P13B-02 | P13A-06,P13B-01 | MERGED_EVIDENCE_RECONCILE | #1200 74af4ae8 actual adopted Scope009 records and immutable pins; current accepted history, separate later Astra domain #1204. Individual task receipts per original scope remain subject to final audit. |
| P13B-03 | P13A-06,P13B-01 | MERGED_EVIDENCE_RECONCILE | #1200 74af4ae8 actual adopted Scope009 records and immutable pins; current accepted history, separate later Astra domain #1204. Individual task receipts per original scope remain subject to final audit. |
| P13B-04 | P13A-06,P13B-01 | MERGED_EVIDENCE_RECONCILE | #1200 74af4ae8 actual adopted Scope009 records and immutable pins; current accepted history, separate later Astra domain #1204. Individual task receipts per original scope remain subject to final audit. |
| P13B-05 | P13A-06,P13B-01 | MERGED_EVIDENCE_RECONCILE | #1200 74af4ae8 actual adopted Scope009 records and immutable pins; current accepted history, separate later Astra domain #1204. Individual task receipts per original scope remain subject to final audit. |
| P13B-06 | P13A-06,P13B-01 | MERGED_EVIDENCE_RECONCILE | #1200 74af4ae8 actual adopted Scope009 records and immutable pins; current accepted history, separate later Astra domain #1204. Individual task receipts per original scope remain subject to final audit. |
| P13B-07 | P13B-01,P13B-02,P13B-03,P13B-04,P13B-05,P13B-06 | MERGED_EVIDENCE_RECONCILE | #1200 74af4ae8 actual adopted Scope009 records and immutable pins; current accepted history, separate later Astra domain #1204. Individual task receipts per original scope remain subject to final audit. |
| P13B-08 | P13B-07 | MERGED_EVIDENCE_RECONCILE | #1202 0f96d3ff actual base movement separate, 86 active keys observed; no automatic release; preserve accepted history. |
| P13C-01 | P13A-06 | DRAFT_REVIEW_BLOCKED | #1203 bc00046f 69 draft records and source-bound repairs (25/20/24), exact independent draft inventories; missing item-level reviewer receipts; no approved publication. |
| P13C-02 | P13C-01 | DRAFT_REVIEW_BLOCKED | #1203 bc00046f 69 draft records and source-bound repairs (25/20/24), exact independent draft inventories; missing item-level reviewer receipts; no approved publication. |
| P13C-03 | P13C-02 | DRAFT_REVIEW_BLOCKED | #1203 bc00046f 69 draft records and source-bound repairs (25/20/24), exact independent draft inventories; missing item-level reviewer receipts; no approved publication. |
| P13C-04 | P13B-08,P13C-03 | DRAFT_SCOPED_VERIFIED | #1210 27654129 exact current 2/2 actual C4 narrow tests and genuine adopted Scope009; canonical gate still stale, nonnet/peer negative controls retained. |
| P13C-05 | P13C-04 | PREPARATION_ONLY | Exact four source-bound already-authored BR-MV-PAIR successors cover historical cause count739 (287+162+151+139); 2 prior source draft corrections retained. No new ID, approval, release or gain claim. |
| P13C-06 | P13C-05 | PENDING_DEPENDENCY | No governed BR-MV-PAIR (C05) or post-C05 marginal recomputation (C06) receipt; wait for eligible C releases and source authority. |
| P13D-01 | P13C-06 | PREPARATION_ONLY | #1209 2e794cb2: retained non-holdout reference 624/338/312 +96/52/48, paired diagnostic comparator 8/8 twice. No post-C06 candidate; separate seven-palace tracker and actual controls proof required. |
| P13D-02 | P13D-01 | PENDING_DEPENDENCY | Require governed post-C06 unlocking and actual engine/API/synthesis/UI parity; 15/15 date matrix alone is not end-to-end. |
| P13D-03 | P13D-02 | PREPARATION_ONLY | #1209 2e794cb2: retained non-holdout reference 624/338/312 +96/52/48, paired diagnostic comparator 8/8 twice. No post-C06 candidate; separate seven-palace tracker and actual controls proof required. |
| P13D-04 | P13D-03 | PENDING_DEPENDENCY | Require governed post-C06 unlocking and actual engine/API/synthesis/UI parity; 15/15 date matrix alone is not end-to-end. |
| P13D-05 | P13D-04 | PREPARATION_ONLY | #1209 2e794cb2: retained non-holdout reference 624/338/312 +96/52/48, paired diagnostic comparator 8/8 twice. No post-C06 candidate; separate seven-palace tracker and actual controls proof required. |
| P13E-01 | P13B-08,P13D-02 | DRAFT_REVIEW_BLOCKED | #1203/#1210 scoped fallback/authority work and complement holds, no independently approved new item digest or public activation; E01 exact approved existing unit still needs live proof. |
| P13E-02 | P13E-01 | DRAFT_REVIEW_BLOCKED | #1203/#1210 scoped fallback/authority work and complement holds, no independently approved new item digest or public activation; E01 exact approved existing unit still needs live proof. |
| P13E-03 | P13E-02 | DRAFT_REVIEW_BLOCKED | #1203 E1/E2/E3 144 authored units exact, nine resume review packets; aggregate claims not individual receipts, E3 incomplete. Retain all holds. |
| P13E-04 | P13E-03 | DRAFT_REVIEW_BLOCKED | #1203 E1/E2/E3 144 authored units exact, nine resume review packets; aggregate claims not individual receipts, E3 incomplete. Retain all holds. |
| P13E-05 | P13E-04 | DRAFT_REVIEW_BLOCKED | #1203 E1/E2/E3 144 authored units exact, nine resume review packets; aggregate claims not individual receipts, E3 incomplete. Retain all holds. |
| P13E-06 | P13E-05 | DRAFT_REVIEW_BLOCKED | #1203 E1/E2/E3 144 authored units exact, nine resume review packets; aggregate claims not individual receipts, E3 incomplete. Retain all holds. |
| P13E-07 | P13E-06 | DRAFT_REVIEW_BLOCKED | #1203 E1/E2/E3 144 authored units exact, nine resume review packets; aggregate claims not individual receipts, E3 incomplete. Retain all holds. |
| P13E-08 | P13E-07 | PENDING_DEPENDENCY | Post-E 168-cell, dual symmetry and marginal coverage on adopted/released candidate not yet evidenced. |
| P13F-01 | P13A-06 | DRAFT_SCOPED_VERIFIED | #1210 exact 7 J1 candidate checks plus 4 major DN fixes; combined 9/9 actual targeted, 224 new candidate rows only private WITHHELD diagnostic. Official ledger/artifact stale. |
| P13F-02 | P13B-08,P13E-08,P13F-01 | DRAFT_SCOPED_VERIFIED | #1210 exact 7 J1 candidate checks plus 4 major DN fixes; combined 9/9 actual targeted, 224 new candidate rows only private WITHHELD diagnostic. Official ledger/artifact stale. |
| P13F-03 | P13F-02 | PREPARATION_ONLY | J2:654 家忌 held by accepted M3-D3 and VH-B2-04; prior rejected :3/:4 remain held. Private proposed NO_CLEAN_SUCCESSOR_WITHOUT_SCRIBAL_RULING, not formal ruling or closure. |
| P13F-04 | P13F-03 | PREPARATION_ONLY | Read-only source queue exact 27 NAJ +23 rights-primary disjoint cells, broader overlap counts not additive; no source rights/auth inference, post-F03 actual distinct-empty rank pending. |
| P13G-01 | P13B-08 | DRAFT_SCOPED_VERIFIED | #1210 exact staged eight candidates, 48 real witnesses and 4/4 G in isolated private withheld-snapshot diagnostic; no official release, 5 other held; cannot count 42 formations. |
| P13G-02 | P13F-03,P13G-01 | DRAFT_SCOPED_VERIFIED | #1210 exact staged eight candidates, 48 real witnesses and 4/4 G in isolated private withheld-snapshot diagnostic; no official release, 5 other held; cannot count 42 formations. |
| P13G-03 | P13G-02 | DRAFT_SCOPED_VERIFIED | #1210 exact staged eight candidates, 48 real witnesses and 4/4 G in isolated private withheld-snapshot diagnostic; no official release, 5 other held; cannot count 42 formations. |
| P13G-04 | P13G-03 | DRAFT_SCOPED_VERIFIED | #1210 exact staged eight candidates, 48 real witnesses and 4/4 G in isolated private withheld-snapshot diagnostic; no official release, 5 other held; cannot count 42 formations. |
| P13G-05 | P13G-04 | PENDING_DEPENDENCY | Full 42 formation lifecycle, order invariance and non-netting only after eligible release; staged witnesses not count as closure. |
| P13G-06 | P13G-05 | OPTIONAL_PENDING | Stretch source research not a substitute for hard mandatory gates; preserve actual held. |
| P13H-01 | P13A-06 | MERGED_EVIDENCE_RECONCILE | #1198 6400db65 accepted synthesis/geometry/UI changes; final all-formation visibility & DTO/reader journey proof still required actual candidate. |
| P13H-02 | P13H-01 | MERGED_EVIDENCE_RECONCILE | #1198 6400db65 accepted synthesis/geometry/UI changes; final all-formation visibility & DTO/reader journey proof still required actual candidate. |
| P13H-03 | P13H-02 | MERGED_EVIDENCE_RECONCILE | #1198 6400db65 accepted synthesis/geometry/UI changes; final all-formation visibility & DTO/reader journey proof still required actual candidate. |
| P13H-04 | P13H-03 | MERGED_EVIDENCE_RECONCILE | #1198 6400db65 accepted synthesis/geometry/UI changes; final all-formation visibility & DTO/reader journey proof still required actual candidate. |
| P13H-05 | P13H-04 | MERGED_EVIDENCE_RECONCILE | #1198 6400db65 accepted synthesis/geometry/UI changes; final all-formation visibility & DTO/reader journey proof still required actual candidate. |
| P13I-01 | P13G-06 | MERGED_EVIDENCE_RECONCILE | #1199 079b6439 / #1201 8c9f7bed actual REV86/87 accepted historical; R51 exact reconstruction PASS, preserve history; final Dice/gates separately. |
| P13I-02 | P13I-01 | MERGED_EVIDENCE_RECONCILE | #1199 079b6439 / #1201 8c9f7bed actual REV86/87 accepted historical; R51 exact reconstruction PASS, preserve history; final Dice/gates separately. |
| P13I-03 | P13I-02 | DRAFT_REVIEW_BLOCKED | #1203 REV88 60 digest-bound actual historical draft report rows recovered; not accepted main; review identity evidence and rebase lineage check needed. |
| P13I-04 | P13I-03 | DRAFT_SCOPED_VERIFIED | Fresh cloud REV89 v2 60/60 exact roster, source/digest/shape preflight + independent fidelity PASS, 285–531 words, projected 2142→1812 only. Windows original unrecovered, no actual QA/reviewer/approval or official revision. |
| P13I-05 | P13I-04 | DRAFT_SCOPED_VERIFIED | Fresh cloud REV90 v2 60/60 exact locked roster (not alleged63); source/digest/shape and independent fidelity PASS, 295–529 words; combined projection 2142→1482, zero hygiene offenders. No actual QA, approval or release; preserve formal dependency. |
| P13I-06 | P13I-05 | PENDING_DEPENDENCY | Mandatory 847/847 LEVEL_C quality audit on actual I-05 artifact: <=599 served words, zero Tân Biên prose leaks and shadowed fallback cells, audit test PASS and committed named report. REV91 60-card stretch alone is optional; if deferred, record REVISIONS-91 DEFERRED_CAPACITY and retain <=1,482 task gate (phase hard gate independently <=1,500). |
| P13J-01 | P13C-04,P13E-01,P13G-02 | DRAFT_SCOPED_VERIFIED | Exact original 29 record inventory preserved; C4 :27 closed scoped, other holds; ThaiDuong02a singleton [M] pure DN table 144 seat-hour +12 unknown 0 MATCH; no public boot/complete disposition. |
| P13J-02 | P13I-06,P13J-01 | PREPARATION_ONLY | Six real original source/rejection holds verified; no current clean same-arm successor without legitimate source/ruling. Requires actual J-01 and mandatory I-06 audit/report independently verified, even if REV91 deferred. No optional-stretch shortcut. |
| P13J-03 | P13J-02 | PREPARATION_ONLY | 15 exact archival rows and 15 real approved replacement IDs, 8 explicit links/7 source-derived links needing reviewed per-ID edge; no new eligibility. 47 reports and40 source locators exact. |
| P13J-04 | P13J-03 | PREPARATION_ONLY | 29/29 original rows/artifact exact across four commits; 68 conditional retirements still released, 224 private diagnostic blank withheld, eight R25/R43 exact still require real QA/editorial, no final closure ledger. |
| P13K-01 | P13H-05 | MERGED_EVIDENCE_RECONCILE | #1198 6400db65 accepted UX work; actual end-to-end and final candidate payload controls not yet complete. |
| P13K-02 | P13K-01 | MERGED_EVIDENCE_RECONCILE | #1198 6400db65 accepted UX work; actual end-to-end and final candidate payload controls not yet complete. |
| P13K-03 | P13K-02 | MERGED_EVIDENCE_RECONCILE | #1198 6400db65 accepted UX work; actual end-to-end and final candidate payload controls not yet complete. |
| P13K-04 | P13K-03 | PENDING_DEPENDENCY | Final actual grid1728 payload, leak guard and accessibility all required; prior #1207 frontend scoped proof not final candidate. |
| P13L-01 | P13G-06,P13J-04,P13K-04 | PENDING_FINAL_CANDIDATE | Locked final clean candidate, exact final local full gates, paired nonholdout+longitudinal, release inventory, exit report. No final acceptance claimed. |
| P13L-02 | P13L-01 | SEALED_DO_NOT_RUN | Holdouts 2.4k / 3k deliberately not opened or replayed; only single authorized final consumption. |
| P13L-03 | P13A-05,P13L-01 | SEALED_DO_NOT_RUN | Holdouts 2.4k / 3k deliberately not opened or replayed; only single authorized final consumption. |
| P13L-04 | P13D-05,P13L-01 | PENDING_FINAL_CANDIDATE | Locked final clean candidate, exact final local full gates, paired nonholdout+longitudinal, release inventory, exit report. No final acceptance claimed. |
| P13L-05 | P13L-02,P13L-03,P13L-04 | PENDING_FINAL_CANDIDATE | Locked final clean candidate, exact final local full gates, paired nonholdout+longitudinal, release inventory, exit report. No final acceptance claimed. |
| P13L-06 | P13L-05 | PENDING_FINAL_CANDIDATE | Locked final clean candidate, exact final local full gates, paired nonholdout+longitudinal, release inventory, exit report. No final acceptance claimed. |
| P13L-07 | P13L-01 | BLOCKED_REVIEWER | Actual 120+ blind independent pairs, calibration/TIE/quality metrics with eligible reviewer after trusted profile, no fabricated review. |
| P13L-08 | P13L-06,P13L-07 | PENDING_FINAL_CANDIDATE | Locked final clean candidate, exact final local full gates, paired nonholdout+longitudinal, release inventory, exit report. No final acceptance claimed. |
| P13L-09 | P13L-08 | PENDING_FINAL_CANDIDATE | Locked final clean candidate, exact final local full gates, paired nonholdout+longitudinal, release inventory, exit report. No final acceptance claimed. |
| P13L-10 | P13L-09 | PENDING_FINAL_CANDIDATE | Locked final clean candidate, exact final local full gates, paired nonholdout+longitudinal, release inventory, exit report. No final acceptance claimed. |

## R52–R66 execution checkpoint (2027-01-01; draft push vs verification)

| Owner ID | State and exact evidence | Next gate |
| --- | --- | --- |
| R52 / R58 | PUSHED #1210 `f131afe7`, tree `a1798213`: actual canonical 1,840 registered / 1,593 released / 247 withheld; every old 1,616 row/card retained, exactly 224 blank unresolved WITHHELD; builder sync–write–check twice byte-identical, star ledger exit 0. Actual 12/12 targeted final and 11/11 inventory cases; independent scoped review PASS. | Verify from actual remote clean checkout, cumulative historical and current canonical gates. Real pinned major registry repair follows separately; no new publication. |
| R53 / R54 | PUSHED #1211 `3c2a22ff` tree `c70d729a`; native-format QA/editorial/domain preflight, private journal, raw Git parent/digest checks; 3 independently found defects fixed (graft, cross-star lineage, reversed chronology), actual 92/92 targeted PASS and independent scoped re-review PASS. | No role activation; accepted policy then registration with actual completed provider/model/no-fallback proof, then independent review. #1208 remains separate record-only. |
| R55 / R56 | PUSHED #1203 `cb79cb83` tree `8cda075e`; metadata 352 unique targets = 224 staged + 128 draft successors; private REV89/90 exact 60+60 and 8 R25/R43 retained; 13 shards, 4/4 targeted and native B3 scoped VALID, independent verification PASS. | Actual review on exact digests; do not expose private prose/receipts, or infer 3 additional Windows items. |
| R57 / R59 | PUSHED #1209 `35825ff7` tree `4dfab1d0`; 13 exact target identities, 8 draft/5 holds. Actual 720 development casts, 3/15 major-empty potential groups from combo03 (2 female,1 male), 0 Tier1-empty potential; 10/10 targeted, independent scoped PASS. | Final paired accepted candidate, full exact review/merge gate. Potential applicability is not released gain. |
| R60 / R61 | PUSHED #1207 `0640f89b` graph auditor; 264 byte-pinned paths, 114 observed/150 not, 164 unresolved/100 lacking positive; 38 WITHHELD subset; 4/4 tool controls plus independently verified actual graph. | R61 0/264 removed; real static Git-less 1/3 and gateway 1/2 failures remain. Field-level source admission and separately accepted trust anchor required. |
| R62 | PUSHED #1204 `e16a443b` tree `4811cc49`; real 9/9 runtime tests with historical eight-key and live ten-key lane isolation, independent scoped review PASS. | Exact governance and baseline merge gates, no authority change by test. |
| R63 | Native product PLAN_OK v2/72; separate B3 Recovery PLAN_OK v28/89, 77 valid evidence manifests, 0 missing. Reconcile old and new recovery IDs explicitly. | Existing native review ledger stale; preserve history and charges. New evidence does not move hard gates. |
| R64 / R65 | Registry recounted per branch: #1207 592 files/14 serial; #1210 local snapshot + major repair 600/13; #1211 595/13. PUSHED #1207 `9d6d3055` native-Windows resume manifest; docs check passed, PC offline. | Recount final cumulative tree and execute canonical Linux and native Windows scopes. No platform substitution, no coverage claim. |
| R66 | BLOCKED_EXTERNAL for official QA/editorial and source-gated publication; all review-ready metadata preserved. | Actual eligible independent receipts; strict single writer, no publication from structural preflight alone. |

The current B3 v2.9.9 native merge gate independently reports stale/unknown review
and non-authorizing provider status; canonical main has legacy research policy JSON
but no tracked canonical `.b3/policy.toml`. Do not self-adopt policy, mark required
CI/review PASS, or merge around this trust boundary. Any compatible policy adoption
must be independently accepted on the authority base first. This planning update
does not modify branch protection or auto-merge settings. No Phase 14, sealed
holdout consumption, or new published rights/authority claim.


## 2027-01-02 owner-directed final Antigravity handover (status-only; no task graph changes)

Implementation frozen. See [Phase 13 handover](../PHASE_13_HANDOVER.md) for exact branch/PR inventory, R39/R61/R52–R66 and remaining action sequence, evidence custody, review-role boundaries, and explicit sealed-history reconciliation caution. This append does not change version 2, task IDs, dependencies, acceptance criteria, implementation scope, locked historical receipts, or any task state. Accepted main remains 0f96d3ff79fc2c26bf278a2ceb37cdaecead7dbc (1,616 / 1,593 released / 23 withheld); exact #1210 6fb364e9a4a74a3633d7e8e707f4e7dd53bb4757 committed candidate census is 1,840 / 1,593 / 247, exact +224 blank held, zero newly published, 60 old digest deltas in draft. R64 aggregate, R65 native Windows, R39/R61 rights/trust, actual role-specific eligible reviews and R66 remain blocked; historical scoped PASS is not final acceptance. Prior cloud-only native state/receipts and private draft bytes not fully recovered. Owner transferred orchestration to Antigravity; Dot will not autonomously resume. No tests or release/approval operation performed during handover.

## Merge-first execution order — Owner directive 2027-01-02

At 11:41 ICT the Owner explicitly selected Dot to continue MERGE-FIRST, superseding the earlier freeze/handover without erasing that historical record. Owner requests independent merge-first review, R39/R61 and Astra P0, parallel scoped work, no new feature or governance framework, unchanged 72-task DAG/exit criteria. This is a scheduling/status overlay only, not acceptance, policy adoption, reviewer registration, or release. All exact heads below were re-read from GitHub; all nine open PRs report mergeable (conflict-free), but no exact-head remote review, combined status or workflow run was present. Current branch protection not proven; hosted Actions remain off and Docker/deploy deferred. `AGENTS.md` lean gate calls for affected focused tests and independent review; selected CI routing is distinct from final Phase 13 exit. `docs/engineering/CI_OPTIMIZATION.md`, `.github/scripts/ci-scope.mjs`, and explicit PR draft conditions determine actual applicable scope. Every current PR selects Windows backend/docs; the laptop was verified offline again. No global Phase 13 gate is imposed on #1209 diagnostic or #1208 record-only merely because they coexist. Prior v13 master status reports scoped receipts, not same-head aggregate. Cloud workspace restored an earlier local checkpoint; current GitHub refs and Library v13 survived, later raw receipt/bundle files not locally recovered. Do not infer restored receipts or replay blindly.

| PR | Head | Base | Scope | Applicable gate/rule | Retained evidence (prior checkpoint or actual recheck) | Missing | Lane / next action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| #1205 | 67ad0a96 | main 0f96d3ff | Frozen pins / research | Research + selected backend/Windows/docs; independent review/B3 | 28–29 scoped tests, LEDGER_GATE_PASS; ancestor #1207 (+26) | No standalone native Windows or current merge proof; successor changes | A/D; preserve, no duplicate merge |
| #1206 | 31a47ea6 | main 0f96d3ff | CI routing/buffer | All selected by .github; independent review/B3 | 41 scoped tests; ancestor #1207 (+29); main ENOBUFS reproduced | No Windows or selected current CI; successor W7 changes | A/D; preserve until verified #1207 lands |
| #1207 | dfe202cd | main 0f96d3ff | CI recovery, R39/R61, R65 | All selected; exact CI, EOL, source validation, B3 | R60 graph 264; 114 observed; real targeted fixes incl isolated W14/W15 and 45 scheduler checks reported in prior checkpoint | R39 two actual static failures; 0/264 admitted/removed; native Windows, current aggregate and B3 authorization | B/D; maintain real failures; obtain source clearance/trusted base |
| #1208 | bc344127 | main 0f96d3ff | Editorial authorization record only | Backend+docs+research, Windows; independent review/B3; explicit draft condition | Reported targeted 1/1 and independent engineering review; inactive, no editorial profile change | Explicit receipt-policy/baseline/applicable gates; no current native Windows or merge proof | A/C/D; independent record-only when its own gates pass |
| #1211 | 3c2a22ff | main 0f96d3ff | QA record + inactive receipt preflight | All selected by unknown scripts/release; review/B3 | Reported 92/92 targeted plus independent review; no role activation | Merge: applicable CI/Windows/B3 and explicit draft conditions; activation after independent policy acceptance: actual executed identity and separate profile | A/C/D; keep separate registration and role evidence |
| #1204 | 3ef17106 | main 0f96d3ff | Domain policy draft / S4 | All selected; accepted authority trust, independent review/B3 | Reported R62 9/9 and S4 named scoped PASS; provider register empty | Merge: native Windows/baseline/current CI/B3 and explicit policy draft conditions; activation separately requires accepted policy and actual role registration proof | A/C/D; preserve Carbon, no automatic activation |
| #1209 | 27e5023e | main 0f96d3ff | Independent Tết/formation diagnostic | All selected by .gitattributes + unknown evaluation scripts; review/B3 | 624 priority +96 controls; 117/224 potential positive, 15/15 major-empty potential reported; 8 draft/5 held | Applicable native Windows and exact CI/B3, not Phase13 publication/holdout for diagnostic alone | A/D; merge independently when own gates pass |
| #1203 | 935b4505 (pre-resume; docs-only handover descendant of d6796545) | main 0f96d3ff | Parent Master Plan / 352 queue / REV88 WIP | Applicable CI, publication/QA/authority and B3; child exact integration | 352 unique, all actualReceipt null; prior scoped metadata and REV88 repair | Genuine reviewer/rights and product gate failures; Windows/current CI; integrate #1210 first where eligible | E + integration owner; v3 planning only, then refresh child base |
| #1210 | 6fb364e9 | anti1/p13i-revisions-88 (actual pre-resume 935b4505; merge base bc00046f) | Child checkpoint repair / canonical held roster | Combined #1207 helper ancestry; selected CI/B3; no retarget | Reported 1,840/1,593/247, 224 blank held, 25 corrected failed-file scopes across two heads, frontend 2,090/2,090 | Seven genuine hard failures; no standalone aggregate, missing native Windows and reviewer receipts/source rights | E + integration owner; account for parent/base change, never direct main |

### Priority and sequencing

- Lane A/F: only one integration owner merges after exact head/base, actual independent review, applicable native CI and branch protection/B3 authorization. Reassess after each actual merge. #1205/#1206 ancestry verified relative to #1207; do not close until all successors are accepted on main. Preserve explicit draft conditions and record-only status. No eligible merge at this inspection. Reconcile the handover and subsequent documentation-only changes before advancing the parent. Sealed history requires explicit reconciliation of any pre-Dot consumption/access; no replay inferred from filename metadata.
- Lane B: graph still 264 (164 unresolved rights/authentication, 100 absent positive admission, 38 held subset; 114 observed). Main and #1207 identical static test/Dockerfile/loader blobs; six actual COPY omissions: four named Mệnh candidate cohort authored files and M3-D1-D6 / BR-COMPLETE governance records. 0 removals/admissions; source family field-level authentication and licensed admission, trusted anchor and minimal Git-less loader closure required; no AI rights determination, private proposal copy or blanket allowlist. Actual prior red retained. #1210 loader changed; no assumed equivalence. Docker engine deferral does not erase actual static failures.
- Lane C: owner authorization DOMAIN/EDITORIAL/QA recorded; accepted Astra policy, registered profile, operational role all pending. Native historical completed task/turn was retrieved but omits executed model/provider/fallback; prior ENGINEERING receipts cannot prove a different role. Issue #1149 domain-only alternative not QA/editorial. Carbon High remains registered on main, live execution unavailable. No repeat catalog probes or self-registration. Require actual per-role model/provider or accepted alternative, no fallback, role/independence and exact candidate/evidence/digest/verdict binding. QA old digest then Editorial replacement digest.
- Lane D: no further Linux repetition until a real change or required exact gate. On actual Windows reconnect, both autocrlf true/false detached checkout byte/EOL/docs legs first, native backend/coverage and applicable artifact checks afterwards with separate logs. Remain independent of other blockers where meaningful. Do not substitute Linux for native Windows or use hosted Actions.
- Lane E: 352 unique queue entries, all actual receipts null; the three held Thái Dương targets are already included, not +3. Keep 60+60 REV89/90 drafts and three Trine corrections, eight R25/R43 corrective drafts, real historical rejection reasons and source/role gates. No additional feature, no premature revision allocation or sealed holdout. Seven remaining failed file scopes (3 Trine, R25, R43, two packaging), exact final integrated CI and Phase13 exit still open. On subsequent valid merge refresh parent and child exact base/tree; do not retarget #1210 to main.

## Phase 13 Campaign Closure Summary (2027-01-02 — Antigravity Merge-First Completion)

> **Status:** **COMPLETE** on `origin/main` **`bec1d86ddd4be20e846f539a0885c6579c3e48ba`** + Phase 13L Closure PR (`1,847` registered / **`1,655` `RELEASED`** / `192` `WITHHELD` [`0` `publicContent` leaks] / `1,644` live-served; **`86` active authority keys** [`2` V1 + `84` V2 on `74af4ae8` Scope-009]; `0` prose-hygiene offenders; `LEVEL_C` Dice `3,132 -> 1,482 <= 1,500`; `37/37` lawful Scope-009 formations `100%` visible in synthesis; `holdout3k` Joint Gate **`PASS`** `8/8`; Blind A/B `128` pairs **`PASS`** `90.38%` / `100%` calibration TIE / `0` critical defects). All `72` original task IDs, dependencies, invariants, and acceptance criteria above remain preserved verbatim.

- **All Original Phase 13 PRs Merged onto `origin/main`:** `#1197` (`8b61d276`), `#1198` (`6400db65`), `#1199` (`079b6439`), `#1200` (`74af4ae8`), `#1201` (`8c9f7bed`), `#1202` (`0f96d3ff`), `#1209` (`891f167e`), `#1208` (`4b596acc`), `#1211` (`899c2615`), `#1207` (`e68ff67b`, strict ancestor-merging `#1205` & `#1206` and closing R39/R61 Git-less runtime failures), `#1204` (`ae23a354`), and `#1203` (`bec1d86d`, integrating `#1210` + verified `gemini-4-carbon-high` approvals across Waves 13C–13I), followed by the Phase 13L Closure PR. Unrelated Phase 14 draft PR `#1212` was left untouched out of scope.
- **72-Task Final Disposition Reconciliation:**
  - **DONE (`66` tasks):** `P13A-01..06` (`#1197`, 6), `P13B-01..08` (`#1200`, `#1202`, plus Astra policy PRs `#1204`, `#1208`, `#1211`, 8), `P13C-01..06` (`#1203` + `PHASE13C5_THAM_LANG_BR_CONTEST_AUDIT.md`, 6), `P13D-01..05` (`#1209`, `#1203`, `PHASE13L_TET2027_FINAL_REPORT.md`, 5), `P13E-01..08` (`#1203`, 8), `P13F-01..04` (`#1203`, `#1207`, 4), `P13G-01` & `P13G-05` (`#1203`, 2), `P13H-01..05` (`#1198`, `#1203`, 5), `P13I-01..06` (`#1199`, `#1201`, `#1203`, `PHASE13I_847_CARD_AUDIT_REPORT.md`; optional `REVISIONS-91` recorded `DEFERRED_CAPACITY`, 6), `P13J-01..04` (`PHASE13J_WITHHELD_CLOSURE_LEDGER.md`, `phase13jWithheldDisposition.test.mjs`, 4), `P13K-03..04` (`#1198`, `PHASE13K_UX_LEAK_A11Y_REPORT.md`, 2), and `P13L-01..10` (`PHASE13L_CAMPAIGN_EXIT_REPORT.md`, `phase13l-integrated-census.v1.json`, 10).
  - **DONE_AUTHORITY_BOUNDED (`3` tasks):** `P13G-02..04` (`37/37` released formations across `34` distinct definitions = `100%` of lawful Scope-009 formation authority; remaining `5` Category-C definitions `FD-01`, `FD-P3-27`, `W3-GATED-04-DINGGUI-01`, `FD-P3-25`, `W3-DISP-24-DINGFU_02` honestly held fail-closed by Scope-009; `37` vs `40` plan target is strictly authority-bounded).
  - **DEFERRED_OPTIONAL (`3` tasks):** `P13G-06` (optional stretch formation research beyond lawful Scope-009 authority) and `P13K-01`, `P13K-02` (optional extra UX polish beyond already-merged `#1198`; `max 61.07 KiB <= 256 KiB` verified on `1,728/1,728` charts, `0` `axe-core` violations, `114/114` frontend Vitest PASS).
- **Transparent Verification & Deferred Boundaries:** See [`PHASE13L_CAMPAIGN_EXIT_REPORT.md`](../engineering/release-preparation/phase13l-final-evaluation/PHASE13L_CAMPAIGN_EXIT_REPORT.md) and [`phase13l-integrated-census.v1.json`](../engineering/release-preparation/phase13l-final-evaluation/phase13l-integrated-census.v1.json) for full SHA provenance, single-replay sealed holdout verdicts (`holdout3k` `8/8` PASS; `holdout2.4k` `44` contract-governed + `1` slot in `menh` reported verbatim without re-run), Astra policy-merged vs runtime-pending separation, `NOT_RUN — Docker DEFERRED`, and clean rollback pointers.
