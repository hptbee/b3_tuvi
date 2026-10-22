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
| `dataSha256` | sha256 of the whole profile file (records, segments, windows, statuses, generation and rows, key order as written) without the hash field; verified when the module loads, so any edit without a rebuild is rejected |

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

Other exports: `resolveDate` (status, reason, converter-shaped lunar and segment id; used by the report), `unsafeTableAlternative` and `unsafeLookupRaw` (diagnostics that ignore sources, windows and statuses; named unsafe on purpose), `validateTableFile` (the load-time validation, exported for tests), `listProfileIds()`, `getProfile(id)` (frozen record), `getProfileRows(id)` (frozen rows), `lookupRaw(id, jd)` (diagnostic lookup that ignores the near guard; used by the impact report only), `civilToJdn`.

### Legacy profile

`legacy-hnd-tables-v1` delegates to `solarToLunar` (`lunar.js` is never modified). Range 1800-01-01 to 2199-12-31, BLOCKED outside. Its status mirrors `classifyViewDate` (`calendarEvidence.js`): `SUPPORTED_WITH_CONVENTION`, or `UNRESOLVED` for 1800-1899 and the listed window dates. **Like every profile it returns `lunar: null` when UNRESOLVED or BLOCKED**; a malformed converter result (lunar day outside 1-30, month outside 1-12) is BLOCKED. The default converter and the engine are unchanged; only this API withholds.

### Near-boundary guard

The guard uses the oracle V3 margins (`MARGINS.v3`: new moon 1 minute up to 2025, 10 minutes after; solar term 30 minutes) and the published JPL DE441 instants of `publishedNewMoons.mjs`. Where a published instant exists, it replaces the oracle's own instant when the table is built (this corrects, for example, the 1917 and 1922 leap months), and an event inside its margin is **decided** when the published instant lies farther from local midnight than its uncertainty (0.15 min up to 2025). **After 2025 no published instant decides an event inside its margin**: the oracle's floor (10 min for new moons, 30 min for terms) applies to the published instant too, because a threshold of 8 s plus 3 sigma of the predicted Delta T (about 3 min in 2117) would be tighter than the oracle's own floor, and the published and oracle instants differ by only 0.05 min there. Decided events are not near. What remains near is either **oracle-only** (no published instant) or **DE441-undecided** (2054-05-07, 2117-02-01, 2175, 2179, 2183 and 2199 at UTC+7).

`near` in a row is a bit set: 1 START (day 1 of the month is not asserted, so every lunar day number of the month is withheld) and 2 NUMBERING (the month number or year depends on an undecided event: a near Tết or leap month). A row can carry both bits. **The day before a START month is always withheld**, because it may be day 1 of the new month (review finding H1: an earlier build let a NUMBERING flag overwrite the START flag and leaked that day). `basis` is 0 for an oracle-only cause and 1 when every cause has a published but undecided instant; it only selects the reason code (`MONTH_START_NEAR_LOCAL_MIDNIGHT` / `MONTH_START_DE441_UNDECIDED`, `MONTH_NUMBERING_DEPENDS_ON_NEAR_EVENT` / `MONTH_NUMBERING_DE441_UNDECIDED`). Near codes above 3 are rejected at load and fail closed (all bits) in the lookup. The guard is per month, not per day.

`calendarProfilesVariants.test.mjs` enforces it: for every undecided near event of each meridian it moves that event across local midnight, rebuilds the calendar, and asserts that every civil day whose lunar date changes is withheld by every profile that holds it (converter-sourced segments included).

## 4. Table profiles

Tables are JSON under `backend/src/calendar/profiles/<profileId>.json`, generated offline by `backend/scripts/buildCalendarProfiles.mjs` (which may import the test oracle; the runtime module may not). Each file carries the record, the generation parameters (oracle id, offset or model, lunar years built, margins) and rows `[jdOfDay1, lunarYear, month, isLeap, near, basis]` (schema `calendar-profile-table/v2`; `near` and `basis` as in section 3). Load-time validation also checks the month range, the leap flag, month lengths of 29 or 30 days, row order, segment contiguity, window shape and TABLE-row coverage. `node scripts/buildCalendarProfiles.mjs --check` fails if a committed file differs from a fresh build.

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

- **Calendar level** (daily sweep over each profile's own range: 1900-2100 for the astro-* profiles, 1914-2100 for vn-reference-v1, 1800-2199 for vn-historical-experimental-v1): asserted vs unresolved days, days whose lunar date differs (and how: year, month, day, leap flag), month-start days that differ, Tết dates and leap-month placements that differ, differing and unresolved date spans, and a split by era. Unresolved days are never counted as differences; those that would differ are counted apart.
- **Chart level**: for each differing civil date, the chart is cast under both lunar dates for 12 hour branches and both genders with the unchanged engine: Mệnh and Thân changes, Cục changes, year-stem changes, Tứ Hóa changes (with and without a stem change), per-star placement changes by star id, and internal eligibility gained/lost per claim (existing pipeline, read-only). Aggregates only.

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
| VH-1 | 1800-01-01 to 1813-01-31 | converter (delegated) | SWC, PLAUSIBLE_UNLOCATED (CA-8 mean-term leap rule, CA-13) | 1800-1801 `TAY_SON_PERIOD_CALENDAR_UNKNOWN` (my reading of the research note on 1789-1801); every day where the corrected oracle table differs from the converter or is near (`CONVERTER_DIVERGES_FROM_ASTRONOMY`, `*_BOUNDARY_MONTH`), derived at build time |
| VH-2 | 1813-02-01 to 1913-12-31 | converter (delegated) | SWC, PLAUSIBLE_UNLOCATED (CA-7: no fixed meridian fits; behaves like UTC+8 with about +-20 min scatter) | 1906-04-23..05-22 `HKO_1906_MONTH_4_CONFLICT`; every day where the corrected oracle table differs from the converter: the later-day month starts of the oracle V3 divergence list (1817, 1820, 1849, 1856, 1880 and the V3 additions 1813, 1823, 1842, 1861, 1869, 1887) as `CONVERTER_DIVERGES_FROM_ASTRONOMY`, plus near months |
| VH-3/VR-1..4 | 1914-2100 | table | as vn-reference-v1 (identical on every day, tested) | as vn-reference-v1 |
| VH-4 | 2101-2199 | table, UTC+7 computed | SWC, reason `COMPUTED_ASTRONOMY_DELTA_T_EXTRAPOLATED` | near-boundary rows UNRESOLVED |

The converter tables are not copied: the profile file holds rows from 1914 only. EXPERIMENTAL: opt-in, never a default.

### Window basis

Every window records its `basis`, and the report counts withheld days by basis:

| Basis | Meaning |
| --- | --- |
| `DE441_DECIDED_CONTRADICTS_CONVERTER` | a published DE441 instant decides the astronomical day and the converter differs (e.g. the 1813-04-30 and 1817-10-10 month starts) |
| `ORACLE_CONTRADICTS_CONVERTER` | the corrected oracle value differs from the converter and no published instant decides it (e.g. the 1803, 1808 and 1811 leap renumbering, the 1805 leap month 7 vs 8) |
| `DE441_UNDECIDED` | a published instant lies within its uncertainty of local midnight (2054-05-07, 2175, 2179, 2183, 2199 at UTC+7) |
| `ORACLE_NEAR` | the oracle's event is inside its margin and has no published instant |
| `HISTORICAL_SCATTER_MARGIN` | converter segments before 1914 only: an event lies inside the documented scatter of the Qing / Nguyễn calendar computations, whether or not DE441 and the converter agree |
| `PUBLISHED_REFERENCE_CONFLICT` | HKO and the converter disagree (1906-04-24, 1925-01-24) |
| `REGIONAL_CALENDAR_DIFFERENCE` | North (UTC+7) and South (UTC+8) differ (1968-1975) |
| `SOUTH_ZONE_UNRESOLVED` | South 1955-1959: zone 7 or 8 for the lunar calendar is unresolved |
| `TAY_SON_PERIOD_UNKNOWN` | the calendar of the Tây Sơn period is not modelled |

Cases settled by DE441 **and** agreeing with the converter are no longer windows: the 1916-02-03 and 1954-02-03 Tết and the 1917 and 1922 leap months (all observed Delta T, 1900-2025) (the oracle's nominal value there was wrong; the published instant corrects the table to the converter's value). The 1805 leap month (DE441: 7, converter: 8) stays a window.

### Historical scatter margin for converter segments

VH-1 and VH-2 reproduce Qing and Nguyễn calendar computations, not modern astronomy. Against DE441 their new-moon times scatter by about ±30 min before 1813 (CONVERTER_AUDIT_V3 CA-9, CA-13) and about ±20 min in 1813–1899 (CA-7), and no fixed meridian fits. The 1-minute modern margin says nothing about what those calendars decided, so each CONVERTER segment records its own `nearMargin` (VH-1: new moon 30 min, term 30 min; VH-2: new moon 20 min, term 30 min; `HISTORICAL_SCATTER` in the build script). For every new moon or term inside that margin the build moves the event across local midnight and withholds every civil day whose lunar date changes (`HISTORICAL_SCATTER_BOUNDARY_MONTH`, basis `HISTORICAL_SCATTER_MARGIN`), even where DE441 and the converter agree (for example the Tết days 1808-01-27/28 and 1893-02-16/17). The modern margins and the DE441 decisions still govern the TABLE segments (1914 onwards).

### Near margin as one build parameter

`NEAR_MARGINS` in `buildCalendarProfiles.mjs` is the oracle's margin set `MARGINS[MARGIN_SET]` (`v3` by default, from `independentLunisolar.mjs`; `MARGIN_SET=v2` reproduces the flat 10 / 30 minute set for comparison). Each file records the oracle id, the margin set and the margins by range. Change the margin set (or the oracle) and rebuild every table with `node scripts/buildCalendarProfiles.mjs`.

## 7. Published-reference check

`publishedReferenceCheck(profileId)` in the impact report compares each profile with the hand-transcribed fixtures (271 Hong Kong Observatory month starts, 16 dated statements, 6 relative Tết statements). Outcomes per independence level and calendar: agree, disagree, withheld (UNRESOLVED), outsideRange, blocked. HKO rows are the Chinese calendar, so disagreements after 1968 are expected and are classified by the research doc's pinned list (`EXPECTED_MERIDIAN_DIFFERENCE`, `UNEXPLAINED_PRE_1968`). Same-lineage (Hồ Ngọc Đức) rows are a separate level and never counted as independent support. Contract: `vn-reference-v1` contradicts no Vietnamese statement, and both unexplained rows (1906-04-24, 1925-01-24) are covered by UNRESOLVED or out-of-range.
