# Wave 7 Supporting-Star Release Queue (`PHASE_B_SUPCTX_UNLOCKED_UNREGISTERED`)

> **Status:** `PHASE_B_SUPCTX_UNLOCKED_UNREGISTERED` — Generated from live `v3-release.v1.json`, all 14 Batches A–N manifests, `SA-13` source/rights audit, `SA-14` dependency optimizer, `SA-09` Batch O, and `SA-10` census leads.
> **Governance Invariant:** `promotionAuthorized: false` (full 14-batch pool), `liveAuthorityActive: true` (`authorityUnlockedCount: 28`), `registeredInV3Release: false`, `publication: WITHHELD`. Zero candidate units are registered or released until genuine Owner adoption ([Owner Wave 7 Request](../../../planning/adoption/pending/OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md)), reviewed pins, preflight with zero conflicts, and fresh independent Gemini editorial review (`b3-release-policy/3`).

## 1. Live Baseline & Queue Accounting

| Metric | Live Count / Value | Source / Invariant |
| --- | --- | --- |
| Canonical V3 release artifact | `218/229 RELEASED`, `11 WITHHELD` | [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (LF SHA-256 `091ef67c8b6b2106c48bce7359dac7bfa07d0682cf45db236e02b983c07c989c`) |
| Supporting V3 contextual baseline | `15/16 RELEASED` across `14/948` cells | `1` `REGISTERED_WITHHELD` (`P2:loc_ton:dien_trach:1`, `HOLD_DO_NOT_SUBMIT`) |
| Prepared Batches A–N pool | `105` cohorts across `100` distinct cells (`0` validation errors) | `52` clean, `53` partial/ext-gated, `8` explicit preflight overlaps |
| Source & rights eligibility (`SA-13` / `b3-release-policy/3`) | `102` policy-eligible (`98` J2 + `4` Wikisource J1) / `3` locator-gated | `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED` (disclosed via `PROVENANCE_NOTE_VI`) |
| Batch O remaining `SOURCE_READY` (`SA-09`) | `12` unprepared cells (`2` `Q1b` INERT specs, `1` D-7, `9` Tân Biên fail-closed) | [`batch-o-remaining-12-source-ready.v1.json`](../supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json) |
| Empirical census ceiling (`SA-10`) | `473/948 SOURCE_RESEARCHED`, `475 NO_SOURCE` unchanged | `12` pending `SET_A_W1_PROMOTION` leads (`expertVerified: false`) |

## 2. Phase A Mutually Exclusive Queue Buckets (`105` Prepared Cohorts)

| Phase A Bucket | Cohorts | Cells (Net-New Over V3) | Policy-Eligible / Gated | Required Contracts | Projected Cells (`SA-14` Wave) |
| --- | ---: | ---: | :---: | --- | --- |
| `WAVE_7_1_SUPCTX_CLEAN_J2` | 20 | 19 (19) | 20 / 0 | `MDC-SUPCTX/1` | 14 -> 33/948 |
| `WAVE_7_2_SUPBR_CLEAN_J2` | 8 | 8 (8) | 8 / 0 | `MDC-SUPBR/1`, `MDC-SUPCTX/1` | 33 -> 41/948 |
| `WAVE_7_3_SUPSET_CLEAN_J2` | 15 | 15 (15) | 15 / 0 | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPSET/1` | 41 -> 55/948 |
| `WAVE_7_4_SUPGRP_CLEAN_J1_J2` | 6 | 6 (6) | 6 / 0 | `MDC-SUPCTX/1`, `MDC-SUPGRP/1` | 55 -> 61/948 |
| `WAVE_7_5_NON_J2_LOCATOR_GATED` | 3 | 2 (2) | 0 / 3 | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPSET/1` | 61 -> 63/948 |
| `WAVE_7_6_OR_BRANCH_PARTIAL_MATCH` | 5 | 5 (5) | 5 / 0 | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPSET/1` | 63 -> 113/948 |
| `WAVE_7_7_EXT_BLOCKED_FAIL_CLOSED` | 48 | 46 (45) | 48 / 0 | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1` | 63 -> 113/948 |

## 3. Preflight Cross-Batch Overlaps (`8` Explicit Conflicts, `0` Schema Errors)

Running `preflight-supporting-batches.mjs` across all 14 batches yields `0` validation errors and `8` intentional overlap/exclusion diagnostics that Post-Adoption Fast Lane selection must respect:

- **`MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2`, `P2:loc_ton:dien_trach:3`, `P2:loc_ton:dien_trach:4`): Multiple candidates in mutualExclusionGroup "LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES": P2:loc_ton:dien_trach:2, P2:loc_ton:dien_trach:3, P2:loc_ton:dien_trach:4
- **`NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT`** on `huu_bat:tai_bach` (`P2:huu_bat:tai_bach:1`, `P2:huu_bat:tai_bach:2`): Non-disjoint candidates P2:huu_bat:tai_bach:1 vs P2:huu_bat:tai_bach:2 on huu_bat:tai_bach (docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:655): predicates lack complementary exclusion leaves on shared source clause
- **`NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2`, `P2:loc_ton:dien_trach:4`): Non-disjoint candidates P2:loc_ton:dien_trach:2 vs P2:loc_ton:dien_trach:4 on loc_ton:dien_trach (docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:783): both evaluate to MATCH on witness P2:loc_ton:dien_trach:2:positive
- **`NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT`** on `ta_phu:tai_bach` (`P2:ta_phu:tai_bach:1`, `P2:ta_phu:tai_bach:2`): Non-disjoint candidates P2:ta_phu:tai_bach:1 vs P2:ta_phu:tai_bach:2 on ta_phu:tai_bach (docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:655): predicates lack complementary exclusion leaves on shared source clause
- **`V3_REGISTERED_WITHHELD_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:1`, `P2:loc_ton:dien_trach:2`): Cell "loc_ton:dien_trach" already has REGISTERED_WITHHELD unit "P2:loc_ton:dien_trach:1" in v3-release.v1.json (declared supersedes)
- **`V3_REGISTERED_WITHHELD_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:1`, `P2:loc_ton:dien_trach:3`): Cell "loc_ton:dien_trach" already has REGISTERED_WITHHELD unit "P2:loc_ton:dien_trach:1" in v3-release.v1.json (declared supersedes)
- **`V3_REGISTERED_WITHHELD_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:1`, `P2:loc_ton:dien_trach:4`): Cell "loc_ton:dien_trach" already has REGISTERED_WITHHELD unit "P2:loc_ton:dien_trach:1" in v3-release.v1.json (declared supersedes)
- **`V3_RELEASED_CELL_OVERLAP`** on `dia_kiep:menh` (`P2:dia_kiep:menh:1`, `P2:dia_kiep:menh:2`): Cell "dia_kiep:menh" already has RELEASED unit "P2:dia_kiep:menh:2" in v3-release.v1.json

## 4. Machine-Readable Artifact & Verifier

- Generated Queue Artifact: [`wave7-release-queue.generated.json`](./wave7-release-queue.generated.json)
- Generator & Drift Check CLI: [`scripts/release/build-wave7-supporting-queue.mjs`](../../../../scripts/release/build-wave7-supporting-queue.mjs) (`--write` / `--check`)
- Owner Decision Action Package: [`OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md`](../../../planning/adoption/pending/OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md)
