# Supporting Wave 13 — Prepared Immediately Actionable `SOURCE_READY` Cohorts

- **Status:** `NOT_REGISTERED` / `PENDING_SUPCTX_AND_SUPBR_ADOPTION`
- **Schema:** `b3.supporting-wave13-prepared-cohorts/1` ([wave13-prepared-cohorts.json](wave13-prepared-cohorts.json))
- **Count:** **2** cohorts (`P2:loc_ton:thien_di:1`, `P2:van_khuc:phu_mau:1`), surfaced as the two non-SUPSET immediately actionable Wave 3 `SOURCE_READY` cells in [Wave 12 Blocker & Semantic Audit](../../supporting-campaign/contextual-wave-12/blocker-and-semantic-audit.json).
- **Contract Dependencies:** `MDC-SUPCTX/1` (`SUP-EX1`, `SUP-ZONE`, `SUP-SOLO`) and `MDC-SUPBR/1` (`SUP-BR`), both `DRAFT_PENDING_LEAD_SELECTION` / `INERT` on `AUTHORITY_V2`.
- **Frozen Research & Release Integrity:** Zero edits to `v3-release.v1.json`, `ai-release-ledger.json`, `frozen-research-manifest.json`, or frozen Wave 2/3 research bundles.

## 1. Cohort Summary

1. **`P2:loc_ton:thien_di:1`** ([derived-juan2.txt#L706](../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt#L706))
   - **Clause:** `祿存出外衣祿遂心，會羊陀火鈴空劫與人多不足意。` (`MIXED`, `TRAVEL` / `WEALTH`).
   - **Scope cleanup:** Standalone `J2:706` cohort, excluding `J3:510` ([derived-juan3.txt#L510](../../../knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt#L510): `祿存子午位遷移身命逢之利祿宜`), which sits outside `MDC-SUPCTX/1` (`J2:553–847`) and carries unresolved `THAN_SCOPE_MENH_COMMA_THAN`, `BRANCH_TERM`, and `J3_LOCATOR_SUPPORT` blockers.
   - **Gates:** `MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPCTX/1#SUP-ZONE`.
   - **Predicate:** `star_present(thien_di, loc_ton)` + `supctx_zone_tail(verb: "hoi", tailStars: [kinh_duong, da_la, hoa_tinh, linh_tinh, dia_khong, dia_kiep])`.
   - **`ENGINE_CAST` controls (4):** `positive` (`MATCH`), `negative` (`NO_MATCH`), `exclusion` (`EXCLUDED`), `tamPhuongUnresolved` (`UNRESOLVED` — `HOI_OUTSIDE_HOST`).

2. **`P2:van_khuc:phu_mau:1`** ([derived-juan2.txt#L837](../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt#L837))
   - **Clause:** `文曲獨守入廟無刑，加羊陀火鈴空劫父母俱不周全。` (`MIXED`, `KIN`).
   - **Gates:** Dual-gated `MDC-SUPBR/1#SUP-BR` + `MDC-SUPCTX/1#SUP-SOLO`, `MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPCTX/1#SUP-ZONE`.
   - **Predicate:** `star_present(phu_mau, van_khuc)` + `brightness(van_khuc, ["入廟"])` + `supctx_zone_tail(verb: "gia", tailStars: [kinh_duong, da_la, hoa_tinh, linh_tinh, dia_khong, dia_kiep])` + `supctx_solo(van_khuc)` (`supctx_zone_tail` precedes `supctx_solo` per S3(iii) so S1 host exclusion takes precedence over `OTHER_MINOR_PRESENT`).
   - **Section Notice:** Includes mandatory `OD-H5-SCOPE-01` `phu_mau` companion notice (`J2:818` P-D) verbatim in `relationNoticeVi`.
   - **`ENGINE_CAST` controls (5):** `positive` (`MATCH`), `negative` (`NO_MATCH`), `notSoloNegative` (`NO_MATCH`), `nonMieuNegative` (`NO_MATCH`), `exclusion` (`EXCLUDED`).

## 2. Verification

- Verified via [supportingWave13Cohorts.test.mjs](../../../../backend/test/supportingWave13Cohorts.test.mjs):
  - Fails closed (`UNRESOLVED`) across all 9 controls under live `AUTHORITY_V2`.
  - Clean 8-field Vietnamese `editorial` with zero Han characters, zero internal contract/line codes, zero Rule G `personalPredictionHits`, and `sectionNoticeProblem === null` for `phu_mau`.
  - Matches all 9 real `normalizedChartCastOf` controls and partial-gate `UNRESOLVED` checks under simulated `MDC-SUPCTX/1` + `MDC-SUPBR/1`.
