# Anti 2 Wave 6 SA-15 — Independent Chart Witness and Adversarial QA Report

## 1. Executive Summary

- **Workstream:** Anti 2 Wave 6 Swarm — **SA-15: Independent Chart Witness and Adversarial QA Engineer** (`anti2/w6-sa15`)
- **Schema & Machine-Verifiable Artifact:** [adversarial-witness-qa-report.v1.json](./adversarial-witness-qa-report.v1.json) (`b3.wave6-sa15-adversarial-witness-qa-report/1`, LF-normalized SHA-256: `31142eacbeb5f07801017365eef938b9bd4dbac561e4f36555da3acb4f2f00ec`)
- **Verification Suite:** [supportingWave6Sa15AdversarialWitnessQa.test.mjs](../../../../../backend/test/supportingWave6Sa15AdversarialWitnessQa.test.mjs)
- **Baseline Commit:** `44800b3285c63ea6795ba9c40c4e77f60150b6a2`
- **Governance & Publication Lock:**
  - `publication: "WITHHELD"` (`0` candidates marked `RELEASED` by SA-15)
  - `registeredInV3Release: false` (`v3-release.v1.json` remains locked at `215` records: `204 RELEASED / 11 WITHHELD`; `16` supporting contextual records: `15 RELEASED` across `14` cells + `1 WITHHELD` `P2:loc_ton:dien_trach:1`)
  - `supporting-star-release.v1.json` remains locked at `79/79 RELEASED` general supporting-star profiles
  - `interpretationAllowed: false`, `promotionAuthorized: false`
  - `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"` across all `105` cohorts
  - **Single Integration Writer:** **Anti 1**

---

## 2. Five-Point Three-Anti Handoff Summary (`Anti 2 -> Anti 1` & `Anti 2 <-> Anti 3`)

### 2.1 Source Anti, Target Anti, Related PRs & Exact Commit SHA

- **Source Anti:** **Anti 2** (Supporting Stars, `MDC-SUP*` Contracts, Witness & Adversarial QA Swarm — **SA-15**)
- **Target Antis:**
  - **Anti 1** (Official Release Pipeline, AI Editorial Verification & Single Integration Writer for `v3-release.v1.json`)
  - **Anti 3** (Private Four-Layer Pipeline, Cross-School Verifier & Real-Chart Golden Corpus Owner)
- **Baseline Commit SHA:** `44800b3285c63ea6795ba9c40c4e77f60150b6a2` (incorporating merged PRs `#769`..`#782`)

### 2.2 Scope, Owned Files, Designated Integration Writer & Current Status

- **Exclusively Owned Files (SA-15):**
  1. [docs/engineering/release-preparation/supporting-wave6-expansion/sa15-adversarial-witness-qa/adversarial-witness-qa-report.v1.json](./adversarial-witness-qa-report.v1.json)
  2. [docs/engineering/release-preparation/supporting-wave6-expansion/sa15-adversarial-witness-qa/ADVERSARIAL_WITNESS_QA_REPORT.md](./ADVERSARIAL_WITNESS_QA_REPORT.md)
  3. [backend/test/supportingWave6Sa15AdversarialWitnessQa.test.mjs](../../../../../backend/test/supportingWave6Sa15AdversarialWitnessQa.test.mjs)
- **Designated Integration Writer:** **Anti 1** owns all edits to [backend/src/knowledge/v3Release/v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json), [backend/src/knowledge/stars/supporting-star-release.v1.json](../../../../../backend/src/knowledge/stars/supporting-star-release.v1.json), and [backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json](../../../../../backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json).
- **Current Status:** `VERIFIED_INERT_PENDING_OWNER_ADOPTION` — all `105` cohorts across `14` batches (`batch-a`..`batch-n`, `100` distinct `starId:palace` cells) and all `387` origin witness controls (`379` primary `engineCastControls` + `8` supplemental SUPGRP solo-counterpart controls) pass 100% live fail-closed and offline `ENGINE_CAST` parity verification.

### 2.3 Evidence, Source References/Digests, Tests, Positive/Negative Witnesses & Unrun Checks

- **Canonical Release & Authority Baseline Digests (LF SHA-256):**
  - [backend/src/knowledge/v3Release/v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json): `b4c57ef22cf528d54c9b2e5e62f3cb0495479a5cf26a8b8c9bc8fb3f22b41664` (`215` candidates: `204 RELEASED / 11 WITHHELD`)
  - [backend/src/knowledge/stars/supporting-star-release.v1.json](../../../../../backend/src/knowledge/stars/supporting-star-release.v1.json): `01d3b955a8116ec20dc05752fa86f233e9301e6271cd743bf9f11a98dc46e835` (`79/79 RELEASED`)
  - [backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json](../../../../../backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json): `7b1bc8e06ca8ba62e8870745d8b10fb1db04f47395709e0f2367c6371861c3d8` (`0` supporting contracts adopted)
  - [docs/engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json](../../supporting-wave5-batches/dependency-queue.v1.json): `e8b4e38c26ea10085d87e2d183ee332234b6ecae4cbba5ebcc706154bd5ecab3`
  - [docs/planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json): `3a39b664dbde0b191cf38ba19ceca1a129375303ec867d20816fb3cc81974347`
- **Deterministic Anti 1 Review Package Digests (`buildAnti1ReviewPackage`):**
  - Tier-1 Clean Batches A..D (`4` batches, `34` candidates across `34` cells): `c19a791d3e1d126a7786f3e855aaf1f1388a0a58d5a7592ca5be68c680cfbed3`
  - All 12 Conflict-Free Batches A..K + N (`12` batches, `95` candidates across `94` cells): `80c1af334fb1c17cdf159c2b5c32903c9a2934428fa3e1038ff7d41d1058ef04`
- **Focused Test Execution:**
  - `node --test backend/test/supportingWave6Sa15AdversarialWitnessQa.test.mjs` — `11/11 PASS`
- **Unrun Checks:**
  - `NOT_RUN — Docker DEFERRED` per Owner directive 2026-11-02
  - `NOT_RUN — Official AI editorial review` (`gemini-4-carbon-high` / `gemini-4-hydrogen-high` / `gemini-4-carbon-medium` under `b3-release-policy/3`, gated on Owner contract adoption and executed by Anti 1)

### 2.4 Remaining Blockers, Source Authentication / Rights Limitations & Required Owner Decisions

- **Inactive Supporting Contracts (`0/4` adopted in `AUTHORITY_V2`):**
  - `MDC-SUPCTX/1` (`#SUP-EX1`, `#SUP-ZONE`, `#SUP-SOLO`, `#SUP-XIANGSHENG`)
  - `MDC-SUPBR/1` (`#SUP-BR`)
  - `MDC-SUPSET/1` (`#SUP-JI`, `#SUP-SISHA`, `#SUP-SHA`)
  - `MDC-SUPGRP/1` (`#SUP-GRP`)
- **Extended Semantic Blockers (53 cohorts with `hasUnresolvedLeaf: true` — 5 OR-branch partial-match + 48 all-host fail-closed):**
  - `OD-SUPBR-EXT-01` (primary classical brightness witness rulings for non-J2-pinned stars)
  - `OD-SUP-VERB-HAO-01` (`好` / `有` verb scope and 18-clause AST decomposition)
  - `OD-P3-COSTARS` (named major/minor co-star interaction scope)
  - `OD-SUP-THAN-01` (`11` Mệnh/Thân and chapter-intro cells) & `OD-SRC-TB-01` (`9` Tân Biên cells quarantined from raw prose embedding)
  - `MDC-D7/1` (`dau_quan:quan_loc` annual/monthly `鬥君` temporal pointer)
- **Source Authentication & Rights:** All `105` cohorts explicitly carry `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"`.

### 2.5 Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner

- **Downstream Owner:** **Anti 1** (Single Integration Writer)
- **Next Implementation Task:** Upon Owner adoption of any subset of `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPSET/1`, or `MDC-SUPGRP/1` in [adoptionPins.v2.json](../../../../../backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json), run [scripts/release/preflight-supporting-batches.mjs](../../../../../scripts/release/preflight-supporting-batches.mjs) on the unlocked sub-wave batches, perform digest-bound AI editorial review under `b3-release-policy/3`, and promote approved units into `v3-release.v1.json`.

---

## 3. Complete 14-Batch & 10-Origin-Bundle Witness Verification (`105` Cohorts / `100` Cells / `387` Origin Controls / `389` Batch Controls)

### 3.1 14-Batch Summary (`batch-a` through `batch-n`)

| Batch ID | Manifest Path | Candidates | Distinct Cells | Batch Controls | Positive-Match Cohorts (under `MDC-SUP-ALL`) | Live `AUTHORITY_V2` Status |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `batch-a-supctx-ready-1` | [batch.v1.json](../../supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json) | 9 | 9 | 18 | 9 | `18/18 UNRESOLVED` |
| `batch-b-supctx-ready-2` | [batch.v1.json](../../supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json) | 9 | 9 | 20 | 9 | `20/20 UNRESOLVED` |
| `batch-c-supbr-ready` | [batch.v1.json](../../supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json) | 8 | 8 | 33 | 8 | `33/33 UNRESOLVED` |
| `batch-d-supset-ready-1` | [batch.v1.json](../../supporting-wave5-batches/batch-d-supset-ready-1/batch.v1.json) | 8 | 8 | 33 | 8 | `33/33 UNRESOLVED` |
| `batch-e-supset-and-trio-ready` | [batch.v1.json](../../supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json) | 8 | 7 | 39 | 8 | `39/39 UNRESOLVED` |
| `batch-f-supctx-ext-gated` | [batch.v1.json](../../supporting-wave5-batches/batch-f-supctx-ext-gated/batch.v1.json) | 10 | 10 | 38 | 0 | `38/38 UNRESOLVED` |
| `batch-g-supbr-ext-gated` | [batch.v1.json](../../supporting-wave5-batches/batch-g-supbr-ext-gated/batch.v1.json) | 7 | 7 | 36 | 2 | `36/36 UNRESOLVED` |
| `batch-h-supset-ext-gated-1` | [batch.v1.json](../../supporting-wave5-batches/batch-h-supset-ext-gated-1/batch.v1.json) | 8 | 8 | 24 | 2 | `24/24 UNRESOLVED` |
| `batch-i-supset-ext-gated-2` | [batch.v1.json](../../supporting-wave5-batches/batch-i-supset-ext-gated-2/batch.v1.json) | 8 | 8 | 26 | 1 | `26/26 UNRESOLVED` |
| `batch-j-supset-ext-gated-3` | [batch.v1.json](../../supporting-wave5-batches/batch-j-supset-ext-gated-3/batch.v1.json) | 7 | 7 | 21 | 0 | `21/21 UNRESOLVED` |
| `batch-k-supgrp-cohost-ready` | [batch.v1.json](../../supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json) | 7 | 7 | 37 | 7 | `37/37 UNRESOLVED` |
| `batch-l-supgrp-blocked-ext` | [batch.v1.json](../../supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json) | 6 | 4 | 36 | 0 | `36/36 UNRESOLVED` |
| `batch-m-v3-sibling-successors` | [batch.v1.json](../../supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json) | 4 | 2 | 10 | 3 | `10/10 UNRESOLVED` |
| `batch-n-pre553-menh-ext-6` | [batch.v1.json](../../supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json) | 6 | 6 | 18 | 0 | `18/18 UNRESOLVED` |
| **Total (14 Batches)** | — | **105** | **100** | **389** | **57** (`52` clean + `5` OR-branch) | **`389/389 UNRESOLVED`** |

### 3.2 10 Origin Prepared Cohort Bundles (`379` Primary + `8` Supplemental = `387` Witness Controls)

| Origin Cohort File | Cohorts | Primary `engineCastControls` | Supplemental Negative Controls | Total Witness Controls | Parity Under `MDC-SUP-ALL` |
| --- | ---: | ---: | ---: | ---: | --- |
| [supctx-prepared-cohorts.json](../../supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json) | 12 | 24 | 0 | 24 | `24/24 PASS` |
| [supctx-next-6-cohorts.json](../../supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json) | 6 | 14 | 0 | 14 | `14/14 PASS` |
| [supbr-prepared-cohorts.json](../../supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json) | 6 | 25 | 0 | 25 | `25/25 PASS` |
| [supgrp-prepared-cohorts.json](../../supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json) | 4 | 8 | 8 | 16 | `16/16 PASS` |
| [supset-prepared-cohorts.json](../../supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json) | 8 | 33 | 0 | 33 | `33/33 PASS` |
| [wave4-prepared-cohorts.json](../../supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json) | 7 | 21 | 0 | 21 | `21/21 PASS` |
| [wave13-prepared-cohorts.json](../../supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json) | 5 | 25 | 0 | 25 | `25/25 PASS` |
| [wave14-prepared-cohorts.json](../../supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json) | 20 | 109 | 0 | 109 | `109/109 PASS` |
| [wave15-prepared-cohorts.json](../../supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json) | 31 | 102 | 0 | 102 | `102/102 PASS` |
| [wave5-ext-menh-cohorts.json](../../supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json) | 6 | 18 | 0 | 18 | `18/18 PASS` |
| **Total (10 Origin Bundles)** | **105** | **379** | **8** | **387** | **`387/387 PASS`** |

- **Simulated `MDC-SUP-ALL` Status Distribution across `379` Primary Controls:**
  - `MATCH`: `83` controls (spanning `57` cohorts: `52` clean zero-unresolved-leaf cohorts + `5` branch-scoped OR positive-match cohorts `P2:van_khuc:quan_loc:1`, `P2:van_khuc:tat_ach:1`, `P2:hoa_tinh:no_boc:1`, `P2:linh_tinh:dien_trach:1`, `P2:linh_tinh:huynh_de:1`)
  - `NO_MATCH`: `148` controls (plus `8/8` supplemental SUPGRP solo-counterpart controls = `156` total `NO_MATCH` controls across the `387` origin controls)
  - `EXCLUDED`: `42` controls
  - `UNRESOLVED`: `106` controls

---

## 4. Six Mandatory Adversarial Categories Verification

| Category ID | Adversarial Scenario | Cohorts Tested | Witness Controls | Expected Outcome(s) | Result |
| --- | --- | ---: | ---: | --- | --- |
| `ADV-CAT-01` | **Co-star absent** (required co-host partner, `SUPSET_JI_B_PRIME`, or `SUPSET_SISHA` missing; host-only self-exclusion) | 41 | 45 | `NO_MATCH` (`COHOST_PAIR_INCOMPLETE`, `SELF_EXCLUDED`, `SUPSET_CONDITION_ABSENT`) | `PASS` |
| `ADV-CAT-02` | **Opposite polarity co-present** (malefic tail in host palace vs opposite/trine palace) | 54 | 72 | `EXCLUDED` in host (`42` controls); `UNRESOLVED` in opposite/trine without host match | `PASS` |
| `ADV-CAT-03` | **Disputed brightness grade & `FORBIDDEN_BRIGHTNESS_5` isolation** (`hoa_tinh`, `huu_bat`, `linh_tinh`, `ta_phu`, `van_xuong`) | 72 (`55` FB5 + `17` SUPBR) | 54 | `NO_MATCH` on non-matching J2 grades; `UNRESOLVED` (`STAR_NOT_IN_SUPBR_CONTRACT`) on FB5 probes | `PASS` |
| `ADV-CAT-04` | **Non-target functional palace** (host star occupies one of the 11 other palaces instead of `candidate.palace`) | 105 | 148 | `NO_MATCH` (`HOST_ABSENT`) with `0` false-positive applicability across all `98` Golden Corpus charts | `PASS` |
| `ADV-CAT-05` | **Thân != Mệnh separation** (`menhPalaceId !== thanPalaceId` on non-Tý/Ngọ hours & `11` `OD-SUP-THAN-01` cells) | 105 | 223 (`+ 45` Golden Corpus charts) | Pure `functionId` lookup; Thân occupancy never substitutes for Mệnh occupancy | `PASS` |
| `ADV-CAT-06` | **Inactive authority contract & spoofed capability fail-closed** (live `AUTHORITY_V2`, Proxy traps, hostile getters) | 105 | 387 (`+ 389` batch controls) | `100% UNRESOLVED` under live authority; `FORGED_OR_INVALID_AUTHORITY_REJECTED` / `BLOCKED` on spoofs | `PASS` |

---

## 5. Cross-Engine Golden Chart Corpus Integration (`Anti 2` 105 Cohorts × `Anti 3` `goldenChartCorpus.js`)

Cross-verification against Anti 3's [goldenChartCorpus.js](../../../../../backend/private/integrationHub/goldenChartCorpus.js) (`b3.private-golden-chart-corpus/1`, `98` charts across `10` dimensions, `corpusDigest: 112e54b1448e04f472cf4545c3cf6c97074540f53c1bc200ab785161036c216e`), [wholeChartPipeline.js](../../../../../backend/private/integrationHub/wholeChartPipeline.js) (`b3.private-four-layer-chart-pipeline/1`), [crossSchoolVerifier.js](../../../../../backend/private/integrationHub/crossSchoolVerifier.js) (`b3.private-cross-school-verifier/1`), and [supportingBridge/index.js](../../../../../backend/private/supportingBridge/index.js) (`b3.private-supporting-bridge/1`):

- **Total Cross-Engine Unit Evaluations:** `98 charts × 105 cohorts = 10,290` evaluations under both live `AUTHORITY_V2` and simulated `MDC-SUP-ALL`.
- **Live `AUTHORITY_V2` Outcome:** `10,290 / 10,290 UNRESOLVED` (`0 MATCH`, `0 RELEASED`).
- **Simulated `MDC-SUP-ALL` Outcome Breakdown across `10,290` Evaluations:**
  - `MATCH`: `200`
  - `NO_MATCH`: `9,424` (100% of evaluations where host star does not occupy `candidate.palace`, plus unmet condition/grade/gender checks)
  - `EXCLUDED`: `194`
  - `UNRESOLVED`: `472`
- **Thân != Mệnh Coverage in Golden Corpus:** `45 / 98` Golden Corpus charts have `menhPalaceId !== thanPalaceId`.
- **Zero Natal Occupancy Mutation:** `allNatalOccupancyUnmutated: true` across all `98` Golden Corpus charts after running `evaluateFourLayerNormalizedChart`, `verifyCrossSchoolChart`, `evaluateSupportingTrungChauContext`, `buildFourPalaceSupportingEvidence`, and `evaluateSupportingPendingUnit`.

---

## 6. Verification Commands

```bash
# Run the SA-15 Independent Chart Witness & Adversarial QA test suite
node --test backend/test/supportingWave6Sa15AdversarialWitnessQa.test.mjs

# Run fast-lane preflight across Tier-1 clean batches A..D
node scripts/release/preflight-supporting-batches.mjs \
  docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json \
  docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json \
  docs/engineering/release-preparation/supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json \
  docs/engineering/release-preparation/supporting-wave5-batches/batch-d-supset-ready-1/batch.v1.json
```
