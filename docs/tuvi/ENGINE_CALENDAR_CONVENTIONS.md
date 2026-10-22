# Quy ước lịch và giờ của engine (Engine calendar conventions)

Roadmap item E-08. Every row below is an **engine convention**: what the code does today, pinned by a test. None of it is a verified classical rule, and nothing here is expert or human verified. Alternatives exist and are listed. Reasoning and measured impact of the alternatives are in the [A9 fortune conventions](../knowledge/research/vietnamese-editorial-adjudication-v1/a9-fortune/FORTUNE_CONVENTIONS.md); school key background is in [TU_VI_SCHOOL_VARIANTS.md](TU_VI_SCHOOL_VARIANTS.md).

All tests are in [calendarConventions.test.mjs](../../backend/test/calendarConventions.test.mjs) (test numbers 1-6 below).

## Tóm tắt cho người dùng (user summary)

| Chủ đề | Engine làm gì |
| --- | --- |
| Tháng nhuận | Sinh trong tháng nhuận: trước ngày 15 an theo tháng đó, từ ngày 15 an theo tháng sau. |
| Giờ Tý (23h-1h) | Giờ 23 và giờ 0 đều là giờ Tý; ngày dương giữ nguyên như đã nhập, không đổi ngày lúc 23h. |
| Đổi năm | Năm Can Chi đổi vào mùng 1 Tết, không phải 1/1 dương lịch hay Lập Xuân. |
| Tuổi mụ | Engine không tự tính tuổi; tuổi do người gọi nhập. |
| Phạm vi | Dương lịch từ 31/01/1200 đến 31/12/2199, ngày dương lịch theo lịch Việt Nam, không xử lý múi giờ. |
| Trường phái | Chỉ 2 trong 9 tùy chọn của hồ sơ mặc định thực sự đổi kết quả. |

## Conventions

### 1. Leap month (tháng nhuận), day-15 split
- Behaviour: for a birth in a leap month, day < 15 keeps the month number; day >= 15 uses the next month (leap month 12 from day 15 becomes month 1). Ordinary months are never shifted. The shifted number (`anSaoMonth`) drives Mệnh/Thân, Tả Phù/Hữu Bật, five minor stars and Đẩu Quân.
- Code: `backend/src/engine/tuviRules.mjs:22-26` (`resolveAnSaoMonth`), used at `:64`. Leap status is not user input: `isLeapMonth` comes from the lunar table (`backend/src/engine/lunar.js:122`) and is passed to `calculateTuVi(..., isLeapMonth)` (`tuviRules.mjs:62`, default `false`). The `leapMonth: 'day15'` key (`schoolProfile.js:21-22`) is documentation only; no code reads it.
- Test: 1 (2023 leap month 2: 4 Apr is day 14 and keeps month 2; 5 Apr day 15 and 6 Apr day 16 use month 3; the month-12 wrap; the descriptive key in test 6).
- Alternatives: leap treated as an ordinary month; always the following month; split only after day 15. Day 15 itself is an open question (A9-04). No classical witness states a leap rule.

### 2. Tý hour and day boundary
- Behaviour: the engine takes an integer clock hour 0-23 and nothing finer. Hours 23 and 0 both map to branch 1 (Tý); 1-2 is Sửu; 22 is Hợi (12). The day does **not** change at 23:00: the lunar date comes from the solar date as entered, so 23:30 on the 5th is day 5, and 23:xx and 00:xx on the same date give identical charts.
- Code: `backend/src/engine/hourBranch.js:5-9`; hour range check `backend/src/engine/chartInput.js:39`; use `backend/src/routes/chartRoutes.js:29`. `tyHour: 'keepSolarDate'` (`schoolProfile.js:23-24`) is documentation only.
- Test: 2 (22, 23, 0, 1; same-date charts equal; hour 24, -1, 23.5 rejected).
- Alternatives: 23:00 starts the next day; 23:xx counts as Hợi of the same date. Name them by clock time, not by "Tý sớm / Tý muộn": the repository uses these terms inconsistently (A9-07).

### 3. Year boundary (Tết vs Lập Xuân)
- Behaviour: the lunar year, and so the year Can Chi, rolls at lunar 1/1 (Tết). Dates between 1 January and Tết belong to the previous lunar year. Lập Xuân is not used; there is no solar-term table in the repository. Đại hạn direction and Tiểu hạn read this Tết-based natal year.
- Code: `backend/src/engine/lunar.js:93-98` (year lookup, falls back to the previous year before that year's Tết), `:103-126` (Can Chi).
- Test: 3 (21 Jan 2023 is 30/12 Nhâm Dần; 22 Jan 2023 is 1/1 Quý Mão; 1 Jan 2023 is still 2022).
- Alternatives: 立春 (Lập Xuân) as boundary, a valid BaZi-style tradition; it would change every chart in the 1-15 days where the two differ (1,486 of 73,414 civil days in 1900–2100, 2.02%, per the A9 measurement in `vietnamese-editorial-adjudication-v1/a9-fortune/DECISIONS.json`).

### 4. Nominal age (tuổi mụ)
- Behaviour: the engine **derives no age**. Đại hạn and Tiểu hạn take a caller-supplied integer nominal age (newborn = 1). `derived.age` is always `null`, and a bare civil year is never turned into an age. Valid ranges: time context and Đại hạn 1-125, Tiểu hạn 1-120. Đại hạn decades start at the Cục number, so ages below it return `before_first_period`.
- Code: `backend/src/time/timeContext.js:57,148` (range, provenance); `backend/src/time/modernMajor.js:10-17,24-31`; `backend/src/time/modernMinor.js:13-15,19-24`.
- Test: 4 (ages 0/1/125/126/1.5 for time context; Đại hạn decade edges 3/4/13/14; Tiểu hạn 0/1/120/121).
- Alternatives: a recommended future derivation is lunar-year difference + 1 advancing at Tết (A9-06); Western birthday age and a lunar-birthday variant are other conventions.
- Internal opt-in helper (not a default): `backend/src/time/derivedAge.js` `deriveNominalAge({ natalLunarYear, viewLunarYear })` returns `{ age, reason }` with age = view lunar year - natal lunar year + 1 (range 1-125, else `null` with `DERIVED_AGE_OUT_OF_RANGE` / `VIEW_YEAR_BEFORE_NATAL_YEAR` / `INVALID_LUNAR_YEAR`). `createFortuneTimeContext` uses it only when the caller sets `conventions.ageConvention = 'lunar_year_difference_plus_one'`; it then requires `view.date` (a bare civil `view.year` is rejected with `DERIVED_AGE_REQUIRES_VIEW_DATE`), `yearBoundary = lunar_new_year` and the Vietnam timezone, fills `derived.age` and `provenance.ageDerivation`, rejects a differing explicit age (`CONFLICTING_EXPLICIT_AGES`) and fills the age into a `majorPeriod` / `minorPeriod` given as `{ profile }` only (public validators unchanged and strict). Provisional Vietnamese convention (A9-06, E-A9-04); the upstream "after the birthday" variant is not applied; Tý-hour and leap-month natal conventions are inherited from the natal chart; not exposed by any route, `timeOverlay` or `/analyze`. Under the default `caller_supplied_nominal_age` the engine still derives no age. Test: `backend/test/derivedAge.test.mjs`.

### 5. Lunar conversion range and timezone
- Behaviour: `solarToLunar(day, month, year)` covers 31 Jan 1200 to 31 Dec 2199 (lunar 14/1/1200 to 14/11/2199). Outside it returns `lunarDay/Month/Year` = 0 and no error is thrown; callers must check for 0 (the route does, returning 400). The converter works on civil dates only and has no timezone parameter; Vietnamese lunar calendar tables (Hồ Ngọc Đức) are assumed. The fortune time context additionally requires the label `Asia/Ho_Chi_Minh` (UTC+7) and rejects other values; true solar time and historical Vietnam timezone changes are not modelled.
- Code: `backend/src/engine/lunar.js:82-97`; input year gate `backend/src/engine/chartInput.js:1-2,36`; `backend/src/time/timeContext.js:12,151-152`.
- Test: 5 (1199/1200/2199/2200 and the 30/31 Jan 1200 edge; timezone `UTC` rejected).
- Alternatives: other calendar sources or Chinese-calendar month rules can differ near month boundaries; none are implemented.

### 6. DEFAULT_SCHOOL wiring
`DEFAULT_SCHOOL` (`backend/src/engine/schoolProfile.js`) has `id`, `label` and **9** option keys. Exactly **2 are wired** into `calculateTuVi`; the other **7 are descriptive only** (changing them changes no chart). The roadmap figure (2 of 9) is confirmed.

| Key | Default | Wired? | Code |
| --- | --- | --- | --- |
| `chuMenhBy` | `yearChi` | yes (`menhChi` alternative) | `tuviRules.mjs:268` |
| `vanTinhNham` | `dan` | yes (`dau` alternative) | `tuviRules.mjs:221` |
| `chuThanNgo`, `ducBy`, `phaToaiBy`, `duongPhuBy`, `leapMonth`, `tyHour`, `thienThuongSwap` | see file | no | hard-coded in `tuviRules.mjs` |

Test: 6 (varies every key over a sample of 240 inputs including leap months). Wiring any further key needs a separate change (SP-11).

## Known limitations (recorded, not changed)

These are reported for an owner or engineering decision. No test pins them, and behaviour is unchanged.

- **L1. Out-of-range sentinel (fixed).** Outside the range, `solarToLunar` returns `lunarYear` 0 with empty `canName`/`chiName` and `null` `canIndex`/`chiIndex`. It formerly returned a fake "Canh Thân". In-range output is unchanged ([CALCULATION_AUDIT.md](../engineering/quality/CALCULATION_AUDIT.md) C-5).
- **L2. Input gate vs converter range (fixed).** `validateChartInput` rejects 1–30 January 1200, which have no lunar date. The gate now matches the converter range 31 Jan 1200 – 31 Dec 2199 (CALCULATION_AUDIT.md C-6).
- **L3. Data base before 1800.** The header of `lunar.js` says the data base is 1800–2199, while the code accepts dates from 1200. No independent table checks dates before 1800. The provisional historical fixtures are listed in [GOLDEN_TEST_REFERENCE.md](GOLDEN_TEST_REFERENCE.md). For a chart-only release, the owner should decide the supported range (OD-CHART, roadmap R-B0).
- **L5. Pre-1968 meridian (observed, 2026-10-22).** An independent astronomical oracle ([TEMPORAL_SOURCE_VALIDATION_V2.md](../engineering/TEMPORAL_SOURCE_VALIDATION_V2.md) §4, `lunisolarOracle.test.mjs`) shows that before 1968 the converter's tables follow the Chinese meridian, not UTC+7: Beijing local time before 1929, then UTC+8 until 1967. From 1968 they follow UTC+7. This is hypothesis H-MER. Under it, the converter agrees with astronomy on Tết, leap months and month starts in 1900–2100, outside the near-boundary years 1916, 1917, 1922 and 1954, except the 1925 Tết, whose cause is unknown. The change years come from AI recall and are not located in a repository source. §5's "Vietnamese tables are assumed" is therefore exact only from 1968. The converter is unchanged. The internal Thái Tuế pointer marks dated views with convention and window codes (TSV-12 to TSV-17). Which calendar pre-1968 and 1968–1975 Southern dates should follow is an owner decision.
- **L4. Tý terminology.** `schoolProfile.js:23` calls 23:00–00:00 "Tý muộn", while `docs/knowledge/schools.json:58` uses "Tý sớm" for the variant that changes the day at 23:00 (A9-07).

## Not in scope
No fortune semantics, no viewing-year (lưu niên) formula, and no runtime change. Any selector for these conventions needs its own change with fixtures on both sides of each boundary.
