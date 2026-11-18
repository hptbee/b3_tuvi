# Wave 6 SA-14 — 105-Cohort Release Wave Dependency Optimizer & Net-New Cell Planner

> **Status:** `PENDING_CONTRACT_ADOPTION_INERT` (`liveAuthorityActive: false`, `promotionAuthorized: false`, `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`).
> **State Boundary:** `RESEARCHED != AUTHORED != REGISTERED != REVIEWED != RELEASED != RUNTIME_AUTHORIZED != SERVED != DEPLOYED`. Nothing in this package adopts a domain contract, registers a V3 candidate, submits or approves an editorial review, or serves public prose.
> **Canonical Optimizer Script:** [optimize-supporting-release-waves.mjs](../../../../../scripts/release/optimize-supporting-release-waves.mjs) | **Machine Artifact:** [optimized-release-waves.v1.json](./optimized-release-waves.v1.json) (`schema: "b3.supporting-wave6-release-optimizer/1"`) | **Verification Suite:** [supportingWave6Sa14ReleaseOptimizer.test.mjs](../../../../../backend/test/supportingWave6Sa14ReleaseOptimizer.test.mjs).

---

## 1. Executive Summary & Baseline Reconciliation (`105` Cohorts / `100` Distinct Cells)

This SA-14 package extends the Wave 5 supporting dependency queue ([dependency-queue.v1.json](../../supporting-wave5-batches/dependency-queue.v1.json), `99` cohorts across `13` batches `batch-a`..`batch-m`) with the `6` pre-`J2:553` `Mệnh` multi-verse essay cohorts in [batch-n-pre553-menh-ext-6/batch.v1.json](../../supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json), yielding the complete **`14`-batch (`batch-a`..`batch-n`), `105`-cohort, `100`-distinct-cell** release optimization plan reconciled against [v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json), [preflight-supporting-batches.mjs](../../../../../scripts/release/preflight-supporting-batches.mjs), and [unlock-simulation-wave15.json](../../../../planning/adoption/pending/MDC-SUP-ALL/unlock-simulation-wave15.json):

| Metric | Verified Count | Reconciliation Formula & Governance Invariant |
| --- | :---: | --- |
| Total supporting inventory cells (`79 × 12`) | `948` | `473` `SOURCE_RESEARCHED` + `475` `NO_SOURCE` (`corpusExhaustedAtCurrentBaseline: true`) |
| Currently `RELEASED` supporting contextual cells in `v3-release.v1.json` | **`14 / 948`** | `15` `RELEASED` units across `14` cells (`dia_kiep:menh` has released `P2:dia_kiep:menh:2`) |
| Currently `REGISTERED_WITHHELD` supporting cells in `v3-release.v1.json` | **`1`** | `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:1`, `HOLD_DO_NOT_SUBMIT`, superseded by `:2..4`) |
| Total prepared batches (`batch-a`..`batch-n`) | **`14`** | `13` batches in `dependency-queue.v1.json` (`99` cohorts / `94` cells) + `batch-n` (`6` cohorts / `6` cells) |
| Total prepared `INERT` cohorts / distinct cells | **`105 / 100`** | `99 + 6 = 105` cohorts across `94 + 6 = 100` distinct `starId × palace` cells |
| Individual cohorts requiring all `4` contracts simultaneously | **`0 / 105`** | Every cohort requires between `1` and `3` contracts under `closeDecisions()` |
| Cohorts unlocked by `MDC-SUPSET/1` alone (`subsetMask = 8`) | **`0 / 105`** | `SUP-JI`, `SUP-SISHA`, and `SUP-SHA` transitively require `MDC-SUPCTX/1#SUP-ZONE` |
| Clean cohorts (`hasUnresolvedLeaf: false`) | **`52` (`49` cells)** | `49` policy-eligible pure-`J2`/`J1` cohorts (`47` net-new cells) + `3` non-`J2` locator-gated cohorts (`2` net-new cells) |
| Unresolved-leaf cohorts (`hasUnresolvedLeaf: true`) | **`53` (`51` cells)** | `5` `or`-branch partial-match cohorts (`5` net-new cells) + `48` all-host fail-closed ext-blocked cohorts (`46` cells / `45` net-new + `dia_kiep:menh:1`) |
| Net-new `RELEASED` cells across all `100` prepared cells | **`+99`** (`14 -> 113/948`) | `100` prepared cells include `+1` net-new from `loc_ton:dien_trach` and `+0` net-new from `dia_kiep:menh` (since `P2:dia_kiep:menh:2` is already `RELEASED`) |

---

## 2. Exact Per-Cohort Contract Subsets (`closeDecisions()`) Across All `105` Cohorts

Recomputing `expandDecisionPrerequisites()` and `closeDecisions()` across all `105` cohorts proves that **`0 / 105` individual cohorts require all 4 supporting contracts (`MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1`) simultaneously**:

| Exact Minimal Prerequisite-Closed Contract Subset | Contract Count | Cohorts (`105`) | Distinct Cells | Clean (`hasUnresolvedLeaf: false`) | Policy-Eligible Clean | `or`-Branch Partial Match | All-Host Fail-Closed Ext-Blocked |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `MDC-SUPCTX/1` | `1` | `30` | `29` | `20` | `20` | `1` | `9` |
| `MDC-SUPBR/1` | `1` | `5` | `5` | `4` | `4` | `0` | `1` |
| `MDC-SUPGRP/1` | `1` | `4` | `4` | `4` | `4` | `0` | `0` |
| `MDC-SUPBR/1 + MDC-SUPCTX/1` | `2` | `10` | `10` | `4` | `4` | `2` | `4` |
| `MDC-SUPCTX/1 + MDC-SUPGRP/1` | `2` | `6` | `6` | `2` | `2` | `0` | `4` |
| `MDC-SUPCTX/1 + MDC-SUPSET/1` | `2` | `42` | `40` | `13` | `11` | `2` | `27` |
| `MDC-SUPBR/1 + MDC-SUPCTX/1 + MDC-SUPSET/1` | `3` | `6` | `6` | `5` | `4` | `0` | `1` |
| `MDC-SUPCTX/1 + MDC-SUPGRP/1 + MDC-SUPSET/1` | `3` | `2` | `2` | `0` | `0` | `0` | `2` |
| `MDC-SUPBR/1 + MDC-SUPCTX/1 + MDC-SUPGRP/1 + MDC-SUPSET/1` | `4` | **`0`** | **`0`** | **`0`** | **`0`** | **`0`** | **`0`** |

> **Batch N (`6` Pre-`J2:553` `Mệnh` Cohorts) Contract Closure:** Five Batch N cohorts (`P2:hoa_tinh:menh:1`, `P2:huu_bat:menh:1`, `P2:linh_tinh:menh:1`, `P2:ta_phu:menh:1`, `P2:van_xuong:menh:1`) require `MDC-SUPCTX/1 + MDC-SUPSET/1`, and one (`P2:kinh_duong:menh:1`) requires `MDC-SUPBR/1 + MDC-SUPCTX/1 + MDC-SUPSET/1`. All `6` are all-host fail-closed (`isAllHostFailClosedExtBlocked: true`) pending `ESSAY_BEFORE_J2_553_SCOPE` and extended blocker rulings.

---

## 3. Complete 16-Subset Unlock Matrix (`mask 0..15` Across `105` Cohorts / `100` Cells)

Every subset `mask 0..15` of `[MDC-SUPCTX/1, MDC-SUPBR/1, MDC-SUPGRP/1, MDC-SUPSET/1]` is evaluated deterministically by `computeSupportingReleaseOptimization()`:

| Mask | Adopted Contracts | Active Keys (`closeDecisions`) | Gate-Unlocked Cohorts / Cells | Clean (`noUnresolved`) Cohorts / Cells | Policy-Eligible Clean Cohorts / Net-New Cells | `or`-Branch Partial-Match Cohorts / Net-New Cells | All-Host Fail-Closed Ext-Blocked Cohorts |
| :---: | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | `[]` (Live `AUTHORITY_V2`) | `0` | `0 / 0` | `0 / 0` | `0 / +0` | `0 / +0` | `0` |
| `1` | `MDC-SUPCTX/1` | `4` | `30 / 29` | `20 / 19` | **`20 / +19`** | `1 / +1` | `9` |
| `2` | `MDC-SUPBR/1` | `1` | `5 / 5` | `4 / 4` | `4 / +4` | `0 / +0` | `1` |
| `3` | `MDC-SUPCTX/1 + MDC-SUPBR/1` | `5` | `45 / 44` | `28 / 27` | **`28 / +27`** | `3 / +3` | `14` |
| `4` | `MDC-SUPGRP/1` | `1` | `4 / 4` | `4 / 4` | `4 / +4` | `0 / +0` | `0` |
| `5` | `MDC-SUPCTX/1 + MDC-SUPGRP/1` | `5` | `40 / 39` | `26 / 25` | `26 / +25` | `1 / +1` | `13` |
| `6` | `MDC-SUPBR/1 + MDC-SUPGRP/1` | `2` | `9 / 9` | `8 / 8` | `8 / +8` | `0 / +0` | `1` |
| `7` | `MDC-SUPCTX/1 + MDC-SUPBR/1 + MDC-SUPGRP/1` | `6` | `55 / 54` | `34 / 33` | `34 / +33` | `3 / +3` | `18` |
| `8` | `MDC-SUPSET/1` (`SUP-ZONE` missing -> dropped) | `0` | **`0 / 0`** | `0 / 0` | `0 / +0` | `0 / +0` | `0` |
| `9` | `MDC-SUPCTX/1 + MDC-SUPSET/1` | `7` | `72 / 69` | `33 / 30` | `31 / +29` | `3 / +3` | `36` |
| `10` | `MDC-SUPBR/1 + MDC-SUPSET/1` (`SUPSET` dropped) | `1` | `5 / 5` | `4 / 4` | `4 / +4` | `0 / +0` | `1` |
| `11` | `MDC-SUPCTX/1 + MDC-SUPBR/1 + MDC-SUPSET/1` (Trio) | `8` | **`93 / 90`** | `46 / 43` | **`43 / +41`** | `5 / +5` | `42` |
| `12` | `MDC-SUPGRP/1 + MDC-SUPSET/1` (`SUPSET` dropped) | `1` | `4 / 4` | `4 / 4` | `4 / +4` | `0 / +0` | `0` |
| `13` | `MDC-SUPCTX/1 + MDC-SUPGRP/1 + MDC-SUPSET/1` | `8` | `84 / 79` | `39 / 36` | `37 / +35` | `3 / +3` | `42` |
| `14` | `MDC-SUPBR/1 + MDC-SUPGRP/1 + MDC-SUPSET/1` (`SUPSET` dropped) | `2` | `9 / 9` | `8 / 8` | `8 / +8` | `0 / +0` | `1` |
| `15` | **`MDC-SUP-ALL` (All 4 Contracts)** | **`9`** | **`105 / 100`** | **`52 / 49`** | **`49 / +47`** | **`5 / +5`** | **`48`** |

---

## 4. Optimal 6-Wave Release Execution Plan (`WAVE_6_1`..`WAVE_6_6`)

Ranked strictly by the **6 mandatory criteria** — (1) actual Owner-adopted decisions (`liveAuthorityActive: false` today), (2) source and rights eligibility (`J2` + `TOAN_THU_WIKISOURCE_J1` clean first), (3) valid semantic predicates (`hasUnresolvedLeaf: false` first), (4) independent `ENGINE_CAST` chart witnesses (`100%` verified), (5) `8/8` Vietnamese editorial readiness (`0` Han, `0` code leaks, `0` `personalPredictionHits`), and (6) maximum net-new distinct palace coverage:

| Wave ID | Required Contracts / Gates (Cumulative Keys) | Target Batches & Cohort Slice | Wave Cohorts (`105` total) | Net-New `RELEASED` Cells Delta | Cumulative `RELEASED` Supporting Cells (`/ 948`) |
| --- | --- | --- | :---: | :---: | :---: |
| **Baseline** | Live `AUTHORITY_V2` (`0` active supporting keys) | [v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (`15` released units) | — | — | **`14 / 948`** |
| **`WAVE_6_1`** | `MDC-SUPCTX/1` alone (`4` keys, `mask = 1`) | [batch-a](../../supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json) (`9`) + [batch-b](../../supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json) (`9`) + [batch-m](../../supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json) `P2:loc_ton:dien_trach:2..3` (`2` superseding withheld `:1`) | `20` | **`+19`** | **`33 / 948`** |
| **`WAVE_6_2`** | `+ MDC-SUPBR/1` (`5` keys total, `mask = 3`) | [batch-c](../../supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json) (`4` `SUPBR`-only + `4` `SUPBR+SUPCTX`) | `8` | **`+8`** | **`41 / 948`** |
| **`WAVE_6_3`** | `+ MDC-SUPSET/1` (`8` keys total, Trio `mask = 11`) | [batch-d](../../supporting-wave5-batches/batch-d-supset-ready-1/batch.v1.json) (`8`) + `6` pure-`J2` in [batch-e](../../supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json) + [batch-m](../../supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json) `P2:loc_ton:dien_trach:4` co-unit (`+0` net-new cell) | `15` | **`+14`** | **`55 / 948`** |
| **`WAVE_6_4`** | `+ MDC-SUPGRP/1` (`9` keys total, `MDC-SUP-ALL` `mask = 15`) | `6` policy-eligible clean cohorts in [batch-k](../../supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json) (`4` Khốc–Hư `J1` + `2` Xương–Khúc `J2` Huynh Đệ) | `6` | **`+6`** | **`61 / 948`** |
| **`WAVE_6_5`** | Non-`J2` Locator & Plate Clearance (`J3_LOCATOR_SUPPORT`, `W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED`, `W1_V2_F0025_PRIMARY_RESTORATION`) | `P2:thien_ma:phu_the:1..2` in [batch-e](../../supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json) + `P2:van_khuc:phuc_duc:1` in [batch-k](../../supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json) | `3` | **`+2`** | **`63 / 948`** |
| **`WAVE_6_6`** | Extended Blockers (`OD-SUPBR-EXT-01` + `OD-SUP-VERB-HAO-01` + `OD-SUP-THAN-01` + `OD-P3-COSTARS`) | [batch-f](../../supporting-wave5-batches/batch-f-supctx-ext-gated/batch.v1.json) (`10`), [batch-g](../../supporting-wave5-batches/batch-g-supbr-ext-gated/batch.v1.json) (`7`), [batch-h](../../supporting-wave5-batches/batch-h-supset-ext-gated-1/batch.v1.json) (`8`), [batch-i](../../supporting-wave5-batches/batch-i-supset-ext-gated-2/batch.v1.json) (`8`), [batch-j](../../supporting-wave5-batches/batch-j-supset-ext-gated-3/batch.v1.json) (`7`), [batch-l](../../supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json) (`6`), [batch-m](../../supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json) `P2:dia_kiep:menh:1` (`1`, `+0` net-new cell), [batch-n](../../supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json) (`6` `Mệnh`) | `53` (`5` `or`-branch + `48` all-host fail-closed) | **`+50`** (`+5` `or`-branch + `+45` net-new ext-blocked) | **`113 / 948`** |

### Key Cell-Accounting Proofs
1. **`loc_ton:dien_trach` (`+1` Net-New `RELEASED` Cell in Wave 6.1, `+0` in Wave 6.3):** Currently `withheld` in `v3-release.v1.json` (`P2:loc_ton:dien_trach:1`). Releasing `P2:loc_ton:dien_trach:2..3` in `WAVE_6_1` converts `loc_ton:dien_trach` from `withheld` to `released` (`+1` net-new `RELEASED` cell). Adding co-unit `P2:loc_ton:dien_trach:4` in `WAVE_6_3` enriches the already-released cell (`+0` net-new cell).
2. **`dia_kiep:menh` (`+0` Net-New `RELEASED` Cell in Wave 6.6):** `P2:dia_kiep:menh:2` (female-specific `J2:500` clause) is already `released` in `v3-release.v1.json` (one of the `14` baseline released cells). Therefore, unlocking `P2:dia_kiep:menh:1` in `WAVE_6_6` adds a complementary general/male sibling unit to an existing `RELEASED` cell (`+0` net-new cell), bringing the `51` distinct cells of `WAVE_6_6` (`5` `or`-branch cells + `46` all-host fail-closed cells across `48` cohorts, where `ta_phu:tai_bach` and `huu_bat:tai_bach` have `2` cohorts each) to `+50` net-new `RELEASED` cells (`63 + 50 = 113/948`).
3. **`47 + 5 = 52` Net-New Cells Across Clean + `or`-Branch Cohorts Before Locator/All-Host Ext Clearance:** Across `mask = 15`, the `49` policy-eligible clean cohorts cover `47` net-new cells (`14 + 47 = 61`), the `3` non-`J2` locator-gated clean cohorts cover `+2` net-new cells (`61 + 2 = 63`), the `5` `or`-branch partial-match cohorts cover `+5` net-new cells (`63 + 5 = 68`), and the `48` all-host fail-closed ext-blocked cohorts cover `46` distinct cells (`45` net-new + `1` `dia_kiep:menh` overlap -> `68 + 45 = 113/948`).

---

## 5. Structured Five-Point Three-Anti Handoff (`Anti 2 -> Anti 1`)

1. **Source Anti, Target Anti, Related PRs & Exact Commit SHA:**
   - **Source:** **Anti 2 — SA-14** (branch `anti2/w6-sa14`).
   - **Target:** **Anti 1** (`KA-01` / `KA-03` / `KA-09` canonical authority, release ledger, and QA integration owner).
   - **Baseline Main Commit:** `af2cc7a069679415c1312e4d3adc02ca47268c2c` (with `14` batch manifests `batch-a`..`batch-n` merged on `main`).
2. **Scope, Owned Files, Designated Integration Writer & Completed Status:**
   - **Exclusively Owned Files (SA-14):**
     1. [scripts/release/optimize-supporting-release-waves.mjs](../../../../../scripts/release/optimize-supporting-release-waves.mjs)
     2. [optimized-release-waves.v1.json](./optimized-release-waves.v1.json)
     3. [RELEASE_WAVE_OPTIMIZATION_REPORT.md](./RELEASE_WAVE_OPTIMIZATION_REPORT.md)
     4. [backend/test/supportingWave6Sa14ReleaseOptimizer.test.mjs](../../../../../backend/test/supportingWave6Sa14ReleaseOptimizer.test.mjs)
   - **Designated Integration Writer:** **Anti 1** exclusively writes `v3-release.v1.json`, `docs/knowledge/releases/**`, `adoptionPins*.json`, and `AUTHORITY_V2` scope extensions.
   - **Status:** Complete `105`-cohort / `100`-cell 16-subset matrix and `WAVE_6_1`..`WAVE_6_6` progression (`14 -> 33 -> 41 -> 55 -> 61 -> 63 -> 113 / 948`) verified; `liveAuthorityActive: false` and `promotionAuthorized: false` strictly enforced.
3. **Evidence, Source References/Digests, Tests, Witnesses & Unrun Checks:**
   - **Evidence & Digests:** Bound to all `14` `batch-*/batch.v1.json` manifests, `v3-release.v1.json` (`fe23c3d823455a8476501eef6e7c53ae3dfb41335b60110bb48e9fe2959cf712`), and `preflightSupportingBatches` (`0` validation errors across all `105` cohorts).
   - **Focused Tests:** `node --test backend/test/supportingWave6Sa14ReleaseOptimizer.test.mjs` (`PASS`, including `checkMarkdownFile`).
   - **Unrun Checks (`NOT_RUN`):** Full backend test suite, full frontend suite, browser E2E, hosted CI, Docker/deployment (`DEFERRED`), and post-adoption `b3-release-policy/3` AI editorial reviews (`REVIEW_NOT_PERFORMED`).
4. **Remaining Blockers, Source Authentication / Rights Limitations & Required Owner Decisions:**
   - **For This SA-14 Optimizer Deliverable:** **None for this preparation.**
   - **For Downstream Canonical Promotion (`Anti 1`):** Owner adoption of `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1` (`KA-01`); non-`J2` locator/plate clearance (`WAVE_6_5`); extended blocker decisions `OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01`, `OD-P3-COSTARS` (`WAVE_6_6`); two independent digest-bound `default`-tier Gemini editorial approvals per candidate (`OD-REV-DEFAULT-AGY-01`). `sourceAuthentication` and `rights` remain `"UNRESOLVED"`.
5. **Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner:**
   - **Downstream Owner:** **Anti 1**.
   - **Next Task:** Execute `WAVE_6_1`..`WAVE_6_4` in exact dependency order as each `MDC-SUP*` contract subset is adopted on `AUTHORITY_V2`, using `computeSupportingReleaseOptimization` and `preflightSupportingBatches` to gate canonical V3 registration and editorial review intake.
