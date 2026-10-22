# Progress report: Calendar V4 product standardisation and classical Đại hạn V1 (2026-10-23)

**Base:** `main` at `433fdfc`, with the branch later re-merged with the current `main`. This work is in PR #164 from `claude/calendar-v4-daihan`. It builds on #162 (calendar evidence V3), which merged during the sprint.

**Owner decisions:** [OD_CALENDAR_V4_DECISION_RECORD](../OD_CALENDAR_V4_DECISION_RECORD.md). **Plan:** [CALENDAR_V4_DAIHAN_PLAN](../CALENDAR_V4_DAIHAN_PLAN.md).

**What does not change:** no frontend file, `lunar.js`, `tuviRules.mjs`, Tứ Hóa, `RECORD_GRANTS` (still empty) or the 14 withheld claims. There is no public interpretation.

## Calendar V4 (owner-approved default change)

| Item | Result |
| --- | --- |
| Supported birth range | 1960-01-01..2199-12-31. Dates outside it return `400 { code: 'DATE_OUT_OF_SUPPORTED_RANGE' }` on `/charts/generate` and `/analyze`, and the same code in the `/ask` failure. |
| Default convention | `b3-vietnamese-utc7/v1`: the legacy converter plus a generated, sha-checked override table (`backend/src/calendar/b3Calendar.js`). `lunar.js` is unchanged and not relabelled. |
| Changed dates vs legacy | **4 decided spans, 120 days, all before 1968**: 1961-05-14..06-12, 1964-10-05..11-03, 1965-02-01..03-02 (Tết 1965, so the lunar year changes) and 1967-12-01..12-30. **1 flagged best-estimate span**: 2054-05-07..06-05 (DE441 puts the new moon 28 s after midnight). Nothing else in 1960–2199. |
| Boundary uncertainty | 1,139 days in 37 spans carry `certainty: BOUNDARY_UNCERTAIN`. All are near-midnight new moons; principal terms move no date. The lunar year can change on 4 of these days (2117-02-01, 2175-01-22, 2179-02-06, 2199-01-26). The flag uses a conservative 10-minute margin after 2025; a DE441 ΔT-3σ margin would flag 539 days. |
| Public response | Additive `calendar: { convention, certainty, reason }` on chart and analyze responses. No research locator. |
| Internal time modules | View dates go through the convention, with range 1960–2199. The historical meridian windows were removed from runtime (OD-CAL-04) and kept as research (`legacyConverterEvidence.js`, OD-CAL-03). |

### Chart impact on the 120 decided days

These figures are observed results, not estimates. Each date was cast for 12 hour branches × 2 genders, giving 2,880 cases.

| Measure | Cases |
| --- | ---: |
| Any star placement changed | 2,880 (60,174 stars moved) |
| Mệnh / Thân changed | 96 / 96 |
| Cục changed | 56 |
| Year stem changed (1965 span only) | 24 |
| Tứ Hóa changed | 2,646 |
| Internal claim eligibility changed | 2,186 |

The 1984–1995 cohort is unchanged (applicability sha `f6ba17c8…`). No cohort input falls on a changed or flagged date; that is the measured evidence, since the cohort script uses the converter directly. Details are in [CALENDAR_V4_COMPATIBILITY](../../engineering/calendar/CALENDAR_V4_COMPATIBILITY.md).

### Independent evidence

| Source | Level | Notes |
| --- | --- | --- |
| JPL DE441 | PUBLISHED_ASTRONOMY | Every new moon and principal term 1959–2200. ΔT is observed up to 2025 and predicted after. All 87,120 decided days match. |
| Vietnamese government Tết notices, 2011–2022 | PUBLISHED_REFERENCE | 24 statements. |
| News reports | PUBLISHED_SECONDARY | |
| Worker A's expected list | Second derivation | Different code; the same convention rules. |

The UTC+7 values for 1960–1967 are a B3 convention computed from published astronomy, not Vietnam's historical civil calendar.

## Classical Đại hạn V1 (internal, opt-in)

**Research** ([CLASSICAL_DAI_HAN_V1](../../engineering/time/CLASSICAL_DAI_HAN_V1.md)):
- **Stated directly in the text:** the first palace is Phụ Mẫu when counting forward and Huynh Đệ when counting backward, not Mệnh (Ming `w1_juan3_K` L77-79; Qing ws2 L78-80). Direction is forward for 陽男 and 陰女 and backward for 陰男 and 陽女. A leap-month birth is placed as the next month.
- **Implied, not stated:** the start age equals the Cục number, from the Ming volume-6 example charts (start ages 43 and 75). This is a single AI read and needs a human check of frames 103 R/L. Ten years per palace, nominal age, and stem-based yin/yang are also implied; branch gives the same answer.
- **Modern practice only, not implemented:** the decade stem and the decade Tứ Hóa.
- **Relation to the modern rule:** the classical palace for period k equals the modern palace for period k+1.

**Implementation:**
- `backend/src/time/classicalMajor.js` and `knowledge/classicalMajorBinding.js`, profile `quanshu-classical-major-v1`.
- In the internal time context, `dai_han_classical` runs only on explicit request and never mixes with the modern profile.
- It fails closed:
  - a natal leap-month birth on lunar day <15 is refused (the classical rule conflicts with the engine's day-15 split);
  - a boundary-uncertain natal date returns UNRESOLVED;
  - the start age carries `START_AGE_FROM_UNVERIFIED_AI_READ`.
- **Tests:** 180 independent golden cases plus a metamorphic relation over all Mệnh, Cục, stem, sex and age combinations.
- Not public.

## Review

All reviews are AI reviews (Opus), not human approval.

**Domain review:** no CRITICAL or HIGH findings.
- Its 3 MEDIUM findings are resolved:
  - **2054:** the convention now returns the best astronomical estimate there (Lead ruling).
  - **Natal certainty:** the time context now applies it.
  - **Source gate for Đại hạn:** implied components are allowed internally, with an explicit unverified-start-age flag.
- Its LOW findings are fixed or documented.

**Engineering review:** no CRITICAL findings.
- **HIGH:** a test was red after the capability wiring; fixed.
- **MEDIUM:**
  - Stale docs: fixed.
  - The public time overlay is not gated by the certainty flag: documented in the contract, and gating would be a separate contract change.
  - The natal calendar-consistency check: fixed.
- Its LOW test gaps are fixed.

## Remaining

- **Human check:** confirm the Ming volume-6 readings (frames 103 R/L; the 項濟川 anomaly) before classical Đại hạn leaves internal use.
- **Owner:** whether the public time overlay should be gated by the certainty flag; whether to tighten the post-2025 margin to DE441 ΔT-3σ, which unflags 600 days and changes no value.
- **Codex:** the frontend range (still 1200..2199 in the form), the error code and the certainty notice (FRONTEND_API_HANDOFF §7).
- **Next priorities (OD-CAL-05):** classical Tiểu hạn, then Lưu niên, then source-backed interpretation.
