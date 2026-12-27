# Phase 6D — A-44 / `MDC-D7/2` Temporal Research Packet

- **Status:** `INERT` | **Publication:** `WITHHELD` | **Editorial Release:** `WITHHELD`
- **Source Authentication:** `UNRESOLVED` | **Rights:** `UNRESOLVED` | **Expert Verified:** `false`
- **Claimed Released Delta:** `0` | **Scoring:** `NONE` | **Netting:** `false` | **Winner:** `null`
- **`datedEventProblemsCount`:** `0` | **Predictive Claims:** `false`

## Verified Classical Sources

- `w1_juan3_K.txt`, `w1_juan3_f79_C.txt`, `ziwei-quanshu-juan2-limits.txt`, `ziwei-quanshu-juan2-annual-stars.txt`, and `derived-juan2.txt` (`入限吉兇訣` `L525-552`, `L816`).

## 6 Non-Predictive Period-Trait Candidates (`TEMP-TRAIT-*`)

- `TEMP-TRAIT-HOA-LOC-LIMIT` (`favourable`, `scoring: NONE`, `predictiveClaim: false`)
- `TEMP-TRAIT-HOA-QUYEN-LIMIT` (`favourable`, `scoring: NONE`, `predictiveClaim: false`)
- `TEMP-TRAIT-HOA-KHOA-LIMIT` (`favourable`, `scoring: NONE`, `predictiveClaim: false`)
- `TEMP-TRAIT-HOA-KY-LIMIT` (`mixed`, `scoring: NONE`, `predictiveClaim: false`)
- `TEMP-TRAIT-DAI-TIEU-HAN-CYCLE` (`neutral`, `scoring: NONE`, `predictiveClaim: false`)
- `TEMP-TRAIT-TUAN-PHUC-DUC-LIMIT` (`mixed`, `scoring: NONE`, `predictiveClaim: false`)

## 4 Live Temporal Asymmetries

1. **TEMP-ASYM-1** (`backend/src/time/sharedTemporalDisplay.js:370-371 vs 945`): buildPublicSurfaceHoldSummary triggers VIEW_LEAP_MONTH_DAY_LE_15_HOLD when viewIsLeapMonth && viewLunarDay <= 15 (lines 370-371), while calendarGuardBase sets viewLeapMonthEffectOnYearPointer: "NOT_RELEVANT_TO_YEAR_POINTER" (line 945).
1. **TEMP-ASYM-2** (`backend/src/time/classicalMajor.js:59`): classicalMajor.js gates natal leapMonth with lunarDay < A.leapDayThreshold (strict <), whereas public surface holds use <= 15 and legacy/engine conventions split at >= 15.
1. **TEMP-ASYM-3** (`backend/src/time/sharedTemporalDisplay.js:367-369`): DV-4 research models distinguish natal leap days 1..14, while public surface holds collapse days 1..15 into LEAP_MONTH_DAY_LE_15_HOLD.
1. **TEMP-ASYM-4** (`backend/src/time/sharedTemporalDisplay.js:373-378`): year1984Disclosure.withinDivergenceSpan and e4bTetVsLapXuan trigger hard holds (CALENDAR_1984_UTC7_VS_UTC8_HOLD / E4B_TET_VS_LAP_XUAN_HOLD) rather than disclosure-only.

Full JSON packet: [`packet.v1.json`](./packet.v1.json).
