# Supporting-Star Wave 21 — External Classical Primary Source Acquisition & Expansion

> **GOVERNANCE LOCK (FAIL-CLOSED):** `status: "INERT"`, `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.

- **Schema:** `b3.supporting-wave21-external-classical-acquisition/1`
- **Canonical `packageSha256`:** `cb9963fc89d96c086c5f99de8f3a69c6d697d5e0a2dddd6b30bd8294defe18a0`
- **Pinned Wave 19 `packageSha256`:** `15015adb19e322ada13acc4e75c14695de085b11b9521660340f8272283bf22f`
- **Pinned Wave 20 `packageSha256`:** `f004efa95f523a19c67301e41d8e2919d85d65fa8e8bd64e8223098f8b6a1d93`
- **Acquired Classical-Passage-Backed Records:** **28**
  - **23 net-new structured-pipeline cells** (`19` new `NO_SOURCE` entries + `4` upgraded from `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE`)
  - **5 `SOURCE_REVIEW_RESOLUTION` non-barred primary-source alternatives** for already-`RELEASED` Tân Biên-attributed V3 cells (`OD-SRC-TB-01`)
  - **1 barred locator-only candidate excluded during audit:** `thien_khoi:tat_ach` (`BARRED_KV_POINT4_OD_SUP_KV_01` — Ming/Qing variant `痼疾烟霞 / 痼疾尤多` barred by `OD-SUP-KV-01` Point 4 until Ming woodblock plate is verified)
- **Structured Pipeline Expansion:** **316 -> 339 / 948**
  - `NO_SOURCE`: **439 -> 420** (minus `19`)
  - `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE`: **39 -> 35** (minus `4`; `34` exhausted + `1` barred `OD-SUP-KV-01` Point 4)
- **Distinct Classical Passages:** **25** total (`24` newly discovered in Wave 21 + `1` reused from Wave 20 `卷三·論大小限` `破財` clause for `dia_vong:tai_bach` and `thien_la:tai_bach`)
- **Zero Overlap:** `overlapWithWave20Count: 0`, `overlapWithLedger241InPipelineExpansionCount: 0`, `overlapWithBarredOrQuarantinedCount: 0` (preserves `OD-SRC-TB-01`, `OD-SUP-KV-01` Points 2 & 4, and quarantined cells)
- **Live Witness Verification:** **28/28** positive & negative `ENGINE_CAST` witnesses verified via `castLocalChart`
- **Additional Mathematical Reachability Finding:** Identified **20** natally fixed-seat unreachable cells (`thien_thuong` outside `no_boc`/`menh` ×10; `thien_su` outside `tat_ach`/`menh` ×10) for Anti 1's next canonical 948-cell census revision.

## External Sources Investigated

| Source ID | Title | Edition / Provenance | School Attribution | Records |
| --- | --- | --- | --- | ---: |
| `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 《紫微斗數》（萬曆續道藏本） | 明·萬曆三十五年（1607）刻本（維基文庫 `revid=11135824` / `ctext.org`） | `WANLI_XU_DAOZANG_SHIBA_FEIXING_1607` | 19 |
| `EXT_ZWDSS_QUANSHU_JUAN1` | 《紫微斗數全書》 | 清刻本卷一（維基文庫 `revid=13706661`） | `CLASSICAL_ZWDSS_QUANSHU_NANBEIDOU` | 2 |
| `EXT_ZWDSS_QUANSHU_JUAN2` | 《紫微斗數全書》 | 清刻本卷二（維基文庫 `revid=1963110`） | `CLASSICAL_ZWDSS_QUANSHU_NANBEIDOU` | 2 |
| `EXT_ZWDSS_QUANSHU_JUAN3` | 《紫微斗數全書》 | 清刻本卷三（維基文庫 `revid=2268626`） | `CLASSICAL_ZWDSS_QUANSHU_NANBEIDOU` | 5 |

Two Archive.org scanned editions (`ia:20260506_20260506_1217` 明代南陽堂刊本七卷 and `ia:20210924_20210924_0431` 南北山人本) were inspected and **excluded from automated extraction** (`EXCLUDED_GARBLED_OCR_REQUIRES_VISUAL_PLATE_VERIFICATION`) because their DjVu OCR layers contain severe noise and require visual woodblock plate transcription.

## Acquired Records Summary (28)

| # | Cell | Action | Source ID | Passage ID | Scope |
| ---: | --- | --- | --- | --- | --- |
| 1 | `bat_toa:phu_the` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_01` | `NATAL_PALACE_SEAT_WITH_LIMIT_CLAUSE_AND_SCHOOL_PLACEMENT_VARIANT` |
| 2 | `dia_vong:tai_bach` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_ZWDSS_QUANSHU_JUAN3` | `W21_PASSAGE_02` (reused W20) | `LIMIT_OR_ANNUAL_TRANSIT_AT_XU` |
| 3 | `dieu_khach:phu_mau` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_03` | `ANNUAL_SANG_DIAO_CONFLUENCE_AT_YOU` |
| 4 | `dieu_khach:tat_ach` | `UPGRADE_FROM_SOURCE_LOCATOR_ONLY` | `EXT_ZWDSS_QUANSHU_JUAN1` | `W21_PASSAGE_04` | `TEMPORAL_LIMIT_OR_ANNUAL_TRANSIT` |
| 5 | `hong_loan:tu_tuc` | `UPGRADE_FROM_SOURCE_LOCATOR_ONLY` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_05` | `NATAL_PALACE_WITH_COSTAR_AND_SCHOOL_CONDITION` |
| 6 | `kiep_sat:menh` | `SOURCE_REVIEW_RESOLUTION` | `EXT_ZWDSS_QUANSHU_JUAN2` | `W21_PASSAGE_06` | `NATAL_COSTAR_CONDITION` |
| 7 | `kiep_sat:tat_ach` | `SOURCE_REVIEW_RESOLUTION` | `EXT_ZWDSS_QUANSHU_JUAN2` | `W21_PASSAGE_07` | `NATAL_PALACE_WITH_COSTAR_CONDITION` |
| 8 | `tam_thai:phu_the` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_01` | `NATAL_PALACE_SEAT_WITH_LIMIT_CLAUSE_AND_SCHOOL_PLACEMENT_VARIANT` |
| 9 | `tang_mon:tat_ach` | `UPGRADE_FROM_SOURCE_LOCATOR_ONLY` | `EXT_ZWDSS_QUANSHU_JUAN1` | `W21_PASSAGE_04` | `TEMPORAL_LIMIT_OR_ANNUAL_TRANSIT` |
| 10 | `thai_tue:menh` | `SOURCE_REVIEW_RESOLUTION` | `EXT_ZWDSS_QUANSHU_JUAN3` | `W21_PASSAGE_08` | `TEMPORAL_ANNUAL_TRANSIT` |
| 11 | `thai_tue:tat_ach` | `UPGRADE_FROM_SOURCE_LOCATOR_ONLY` | `EXT_ZWDSS_QUANSHU_JUAN3` | `W21_PASSAGE_09` | `TEMPORAL_LIMIT_OR_ANNUAL_TRANSIT` |
| 12 | `thien_dieu:phu_mau` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_10` | `NATAL_SHIBA_FEIXING_PALACE_SEAT` |
| 13 | `thien_dieu:thien_di` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_11` | `NATAL_SHIBA_FEIXING_PALACE_SEAT` |
| 14 | `thien_khoc:huynh_de` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_12` | `NATAL_SHIBA_FEIXING_PALACE_SEAT` |
| 15 | `thien_khoc:phu_the` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_13` | `NATAL_SHIBA_FEIXING_PALACE_SEAT` |
| 16 | `thien_khoc:thien_di` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_14` | `NATAL_SHIBA_FEIXING_PALACE_SEAT` |
| 17 | `thien_khong:dien_trach` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_15` | `NATAL_SHIBA_FEIXING_PALACE_SEAT` |
| 18 | `thien_khong:menh` | `SOURCE_REVIEW_RESOLUTION` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_16` | `NATAL_SEAT_SHIBA_FEIXING_YEAR_BASED` |
| 19 | `thien_khong:phu_the` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_17` | `NATAL_SHIBA_FEIXING_PALACE_SEAT` |
| 20 | `thien_khong:thien_di` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_18` | `NATAL_SHIBA_FEIXING_PALACE_SEAT` |
| 21 | `thien_la:tai_bach` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_ZWDSS_QUANSHU_JUAN3` | `W21_PASSAGE_02` (reused W20) | `LIMIT_OR_ANNUAL_TRANSIT_AT_CHEN` |
| 22 | `thien_phuc:phu_the` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_19` | `NATAL_PALACE_SEAT` |
| 23 | `thien_phuc:tai_bach` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_20` | `NATAL_PALACE_SEAT` |
| 24 | `thien_tho:menh` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_21` | `NATAL_PALACE_SEAT` |
| 25 | `thien_tho:phu_the` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_22` | `NATAL_PALACE_SEAT` |
| 26 | `thien_tho:quan_loc` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_23` | `NATAL_PALACE_SEAT` |
| 27 | `thien_tho:tu_tuc` | `NEW_ENTRY_FROM_NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | `W21_PASSAGE_24` | `NATAL_PALACE_SEAT` |
| 28 | `tuong_quan:menh` | `SOURCE_REVIEW_RESOLUTION` | `EXT_ZWDSS_QUANSHU_JUAN3` | `W21_PASSAGE_25` | `NATAL_COSTAR_AND_BRANCH_CONDITION` |

## Anti 1 Handoff (5-Point Contract)

1. **Source & Target:** Anti 2 (`Knowledge Production`) -> Anti 1 (`Release Commander`), Wave 21 Supporting Classical Acquisition (`anti2/wave21-supporting-classical-acquisition`).
2. **Scope & Stage:** Read-only additive delta manifest (`supporting-wave21-external-classical-acquisition.v1.json`, `README.md`, `verify.mjs`, `backend/test/anti2Wave21SupportingAcquisition.test.mjs`). Strictly `INERT` / `WITHHELD`, `claimedReleasedDelta: 0`.
3. **Evidence & Verification:** `28/28` records backed by verbatim Wikisource `revid`-pinned classical passages and `28/28` positive/negative `ENGINE_CAST` witnesses (`verify.mjs --check` + `node --test`). Unrun checks: human paleographic woodblock transcription of `ia:20260506_20260506_1217`, legal rights sign-off, and editorial review (`b3-release-policy/3`).
4. **Remaining Blockers & Owner Decisions:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `GATE-RIGHTS-WIKISOURCE-02`, `OD-SUP-KV-01` Point 4 (`thien_khoi:tat_ach` barred pending Ming plate verification), `MDC-D7/1` for temporal records (`dia_vong`, `thien_la`, `tang_mon`, `dieu_khach`, `thai_tue`), and school reconciliation for the 19 `WANLI_XU_DAOZANG_SHIBA_FEIXING_1607` records (`Wave 21 SchoolMapping` PR #970).
5. **Next Implementation Task:** Integrate these 23 net-new cells (`316 -> 339/948`) and 20 newly flagged fixed-seat unreachable `thien_thuong`/`thien_su` cells into the next canonical 948-cell census successor after PR #963 merges, and evaluate the 5 `SOURCE_REVIEW_RESOLUTION` non-barred primary backups for `OD-SRC-TB-01` V3 cells.

## Verification

```bash
node docs/engineering/release-preparation/supporting-wave21-external-classical-acquisition/verify.mjs --check
node --test backend/test/anti2Wave21SupportingAcquisition.test.mjs backend/test/supportingWave20ExternalAcquisition.test.mjs backend/test/supportingWave19Canonical948Census.test.mjs
```
