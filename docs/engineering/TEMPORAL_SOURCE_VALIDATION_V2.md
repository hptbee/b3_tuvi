# Temporal source validation V2: annual Thái Tuế pointer and calendar

Sprint "Domain Expansion & Time Analysis V2", Worker C. Branch `claude/dt2-temporal-validation`, from `origin/claude/domain-time-v2` 0b2c259. Plan: [DOMAIN_TIME_V2_PLAN](../planning/DOMAIN_TIME_V2_PLAN.md).

Scope: re-read the sources behind the internal lưu niên Thái Tuế pointer (`luuThaiTuePosition`, profile `quanshu-ming-qing-year-branch-palace-v1`, [TEMPORAL_STRUCTURE_V1](TEMPORAL_STRUCTURE_V1.md), [TIME_ANALYSIS_STATUS](TIME_ANALYSIS_STATUS.md) §8), state what is actually established for each rule it depends on, and test the calendar it depends on against an independent astronomical oracle. No code under `backend/src` was changed. Nothing is activated, exposed or interpreted. No fortune text.

Evidence limits: every classical witness here is AI-read. The Ming print is a single-pass AI transcription (W1); the Qing texts are unauthenticated digital transcriptions (IZ3, ws1, ws2). T1 is not in the repository. No human or expert verification. Historical facts not found in the repository are marked **AI recall**; they were not checked against a source.

## 1. Recommendations for the implementer (stable)

Status vocabulary: **SUPPORTED** (source-backed under the profile, no open convention), **SUPPORTED_WITH_CONVENTION** (computable, but the result depends on a named convention that no witness states), **UNRESOLVED** (the input does not fix the answer; return no branch), **BLOCKED** (no adequate evidence or a ruling forbids it). When several rows apply, the strongest wins (BLOCKED > UNRESOLVED > SUPPORTED_WITH_CONVENTION > SUPPORTED) and all reason codes are reported.

Suggested output (the implementer decides): keep the runtime `status` enum (`SUPPORTED`, `INVALID_INPUT`, `INSUFFICIENT_INPUT`, `UNSUPPORTED_CONVENTION`) and add `UNRESOLVED` for TSV-13/14/15 windows (with `branch: null`, `palaceId: null`). Add `evidenceStatus` (the four values above) and `conventionReasons: [codes]`. Existing reason codes are kept unchanged.

### 1.1 Capability table

| ID | Capability or condition | Status | Reason code(s) | Applies when |
| --- | --- | --- | --- | --- |
| TSV-01 | Pointer rule: viewing-year branch X → natal palace of branch X | SUPPORTED | none (basis `QUANSHU_YEAR_HEADINGS_AND_ANCHORS`) | profile `quanshu-ming-qing-year-branch-palace-v1` |
| TSV-02 | Pointer under another school (Trung Châu or any non-全書 profile) | BLOCKED | `SCHOOL_VARIANT_UNVERIFIED` | any other profile id |
| TSV-03 | Lưu-niên Mệnh rotation or function relabelling | BLOCKED | `FLOW_YEAR_MENH_ROTATION_NOT_SOURCED` | always (keep `flowYearMenhRotation: 'not_applied'`) |
| TSV-04 | Profile identity and provenance list | SUPPORTED, with fixes | `SOURCE_LIST_MISSING_E_A9_03`, `TC20_NOT_DRIFT_TESTABLE` (documentation actions, not runtime reasons) | see §2.4 |
| TSV-05 | Year identity from caller-supplied `view.yearBranch` | SUPPORTED | none | no calendar involved; the natal-year guard cannot apply |
| TSV-06 | Bare civil `view.year` | BLOCKED (keep `INVALID_INPUT`) | `CIVIL_YEAR_NOT_ACCEPTED` (existing) | `view.year` present |
| TSV-07 | Year boundary at Tết (`lunar_new_year`) | SUPPORTED_WITH_CONVENTION | `YEAR_BOUNDARY_TET_VN_CONVENTION` | every dated view |
| TSV-08 | Year boundary at Lập Xuân | BLOCKED (keep `UNSUPPORTED_CONVENTION`) | `UNSUPPORTED_YEAR_BOUNDARY` (existing) | `yearBoundary` ≠ `lunar_new_year` |
| TSV-09 | Year-branch mapping: lunar year Y → branch (Y − 4) mod 12 | SUPPORTED | none | dated views |
| TSV-10 | Leap month of the view date | SUPPORTED (not an input of the pointer) | none (keep `leapMonth: 'not_relevant_to_year_pointer'`) | view date in a leap month |
| TSV-11 | Natal birth in a leap month: the `functionId` at the pointer palace | SUPPORTED_WITH_CONVENTION (on `functionId` only) | `NATAL_LEAP_MONTH_CONVENTION` | `chart.lunar.isLeapMonth === true` |
| TSV-12 | Dated view 1976-01-01 to 2100-12-31 | SUPPORTED_WITH_CONVENTION | `YEAR_BOUNDARY_TET_VN_CONVENTION` | no exceptions in this range |
| TSV-13 | Dated view 1968-01-01 to 1975-12-31 | SUPPORTED_WITH_CONVENTION | `YEAR_BOUNDARY_TET_VN_CONVENTION`, `CALENDAR_NORTH_UTC7_1968_1975` | except the window dates below |
| TSV-13w | Window dates 1968-01-29, 1969-02-16 | UNRESOLVED | `NORTH_SOUTH_CALENDAR_YEAR_DIVERGENCE` | exactly these civil dates |
| TSV-14 | Dated view 1900-01-01 to 1967-12-31 | SUPPORTED_WITH_CONVENTION | `YEAR_BOUNDARY_TET_VN_CONVENTION`, `CALENDAR_PRE1968_CHINESE_MERIDIAN` | except the window dates below |
| TSV-14w | Window dates 1903-01-28, 1935-02-03, 1965-02-01 | UNRESOLVED | `UTC7_VS_HISTORICAL_MERIDIAN_YEAR_AMBIGUOUS` | exactly these civil dates |
| TSV-14n | Window dates 1916-02-03, 1954-02-03 | UNRESOLVED | `CALENDAR_NEAR_BOUNDARY` | exactly these civil dates |
| TSV-14d | Window date 1925-01-24 | UNRESOLVED | `CONVERTER_TET_UNEXPLAINED` | exactly this civil date |
| TSV-15 | Dated view 2101-01-01 to 2199-12-31 | SUPPORTED_WITH_CONVENTION | `YEAR_BOUNDARY_TET_VN_CONVENTION`, `CALENDAR_FUTURE_DELTA_T_EXTRAPOLATED` | except the window dates below |
| TSV-15n | Window dates 2117-02-01, 2175-01-22, 2179-02-06, 2199-01-26 | UNRESOLVED | `CALENDAR_NEAR_BOUNDARY` | exactly these civil dates |
| TSV-16 | Dated view 1800-01-01 to 1899-12-31 | UNRESOLVED | `VIEW_DATE_OUTSIDE_CORE_ORACLE_RANGE` | whole range (see §4.5 for an upgrade path) |
| TSV-17 | Dated view 1200-01-31 to 1799-12-31 | BLOCKED | `CONVERTER_RANGE_NOT_VALIDATED` | whole range |
| TSV-18 | View in the natal lunar year | SUPPORTED | none | view lunar year = natal lunar year |
| TSV-19 | View before the natal lunar year | BLOCKED (keep `INVALID_INPUT`) | `VIEW_DATE_BEFORE_NATAL_YEAR` (existing) | view lunar year < natal lunar year |
| TSV-20 | View date before the birth date inside the natal lunar year | SUPPORTED_WITH_CONVENTION | `VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR` | natal lunar date (month, leap, day) known and later than the view lunar date |
| TSV-21 | Birth on Tết day | SUPPORTED | none | view on that Tết returns the natal branch; the day before is TSV-19 |
| TSV-22 | Natal year depends on the Tý-hour day rollover | SUPPORTED_WITH_CONVENTION | `NATAL_YEAR_TY_ROLLOVER_CONVENTION` | natal lunar date is the last day before a Tết, hour branch Tý, and clock hour 23 or unknown |
| TSV-23 | Natal solar date is one of the window dates in TSV-13w/14w/14n/14d/15n | SUPPORTED_WITH_CONVENTION (natal side) | `NATAL_DATE_IN_AMBIGUOUS_CALENDAR_WINDOW` | `chart.input` carries that solar date |
| TSV-24 | Classical Đại hạn | BLOCKED (superseded in V4: see [CLASSICAL_DAI_HAN_V1](time/CLASSICAL_DAI_HAN_V1.md)) | `NO_START_AGE_IN_QUANSHU` (V4: no rule sentence; start age implied by the Ming volume-6 example charts) | always |
| TSV-25 | Classical Tiểu hạn | BLOCKED | `CHILD_LIMIT_HANDOVER_UNDEFINED` | always |
| TSV-26 | Lưu Tứ Hóa (annual stem) | BLOCKED | `TU_HOA_KEYED_BY_BIRTH_STEM_ONLY` | always |
| TSV-27 | Lưu Lộc / Kình / Đà | BLOCKED | `TWO_EXAMPLES_NO_GENERAL_RULE` | always |
| TSV-28 | Lưu tinh: Tang Môn, Bạch Hổ, Điếu Khách, Quan Phủ | BLOCKED | `COUNT_CONVENTION_OPEN` | always |
| TSV-29 | Nguyệt hạn / lưu nguyệt | BLOCKED | `THREE_ANCHORS_NO_LEAP_RULE` | always (E-A9-04 item 3) |

Window semantics: on a window date the two candidate calendars give different lunar years, so the branch is not fixed by the date. All other dates in the same range have the same lunar year under every candidate calendar considered here. The window lists are pinned in [independentLunisolar.mjs](../../backend/test/fixtures/independentLunisolar.mjs) (`MERIDIAN_YEAR_WINDOWS`, `NEAR_BOUNDARY_YEARS`, `DIVERGENCES`), so an implementation constant can be checked against them later.

### 1.2 What does not change
- `timezone: 'Asia/Ho_Chi_Minh'` stays mandatory for a dated view. A view is a civil date with no clock time, so no UTC offset is applied to it. The label selects the Vietnamese civil calendar as tabulated by the converter. The historical meridian question is a property of that calendar (TSV-13/14), not of the input, so no further timezone values should be accepted.
- `TIME_CALENDAR_RANGE` (1200-01-31 to 2199-12-31, `backend/src/time/timeContext.js:15`) stays the input range. TSV-16/17 restrict the evidence status inside it; they do not change input validation.
- `luu_nien` stays blocked. Profile id, sources and `publicFortune: false` are unchanged.

## 2. Pointer rule and profile (TSV-01 to TSV-04)

### 2.1 What the witnesses say

| Locator | Content (described; Han runs kept short) | What it establishes |
| --- | --- | --- |
| IZ3 `docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt` L148-149 | Section on the 流年太歲 and its stars. Worked example: Mệnh at Tí, 太歲 reaches Tí, judge closely. | 太歲 occupies a palace in a given year; the example names no year. |
| Ming `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt` L154-157 | Same section and example. Heading adds one character (逢) relative to the Qing. | Same as IZ3. |
| IZ3 L175-242 | Section heading L175, then per branch three headings: "year X 太歲 with 小限 reaching palace X, in temple / not in temple", and "stars met by the year-X 太歲". The in-temple headings are at L176, 182, 188, 194, 200, 205, 211, 217, 222, 228, 234, 240. L205 (Tị) and L222 (Thân) start mid-line, a layout defect of the digital copy. | All 12 branches. In each of the 24 "reaching" headings the palace branch equals the year branch. |
| Ming `w1_juan5b_J.txt` L37-193 | Same section. 21 "reaching" headings with 宮 (L39 ... L193). L150 and L158 omit 宮; L177 (Tuất, not in temple) omits the palace phrase. | All 12 branches; palace branch always equals year branch where a palace is named. |
| Qing `docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt` L53 | Tang Môn two positions in front of the 流年太歲. | 流年太歲 is a position that other annual stars are counted from. |
| ws2 L59 | Đẩu Quân: start month 1 at the 流年太歲 palace, count back to the birth month, then forward to the birth hour. | Names a palace of the 流年太歲. |
| ws2 L65 | Thiên Đức: start Tí at Dậu and count forward to the 流年太歲; Nguyệt Đức: start Tí at Tí and count forward to the 流年太歲. | The count runs through branch labels, so 流年太歲 here denotes the year branch itself. Nguyệt Đức therefore lands on the year branch. |
| ws2 L67 | Giải Thần counted to the birth-year 太歲 (當生年). | The text uses 太歲 for the year branch of the natal year too. |
| TEMPORAL_MATRIX TC-18 / TC-19 / TC-20 (`docs/knowledge/research/knowledge-wave-3/temporal/TEMPORAL_MATRIX.md` L37-39) | TC-18 "palace of the current year branch (shown by example)"; TC-19 太歲 and 小限 separate pointers; TC-20 T1 p.268 §4.1 agrees (paraphrase). | Registered rows. TC-20's T1 page is not in the repository. |
| `ESCALATION_RULINGS.json` E-A9-04 item 2, E-A5-02 | Positional viewing-year pointer is ENGINEERING_SAFE_TO_PREPARE under a new profile-scoped id; 流年 and 小限 are distinct. | Rulings, not witnesses. |

### 2.2 Assessment (TSV-01)
- **General rule vs example.** No witness states "in year X the 太歲 is in palace X" as one placement sentence. The rule is nonetheless better supported than "one worked example": (a) 12 branch headings in two witnesses, 24 palace-named headings in the Qing copy and 21 in the Ming, never with a different palace branch; (b) ws2 L65 and L67 use 太歲 as the name of a year's branch in counting rules; (c) ws2 L59 speaks of the 流年太歲 palace. The L149 example on its own fixes nothing (it names no year).
- **Edition variants.** Ming and Qing differ only outside the pointer: the extra 逢 in the section heading (W1-I L154 vs IZ3 L148), missing 宮 or palace phrase in three Ming headings (L150, L158, L177), and stem lists inside the star sentences (for example W1-J L42 vs IZ3 L177, W1-J L47 vs IZ3 L179). No variant puts the 太歲 on another branch.
- **Ambiguity left.** The headings conjoin 太歲 and 小限 ("with 小限 reaching"). The reading "the year-X 太歲 is at X, and the heading covers years when 小限 is also there" is the only one consistent with TC-19, ws2 L59/L65 and the "stars met by the year-X 太歲" headings. Status SUPPORTED is scoped to the 全書 family profile only.
- **School variant (TSV-02).** `docs/knowledge/sources.json` L143 (secondary web page, unverified) reports that Trung Châu places lưu Thái Tuế differently. No Trung Châu text is in the repository: BLOCKED.
- **Mệnh rotation (TSV-03).** No witness above relabels the palaces for the flowing year. BLOCKED.

### 2.3 Year-branch mapping (TSV-09)
The pointer reads only `lunarYear` and `chiName` from `solarToLunar` (`temporalStructure.js` L82-85). The oracle test checks, for every lunar year 1801-2199 not marked NEAR_BOUNDARY, that `solarToLunar(Tết).chiName` equals the arithmetic branch (Y − 4) mod 12 and that the day before carries the previous year's branch: 388 of 389 years agree, the one exception being the 1925 divergence (§4.3).

### 2.4 Profile identity and provenance (TSV-04)
- Profile id `quanshu-ming-qing-year-branch-palace-v1` correctly names the witness family (Ming print + Qing transcription) and the rule.
- Pinned locators checked: TC-18 locator "W1-I 35L c6-8" is file L155-157 (the drift test pins L156, index 155: correct). TC-19 "W1-J 38R c10 ff." is file L39 (correct). IZ3 L149 is pinned at index 148 (correct). The drift test also pins the 12-branch heading pairing in both files with a regex that does not require 宮, so the three short Ming headings do not break it (`backend/test/temporalStructure.test.mjs` L50-71).
- Gaps: (1) `LUU_THAI_TUE_SOURCES` lacks E-A9-03, although the module comment and the year-boundary convention rest on it (`SOURCE_LIST_MISSING_E_A9_03`). (2) TC-20 cites T1 p.268, which is not in the repository; the drift test only checks the matrix row text (`TC20_NOT_DRIFT_TESTABLE`). (3) ws2 L59 and L65 are the strongest support for "太歲 = year branch" and are neither cited nor pinned. Recommended: add E-A9-03 and ws2 L59/L65 to the source list and pin them, without changing the profile id (the rule is unchanged).

## 3. Year identity (TSV-05 to TSV-11)

### 3.1 Tết vs Lập Xuân (TSV-07, TSV-08)
- No witness in the repository states the year boundary. R4 (`docs/knowledge/research/targeted-closure-v1/r4-calendar/R4_CALENDAR.md`, FINDINGS R4-02) found 0 hits for Tết, Lập Xuân and âm lịch in T1 and one unrelated Tết hit in V1. The Qing and Ming 歲首 passages remain unread (E-A9-03 notes).
- Ruling E-A9-03 (`ESCALATION_RULINGS.json`, id E-A9-03): Tết is AI_RECOMMENDED_FOR_VN_PROFILE for the natal year on a methodological ground (Tử Vi counts lunar months, so a Lập Xuân year with lunar months mixes frames), and only **AI_SELECTED_PROVISIONAL** for any viewing-year layer. Lập Xuân stays a valid named profile (MULTIPLE_VALID_PROFILES). Upstream software default is the lunar new year (`docs/knowledge/research/fortune/modern-decadal/source-analysis.md` L22).
- Hence TSV-07 is SUPPORTED_WITH_CONVENTION, never SUPPORTED.
- Impact, measured independently: on 1,486 of 73,414 civil days 1900-2100 the converter's lunar year differs from the Lập Xuân year (Lập Xuân computed by the oracle at UTC+7). This equals the A9 figure quoted in E-A9-03 (1,486 of 73,414), now reproduced without the A9 code. Pinned as `LAP_XUAN_DIFFERING_DAYS_1900_2100`.

### 3.2 Leap month (TSV-10, TSV-11)
Claim: given a calendar, the leap month cannot change the pointer.
- Proof. The pointer is f(lunar year of the view date) (`temporalStructure.js` L82-85; `isLeapMonth` is never read). The lunar year changes only at month 1 day 1 of a non-leap month 1 (Tết). A leap month repeats the number of the month before it inside one lunar year, so a date in leap month m and a date in ordinary month m of the same year have the same lunar year and the same pointer. Test: for every leap year 1900-2100 not NEAR_BOUNDARY for the leap, the pointer at the start of the leap month equals the pointer at the start of the ordinary month of the same number.
- Limit of the claim. The leap-placement *rule* is part of the calendar. When the leap month falls between month 11 and Tết (leap 11 or 12) it decides which new moon is Tết. In 1900-2100 this happens once: lunar year 2033 has leap 11, which fixes Tết 2034. The oracle and the converter agree on it (Tết and leap checks, §4.2).
- Natal side (TSV-11). The natal palace functions come from Mệnh, and Mệnh for a leap-month birth depends on the engine's day-15 split (E-A9-02: AI_SELECTED_PROVISIONAL, UNRESOLVED_CONFLICT on day 15; `docs/tuvi/ENGINE_CALENDAR_CONVENTIONS.md` §1). The pointer's `branch` and `palaceId` are unaffected; its `functionId` inherits that convention.

## 4. Calendar ranges and meridians (TSV-12 to TSV-17)

### 4.1 What the converter actually does
The oracle (§6) was run at three meridians: Vietnam UTC+7, UTC+8, and Beijing local mean time (116°25′ E, UTC+7:45:40). Against `solarToLunar`, used as a black box, for month starts 1900-2100:
- From 1968 the converter follows UTC+7. Of the 58 new moons in 1968-2100 whose UTC+7 and UTC+8 days differ, 57 start on the UTC+7 day. The 58th (2054-05-07, new moon 17:00 UT) is within a minute of UTC+7 midnight and is a near-boundary month start, not a disagreement.
- From 1929 to 1967 it follows UTC+8: all 18 such month starts fall on the UTC+8 day.
- Before 1929 it follows Beijing local time. The 4 month starts with a new moon between 16:00 and 16:14 UT (1906-04-23, 1914-11-17, 1916-02-03, 1920-11-10) fall on the Beijing day, which is also the UTC+7 day. The 5 with a new moon between 16:14 and 17:00 UT fall on the later day, which is both the Beijing and the UTC+8 day.

This is hypothesis H-MER (`HISTORICAL_MERIDIAN_SEGMENTS` in the fixture). Under H-MER the converter agrees with the astronomical rule on every Tết, leap month and month start in 1900-2100 outside the NEAR_BOUNDARY years (1916, 1917, 1922, 1954; §4.2), except one (1925, §4.3). The change years (1929, 1968) are **AI recall** of the historical record: China moved its calendar meridian to 120° E in 1929; North Vietnam adopted UTC+7 for the lunar calendar from 1968, while the South kept UTC+8 until 1975. They are consistent with the data but not located in a repository source.

Consequence: [ENGINE_CALENDAR_CONVENTIONS](../tuvi/ENGINE_CALENDAR_CONVENTIONS.md) §5 says "Vietnamese lunar calendar tables (Hồ Ngọc Đức) are assumed", and the time context requires the UTC+7 label. Before 1968 the converter's tables are not a UTC+7 computation; they reproduce the Chinese-meridian calendar. That is plausibly the Vietnamese civil calendar of the time (AI recall), but no repository source says so. Hence `CALENDAR_PRE1968_CHINESE_MERIDIAN`.

### 4.2 Agreement numbers

| Measure (lunar years) | 1900-2100 (core) | 1800-2199 (all measured) |
| --- | --- | --- |
| Lunar years | 201 | 400 (1800 and 2199 only partly checked) |
| Tết checked (not NEAR_BOUNDARY for Tết) | 199 | 389 |
| Tết agreements | 198 | 388 |
| Leap-month years checked (not NEAR_BOUNDARY for leap) | 199 | 391 |
| Leap-month agreements | 199 | 388 |
| NEAR_BOUNDARY years | 4 (1916, 1917, 1922, 1954) | 16 |
| Divergences (pinned, with reasons) | 2 rows, one event (1925 Tết and its month start) | 18 rows |
| Month starts agreeing (outside near events and near years) | - | 4,657 |
| Pointer checks around Tết (1901-2100) | 197 years x 2 days | - |

Published anchors: all 24 AstroPixels new-moon instants for 2007 and 2023 are reproduced within 0.48 min (`backend/test/fixtures/calendarUtc7.mjs`); all 9 `tetDates` and all 3 `leapMonths` rows of `backend/src/data/placementReference.json` are reproduced; the UTC+8 calendar gives the Chinese Tết dates quoted in TEMPORAL_STRUCTURE_V1 §2.3 (1968-01-30, 1985-02-20, 2007-02-18).

### 4.3 Divergences (pinned in `DIVERGENCES`)
- **1925 Tết** (core). Converter: Tết 1925-01-25, so 1925-01-24 is 30/12 Giáp Tý. Astronomy: new moon 1925-01-24 14:45 UT, which is 21:45 at UTC+7, 22:31 Beijing time and 22:45 at UTC+8, at least 75 min before midnight at every candidate meridian. No meridian explains the converter value. Cause unknown: either table data or a historical calendar irregularity. No historical 1925 calendar is in the repository. Effect on the pointer: 1925-01-24 gives Tí from the converter and Sửu from astronomy (TSV-14d).
- **1800-1899** (16 rows, outside the core). 8 month starts are one day later than astronomy, with new moons at 15:30-16:02 UT (14-30 min before Beijing midnight). Leap months are placed one month away in 1803, 1805 (near boundary; the converter is outside both candidates), 1808 and 1811, and 4 further month-start rows (1803, 1811) follow from that renumbering. Every Tết of 1800-1899 agrees. A plausible cause is that the converter reproduces Qing-era published calendars computed with older methods. This is a hypothesis; it is the reason for TSV-16.

### 4.4 Window dates (pinned in `MERIDIAN_YEAR_WINDOWS` and `NEAR_BOUNDARY_YEARS`)

| Date | Calendars compared | Lunar year on that date |
| --- | --- | --- |
| 1903-01-28 | pure UTC+7 vs converter (Beijing time) | new year vs old year |
| 1935-02-03 | pure UTC+7 vs converter (UTC+8) | new year vs old year |
| 1965-02-01 | pure UTC+7 vs converter (UTC+8) | new year vs old year |
| 1968-01-29 | North UTC+7 (converter) vs South UTC+8 | Mậu Thân vs Đinh Mùi |
| 1969-02-16 | North UTC+7 (converter) vs South UTC+8 | Kỷ Dậu vs Mậu Thân |
| 1916-02-03 | NEAR_BOUNDARY, new moon 16:05 UT, 9.1 min from Beijing midnight | converter: new year |
| 1954-02-03 | NEAR_BOUNDARY, new moon 15:55 UT, 4.7 min from UTC+8 midnight | converter: new year |
| 1925-01-24 | converter vs astronomy (divergence) | old year vs new year |
| 2117-02-01, 2175-01-22, 2179-02-06, 2199-01-26 | NEAR_BOUNDARY, new moon 0.4-9.6 min from UTC+7 midnight | converter agrees with the oracle's nominal date |

In 1968-1975, 4 of 99 month starts differ between UTC+7 and UTC+8 (1968 month 1, 1969 month 1, 1974 month 11, 1975 month 3). Tết coincides in 1970-1975, so only the two Tết dates above change the year.

### 4.5 Ranges (TSV-15 to TSV-17)
- **2101-2199 (TSV-15).** Every Tết and leap month outside NEAR_BOUNDARY agrees, and every month start does. Delta T after 2025 is an extrapolation (`CALENDAR_FUTURE_DELTA_T_EXTRAPOLATED`), so the near-midnight cases are windows.
- **1800-1899 (TSV-16).** Tết agrees in every non-near year, but the month-level and leap divergences of unknown cause, plus near and meridian windows (1808, 1890 with a 29-day window from 1890-01-21, 1892, 1893, 1896), make it UNRESOLVED as a whole. Upgrade path: an owner decision accepting the converter's historical calendar, plus the pinned window list, would justify SUPPORTED_WITH_CONVENTION with the 1900-1967 codes.
- **1200-1799 (TSV-17).** Not measured by this oracle (its Delta T fit starts at 1800, and the Gregorian/Julian question applies before 1582). [CALCULATION_AUDIT](quality/CALCULATION_AUDIT.md) records C-3 (106 defective years in the 1200-1799 data, 40 Tết outside the 19 Jan-21 Feb window) and C-4 (dates before 1582 read as Julian by the converter, proleptic Gregorian by the input gate). BLOCKED.

## 5. Birth year vs viewing year (TSV-18 to TSV-23)
- **TSV-18.** The 全書 headings carry no special rule for the year of birth. The pointer for the natal year is the natal year-branch palace. The existing test pins it (1968 natal, view on 1968-01-29: Thân).
- **TSV-19.** `VIEW_DATE_BEFORE_NATAL_YEAR` is compared on lunar years (`temporalStructure.js` L93-96), consistent with tuổi mụ (age 1 for the whole natal lunar year; E-A9-04 item 1, A9-06).
- **TSV-20.** Because the guard compares years, a view dated after Tết but before the birth date in the natal year returns SUPPORTED. That counts the whole natal lunar year as year 1, which is a convention, not a source statement. The natal lunar date is in `chart.lunar` (`lunarMonth`, `lunarDay`, `isLeapMonth`); the view lunar date comes from the same `solarToLunar` call.
- **TSV-21.** Birth on Tết: the natal year is the new year. A view on that Tết is SUPPORTED with the natal branch; the day before is TSV-19 (already pinned for 1968-01-29 in `backend/test/temporalStructure.test.mjs` L118-120).
- **TSV-22.** The engine keeps the civil date for 23:xx births (E-A9-01, alternative A). A 23:xx birth on the last day before Tết belongs to the old lunar year under A and to the new year under alternative B (day rolls at 23:00). The natal year then decides the TSV-19 guard and the whole natal chart, including `functionId`. E-A9-04 item 1(ii) already names this dependency for derived age. Condition: the natal solar date's next day is Tết, the hour branch is Tý, and the clock hour is 23 or unknown (hours 23 and 0 share branch Tý).
- **TSV-23.** A birth on a window date (§4.4) has an ambiguous natal lunar year. The pointer's branch is unaffected, but the natal chart is not settled. This is reported on the natal side only. The list covers year windows only. Births on month-start divergence days are not flagged: the 1968–1975 North/South months (e.g. 1974 month 11, 1975 month 3) and the 1929–1967 UTC+7/UTC+8 month starts. They shift the natal lunar day and so the chart. That is a known gap; see the oracle's pinned month-start list.

## 6. The independent oracle

Files: [independentLunisolar.mjs](../../backend/test/fixtures/independentLunisolar.mjs) (oracle and pinned lists) and [lunisolarOracle.test.mjs](../../backend/test/lunisolarOracle.test.mjs) (12 tests, about 1.1 s). `backend/src/engine/lunar.js` was not opened; `solarToLunar` is called only as a black box from the test.

Method:
- Meeus, *Astronomical Algorithms*: ch. 7 calendar to JD; ch. 49 true new moon (mean phase, 25 periodic terms, 14 planetary arguments); ch. 25 low-accuracy apparent solar longitude, with Newton iteration for the 12 principal terms and Lập Xuân (315°).
- Delta T: Espenak & Meeus (2006) polynomials, 1800-2200.
- Rules: a month starts on the local day of the new moon; month 11 contains the December solstice; in a 13-month sui, the first month after month 11 without a principal term is the leap month; Tết is the start of month 1. The local day uses a fixed offset or the H-MER model.

Margins (NEAR_BOUNDARY):
- New moons, 10 min. Measured deviation from the 24 AstroPixels instants is at most 0.48 min, including their rounding to the minute. Meeus's ch. 49 series is accurate to well under a minute. The Delta T fit error is under about 10 s for 1900-2025. Extrapolated Delta T near 2100 may be off by a few minutes. 10 min covers these with room.
- Principal terms, 30 min. The ch. 25 low-accuracy Sun is good to about 0.01°, about 15 min of time; the margin is twice that.

A year is NEAR_BOUNDARY when moving any single event that lies within its margin to the other side of local midnight changes that year's Tết or leap month. Near properties are not asserted. They are listed with their causes and the converter's value (`NEAR_BOUNDARY_YEARS`). A separate test still requires the converter value to be one of the oracle's candidates; otherwise it must appear in `DIVERGENCES` (1805 does). Month starts whose own new moon is near are skipped and counted (252 month starts, including those of near years).

Pointer property checks (black box, synthetic natal chart `chartForDate(15, 6, 1890)` from `backend/test/fixtures/timeContextChart.mjs`): for each of 197 lunar years 1901-2100 (excluding 1916 and 1954, which are NEAR_BOUNDARY, and the 1925 divergence), a view on Tết returns SUPPORTED with the new branch, the day before returns the previous branch, and the palace returned carries the view branch. For every leap year, the leap and ordinary months give the same branch.

## 7. Other temporal capabilities: still blocked (TSV-24 to TSV-29)
Re-read; no new evidence was found, and nothing is activated.
- **Đại hạn, classical (TSV-24).** Ming `w1_juan3_K.txt` L77-79 and Qing ws2 L78-80 give only the first palace (父母 for 陽男陰女, 兄弟 for 陰男陽女); the Qing adds direction words. No start age (U-04, TEMPORAL_MATRIX L117). Ten years per palace is implied by IZ3 L125 (heading) and by Qing ws1 L28 ("大限十年" in a judgement sentence), but neither is a placement rule (U-05).
- **Tiểu hạn, classical (TSV-25).** Ming `w1_juan3_K.txt` L83-85 and ws2 L82-84: triad start palaces and direction by sex only. 安童限訣 (W1-K L86-88) gives a child limit with "age 15 at Mệnh" and no handover rule (U-12). ws1 L28 implies a one-year span, but it is not a placement rule.
- **Lưu Tứ Hóa (TSV-26).** W1-K L51 and ws2 L21: the 四化 table is headed 論生年干 (birth-year stem). No witness applies it to a year stem (U-01, TC-45/46/48).
- **Lưu Lộc / Kình / Đà (TSV-27).** Two examples: W1-K L107 (己丑 year: 流祿 午) and W1-I L167-168 = IZ3 L155 (庚: 流祿 申, 流羊 酉, 流陀 未). No general table (U-08).
- **Tang Môn group (TSV-28).** ws2 L53: two positions in front of the 流年太歲. The +1/+2 count convention is open (U-07, HW3-C-04).
- **Nguyệt hạn (TSV-29).** ws2 L59 anchors Đẩu Quân at the 流年太歲 palace, which this pointer would supply. E-A9-04 item 3 still applies: three incompatible anchors, no direction after 正月 (U-06), no leap rule. Keep blocked.

## 8. Corrections and follow-ups (not edited here)
1. `backend/src/time/temporalStructure.js` L25-31: add E-A9-03 and ws2 L59/L65 to `LUU_THAI_TUE_SOURCES`, and pin them in the drift test (Worker D or Lead).
2. [ENGINE_CALENDAR_CONVENTIONS](../tuvi/ENGINE_CALENDAR_CONVENTIONS.md) §5 and [TEMPORAL_STRUCTURE_V1](TEMPORAL_STRUCTURE_V1.md) §2.1 / [TIME_ANALYSIS_STATUS](TIME_ANALYSIS_STATUS.md) §8 say the pointer "rests on one worked example plus 12 headings". The headings plus ws2 L59/L65/L67 are the substantive support; the L149 example names no year (§2.2).
3. ENGINE_CALENDAR_CONVENTIONS §5: the converter's pre-1968 data follows the Chinese meridian (H-MER), not UTC+7 (§4.1).
4. Owner decision needed: which civil calendar a pre-1968 or 1968-1975 Southern date means (TSV-13w/14w), and whether 1800-1899 is accepted (TSV-16).
5. The 1925 Tết value needs an external historical calendar check (no download was made for this sprint).

## 9. Verification
- `node --test backend/test/lunisolarOracle.test.mjs`: 12 tests pass, about 1.1 s.
- `node scripts/check-doc-links.mjs`: passes.
- New test file to register (Lead): `backend/test/lunisolarOracle.test.mjs` in `backend/scripts/runTests.mjs` (unit) and `docs/engineering/TEST_FIXTURES.md`; `fixtureClasses.test.mjs` flags it until then. Fixture: `backend/test/fixtures/independentLunisolar.mjs`.
- No file under `backend/src`, frontend or `docs/knowledge/research` was changed.

Model: claude-opus-5-5.
