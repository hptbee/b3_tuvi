# Calendar profiles V3: contract

Status: internal, opt-in, not wired to any runtime path. Plan: [CALENDAR_V3_PLAN](../../planning/CALENDAR_V3_PLAN.md) decisions 2 to 4.

## 1. What it is

`backend/src/calendar/calendarProfiles.js` is a registry of versioned lunisolar conversions. It exists to **compare** calendar conventions against the default converter and to measure what a different convention would change. It does not replace `solarToLunar`, and nothing imports it except tests and scripts (an isolation test guards this: no file under `backend/src` outside `src/calendar`, and not `server.js`, mentions it).

There is no astronomy at runtime. A table profile is a lookup in a committed month-start table.

## 2. Profile record

| Field | Meaning |
| --- | --- |
| `profileId`, `version`, `label` | Stable id (`astro-utc7-v1`), integer version, human label |
| `range` | `{from, to}` ISO civil dates (Gregorian). Outside it: `BLOCKED` |
| `timeConvention` | `{code, description}`: `UTC_PLUS_7`, `UTC_PLUS_8`, `H_MER`, `ENGINE_CONVENTION` |
| `provenance` | `[{kind, ref}]`, `kind` one of `PUBLISHED_REFERENCE`, `PUBLISHED_ASTRONOMY`, `COMPUTED_ASTRONOMY`, `ENGINE_CONVENTION`, `AI_RECALL` |
| `evidenceStatus` | per sub-range `{from, to, status, note}` |
| `unsupportedHandling` | what is returned outside the range, near a boundary, or for bad input |
| `dataSha256` | sha256 of `JSON.stringify(rows)`; verified when the module loads |

No AI-created content is labelled expert-verified. Expected values never come from the converter under test.

## 3. API

```js
convertWithProfile(profileId, { day, month, year })
// -> { status, reason, profileId, lunar | null }
```

`lunar` is `{lunarYear, lunarMonth, lunarDay, isLeapMonth, canName, chiName}` with the converter's own naming rule. Results are deep-frozen; the module writes no state.

| Status | When | `lunar` |
| --- | --- | --- |
| `SUPPORTED_WITH_CONVENTION` | table profile, date inside the range and not near a boundary | value |
| `SUPPORTED` | reserved; no profile claims it yet | value |
| `UNRESOLVED` | the date is in a month whose start (or numbering) is not asserted (`MONTH_START_NEAR_LOCAL_MIDNIGHT`, `MONTH_NUMBERING_DEPENDS_ON_NEAR_EVENT`), inside a profile window (section 6), or outside the range of a profile whose outside-range handling is UNRESOLVED | `null` |
| `BLOCKED` | date outside the range where the profile says BLOCKED (`DATE_OUTSIDE_PROFILE_RANGE`), or a malformed converter result (`CONVERTER_OUTPUT_MALFORMED`, via `isUsableLunarDate`) | `null` |
| `INVALID_INPUT` | not an object, non-integer fields, impossible Gregorian date, year outside 1583-9999, unknown profile | `null` |

Other exports: `resolveDate` (status, reason, converter-shaped lunar and segment id; used by the report), `tableAlternative` (diagnostic table value), `listProfileIds()`, `getProfile(id)` (frozen record), `getProfileRows(id)` (frozen rows), `lookupRaw(id, jd)` (diagnostic lookup that ignores the near guard; used by the impact report only), `civilToJdn`.

### Legacy profile

`legacy-hnd-tables-v1` delegates to `solarToLunar` (`lunar.js` is never modified). Range 1800-01-01 to 2199-12-31, BLOCKED outside. Its status mirrors `classifyViewDate` (`calendarEvidence.js`): `SUPPORTED_WITH_CONVENTION`, or `UNRESOLVED` for 1800-1899 and the listed window dates. **Like every profile it returns `lunar: null` when UNRESOLVED or BLOCKED**; a malformed converter result (lunar day outside 1-30, month outside 1-12) is BLOCKED. The default converter and the engine are unchanged; only this API withholds.

### Near-boundary guard

The oracle marks a new moon within 10 minutes of local midnight (and a solar term within 30 minutes) as near. A near **month start** makes day 1 uncertain, so every lunar day number in that month is withheld, as is the last day of the month before. A near **solar term** or a near Táº¿t can change the leap-month placement or Táº¿t, so months at or after the earliest candidate leap month in that lunar year (or the month 1 / month 12 pair for a near Táº¿t) are withheld. The guard is conservative: it is per month, not per day.

## 4. Table profiles

Tables are JSON under `backend/src/calendar/profiles/<profileId>.json`, generated offline by `backend/scripts/buildCalendarProfiles.mjs` (which may import the test oracle; the runtime module may not). Each file carries the record, the generation parameters (oracle id, offset or model, lunar years built, margins) and rows `[jdOfDay1, lunarYear, month, isLeap, near]` (`near` 0 asserted, 1 start not asserted, 2 numbering not asserted). `node scripts/buildCalendarProfiles.mjs --check` fails if a committed file differs from a fresh build.

Starting comparison profiles (range 1900-01-01 to 2100-12-31):

| Profile | Convention | Provenance |
| --- | --- | --- |
| `astro-utc7-v1` | pure UTC+7 | COMPUTED_ASTRONOMY |
| `astro-utc8-v1` | pure UTC+8 | COMPUTED_ASTRONOMY |
| `astro-hmer-v1` | hypothesis H-MER: Beijing LMT to 1928, UTC+8 1929-1967, UTC+7 from 1968 | COMPUTED_ASTRONOMY + AI_RECALL (change years) |

All three are generated from the oracle. They are **not independent evidence** that the calendar is right; they are candidate conventions. Where a published reference exists it must be added as `PUBLISHED_REFERENCE` or `PUBLISHED_ASTRONOMY` provenance and tested against the table.

**Adding a profile is a data addition:** append a definition to `PROFILE_DEFINITIONS` in the build script (or, for a published table, a build step that reads the committed reference), run the script, and commit the generated JSON. The registry picks up every `*.json` in the directory and refuses a file whose schema, id/file-name match, sha, ordering or range coverage is wrong.

## 5. Impact report

`node scripts/calendarImpactReport.mjs [--write|--check]` writes `docs/engineering/calendar/calendar-impact-report.json`. It runs both sides for everything it counts. Calendar level and chart level are separate sections per profile.

- **Calendar level** (daily sweep 1900-01-01 to 2100-12-31, 73,414 days): asserted vs unresolved days, days whose lunar date differs (and how: year, month, day, leap flag), month-start days that differ, Táº¿t dates and leap-month placements that differ, differing and unresolved date spans, and a split by era. Unresolved days are never counted as differences; those that would differ are counted apart.
- **Chart level**: for each differing civil date, the chart is cast under both lunar dates for 12 hour branches and both genders with the unchanged engine: Má»‡nh and ThÃ¢n changes, Cá»¥c changes, year-stem changes, Tá»© HÃ³a changes (with and without a stem change), per-star placement changes by star id, and internal eligibility gained/lost per claim (existing pipeline, read-only). Aggregates only.

The report is internal engineering evidence of sensitivity, not a statement about which calendar is correct. `--check` takes about a minute (chart level); the unit test recomputes the calendar level only.

## 6. Segmented Vietnamese profiles (phase 2)

A segmented profile has contiguous `segments`, each with a `source` (`TABLE` = the profile's month-start table, `CONVERTER` = delegate to `solarToLunar`, `NONE`), a status, a reason code, an `evidence` block (`level` = the research verdict, `doc` = the section of VN_HISTORICAL_CALENDAR_V3.md, `audit` = the converter-audit finding and its strength), provenance, and UNRESOLVED `windows`. Outside the range the profile says BLOCKED or UNRESOLVED per side (`unsupportedHandling.outsideRange`). PLAUSIBLE_UNLOCATED maps to `SUPPORTED_WITH_CONVENTION` with reason `PLAUSIBLE_UNLOCATED`; `SUPPORTED` is used only for segments the research grades SUPPORTED. `PUBLISHED_SECONDARY` was added as a sixth provenance kind because the research grades most Vietnamese evidence at that level.

### vn-reference-v1 (1914-01-01 to 2100-12-31; outside: UNRESOLVED)

| Segment | Range | Meridian | Status / research verdict | Converter audit | Windows (UNRESOLVED) |
| --- | --- | --- | --- | --- | --- |
| VR-1 | 1914-1928 | Beijing LMT | SWC, PLAUSIBLE_UNLOCATED | CA-6 weak to moderate; the Beijing-to-UTC+8 switch is only bracketed (1920-11-10..1933-07-23) | 1925-01-24..1925-02-22 `CONVERTER_VS_HKO_1925_CONFLICT` |
| VR-2a | 1929-1945 | UTC+8 | SWC, PLAUSIBLE_UNLOCATED | CA-5 moderate | none |
| VR-2b | 1946-1967 | UTC+8 | SUPPORTED | CA-5 moderate | 3 spans in 1956-1957 where UTC+7 and UTC+8 differ (`SOUTH_LUNAR_ZONE_1955_1959_UNRESOLVED`, 90 days, oracle-derived) |
| VR-3 | 1968-1975 | UTC+7 (North) | SUPPORTED | CA-4 strong | the four windows 1968-01-29..02-27, 1969-02-16..03-17, 1974-12-13..1975-01-11, 1975-04-11..05-10 (`NORTH_SOUTH_CALENDAR_DIFFERS`; the build stops if the oracle does not reproduce them) |
| VR-4 | 1976-2100 | UTC+7 | SUPPORTED | CA-4 strong | none |

(SWC = `SUPPORTED_WITH_CONVENTION`.) Near-boundary months of the table are UNRESOLVED in every segment.

**1929 seam check.** No oracle new moon between 1928-11-01 and 1929-03-01 lies within the 16:00-16:15 UT band where Beijing LMT and UTC+8 assign different civil days (the new moons are 1928-12-12 05:06, 1929-01-11 00:28 and 1929-02-09 17:55 UT), so the meridian choice at the 1929 seam changes nothing in the table. Across the converter audit's whole bracket (1920-11-10..1933-07-23) only two month starts differ between LMT and UTC+8 (1920-11-10 vs 11-11, 1933-07-22 vs 07-23): the unpinned switch year has no effect on the dates between them. The same check at 1968-01-01 finds no dependence.

### vn-historical-experimental-v1 (1800-01-01 to 2199-12-31; before 1800 BLOCKED, after 2199 UNRESOLVED)

| Segment | Range | Source | Status | Windows |
| --- | --- | --- | --- | --- |
| VH-1 | 1800-01-01 to 1813-01-31 | converter (delegated) | SWC, PLAUSIBLE_UNLOCATED (CA-8 mean-term leap rule, CA-13) | 1800-1801 `TAY_SON_PERIOD_CALENDAR_UNKNOWN` (my reading of the research note on 1789-1801); oracle near-boundary months (`ORACLE_NEAR_BOUNDARY_MONTH`) |
| VH-2 | 1813-02-01 to 1913-12-31 | converter (delegated) | SWC, PLAUSIBLE_UNLOCATED (CA-7: no fixed meridian fits; behaves like UTC+8 with about +-20 min scatter) | 1906-04-23..05-22 `HKO_1906_MONTH_4_CONFLICT`; the five later-day months 1817-10-10, 1820-12-05, 1849-09-16, 1856-11-27, 1880-11-02 (`QING_LATER_DAY_MONTH_START`, whole converter month plus the day before, from the converter); oracle near-boundary months |
| VH-3/VR-1..4 | 1914-2100 | table | as vn-reference-v1 (identical on every day, tested) | as vn-reference-v1 |
| VH-4 | 2101-2199 | table, UTC+7 computed | SWC, reason `COMPUTED_ASTRONOMY_DELTA_T_EXTRAPOLATED` | near-boundary rows UNRESOLVED |

The converter tables are not copied: the profile file holds rows from 1914 only. EXPERIMENTAL: opt-in, never a default.

### Near margin as one build parameter

`NEAR_MARGINS` in `buildCalendarProfiles.mjs` (defaults: the oracle's `NEW_MOON_MARGIN_MIN` and `TERM_MARGIN_MIN`) sets the new-moon margin for every table, and is recorded in each file's `generation`. Change the oracle constants (or the object) and rebuild. The solar-term margin that decides leap-month placement is applied inside the oracle and is only read here.

## 7. Published-reference check

`publishedReferenceCheck(profileId)` in the impact report compares each profile with the hand-transcribed fixtures (271 Hong Kong Observatory month starts, 16 dated statements, 6 relative Táº¿t statements). Outcomes per independence level and calendar: agree, disagree, withheld (UNRESOLVED), outsideRange, blocked. HKO rows are the Chinese calendar, so disagreements after 1968 are expected and are classified by the research doc's pinned list (`EXPECTED_MERIDIAN_DIFFERENCE`, `UNEXPLAINED_PRE_1968`). Same-lineage (Há»“ Ngá»c Äá»©c) rows are a separate level and never counted as independent support. Contract: `vn-reference-v1` contradicts no Vietnamese statement, and both unexplained rows (1906-04-24, 1925-01-24) are covered by UNRESOLVED or out-of-range.
