# Wave 5 Supporting-Star Dependency Queue & 13-Batch Release-Preparation Index (`99` Cohorts / `94` Cells)

> **Status:** `PENDING_CONTRACT_ADOPTION_INERT` (`registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`).
> **State Boundary:** `RESEARCHED != AUTHORED != REGISTERED != REVIEWED != RELEASED != RUNTIME_AUTHORIZED != SERVED != DEPLOYED`. Nothing in this directory adopts a domain contract, registers a V3 candidate, submits or approves an editorial review, or serves public prose.

## 1. Purpose & Authoritative References

This package implements the **Wave 5 P0 (`KA-03`) & P1 (`KA-04`)** supporting-cohort dependency queue, contract-subset matrix, sibling/V3 overlap audit, and Three-Anti coordination handoffs under [THREE_ANTI_KNOWLEDGE_ACTIVATION.md](../../../planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md), [MASTER_ROADMAP.md](../../../planning/MASTER_ROADMAP.md), [CURRENT_STATUS.md](../../../planning/CURRENT_STATUS.md), and the [supporting campaign tracker](../../supporting-campaign/README.md):

- **Canonical Queue Artifact:** [dependency-queue.v1.json](./dependency-queue.v1.json) (`schema: "b3.supporting-wave5-dependency-queue/1"`)
- **Full Audit & Overlap Report:** [QUEUE_AND_OVERLAP_AUDIT.md](./QUEUE_AND_OVERLAP_AUDIT.md)
- **Automated Regression & Invariant Test:** [supportingWave5Queue.test.mjs](../../../../backend/test/supportingWave5Queue.test.mjs)
- **Upstream Staged Contracts & Extended Blockers (Read-Only):** [MDC-SUP-ALL](../../../planning/adoption/pending/MDC-SUP-ALL/README.md) ([unlock-simulation-wave15.json](../../../planning/adoption/pending/MDC-SUP-ALL/unlock-simulation-wave15.json)) and [SUP-EXT-BLOCKERS](../../../planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md)
- **Empirical Census Baseline (Read-Only):** [census-wave14.generated.json](../../supporting-campaign/contextual-wave-14/census-wave14.generated.json) (`473/948` `SOURCE_RESEARCHED`, `475` `NO_SOURCE` unfabricated, `corpusExhaustedAtCurrentBaseline: true`)

---

## 2. Canonical 13-Batch Partition (`99` Cohorts Across `94` Distinct Cells)

Per `KA-03`, **not every cohort requires every contract**: across all `99` prepared cohorts, **`0` individual cohorts require all four supporting contracts simultaneously**, and `0` cells are split across multiple batches (`crossBatchCellSplits: 0`). Sibling per-batch manifest paths (created in disjoint sibling PRs) are shown in inline code backticks (`batch-*/batch.v1.json`).

| Batch ID | Sibling Manifest Path | Tier | Cohorts / Cells | Clean / Unres Leaves | Minimal Required Contract Subset (`closeDecisions`) | Extended Blocker / Locator Gates | Source Families |
| --- | --- | --- | :---: | :---: | --- | --- | --- |
| `batch-a-supctx-ready-1` | `batch-a-supctx-ready-1/batch.v1.json` | `TIER_1_CLEAN_CONTRACT_SUBSET_READY` | `9 / 9` | `9 / 0` | `MDC-SUPCTX/1` | None | `J2` |
| `batch-b-supctx-ready-2` | `batch-b-supctx-ready-2/batch.v1.json` | `TIER_1_CLEAN_CONTRACT_SUBSET_READY` | `9 / 9` | `9 / 0` | `MDC-SUPCTX/1` | None | `J2` |
| `batch-c-supbr-ready` | `batch-c-supbr-ready/batch.v1.json` | `TIER_1_CLEAN_CONTRACT_SUBSET_READY` | `8 / 8` | `8 / 0` | `MDC-SUPBR/1`, `MDC-SUPCTX/1` | None (`4` `SUPBR`-only + `4` `SUPBR+SUPCTX`) | `J2` |
| `batch-d-supset-ready-1` | `batch-d-supset-ready-1/batch.v1.json` | `TIER_1_CLEAN_CONTRACT_SUBSET_READY` | `8 / 8` | `8 / 0` | `MDC-SUPCTX/1`, `MDC-SUPSET/1` | None | `J2` |
| `batch-e-supset-and-trio-ready` | `batch-e-supset-and-trio-ready/batch.v1.json` | `TIER_1_CLEAN_CONTRACT_SUBSET_READY` | `8 / 7` | `8 / 0` | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPSET/1` | `thien_ma:phu_the:1` (`J3_LOCATOR_SUPPORT`), `:2` (`W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED`) | `J2`, `J3`, `NAJ_W1` |
| `batch-f-supctx-ext-gated` | `batch-f-supctx-ext-gated/batch.v1.json` | `TIER_2_SOURCE_READY_EXT_BLOCKER_GATED` | `10 / 10` | `0 / 10` | `MDC-SUPCTX/1` | `OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01` (`1` `or`-branch positive match) | `J2` |
| `batch-g-supbr-ext-gated` | `batch-g-supbr-ext-gated/batch.v1.json` | `TIER_2_SOURCE_READY_EXT_BLOCKER_GATED` | `7 / 7` | `0 / 7` | `MDC-SUPBR/1`, `MDC-SUPCTX/1` | `OD-SUP-VERB-HAO-01` (`2` `or`-branch positive matches) | `J2` |
| `batch-h-supset-ext-gated-1` | `batch-h-supset-ext-gated-1/batch.v1.json` | `TIER_2_SOURCE_READY_EXT_BLOCKER_GATED` | `8 / 8` | `0 / 8` | `MDC-SUPCTX/1`, `MDC-SUPSET/1` | `OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01` (`2` `or`-branch positive matches) | `J2` |
| `batch-i-supset-ext-gated-2` | `batch-i-supset-ext-gated-2/batch.v1.json` | `TIER_2_SOURCE_READY_EXT_BLOCKER_GATED` | `8 / 8` | `0 / 8` | `MDC-SUPCTX/1`, `MDC-SUPSET/1` | `OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01` | `J2` |
| `batch-j-supset-ext-gated-3` | `batch-j-supset-ext-gated-3/batch.v1.json` | `TIER_2_SOURCE_READY_EXT_BLOCKER_GATED` | `7 / 7` | `0 / 7` | `MDC-SUPCTX/1`, `MDC-SUPSET/1` | `OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01` | `J2` |
| `batch-k-supgrp-cohost-ready` | `batch-k-supgrp-cohost-ready/batch.v1.json` | `TIER_3_SUPGRP_COHOST_READY` | `7 / 7` | `7 / 0` | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1` (union; max `3` on any single unit) | `van_khuc:phuc_duc:1` (`W1_V2_F0025_PRIMARY_RESTORATION`) | `J2`, `TOAN_THU_WIKISOURCE_J1`, `W1_NAJ` |
| `batch-l-supgrp-blocked-ext` | `batch-l-supgrp-blocked-ext/batch.v1.json` | `TIER_4_SUPGRP_EXT_BLOCKER_GATED` | `6 / 4` | `0 / 6` | `MDC-SUPCTX/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1` | `OD-SUP-VERB-HAO-01` (`COSTAR_RELATION_SCOPE`, `HAO_KY_IDENTITY`) | `J2` |
| `batch-m-v3-sibling-successors` | `batch-m-v3-sibling-successors/batch.v1.json` | `TIER_5_V3_SIBLING_AND_SUCCESSORS` | `4 / 2` | `3 / 1` | `MDC-SUPCTX/1`, `MDC-SUPSET/1` | `dia_kiep:menh:1` (`ESSAY_BEFORE_J2_553_SCOPE`, `TAIL_VERB_HUU`); `loc_ton:dien_trach:2..4` supersede withheld `:1` | `J2` |
| **Total** | **13 Batches** | **5 Tiers** | **`99 / 94`** | **`52 / 47`** | **Subset-scoped (`0` single-unit 4-contract cohorts)** | **`57` positive-match / `42` all-host fail-closed under all 4 contracts** | **`sourceAuthentication` & `rights`: `UNRESOLVED`** |

### Origin Cohort Bundles Indexed (Read-Only)
1. [supctx-prepared-cohorts.json](../supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json) (`13` cohorts / `12` cells)
2. [supctx-next-6-cohorts.json](../supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json) (`6` cohorts / `6` cells)
3. [supbr-prepared-cohorts.json](../supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json) (`7` cohorts / `7` cells)
4. [supgrp-prepared-cohorts.json](../supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json) (`4` cohorts / `4` cells, plus `8` supplemental co-host negative controls)
5. [supset-prepared-cohorts.json](../supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json) (`17` cohorts / `17` cells)
6. [wave4-prepared-cohorts.json](../supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json) (`0` active cohorts / `2` quarantined)
7. [wave13-prepared-cohorts.json](../supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json) (`2` cohorts / `2` cells)
8. [wave14-prepared-cohorts.json](../supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json) (`38` cohorts / `36` cells)
9. [wave15-prepared-cohorts.json](../supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json) (`12` cohorts / `12` cells; see [Wave 15 README](../supporting-wave15-prepared-cohorts/README.md) and [source-ready-30-disposition.json](../supporting-wave15-prepared-cohorts/source-ready-30-disposition.json))

---

## 3. Required Three-Anti Handoff Records ([THREE_ANTI_KNOWLEDGE_ACTIVATION.md](../../../planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md))

### 3.1 Handoff `Anti 2 -> Anti 1` (`KA-03` Supporting Cohort Batches & Release Readiness)

1. **Source Anti, Target Anti, Related PRs & Exact Commit SHA:**
   - **Source:** **Anti 2** (Supporting Knowledge and Semantic Engineering Orchestrator, branch `anti2/wave5-dependency-queue-audit`).
   - **Target:** **Anti 1** (Domain Authority, Canonical Ledgers, Release Artifacts & Product QA Orchestrator).
   - **Exact Baseline Main Commit SHA:** `af2cc7a069679415c1312e4d3adc02ca47268c2c` (`origin/main` `af2cc7a0`; upstream Wave 13–15 foundation PRs `#727`, `#728`, `#730`, `#733`, `#734`, `#735`, `#737`, and Wave 5 coordination `#758`).
2. **Scope, Owned Files, Designated Integration Writer & Current Status:**
   - **Anti 2 Owned Scope (this PR):** `docs/engineering/release-preparation/supporting-wave5-batches/README.md`, `docs/engineering/release-preparation/supporting-wave5-batches/QUEUE_AND_OVERLAP_AUDIT.md`, `docs/engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json`, and `backend/test/supportingWave5Queue.test.mjs` (plus sibling Anti 2 PRs owning `batch-a-supctx-ready-1/batch.v1.json` through `batch-m-v3-sibling-successors/batch.v1.json` and preflight tooling).
   - **Designated Integration Writer:** **Anti 1** alone owns and writes `backend/src/knowledge/v3Release/v3-release.v1.json`, `docs/knowledge/releases/**`, `adoptionPins.json`, `adoptionPins.v2.json`, and `AUTHORITY_V2` scope extensions (`KA-01` / `KA-03` single-writer rule).
   - **Completed Work & Status:** Complete 99-cohort / 94-cell dependency queue and 13-batch partition (`batch-a`..`batch-m`) compiled and verified. Status of all `99` cohorts is `PENDING_CONTRACT_ADOPTION_INERT` (`registeredInV3Release: false`, `interpretationAllowed: false`, `0` public V3 changes).
3. **Evidence, Source References/Digests, Tests, Witnesses & Unrun Checks:**
   - **Source & Digest Bindings:** Verified against the `9` read-only prepared cohort bundles, `derived-juan2.txt` SHA-256 line digests (`92` `J2` cohorts), `derived-juan3.txt` (`P2:thien_ma:phu_the:1`), `w1_juan4_restorations_wave13.txt` (`P2:van_khuc:phuc_duc:1`, `P2:thien_ma:phu_the:2`), `TOAN_THU_WIKISOURCE_J1` (`4` Khốc/Hư `SUPGRP` cohorts), [v3-release.v1.json](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (`213` candidates; `16` supporting contextual: `15` `released`, `1` `withheld`), and [supporting-star-release.v1.json](../../../../backend/src/knowledge/stars/supporting-star-release.v1.json) (`79/79` general records `released`).
   - **Witnesses & Focused Tests:** `361` primary `ENGINE_CAST` controls + `8` supplemental `SUPGRP` negative controls (`369` total chart evaluations) verified fail-closed (`UNRESOLVED`) under live `AUTHORITY_V2` and verified against all `16` `closeDecisions()` contract subsets (`57` positive-match cohorts / `54` cells, `42` all-host fail-closed cohorts under all 4 contracts); `node --test backend/test/supportingWave5Queue.test.mjs` and `node scripts/check-doc-links.mjs` PASS.
   - **Unrun Checks (`NOT_RUN`):** Full backend test suite, full frontend unit/integration suite, browser E2E, hosted GitHub Actions CI, Docker image build/deployment (`DEFERRED` per Owner directive 2026-11-02), and post-adoption `b3-release-policy/3` AI editorial reviews (`REVIEW_NOT_PERFORMED` while contracts remain un-adopted).
4. **Remaining Blockers, Source Authentication / Rights Limitations & Required Owner Decisions:**
   - **For This Queue & Audit Preparation:** **None for this preparation** (purely read-only indexing and inert release-preparation engineering).
   - **For Downstream Batch Registration & Publication (`Anti 1`):**
     - Exact per-batch contract subset adoption under `AUTHORITY_V2` (`MDC-SUPCTX/1` alone unblocks `batch-a` + `batch-b` [`18` clean cohorts] plus `loc_ton:dien_trach:2..3`; `MDC-SUPBR/1` alone unblocks the `4` clean `SUPBR`-only cohorts in `batch-c` plus `1` ext-gated in `batch-g`, or `MDC-SUPBR/1 + MDC-SUPCTX/1` for all `8` in `batch-c`; `MDC-SUPCTX/1 + MDC-SUPSET/1` unblocks `batch-d` [`8`] + `loc_ton:dien_trach:4`; `MDC-SUPCTX/1 + MDC-SUPBR/1 + MDC-SUPSET/1` unblocks the `6` pure-`J2` cohorts in `batch-e`; `MDC-SUPGRP/1` alone unblocks the `4` Khốc/Hư cohorts in `batch-k`, and `+ MDC-SUPCTX/1` unblocks the `2` Xương/Khúc Huynh Đệ cohorts in `batch-k`).
     - Non-`J2` source/locator gates on `3` cohorts: `J3_LOCATOR_SUPPORT` (`P2:thien_ma:phu_the:1`), `W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED` (`P2:thien_ma:phu_the:2`), and `W1_V2_F0025_PRIMARY_RESTORATION` (`P2:van_khuc:phuc_duc:1`).
     - Extended blocker rulings ([SUP-EXT-BLOCKERS](../../../planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md): `OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01`) for the `47` unresolved-leaf cohorts across `batch-f`..`batch-j`, `batch-l`, and `P2:dia_kiep:menh:1` (noting `5` `or`-branching cohorts already yield `MATCH` on their resolved limb while keeping their unresolved limb fail-closed).
     - Independent digest-bound `b3-release-policy/3` editorial review per candidate after contract adoption; `P2:loc_ton:dien_trach:1` stays `HOLD_DO_NOT_SUBMIT` (superseded by `:2`, `:3`, `:4`).
     - `sourceAuthentication` and `rights` remain `"UNRESOLVED"` across all sources; Class D IP remains strictly excluded; `475` `NO_SOURCE` ceiling remains untouched.
5. **Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner:**
   - **Downstream Owner:** **Anti 1** (`KA-01` authority/pins -> `KA-03` canonical registration & editorial review intake -> `KA-09` product/HTTP/React QA).
   - **Next Task & Acceptance Criteria:** Upon Owner adoption of any non-empty `MDC-SUP*` subset in `KA-01`, select the exact unlocked clean batch(es) from `dependency-queue.v1.json` (starting with `batch-a`..`batch-e` and `batch-k`, plus `loc_ton:dien_trach:2..4` in `batch-m`), run post-adoption preflight against the updated `V3_DOMAIN_AUTHORITY_V2_BASE`, register candidates as `WITHHELD` in `v3-release.v1.json`, execute two independent registered `default`-tier Gemini editorial reviews (`gemini-4-carbon-high` / `gemini-4-hydrogen-high`), and verify real-chart HTTP/UI serving without general-star substitution (`OD-UX-01`).

---

### 3.2 Handoff `Anti 2 <-> Anti 3` (`KA-04` Supporting Semantics, Structural Predicates & Golden-Chart Witnesses)

1. **Source Anti, Target Anti, Related PRs & Exact Commit SHA:**
   - **Bidirectional Flow:** **Anti 2** (`KA-04` supporting semantics & evidence, branch `anti2/wave5-dependency-queue-audit`) `<->` **Anti 3** (`KA-06` school/structural integration & golden-chart witnesses; `KA-07` M6 synthesis evidence; `KA-08` temporal pilot).
   - **Exact Baseline Main Commit SHA:** `af2cc7a069679415c1312e4d3adc02ca47268c2c` (`origin/main` `af2cc7a0`; upstream semantic hardening PRs `#727`, `#733`, `#734`, `#735`, `#758`).
2. **Scope, Owned Files, Designated Integration Writer & Current Status:**
   - **Anti 2 Scope:** Read-only consumption of `backend/src/knowledge/semantics/domainContracts/` (`contracts.js`, `supportingPendingEval.js`, `supCtx.js`, `supBr.js`, `supGrp.js`, `supSet.js`) and publication of per-cohort `predicateOps`, `hasUnresolvedLeaf`, `unresolvedKeys`, and `witnessSummary` across all `99` cohorts in [dependency-queue.v1.json](./dependency-queue.v1.json).
   - **Anti 3 Scope:** Private comparative engines (`backend/private/trungChau60/`, `backend/private/phiTinh/`, `backend/private/integrationHub/`, `backend/private/formationsV3Ext/`, `backend/private/unifiedEvidenceV2/`) and golden-chart technical fixtures (`KA-06`). **Anti 1** remains sole integration writer for shared public semantic/synthesis files (`backend/test/domainContractsTrust.test.mjs` strictly locks the `8` `backend/src/` importers of `domainContracts/*`).
   - **Current Status:** All `99` cohort ASTs and `369` witness evaluations (`361` primary + `8` supplemental) are indexed and deterministic; `0` private structural matchers are exposed as public readings.
3. **Evidence, Source References/Digests, Tests, Witnesses & Unrun Checks:**
   - **Semantic & Witness Evidence:** Exact AST operator inventory (`and`, `or`, `star_present`, `native_sex`, `brightness`, `supctx_zone_tail`, `supctx_solo`, `supctx_xiangsheng`, `supgrp_cohost`, `supset_ji`, `supset_sisha`, `supset_sha`, `unresolved`), `22` distinct `unresolvedKeys` across `47` unresolved-leaf cohorts, `5` `or`-branching partial-match cohorts (`van_khuc:quan_loc:1`, `van_khuc:tat_ach:1`, `hoa_tinh:no_boc:1`, `linh_tinh:dien_trach:1`, `linh_tinh:huynh_de:1`), `FORBIDDEN_BRIGHTNESS_5` enforcement (`hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`, `van_xuong` never invoke `brightness`), mandatory host/co-host self-exclusion (`supset_ji`/`supset_sisha`/`supset_sha`), and the `508/508` `ta_phu`/`huu_bat:phu_the` co-host geometry theorem.
   - **Executed Checks:** `node --test backend/test/supportingWave5Queue.test.mjs` (`PASS`).
   - **Unrun Checks (`NOT_RUN`):** Cross-engine comparative golden-chart sweeps inside `backend/private/integrationHub/` (owned by Anti 3 in sibling workstreams), full backend regression runner, and temporal `MDC-D7/1` annual-pointer vectors (`KA-08`).
4. **Remaining Blockers, Source Authentication / Rights Limitations & Required Owner Decisions:**
   - **For This Semantic & Witness Handoff:** **None for this preparation.**
   - **School & Extended-Blocker Discrepancies Flagged Between Anti 2 and Anti 3:**
     - **Brightness Discrepancy (`OD-SUPBR-EXT-01`):** `MDC-SUPBR/1` binds strictly to `supbr-j2-wave3` (`van_khuc`, `kinh_duong`, `da_la`). Anti 3's private 60-system / comparative tables must never leak non-`J2` brightness grades into the `5` `FORBIDDEN_BRIGHTNESS_5` stars or `loc_ton:menh` / `kinh_duong:menh` without an adopted secondary profile contract.
     - **Tứ Hóa / `耗忌` Boundary (`OD-SUP-VERB-HAO-01` + `MDC-D3/1`):** `9` cohorts carry `HAO_KY_IDENTITY` (`耗忌`); Anti 3 Phi Tinh / Tứ Hóa profiles (`D3_PROFILE_PINS`) must not silently resolve `耗忌` until `OD-SUP-VERB-HAO-01` + `MDC-D3/1` are explicitly ruled.
     - **Temporal Boundary (`MDC-D7/1` & `OD-SUP-W1-LEADS-01`):** `dau_quan:quan_loc` (`J2:764`) and annual `飛天三殺` / `流年` leads remain strictly excluded from natal supporting cohorts (`truc_phu` != `飛天三殺`) and routed to Anti 3's `KA-08` temporal pilot.
     - **6 Mandatory Isolation Quarantines (`#734`):** `天空` in *Toàn Thư* = `dia_khong` (never `thien_khong`); `兩重華蓋` != `hoa_cai`; `武曲寡宿` != `qua_tu`; `台輔`/`三台`/`八座` office terms != `thai_phu`/`tam_thai`/`bat_toa`; `an_quang`/`thien_quy` *Toàn Thư* prose silence; `dai_hao` != `tue_pha`; Class D IP (`Master Ni`, `2016 ISBN 978-988-8317-12-7`, commercial portals) strictly quarantined; `sourceAuthentication` and `rights` stay `"UNRESOLVED"`.
5. **Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner:**
   - **Downstream Owners:** **Anti 3** (`KA-06` golden-chart witness cross-checks, `KA-07` M6 released-only synthesis inputs, `KA-08` `MDC-D7/1` temporal separation) and **Anti 2** (`KA-04` extended-blocker witness maintenance).
   - **Next Task & Acceptance Criteria:** Anti 3 consumes [dependency-queue.v1.json](./dependency-queue.v1.json) in private bridge/comparative tests without importing `backend/private/*` into `backend/src/` and without feeding any `NOT_REGISTERED` / `WITHHELD` cohort into M6 synthesis (`KA-07` consumes only canonically `RELEASED` & `RUNTIME_AUTHORIZED` units); any golden-chart discrepancy on `SUPCTX`/`SUPBR`/`SUPGRP`/`SUPSET` predicates is reported back to Anti 2 with exact calendar input and branch/star witness diff.
