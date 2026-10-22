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
| `UNRESOLVED` | table profile: the date is in a month whose start (or numbering) is not asserted (`MONTH_START_NEAR_LOCAL_MIDNIGHT`, `MONTH_NUMBERING_DEPENDS_ON_NEAR_EVENT`) | `null` |
| `BLOCKED` | date outside the range (`DATE_OUTSIDE_PROFILE_RANGE`) | `null` |
| `INVALID_INPUT` | not an object, non-integer fields, impossible Gregorian date, year outside 1583-9999, unknown profile | `null` |

Other exports: `listProfileIds()`, `getProfile(id)` (frozen record), `getProfileRows(id)` (frozen rows), `lookupRaw(id, jd)` (diagnostic lookup that ignores the near guard; used by the impact report only), `civilToJdn`.

### Legacy profile

`legacy-hnd-tables-v1` delegates to `solarToLunar` (`lunar.js` is never modified). Range 1800-01-01 to 2199-12-31. Its status mirrors `classifyViewDate` (`calendarEvidence.js`): `SUPPORTED_WITH_CONVENTION`, or `UNRESOLVED` for the 1800-1899 range and the listed window dates. Unlike table profiles it **still reports the engine's value** with an `UNRESOLVED` status, because it is the engine's actual output.

### Near-boundary guard

The oracle marks a new moon within 10 minutes of local midnight (and a solar term within 30 minutes) as near. A near **month start** makes day 1 uncertain, so every lunar day number in that month is withheld, as is the last day of the month before. A near **solar term** or a near Tết can change the leap-month placement or Tết, so months at or after the earliest candidate leap month in that lunar year (or the month 1 / month 12 pair for a near Tết) are withheld. The guard is conservative: it is per month, not per day.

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

- **Calendar level** (daily sweep 1900-01-01 to 2100-12-31, 73,414 days): asserted vs unresolved days, days whose lunar date differs (and how: year, month, day, leap flag), month-start days that differ, Tết dates and leap-month placements that differ, differing and unresolved date spans, and a split by era. Unresolved days are never counted as differences; those that would differ are counted apart.
- **Chart level**: for each differing civil date, the chart is cast under both lunar dates for 12 hour branches and both genders with the unchanged engine: Mệnh and Thân changes, Cục changes, year-stem changes, Tứ Hóa changes (with and without a stem change), per-star placement changes by star id, and internal eligibility gained/lost per claim (existing pipeline, read-only). Aggregates only.

The report is internal engineering evidence of sensitivity, not a statement about which calendar is correct. `--check` takes about a minute (chart level); the unit test recomputes the calendar level only.
