# Independent astronomical oracle V3: published astronomy, measured error, margins (2026-10-22)

Scope: the test oracle in [independentLunisolar.mjs](../../../backend/test/fixtures/independentLunisolar.mjs). It is checked against published astronomy in [publishedNewMoons.mjs](../../../backend/test/fixtures/publishedNewMoons.mjs) by [publishedNewMoons.test.mjs](../../../backend/test/publishedNewMoons.test.mjs). This document follows on from [TEMPORAL_SOURCE_VALIDATION_V2](../TEMPORAL_SOURCE_VALIDATION_V2.md) §6 and is part of the [Calendar V3 plan](../../planning/CALENDAR_V3_PLAN.md).

`backend/src/engine/lunar.js` was not opened. `solarToLunar` appears only as a black box in `lunisolarOracle.test.mjs`. No expected value comes from it. This is engineering calendar evidence only.

## 1. Sources and independence

All sources were read as web pages or API responses on 2026-10-22, with no file downloads. Their values were transcribed into the fixture with the URL and access date. Every source is `PUBLISHED_ASTRONOMY`, but they differ in how independent they are of the oracle.

| Source | What was transcribed | Independence from the oracle |
| --- | --- | --- |
| JPL Horizons API (`ssd.jpl.nasa.gov/api/horizons.api`), ephemeris DE441 | For 373 new moons (1801–2199) and 142 principal terms: apparent geocentric ecliptic longitude of Moon and Sun at three dynamical times 28.8 min apart. For each new moon, the Horizons TDB−UT. | **INDEPENDENT_EPHEMERIS.** Numerically integrated and fitted to observations, including lunar laser ranging. It shares no series, constants or ΔT fit with the oracle. Its ΔT up to 2025 is observed. After about 78 days past access it holds the last prediction constant, so it is not used after 2025. |
| AstroPixels phase tables 1901–2000 and 2101–2200 (F. Espenak), GMT, to the minute | New-moon column for 1903, 1916, 1917, 1922, 1925, 1935, 1945, 1954, 1965, 1968, 1969, 1974, 1975, 1985, 2117, 2175, 2179, 2183 and 2199 | **SAME_ALGORITHM_FAMILY.** The page states that the phases use Meeus, *Astronomical Algorithms*. They check the oracle's implementation, not its model. |
| NASA GSFC Six Millennium phase catalog, 1801–1900 (F. Espenak), UT | New moons of 1805 and 1808 | **SAME_ALGORITHM_FAMILY** (the catalog page names Meeus). |
| NASA GSFC "Uncertainty in Delta T" | Huber (2000) standard error of a predicted ΔT, calibration year 2005 | Model of uncertainty. Used only for the margin and the post-2025 intervals. |

**Correction to V2.** The 24 AstroPixels anchors of 2007 and 2023 (`calendarUtc7.mjs`) belong to the same Meeus family. Their 0.48 min agreement confirmed the implementation, not the model. The independent check is the DE441 comparison below.

**Not obtained** (`UNAVAILABLE` in the fixture):
- the US Naval Observatory phase service (every request was reset);
- phase tables for 1800–1899 other than 1805 and 1808 (DE441 covers that range instead);
- any observed ΔT after 2025 (none can exist).

Nothing was filled in from the oracle.

**Method.** The DE441 instant of each event is the quadratic root of the transcribed samples:
- for a new moon, the root of λMoon − λSun;
- for a principal term, the root of λSun minus the term's longitude.

The test checks the samples before using them: curvature, speeds, root inside its window, and one row per lunation. During collection, a page summariser altered one latitude digit. It was noticed and the batch was re-fetched. Latitudes are not used. The re-fetched 1805 term longitudes matched the first fetch exactly.

UT is TT minus the Horizons ΔT up to 2025. After 2025 it is TT minus the Espenak & Meeus (2006) prediction, with an interval of ±(8 s + 3σ Huber). The oracle uses that same ΔT model, so after 2025 it is not independent of the oracle for ΔT.

## 2. Measured error of the oracle

All errors are oracle minus DE441, in minutes. The values are pinned in `publishedNewMoons.test.mjs`.

| Range | New moons (n) | New moon TT max / RMS | New moon UT max / RMS (observed ΔT) | ΔT EM2006 − Horizons, max (s) | Principal terms (n) | Term max / RMS |
| --- | --- | --- | --- | --- | --- | --- |
| 1800–1899 | 98 | 0.14 / 0.06 | 0.21 / 0.09 | 4.86 | 43 | 8.91 / 4.40 |
| 1900–1999 | 151 | 0.20 / 0.08 | 0.20 / 0.08 | 1.16 | 45 | 10.26 / 4.98 |
| 2000–2025 | 24 | 0.10 / 0.05 | 0.14 / 0.09 | 4.66 | 2 | 1.46 / 1.05 |
| 2026–2099 | 13 | 0.18 / 0.11 | (predicted ΔT) | – | 12 | 8.18 / 4.65 |
| 2100–2149 | 26 | 0.15 / 0.07 | (predicted ΔT) | – | 13 | 7.77 / 4.82 |
| 2150–2199 | 61 | 0.14 / 0.06 | (predicted ΔT) | – | 27 | 6.77 / 3.38 |

Findings:
- **New moons.** Meeus ch. 49 is within 0.2 min of DE441 across 1801–2199. The worry about its accuracy is unfounded.
- **Principal terms.** The ch. 25 low-accuracy Sun is the oracle's real weakness. Errors reach 10.3 min, and the oracle is early in most cases. The flat 30 min term margin still covers it.
- **Espenak tables.** They agree with DE441 within 0.7 min (160 new moons up to 2025, rounding included) and with the oracle within 0.6 min.
- **After 2100.** The AstroPixels instants are 2–3.2 min *later* than the oracle. Espenak's current pages use a different ΔT prediction than the 2006 polynomial. This is a direct sample of the spread between ΔT predictions.

## 3. Margins (implemented: `newMoonMarginMinutes`, `MARGINS`)

| Events | Version 2 | Version 3 | Justification |
| --- | --- | --- | --- |
| New moons, 1800–2025 | 10 min | **1 min** | 0.5 min ephemeris bound (2.5× the measured 0.20) plus 8 s ΔT bound (measured 4.9 s plus 3σ of observed ΔT: 1 s in 1800, 0.1 s in 1900), with a 1 min floor |
| New moons, 2026–2199 | 10 min | **10 min (unchanged)** | 0.5 min + (8 s + 3σ Huber)/60. 3σ is 0.9 min in 2054, 2.4 in 2100, 4.6 in 2150 and 7.1 in 2199, so the formula stays below 10 and the flat floor is kept. ΔT is a prediction, and the published predictions already differ by 2–3 min after 2100, so the evidence does not justify shrinking it. 10 min is not thin for 2150–2199 under 3σ; under 4σ, 2199 would need 10.1 min. |
| Principal terms, all years | 30 min | **30 min (unchanged)** | 2 × 10.26 + 3σ ΔT (7.1 min in 2199) = 27.7 < 30 |

The version 2 flat set is kept as `MARGINS.v2` so that the version 2 list can still be re-derived.

## 4. Re-derived lists (H-MER meridian model) and what changed

- **NEAR_BOUNDARY.**
  - Version 3: 11 years, 2 in the 1900–2100 core (`NEAR_BOUNDARY_YEARS_V3`).
  - Version 2: 16 years, 4 in the core (`NEAR_BOUNDARY_YEARS`, kept unchanged).
  - Removed: 1808, 1893, 1896, 1916 and 1954. Their causes are 1.8–9.1 min from midnight, beyond the 1 min margin, and DE441 puts each on the oracle's side.
  - Every other entry is identical.
- **Asserted checks** (`lunisolarOracle.test.mjs`, version 3):
  - Tết: 394 checked (V2: 389), 393 agree. The only difference is still 1925.
  - Leap months: 391 checked, 388 agree.
  - Month starts: 4,742 agree; 159 are skipped as near (V2: 4,657 agree, 252 skipped).
- **DIVERGENCES: 18 → 26 rows**, all before 1900.
  - **1808-06-24 and 1808-07-23.** 1808 is no longer near, so these months are now asserted. Their numbering follows the existing 1808 leap divergence.
  - **Six month starts with the new moon 3.2–10.0 min before Beijing midnight:** 1813-04-30, 1823-05-10, 1842-11-02, 1861-11-02, 1869-05-11 and 1887-03-24.
    - The converter starts each month one day later. DE441 confirms the astronomical day, so the differences are the converter's.
    - The new reason is `PRE_1900_DAY_V3`, under the same Qing-calendar hypothesis as before.
- **Unchanged:** `MERIDIAN_YEAR_WINDOWS` and the Lập Xuân count.

## 5. Local day of each boundary event from the published instant

UT is from DE441. The uncertainty is 0.15 min up to 2025 and 3σ ΔT after. `?` marks a meridian where the event is within that uncertainty of midnight. The full pinned table is `BOUNDARY_DECISIONS` (42 rows).

| Event | Published UT | UTC+7 | UTC+8 | Beijing LMT | Settles |
| --- | --- | --- | --- | --- | --- |
| New moon, Tết 1925 | 1925-01-24 14:45 (±0.15) | 01-24 21:45 | 01-24 22:45 | 01-24 22:31 | Tết 1925 is 24 Jan at every meridian. The converter's 25 Jan stays a divergence. AstroPixels gives the same 14:45. |
| Window 1903 | 1903-01-28 16:38 | 01-28 23:38 | 01-29 00:38 | 01-29 00:24 | UTC+7 28 Jan vs the historical meridian 29 Jan, both settled |
| Window 1935 | 1935-02-03 16:27 | 02-03 23:27 | 02-04 00:27 | 02-04 00:13 | 3 Feb vs 4 Feb, settled |
| Window 1965 | 1965-02-01 16:36 | 02-01 23:36 | 02-02 00:36 | 02-02 00:21 | 1 Feb vs 2 Feb, settled |
| Window 1968 (North/South) | 1968-01-29 16:29 | 01-29 23:29 | 01-30 00:29 | 01-30 00:15 | North 29 Jan, South 30 Jan |
| Window 1969 (North/South) | 1969-02-16 16:25 | 02-16 23:25 | 02-17 00:25 | 02-17 00:11 | North 16 Feb, South 17 Feb |
| Near 1916 | 1916-02-03 16:05 | 02-03 23:05 | 02-04 00:05 | 02-03 23:51 | Beijing 3 Feb; the converter agrees |
| Near 1954 | 1954-02-03 15:55 | 02-03 22:55 | 02-03 23:55 | 02-03 23:41 | UTC+8 3 Feb; the converter agrees |
| Near 2117 | 2117-02-01 17:10 (±3.2) | 02-02 00:10 | 02-02 01:10 | 02-02 00:55 | UTC+7 2 Feb even under 3σ ΔT; the converter agrees |
| Near 2175 | 2175-01-22 17:00 (±6.0) | 01-23 00:00 ? | 01-23 01:00 | 01-23 00:45 | Undecided at UTC+7. Espenak's table gives 17:02, i.e. 23 Jan. |
| Near 2179 | 2179-02-06 17:05 (±6.2) | 02-07 00:05 ? | 02-07 01:05 | 02-07 00:50 | Undecided at UTC+7 |
| Near 2183 (leap) | 2183-05-21 17:06 (±6.4) | 05-22 00:06 ? | 05-22 01:06 | 05-22 00:52 | Undecided at UTC+7 |
| Near 2199 | 2199-01-26 16:58 (±7.3) | 01-26 23:58 ? | 01-27 00:58 | 01-27 00:44 | Undecided at UTC+7 |
| 2054 month start | 2054-05-07 17:00 (±1.0) | 05-08 00:00 ? | 05-08 01:00 | 05-08 00:46 | Undecided at UTC+7 |
| Term 30°, 1917 | 1917-04-20 16:17 | 04-20 23:17 | 04-21 00:17 | 04-21 00:03 | The oracle put it 3.8 min *before* Beijing midnight. DE441 puts it 3.1 min after, so the leap month is 2. |
| Term 120°, 1922 | 1922-07-23 16:20 | 07-23 23:20 | 07-24 00:20 | 07-24 00:05 | The oracle put it before midnight; DE441 puts it 5.4 min after, so the leap month is 5 |
| Term 150°, 1805 | 1805-08-23 16:06 | 08-23 23:06 | 08-24 00:06 | 08-23 23:52 | Leap month 7, as the oracle had. The converter's 8 stays a divergence. |
| Term 330°, 1890 | 1890-02-18 15:59 | 02-18 22:59 | 02-18 23:59 | 02-18 23:45 | Same day as the oracle: Tết 1890-01-21 with leap month 2, and no leap in 1889 |

Other confirmations:
- **Windows 1808, 1892 and 1893.** They are settled: UTC+7 gives the earlier day, and Beijing gives 1808-01-28, 1892-01-30 and 1893-02-17.
- **Near 1822.** The new moon is 0.7 min after Beijing midnight on 22 Apr, which is decided. The leap month is 3, as in the converter.
- **H-MER rows (1906-04-23, 1914-11-17, 1920-11-10).** At Beijing LMT the new moon is 7.9–12.6 min before midnight, on the earlier day. At UTC+8 it falls 1.7–6.4 min after midnight, on the next day. These are the H-MER evidence rows; the converter follows Beijing.
- **North/South month starts (1974-12-13 and 1975-04-11).** UTC+7 gives 13 Dec and 11 Apr. UTC+8 gives 14 Dec and 12 Apr.
- **All 14 pre-1900 month-start divergences.** The published instant is 3.2–43.9 min before Beijing midnight, on the earlier day. The converter's later day therefore differs from astronomy. Ten of the 14 fall after UTC+8 midnight (1.4–11.1 min). The four with a new moon at 15:30–15:58 UT are explained by neither meridian. This is data for the meridian audit only; H-MER is unchanged.

**Verdicts on the 16 version 2 near years** (`NEAR_YEAR_VERDICTS`, at the H-MER meridian of each date):
- **12 agree with the converter:** 1808, 1822, 1889, 1890 (Tết and leap), 1893, 1896, 1916, 1917, 1922, 1954 and 2117.
  - In 1917 and 1922 the oracle's nominal value was wrong, because of its low-accuracy Sun.
- **1 differs:** the 1805 leap month, already pinned.
- **4 remain undecided because of ΔT:** 2175, 2179, 2183 and 2199.

## 6. Actions for the Lead (not done here)

- **Register the new test.** `backend/test/publishedNewMoons.test.mjs` (unit; 12 tests, under 2 s), with fixture `backend/test/fixtures/publishedNewMoons.mjs`. It belongs in `runTests.mjs` and `TEST_FIXTURES.md`. Until then `fixtureClasses.test.mjs` flags it.
  - Classes: *Independent domain reference* for the DE441 comparisons; *Source-comparative fixture* for the Espenak transcriptions.
- **Migrate the runtime window constant (optional).** `calendarEvidence.js` `WINDOW_DATES` follows the version 2 list. Moving it to `NEAR_BOUNDARY_YEARS_V3` would drop the `1916-02-03` and `1954-02-03` windows; both are settled by DE441, and the converter agrees. That also means changing `temporalEvidence.test.mjs`, which derives the windows from `NEAR_BOUNDARY_YEARS` and expects 12 dates.
  - The 2117-02-01 window can stay. It is still near under the 10 min post-2025 floor, even though DE441 with 3σ ΔT decides it.
- **Update the V2 document.** TEMPORAL_SOURCE_VALIDATION_V2 §4.2 and §6 still quote the version 2 margins and counts. This document supersedes them for the oracle.

## 7. Verification

- `node --test test/publishedNewMoons.test.mjs`: 12/12 pass.
- `node --test test/lunisolarOracle.test.mjs test/temporalEvidence.test.mjs`: 23/23 pass.
- `node scripts/check-doc-links.mjs`: run at commit.
