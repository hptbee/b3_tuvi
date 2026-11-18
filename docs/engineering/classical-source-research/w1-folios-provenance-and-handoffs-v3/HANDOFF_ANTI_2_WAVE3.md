# Wave-3 Anti 2 Handoff — Post-`#730` Wave-14 Exhaustion (`473`/`475`), Identity Audit (`79`/`33`/`49`), `99` `SOURCE_READY` & Layer-1 Guardrails (`d45c4f60`)

- **Package:** `w1-folios-provenance-and-handoffs-v3` | **Baseline commit:** `d45c4f6084b06377530c54aa7e767e743fd593df`
- **Audience:** **Anti 2** (Supporting-Star Contextual Coverage Post-Wave 14, Layer-1 Identity/Placement Verification, `1581 Tiệp Lãm`/VN Provenance & Guardrails)
- **Machine Payload:** [w1-wave3-folios-and-provenance-matrix.json](./w1-wave3-folios-and-provenance-matrix.json) (verified by [verify-w1-wave3-and-handoffs.mjs](../../../../scripts/research/verify-w1-wave3-and-handoffs.mjs))
- **Status Guard:** `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `editorialRelease: "WITHHELD"` · `expertVerified: false` · `modernCopyrightedTextExcluded: true` · `sourceFidelity: "NOT_REVIEWED"` · `traditionalValidation: "NONE"`.
- **Unmerged Wave-3 Sibling Packages (plain paths only; never relative links until merged):**
  - `docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/` (W3-PR1)
  - `docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/` (W3-PR2)
  - `docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/` (W3-PR3)

---

## 1. `#730` (`d45c4f60`) Reconciliations (`DRIFT-02`, `DRIFT-03`, `REC-TB-01..03`, `REC-README-01` -> `RESOLVED_IN_PR_730`)

1. **`DRIFT-02` & `DRIFT-03` (`RESOLVED_IN_PR_730`):**
   - `#730` updated [contextual-wave-13/census.mjs](../../supporting-campaign/contextual-wave-13/census.mjs#L16-L100) to dynamically count **`49` unique `unitId`s across `47` distinct cells** across all `7` cohort packets (`supctx` `13/12`, `supctx-next-6` `6/6`, `supbr` `7/7`, `supgrp` `4/4`, `supset` `17/17`, `wave4` `0/0` quarantined `co_than`, `supporting-wave13-prepared-cohorts` `2/2`) and reconciled `CURRENT_STATUS.md`, [supporting-campaign/README.md](../../supporting-campaign/README.md), [contextual-wave-13/COVERAGE_REPORT.md](../../supporting-campaign/contextual-wave-13/COVERAGE_REPORT.md#L9-L10), and [verify-w1-wave2-and-handoffs.mjs](../../../../scripts/research/verify-w1-wave2-and-handoffs.mjs).
   - Live post-`#728`/`#729` V3 supporting contextual counts are tracked in [contextual-wave-14/COVERAGE_REPORT.md](../../supporting-campaign/contextual-wave-14/COVERAGE_REPORT.md#L11) (**`15 RELEASED` in `14` cells**, **`1 WITHHELD`** `P2:loc_ton:dien_trach:1` `HOLD_DO_NOT_SUBMIT`), while Wave-13 `COVERAGE_REPORT.md:10` preserves the pre-`#728` Wave-13 snapshot explicitly.
2. **`REC-TB-01/02/03`, `REC-README-01` & Wave-4 Link (`RESOLVED_IN_PR_730`):**
   - [toyo-bunko-jielan-research-v2/sources.json](../../release-preparation/toyo-bunko-jielan-research-v2/sources.json#L8-L32) reconciles `REC-TB-01..03` (`ABSENT_IN_CHEN_2021_TABLE_ROWS_3_4`, `VII-3-157` `鈔本` `不分卷` `1冊` `hasImage: false`, `REC-TB-03` open archival gaps), [evidence-candidates-and-handoffs-v1/README.md](../evidence-candidates-and-handoffs-v1/README.md#L34) fixes `REC-README-01`, and [supporting-toan-thu-wave4-prepared/README.md](../../release-preparation/supporting-toan-thu-wave4-prepared/README.md#L4) removes the broken link so full-repo `check-doc-links.mjs` exits `0`.
3. **Preserved Wave-13 Baseline & Zero-Collision Guarantee:** Maintains `473/948` `SOURCE_RESEARCHED` (`-2` P0 retractions `hoa_cai:no_boc`, `hong_loan:no_boc`; `+5` `B_CLASSICAL_PR722_INTEGRATION` in [w1_juan4_restorations_wave13.txt](../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt); `+4` `C_TAN_BIEN_GROUP_SCAN`), `359` `BLOCKED_WITH_EVIDENCE`, `99` `SOURCE_READY`, `475` `NO_SOURCE`, and **`0` ID collisions** across `83` `#722` `RF-*` IDs, `49` prepared `P2:*` cohorts, and `213` V3 candidates.

---

## 2. `99` `SOURCE_READY` & `49` Prepared Cohorts Decomposition by `MDC-SUP*`

- **Zero New Host-Only Yield:** Among all `99` `SOURCE_READY` unregistered cells and all `49` prepared cohorts, **`0`** new units qualify as contract-free host-only cells (`P2:da_la:tat_ach:1`, `P2:hoa_tinh:phuc_duc:1`, `P2:dia_kiep:menh:2` were already released in `#728`).
- **`49` Prepared Cohorts (`47` Distinct Cells = `41` `SOURCE_READY` + `4` `SUPGRP` `BLOCKED_WITH_EVIDENCE` + `2` `REGISTERED_WITHHELD`):**
  - Contract prerequisites ([supSet.js](../../../../backend/src/knowledge/semantics/domainContracts/supSet.js#L53-L57)): `MDC-SUPSET/1` depends on `MDC-SUPCTX/1#SUP-ZONE`, so adopting `MDC-SUPSET/1` alone yields `0/49` unlocks.
  - Cumulative positive-match unlock curve across adopted contracts:
    - `[]` -> `0/49` cohorts (`0` cells)
    - `[MDC-SUPBR/1]` -> `3/49` (`3` cells, `3` `SOURCE_READY`)
    - `[MDC-SUPGRP/1]` -> `4/49` (`4` cells, `0` `SOURCE_READY` — all `4` are `BLOCKED_WITH_EVIDENCE` `thien_khoc/thien_hu` × `menh/phu_mau`)
    - `[MDC-SUPCTX/1]` -> `20/49` (`19` cells, `18` `SOURCE_READY`; unlocks Wave-13 `P2:loc_ton:thien_di:1`)
    - `[MDC-SUPCTX/1, MDC-SUPBR/1]` -> `28/49` (`27` cells, `26` `SOURCE_READY`; unlocks Wave-13 `P2:van_khuc:phu_mau:1`)
    - `[MDC-SUPCTX/1, MDC-SUPBR/1, MDC-SUPSET/1]` -> `45` gate-unlocked cohorts (`43` cells), `39` positive-match (`37` cells, `36` `SOURCE_READY`, `5` extra-unresolved fail-closed)
    - All `4` (`+ MDC-SUPGRP/1`) -> `49` gate-unlocked (`47` cells), `43` positive-match (`41` cells, `36` `SOURCE_READY`)
- **`58` Unprepared `SOURCE_READY` Cells (`99 - 41 = 58`):**
  - **`5` immediately actionable under staged triple (`MDC-SUPBR/1 + MDC-SUPCTX/1 + MDC-SUPSET/1`):** `kinh_duong:thien_di`, `da_la:phuc_duc`, `da_la:no_boc`, `da_la:thien_di`, `van_khuc:tat_ach`.
  - **`53` blocked beyond staged `MDC-SUP*`:** `26` non-`J2` brightness profile gaps, `8` unsupported verb/token, `6` `OD-SUP-THAN-01 Q1` + `5` `Q2`, `5` `hao_ky` / co-star, `2` pre-553 Mệnh essays, `1` temporal + undefined set.

---

## 3. Wave-14 `475` `NO_SOURCE` Exhaustion Disproof Ledger (`27`-Cell Gap to `500/948`)

Both Wave-3 independent scan (`32` committed `W1` & Q&A files -> `0` clean standalone closures, `4` bounded leads) and **`#730` Wave-14 exhaustion audit** ([contextual-wave-14](../../supporting-campaign/contextual-wave-14/README.md), [wave14-blocker-and-exhaustion-audit.json](../../supporting-campaign/contextual-wave-14/wave14-blocker-and-exhaustion-audit.json), [phutinh-sources-wave14](../../../knowledge/research/phutinh-sources-wave14/README.md)) independently confirm `473/948` as the verified non-fabricated ceiling (`wave14AddedResearched: 0`, `corpusExhaustedAtCurrentBaseline: true`):

- **Exhausted `475` `NO_SOURCE` by Wave-14 Coverage Pools & Structural Partition:**
  - Wave-14 exhaustion pools (`15 + 52 + 324 + 84 = 475`): `nearComplete_1_2: 15`, `mediumPool_3_6: 52`, `remainingPool_7_11: 324`, `zeroCoverage_12: 84` (`7` unattested stars: `duong_phu`, `long_duc`, `nguyet_duc`, `thien_tai`, `thien_tho`, `thien_tru`, `van_tinh`).
  - Structural partition (`2 + 20 + 1 + 63 + 84 + 305 = 475`): `2` P0 retractions (`hoa_cai:no_boc`, `hong_loan:no_boc`), `20` unreachable natal fixed-seat cells (`thien_thuong`/`thien_su` outside fixed seats), `1` fixed-seat placement/clamping cell (`thien_thuong:no_boc` at [w1_tongyuan_H.txt](../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt#L24-L25)), `63` homonym/silence-guarded Priority-3 cells, `84` `0/12` stars, `305` partially researched stars' unattested palaces.
- **Wave-14 Exhaustion Disproof Ledger (`Agent I` PASS):** `27` *Tân Biên* Ch 3/11/16–23 near-misses + `12` Ch 4–15/Part III trap disproofs (`48` PDF span hashes verified across `277 pp.`) + `27` classical repo LF-SHA-256 spans + **`20` invalidated `RF-P3-non31` tuples** (`w1_tongyuan_H.txt#L78` names solely `四殺` [`Kình/Đà/Hỏa/Linh`], NOT minor supporting stars -> `validNewClosures: 0`) + **`13` scope-gated / temporal leads** (`OPEN:SAN_GONG_PALACE_REFERENT` `玄媼三宮`, `OPEN:FIXED_SEAT_INFERENCE_AND_AC_YAO_SET` `thien_thuong:no_boc`, `BLOCKED_D7_TEMPORAL_SCOPE` `鬥君`/`飛天三殺`).
- **Actionable path:** Do not fabricate cells from committed `W1`/Q&A/Ch-3/11/16–23 fragments. Advancing past `473/948` requires domain rulings on `OPEN:SAN_GONG_PALACE_REFERENT` / `OPEN:FIXED_SEAT_INFERENCE_AND_AC_YAO_SET` / `MDC-D7/1` or newly authenticated public-domain Ming woodblocks / un-transcribed primary `NAJ W1` plates (never Class D / CC BY-NC-SA sources).

---

## 4. Layer-1 `#727` + `#730` Identity/Placement Audit, *Tiệp Lãm*/VN Provenance & Quarantines

- **Layer-1 `#727` & `#730` [supporting-identity-placement-audit-v1](../../supporting-campaign/supporting-identity-placement-audit-v1/README.md):**
  - Extends `#727` [vn-tam-hop-foundation-audit-v1](../../supporting-campaign/vn-tam-hop-foundation-audit-v1/README.md) (`100%` Layer-1 coordinate parity across `150` `(cucId, day)` states, `36/40` `tuHoaMap` unanimous, `60/360` `Thiên Quý` days `{2,8,14,20,26}`, `15` deliberate VN divergences; `3/10` wired in [schoolProfile.js](../../../../backend/src/engine/schoolProfile.js#L6-L48) + [tuviRules.mjs](../../../../backend/src/engine/tuviRules.mjs#L221-L274) vs `7/10` descriptive metadata).
  - `#730` audits all **`79/79`** canonical supporting identities (`68` archived comparison, `11` written-rule only, `53` executable oracle scope, `14` leap-sensitive supporting stars, `6` shared twin digests, `supGrp` `0` impossible Tam Hợp pairs across `8,640 + 4,320` casts, `Hỏa/Linh` `168/288` per-star / `48/288` joint, `starStatus.json` vs `supBr.js` `3/12` match / `9/12` diff on `van_khuc`), **`33` classified cross-school discrepancies** (`9 BUG`, `5 W1_WOODBLOCK_ERRATUM`, `13 DELIBERATE_VN_DEFAULT`, `6 SCHOOL_VARIANT`), and **`49` real-chart `ENGINE_CAST` controls** (`vnTamHopDefaultPreserved: true`).
- **New Wave-3 `NAJ W1` & *Tiệp Lãm* / VN Provenance Constraints:**
  - `1581 Tiệp Lãm` `12865_P_1655225484638.jpg` (`10×22`), `4096` (`○安恩光天貴訣`, `○安天才天壽台輔封誥訣`), and `4912` (`地空` + `○安天空訣` TOC) vs `NAJ W1 v1_f0074–0083` (`0` hits) confirm structural non-identity between 1581 *Jielan* and `NAJ W1` (`v2_f0029 R c3` also flags `魁鈴` typo in `卷之四` `父母`).
  - Keep **Nguyễn Phát Lộc** (*Tử Vi Hàm Số* & *Tử Vi Tổng Hợp*) strictly distinct from **Nguyễn Mạnh Bảo** (*Tử-vi bổ-túc* 1958, `LCCN 90147980`, `rightsCode: "ic"`), keep Toyo Bunko `VII-3-157` (`106001887`) as unimaged `鈔本` under `無〈序〉`, and never cite `V1/V2` (Vũ Tài Lục) as independent Chinese evidence.
- **Zero-Tolerance Quarantines (`GR-01..GR-05` + `XIAOER_I_72_75_PLUS_GR_07` + `Class D` IP):**
  - `天空` in *Toàn Thư* = `dia_khong` (never `thien_khong`); `兩重華蓋` ≠ `hoa_cai`; `武曲寡宿` ≠ `qua_tu`; `台輔/三台/八座` office/6-palace terms ≠ `thai_phu/tam_thai/bat_toa`; `an_quang/thien_quy` Chinese *Toàn Thư* silence (`0` hits); preserve `hoa_cai:no_boc` & `hong_loan:no_boc` P0 retractions + `I:72–75` `tieu_hao` omission; exclude all Master Ni `CC BY-NC-SA 4.0` commentary directories, unverified `0/75` classics data, pre-generated chart archives, commercial transcription portals, and the `2016` `ISBN 978-988-8317-12-7` editorial apparatus.
