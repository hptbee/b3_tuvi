# Quy ước lịch và giờ của engine (Engine calendar conventions)

Roadmap item E-08. Every row below is an **engine convention**: what the code does today, pinned by a test. None of it is a verified classical rule, and nothing here is expert or human verified. Alternatives exist and are listed. Reasoning and measured impact of the alternatives are in the [A9 fortune conventions](../knowledge/research/vietnamese-editorial-adjudication-v1/a9-fortune/FORTUNE_CONVENTIONS.md); school key background is in [TU_VI_SCHOOL_VARIANTS.md](TU_VI_SCHOOL_VARIANTS.md).

Legacy convention tests are in [calendarConventions.test.mjs](../../backend/test/calendarConventions.test.mjs) (test numbers 1-8 below). Public Calendar V4 behavior is additionally pinned by `backend/test/b3Calendar.test.mjs` and `b3CalendarRoutes.integration.test.mjs`. The [active roadmap](../planning/TUVI_ACTIVE_ROADMAP.md) owns implementation/release status.

## Tóm tắt cho người dùng (user summary)

| Chủ đề | Engine làm gì |
| --- | --- |
| Tháng nhuận | Sinh trong tháng nhuận: trước ngày 15 an theo tháng đó, từ ngày 15 an theo tháng sau. |
| Giờ Tý (23h-1h) | Giờ 23 và giờ 0 đều là giờ Tý; ngày dương giữ nguyên như đã nhập, không đổi ngày lúc 23h. |
| Đổi năm | Năm Can Chi đổi vào mùng 1 Tết, không phải 1/1 dương lịch hay Lập Xuân. |
| Tuổi mụ | Engine không tự tính tuổi; tuổi do người gọi nhập. |
| Phạm vi | Public input: 01/01/1960–31/12/2199, convention `b3-vietnamese-utc7/v1`. UTC+7 là quy ước sản phẩm; không tái tạo toàn bộ múi giờ lịch sử. |
| Trường phái | 3 trong 10 tùy chọn của hồ sơ mặc định thực sự đổi kết quả (7 khóa chỉ mô tả). |

## Conventions

### 1. Leap month (tháng nhuận), day-15 split
- Behaviour: for a birth in a leap month, day < 15 keeps the month number; day >= 15 uses the next month (leap month 12 from day 15 becomes month 1). Ordinary months are never shifted. The shifted number (`anSaoMonth`) drives Mệnh/Thân, Tả Phù/Hữu Bật, five minor stars and Đẩu Quân.
- Code: `backend/src/engine/tuviRules.mjs:22-26` (`resolveAnSaoMonth`), used at `:67`. Leap status is not user input: `isLeapMonth` comes from the lunar table (`backend/src/engine/lunar.js:122`) and is passed to `calculateTuVi(..., isLeapMonth)` (`tuviRules.mjs:62`, default `false`). The `leapMonth: 'day15'` key (`schoolProfile.js:21-22`) is documentation only; no code reads it.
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

### 5. Product calendar range and timezone

- Public behavior: chart generation and analysis validate 1960-01-01 through 2199-12-31 (`backend/src/calendar/b3Range.js`, `engine/chartInput.js`). `calendar/b3Calendar.js` applies the default `b3-vietnamese-utc7/v1` convention using the legacy conversion plus a generated, hash-checked override table. Frontend form/query/import handling uses the same supported range.
- Public chart/analyze responses add `calendar: { convention, certainty, reason }`, without source locators. `BOUNDARY_UNCERTAIN` denotes a near-midnight calendar boundary; it is not permission to make a fortune prediction.
- UTC+7 is the product convention, including 1960–1967; it is not certification of Vietnam's historical civil calendar. Legacy meridian evidence is retained separately (`backend/src/calendar/legacyConverterEvidence.js`).
- Legacy `solarToLunar` still accepts 31 Jan 1200 through 31 Dec 2199, with an out-of-range sentinel. This is an unchanged evidence/converter interface, not the public supported birth range. `calendarConventions.test.mjs` deliberately tests both the old converter and the narrower public input gate.
- Tests: `b3Calendar.test.mjs`, `b3CalendarOracle.test.mjs`, `b3CalendarRoutes.integration.test.mjs`, `frontend/src/App.flow.test.jsx`; generated behavior/compatibility is recorded in [Calendar V4 compatibility](../engineering/calendar/CALENDAR_V4_COMPATIBILITY.md).

### 6. DEFAULT_SCHOOL wiring
`DEFAULT_SCHOOL` (`backend/src/engine/schoolProfile.js`) has `id`, `label` and **10** option keys. Exactly **3 are wired** into `calculateTuVi`; the other **7 are descriptive only** (changing them changes no chart).

| Key | Default | Wired? | Code |
| --- | --- | --- | --- |
| `chuMenhBy` | `yearChi` | yes (`menhChi` alternative) | `tuviRules.mjs:270` |
| `vanTinhNham` | `dan` | yes (`dau` alternative) | `tuviRules.mjs:223` |
| `luuHaTable` | `t1-tan-bien-8-31` | yes (`b3-legacy-initial` alternative; `OD-CALC-LH-01`, issue #236) | `tuviRules.mjs:243`, `:277`; `schoolProfile.js:47` |
| `chuThanNgo`, `ducBy`, `phaToaiBy`, `duongPhuBy`, `leapMonth`, `tyHour`, `thienThuongSwap` | see file | no | hard-coded in `tuviRules.mjs` |

Test: 6 (varies every key over a sample of 240 inputs including leap months); Test: 8 (doc-drift guard against live `DEFAULT_SCHOOL` keys and counts). Wiring any further key needs a separate change (SP-11).

### 7. `Hỏa Tinh` / `Linh Tinh` duplicate `if (isDuong)` branches (byte-pin locked)
- Behaviour: in `backend/src/engine/tuviRules.mjs:172-176` (pre-`OD-CALC-LH-01` line range `:169-173`), the `if (isDuong) { ... } else { ... }` block assigns identical `(hoaStart, linhStart)` starting branches in both branches (`[3, 7, 11]` → `2, 4`; `[9, 1, 5]` → `3, 11`; `[6, 10, 2]` → `4, 11`; `[12, 4, 8]` → `10, 11`). Placement direction (`:177-178`) depends only on `isThuan` (`(gender === 1 && isDuong) || (gender === -1 && !isDuong)`).
- **Intentionally unchanged & double byte-pin-locked:** `backend/src/engine/tuviRules.mjs` is exact LF SHA-256 pinned to `38b34638d584f491fe7fc5fb24f1e32d2d85eb8cee2c6d48db88ed4621a597ec` in **both**:
  - [brightnessProfiles.test.mjs](../../backend/test/brightnessProfiles.test.mjs#L377) (`H-P0-3` / `0161af3` byte-reconstruction lock and `OD-CALC-LH-01` edit-revert lock)
  - [chart-synthesis.json](../knowledge/research/v3-p5-ref001-normalization-rebind/chart-synthesis.json#L231-L232) (and `:2658-2659`)
- Refactoring or removing those duplicate branches (even changing a single comment byte) breaks those byte-pin locks and requires a dedicated pin-rebind decision, not an incidental cleanup.
- Test: 7 (verifies `tuviRules.mjs` SHA-256 pin, identical `if (isDuong)`/`else` branch source text, and 144/144 `(chiYearIndex, hour)` layout invariance across both `isThuan` directions).

## Known limitations (recorded, not changed)

Historical limitations below concern the legacy converter and terminology. Calendar V4 supersedes its public range/meridian exposure; the original measurements remain in their linked audit reports.

- **L1. Out-of-range sentinel (fixed).** Outside the range, `solarToLunar` returns `lunarYear` 0 with empty `canName`/`chiName` and `null` `canIndex`/`chiIndex`. It formerly returned a fake "Canh Thân". In-range output is unchanged ([CALCULATION_AUDIT.md](../engineering/quality/CALCULATION_AUDIT.md) C-5).
- **L2/L3. Legacy range and pre-1800 tables (historical).** The converter's old 1200–2199 range and earlier gate correction are recorded in [CALCULATION_AUDIT.md](../engineering/quality/CALCULATION_AUDIT.md). Calendar V4 now rejects public birth dates before 1960. This does not validate or repair legacy pre-1800 tables; [GOLDEN_TEST_REFERENCE.md](GOLDEN_TEST_REFERENCE.md) retains provisional historical fixtures.
- **L5. Legacy pre-1968 meridian (historical evidence).** [TEMPORAL_SOURCE_VALIDATION_V2.md](../engineering/TEMPORAL_SOURCE_VALIDATION_V2.md) records H-MER observations on the legacy tables. Calendar V4 adopts owner-decided UTC+7 product overrides, while retaining the old converter/evidence. See the [owner decision record](../planning/OD_CALENDAR_V4_DECISION_RECORD.md); historical timezone reconstruction remains separate research.
- **L4. Tý terminology.** `schoolProfile.js:23` calls 23:00–00:00 "Tý muộn", while `docs/knowledge/schools.json:58` uses "Tý sớm" for the variant that changes the day at 23:00 (A9-07).

## Not in scope
No fortune semantics, no viewing-year (lưu niên) formula, and no runtime change. Any selector for these conventions needs its own change with fixtures on both sides of each boundary.
