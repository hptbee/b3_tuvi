# Anti 3 Supporting-Star Contextual Knowledge Expansion 150 — Partition & Witness Remediation (PR 1)

**Status:** `INERT_PLANNING_AND_REMEDIATION_NO_REGISTRATION_NO_REVIEW_NO_RELEASE` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`)
**Merged `origin/main` Baseline:** `fc960136891bd1896ab1a1cf575be568fc0c3a7c` (includes PR `#872` Wave 7.6 `WAVE_7_1_SUPCTX_CLEAN_J2` first release: `33 / 948` distinct supporting cells `RELEASED` across `34` released units + `1` withheld `P2:loc_ton:dien_trach:1`).

---

## 1. PR 1 Deliverables (Exclusively Anti 3-Owned, Strictly INERT)

- Deterministic Generator & Verifier: [`build-and-verify-partition.mjs`](./build-and-verify-partition.mjs)
- Machine-Readable 948-Cell Partition (`packageSha256=7ef66abe0a2f4e2e1beeaf2a92b1a29eef8fe200e22f2657c668d31d36ed32ac`): [`ownership-and-948-cell-partition.v1.json`](./ownership-and-948-cell-partition.v1.json)
- Canonical HTTP Witness & J2:655 Remediation Package (`packageSha256=cfbe453da0d5bf912c63ee11ad32b7e548bf3f75ab71db944ba72327c738d163`): [`remaining-110-canonical-witnesses-and-remediation.v1.json`](./remaining-110-canonical-witnesses-and-remediation.v1.json)
- Automated Regression Suite: [`anti3Supporting150PartitionAndWitnesses.test.mjs`](../../../../backend/test/anti3Supporting150PartitionAndWitnesses.test.mjs)

---

## 2. Mutually Exclusive 948-Cell Ownership Partition (`79 × 12 = 948`)

| Category | Description | Owner | Distinct Cells | Cumulative Classical Pipeline |
| --- | --- | --- | ---: | ---: |
| `CAT1_PRE_WAVE76_RELEASED_14` | Pre-Wave-7.6 `RELEASED` Supporting-Star contextual cells (`15` units) | Anti 1 | **14** | **14 / 948** |
| `CAT2_WAVE76_SUPCTX_RELEASED_19` | Wave 7.6 `WAVE_7_1_SUPCTX_CLEAN_J2` released in PR `#872` (`batch-a` 9, `batch-b` 9, `P2:loc_ton:dien_trach:2`) | Anti 1 | **19** | **33 / 948** |
| `CAT3A_ANTI2_TIER1_CLEAN_28` | Remaining prepared Tier 1 clean post-adoption `J1/J2` (`MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1`) | Anti 2 | **28** | **61 / 948** |
| `CAT3B_ANTI2_TIER1_LOCATOR_2` | Remaining prepared Tier 1 locator/plate-gated (`thien_ma:phu_the`, `van_khuc:phuc_duc`) | Anti 2 | **2** | **63 / 948** |
| `CAT3C_ANTI2_TIER2_OR_PARTIAL_5` | Wave 5 Tier 2 OR-branch clean positive-match (`batch-f..h`) | Anti 2 | **5** | **68 / 948** |
| `CAT3D_ANTI2_TIER2_EXT_BLOCKER_59` | Remaining Tier 2 extended-blocker-gated (`batch-f..n` 45 + `batch-o-q1b` 2 + `batch-p1..p3` 12) | Anti 2 | **59** | **127 / 948** |
| `CAT3E_ANTI2_TIER3_TEMPORAL_D7_11` | Tier 3 temporal `MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL` (`batch-p4`, 11 non-`menh` cells) | Anti 2 | **11** | **138 / 948** |
| `CAT5A_ANTI3_BATCH_Q1_12` | Anti 3 Batch Q1 (`TOAN_THU_J2` `dia_khong` & `dia_kiep` × 6 palaces) — reaches `150` threshold | Anti 3 | **12** | **150 / 948** |
| `CAT5B_ANTI3_BATCH_Q2_10` | Anti 3 Batch Q2 (`TOAN_THU_J2`, `TOAN_THU_J3`, `TOAN_THU_QING_QA` 10 cells) | Anti 3 | **10** | **160 / 948** |
| `CAT5C_ANTI3_BATCH_Q3_10` | Anti 3 Batch Q3 (Ming `NAJ W1` palace & ring clauses, 10 cells) | Anti 3 | **10** | **170 / 948** |
| `CAT5D_ANTI3_BATCH_Q4_8` | Anti 3 Batch Q4 (`TOAN_THU_J1`, `W1`, `WS1`/`WS2` 8 cells, incl. classical `thien_ma:menh`) | Anti 3 | **8** | **178 / 948** |
| `CAT7A_TAN_BIEN_OR_PDF_BARRED_274` | Remaining `SOURCE_RESEARCHED` cells outside `CAT1..CAT5` & `CAT7B..CAT7E` (primarily `OD-SRC-TB-01` Tân Biên / Class D barred leads plus remaining non-prepared `BLOCKED_WITH_EVIDENCE` leads) | Barred / Deferred | **274** | — |
| `CAT7B_KV_POINT2_BARRED_12` | `thien_khoi`/`thien_viet` × `{menh, phu_mau, phuc_duc, tai_bach, tu_tuc, phu_the}` barred by `OD-SUP-KV-01#Point2` | Barred | **12** | — |
| `CAT7C_RETRACTED_QUARANTINED_5` | Wave 4 retracted `co_than` (4) + `hong_loan:no_boc` (1) | Quarantined | **5** | — |
| `CAT7D_XIAOER_QUARANTINED_4` | `GROUP-06` `XIAOER` (`I:72-75`: `bac_si`, `thanh_long`, `tu_phu`, `quan_phu_1ee7` × `menh`) | Quarantined | **4** | — |
| `CAT7E_FIXED_SEAT_UNREACHABLE_2` | Natally unreachable fixed-seat `thien_thuong:menh` & `thien_su:menh` (`0 / 518,400`) | Quarantined | **2** | — |
| `CAT7F_EXHAUSTED_NO_SOURCE_473` | Remaining `EXHAUSTED_IN_CURRENT_CORPUS` cells (`Wave 14` 475 minus `thien_thuong:no_boc` promoted in Q4 and `hong_loan:no_boc` in `CAT7C`) | Unresearched | **473** | — |
| **Total** | **`33 + 105 + 40 = 178` pipeline (`+28` reserve above `150`) + `770` barred/no-source** | **All** | **948** | **948 / 948** |

*(Among the `110` remaining prepared units, three cells carry two prepared units each — `huu_bat:tai_bach`, `ta_phu:tai_bach`, `thien_ma:phu_the` — so the `110` units span **`107` distinct cells**; subtracting the two cells already `RELEASED` on `origin/main` — `dia_kiep:menh` [`P2:dia_kiep:menh:1`] and `loc_ton:dien_trach` [`P2:loc_ton:dien_trach:4`] — leaves `107 - 2 = 105` net-new prepared cells beyond `33 / 948`.)*

---

## 3. Remediations Delivered Without Mutating Frozen Manifests

1. **Canonical Numeric `gender: 1 / -1` HTTP Witnesses (`419 / 419` controls across `110` units):**
   - `0 / 419` legacy controls pass `validateChartInput` (`"gender": "nam"` / `"nu"`).
   - `389` controls preserve exact expected branch/reasons under direct numeric `gender` (`1` / `-1`), `27` controls across `20` units **flip evaluation status**, and `3` controls shift branch/reason codes. All `30` affected controls receive newly mined real `ENGINE_CAST` birth coordinates in [`remaining-110-canonical-witnesses-and-remediation.v1.json`](./remaining-110-canonical-witnesses-and-remediation.v1.json) (`419 / 419` pass `validateChartInput` `ok: true` and match expected evaluation).
2. **`J2:655` Non-Disjoint Conflict Fix (`2 -> 0` conflicts):**
   - Supplies additive non-mutating patches adding `{ op: "supset_ji", target: "tai_bach", hostStarId, cohostStarIds: ["ta_phu", "huu_bat"], verb: "hoi", mode: "exclusion" }`, `addedRequiredDecision: "MDC-SUPSET/1#SUP-JI"`, `selfExclusionApplied: true`, and `selfExclusionDisclosure` to `P2:ta_phu:tai_bach:1` and `P2:huu_bat:tai_bach:1` (`batch-l-supgrp-blocked-ext`), replayed via `preflightSupportingBatches` with `errors: []` and `conflicts: []`.
3. **Exhaustive `17,280 × 30` (`= 518,400`) Geometric Impossibility Proofs (`tuviRules.mjs`):**
   - Proves `0 / 518,400` violations for `thien_thuong` outside `no_boc`, `thien_su` outside `tat_ach`, `kinh_duong` co-hosting `da_la`, and `thien_khoi` co-hosting `thien_viet`.

## 4. Owner decision intake

Run `node scripts/qa/supporting-150-owner-path.mjs --summary` from a clean checkout with the backend dependencies installed. Omit `--summary` for candidate alternatives, source file and line ranges, live decision prerequisites, and recorded controls. The report checks the pinned inventory and loads the same published authority as release preflight.

| Review option | Conditional ceiling |
| --- | ---: |
| Review the clean SUPBR, SUPSET, and SUPGRP intake first | 61 |
| Review the recorded portfolio through Q1, including the locator and temporal stages | 150 |
| Defer the dedicated locator and temporal stages and include the full Q2 and Q3 batches | 157 |

These ceilings require review and resolution of candidate-specific gates. The source queue records all 28 additions in the clean intake as source-policy eligible. Their authentication and rights fields remain unresolved, and the existing policy governs disclosures and other release requirements. The 150-cell portfolio contains 80 additional cells with no recorded offline positive control among their alternatives. Stage 2 requires SUPSET decisions for all three alternatives and SUPBR for Văn Khúc. The Thiên Mã J3 alternative needs J3 locator and scope support. The W1 alternatives require human sign-off on `v2_f0006` for Thiên Mã and `v2_f0025` for Văn Khúc, plus their respective scope checks. Stage 6 requires a separate Đẩu Quân boundary ruling. D7-LN1 is limited to the year pointer. Deferred stages leave shared dependencies in force. Verify source and rights under the release policy and rerun current preflight and witness replay for each selected alternative. Apply the governed registration requirements to any WITHHELD registration. Obtain independent editorial approval and verify runtime authorization for release.
