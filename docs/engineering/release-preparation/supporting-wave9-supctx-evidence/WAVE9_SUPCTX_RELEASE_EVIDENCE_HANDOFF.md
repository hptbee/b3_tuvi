# Wave 9 MDC-SUPCTX/1 (S1-S3) Release Evidence & Canonical Witness Handoff

**Status:** `INERT_EVIDENCE_HANDOFF_NO_REGISTRATION_NO_REVIEW_NO_RELEASE` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`)
**Source & Rights Locks:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`
**Authority Baseline Checked:** historical pre-`#859` pin (`PRE_859_V2_AUTHORITY_BASE=d539bf6e1f1c0464b448273265ad5457e93b8864`) vs live post-`#859` / merged `#854` authority (`V3_DOMAIN_AUTHORITY_BASE=57eee2073cd44fc8c19cfb8aad15f92f2804af3f`, `V3_DOMAIN_AUTHORITY_V2_BASE=048371b397227c5c585fb26be3c106e1a71eddd7`; `MDC-SUPCTX/1#SUP-EX1`, `#SUP-SOLO`, `#SUP-ZONE` active; `#SUP-XIANGSHENG` inactive)

---

## 1. Deliverable Inventory (Additive & Inert)

- Generator / Determinism Verifier: [`build-wave9-supctx-evidence.mjs`](./build-wave9-supctx-evidence.mjs)
- Canonical Evidence Artifact (`packageSha256=efc8e629ae562cacfbfcfd3c2587c2a0b699c74440617e919afe43f009264499`): [`wave9-supctx-evidence.v1.json`](./wave9-supctx-evidence.v1.json)
- Regression Suite: [`supportingWave9SupctxEvidence.test.mjs`](../../../../backend/test/supportingWave9SupctxEvidence.test.mjs)
- Frozen Batch & Registry Sources (unmodified): [`batch-a` (9)](../supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json), [`batch-b` (9)](../supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json), [`batch-m` (`:2`, `:3` only)](../supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json), [`supctx-prepared-cohorts.json`](../supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json), [`supctx-next-6-cohorts.json`](../supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json), [`wave13-prepared-cohorts.json`](../supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json), [`derived-juan2.txt`](../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt), [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json), [`supporting-star-release.v1.json`](../../../../backend/src/knowledge/stars/supporting-star-release.v1.json)

---

## 2. Scope & Overlap Verification (20 Cohorts / 19 Net-New Cells)

| Cohort Pool | Units | Distinct Cells | V3 Registry Overlap (`v3-release.v1.json`, 229 total: 218 released, 11 withheld) | Actionable Scope |
| --- | ---: | ---: | --- | --- |
| `batch-a-supctx-ready-1` | 9 | 9 | 0 collisions (9 brand-new unregistered cells) | Immediate candidate (`S1`–`S3`) |
| `batch-b-supctx-ready-2` | 9 | 9 | 0 collisions (9 brand-new unregistered cells) | Immediate candidate (`S1`–`S3`) |
| `batch-m-v3-sibling-successors` (`:2` vs `:3`) | 2 | 1 | `P2:loc_ton:dien_trach:1` (`v3u-UDI6bG9jX3RvbjpkaWVuX3RyYWNoOjE`, `withheld`); 0 released collisions | Mutually exclusive (`LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES`); select at most 1 |
| **Total Wave 9 Verified** | **20** | **19** | **0 released collisions; 1 withheld overlap (`loc_ton:dien_trach:1`)** | **Max 19 units / 19 cells selectable** |

- All 20 passages match `derived-juan2.txt` (`fileLfSha256=b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`, `75117` LF bytes) exact line text, line numbers, character/UTF-8 byte offsets, and `lfSpanSha256` across both Wave 5 batches and Wave 3/13 origin files.
- All 6 target host supporting stars (`da_la`, `huu_bat`, `loc_ton`, `ta_phu`, `van_khuc`, `van_xuong`) have `publication: "released"` in `supporting-star-release.v1.json`.
- All 20 `fieldSha256Map` editorial digests match (`canonicalJson` for `batch-a`/`batch-b` `paragraphs`, `join('\n')` for `batch-m` `paragraphs`). Mandatory `OD-H5` Phụ Mẫu opening notices are present on all 3 `phu_mau` cohorts (`huu_bat:phu_mau:1`, `loc_ton:phu_mau:1`, `ta_phu:phu_mau:1`). Precision notes (including legacy `"quy ước đề xuất"` phrasing in 13 `cautionVi` strings and `ta_phu:thien_di:1` `下人不足`) are logged for Anti 1 editorial awareness without altering frozen batch hashes.

---

## 3. Legacy `"gender": "nam"` Defect & 146 Canonical `ENGINE_CAST` Witnesses

1. **Legacy Witness Audit (42/42 invalid raw HTTP inputs):**
   Every existing control in `batch-a` (18), `batch-b` (20), and `batch-m` `:2/:3` (4) passes `gender: "nam"`. `validateChartInput` rejects `"nam"` (`ok: false`), whereas direct `calculateTuVi` calls compare `gender === 1` and silently evaluate `"nam"` as female (`-1`) Yin/Yang Đại Hạn & Hỏa/Linh polarity.
2. **4 `positive` Witnesses Flip Under Canonical `gender: 1`:**
   - `P2:huu_bat:tu_tuc:1.positive`: `MATCH` -> `EXCLUDED` (`SUP_EX1_ADVERSE_TAIL_IN_HOST`)
   - `P2:loc_ton:thien_di:1.positive`: `MATCH` -> `UNRESOLVED` (`HOI_OUTSIDE_HOST`)
   - `P2:ta_phu:phu_mau:1.positive`: `MATCH` -> `UNRESOLVED` (`OPPOSITE_ONLY`)
   - `P2:loc_ton:dien_trach:2.positive`: `MATCH` -> `UNRESOLVED` (`OPPOSITE_ONLY`)
3. **Canonical Replacement Coverage (`146` `gender: 1 / -1` witnesses, `100%` of reachable branches):**
   All `146` canonical witnesses in `wave9-supctx-evidence.v1.json` pass `validateChartInput` (`ok: true`), normalize via `normalizedChartCastOf`, fail closed to `UNRESOLVED` (`P2_DECISION_NOT_ACTIVE`) under pinned pre-`#859` authority `d539bf6e` (`146/146`), and match expected branch outcomes (`MATCH`, `NO_MATCH`, `EXCLUDED`, `UNRESOLVED`) under live post-`#859` / PR `#854` `MDC-SUPCTX/1` (`S1`–`S3`) authority `048371b3` (`146/146`).
4. **Exhaustive Geometric Impossibility Proofs (`tuviRules.mjs`):**
   - `loc_ton` vs `kinh_duong`/`da_la`: strictly `+1`/`-1 mod 12` over all 10 year stems (impossible in host/opposite/trine).
   - `van_xuong` vs `dia_khong`/`dia_kiep`: `dia_khong` strictly `+1 mod 12`; `dia_kiep` strictly odd mod 12 over all 144 `(anSaoMonth, hour)` pairs (impossible in host/opposite/trine).
   - `huu_bat` vs `dia_kiep`: `dia_kiep - huu_bat ≡ 3m + k + 2 (mod 12)` locks `dia_kiep` out of host/opposite for `phuc_duc` (`k=2`), `thien_di` (`k=6`), `tu_tuc` (`k=9`), and out of trine for `tat_ach` (`k=7`).

---

## 4. Anti 1 Patch Handoff (`variantA_exclusion19Cells` vs `variantB_adverseOnly19Cells`)

`wave9-supctx-evidence.v1.json` provides clean `batchSlices` carrying canonical `gender: 1 / -1` witnesses for:
- `conflictFree18NewCells` (`batch-a` 9 + `batch-b` 9): `preflightSupportingBatches` reports `validationOk: true`, `errors: []`, `conflicts: []`, `preflightValid: true`.
- `variantA_exclusion19Cells` (`18` + `P2:loc_ton:dien_trach:2` exclusion regime) and `variantB_adverseOnly19Cells` (`18` + `P2:loc_ton:dien_trach:3` `adverse_only` regime): `validationOk: true`, `errors: []`, `0` intra-batch conflicts, and only the single expected `V3_REGISTERED_WITHHELD_CELL_OVERLAP` notice against withheld `P2:loc_ton:dien_trach:1` (`declared supersedes`), which Anti 1 resolves by replacing `:1` when choosing **at most one** of Option A (`:2`) or Option B (`:3`).

---

## 5. Remaining `110` Prepared / Authored Units (`0` Additional Unlocks Under `S1`–`S3` Alone)

Across the `130`-unit Wave 8 handoff pool (`105` Wave 5 `batch-a..n` + `2` `batch-o` Q1b + `23` `batch-p1..p4`, documented in [`anti1-wave8-supporting-handoff.v1.json`](../supporting-wave8-handoff/anti1-wave8-supporting-handoff.v1.json)), removing the `20` Wave 9 cohorts leaves **`110` units** (`85` in `batch-c..n`, `2` in `batch-o-q1b`, `23` in `batch-p1..p4`). Exactly **`0`** of those `110` units unlock under `MDC-SUPCTX/1` (`S1`–`S3`) alone because every unit still requires unadopted decisions/contracts (`MDC-SUPSET/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-D7/1`, `OD-SUP-THAN-01#Q1b`, `OD-P3-COSTARS`, `OD-SUPBR-EXT-01`, `OD-SUP-J3-COMPOUND-PALACE-01`, `#SUP-XIANGSHENG`) or unresolved source-text leaves (`HAO_KY_IDENTITY`, `TAIL_VERB_*`, `ESSAY_BEFORE_J2_553_SCOPE`). The `10` unauthored cells in `batch-o` Group 2/3 (`dau_quan:quan_loc` temporal + `9` Tân Biên cells) remain metadata-only.
