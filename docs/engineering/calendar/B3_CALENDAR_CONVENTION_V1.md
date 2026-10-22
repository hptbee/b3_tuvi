# B3 calendar convention V1: `b3-vietnamese-utc7/v1` (2026-10-22)

**Status:** product convention specification for the sprint "Calendar V4 + Classical Đại hạn V1". It is binding on the adapter (Worker B, `backend/src/calendar/b3Calendar.js`) and on the oracle tests (Worker C). It implements the owner decisions in [OD_CALENDAR_V4_DECISION_RECORD](../../planning/OD_CALENDAR_V4_DECISION_RECORD.md) (OD-CAL-01 to OD-CAL-04) and the design in [CALENDAR_V4_DAIHAN_PLAN](../../planning/CALENDAR_V4_DAIHAN_PLAN.md) §2. The public contract is [PUBLIC_API_CONTRACT_V1](../PUBLIC_API_CONTRACT_V1.md) §11.

Scope limits:
- This is an engineering and product convention. It is not a claim that every Vietnamese calendar of the period used UTC+7, and it is not expert-verified.
- No pre-1960 historical research was done for this document (OD-CAL-03). Historical statements below are pointers to the existing V3 research.
- The expected list in §6 was derived independently of `backend/src/calendar/**` and of Worker B's build, so that it can cross-check them.

## 1. Definition

`b3-vietnamese-utc7/v1` maps a Gregorian civil date to a lunisolar date `(lunarYear, lunarMonth, isLeapMonth, lunarDay)` by these rules:

1. **Civil day.** The day runs from 00:00 to 24:00 at UTC+7 (`Asia/Ho_Chi_Minh` standard time) on every date in the range. The input is a Gregorian calendar date. The birth hour does not enter the conversion.
2. **Month start.** A lunar month starts on the UTC+7 civil day that contains the true (astronomical) new moon.
3. **Month 11.** Month 11 is the month that contains the December solstice (apparent solar longitude 270°). The days are compared as UTC+7 civil days.
4. **Leap month.** If 13 month starts fall between two consecutive month-11 starts, the first month after month 11 that contains no principal term (zhongqi: solar longitude a multiple of 30°) is the leap month. It takes the number of the month before it.
5. **Tết and year.** Tết is month 1 day 1. Months 11 and 12 belong to the lunar year that ends at the next Tết. Can Chi follows from the lunar year by sexagenary arithmetic, as in the legacy converter.

These are the rules of the independent oracle (`independentLunisolar.mjs`, rules 1–5 in its header) evaluated at a fixed UTC+7 meridian.

## 2. Supported range

**1960-01-01 to 2199-12-31**, inclusive, as Gregorian civil dates (OD-CAL-01). The range is whole years, so a date is out of range exactly when its year is outside 1960–2199.

Outside the range the convention returns no lunar date. Every public chart entry point refuses the date with one error code, `DATE_OUT_OF_SUPPORTED_RANGE` (§4.4 and the API contract §11).

## 3. Relation to the legacy converter

The convention is implemented as a **versioned adapter**, not a new converter. `lunar.js` is unchanged and nothing relabels it.

- The adapter starts from `solarToLunar` (Hồ Ngọc Đức tables, `lunar.js`).
- A committed table of **override rows** changes the result only on the enumerated dates where the decided UTC+7 calendar differs from legacy.
- A committed table of **uncertainty rows** marks the dates that are `BOUNDARY_UNCERTAIN` (§5).
- Every other date returns the legacy value with certainty `COMPUTED`.

Why the overrides are few: the legacy tables follow UTC+8 for 1929–1967 and UTC+7 from 1968 ([CONVERTER_AUDIT_V3](CONVERTER_AUDIT_V3.md) CA-4, CA-5). Inside the range, the convention can therefore differ from legacy only before 1968, and only where a new moon or a principal term falls between UTC+8 and UTC+7 midnight (16:00–17:00 UT). From 1968 legacy and the convention use the same meridian. §6 confirms this: every decided difference lies in 1961–1967.

Values the adapter returns:

| Situation | Lunar date returned | `certainty` | `reason` |
| --- | --- | --- | --- |
| Decided, legacy agrees | legacy | `COMPUTED` | `null` |
| Decided, legacy differs (an override row) | the UTC+7 value | `COMPUTED` | `null` |
| Undecided (an uncertainty row) | the best astronomical estimate: the nominal date of the full JPL DE441 event fixture (equal to legacy except 2054-05-07..06-05, an override row with basis `NOMINAL_UNDER_UNCERTAINTY`) | `BOUNDARY_UNCERTAIN` | §5 |

*Revision 2026-10-23 (Lead ruling M1).* The first version kept legacy on every undecided day. For 2054-05-07..06-05, DE441 puts the new moon 27.9 s after UTC+7 midnight, so the nominal start is 05-08; legacy has 05-07, which would need a ΔT in 2054 above about 129 s, against 69 s observed in 2025. OD-CAL-02 says the default follows UTC+7 where legacy differs, so the value is now the nominal DE441 date, still flagged. 1967-07-07..08-05 stays legacy because DE441's nominal start (07-08) is the legacy day. The label stays `b3-vietnamese-utc7/v1` (V4 is unreleased). Dates after 2025-12-31 also carry the time-context convention reason `CALENDAR_FUTURE_DELTA_T_EXTRAPOLATED` (ΔT is predicted, not observed); it never changes a value. The expected JSON and the sentences below that say "legacy is kept" on uncertain days (the intro of this section, §6.3, the 2054 and 1967 notes) describe the first version and are updated by the Lead.
| Outside 1960–2199 | none | none | error `DATE_OUT_OF_SUPPORTED_RANGE` |

On every uncertain date in the range, the legacy value equals one of the two possible UTC+7 outcomes (§6.3, check 2). Since the M1 revision the returned value is the DE441 nominal one, which is also one of those two outcomes.

## 4. Uncertainty policy (OD-CAL-04)

OD-CAL-04 separates four things. They are kept separate here, in the data, and in the API.

| Layer | Question it answers | Where it lives | Effect at runtime |
| --- | --- | --- | --- |
| 1. B3 convention | Which rule does B3 apply? | §1–§3; label `b3-vietnamese-utc7/v1` | Defines every returned lunar date |
| 2. Astronomical-calculation confidence | Can the rule's outcome be computed reliably on this date? | §4.2, §5, `b3-calendar-v1-expected.json` | `certainty` and `reason` on every result |
| 3. Historical usage | What calendar did people in a region use at the time? | V3 research documents only | None. Documentation only |
| 4. Unsupported dates | Does B3 compute at all? | §2 | Refusal with `DATE_OUT_OF_SUPPORTED_RANGE` |

A historical disagreement (layer 3) does not make a date uncertain (layer 2). A date is uncertain only when the computation itself cannot decide it.

### 4.1 The B3 convention

The convention is a product choice (OD-CAL-02), applied across the whole range, including years in which some regions of Vietnam used another calendar. It is labelled on every result so that it is never mistaken for a historical fact.

### 4.2 Astronomical-calculation confidence

**Inputs.** Event instants come from the independent oracle (Meeus ch. 49 new moons, ch. 25 Sun, Espenak & Meeus 2006 ΔT). Where the fixture `publishedNewMoons.mjs` holds a JPL Horizons DE441 instant, that instant replaces the oracle's. Measured errors and margin derivations are in [ORACLE_V3](ORACLE_V3.md) §2–§3.

**Margins** (the oracle's `MARGINS.v3`):

| Event | Margin to UTC+7 midnight | Basis |
| --- | --- | --- |
| New moon, up to 2025 | 1 min | Measured ephemeris error 0.20 min max against DE441, plus the observed ΔT bound, with a 1 min floor |
| New moon, 2026 onwards | 10 min | ΔT is a prediction: 0.5 min plus 8 s plus 3σ (Huber) stays under the 10 min floor up to 2199. Published predictions already differ by 2–3 min after 2100. |
| Principal term, all years | 30 min | 2 × 10.3 min measured ch. 25 error, plus 3σ ΔT (7.1 min in 2199) = 27.7 min |

**Decision rule.** An event is **undecided** when its instant lies closer to UTC+7 midnight than its margin, unless one of these applies:
- A DE441 instant with observed ΔT (an event up to 2025) lies farther from midnight than its 0.15 min uncertainty. The event is then **decided** by published astronomy.
- After 2025, a DE441 instant **never** decides an event inside the floor. Its ΔT is the same prediction the oracle uses, and the floor (10 min, 30 min) applies to the published instant too.

Inside 1960–2199 no event needed the first exception: no event up to 2025 lies within its margin and has a decisive DE441 instant (1967-07-07 has one, but it is 3.6 s from midnight, inside the 1-min margin). The rule stays in force for later data. Every undecided event has basis `ORACLE_ONLY` (no published instant) or `DE441_UNDECIDED` (a published instant lies within the floor).

### 4.3 Historical usage (documentation only)

Historical calendar usage is recorded in [VN_HISTORICAL_CALENDAR_V3](VN_HISTORICAL_CALENDAR_V3.md) and [CALENDAR_PROFILES_V3](CALENDAR_PROFILES_V3.md) §6. It produces **no runtime window, no certainty flag and no override** in this convention. The examples that matter in the range:

- **North Vietnam before 1968.** The calendar used zone 8 (UTC+8). Decision 121/CP moved it to zone 7 from 1 January 1968. Tết 1965 is the visible case: 1965-02-01 at UTC+7 against 1965-02-02 at UTC+8. B3 uses 1965-02-01 (§6.2).
- **North and South, 1968–1975.** The South kept a UTC+8 calendar. Tết 1968 and 1969 differ by one day (North 1968-01-29 and 1969-02-16; South 1968-01-30 and 1969-02-17). So do the months starting 1974-12-13 and 1975-04-11. B3 follows the North (UTC+7) value, which legacy already returns.
- **South, 1955–1959.** Whether zone 7 or zone 8 was used for the lunar calendar is unresolved. This is outside the range anyway.

The V3 research profiles (`vn-reference-v1`, `vn-historical-experimental-v1`) keep these as UNRESOLVED windows for comparison work. That is internal reference (OD-CAL-03), not this convention.

### 4.4 Unsupported dates

A Gregorian date before 1960-01-01 or after 2199-12-31 is unsupported. It is refused, not converted with a warning. Malformed input (non-integers, a non-existent date such as 31 February) remains an input-validation error and is not a range error (contract §11).

## 5. Certainty codes

Every result in the range carries `certainty`:

| `certainty` | Meaning |
| --- | --- |
| `COMPUTED` | The lunar date follows from the convention, and every event that determines it is decided under §4.2. `reason` is `null`. |
| `BOUNDARY_UNCERTAIN` | The lunar date depends on an undecided event. The value returned is the best astronomical estimate (the DE441 nominal value), which is one of the convention's two possible outcomes (M1 revision). |

`reason` for `BOUNDARY_UNCERTAIN`:

| `reason` | Undecided event |
| --- | --- |
| `NEW_MOON_NEAR_LOCAL_MIDNIGHT` | A true new moon within its margin of UTC+7 midnight |
| `PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT` | A principal term (including the December solstice) within 30 min of UTC+7 midnight |

**Exactly which civil days are `BOUNDARY_UNCERTAIN`.** For each undecided event E:
1. Build the nominal calendar.
2. Build the calendar again, with only E moved to the adjacent civil day on the other side of UTC+7 midnight.
3. A civil date in the range is uncertain because of E when its lunar `(year, month, isLeapMonth, day)` differs between the two builds.

The `BOUNDARY_UNCERTAIN` days are the union over all undecided events.

Consequences of the rule:
- **New moon after midnight (nominal day D, alternative D − 1).** The uncertain days are D − 1 through the day before the next month start. This is the whole month plus one day.
- **New moon before midnight (nominal D, alternative D + 1).** The uncertain days are D through the day before the next month start. D − 1 is the last day of the previous month in both builds, so it is **not** uncertain.
- **Numbering.** When moving the event changes Tết, the leap month or month 11, every day whose number changes is included. Example: 2183, where the leap month moves and 59 days change.
- **No effect.** An undecided event that changes no civil date (for example, a principal term far from any month boundary) makes no day uncertain.

If a day were uncertain for both reasons, `reason` would be `NEW_MOON_NEAR_LOCAL_MIDNIGHT`. No such day exists in V1.

`PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT` currently applies to **0 days**. It stays in the enum because the rule defines it and a future data revision may need it (§7).

The flag describes the computation only:
- It says nothing about the birth hour, which does not enter the conversion.
- It says nothing about historical usage.
- It is not a statement about the chart's interpretation.

## 6. Expected list and derivation note

The committed result is [b3-calendar-v1-expected.json](b3-calendar-v1-expected.json) (schema `b3-calendar-expected/v1`). It holds:
- the differing spans, with the legacy and B3 lunar values at each end and the causing new moon;
- the uncertain spans, with reason, basis, event instant, nominal and alternative local day, the fields that can change, and whether legacy equals the nominal value;
- the counts by reason, basis and decade;
- the undecided events that affect no date.

### 6.1 Method

A scratch script, not committed, did the following:
- It imported only `backend/test/fixtures/independentLunisolar.mjs` (`computeEvents`, the astronomy and `newMoonMarginMinutes`), `backend/test/fixtures/publishedNewMoons.mjs` (`horizonsNewMoon`, `horizonsTerm`, `publishedUt`) and `solarToLunar` as a black box.
- It did not import `backend/src/calendar/**`, `buildCalendarProfiles.mjs` or the generated profile tables.

Steps:
1. **Events.** Oracle new moons and principal terms for 1957–2201 were computed. For 185 new moons and 70 terms in that window, the DE441 instant replaced the oracle's. The fixture's other DE441 rows fall outside the window. That includes the 18 term rows without a Horizons ΔT, which are from 1805–1806 and 1890.
2. **Classification.** Each event was classified under §4.2. The result is 153 undecided events in the range: 37 new moons and 116 principal terms.
3. **Nominal calendar.** The script assembled its own nominal calendar (§1 rules) and mapped every civil day from 1960-01-01 to 2199-12-31. As a cross-check, Tết and the leap month equal the oracle's own `buildCalendar` for every lunar year 1960–2199.
4. **Uncertain days.** For each undecided event, the script moved that event across midnight, rebuilt the calendar and recorded every changed civil day (§5).
5. **Legacy comparison.** `solarToLunar` was compared with the nominal calendar on every day. A difference on a decided day is a **differing** date (an override row). A difference on an uncertain day keeps legacy.

### 6.2 Results, 1960–2199

**Differing dates (overrides): 4 spans, 120 days, all in 1961–1967. None after 1967, and none in 2101–2199.**

| Span | Days | Legacy (first → last) | B3 `b3-vietnamese-utc7/v1` (first → last) | New moon (UT), minutes from UTC+7 midnight | Instant |
| --- | --- | --- | --- | --- | --- |
| 1961-05-14 to 1961-06-12 | 30 | 30/3 → 29/4 Tân Sửu | 1/4 → 30/4 Tân Sửu | 1961-05-14 16:54, −5.9 | oracle |
| 1964-10-05 to 1964-11-03 | 30 | 30/8 → 29/9 Giáp Thìn | 1/9 → 30/9 Giáp Thìn | 1964-10-05 16:20, −40.5 | oracle |
| 1965-02-01 to 1965-03-02 | 30 | 30/12 Giáp Thìn → 29/1 Ất Tị | 1/1 → 30/1 Ất Tị (Tết 1965-02-01) | 1965-02-01 16:36, −24.5 | DE441 |
| 1967-12-01 to 1967-12-30 | 30 | 30/10 → 29/11 Đinh Mùi | 1/11 → 30/11 Đinh Mùi | 1967-12-01 16:10, −50.4 | oracle |

Notation: day/month; no leap months are involved. In each span, B3 starts the month one day earlier than legacy, and every day of the month shifts by one. 1965-02-01 also changes the lunar year (Giáp Thìn → Ất Tị).

**Uncertain dates (`BOUNDARY_UNCERTAIN`): 37 spans, 1,139 days.**
- All 1,139 days have reason `NEW_MOON_NEAR_LOCAL_MIDNIGHT`; `PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT` has 0. None of the 116 undecided principal terms changes any date.
- By basis: `ORACLE_ONLY` 900 days (29 events) and `DE441_UNDECIDED` 239 days (8 events).
- By period: 1960–2100 has 540 days (18 events); 2101–2199 has 599 days (19 events).
- The lunar **year** can change on only 4 days: the Tết candidates 2117-02-01, 2175-01-22, 2179-02-06 and 2199-01-26.

| Decade | 1960s | 2030s | 2050s | 2060s | 2070s | 2080s | 2090s | 2110s | 2120s | 2130s | 2140s | 2150s | 2170s | 2180s | 2190s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Days | 30 | 30 | 60 | 30 | 210 | 120 | 60 | 90 | 30 | 120 | 60 | 90 | 90 | 89 | 30 |

Every other decade has 0 uncertain days.

In the table below:
- "Nominal / alt" is the nominal and the alternative month-start day (MM-DD).
- "Legacy equals" says which outcome `solarToLunar` returns on those days. Bold rows are the 2 spans where legacy differs from the nominal value. The adapter keeps legacy there.

| Uncertain span | Days | New moon (UT) | Min from UTC+7 midnight | Basis | Nominal / alt | Fields that can change | Legacy equals |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **1967-07-07 to 1967-08-05** | 30 | 1967-07-07 17:00 | −0.04 | oracle only | 07-07 / 07-08 | month, day | **alternative** |
| 2031-04-21 to 2031-05-20 | 30 | 2031-04-21 16:57 | −2.97 | oracle only | 04-21 / 04-22 | leap, day | computed |
| 2051-03-12 to 2051-04-10 | 30 | 2051-03-12 16:52 | −7.83 | oracle only | 03-12 / 03-13 | month, day | computed |
| **2054-05-07 to 2054-06-05** | 30 | 2054-05-07 17:00 | +0.47 | DE441, undecided | 05-08 / 05-07 | month, day | **alternative** |
| 2062-12-30 to 2063-01-28 | 30 | 2062-12-30 16:57 | −3.31 | oracle only | 12-30 / 12-31 | month, day | computed |
| 2070-12-02 to 2070-12-31 | 30 | 2070-12-02 16:53 | −6.53 | oracle only | 12-02 / 12-03 | month, day | computed |
| 2072-12-09 to 2073-01-07 | 30 | 2072-12-09 16:59 | −1.2 | oracle only | 12-09 / 12-10 | month, day | computed |
| 2073-08-03 to 2073-09-01 | 30 | 2073-08-03 17:04 | +3.79 | oracle only | 08-04 / 08-03 | month, day | computed |
| 2073-12-28 to 2074-01-26 | 30 | 2073-12-28 16:55 | −4.9 | oracle only | 12-28 / 12-29 | month, day | computed |
| 2077-11-15 to 2077-12-14 | 30 | 2077-11-15 17:00 | −0.17 | oracle only | 11-15 / 11-16 | month, day | computed |
| 2078-11-04 to 2078-12-03 | 30 | 2078-11-04 16:56 | −3.97 | oracle only | 11-04 / 11-05 | month, day | computed |
| 2079-08-26 to 2079-09-24 | 30 | 2079-08-26 17:02 | +2.35 | oracle only | 08-27 / 08-26 | month, day | computed |
| 2084-03-06 to 2084-04-04 | 30 | 2084-03-06 17:04 | +3.57 | oracle only | 03-07 / 03-06 | month, day | computed |
| 2084-08-01 to 2084-08-30 | 30 | 2084-08-01 17:04 | +3.93 | oracle only | 08-02 / 08-01 | month, day | computed |
| 2085-10-18 to 2085-11-16 | 30 | 2085-10-18 17:00 | −0.46 | oracle only | 10-18 / 10-19 | month, day | computed |
| 2086-04-13 to 2086-05-12 | 30 | 2086-04-13 16:53 | −7.11 | oracle only | 04-13 / 04-14 | month, day | computed |
| 2090-09-23 to 2090-10-22 | 30 | 2090-09-23 17:03 | +2.71 | oracle only | 09-24 / 09-23 | leap, day | computed |
| 2099-09-14 to 2099-10-13 | 30 | 2099-09-14 16:50 | −9.62 | oracle only | 09-14 / 09-15 | month, day | computed |
| 2110-10-13 to 2110-11-11 | 30 | 2110-10-13 17:09 | +8.8 | oracle only | 10-14 / 10-13 | month, day | computed |
| 2114-04-05 to 2114-05-04 | 30 | 2114-04-05 17:04 | +3.87 | oracle only | 04-06 / 04-05 | month, day | computed |
| 2117-02-01 to 2117-03-02 | 30 | 2117-02-01 17:10 | +9.54 | DE441, undecided | 02-02 / 02-01 | year, month, day | computed |
| 2125-01-04 to 2125-02-02 | 30 | 2125-01-04 16:57 | −2.89 | oracle only | 01-04 / 01-05 | month, day | computed |
| 2130-05-07 to 2130-06-05 | 30 | 2130-05-07 16:58 | −1.91 | oracle only | 05-07 / 05-08 | month, day | computed |
| 2131-12-19 to 2132-01-17 | 30 | 2131-12-19 16:56 | −3.87 | oracle only | 12-19 / 12-20 | month, day | computed |
| 2134-07-21 to 2134-08-19 | 30 | 2134-07-21 16:53 | −6.75 | oracle only | 07-21 / 07-22 | month, leap, day | computed |
| 2138-04-09 to 2138-05-08 | 30 | 2138-04-09 17:04 | +3.5 | oracle only | 04-10 / 04-09 | month, day | computed |
| 2141-06-04 to 2141-07-03 | 30 | 2141-06-04 16:52 | −7.79 | oracle only | 06-04 / 06-05 | month, day | computed |
| 2149-08-03 to 2149-09-01 | 30 | 2149-08-03 17:03 | +3.27 | oracle only | 08-04 / 08-03 | month, day | computed |
| 2150-05-26 to 2150-06-24 | 30 | 2150-05-26 16:59 | −0.6 | DE441, undecided | 05-26 / 05-27 | month, day | computed |
| 2153-10-17 to 2153-11-15 | 30 | 2153-10-17 17:01 | +1.25 | oracle only | 10-18 / 10-17 | month, day | computed |
| 2159-05-17 to 2159-06-15 | 30 | 2159-05-17 16:58 | −1.84 | oracle only | 05-17 / 05-18 | month, day | computed |
| 2171-03-06 to 2171-04-04 | 30 | 2171-03-06 16:51 | −9.13 | oracle only | 03-06 / 03-07 | month, day | computed |
| 2175-01-22 to 2175-02-20 | 30 | 2175-01-22 17:00 | −0.4 | DE441, undecided | 01-22 / 01-23 | year, month, day | computed |
| 2179-02-06 to 2179-03-07 | 30 | 2179-02-06 17:05 | +4.56 | DE441, undecided | 02-07 / 02-06 | year, month, day | computed |
| 2183-04-22 to 2183-06-19 | 59 | 2183-05-21 17:06 | +6.28 | DE441, undecided | 05-22 / 05-21 | month, leap, day | computed |
| 2188-04-26 to 2188-05-25 | 30 | 2188-04-26 17:02 | +1.87 | oracle only | 04-27 / 04-26 | month, day | computed |
| 2199-01-26 to 2199-02-24 | 30 | 2199-01-26 16:58 | −2.12 | DE441, undecided | 01-26 / 01-27 | year, month, day | computed |

The two bold rows:
- **1967-07-07.** The Meeus oracle puts the new moon 0.04 min before UTC+7 midnight. The DE441 instant ([ORACLE_V4](ORACLE_V4.md)) is 3.6 s *after*, so the nominal start is 07-08, the legacy day. It is inside the margin, so it stays flagged and the value equals legacy.
- **2054-05-07.** The DE441 instant is 0.47 min after midnight, with ΔT predicted. Legacy starts the month on 05-07; the nominal UTC+7 day is 05-08. Since the M1 revision the convention returns 05-08 (a nominal-under-uncertainty override), still flagged.

### 6.3 Checks

1. **Single-event vs. pair moves.** 110 pairs of undecided events less than 400 days apart were moved together. They changed **no** day outside the single-event union, so moving one event at a time is complete for this range.
2. **Legacy on uncertain days.** On all 1,139 uncertain days, legacy equals the nominal value or the moved-event value of one of that day's events.
3. **Own assembly vs. oracle.** Tết and the leap month equal the oracle's `buildCalendar` for every lunar year 1960–2199.
4. **Margins.** The closest decided new moon is 1998-09-20 17:01 UT, 1.43 min after midnight. It is oracle-only and decided under the 1 min margin up to 2025.

### 6.4 Reconciliation with the Lead's measurement (astro-utc7-v1, 1960–2100)

- **Differing spans: confirmed.** The same 4 spans and 120 days were found, and there is none in 2101–2199.
- **Near days: 552 measured by the Lead, 540 here. The 12-day gap is explained, not a disagreement about events.** The 18 events of 1960–2100 are the same.
  - The V3 profile guard is per month: it withholds the whole START month **and always the day before it** (CALENDAR_PROFILES_V3 §3).
  - Under §5's exact rule, the day before is uncertain only when the new moon is *after* midnight.
  - 12 of the 18 events in 1960–2100 are *before* midnight. Their day before (1967-07-06, 2031-04-20, 2051-03-11, 2062-12-29, 2070-12-01, 2072-12-08, 2073-12-27, 2077-11-14, 2078-11-03, 2085-10-17, 2086-04-12, 2099-09-13) keeps the same lunar date in both outcomes.
  - 540 + 12 = 552.
  - Over 1960–2199 the per-month guard would flag 1,161 days: 1,139 plus 22 such days (10 more in 2101–2199).
  - This reconciliation is arithmetic. The profile file was not opened.
- **Consequence for the adapter.** It must flag the 1,139 days of §5's per-day rule, not the per-month guard of the research profiles. Otherwise it flags 22 dates whose lunar date is certain.

### 6.4a Independent DE441 sweep (ORACLE_V4) and the conservative floor

[ORACLE_V4](ORACLE_V4.md) gives DE441 instants for every new moon and principal term from 1959 to 2200. Its results:
- The same 4 override spans.
- 539 DE441-undecided days, with ΔT uncertainty of 8 s + 3σ after 2025. These are a strict subset of the 1,139 days flagged here.
- The other 600 flagged days come from 20 events after 2025 that lie inside the oracle's 10-minute floor but outside the DE441 ΔT interval. Legacy equals the DE441 value on every one of them.
- **1967-07-07:** the DE441 instant is 3.6 s after midnight, so the nominal start is 07-08, the legacy day. It is inside the margin, so it stays flagged.

**Decision for V1 (Lead).** Keep the 10-minute floor, so the product flags 1,139 days. Over-flagging only adds a cautious notice; under-flagging would conceal uncertainty (OD-CAL-04). Tightening to the DE441 ΔT interval would unflag the 600 days without changing any lunar value, which needs no new label (§7). That is an evidence-backed option for a later revision.

**Year-uncertain dates (review L3).** The four dates (2117-02-01, 2175-01-22, 2179-02-06, 2199-01-26) follow from the 10-minute floor. Under DE441 with the 3σ ΔT interval, only the last three remain; 2117 is uncertain only because of the conservative floor.

### 6.5 Follow-ups (not done here)

- **1967-07-07.** A DE441 sample of this one new moon would decide the month only if the published instant lies more than 0.15 min from midnight. The oracle is within 0.2 min of DE441, so the sample may still leave it undecided. This is astronomy, not pre-1960 historical research. A change follows §7.
- **Worker C.** Worker C's 2101–2199 evaluation (ORACLE_V4) should reproduce the 19 post-2100 events and 599 days, or explain the difference.

## 7. Change control

- **Label.** `b3-vietnamese-utc7/v1` names the rules (§1), the range (§2), the margins and decision rule (§4.2) and the expected list (§6).
- **When the label changes.** Any change that alters a returned lunar date for any civil date requires a new label (`/v2`). Examples: a new decided event that turns an uncertain span into an override, a margin change, or a range change.
- **Certainty-only changes.** A change that only moves days between `COMPUTED` and `BOUNDARY_UNCERTAIN`, with the returned lunar date unchanged, keeps the label. It is recorded as a dated revision of this document and of the expected JSON.
- **Regeneration.** The adapter's override and uncertainty rows are generated by Worker B's build script. They must equal `b3-calendar-v1-expected.json` day for day. A mismatch is a test failure, not a reason to edit either side silently.
