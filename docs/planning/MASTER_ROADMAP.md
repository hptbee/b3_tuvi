# Tử Vi master roadmap

## Active execution roadmap — Knowledge Activation, Wave 11 Supporting-150 Readiness & Wave 7.6

Base `origin/main` `8f0b8f85` (`PRs #872–#900`, including `AUTHORITY_V2` base `048371b3` for `MDC-SUPCTX/1` `S1–S3`, Anti 1 Wave 7.6 release [#872](https://github.com/hptbee/b3_tuvi/pull/872), Anti 3 / Codex Supporting-150 & golden-chart/P5-rebind PRs `#873–#882`, `#884–#888`, `#893–#898`, Anti 1 doc-audit PR [#883](https://github.com/hptbee/b3_tuvi/pull/883), Anti 1 Wave 10 PRs [#889](https://github.com/hptbee/b3_tuvi/pull/889)–[#892](https://github.com/hptbee/b3_tuvi/pull/892), and Anti 1 Wave 11 PRs [#899](https://github.com/hptbee/b3_tuvi/pull/899)–[#900](https://github.com/hptbee/b3_tuvi/pull/900)): **`237/248` V3 RELEASED, `155/168` Chính Tinh cells (`92.26%`), `33/948` Phụ Tinh cells (`3.48%`, 34/35 supporting contextual units RELEASED, `0` net-new cells eligible without Owner adoption)**; [current status](CURRENT_STATUS.md), [Wave 10 Tier-1 Readiness & Decision Pack](../engineering/release-preparation/supporting-wave10-tier1-readiness/OWNER_DECISION_PACKAGE_TIER1_AND_EXTENDED.md), [Wave 11 Readiness Audit & Stage 4 Prep](../engineering/release-preparation/supporting-wave11-readiness/README.md), [Wave 8 decision & triage package](adoption/pending/WAVE8_DECISION_AND_TRIAGE_PACKAGE.md), and [coordination](THREE_ANTI_KNOWLEDGE_ACTIVATION.md) give evidence and ownership. Prior Wave 5/6 plans below are historical.

> **Wave 11 Supporting-Star Audit & Runtime Parity (PRs #899–#900):** Reconciled `origin/main` authority (`0` Owner approvals for `OD-SUP-TIER1-01` / `AUTHORITY_V2.scope-003.staged.json`, `SUPBR`, `SUPSET`, `SUPGRP`, `S4`, or `HW-02`/`HW-06`), kept staged `scope-003` strictly `INERT`, wired fail-closed `createSupCtxHook` + `P2_DECISION_NOT_LISTED` `failPending()` order in `domainContractBatch.js` (`28/28` Tier-1 × `125` controls runtime parity in PR `#899`), corrected Wave 10 README count (`64 -> 62`), and generated strictly `INERT`/`WITHHELD` [Wave 11 Readiness Audit & Stage 4 Prep](../engineering/release-preparation/supporting-wave11-readiness/README.md) packages (`PR #900`): `tier1-28-editorial-and-source-readiness-audit.v1.json` (6-way source/rights accounting `0/28` authenticated / `28/28` reproducible on disk / `28/28` unresolved rights / `0/28` Gemini editorial approval, `124/125` Kleene vs sequential parity + `van_xuong:dien_trach:1:tamPhuongUnresolved`, `12` Batch DE unused `requiredDecisions` units, `18` pre-editorial recommendations) and Stage 4 [`tier1d-plate-gated-hw02-hw06.v1.json`](../engineering/release-preparation/supporting-wave11-readiness/tier1d-plate-gated-hw02-hw06.v1.json) (`3` units / `17` controls, `expertVerified: false`, additive `cautionVi` draft cleanup on `thien_ma:phu_the:1,:2`, explicit `source: 'W1_NAJ'` `PROFILE_NOT_BOUND` lock on `van_khuc:phuc_duc:1`). Zero domain contracts were adopted and `33/948` stayed unchanged.
>
> **Wave 10 Supporting-150 Readiness (PRs #889–#892) & Golden-Chart QA (`#893–#898`):** PRs `#882–#892` hardened `supporting-q-live-expectations.mjs` LF hashing, added `liveReasons` / tamper tests (`518` controls, `0` diagnostics), fixed `--release-qa` nested W1 blocker enforcement, wired strictly `INERT` runtime leaf hooks (`createSupBrHook`, `createSupSetHook`, `createSupGrpHook`) and `p2PendingOutcome` attribution propagation, staged forward-only `AUTHORITY_V2.scope-003.staged.json`, generated turnkey `WITHHELD` Tier-1 release-prep packages (`tier1-supbr-batch-c` `8` cells, `tier1-supset-batch-de` `14` pure-J2 cells with additive removal of `14` `"quy ước đề xuất"` draft strings, `tier1-supgrp-batch-k` `6` clean cells) plus [`supporting-150-corrected-roadmap.v1.json`](../engineering/release-preparation/supporting-wave10-tier1-readiness/supporting-150-corrected-roadmap.v1.json) (`33 -> 41 -> 55 -> 61 -> 63 -> 127 -> 138 -> 150 -> 178`), and formalized `INERT` blocker specs for Stage 7 [`Q1-COSTAR-MAJOR-TAIL`](adoption/pending/Q1-COSTAR-MAJOR-TAIL/DECISION_MEMO.md) and [`MDC-SUPCTX-S4`](adoption/pending/MDC-SUPCTX-S4/DECISION_MEMO.md) (`parseV2ScopeExtension` `scope-002` deadlock). PRs `#893–#898` added golden-oracle calendar/release-boundary/Tứ Hóa carrier verification and private P5 normalization rebind checks. No domain contract was activated and no reading was published.
>
> **Wave 7.6 DONE (Anti 1):** PR [#854](https://github.com/hptbee/b3_tuvi/pull/854) (`OD-SUPCTX-W7-01`) + PR [#859](https://github.com/hptbee/b3_tuvi/pull/859) moved `V3_DOMAIN_AUTHORITY_V2_BASE` to `048371b397227c5c585fb26be3c106e1a71eddd7`, activating `MDC-SUPCTX/1` (`S1: SUP-EX1`, `S2: SUP-ZONE`, `S3: SUP-SOLO`; `S4: SUP-XIANGSHENG` and `MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1` stay `INERT`). Anti 1 Wave 7.6 merged PR [#865](https://github.com/hptbee/b3_tuvi/pull/865), PR [#866](https://github.com/hptbee/b3_tuvi/pull/866), [#867](https://github.com/hptbee/b3_tuvi/pull/867), & [#872](https://github.com/hptbee/b3_tuvi/pull/872), registered all **19** conflict-free net-new `WAVE_7_1_SUPCTX_CLEAN_J2` Supporting-Star contextual units (`237/248` RELEASED, `11` WITHHELD, LF SHA-256 `ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421`).

| Priority / owner | Dependencies and acceptance |
| --- | --- |
| Owner readiness / Anti 1 & Anti 2 | Verify actual Owner instruction, exact approved scope, reviewed pins, authority and regressions before any activation. Confirmed on `origin/main` `8f0b8f85` (`docs/planning/adoption/v2/` holds `8` active files with `AUTHORITY_V2.scope-002.json` & `SUPCTX.adoption.v2.json` for `MDC-SUPCTX/1` `S1-S3`; `0` open PRs/issues approving `OD-SUP-TIER1-01`) that [`S4: SUP-XIANGSHENG`](adoption/pending/MDC-SUPCTX-S4/DECISION_MEMO.md) (`parseV2ScopeExtension` `scope-002` deadlock documented in [Wave 10 Decision Pack](../engineering/release-preparation/supporting-wave10-tier1-readiness/OWNER_DECISION_PACKAGE_TIER1_AND_EXTENDED.md)) plus `MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1` (staged `scope-003.staged.json`), [`Q1-COSTAR-MAJOR-TAIL`](adoption/pending/Q1-COSTAR-MAJOR-TAIL/DECISION_MEMO.md), [WAVE8-SUPPORTING-BLOCKERS](adoption/pending/WAVE8-SUPPORTING-BLOCKERS/README.md), `MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1` (`d7Ln1NonUnlockLock`), [OD-QBR01A-01](adoption/pending/Q-BR-01A/DECISION_MEMO.md), and the remaining 13-cell Chính Tinh blockers remain inert (see [Wave 11 Readiness Audit & Stage 4 Prep](../engineering/release-preparation/supporting-wave11-readiness/README.md)). |
| Supporting pipeline / Anti 1 with Anti 2 on resumption | `WAVE_7_1_SUPCTX_CLEAN_J2` (`19` net-new cells, `14 -> 33/948`) is complete in Wave 7.6. Remaining **145** inert/blocked pipeline cells (`105` Anti-2 prepared net-new cells + `40` Anti-3 Batches Q1–Q4 net-new cells = `178` ceiling) stay fail-closed until Owner adoptions (`scope-003` unlocks `28` clean `recordedSourcePolicyEligible` Tier-1 cells `33 -> 61`, `HW-02`/`HW-06` + W1 scope `-> 63`, extended & Q1–Q4 contracts `-> 127 -> 138 -> 150 -> 178`), preflight, independent `carbon-high-editorial` review, and runtime verification. |
| Major-star coverage & WITHHELD backlog / Anti 1 | Reached `155/168` (`92.26%`) in Wave 7/7.2 and verified that all `13` remaining cells (`BD1: 1`, `BD3: 1`, `BOD: 4`, `SL: 3`, `NS: 4` gated by `OPEN:TD-DN-GRADE-P2`/`Q-TD-DN-P2`, `MDC-D3/1#D3-HUA-AGREE`, `OPEN:HAOJI-COMPOUND`/`Q-HAOJI`, `OPEN:XIANGSHENG-LEFT`/`Q-SZ-EXT`, `Q-XIONG`/`OPEN:SHA-LEFT`/`OPEN:SHA-UNDEFINED`, `OPEN:SET-OUTSIDE-PALACE`, `OPEN:J2-604-LEFT`, `HW-*`) and `10/11` `WITHHELD` records remain blocked; `M3:menh:that_sat:19` awaits `REVISIONS-*` addressing 3 `OD-PP-1` findings + live `gemini-4-carbon-high` editorial review (or separate `antigravity-argon` registration of `gemini-4-hydrogen-high`), and `21` released units (`23` w/ `P2-HAO`) with raw internal tokens (`0/237` violating `PRIVATE_PUBLIC_TEXT`) remain queued for future governed revisions. |
| Formation / Anti 3 on resumption, Anti 1 release | FD-P3-28 requires D-2, fixed source/definition digests, witnesses and independent editorial review. Structural matching is not publication. |
| M6/M7 / Anti 1 and Anti 3 on resumption | Preserve uncertainty and school attribution; D-4 and D-3/D-7 respectively gate eligible integration. No public synthesis or temporal prose without authorization. |
| Product QA & future deployment blockers / Anti 1, Codex support | Verify chart-to-authorized-reading, API/frontend, security and public/private boundaries with exact-SHA evidence. Deployment, Docker and mandatory hosted CI remain deferred (`deploy/backend.Dockerfile` remains deferred & untouched per Owner directive; Docker builds remain `NOT_RUN — Docker DEFERRED`). |


## Historical execution roadmap — Knowledge Activation, Wave 5

Baseline: `origin/main` `c89c008f` (PR #758, 2026-11-18). [CURRENT_STATUS](CURRENT_STATUS.md) is the evidence dashboard; the [Three-Anti coordination reference](THREE_ANTI_KNOWLEDGE_ACTIVATION.md) owns workstream assignments, handoffs and file serialization. The [V3 phase contract](TUVI_INTERPRETATION_ROADMAP_V3.md) remains the scope/acceptance specification. The earlier sections below are historical snapshots, not concurrent plans. Recheck artifacts and main before acting.

| Milestone | Owners and dependencies | Outcome and acceptance |
| --- | --- | --- |
| **KA-G1 — Domain decision readiness & activation** | Anti 1; four [MDC-SUP packages](adoption/pending/MDC-SUP-ALL/README.md), AUTHORITY_V2 Owner approval for applicable changes, source/rights restrictions, [D-2](adoption/pending/D2/DECISION_MEMO.md), [D-4](adoption/pending/D4/DECISION_MEMO.md), [D-7](adoption/pending/D7/DECISION_MEMO.md) readiness | Actionable Owner decisions with exact scope and evidence; activate only genuinely approved decisions through reviewed pins; authority and regression gates pass. Existing active authority is not approval of pending contracts. |
| **KA-G2 — Supporting release pipeline** | Anti 2; Anti 1 integrates; prepared cohorts, applicable active contracts, rights/source eligibility and editorial reviews | Independently reviewable batches with exact decision dependencies and verified source/cell/unit accounting; release only units passing all gates. |
| **KA-G3 — First formation interpretation** | Anti 3 technical, Anti 1 release; `FD-P3-28` / `P3C-28-02`, D-2, source/rights and independent editorial review | Verify matching, fixed definition/passage digests and positive/negative witnesses; verify D-2 authority and review before any runtime release. |
| **KA-G4 — Controlled whole-chart synthesis** | Anti 1 + Anti 3; released evidence, formation linkage as eligible, D-4 | Preserve Mệnh–Thân–Cục, Phúc–Tài–Quan, Tam Phương Tứ Chính, countervailing evidence, source/school attribution and unknown propagation; no unauthorized public prose. |
| **KA-G5 — Temporal structural pilot** | Anti 3 technical, Anti 1 domain/release; explicit D-3 and D-7 profile decisions | Natal-to-period evaluation and profile-specific transformations with independent vectors; no unsupported dated-event predictions; private/inert pending authorization. |
| **KA-G6 — Product & QA readiness** | Anti 1 integration; Anti 2 + Anti 3; eligible outputs and applicable governance gates | Chart-to-authorized-reading contract, artifact consistency, regression/security evidence, frontend/API compatibility and public/private isolation. Record unrun checks and deployment blockers; no implied full E2E, hosted CI or deployment pass. |

Anti 1 also owns Chính Tinh completion, remaining WITHHELD cases and final acceptance; source-grounded individual star work retains priority over broad synthesis. Parallel preparation does not bypass dependencies. M0/M1, mandatory hosted CI and Docker/deployment remain Owner-deferred. No approval, rights clearance or release follows merely from this plan.

<!-- BEGIN LIVE ROADMAP 2026-11-16 -->
## Historical execution snapshot — 2026-11-18 (PR #722–#756, Wave 14 `473/948` / Wave 15, Four-Layer Integration & `DRIFT-01`/`04`/`S14`)

**Historical snapshot:** the Wave 5 plan above supersedes this ordering; the details below remain evidence at the recorded checkpoint. [CURRENT_STATUS](CURRENT_STATUS.md) owns the current denominator/evidence dashboard; [generated 168-cell matrix](chinhtinh-campaign/COVERAGE_MATRIX.md) owns cell classifications; [interpretation-first V3](TUVI_INTERPRETATION_ROADMAP_V3.md) owns immutable phase scope; [FOUR_LAYER_ARCHITECTURE_CONTRACT](../tuvi/FOUR_LAYER_ARCHITECTURE_CONTRACT.md) defines the 4-layer boundaries & invariants; [Antigravity Agent Workflow](../engineering/ANTIGRAVITY_AGENT_WORKFLOW.md) owns the active Google Gemini Antigravity agent model roles (**Argon** Main Orchestrator; **Carbon High** `gemini-4-carbon-high` & **Hydrogen High** `gemini-4-hydrogen-high` replacing Opus/Sonnet under [OD-REV-DEFAULT-AGY-01](adoption/OD-REV-DEFAULT-AGY-01.decision.md); **Carbon Medium** `gemini-4-carbon-medium` replacing Claude Fable Low under [OD-REV-CARBON-01](adoption/OD-REV-CARBON-01.decision.md); no new tasks assigned to external Codex or Claude Code sessions). Read the latest committed artifacts before carrying out a task.

**Completed / preserve:** `#742`–`#756` (Anti3 Layer-2/3 validators, Trung Châu 60, Phi Tinh, Hub isolation), Editorial Wave B (`REVISIONS-27` -> `193/213`, plus `#740` `REVISIONS-28` `6` releases -> **`199/213` V3 RELEASED**, **`136/168` Chính Tinh cells**), `DRIFT-01`/`DRIFT-04`/`DRIFT-S14-01`/`DRIFT-S14-02` remediation (preserving immutable `#740` `REVISIONS-28` releases on `main`, registering the `2` remaining unapproved `nod-wave-r2` successors `P2:liem_trinh:no_boc:1` & `P2:thien_luong:tai_bach:1` `WITHHELD` via `V3_PALACE_SOURCE_SUCCESSORS` alongside staging all `8` `nod-wave-r2` packets under `docs/engineering/release-preparation/nod-wave-r2-units/` for review/post-release QA, registering `P2:thai_duong:quan_loc:1` `r2` via `V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS`, and fixing `build-chinhtinh-coverage.mjs` multi-lane + stub-overwrite derivation & `29` unregistered cell arithmetic), `#730`/`#735`/`#737` + Supporting Wave 15 (`99` `INERT` cohorts across `94` cells, `DRIFT-05` closed, `MDC-SUP-ALL`, `SUP-EXT-BLOCKERS`), `#728` (four-layer contract, `MDC-SUPGRP/1` & `MDC-SUPSET/1` `INERT`, `d7ConventionAdoption`, `thien_luong.r3` 14/14 main stars + `9` clean V3 approvals), `#727` (Wave 13 `473/948`, PR #722 Set A/B, `13` `SUP*` bugfixes), `#722`–`#726` (`NAJ W1` plates), `#714`–`#717` (`OD-REV-CARBON-01` + `OD-REV-DEFAULT-AGY-01`), `#661`–`#679`, 79/79 general Phụ Tinh, active `MDC-P2BR/1`.

### P0 — close release-ready content and avoid regressions

| Work item | Remaining delivery | Acceptance / non-goal |
| --- | --- | --- |
| **CT-NOD-REV** Review & release remaining `nod-wave-r2` V3 source successors & Wave 6 newly unblocked Chính Tinh cells | **COMPLETED in Wave 5 (`204/215 RELEASED`, `141/168 cells`) & Wave 6 (`210/221 RELEASED`, `147/168 cells`):** Wave 5 released `P2:liem_trinh:no_boc:1` `r2`, `P2:thien_luong:tai_bach:1` `r2`, `P2:thai_duong:quan_loc:1` `r2`, `P2:tham_lang:no_boc:1`, and `P2:cu_mon:no_boc:1`; Wave 6 WS-D registered and released `6` newly unblocked Chính Tinh cells (`P2:pha_quan:huynh_de:1`, `P2:vu_khuc:huynh_de:1`, `P2:thien_dong:huynh_de:1`, `P2:vu_khuc:quan_loc:1`, `P2:thai_am:tu_tuc:1`, `P2:thai_am:dien_trach:1`) under active `MDC-P2SETS/1` decisions (`#P2-KIAN`, `#P2-KONG`, `#P2-SISHA`, `#P2-J2-604`) after independent `carbon-high-editorial` reviews. Remaining **`11` `WITHHELD`** = `6` `OD-PP-1` Mệnh (`AI_REJECTED`), `4` Quan Lộc batch-1 blocked units (`QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS`, `AI_NO_DECISION`), and `P2:loc_ton:dien_trach:1` (`AI_NO_DECISION`, `HOLD_DO_NOT_SUBMIT`). | Do not invent sources or auto-publish `AI_REJECTED` digests. AST/alternatives repairs go through forward-only `V3_PALACE_SOURCE_SUCCESSORS`; obtain fresh `carbon-high-editorial` (or `carbon-medium-escalation` on `OD-P2-03`) reviews on successor digests. |
| **NAJ-W1-FIX** Verify & adjudicate `#722` / `#726` classical Chính Tinh corrections | Complete human `HW-*` verification of `NAJ W1` plates (`v2_f0017` `no_boc:liem_trinh`, `v2_f0024 R` `phuc_duc:tu_vi`, `v2_f0019` `quan_loc:thien_dong`, `v2_f0015` `thien_di:thien_phu`, `v2_f0003` `huynh_de:liem_trinh`) per [NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md](adoption/pending/W1-J4-CORRECTIONS/NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md) and [HANDOFF_ANTI_1_WAVE2](../engineering/classical-source-research/w1-folios-and-layer23-handoffs-v2/HANDOFF_ANTI_1_WAVE2.md) and update downstream packets via forward-only successors. | Preserve frozen source & digest provenance; escalate `OD-P2-03` textual variants via `carbon-medium-escalation`. |
| **API/QA debt** | Verify compact `/api/stars`, Wave A/B/C serving (`v3WaveABCServed.integration.test.mjs`), pre-existing `P2:vu_khuc:tat_ach:1` `OVERLAY_PENDING_QBR01A` (`maskedUnresolved` at Thìn/Tuất; turnkey decision memo staged at [Q-BR-01A](adoption/pending/Q-BR-01A/DECISION_MEMO.md)), stale fixture assumptions, source/digest integrity, and Windows CRLF risks. | `TESTS: NOT_RUN` for full suites under owner-directed development mode. Lightweight targeted tests + `audit-released.mjs --fast` pass. |

### P1 — source-supported star-in-palace coverage

| Work item | Remaining delivery | Gate |
| --- | --- | --- |
| **CT-168-BLOCKED** | Resolve the **21 unregistered unreleased cells** across **4 brightness-only (BD1)**, **2 D-3 (BD3)**, **8 BOD (`0` NOD remaining)**, **3 SL**, and **4 NS** (`0` `WITHHELD`-only cells remaining alongside `147/168` released; minus cells unblocked once `NAJ W1` or `D-1`/`D-3` rulings land). | Preserve source-school variants; independent evidence and applicable decision adoption for each blocker. Do not fill empty cells with generic prose. |
| **SUP-W13..15** | Wave 13–15 (`#727`, `#730`, `#735`, `#737`, [contextual-wave-14/COVERAGE_REPORT.md](../engineering/supporting-campaign/contextual-wave-14/COVERAGE_REPORT.md)) preserves **473/948 `SOURCE_RESEARCHED`** (**475 `NO_SOURCE`**, **27** short of `500/948`, **359 `BLOCKED_WITH_EVIDENCE`**), resolves all `13` bugs + `S9-01..12` + `DRIFT-05`, advances prepared `INERT` cohorts from `49/47` -> `87/82` -> **99 cohorts across 94 distinct cells** (`81/99` `SOURCE_READY` prepared in [supporting-wave15-prepared-cohorts](../engineering/release-preparation/supporting-wave15-prepared-cohorts/README.md)), and stages [SUP-EXT-BLOCKERS](adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md). | Clear rights/licensing on Tân Biên & external classical sources to convert `BLOCKED_WITH_EVIDENCE` (`359`), adopt `MDC-SUPCTX/1` + `MDC-SUPBR/1` + `MDC-SUPGRP/1` + `MDC-SUPSET/1` via [MDC-SUP-ALL](adoption/pending/MDC-SUP-ALL/README.md) & [OWNER_DECISION_MASTER_INDEX.md](adoption/pending/OWNER_DECISION_MASTER_INDEX.md), rule on `SUP-EXT-BLOCKERS`, and run authorized editorial reviews (`99` cohorts stay `INERT` until owner adoption). |
| **SUPCTX/1, SUPBR/1, SUPGRP/1 & SUPSET/1** | Complete lead selection, Owner permalinks, and `adoptionPins.v2.json` activation per [OWNER_DECISION_MASTER_INDEX.md](adoption/pending/OWNER_DECISION_MASTER_INDEX.md), [MDC-SUP-ALL](adoption/pending/MDC-SUP-ALL/README.md), [SUPCTX](adoption/pending/MDC-SUPCTX/DECISION_MEMO.md), [SUPBR](adoption/pending/MDC-SUPBR/DECISION_MEMO.md), [SUPGRP](adoption/pending/MDC-SUPGRP/DECISION_MEMO.md), and [SUPSET](adoption/pending/MDC-SUPSET/DECISION_MEMO.md). | All four have complete primary/adversarial analyses (`DRIFT-05` closed) and are wired in `contracts.js` with staged `AUTHORITY_V2` packets; all remain `DRAFT_PENDING_LEAD_SELECTION` / `INERT` with mandatory self-exclusion. |
| **SRC-EXPAND** | Source-authenticated, rights-aware research for the remaining `NO_SOURCE` (`475`) and `SOURCE_LIMITED` cells; evaluate classical originals, Tân Biên sections and school differences only when genuine non-quarantined sources exist. | Exact edition/line/reference; no copy-paste of rights-restricted transcripts, synthetic source consensus or quarantined modern commentary. |

### P2 — next interpretation layers and product readiness

| Work item | Remaining delivery | Gate |
| --- | --- | --- |
| **P3 / D-2** | Owner decision package prepared in [D2/DECISION_MEMO.md](adoption/pending/D2/DECISION_MEMO.md) for minimal `MDC-D2/1` (`#D2-STRUCT`, `#D2-DIGEST`, `#D2-UNIT` unlocking `FD-P3-28`), `9` `catalogV2.js` conflict proofs (`0/518,400`), and `EXT-01` `'than'` anchor enabled in `formationsV3/definitions.js:12` (leaving `EXT-02..10` queued). | D-2 is not adopted (`INERT`). Structural match alone never licenses interpretation. Keep Layer 2 Trung Châu `借星安宮`/`SB_ZZ` isolated. |
| **M6 / D-4** | Owner decision package prepared in [D4/DECISION_MEMO.md](adoption/pending/D4/DECISION_MEMO.md) for `MDC-D4/1` atop enriched `releasedSynthesis.js` / `releasedSynthesisSections.js` (`tamPhuongTuChinhLinkage`, `attributionSummary`, `temporalReadiness`, `limitations`, `readingSequence`/`precedenceEffect: 'NONE'`). | D-4 is not adopted (`INERT`). No fabricated scoring, combined polarity or guaranteed fortune. |
| **M7 / D-7 & D-3** | Owner decision package prepared in [D7/DECISION_MEMO.md](adoption/pending/D7/DECISION_MEMO.md) with `D7_CONTRACT` / `D7_WAVE2_BOUNDARY_LOCKS` in `d7Temporal.js` & `TEMPORAL_CONVENTIONS` `decisionRefs` in `temporalEvaluation.js`; `Canh`/`Tân`/`Nhâm` `D-3` stem conflicts & Layer 3 `Phi Tinh`/`Lai Nhân Cung` specs stay isolated/INERT. | D-7/T01 not adopted (`INERT`). Computed time intervals are not dated-event predictions. |
| **Product / QA** | Revalidate on an exact final HEAD: focused validators, full backend/frontend acceptance when re-enabled, actual chart→HTTP→React, privacy, uncached client compatibility, accessibility, runtime startup, deployment packaging if owner un-defers. | Do not weaken validators or claim full QA, hosted CI or deployment PASS when NOT_RUN/unknown. |
| **Numerology (separate)** | Continue its K1–K4 and N5 source, interpretation and production backlog according to [Numerology roadmap](ROADMAP_NUMEROLOGY_A_TO_Z.md). | No cross-counting with Tử Vi. Roadmap evidence is older; re-audit before declaring new completion. |

### Delivery sequence / bookkeeping

1. Serialize ledger/release/pin and source-freeze writes under the Main Orchestrator (Argon) while parallel Antigravity sub-agents handle `nod-wave` replacement drafts, `NAJ W1` verification/revisions, and pending owner decision packages (`MDC-SUP*`, `D-2`, `D-4`, `D-7`, `D-3`).
2. Obtain genuinely eligible independent reviews (`carbon-high-editorial` default tier; `carbon-medium-escalation` strictly when `OD-P2-03` triggers), release individually when justified.
3. Prepare evidence-backed owner decision packages for `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1`, `D-2`, `D-4`, `D-7`, and remaining `D-1`/`D-3` questions; an advisory AI verdict is not owner adoption.
4. Recompute counts **from each merged main HEAD** with separate columns: source researched, authored, registered, reviewed, artifact released, trusted runtime eligible, witnessed chart served, deployed. Never report a single percent for the entire project.

**Inherited owner priorities:** data-first individual star readings before broad synthesis; M0/M1 signing and mandatory hosted CI, routine Docker/deployment are owner-deferred, not passed; existing source/editorial/privacy/release requirements remain binding.

**Historical maintenance instruction:** update the active Wave 5 section and [CURRENT_STATUS](CURRENT_STATUS.md) after every material release; preserve dated reports below for provenance. Do not hand-edit generated [COVERAGE_MATRIX](chinhtinh-campaign/COVERAGE_MATRIX.md).
<!-- END LIVE ROADMAP 2026-11-16 -->


> **Current-state note — 2026-11-15 (documentation refresh against `main` `8149500f`).** The status banners and tables below are dated snapshots and are kept as written. Where they conflict with this note, this note and the committed artifacts win. On `main`:
> - **General supporting-star library:** 79 canonical records, **79 RELEASED**, 0 WITHHELD, 0 unregistered ([`supporting-star-release.v1.json`](../../backend/src/knowledge/stars/supporting-star-release.v1.json); [campaign checkpoints](../../docs/engineering/supporting-campaign/README.md)). The last registrations were decided in [OD-SUP-TQ-01](../../docs/planning/adoption/OD-SUP-TQ-01.decision.md), [OD-SUP-NHH-01](../../docs/planning/adoption/OD-SUP-NHH-01.decision.md), [OD-SUP-KV-01](../../docs/planning/adoption/OD-SUP-KV-01.decision.md), [OD-SUP-PAIR-01](../../docs/planning/adoption/OD-SUP-PAIR-01.decision.md) and [OD-SUP-QPHU-01](../../docs/planning/adoption/OD-SUP-QPHU-01.decision.md) (Quan Phủ `quan_phu_1ee7`, two sources, released). Source authentication and rights stay UNRESOLVED.
> - **Other libraries:** main stars 1 RELEASED / 13 WITHHELD; contextual 0 RELEASED / 161 WITHHELD; V3 artifact 155 RELEASED / 12 WITHHELD of 167 (from `buildStarRelease.mjs`, `buildContextualRelease.mjs` and `buildV3Release.mjs --check`). All 8 supporting contextual units are RELEASED, including the Phá Toái × Mệnh successor (#595). **Runtime (derived, needs a Git-capable trusted runtime):** the AUTHORITY_V2 lane is on at `V3_DOMAIN_AUTHORITY_V2_BASE` `8bb26890` (the #530 merge; switched on by #600), the combined capability is `OWNER_ADOPTION_V1_V2`, and all 155 released V3 records are served (`V3_COMMITTED_UNSERVED` is empty). The `MDC-P2BR/1` palace-brightness contract (#601/#602) is implemented but not adopted, so it is inactive.
> - **Reviewer registry:** [`ai-reviewers.json`](../../docs/knowledge/releases/ai-reviewers.json) also holds the Claude Fable 5.2 (thinking effort low) escalation profile `claude-fable52-escalation`, added add-only beside the Fable 5.1 one by [OD-REV-FABLE52-01](../../docs/planning/adoption/OD-REV-FABLE52-01.decision.md); see [Release governance V2](../../docs/tuvi/RELEASE_GOVERNANCE_V2.md).
> - **Source reproducibility:** [OD-SRC-TB-01](adoption/OD-SRC-TB-01.decision.md) (#592) added the tracked [source-context manifest](../engineering/release-preparation/supporting-release-audit/source-context-manifest.json) and `scripts/release/rebuild-supporting-source-context.mjs --pdf`, which rebuilds the private source contexts locally; they stay uncommitted. Six released supporting records are `REPRODUCIBLE_WITH_AUTHORIZED_SOURCE`, never `CLEAN_CHECKOUT`. Two are `NOT_REPRODUCIBLE`: the withheld Tướng Quân primary record (`RECORD_BLOCKED`, Han in its public content; the star is served by `tuong_quan.toan_thu`) and `pha_toai` (`SOURCE_BLOCKED`, still released). #599 revised the Lưu Hà / Phá Toái general disclosure under [OD-REV-CLAIMS-01](adoption/OD-REV-CLAIMS-01.decision.md); the reviewers who approved the revised `pha_toai` digest also read a private excerpt the manifest does not reproduce, so it moved to the manifest's `notReproducible` list. The audit matrix is RELEASED 78, SOURCE_BLOCKED 1, RECORD_BLOCKED 1. Publication stays 79/79 released. Source authentication and rights stay UNRESOLVED ([details](../engineering/release-preparation/supporting-release-audit/README.md#source-context-reproducibility)).

> **Current supporting reconciliation — 2026-11-10 Asia/Saigon, IN_PROGRESS.** Local `phutinh/main-reconciliation` combines supporting `55cd7078` with latest verified main `5bd73fd9` (merged #438). General supporting knowledge is **52 canonical /37 RELEASED /15 WITHHELD /27 unregistered**; supporting contextual units are **8 canonical, all WITHHELD /0 RELEASED**. The combined V3 artifact is **106/135 RELEASED**, preserving all127 incoming-main records and authority base `57eee207`; no unmerged #506 decisions are adopted. [Reconciliation evidence](../engineering/supporting-campaign/MAIN_RECONCILIATION_2026-11-10.md) records focused tests and two independently found/fixed merge/UI defects. Final [PR #464](https://github.com/hptbee/b3_tuvi/pull/464) remains DRAFT; current full-suite acceptance and integration delivery are pending. Earlier “running” claims and counts below are dated checkpoints, not current PASS evidence. No new editorial approval or release is claimed.


> **LIVE STATUS — 2026-11-09 / `feature/chinhtinh` evidence checkpoint `ec154f33` (merged #489 main sync, #490 QA, #493 D-1 packet, #494 domain research; #438 still Draft).** Canonical V3 release remains **104/116 RELEASED**, **77/168 major-star×functional-palace cells**. The generated [coverage matrix](chinhtinh-campaign/COVERAGE_MATRIX.md) is a snapshot pending review of its classification; this document does not approve or publish any reading.
> - **V3 artifact:** 116 registered candidates: **104 RELEASED, 12 WITHHELD**. **77/168** distinct chính tinh × functional-palace cells released; **11/14** Mệnh stars (Thái Dương, Thiên Đồng, Thất Sát not released at Mệnh).
> - **Runtime (derived, not executed against a deployment):** `V3_DOMAIN_AUTHORITY_BASE` = `57eee207` (D-8a + D-8 S1/S2 active). A released unit counts as runtime-authorized when every `servedUnder` decision it declares is active at that pin (`scripts/planning/build-chinhtinh-coverage.mjs`). Result: **104 units / 77 cells / 11 Mệnh stars**. Serving still needs a Git-capable trusted runtime and an evaluable real chart; Git-less images fail closed.
> - **Per palace (released cells / released units / withheld units):** Mệnh 11/27/7, Phúc Đức 9/11/0, Thiên Di 9/10/0, Phu Thê 8/8/0, Phụ Mẫu 7/7/0, Nô Bộc 5/6/0, Quan Lộc 5/5/5, Tài Bạch 5/11/0, Tử Tức 5/5/0, Điền Trạch 6/7/0, Tật Ách 5/5/0, Huynh Đệ 2/2/0.
> - **Unreleased cells (91):** class counts SOURCE_READY_NEEDS_IMPLEMENTATION 63, BLOCKED_OTHER_DOMAIN 12, BLOCKED_D1 9, BLOCKED_H5 2, SOURCE_LIMITED 1, NO_SOURCE 4. Blocker types in the [remaining-cells packet](../knowledge/research/chinhtinh-remaining-cells/README.md) (cells per type; a cell can carry several): D-1 69, UNDEFINED_SET 24, D-3 14, HAO_KHONGVONG_IDENTITY 13, KIEN_ZONE 6, RECIPROCAL_CONTRADICTION 4, NO_ENTRY 4, H5_J2_604 4, MID_ENTRY_TAIL 1, other 10.
> - **Decisions:** D-8a (#391) and D-8 S1/S2 (#430) active. **OD-H5-SCOPE-01** (T-D / P-D) given by the owner in chat 2026-11-08 and recorded by an AI agent; **not pinned** in the runtime authority base. **D-1 brightness package #454: AWAITING OWNER** (not adopted). D-3, D-5 S3, 空亡/耗 identity, CO-1, EX-1 and source variants are not adopted.
> - **Known defects (owner authorization or REVISIONS successors needed):** listed in `remaining-cells.json` `knownDefects` (five released units with gaps; Tử Tức lineage labels need a successor). #488 released Điền Trạch Tử Vi/Thiên Lương, Huynh Đệ Tử Vi and Tật Ách Thiên Phủ via REVISIONS-14 with corrections V3-CORR-02/03/04, which still need CODEOWNERS acceptance.
> - **Known failing tests:** 9 attestation tests fail only when the machine's global git config signs commits with the owner's key (they pass with `GIT_CONFIG_GLOBAL` set to an empty file); 3 supporting-star count tests also fail on `main` since `e8286d07`. No hosted CI, Docker or deployment PASS is claimed here.
> - **URGENT NEXT STEP:** reconcile **open #492** before executing the 63 SOURCE_READY cells in the current generated matrix. The proposal reclassifies them as blocked after source/condition audit (63 → 0 SOURCE_READY), without changing 77 RELEASED cells; it is not integrated yet.
> - **D-1 / viability:** merged #493 finds **0 released cells from D1-B adoption alone** in its bounded simulation, not an adopted profile. Merged #494 independently records AI-delegated recommendations, **not activated**, and models ceilings of **99/168 under D1-B with considered decisions** and **147/168 under hypothetical complete D-1**. These are conditional modeled results, not universal limits; 85–90% is not currently a justified delivery promise.
> - **Delivery priorities:** finish verified release-content corrections and final-HEAD QA, reconcile #492 and update the coverage generator, then implement only truly source-supported executable cells and resolve the exact decisions/predicates required. The #488 correction entries still need the acceptance described by that PR. #438 remains Draft and final full-suite PASS is unverified.
> - Blocks below are historical.


> **HISTORICAL EXECUTION BASELINE — 2026-11-07, verified `main` `0c5622097bf9d9f6f49f0a33618eb7c6b8c2b9fe`, no open PRs.** [CURRENT_STATUS](CURRENT_STATUS.md) owns live counts. Sources: [V3 artifact](../../backend/src/knowledge/v3Release/v3-release.v1.json), [general supporting release](../../backend/src/knowledge/stars/supporting-star-release.v1.json), [major-star release](../../backend/src/knowledge/stars/star-release.v2.json), [actual V3 runtime pin](../../backend/src/knowledge/v3Release/v3Runtime.js).

> **Latest supporting integration checkpoint — 2026-11-08 Asia/Saigon, IN_PROGRESS.** On `feature/phutinh` at `e76bddfb25c9bfc462bc167019f1c366164b0497`, general knowledge is **52 canonical /37 RELEASED /15 WITHHELD /27 unregistered** across79 identities. Supporting contextual records are **2 canonical /0 RELEASED**, both Giải Thần and WITHHELD. This supersedes earlier supporting-branch checkpoints below, not historical main facts. Main remains `c52fb6cddd13001a6154a490a71c4c6a2421f6ce`; final [PR #464](https://github.com/hptbee/b3_tuvi/pull/464) exists and remains DRAFT. Full backend acceptance is running on isolated `e76bddfb`; frontend full acceptance and reconciliation with major [#438](https://github.com/hptbee/b3_tuvi/pull/438) remain pending. No new editorial approval, release or deployment is claimed.

> **SUPPORTING CAMPAIGN EXECUTION CHECKPOINT — 2026-11-08 / IN_PROGRESS.** This branch-scoped update supplements the dated main roadmap below. Main baseline `c52fb6cddd13001a6154a490a71c4c6a2421f6ce` remains 51 canonical supporting records / 37 RELEASED; `feature/phutinh` at `36ec85a52188f65e50a54610366d9eda305c4794` contains 52 / 37, with 15 WITHHELD and 27 unregistered. The [campaign tracker](../engineering/supporting-campaign/README.md) owns supporting task dependencies and internal PRs; [CURRENT_STATUS](CURRENT_STATUS.md) keeps the reporting scope explicit.
>
> Continue source-supported work on isolated topic branches targeting **`feature/phutinh`**, with shared registry, generated artifact and ledger edits serialized by the integration owner. Six internal PRs (#443–#448) have merged there. Next: integrate the genuine rejection-driven Thiên Tài/Giải Thần wording/source handoffs, finish the bounded Giải Thần typed-source adapter without publication, reconcile the combined source census and complete current-head source/release/API/React acceptance. Do not convert shared passages, private structural matches or unknown chapter conditions into released readings. Thirteen prepared private bundles do not replace eligible digest-bound editorial review; source blockers remain explicit.
>
> Create exactly one final **`feature/phutinh → main`** PR after internal reconciliation. Keep it open while the separate `feature/chinhtinh → main` [PR #438](https://github.com/hptbee/b3_tuvi/pull/438), acceptance or source/editorial blockers prevent safe integration. Do not push to main, overwrite the major-star campaign, infer publication from merges, or weaken release gates. M0/M1, signing, routine Docker and deployment stay deferred; no new P3/M5 synthesis or temporal program is started by this campaign.

> **ACTIVE EXECUTION BASELINE — 2026-11-07, verified `main` `0c5622097bf9d9f6f49f0a33618eb7c6b8c2b9fe`, no open PRs.** [CURRENT_STATUS](CURRENT_STATUS.md) owns live counts. Sources: [V3 artifact](../../backend/src/knowledge/v3Release/v3-release.v1.json), [general supporting release](../../backend/src/knowledge/stars/supporting-star-release.v1.json), [major-star release](../../backend/src/knowledge/stars/star-release.v2.json), [actual V3 runtime pin](../../backend/src/knowledge/v3Release/v3Runtime.js).
> - **Artifact:** V3 **45/59 RELEASED**, 14 WITHHELD, **23/168 cells**, **11/14** Mệnh stars. General major-star knowledge **1/14**, general supporting **37/51 RELEASED**, 14 withheld, **51/79 registered**, 28 unregistered.
> - **Runtime:** **44 authorized V3 / 22 cells / 10 Mệnh stars**. Thiên Cơ × Mệnh 03a (#431) is JSON RELEASED but not served: merged #430 D-8 S1/S2 is adopted but the accepted `V3_DOMAIN_AUTHORITY_BASE` still points to `b2fe16ff`, before the adoption. S3 not adopted. Separate exact-base activation and chart/API/React proof are first P0.
> - **Gaps:** six OD-PP-1 Mệnh withdrawn (#419), Thiên Đồng 04a rights, seven Quan Lộc unreviewed; 5/12 palaces with no public V3 cells. #432's Thiên Không/Đào Hoa source registrations remain WITHHELD; D-1/D-6, D-3 and D-5 S3 unresolved.
> - **Quality:** #433 image fix validated at its own SHA, no deployment. Latest merged-main Actions in progress at inspection; full integrated current-main PASS unverified. M0/M1, mandatory hosted CI, routine Docker/deployment and new P3/M5/M6/temporal prose remain owner-deferred scheduling priorities.

**Canonical roles:** this file owns the **active execution order**, [CURRENT_STATUS.md](CURRENT_STATUS.md) owns live product/evidence counts, [TUVI_INTERPRETATION_ROADMAP_V3.md](TUVI_INTERPRETATION_ROADMAP_V3.md) owns the **hash-pinned phase contract** (P0–P7), and [ROADMAP_KNOWLEDGE_RESEARCH.md](ROADMAP_KNOWLEDGE_RESEARCH.md) owns research method. Historical snapshots remain in Git and versioned research packets; do not use their counts as current marching orders.

**Active owner direction:** data-first (2026-11-04): source-grounded basic individual-star/within-palace claims and supporting-star meaning **before new P3 formations, tam-phương composition, synthesis or time-dependent prose**. The 2026-11-01 owner instruction defers M0/M1/signing; the 2026-11-02 instruction defers Docker/CI/deployment. Preserve exact content-digest, editorial, source, privacy and fail-closed gates; never release by documenting a PR merge.

## 1. Where the product stands

**Historical `main` snapshot `0c562209` (07/11/2026, not current `feature/chinhtinh` status); reporting axis = artifact vs runtime authorization at that past commit.**

| Metric | Release artifact | Trusted runtime / limitation |
| --- | --- | --- |
| General major-star knowledge | **1/14 RELEASED** | Separate from V3 |
| General supporting-star knowledge | **37/51 RELEASED**, 14 WITHHELD | 51/79 registered, 28 unregistered |
| **V3 contextual units** | **45/59 RELEASED**, 14 WITHHELD | **44 currently authorized**, Thiên Cơ 03a gated |
| **Distinct main-star×palace cells** | **23/168** | **22/168 authorized** |
| **Mệnh stars with released units** | **11/14** | **10/14 authorized** |
| Tài Bạch | **10 released V3 units / five cells** | 7/39 global host signatures by historical #421 mapping |
| Domain decisions | D-8a adopted, D-8 S1/S2 adopted | D-8 S1/S2 not yet on accepted runtime base, S3 unadopted |
| Legacy contextual / public formations / synthesis / temporal prose | **0/161 / 0 / 0 / 0** | Private structures are not public readings |
| Full integrated current-main QA / deployment | **NOT VERIFIED** | Recent CI running/failing; #433 image tests are per-SHA evidence |

**Immediate delivery gap:** an approved record in JSON is not necessarily served under the runtime's exact trusted-base authority. Preserve fail-closed trust, source/rights/editorial decisions and chart conditions.

## 2. Priority classes (active data-first sequence, 2026-11-04)

| Priority | Deliverable and boundary |
| --- | --- |
| **P0 — Existing public vertical slice** | Preserve real chart → source-bound V3 applicability → approved release artifact → API → React. Fix regressions that affect delivered readings. |
| **P1 — Individual 14 major stars at Mệnh** | Claude continues source/domain decisions, technical verification, genuine registered editorial review and legitimate releases. The six verified/withheld candidates are NOT published by merging an engineering PR. |
| **P2 — Basic major-star meanings across 12 functional palaces** | Codex expands the 11 non-Mệnh palaces and source-stated 0/1/2 main-star host patterns. One or two stars in a palace are not equivalent to summing their independent meanings. Only source-grounded same-entry cohost clauses are P2; unsupported composite claims remain unresolved. |
| **S1 — Supporting-star foundation (parallel to P1/P2)** | Verify star identities and placement; expand general meaning, provenance, conditions and disputes. Then author only sourced palace-specific claims. Follow up the 14 currently withheld canonical records and the 28 unregistered supporting identities individually; do not create a 79 × 12 claim matrix. |
| **S2 — Foundational dependencies** | Settle specific brightness (D-1/D-6), Tứ Hóa (D-3), calendar/placement or school-variant blockers only when the selected basic unit needs them. Proposed profiles are not automatically adopted. |
| **P3/M5 — Interaction and formations** | **Deferred for new interpretation development.** Keep existing relation geometry and private formation engine regression-safe; start source-grounded interactions and 63-formation reconciliation after the needed star and palace inputs are reliable. |
| **M6 — Palace and whole-chart synthesis** | **After P3 has released, source-supported units.** No invented combined polarity, numerical scores, or unapproved borrowing rules. |
| **M7 — Temporal interpretation** | Future independent source-gated phase; existing scoped calendar/period computations are not temporal interpretation prose. |
| **M0/M1, Docker/deployment** | Remain OWNER-DEFERRED, not PASS and not prerequisites to the active knowledge/data phases. |

**Host-pattern coverage is an independent axis, not a replacement for the 168-cell ledger.** The present two-ring 14-main-star placement produces **39 distinct global main-star host signatures**: **one empty (vô chính diệu), 14 single, 24 valid pairs**. They are not 39 possible configurations at every fixed branch, nor 39 × 12 already-authored claims. Measure each source-supported (functional palace, actual branch/conditions, host-signature, content unit) case separately. Vô chính diệu and pair-specific interpretation remain UNKNOWN unless properly sourced and reviewed.

Do not advance P3 merely because an arbitrary percentage of the 168 cells is compiled, and do not demand 168/168 released before beginning a narrow future source-supported P3 pilot. Trigger later P3 only when **its actual member stars, placement facts, relevant P2 conditions and source definition are individually reliable**, and a genuine editorial release route exists.

## 3. Milestones

| Milestone | Verified active state on `babaaedd` | Next delivery / boundary |
| --- | --- | --- |
| M0 | **DEFERRED** | Hosted CI is not an active prerequisite |
| M1 | **DEFERRED** | No Owner signing/key program; preserve real release/content/decision integrity |
| M2 / public P0 vertical slice | **DELIVERED LOCALLY; 45/59 artifact RELEASED (44 runtime-authorized)** | Activate Thiên Cơ 03a with reviewed trusted base and real-chart API/React proof |
| M3 / P1 Mệnh | **PARTIAL: 11/14 artifact, 10/14 runtime-authorized** | Safely activate merged D-8, then resolve Thái Dương, Thiên Đồng and Thất Sát plus rejected units |
| M3 / P2 other palaces | **PARTIAL: 12/154** released distinct cells; Tài Bạch five | Expand reviewed, executable basic star-in-palace/host clauses |
| Supporting-star foundation | **37/51** released general records; 51/79 registered | Review 14 held; research 28 unregistered without unsupported meanings |
| M4 | Scoped calendar and period computation exists | D-1/D-6 brightness, D-3 Tứ Hóa, school choices only when needed |
| M5 / P3 | Private structural matching; **0 public formation prose** | Defer new interpretive content |
| M6 | Private dossiers/evidence; **0 public synthesis prose** | Defer source-backed palace/whole-chart synthesis |
| M7 | Scoped time computation; **0 public temporal prose** | Future authorized source and contract work |
| M8 | **Docker/deployment DEFERRED** | Local safety/QA remains required for changed product code |

### M0 — Evidence-producing CI (PRI-0, first)

**DEFERRED — historical heading preserved for existing links.** Hosted GitHub Actions, quota, workflow wiring and other M0 work are not requirements for this active roadmap. Report local checks honestly; do not claim hosted PASS.

### M1 — Governance integrity (PRI-0)

**DEFERRED — historical heading preserved for existing links.** No Owner keys/signatures, OA-0/OA-1 or M1 attestation revision adoption. Preserve actual source, editorial, digest, explicit decision and release-gate checks that apply directly to a reading; do not invent owner decisions.

### M2 — One governed V3 release (PRI-1)

**Delivered locally:** #345 began the source-bound Vũ Khúc × Thiên Di public slice. After #413/#418 Tài Bạch, #415 Mệnh, #419 post-publication withdrawal and #431 Thiên Cơ 03a, **current** V3 artifact is **45/59 RELEASED in 23/168 cells**. The runtime currently authorizes **44 in 22 cells** because the accepted base predates merged D-8 #430. Older 23/23, 35/43, 43/51, 42/50 and 44/58 counts are historical.

**First vertical slice: `P2:vu_khuc:thien_di:2` — Vũ Khúc / Thiên Di.** The existing source clause is qualified by **Thất Sát OR Phá Quân** as a co-host and has an adverse meaning. Preserve the disjunction, polarity and every actual source condition. This is one *unit*, never a complete Thiên Di reading.

**Work backwards from the observable user journey:**
1. **Chart and UI contract:** use a real server-cast eligible chart and a nonmatching/uncertain fixture. Trace chart → V3 matcher → release state → API DTO → star selection UI. Identify the smallest actual code gap. UI must show only `RELEASED` content for the **function palace**, not an unrelated general-star fallback. No private packet, AST, reviewer transcript, internal scores or birth information in URLs.
2. **Content/review gap:** check the current candidate digest, source evidence, rights/source-authentication disclosure, prior rejection history and published policy. Make the minimal source-faithful Vietnamese editorial revision if necessary, register a *new digest*, and obtain a genuine fresh review from the existing registered editorial profile. Never fabricate request IDs, reviewers, rejections or approval evidence. Previous approval cannot be reused for changed bytes.
3. **Release boundary:** obtain the exact scoped authorization and apply the existing release ledger/builder only when its requirements are legitimately met. A builder can publish as soon as an approval is recorded, so verify diffs and other candidates **before** recording. Do not bypass a failing release validator; implement a narrow, reviewed compatibility fix only for a demonstrated mismatch with the current Owner instruction. M0/M1 ceremonies are not prerequisites; *real* editorial and privacy release checks remain.
4. **Product acceptance (original P0 pilot):** the Vũ Khúc/Thiên Di matching chart shows its released reading; negative/uncertain inputs are safely handled. At that historical pilot, three other V3 candidates were WITHHELD; **at the 2026-11-02 checkpoint, those 23/23 offered records were RELEASED; the actual 2026-11-04 artifact is 23/29 with six WITHHELD**. Future unreviewed candidates must remain WITHHELD; source/digest and privacy regressions are required on every new release.

**Sequencing question:** V3-P6 is incremental per layer. If the narrower one-unit publication conflicts with an unambiguous current P2 layer-wide constraint, surface that **one** concrete Owner ruling instead of silently bypassing the condition, and continue preparing the fully tested withheld vertical slice. Do not turn this into an M1 governance program.

**P0 DoD is achieved at local artifact/API/UI integration level:** released readings can be served on matching real charts; source/disclosure and negative/uncertain guards remain mandatory. This does not certify Docker packaging, deployment or production availability. Each future cohort has its own genuine review/release gate.

### M3 — Major-star basic P2 coverage and host patterns (PRI-1; active)

**Track P1 — Claude / Mệnh:** **11/14 Mệnh stars RELEASED in artifact, 10/14 currently runtime-authorized.** #431 added Thiên Cơ 03a on the narrow Thìn/Tuất Thiên Cơ + Thiên Lương same-Mệnh host, following #430 adoption of D-8 S1/S2. **First close the runtime gap:** update `V3_DOMAIN_AUTHORITY_BASE` to a reviewed accepted post-#430 commit and re-pin exact witnesses; validate real positive/negative/uncertain charts and HTTP→React with Git-less fail-closed. **Thái Dương, Thiên Đồng and Thất Sát** remain without an artifact-released Mệnh unit. Five Phá Quân and Thất Sát 19 remain withdrawn under OD-PP-1; Thiên Đồng 04a needs rights-wording repair/review. D-1/D-6 and D-3 are not adopted.

**Track P2 — Codex / remaining 11 functional palaces:** Reuse existing cross-registry P2 evaluation and release/public-private guards. The initial remaining-palace candidates are **Thái Âm × Phụ Mẫu :5** and **Cự Môn × Điền Trạch :3**, followed by higher-readiness compiled cases such as Thất Sát × Thiên Di, Thái Dương × Tật Ách, Thiên Cơ × Tử Tức, Thiên Đồng × Nô Bộc and Tử Vi × Phu Thê. Source evidence, exact predicates, Rule E and positive/negative/CONTESTED chart witnesses decide readiness, not PR count.

**Track P2 — within-palace 0/1/2-star configurations:** Maintain distinct source-bound units for (a) vô chính diệu, (b) an individual main star, and (c) an admissible two-main-star cohost condition **when the text supports that condition**. The current 39 global host signatures are an engine-pattern inventory, not 39 reviewed readings or 468 guaranteed palace cases. Track exact functional-palace/branch/conditions and share individual facts without generating unsourced prose by concatenation. General star knowledge, star-in-palace claims, and multi-star same-palace claims have separate release authority.

**Reporting / acceptance:** Retain the existing 168 main-star × functional-palace matrix for breadth. Add host-pattern coverage (available / source-located / authored / compiled / VERIFIED / RELEASED / unresolved), applicable real-chart coverage and published reading counts separately. A source-limited or missing palace remains explicit; do not manufacture text to fill 168. Each newly released unit must pass applicable genuine review, canonical builder, regression, API → React, privacy and uncertainty checks.

### M3-S — Supporting-star foundation (PRI-1; active data-first)

**Current supporting artifact:** **51 canonical records, 37 RELEASED, 14 WITHHELD**; **51/79 registered, 28 unregistered**. #428 released 37; #427 added four WITHHELD; #432 added **Thiên Không and Đào Hoa WITHHELD/AI_NO_DECISION**, with scoped source evidence but no eligible review or publication. General supporting knowledge is separate from star placement and V3 star×palace interpretation.

- **14 WITHHELD:** `thien_tai`, `giai_than`, `thai_tue`, `quan_phu_f9`, `thieu_am`, `tuong_quan`, `dau_quan`, `pha_toai`, `thien_quan`, `phuong_cac`, `long_tri`, `thien_phuc`, **`thien_khong`**, **`dao_hoa`**.
- **28 unregistered:** triage individually against the [79-identity supporting backlog](../engineering/release-preparation/supporting-backlog/README.md). Do not conflate Thiên Không with Địa Không or infer an individual source meaning from uncertain pair evidence.
- **Next:** complete genuinely eligible source/rights/identity/revision/editorial reviews for selected withheld records; only then publish per-record through policy/3. Do not redo the 37 releases or generate 79×12 unsupported palace prose.

**Concurrency:** assign disjoint star identities/worktrees and serialize shared registry/ledger/release writes. Earlier “Codex 1/2 must complete the first 12 records and Xương/Khúc intake” instructions from 04/11 are obsolete after #427/#428; do not repeat released work.

### M4 — Calendar and time correctness (PRI-1; parallel with M3, prerequisite to M2 and M7)

Engineering scope complete. Reuse `b3.time-overlay/2` and `COMPUTED` gating. Preserve disclosure of supported dates, historical calendar uncertainty and unplaced/ambiguous supporting stars; address a residual only if it affects the selected product slice.

### M5 — Formations and cross-palace interactions (DEFERRED for new content)

Preserve the existing private formationsV3 definitions/adapter, 63-formation research, 12-palace geometry and regression checks. **Do not launch an M5/P3 implementation sprint while main-star and supporting-star data or directly relevant P2 conditions remain incomplete.** Same-palace pair clauses present in a star's own source entry remain in P2; cross-entry inference, tam phương tứ chính, giáp, xung, hội and composition of conflicting claims are later P3 work.

Reactivation gate: choose one formation or interaction with (1) located and appropriately verified source and exact eligible semantics; (2) dependable placements, D-1/D-3 decisions if needed, and sufficiently verified/released member-star P2 units; (3) positive, negative and disputed real-chart witnesses; (4) eligible independent editorial/release review. A structural match does not authorize interpretive prose. Do not demand all 168 cells released to satisfy a **specific** future source-supported pilot, but never bypass that pilot's actual dependencies.

### M6 — Palace and whole-chart synthesis (PRI-2)

Existing M6 evidence and Unified Evidence V2 are reusable private foundations. **No Unified V3 / new private adapter sprint now.** Start with a genuinely released, cited group of P2 readings; then integrate palace synthesis and whole chart without arithmetic net-polarity scores.

### M7 — Temporal T01 (PRI-2; separate track)

Keep readiness and research separately. Public time interpretations wait for the relevant source-bound P2/P4/P5 evidence and temporal contract; not an M0/M1 ceremony.

### M8 — Production readiness (PRI-1 ops; PRI-3 UX extras)

Fix concrete local API/UI privacy and interpretation defects exposed by released readings. **Docker/image packaging, staging, deployment and operational rollout are DEFERRED by Owner (2026-11-02)**; do not schedule or repair them in current sprints. Preserve known deployment risks, and do not present local tests as production readiness.

### Standing research (PRI-2; parallel, no release authority)

F5 completeness and the missing **Thất Sát × Tài Bạch** passage are separate scoped research threads. Advance them when their evidence matters for the next selected cell; they do not freeze unrelated product work. Source authentication and rights questions remain disclosed, never claimed resolved by test coverage.

## 4. Active critical path and parallelism (2026-11-07; all #430–#433 merged)

1. **P0 / trusted runtime activation:** #430 adopted D-8 S1/S2, #431 genuinely released Thiên Cơ × Mệnh 03a, but accepted base `b2fe16ff` predates the decision. Update the pin under independent review, prove real Thiên Cơ+Thiên Lương shared-Mệnh Thìn/Tuất positives and negatives/uncertain charts, HTTP→React, source/digest/authority, no private leakage. Preserve D-8 S3 unadopted and Git-less fail-closed. **Do not re-adopt #430 or forge release state.**
2. **P0 / merged-main QA:** inspect current Actions outcomes and remediate proven failures without weakening gates. #433's Docker image build and 95/95 smoke/privacy checks were at its own SHA; no current-main full-suite/deployment PASS.
3. **P1 / Mệnh:** six OD-PP-1 held cases (#419/#429), Thiên Đồng 04a rights, and Thái Dương/Thiên Đồng/Thất Sát Mệnh missing artifact readings. Need authentic source/conditions and fresh exact-content editorial reviews.
4. **P2 / other palaces:** Tài Bạch ten units/five cells remain; seven Quan Lộc held records need legitimate review; extend source-ready Phụ Mẫu/Điền Trạch and other gaps. Five of twelve functional palaces have no release yet.
5. **S1 / supporting:** preserve 37 RELEASED; progress 14 WITHHELD including #432 Thiên Không and Đào Hoa, plus 28 unregistered, with bounded source and identity rules.
6. **Later:** new P3/M5 formation/interaction prose, M6 synthesis and M7 temporal prose; M0/M1/signing, hosted-CI prerequisite and routine Docker/staging/deployment remain owner-deferred.

**Principle:** owner-adopted decision ≠ runtime-active accepted base ≠ released artifact ≠ matching chart served publicly.

## 5. Active next deliverables (Data-first, after 2026-11-07 reconciliation)

| Workstream | Next outcome | Gate |
| --- | --- | --- |
| **D-8 activation / P0** | Reviewed accepted-base change so Thiên Cơ 03a can serve matching Thìn/Tuất charts | Exact ancestor/pins, real positive/negative/uncertain chart→HTTP→React and Git-less closed path |
| **QA / P0** | Inspect merged-main CI and complete appropriate regression/acceptance | Do not report per-PR tests as full current-main PASS |
| **Mệnh / P1** | Resolve six OD-PP-1 holds, Thiên Đồng 04a, remaining three artifact Mệnh-star gaps | Source/rights, predicates, independent digest-bound review |
| **Other 11 palaces / P2** | Seven Quan Lộc held; selected Phụ Mẫu/Điền Trạch; remaining Tài Bạch host gaps | 18 released units / 12 non-Mệnh cells do not mean 11 palaces complete |
| **Supporting / S1** | 14 withheld records and individually source-supported 28 unregistered | 37/51 already released; #432's two registrations still withheld |
| **Later** | P3/M5, M6 and temporal prose | Deferred until source-grounded relevant dependencies are sound |

**KPI:** report artifact release, currently authorized runtime, star×palace cells, host patterns, genuine source and editorial evidence on independent axes.

## 6. Test strategy and release gates

Use [TEST_STRATEGY](../engineering/quality/TEST_STRATEGY.md): unit → focused integration/HTTP + component → final integrated backend/release suite. Browser E2E only for a demonstrated browser-only issue. Avoid expensive full-suite repetition for doc-only edits. For a release candidate include engine-cast positive/negative/UNKNOWN, calendar uncertainty, privacy, released/nonreleased identity, source/digest and ledger checks, and actual UI behavior evidence.

**Exact claim discipline:** `tests PASS` ≠ `editorially reviewed` ≠ `authorized` ≠ `RELEASED`. The existing `b3-release-policy/3` and release checker remain executable constraints until changed through a separate narrow reviewed implementation decision. Never edit a ledger to bypass the validator. No hosted CI/signing/OA-0/OA-1/M1 attestation prerequisite. If a release remains blocked by a legitimate source/editorial/rights requirement, report that specific reason, not an overall V3-ready claim.

**Current release-quality blocker:** Thiên Tướng × Quan Lộc `:5` is public but has internal vocabulary in the approved text and unresolved EX-1 adverse-tail scope. Do not directly edit approved content; address the exact Owner correction-path/domain question in the [review record](../engineering/release-preparation/p2-thien-tuong-quan-loc/REVIEW_RECORD.md) before any new digest. This is separate from documentation sync.

## 7. Owner decisions currently relevant

Ask only for a concrete decision *needed by the next user-visible unit*: the layer-sequencing interpretation if it actually conflicts, a specific D-8/D-8a statement set if required, a disputed brightness/Tứ Hóa meaning if the chosen unit relies on it, or a scoped publish/rights decision. Prepare one concise evidence-backed recommendation; never create or sign an answer on the Owner's behalf. An AI recommendation is not adoption.

Historical M0/M1 choices, signed commits, Owner keys, hosted Actions and attestation revision 3.1 are not current priorities.

## 8. Progress measures

**Exact main `0c562209`, 2026-11-07.** See [CURRENT_STATUS §4](CURRENT_STATUS.md#4-measures-independent-denominators).

| Axis | Artifact | Currently trusted runtime / limit |
| --- | --- | --- |
| V3 records | **45/59 RELEASED**, 14 WITHHELD | **44 authorized** (Thiên Cơ 03a pending D-8 activation) |
| Major-star × palace cells | **23/168** | **22/168 authorized** |
| Mệnh major stars | **11/14** | **10/14 authorized** |
| Tài Bạch | **10 released units in five cells** | Historical 7/39 global host classes |
| General major-star knowledge | **1/14 RELEASED** | Separate |
| General supporting knowledge | **37/51 RELEASED**, 14 WITHHELD | **51/79 registered; 28 unregistered** |
| Public P3 formations / synthesis / temporal prose | **0 / 0 / 0** | Private engines not public prose |
| Integrated full-suite / current-main hosted CI | **NOT VERIFIED** | Latest run in progress at inspection, others failed/cancelled |
| Docker / deployment | #433 image tests PASS at its tested SHA | No deployment / main-head production attestation; owner-deferred |

**Do not calculate a single overall completion percentage** from these different denominators.

## 9. Maintenance

- Check current `main` and `CURRENT_STATUS` before starting; older dated technical reports do not override this execution priority.
- Deliver the smallest tested end-to-end outcome each sprint, preferably one or two focused PRs. Report the user-visible change, source/release scope, test evidence, exact SHA, and a single next blocker if applicable.
- Stop speculative framework growth, duplicate review ceremonies, new private adapter versions, broad doc sweeps and repeated full backend runs with no behavior change.
- Keep historical research, immutable release artifacts and the hash-pinned interpretation-phase roadmap unchanged except through their own existing rules.
