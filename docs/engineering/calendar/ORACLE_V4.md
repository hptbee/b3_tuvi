# Calendar oracle V4: independent expected values for `b3-vietnamese-utc7/v1` (2026-10-22)

**Owner:** Worker C (Calendar V4 sprint, [plan](../../planning/CALENDAR_V4_DAIHAN_PLAN.md), owner decisions [OD-CAL-01..05](../../planning/OD_CALENDAR_V4_DECISION_RECORD.md)). **Scope:** expected lunar dates for the B3 default convention (Vietnamese lunisolar calendar on UTC+7) over 1960-01-01..2199-12-31, and a black-box test of the adapter `convertB3`. It follows on from [ORACLE_V3](ORACLE_V3.md) and [VN_HISTORICAL_CALENDAR_V3](VN_HISTORICAL_CALENDAR_V3.md). Engineering calendar evidence only. No pre-1960 research was done (OD-CAL-03).

**Outputs:**
- [de441Utc7Events.mjs](../../../backend/test/fixtures/de441Utc7Events.mjs): the JPL DE441 instant of every new moon (2,976) and every principal term (2,887) from 1959-09 to 2200-04.
- [b3Utc7References.mjs](../../../backend/test/fixtures/b3Utc7References.mjs): the published Vietnamese statements, the calendar rule applied to the DE441 civil days, the certainty of every day, and the hand-written and generated reference rows.
- [b3CalendarOracle.test.mjs](../../../backend/test/b3CalendarOracle.test.mjs): 8 tests, offline, about 0.6 s. Five check the evidence alone; three check `convertB3` (contract and range edges, all reference rows, and a sweep of all 87,659 civil days).

Nothing in these files imports `backend/src` except the adapter under test. No expected value comes from the adapter, from the legacy converter (`lunar.js`) or from the Meeus oracle (`independentLunisolar.mjs`). The Meeus oracle served only to centre the Horizons sampling windows, and every root had to lie inside its window.

## 1. Sources and independence levels

All sources were read on 2026-10-22: web pages through WebSearch and WebFetch, and the Horizons API as response text parsed by a script. Nothing was downloaded as a file. **The web was reachable.**

| Level | Meaning | Rows |
| --- | --- | --- |
| PUBLISHED_REFERENCE | A government Tết holiday notice of the Ministry of Labour, Invalids and Social Affairs, read in the full notice text (reproduced on luatvietnam.vn, hethongphapluat.com or hoatieu.vn) | 24 statements from 7 notices (2011–2022) |
| PUBLISHED_SECONDARY | A national newspaper reporting the official calendar or a notice | 33: 23 from 7 articles (2011–2026) plus the 10 Vietnamese rows of V3 (Nhân Dân 2006, SGGP 2006, VietNamNet 2024, VnEconomy 2024, Báo Văn Hóa 2025, DePastino 2025 for the North's Tết 1968) |
| PUBLISHED_ASTRONOMY | Decided by the DE441 instant with observed ΔT, 1968–2025, when UTC+7 was the civil meridian (North from 1968, unified Vietnam from 1976) | 200 generated rows; 21,185 swept days |
| COMPUTED_FROM_PUBLISHED_ASTRONOMY | Decided by the DE441 instant with observed ΔT, 1960–1967. Vietnam's civil calendar then was not UTC+7, so these are B3 convention values, not historical dates. | 26 generated rows plus 16 hand-written rows (the four changed months); 2,892 swept days |
| PUBLISHED_ASTRONOMY_PREDICTED_DELTA_T | The DE441 dynamical-time instant with the Espenak & Meeus (2006) ΔT prediction ± (8 s + 3σ Huber), 2026–2199. A computation: decided only outside the interval. | 667 decided and 39 undecided generated rows; 63,043 decided and 509 undecided swept days |
| SAME_LINEAGE | Hồ Ngọc Đức pages (the legacy tables are his) | 5 V3 rows, checked and never counted |

Every published statement agrees with the DE441 calendar. In detail:
- The 57 independent dated statements equal it, and so do the 5 same-lineage ones.
- So do the 6 relative Tết statements of Nhân Dân 2006 (Tết 1968, 1969, 2007, 2030 and 2053 one day before China, and 1985 one month before), resolved against the HKO rows.

Not located: a government notice or newspaper statement for 1976–2010. The searches only found modern back-projections, which are not evidence. No lịch vạn niên site or Hồ Ngọc Đức mirror was used as a new source.

**Statements by year** (solar date = lunar day/month, lunar year named by the source):

| Year | Source | Statements |
| --- | --- | --- |
| 2011 | Báo Pháp Luật 05/01/2011 | 2011-01-31 = 28/12, 02-01 = 29/12, 02-02 = 30/12 Canh Dần, 02-05 = 3/1, 02-07 = 5/1, 04-11 = 9/3, 04-12 = 10/3 |
| 2012 | Notice 4713/TB-BLĐTBXH | 2012-01-27 = 5/1 Nhâm Thìn, 02-04 = 13/1 |
| 2013 | Tiền Phong 24/11/2012 | 2013-02-09 = 29/12, 02-15 = 6/1, 02-17 = 8/1, 02-23 = 14/1 |
| 2014 | Notice 5083/TB-BLĐTBXH | 2014-01-28 = 28/12 Quý Tỵ, 02-05 = 6/1 Giáp Ngọ |
| 2015 | Báo Đầu tư 12/12/2014 | 2015-02-15 = 27/12, 02-17 = 29/12, 02-21 = 3/1, 02-23 = 5/1 |
| 2016 | Notice 4659/TB-BLĐTBXH | 2016-02-06 = 28/12, 02-07 = 29/12, 02-11 = 4/1, 02-14 = 7/1 |
| 2017 | Notice 4699/TB-LĐTBXH | 2017-01-26 = 29/12, 01-28 = 1/1, 01-29 = 2/1, 01-31 = 4/1, 02-01 = 5/1 |
| 2018 | Notice 5427/TB-LĐTBXH | 2018-02-14 = 29/12, 02-17 = 2/1, 02-18 = 3/1, 02-20 = 5/1 |
| 2019 | VnBusiness 09/11/2018 | 2019-02-02 = 28/12, 02-10 = 6/1 |
| 2020 | Notice 4544/TB-LĐTBXH | 2020-01-23 = 29/12, 01-25 = 1/1, 01-26 = 2/1, 01-28 = 4/1, 01-29 = 5/1 |
| 2021 | Luật sư Việt Nam 05/01/2021 | 2021-02-10 = 29/12, 02-16 = 5/1 |
| 2022 | VnEconomy 17/01/2022 | 2022-01-31 = 29/12, 02-04 = 4/1 |
| 2023 | Notice 5034/TB-LĐTBXH | 2023-01-20 = 29/12, 01-26 = 5/1 |
| 2027 | CafeF 10/10/2026 (Ministry of Home Affairs notice) | 2027-02-04 = 28/12 Bính Ngọ, 02-10 = 5/1 Đinh Mùi |

Two pages (both on hethongphapluat.com) contained text addressed to AI readers. It was ignored, and only the notice text was used.

## 2. Method

**DE441 instants.** The query is the V3 one: the Horizons API, apparent geocentric ecliptic-of-date longitudes of the Moon and the Sun at three dynamical times 0.02 d apart. The instant is the quadratic root (`horizonsNewMoon` / `horizonsTerm`).
- **Overlap with V3:** 185 new moons and 70 terms are also V3 raw-sample rows. The new roots reproduce them to 0.000 s; the test allows 1 s.
- **Refined instants:** the 9 new moons within 1.5 min of UTC+7 midnight were re-sampled at ±0.0005 d. The 0.02 d roots differ from the refined ones by at most 0.42 s.
- **UT up to 2025:** TT minus the Horizons TDB−UT, which is TDB−UTC from 1962, so these are civil-time instants.
- **UT after 2025:** TT minus the Espenak & Meeus 2006 prediction, ± (8 s + 3σ Huber), as in ORACLE_V3 §1.

**Rule.** The rule is applied to the UTC+7 civil day of each instant. It was written from its statement, not ported:
- a month starts on the day of the new moon;
- month 11 contains the December solstice;
- in a 13-month sui, the first month after month 11 without a principal term is the leap month;
- month 1 day 1 is Tết.

**Certainty (OD-CAL-04).**
- An event is UNDECIDED when it is within its margin of UTC+7 midnight:
  - up to 2025, 1 min (the Lead's margin; the instant itself is good to 0.15 min);
  - after 2025, the 3σ interval.
- A day is uncertain when its lunar date changes if one undecided event moves to the other side of midnight. Its candidates are the two values.
- Moving all undecided events together changes exactly the union of the single moves. There is no interaction, and the test checks this.
- In 1960–2025 the only event between 0.15 and 1 min of midnight is the 60° term of 2004-05-20 (0.77 min before). It moves no date, so both margins give the same uncertain days.

**What the test requires of `convertB3`:**
- **Decided days (87,120):** the adapter's lunar date equals the DE441 value. It may still flag the day BOUNDARY_UNCERTAIN, being more conservative, but any value difference must be pinned with a reason. The pin list is empty.
- **Uncertain days (539):** the adapter must flag every one BOUNDARY_UNCERTAIN with a reason, and its value must be one of the candidates.
- **Range:** 1960-01-01 and 2199-12-31 are accepted. 1959-12-31, 2200-01-01 and dates in 1200, 1800, 1900 and 2500 are refused with `DATE_OUT_OF_SUPPORTED_RANGE`. 2023-02-29, 2100-02-29, 2000-04-31 and month 13 are refused with `INVALID_DATE`.
- **Changed months:** the four 1960–1967 months must be `COMPUTED`, not flagged.

## 3. Results

**Expected-value counts:**
- 62 published statements: 24 PUBLISHED_REFERENCE, 33 PUBLISHED_SECONDARY and 5 SAME_LINEAGE.
- 934 generated DE441 rows: 240 Tết, 240 Tết eves, 89 leap starts, 89 leap eves, and 276 rows around the 138 new moons within 30 min of midnight.
- 16 changed-month rows, 13 requested-year rows and 18 refined-event rows.
- The full sweep of 87,659 days.

**DE441 calendar vs the legacy converter:** exactly 120 decided days differ, in four 30-day spans, all in 1960–1967. There are none in 1968–2199, including 2101–2199. On all 539 uncertain days the legacy value is one of the two candidates.

**The four changed months (c), checked against DE441.** Each new moon falls before UTC+7 midnight but after UTC+8 midnight, and is decided:

| Span (UTC+7 value) | DE441 new moon, UT | UTC+7 | UTC+8 | Legacy | B3 |
| --- | --- | --- | --- | --- | --- |
| 1961-05-14..06-12 | 1961-05-14 16:54 | 23:54 (5.9 min before midnight) | 05-15 00:54 | 30/3, then month 4 from 05-15 | 1/4 … 30/4 |
| 1964-10-05..11-03 | 1964-10-05 16:20 | 23:20 | 10-06 00:20 | 30/8, then month 9 from 10-06 | 1/9 … 30/9 |
| 1965-02-01..03-02 | 1965-02-01 16:36 | 23:36 | 02-02 00:36 | 30/12/1964 (Tết 02-02) | 1/1/1965 … 30/1 |
| 1967-12-01..12-30 | 1967-12-01 16:10 | 23:10 | 12-02 00:10 | 30/10, then month 11 from 12-02 | 1/11 … 30/11 |

The next month starts on the same civil day in both calendars (06-13, 11-04, 03-03 and 12-31).

**1985 (d).**
- The December solstice is at 1984-12-21 16:23 UT, which is 23:23 UTC+7 and 00:23 on 12-22 at UTC+8. The new moon is at 1984-12-22 11:47 UT.
- At UTC+7 the solstice therefore falls in the month that starts 1984-11-23 (month 11), and 1984-12-22 starts month 12. At UTC+8 the 12-22 month is month 11, and China has leap 10 in 1984.
- The Vietnamese 1984–85 sui has 13 months, and the leap is month 2 (1985-03-21..04-19). Tết is 1985-01-21, one month before China's 02-20.
- Expected rows: 1984-11-23 = 1/11; 12-21 = 29/11; 12-22 = 1/12; 1985-01-20 = 30/12; 01-21 = 1/1; 02-20 = 1/2; 03-21 = 1/2 leap; 04-19 = 30/2 leap; 04-20 = 1/3.
- All are decided and match the adapter. Nhân Dân 2006 states the one-month offset.

**2007 (d).**
- The Tết new moon is at 2007-02-17 16:14 UT, which is 23:14 UTC+7 and 00:14 on 02-18 at UTC+8.
- Tết is therefore 2007-02-17, one day before China. 02-16 is 29/12 (the month 12 that started on 01-19 has 29 days), and 02-18 is 2/1.
- 2006-06-25 = 1/6. All are decided and match the adapter. Nhân Dân 2006, SGGP 2006 and the HND row agree.

**Modern and future boundary years** (decided unless listed in §4):
- 2033 has leap 11 at UTC+7 too, with Tết 2033-01-31.
- 2031 has leap 3, starting 2031-04-21. Its new moon is 3.06 min before midnight; the interval is ±0.47.
- 2057, 2089 and 2097 (the HKO UTC+8 near cases) are decided at UTC+7.
- 2117: Tết is 02-02, with the new moon 9.5 min after midnight and an interval of ±3.2.

**The Lead's two dates:**

| Event | DE441 (refined) | Oracle (A) | Margin | Status |
| --- | --- | --- | --- | --- |
| New moon 1967-07-07 | 17:00:03.6 UTC = **3.6 s after** UTC+7 midnight, so the nominal start is 1967-07-08 (the legacy day) | 0.04 min **before** midnight (nominal 07-07) | 1 min (observed ΔT) | **UNDECIDED.** 1967-07-07..08-05 (30 days) is flagged. The legacy value is a candidate. DE441 contradicts the oracle's side, but 3.6 s is inside the margin. |
| New moon 2054-05-07 | 27.9 s after midnight, so the nominal start is 2054-05-08 | – | ±1.01 min (3σ, 2054) | **UNDECIDED.** 2054-05-07..06-05 (30 days). Legacy has the alternative day (05-07) on all 30 days. |

## 4. 2101–2199: how the ΔT extrapolation makes near-midnight events undecidable

After 2025, UT = TT − ΔT, and ΔT is a prediction. The DE441 dynamical-time instant is good to well under a second, so the whole uncertainty is in ΔT:
- **The interval:** ±(8 s + 3σ Huber), which is 2.9 min in 2110, 4.6 min in 2150 and 7.3 min in 2199.
- **The model spread:** published predictions already disagree. AstroPixels (Espenak's current prediction) puts the 2101–2199 new moons 2–3.2 min later than the 2006 polynomial (ORACLE_V3 §2).
- **Coverage:** every event that the later prediction would move across midnight (at −3.2 to 0 min) is already inside the 3σ interval.
- **The effect:** any new moon within a few minutes of UTC+7 midnight has no decidable civil day. A whole 30-day month is then uncertain by one day. The lunar year changes as well when it is Tết, and a leap month moves too when the event decides the leap.
- **Principal terms:** none of the undecided terms moves any date.

**Uncertain under the published 3σ interval (12 events, 389 days):**

| New moon UT (DE441 TT − predicted ΔT) | UTC+7 | Minutes from midnight | ±3σ | Uncertain days | What changes |
| --- | --- | --- | --- | --- | --- |
| 2125-01-04 16:57 | 01-04 23:57 | −2.94 | 3.55 | 2125-01-04..02-02 (30) | Month 12 of 2124 starts 01-04 or 01-05 |
| 2130-05-07 16:58 | 05-07 23:58 | −1.89 | 3.77 | 2130-05-07..06-05 (30) | Month 4 start |
| 2138-04-09 17:03 | 04-10 00:03 | +3.49 | 4.13 | 2138-04-09..05-08 (30) | Month 3 start (04-10 or 04-09) |
| 2149-08-03 17:03 | 08-04 00:03 | +3.27 | 4.65 | 2149-08-03..09-01 (30) | Month 7 start |
| 2150-05-26 16:59 | 05-26 23:59 | −0.60 | 4.69 | 2150-05-26..06-24 (30) | Month 5 start |
| 2153-10-17 17:01 | 10-18 00:01 | +1.33 | 4.84 | 2153-10-17..11-15 (30) | Month 9 start |
| 2159-05-17 16:58 | 05-17 23:58 | −1.88 | 5.13 | 2159-05-17..06-15 (30) | Month 4 start |
| 2175-01-22 17:00 | 01-23 00:00 (−24 s) | −0.40 | 5.95 | 2175-01-22..02-20 (30) | **Tết 2175** (01-22 or 01-23); the lunar year changes on 01-22 |
| 2179-02-06 17:05 | 02-07 00:05 | +4.55 | 6.16 | 2179-02-06..03-07 (30) | **Tết 2179** (02-07 or 02-06) |
| 2183-05-21 17:06 | 05-22 00:06 | +6.29 | 6.37 | 2183-04-22..06-19 (59) | The leap month of 2183 (4 or 3) and its neighbour's day numbers |
| 2188-04-26 17:02 | 04-27 00:02 | +1.85 | 6.65 | 2188-04-26..05-25 (30) | Month 4 start |
| 2199-01-26 16:58 | 01-26 23:58 | −2.12 | 7.26 | 2199-01-26..02-24 (30) | **Tết 2199** (01-26 or 01-27); the later prediction gives 17:01 UT, which is 01-27 |

Also undecided in 2101–2199, but moving no date: the principal terms 300° of 2111-01-20 and of 2144-01-20, 180° of 2157-09-22, 210° of 2180-10-22, 60° and 270° of 2186, 120° of 2187-07-22 and 150° of 2194-08-22.

In 2026–2100 the undecided new moons are 2054-05-07, 2072-12-09, 2077-11-15 and 2085-10-18 (120 days). The 120° term of 2038 and the 150° term of 2074 move nothing.

**A wider margin (the oracle's 10 min floor), information only.**
- It adds 7 events in 2101–2199 that DE441 decides under 3σ: 2110-10-13 (+8.74), 2114-04-05 (+3.99), 2117-02-01 (+9.54, Tết 2117), 2131-12-19 (−3.99), 2134-07-21 (−6.72), 2141-06-04 (−7.85) and 2171-03-06 (−9.07). That is 210 more days.
- In 2026–2100 it adds 13 events (390 days): 2031, 2051, 2062, 2070, 2073 (twice), 2078, 2079, 2084 (twice), 2086, 2090 and 2099.
- On all 600 of these days the legacy value equals the DE441 nominal value. Flagging them is conservative, not a value change.

**Totals in 2101–2199:**
- No decided day differs from the legacy converter.
- 389 days are uncertain under 3σ (599 under a 10 min margin).
- The Tết dates of 2175, 2179 and 2199 and the leap month of 2183 are computationally unresolved.

## 5. Comparison with Worker A and with the adapter work in progress

**Worker A** (`b3-calendar-v1-expected.json`, read at the end only, not used for expected values):

| Item | A | C (this document) | Verdict |
| --- | --- | --- | --- |
| Override spans | 4 spans, 120 days | Same 4 spans, same values | Agree |
| Uncertain spans | 37 spans, 1,139 days (oracle 10 min floor after 2025; DE441 for 185 instants) | 17 events, 539 days (DE441 for every event, 3σ) | C's days are a subset of A's. The 600 extra A days are the 20 wider-margin events of §4; DE441 decides them, and legacy equals the DE441 value on every one. |
| 1967-07-07 | ORACLE_ONLY, nominal 07-07, legacy ≠ nominal | DE441: 3.6 s after midnight, nominal 07-08 = legacy | Both UNDECIDED, so the same flag. The nominal side differs: DE441 corrects the oracle's side. |
| 2054-05-07 | DE441_UNDECIDED, legacy ≠ nominal | Same | Agree |

**Adapter work in progress** (`claude/cv4-adapter`, merge `0283454`, run in a scratch mirror without merging):
- **8/8 pass.**
- **Sweep:** 87,120 decided days match, all 539 uncertain days are flagged with a candidate value, and the pin list is empty.
- **Extra flags:** 600 decided days are also flagged, equal to A's extra spans.
- **Mutation check:** a legacy-only adapter with no flags fails the row and sweep tests at 1961-05-14.

## 6. What remains computational-only

- **1960–1967.** All values are the B3 convention, not history: the North used UTC+8. This includes the four changed months and the 1967-07 uncertain month.
- **1968–2010.** No Vietnamese dated statement other than the 1968–1969 Tết, 1985 and 2006 rows was located. The values rest on DE441 with observed ΔT, which is strong astronomy but not a published Vietnamese calendar.
- **2026–2199.** No observation of ΔT can exist, so every value depends on a ΔT prediction. The decided values hold under ±3σ Huber, and the 539 uncertain days cannot be resolved by any present evidence.
- **The rule itself** (leap-month placement, month 11 by the solstice) is the stated Vietnamese rule. Its 1968–2027 output agrees with every published statement, but the rule is not separately sourced here.

## 7. Actions for the Lead (not done here)

- Register `test/b3CalendarOracle.test.mjs` in `runTests.mjs` (unit; about 0.6 s) and in `TEST_FIXTURES.md` under *Independent domain reference*, with the fixtures `b3Utc7References.mjs` and `de441Utc7Events.mjs`. Until then `fixtureClasses.test.mjs` flags it.
- The three adapter tests fail on this branch alone because `backend/src/calendar/b3Calendar.js` is not present. That is a deliberate UNKNOWN / INCOMPLETE, not a skip. Run them after the adapter merge.
- If the adapter ever changes a value on a decided day, add a `PINNED` entry with its reason in the test. Never pin to make an uncertain day pass.

## 8. Verification

- `node --test test/b3CalendarOracle.test.mjs` on this branch: tests 1–5 pass; tests 6–8 fail with "adapter not loadable", as expected.
- The same file against `claude/cv4-adapter` (scratch mirror): 8/8 pass, in 0.55 s.
- `node scripts/check-doc-links.mjs`: run at commit.
