# Converter audit V3: packed tables, meridians and pre-1900 behaviour

Sprint "Calendar Correctness & Evidence-Based Domain V3", Worker B (calendar algorithm and meridian audit). Branch `claude/cv3-audit` from `origin/claude/calendar-v3` (7112638). Plan: [CALENDAR_V3_PLAN](../../planning/CALENDAR_V3_PLAN.md). Prior work: [TEMPORAL_SOURCE_VALIDATION_V2](../TEMPORAL_SOURCE_VALIDATION_V2.md) §4, [CALCULATION_AUDIT](../quality/CALCULATION_AUDIT.md) C-3 to C-6, [ENGINE_CALENDAR_CONVENTIONS](../../tuvi/ENGINE_CALENDAR_CONVENTIONS.md).

Scope: what `backend/src/engine/lunar.js` mechanically does, read from its source (this worker is the one allowed to read it), and how its packed data compare with computed astronomy. Nothing under `backend/src` was changed, and neither was the oracle fixture or its test. No download was made.

Evidence limits:
- This is an AI audit. Nothing here is human or expert verified.
- Astronomy is `COMPUTED_ASTRONOMY` from the independent oracle fixture (`backend/test/fixtures/independentLunisolar.mjs`): Meeus ch. 49 new moons, ch. 25 low-accuracy Sun, Espenak & Meeus (2006) Delta T. Before 1795 that Delta T is extended with the Espenak & Meeus polynomials for 1000-1795; it is not validated there.
- Every statement in §2 to §8 is about what the code and the data do. Names of historical calendars, reforms and dates are **AI recall**, are given only in §9, and are leads for Worker A (`VN_HISTORICAL_CALENDAR_V3.md`), not findings.
- There is one exception, revision 2 after review G: §6.4 compares the tables with a published reconstruction of the official Qing calendar (ytliu0), read on 2026-10-22. Its statements about the Qing method are cited from that source. Its counts were reproduced here from a scratch transcription, which is not committed, so `--audit` cannot regenerate them.

Reproduce (from the repository root):

| Command | Output |
| --- | --- |
| `node backend/scripts/calendarTableDecode.mjs --verify` | Decoder vs `solarToLunar`, every converter day; exits 1 on a mismatch |
| `node backend/scripts/calendarTableDecode.mjs --year 1925` / `--range 1920 1930 [--json]` | Decoded entries |
| `node backend/scripts/calendarTableDecode.mjs --audit damaged` | §7.1 to §7.3 |
| `... --audit 1925` | §4 |
| `... --audit meridian` | §5 and §7.4 (offset scans, transition curves, year sets, discriminating months, Julian base) |
| `... --audit oracle-margins` | §5.3 (oracle's own margins) |
| `... --audit leap-rule` | §6.2 and §7.5 |
| `... --audit jinshuo` | §7.5 |
| `... --audit hypotheses` | §6.3 (apparent time, Vietnamese meridians, mean new moons, 23:00 day start) |
| `node --test backend/test/calendarTableDecode.test.mjs` | 7 tests, about 0.5 s |

## 1. Findings

| ID | Finding | Evidence strength |
| --- | --- | --- |
| CA-1 | Bit layout decoded (§3). The decoder reproduces `solarToLunar` on all 365,206 converter days from 1200-01-31 to 2199-12-31, with 0 mismatches. | Exact |
| CA-2 | The converter computes no astronomy. It looks up the Tết offset, the month lengths, the leap month and its length; it computes only day counts. The day boundary and the meridian exist only implicitly in the data (§2). | Exact (code) |
| CA-3 | **1925.** Tết 1925-01-25 comes from three coordinated fields: the month-12 bit of 1924 (`0x466d50`, astronomy `0x466d40`) and the offset and month-1 bit of 1925 (`0x312b54`, astronomy `0x2fab54`). The table stays continuous. A lone typo would break continuity, so this is not a single-bit or single-field slip. No meridian explains it: it would need UTC+9:15 or more. It is an 82-minute outlier in a period whose other months fit a 14-minute window. The value looks deliberate, or copied from a source that had 25 January (§4). | Strong on mechanism; cause open |
| CA-4 | **UTC+7 from 1968** is sharply pinned. The change lies between 1967-12-02 (a UTC+8 day; UTC+7 excluded by 50 min) and 1968-01-29 (a UTC+7 day; UTC+8 excluded by 29 min). In 1968-2199, 2,870 month starts fit an offset window of [6:58.8, 7:00.2) after removing one start within 1 min of midnight (§5.4). | Strong |
| CA-5 | **UTC+8 in 1929-1967** fits all 482 month starts. Beijing local mean time (LMT) fails 4 of them, by 11, 4, 2 and 5 min. Feasible window [7:56.9, 8:04.7). | Moderate |
| CA-6 | **Beijing LMT in 1900-1928** fits every month start except 1925. Feasible window [7:39.3, 7:53.5). UTC+8 is excluded only by 4 new moons 2-7 min after UTC+8 midnight, all inside the oracle's 10-min margin. The leap months of 1917 and 1922 nominally favour UTC+8, but their principal terms are 2-4 min from Beijing midnight with a ±15 min solar model, so they settle nothing. **The Beijing-to-UTC+8 switch is bracketed by 1920-11-10 and 1933-07-23.** The data accept 1929 but do not pin it. | Weak to moderate |
| CA-7 | **1813-1899 is not Beijing LMT.** No fixed meridian reproduces every month start (empty window: it needs ≥ 8:04.8 and < 7:40.2). The best fixed offset is UTC+7:58 to +8:01, with 6 misses; Beijing LMT has 13 and UTC+7 has 42. The data behave like UTC+8 with new-moon scatter of about ±20 min. H-MER's "Beijing before 1929" with modern new moons is refuted for 1813-1899 and holds only for 1900-1928 (§5). **Cause found (§6.4):** the published reconstruction of the official Qing calendar (ytliu0) matches the converter on 1,235 of 1,237 month starts in 1813-1912. ytliu0 says that calendar was computed with the 1742 method in Beijing apparent solar time. So the table follows the official Qing calendar, not a modern computation. | Strong (count); cause evidenced by a published reconstruction |
| CA-8 | **1800-1812 uses a different leap rule.** Given the table's own month starts, mean principal terms reproduce the leap month of 1800, 1803, 1805, 1808 and 1811 (5/5 with a +2 to +5 h phase, 4/5 at zero phase). True terms reproduce 0/5. From 1813 the table follows true terms: 32/32 in 1813-1899. The switch lies between the 1811 and 1813 leap decisions. This explains all 8 leap-related rows of the 16 unexplained 1800-1899 rows (§6). | Strong |
| CA-9 | The other 8 of the 16 rows are month starts one day late. 3 (1801, 1804, 1810) belong to the pre-1813 regime, whose new-moon scatter is about ±30 min. 5 (1817, 1820, 1849, 1856, 1880) belong to the 1813-1899 regime, which behaves like UTC+8: 4 are reproduced exactly at UTC+8, and 1880 misses by 5 min. **All 5 are exactly the official Qing calendar's month starts** in ytliu0's reconstruction (§6.4), so their cause is the Qing 1742 method in Beijing apparent time, not a meridian. The 3 pre-1813 rows are not Qing: the Qing calendar has the earlier, astronomical day. Combining modern new moons with apparent time, a 23:00 day start, mean new moons or Vietnamese meridians is each rejected quantitatively (§6.3). | Strong; cause evidenced for the 5 post-1813 rows |
| CA-10 | **Before 1800 there is no Julian-date error in the data.** Offsets are counted from Julian 1 January before 1582-10-15, exactly as `jdn()` reads them: 3,619/3,712 month starts in 1281-1581 fall on a Beijing new-moon day, against 0/3,712 if counted from Gregorian 1 January. C-4 is an input-side issue only (§7.4). | Exact |
| CA-11 | **C-3 mechanism.** 54 codes (TK13-TK18 only, 0-based indices 9, 19, ..., 89 of each table, i.e. the 10th, 20th, ..., 90th entries) have lost their last hex digit, the leap nibble. Restoring a digit makes all 54 years continuous: 33 with digit 0, 21 with a leap month whose length equals the encoded leap-length bit, 21/21. The leap month number of those 21 years is lost. The one other break is the 1726/1727 pair: 29 days overlap, then a 29-day gap (§7.1, §7.3). | Exact (structure) |
| CA-12 | **New defect.** 14 damaged codes carry a leap nibble of 13-15. The converter then walks months 13-15 with an undefined length, and **every one of 5,562 civil days** in those lunar years returns `lunarDay: NaN` (JSON `null`) with month 13-15 and `isLeapMonth: true`. Another 438 days return a lunar day above 30. The input gate accepts these dates (§7.2). | Exact |
| CA-13 | **Calculation regimes before 1813.** Mean-term leap months hold throughout 1200-1812: 185/205 at zero phase against 48/229 for true terms. In 1200-1280 the data follow a 進朔-type rule: a new moon after about 18:00 Beijing time starts the month the next day (239 of 250 cases). The rule stops exactly at lunar year 1281. From 1281 to 1812 the new-moon scatter is about 33-46 min (§7.5). | Strong |

## 2. What the converter computes and what it looks up

Code: `lunar.js` L8-17 (tables), L31-40 `jdn`, L42-65 `decodeLunarYear`, L67-80 `getYearInfo`, L85-99 lookup, L103-137 `solarToLunar`.

| Step | Computed or looked up |
| --- | --- |
| Civil day number of the input | Computed by `jdn(d, m, y)`. The Gregorian formula is used unless its result is below 2299161 (1582-10-15); then the Julian formula is used. Gregorian 1582-10-05 to 10-14 therefore read as Julian and alias onto 10-15 to 10-24 (10 inputs). |
| Lunar year to use | Computed. It is the civil year of the input, or the year before when the input precedes that year's Tết. |
| Tết day | Looked up: offset (bits 17+) plus `jdn(1, 1, Y)`, i.e. 1 January of the converter's civil calendar (Julian before 1582-10-15). |
| Month starts | Computed by adding the looked-up lengths: 29 or 30 per bit. |
| Leap month | Looked up: the nibble gives the number, bit 16 the length. The leap month follows the regular month of the same number and carries that number with `leap = 1`. **No leap rule is evaluated.** |
| Day boundary, meridian, time zone | Not present. The input is a civil date with no time. The meridian is whatever the table's source used (§5). |
| Lunar day | Computed as day number minus the last month start on or before it, plus 1. Nothing caps it at 30 (§7.3). A NaN month start makes the search stop on that month (§7.2). |
| Range | `FIRST_DAY = jdn(31, 1, 1200)`, which is Julian 1200-01-31, and `LAST_DAY = jdn(31, 12, 2199)`. Outside: zeros, with empty Can Chi since the L1 fix. |
| Can Chi | Computed from the lunar year mod 10 and mod 12. |

## 3. Bit layout (TK13..TK22, one 24-bit code per lunar year Y)

| Bits | Field | Meaning |
| --- | --- | --- |
| 17-23 | `offset` | Days from 1 January of civil year Y (the converter's calendar) to Tết. Observed range 12..50 in the 946 intact codes. |
| 16 | leap length | 0 = 29 days, 1 = 30 days. Meaningful only if the nibble is non-zero. |
| 4-15 | month lengths | Bit 15 = month 1 ... bit 4 = month 12; 0 = 29, 1 = 30. |
| 0-3 | leap nibble | 0 = no leap month; 1-12 = the leap month follows that month. 13-15 occur only in damaged codes (§7.2). |

The table index is Y − 100·⌊Y/100⌋, and TKnn holds the years (nn − 1)·100 to (nn − 1)·100 + 99.

Year lengths of the 1,000 stored codes:

| Length | 353 | 354 | 355 | 381 | 382 | 383 | 384 | 385 | 386 | NaN |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Codes | 3 | 383 | 212 | 2 | 8 | 42 | 324 | 10 | 2 | 14 |

The lengths 381, 382, 386 and NaN occur only in damaged codes; 353 (1620, 1682, 1965) is a valid lunar-year length. Day-by-day check: `--verify` reports 365,206 days and 0 mismatches. The comparison is NaN-safe and covers day, month, year and the leap flag.

## 4. The 1925 Tết (TSV-14d)

Neighbouring entries (decoded):

| Year | Code | Tết | Leap | Months 1-12 |
| --- | --- | --- | --- | --- |
| 1923 | `0x5c6a50` | 1923-02-16 | - | 29 30 30 29 30 29 30 29 29 30 29 30 |
| 1924 | `0x466d50` | 1924-02-05 | - | 29 30 30 29 30 30 29 30 29 30 29 **30** |
| 1925 | `0x312b54` | **1925-01-25** | 4 (30) | **29** 29 30 29 30 29 30 30 29 30 29 30 |
| 1926 | `0x562b60` | 1926-02-13 | - | 29 29 30 29 30 29 30 30 29 30 30 29 |

Encoded from the oracle at each candidate convention (`--audit 1925`):

| Convention | 1924 computed | 1924 xor table | 1925 computed | 1925 xor table |
| --- | --- | --- | --- | --- |
| UTC+7 | `0x466d40` | `0x10` (1 bit: month 12) | `0x2fab54` | `0x1e8000` (5 bits: offset 23→24, month 1 30→29) |
| Beijing LMT | `0x466d40` | `0x10` | `0x2fab54` | `0x1e8000` |
| UTC+8 | `0x466d40` | `0x10` | `0x2fab54` | `0x1e8000` |

Mechanism:
1. Every candidate meridian encodes the same values, because the new moon (1925-01-24 14:45 UT) lies 75-135 min before every candidate midnight. A Tết on 01-25 needs an offset of UTC+9:15 or more.
2. The table differs from the computed values in three fields: 1924 month 12 is 30 days instead of 29, 1925 Tết is one day later, and 1925 month 1 is 29 days instead of 30. Together they move one month boundary by one day and keep every other month start (test 4 checks this). A change to one field alone would leave a 1-day gap or overlap, which the continuity check C-2 would have caught.
3. Outlier size: the rest of 1900-1928 fits the offset window [7:39.3, 7:53.5). The 1925 boundary needs 9:15 or more, 82 min beyond the window. Nowhere else in 1900-2199, under H-MER, does a month start miss by more than the model's 1-min accuracy.

Reading: this is a deliberate entry, or one copied from a source that had month 1 start on 1925-01-25. It is not a data-entry slip, and the same computation that produced the neighbouring years cannot produce it. Which civil calendar actually had that date is Worker A's question.

## 5. Meridian fingerprint 1800-2199

### 5.1 Method
- For each table month start S, take the nearest true new moon U (UT). The month start is reproduced at offset h when ⌊U + 0.5 + h/24⌋ = S, which gives a window [lo, hi) of h. Intersecting the windows gives the feasible fixed offsets, and counting the misses at h gives a scan.
- Leap months are tested separately (§6.2), with the table's own month starts and a principal-term model.
- Accuracy: the oracle reproduces 24 AstroPixels new moons to 0.48 min. The 10-min margin of the oracle is conservative. Events within 10 min are marked.

### 5.2 Best fixed offset per period (`--audit meridian`)

| Lunar years | Month starts | Best offset (misses) | UTC+7 | Beijing LMT (7:45:40) | UTC+8 | Feasible window |
| --- | --- | --- | --- | --- | --- | --- |
| 1800-1812 | 161 | +8:18..8:31 (3) | 10 | 4 | 5 | none |
| 1813-1899 | 1,076 | +7:58..8:01 (6) | 42 | 13 | 6 | none (needs ≥ 8:04.8 from 1880-11-03 and < 7:40.2 from 1890-08-15) |
| 1900-1928 | 359 | +7:40..7:53 (1: 1925) | 6 | 1 | 5 | [7:39.3, 7:53.5) without 1925 |
| 1929-1967 | 482 | +7:57..8:04 (0) | 18 | 4 | 0 | [7:56.9, 8:04.7) |
| 1968-2199 | 2,870 | +6:59 (0) | 1 | 103 | 137 | [6:58.8, 7:00.2) without 2054-05-07 (new moon 0.7 min from UTC+7 midnight) |

Transition curves. New moons are binned by minutes from Beijing LMT midnight. Each cell is "earlier day / later day", the day on which the table starts the month:

| Bin (min) | -60 | -50 | -40 | -30 | -20 | -10 | 0 | 10 | 20 | 30 | 40 | 50 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1742-1812 | 10/2 | 6/2 | 10/5 | 1/6 | 3/7 | 2/5 | 0/10 | 1/5 | 2/9 | 0/5 | 2/5 | 0/10 |
| 1813-1899 | 5/0 | 9/0 | 5/0 | 5/0 | 5/5 | 1/6 | 2/8 | 0/9 | 0/5 | 0/8 | 0/3 | 0/9 |
| 1900-1928 | 3/0 | 4/0 | 4/0 | 3/0 | 3/0 | 3/0 | 0/2 | 0/1 | 0/1 | 0/1 | - | 0/3 |
| 1929-1967 | 6/0 | 1/0 | 1/0 | 3/0 | 2/1 | 0/3 | 0/3 | 0/2 | 0/4 | 0/3 | 0/2 | 0/1 |
| 1968-2199 | 22/0 | 19/0 | 16/0 | 22/0 | 18/0 | 27/0 | 23/0 | 18/0 | 24/0 | 19/0 | 19/11 | 0/18 |

How the boundary behaves by period:
- **1900-1928:** a sharp step at Beijing midnight.
- **1929-1967:** a step about 14 min earlier, at UTC+8 midnight.
- **1968-2199:** a step at +45.7 min, which is UTC+7 midnight.
- **1813-1899:** a blurred step centred about 10-15 min before Beijing midnight, with a width of about ±10 min.
- **1742-1812:** a broad ramp from about -40 to +30 min.

### 5.3 With the oracle's own margins (`--audit oracle-margins`)
Here the oracle's `buildCalendar` is used. Month starts are skipped when their new moon is within 10 min of midnight, or when the year is NEAR_BOUNDARY at that convention. Each cell is misses / months compared.

| Convention | 1800-1812 | 1813-1899 | 1900-1928 | 1929-1967 | 1968-2199 |
| --- | --- | --- | --- | --- | --- |
| UTC+7 | 20/159 | 37/1006 | 10/344 | 15/465 | **0/2768** |
| Beijing LMT | 9/132 | 5/1001 (1817-10-11, 1820-12-06, 1849-09-17, 1856-11-28, 1880-11-03) | 1/318 (1925) | 1/476 (1933-07-23) | 78/2724 |
| UTC+8 | 10/146 | **2/1033** (1842-01-11, 1896-02-13) | 1/316 (1925) | **0/464** | 112/2733 |
| H-MER | 9/132 | 5/1001 | 1/318 | 0/464 | 0/2768 |

Inside the 10-min margin, 1900-1928 does not separate Beijing from UTC+8: both miss only 1925. With the margins, UTC+8 fits 1813-1899 better than Beijing does, 2 misses against 5.

### 5.4 Change points

Years whose every month start is reproduced by the listed conventions:

| Lunar years | Counts by fitting set | Years where one convention fits, or none |
| --- | --- | --- |
| 1800-1812 | all 3: 4; BJ,+8: 5; none: 4 | none: 1800, 1801, 1804, 1809 |
| 1813-1899 | all 3: 46; BJ,+8: 25; +8: 10; +7,BJ: 2; BJ: 1; +7: 1; none: 2 | +8: 1813, 1817, 1820, 1823, 1842, 1849, 1856, 1861, 1869, 1887; BJ: 1862; +7: 1890; none: 1841, 1880 |
| 1900-1928 | all 3: 20; BJ,+8: 4; +7,BJ: 3; BJ: 1; none: 1 | BJ: 1916; none: 1925 |
| 1929-1967 | all 3: 24; BJ,+8: 11; +8: 4 | +8: 1933, 1953, 1957, 1967 |
| 1968-2199 | +7: 89; all 3: 114; +7,BJ: 28; none: 1 (2054, near) | +7: 89 years, the first 1968 |

Discriminating month starts 1900-1980. The minutes are the new moon's distance from UTC+7, Beijing and UTC+8 midnight:

| Month start | New moon (UT) | Fits | +7 / BJ / +8 (min) |
| --- | --- | --- | --- |
| 1906-04-23 | 16:07 | +7, BJ | 53 / 8 / **7** |
| 1914-11-17 | 16:02 | +7, BJ | 58 / 13 / **2** |
| 1916-02-03 | 16:05 | +7, BJ | 55 / 9 / **5** |
| 1920-11-10 | 16:05 | +7, BJ | 55 / 10 / **5** (last month excluding UTC+8) |
| 1925-01-25 | 14:45 (Jan 24) | none | 135 / 89 / 75 |
| 1933-07-23 | 16:03 (Jul 22) | +8 | 57 / **11** / 3 (first month excluding Beijing) |
| 1953-08-10 | 16:10 (Aug 9) | +8 | 50 / **4** / 10 |
| 1957-03-02 | 16:12 (Mar 1) | +8 | 48 / **2** / 12 |
| 1967-12-02 | 16:10 (Dec 1) | +8 | **50** / 5 / 10 (last month excluding UTC+7) |
| 1968-01-29 | 16:29 | +7 | 31 / 15 / **29** (first month excluding UTC+8) |
| 1969-02-16 | 16:25 | +7 | 35 / 11 / 25 |
| 1974-12-13 | 16:25 | +7 | 35 / 10 / 25 |
| 1975-04-11 | 16:39 | +7 | 21 / 25 / 39 |

The months that exclude UTC+7 in 1929-1967 (14 more, all "BJ,+8") are listed by `--audit meridian`. Their margins against UTC+7 reach 57 min (1933-07-23 above; 1964-10-06 has 40).

Change points, data only:

| Change | Bracket (last month of the old regime, first month of the new) | Strength |
| --- | --- | --- |
| UTC+8 to UTC+7 | 1967-12-02 → 1968-01-29 | Strong: 50 and 29 min margins, 58 days apart. Consistent with lunar year 1968. |
| Beijing LMT to UTC+8 | 1920-11-10 → 1933-07-23 | Weak: margins 5 and 11 min. Any date in about 12.7 years fits. 1929 is consistent but not pinned. |
| Pre-1813 to 1813-1899 regime | Leap 1811 (mean terms only) → 1813/1814 (true terms only) | Strong for the leap rule (§6.2). The month-start scatter changes at the same point: 3/161 misses in 1800-1812 against 6/1076 in 1813-1899. |
| 1813-1899 regime to Beijing 1900-1928 | Not separable. The years 1890-1899 mix both behaviours (1890-08-15 fits UTC+7 only; 1896-02-13 excludes UTC+8). | Undetermined |

### 5.5 Verdict on H-MER (Beijing LMT before 1929, UTC+8 1929-1967, UTC+7 from 1968)
- **UTC+7 from 1968: confirmed**, sharply (CA-4).
- **UTC+8 1929-1967: confirmed** at the month-start level (CA-5).
- **Beijing LMT 1900-1928: weakly supported** (CA-6). The change year 1929 is not pinned by the data.
- **Beijing LMT 1800-1899: refuted** as an exact rule with modern new moons (CA-7, CA-8). 1813-1899 behaves like UTC+8 with about ±20 min scatter, because the table follows the official Qing calendar (Beijing apparent time, 1742 method; §6.4). 1800-1812 follows neither: it uses mean-term leap months and has larger scatter.

## 6. 1800-1899: the 16 unexplained rows

### 6.1 Which rows
The oracle's `DIVERGENCES` list (which it does not check for lunar year 1800):
- 4 leap rows: 1803, 1805, 1808, 1811.
- 4 month-start rows renumbered by those leaps: 1803-02-22, 1803-03-23, 1811-03-24, 1811-04-23.
- 8 month starts one day late: 1801-03-14, 1804-05-09, 1810-01-05, 1817-10-10, 1820-12-05, 1849-09-16, 1856-11-27, 1880-11-02. These are the oracle's dates; the table starts each month on the next day.

### 6.2 Leap rows: mean principal terms (`--audit leap-rule`)
Test: keep the table's month starts and change only the principal-term model. The leap month is then the first month without a term in a 13-month sui. Terms are evaluated at the period's meridian.

| Lunar years | True terms | Mean terms (mean Sun) | Mean terms, phase +3 h |
| --- | --- | --- | --- |
| 1645-1812 | 15/61 | 45/57 | 54/56 (misfits 1705, 1775) |
| **1800-1812** | **0/5** | 4/5 | **5/5** |
| 1813-1899 | **32/32** | 5/34 | 7/34 |
| 1900-1967 (Beijing terms) | 23/25 (1917, 1922: terms 2-4 min from midnight) | 3/29 | 2/29 |
| 1968-2199 (UTC+7 terms) | 86/86 | 17/95 | 17/95 |

Per year 1795-1825, where a leap occurs in some model:

| Year | Table | True terms | Mean terms +3 h |
| --- | --- | --- | --- |
| 1795 | - | 2 | - |
| 1797 | 7 | 6 | 7 |
| 1800 | 3 | 4 | 3 |
| 1803 | 1 | 2 | 1 |
| 1805 | 8 | 7 | 8 |
| 1808 | 6 | 5 | 6 |
| 1811 | 2 | 3 | 2 |
| 1813 | - | - | 11 |
| 1814 | 2 | 2 | - |
| 1816 | 6 | 6 | 7 |
| 1819 | 4 | 4 | 4 |
| 1822 | 3 | 3 | 1 |
| 1824 | 7 | 7 | 8 |

Result: all 4 leap rows and the 4 renumbered month starts are explained by mean terms. So is the 1800 leap (table 3, true terms 4), which the oracle does not check. In 1800, 1803, 1808 and 1811 the decisive true term lies 11-40 h from the month boundary, far beyond any ephemeris error, so the difference is a rule, not a timing error. In 1805 the oracle is NEAR_BOUNDARY at 7 or 6, and the table's 8 is the mean-term value. The rule switches between the 1811 and 1813 leap decisions.

### 6.3 The 8 late month starts

| Row | New moon UT | Beijing LMT | Regime | UTC+8 reproduces? |
| --- | --- | --- | --- | --- |
| 1801-03-14 | 15:30 | 23:16 | pre-1813 | no (needs ≥ +8:30) |
| 1804-05-09 | 15:58 | 23:44 | pre-1813 | no (needs ≥ +8:02) |
| 1810-01-05 | 15:42 | 23:28 | pre-1813 | no (needs ≥ +8:18) |
| 1817-10-10 | 16:02 | 23:48 | 1813-1899 | yes |
| 1820-12-05 | 16:02 | 23:47 | 1813-1899 | yes |
| 1849-09-16 | 16:02 | 23:48 | 1813-1899 | yes |
| 1856-11-27 | 16:02 | 23:47 | 1813-1899 | yes |
| 1880-11-02 | 15:55 | 23:41 | 1813-1899 | no (needs ≥ +8:05) |

Hypotheses tested on the month starts:

| Hypothesis | Test | Result |
| --- | --- | --- |
| Beijing LMT, modern new moons | misses | 1813-1899: 13. Rows reproduced: 0/8. **Rejected.** |
| UTC+8 (120° E), modern new moons | misses | 1813-1899: 6 (2 beyond the oracle margin). Rows: 4/8. **Partial**: it then breaks 1842-01-11 (15 min) and 1896-02-13 (13 min), which Beijing reproduces. |
| Any fixed offset | feasible window | 1813-1899 window is empty (§5.2). **Rejected.** |
| Beijing apparent solar time (equation of time, Meeus ch. 28) | misses | 1813-1899: 11 at Beijing, against 13 in mean time. An apparent-time fit needs an effective +7:58 (3 misses), which is not Beijing. **Rejected only in combination with modern new moons.** With the Qing 1742 ephemeris, the Beijing apparent-time convention reproduces the rows (§6.4). |
| Day starts at 23:00 (Tý hour) | new moons 23:00-23:50 Beijing in 1813-1899 | 29 of 34 are put on the same day. **Rejected.** |
| Mean new moons (Meeus 49.1 without periodic terms) | month starts on the new-moon day | 1813-1899: 790/1,076 against 1,063/1,076 for true new moons. **Rejected.** |
| Vietnamese meridians (Hà Nội 105°51′, Huế 107°35′) | misses | 1813-1899: 41 and 39 against a best of 6. **Rejected.** |
| Mean principal terms | month starts do not depend on terms | **Not applicable** to these 8 rows. |

Conclusion: the late rows are not caused by the leap or term rule. In the 1813-1899 regime the effective day boundary is about UTC+8 midnight. Individual months scatter by about ±20 min around it, 8 min mean absolute by the miss-rate estimate. That is the signature of new-moon times from an ephemeris that differs from the modern one. §6.4 confirms it against a published reconstruction of the official Qing calendar. The pre-1813 rows sit in a regime with about ±30 min scatter (§7.5), and that regime is not the Qing calendar.

### 6.4 Check against the official Qing calendar (ytliu0 reconstruction)

Source: Y. T. Liu, *Chinese Calendar*, https://ytliu0.github.io/ChineseCalendar/. Calendar data are in `index_c.js`, with one row per year: month 1-12 start as day of the Gregorian year, leap month start, leap month number, and year length. The method is described on `computation.html`. Accessed 2026-10-22, read only through the fetch tool. Nothing was downloaded, and no third-party data are committed. Evidence class: a published reconstruction of the issued calendar. It is not an issued almanac itself.

- **What ytliu0 says** (`computation.html`):
  - Before 1914 the calendar "was calculated based on a method developed in 1742", with times in Beijing's apparent solar time.
  - From 1914 to 1928 it used Beijing mean solar time (UT+7:46).
  - After 1928 it used 120° E.
  - Its list of 1914-1928 conjunction discrepancies (N1914 month 10, N1916 month 1, N1920 month 10) names exactly the three CA-6 months that exclude UTC+8: 1914-11-17, 1916-02-03 and 1920-11-10.
- **Comparison method.** The rows for 1795-1937 were transcribed through the fetch tool into a scratch file. They are self-consistent: every year length equals the gap to the next year's first month. Each row was then compared with the decoded tables, month start by month start (number and leap flag).

| Lunar years | Month starts equal (start, number, leap) | Differences |
| --- | --- | --- |
| 1795-1812 | 201/223 | Leap month in 1795 (Qing 2, converter none), 1797 (6/7), 1800 (4/3), 1803 (2/1), 1805 (6/8), 1808 (5/6) and 1811 (3/2). Month starts 1801-03-14, 1804-05-09 and 1810-01-05: Qing uses the earlier, astronomical day. Also 1795-01-21, 1795-05-18, 1796-06-05 and 1798-10-09 |
| **1813-1912** | **1,235/1,237** | 1890-08-16 (Qing month 7; converter starts it 1890-08-15) and 1906-04-24 (Qing month 4; converter 1906-04-23, the modern Beijing-time day) |
| 1913-1928 | 197/198 | 1925-01-24 (Qing/Republican Tết; converter 1925-01-25, §4) |
| 1929-1937 | 99/99 | none |

What this shows:
- **1813-1912 follows the official Qing calendar.** It does so including all five late rows: 1817-10-11, 1820-12-06, 1849-09-17, 1856-11-28 and 1880-11-03. It also matches every Beijing-excluding month listed in §5.4 for 1813-1899. The "UTC+8-like" fit of CA-7 is how the 1742 method in apparent time looks when measured against modern new moons, not a 120° E meridian.
- **Two exceptions:**
  - 1890-08-15. The reviewer (G) reports that here the converter follows the 1862 Perpetual Calendar (萬年書) rather than the issued Shixian calendar. That attribution was not checked here: ytliu0's pages as read do not mention it.
  - 1906-04-23. The converter matches modern astronomy at Beijing LMT (new moon 23:53), not the Qing calendar.
- **1795-1812 is not the Qing calendar.** The Qing leap months were already true-term based, e.g. 1800 Qing 4 against converter 3. The converter's leap months there are the mean-term values (§6.2), and its three late month starts are not Qing either.
- **1925.** The Chinese calendar of the time had Tết on 1925-01-24, which agrees with astronomy. The converter's 1925-01-25 is therefore not the Chinese calendar either (§4).

## 7. Before 1800

### 7.1 Damaged codes (`--audit damaged`)
- **What is damaged:** 54 hex literals have 5 digits instead of 6. They are the entries at 0-based indices 9, 19, ..., 89 (the 10th, 20th, ..., 90th entries) of each of TK13-TK18, i.e. years ending in 9 except 1299, 1399, ..., 1799. That fits a loss of one character at each of the 9 interior line breaks of a 10-per-line layout; the last entry of each table is intact. TK19-TK22 have no short literal.
- **Repair test R1:** append one hex digit, the leap nibble. All 54 years become continuous.
  - 33 years with digit 0.
  - 21 years where the remaining gap to the next Tết equals the encoded leap-month length (29 or 30), i.e. a leap month whose number is lost. The match is 21/21.
- **Agreement with C-3.** C-3 tested "a trailing 0 was dropped" and found 22 years still broken. That matches the 21 needs-leap years plus the 1726/1727 pair (§7.3). C-3's other counts (106 defective years, 40 Tết outside a window) were computed with another definition and are not reproduced exactly here.

| Year | Stored | R1 (digit 0) | Verdict | Year | Stored | R1 (digit 0) | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1209 | 0x48ab6 | 0x48ab60 | continuous | 1509 | 0x2856d | 0x2856d0 | leap lost (29) |
| 1219 | 0x2386e | 0x2386e0 | leap lost (30) | 1519 | 0x3c2b6 | 0x3c2b60 | continuous |
| 1229 | 0x3492e | 0x3492e0 | continuous | 1529 | 0x4e26e | 0x4e26e0 | continuous |
| 1239 | 0x4852b | 0x4852b0 | continuous | 1539 | 0x2693b | 0x2693b0 | leap lost (29) |
| 1249 | 0x1f526 | 0x1f5260 | leap lost (30) | 1549 | 0x3852b | 0x3852b0 | continuous |
| 1259 | 0x30d53 | 0x30d530 | leap lost (29) | 1559 | 0x4ad26 | 0x4ad260 | continuous |
| 1269 | 0x42b52 | 0x42b520 | continuous | 1569 | 0x20d69 | 0x20d690 | leap lost (29) |
| 1279 | 0x565ac | 0x565ac0 | continuous | 1579 | 0x346d4 | 0x346d40 | continuous |
| 1289 | 0x2c95e | 0x2c95e0 | leap lost (29) | 1589 | 0x5a56d | 0x5a56d0 | continuous |
| 1309 | 0x5292e | 0x5292e0 | continuous | 1609 | 0x44a5b | 0x44a5b0 | continuous |
| 1319 | 0x2aa5b | 0x2aa5b0 | leap lost (29) | 1619 | 0x58a4f | 0x58a4f0 | continuous |
| 1329 | 0x3c693 | 0x3c6930 | continuous | 1629 | 0x2ed4d | 0x2ed4d0 | leap lost (29) |
| 1339 | 0x4ed4a | 0x4ed4a0 | continuous | 1639 | 0x42aa5 | 0x42aa50 | continuous |
| 1349 | 0x24d74 | 0x24d740 | leap lost (29) | 1649 | 0x52da5 | 0x52da50 | continuous |
| 1359 | 0x38ad6 | 0x38ad60 | continuous | 1659 | 0x2d355 | 0x2d3550 | leap lost (30) |
| 1369 | 0x4aa6e | 0x4aa6e0 | continuous | 1669 | 0x3f55a | 0x3f55a0 | leap lost (30) |
| 1379 | 0x2455d | 0x2455d0 | leap lost (29) | 1679 | 0x524b6 | 0x524b60 | continuous |
| 1389 | 0x3651b | 0x3651b0 | continuous | 1689 | 0x28c9d | 0x28c9d0 | leap lost (29) |
| 1409 | 0x1ed95 | 0x1ed950 | leap lost (29) | 1709 | 0x5064b | 0x5064b0 | continuous |
| 1419 | 0x32b52 | 0x32b520 | continuous | 1719 | 0x62d4a | 0x62d4a0 | continuous |
| 1429 | 0x445aa | 0x445aa0 | continuous | 1729 | 0x38b5a | 0x38b5a0 | leap lost (29) |
| 1439 | 0x1d95a | 0x1d95a0 | leap lost (30) | 1739 | 0x4cab5 | 0x4cab50 | continuous |
| 1449 | 0x2e95b | 0x2e95b0 | continuous | 1749 | 0x5e56d | 0x5e56d0 | continuous |
| 1459 | 0x42937 | 0x429370 | continuous | 1759 | 0x384bb | 0x384bb0 | leap lost (29) |
| 1469 | 0x18d2d | 0x18d2d0 | leap lost (29) | 1769 | 0x4a457 | 0x4a4570 | continuous |
| 1479 | 0x2ca97 | 0x2ca970 | leap lost (29) | 1779 | 0x5ca56 | 0x5ca560 | continuous |
| 1489 | 0x3e695 | 0x3e6950 | continuous | 1789 | 0x32d55 | 0x32d550 | leap lost (29) |

### 7.2 What the damage does to the output
- **Shifted fields.** A damaged code read as stored has its fields shifted by 4 bits:
  - The offset is 0-3 days, so Tết falls on civil 1-4 January (Gregorian 2-13 January).
  - The month-length bits become another pattern.
  - The old month-12 bits become the leap nibble.
- **NaN days.** In 14 years the nibble is 13-15: 1219, 1229, 1289, 1309, 1369, 1379, 1469, 1509, 1529, 1589, 1619, 1629, 1689, 1749. `decodeLunarYear` then pushes months 13..nibble with an undefined length (`regularMonths[12]`), so their starts are NaN. `findLunarDate` compares against a NaN start, stops on the last entry and returns `day = 1 + NaN`.
  - Result: **5,562 converter days return `lunarDay: NaN` (`null` in JSON) with month 13, 14 or 15 and `isLeapMonth: true`.** Example: `solarToLunar(1, 2, 1219)`.
  - The input gate accepts these dates. This is not in C-3.
- **Overlong months.** 438 days in 32 lunar years return a lunar day above 30, up to 59. In each case the previous year's last month runs on until a late or missing next Tết.
- **Gaps and overlaps.** Across all 1,000 codes, 110 year junctions have a gap or overlap: 108 caused by the 54 damaged codes, and 1726/1727. From 1800 on, every junction is continuous.

### 7.3 The 1726/1727 pair
- **What the codes say:**
  - 1726 (`0x40a95c`) has leap month 12, 29 days, from 1727-01-22 to 02-19.
  - 1727 (`0x2ad4b0`, intact) puts Tết on 1727-01-22, with 12 regular months ending 1728-01-11.
- **What the converter returns:** it uses 1727's months, so 1726's leap 12 is never returned. 1728-01-11 to 02-09 come out as month 12 of 1727, days 30 to 59.
- **What mean terms give**, with the same month starts: the month starting 1727-01-22 has no term, so it is 1726's leap 12. True terms give no 1726 leap and a 1727 leap 2.
- **Candidate repairs.** Neither entry is a one-digit typo of a consistent pair. The two minimal consistent repairs are:
  - (a) 1726 keeps leap 12 with a 30-day length, and 1727's offset and month bits are re-based on 1727-02-21. That is a different 1727 code.
  - (b) 1726 has no leap (nibble c→0), and 1727 gains a 29-day leap month whose number is unknown.

### 7.4 Julian dates and C-4
- **Offset base.** Offsets before 1582-10-15 are counted from Julian 1 January.
  - 1281-1581: 3,619 of 3,712 month starts fall on a Beijing new-moon day with that reading.
  - If they were counted from Gregorian 1 January (a shift of 7-10 days), 0 of 3,712 would.
  - The 1582/1583 junction is continuous.
- **The tables encode no Julian-date error.** C-4 is entirely on the input side:
  - The gate validates proleptic Gregorian dates, while `jdn()` reads dates before 1582-10-15 as Julian. A Gregorian birth date before 1582 is therefore converted as if it were the Julian date with the same numbers, 7-10 days off.
  - The ten Gregorian dates 1582-10-05 to 10-14 alias onto 10-15 to 10-24.

### 7.5 Calculation regimes in the data (1200-1812)

Month starts: best fixed offset and misses (`--audit meridian`). The mean |error| estimate is misses × 1440 / months, the new-moon error that would cause that miss rate:

| Lunar years | Months | Best offset (misses) | Beijing LMT misses | Mean abs. error estimate |
| --- | --- | --- | --- | --- |
| 1200-1280 | 999 | **+14:12 (29)** | 266 | (rule, see below) |
| 1281-1367 | 1,073 | +7:27..7:44 (27) | 30 | 36 min |
| 1368-1644 | 3,417 | +7:45 (79) | 80 | 33 min |
| 1645-1741 | 1,196 | +7:49..8:39 (38) | 40 | 46 min |
| 1742-1812 | 876 | +8:17..8:19 (24) | 37 | 39 min |
| 1813-1899 | 1,076 | +7:58..8:01 (6) | 13 | 8 min |
| 1900-1928 | 359 | +7:40..7:53 (1) | 1 | ≤ 4 min (1925 only) |
| 1929-2199 | 3,352 | 0 misses at the period offset, apart from 2054-05-07 (0.7 min from midnight) | - | below the 1-min model accuracy |

1200-1280. The best offset of about +14 h means that a new moon after about 18:00 Beijing time starts the month on the next day (`--audit jinshuo`):

| New moon, Beijing LMT | 17-18 h | 18-19 h | 19-20 h | 20-21 h | 21-22 h | 22-23 h | 23-24 h |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1200-1280 same day / next day | 28/22 | 7/47 | 2/63 | 0/40 | 1/35 | 1/23 | 0/31 |
| 1281-1367 same day / next day | 63/0 | 55/0 | 34/1 | 36/0 | 30/0 | 42/1 | 40/5 |

The rule (進朔 type, threshold at about 3/4 of the day) holds through lunar year 1280. Month 12 of 1280 has its new moon at 18:42 and starts on the next day, 1280-12-31. The rule stops in lunar year 1281: month 2 at 17:06 and month 5 at 18:44 start on the same day.

Leap months 1200-1812, given the table's month starts: mean terms 185/205 at zero phase (187/205 with UTC+8 terms) against 48/229 for true terms. By sub-period, mean terms give 24/27, 28/29, 88/93 and 45/57 (54/56 with a +3 h phase), against 6/31, 9/31, 18/108 and 15/61 for true terms. The phase that fits best drifts, from about 0-4 h before 1645 to 3-5 h after. This is consistent with a fixed calendar year length that differs slightly from the tropical year (not tested further).

## 8. Hypotheses: results

| # | Hypothesis | Result |
| --- | --- | --- |
| H1 | The 1925 Tết comes from a meridian or time convention | Rejected: it needs UTC+9:15 or more |
| H2 | The 1925 Tết is a single-bit or single-field typo | Rejected: three coordinated fields, continuity kept |
| H3 | H-MER: Beijing LMT before 1929 | Weakly supported for 1900-1928; refuted for 1800-1899 |
| H4 | H-MER: UTC+8 1929-1967 | Confirmed (0/482 misses; Beijing 4) |
| H5 | H-MER: UTC+7 from 1968 | Confirmed (0/2,870 outside one near event; switch between 1967-12-02 and 1968-01-29) |
| H6 | 1800-1812 leap months follow mean principal terms | Supported (5/5; true terms 0/5) |
| H7 | 1813-1899 month starts are a fixed meridian with modern new moons | Rejected (empty window); best is UTC+8 with 6 misses |
| H8 | Beijing apparent solar time **combined with modern new moons** | Rejected (11 misses against 13 in mean time). This does not reject the Beijing apparent-time convention itself: with the Qing 1742 ephemeris it reproduces 1,235/1,237 month starts in 1813-1912 (H15). |
| H9 | A day boundary at 23:00 | Rejected (29 of 34 counter-cases) |
| H10 | Mean new moons | Rejected (73% against 99% of month starts) |
| H11 | Hà Nội or Huế meridian before 1968 | Rejected (1813-1899: 41 and 39 misses; 1929-1967: 16 and 15 against 0) |
| H12 | Pre-1582 offsets counted from Gregorian 1 January (a Julian-date bug) | Rejected (0/3,712 against 3,619/3,712) |
| H13 | C-3: a trailing 0 was dropped | Partial (33/54); refined to R1, "the last hex digit (leap nibble) was lost": 54/54 continuous |
| H14 | 1200-1280 month starts use a "new moon after about 18:00 → next day" rule | Supported (239/250 after 18:00 start the next day; 1281-1367: 237/244 the same day; switch at lunar year 1281) |
| H15 | 1813-1912 follows the official Qing calendar (1742 method, Beijing apparent time) | Supported by ytliu0's reconstruction: 1,235/1,237 month starts, including all 5 late rows; exceptions 1890-08-15 and 1906-04-23 (§6.4) |

## 9. Historical leads (AI recall, not findings; for Worker A)

These are recalled associations that would explain the regimes above. None was checked against a source in the repository. The only external check is the Qing comparison of §6.4.
- The 1281 switch coincides with the recalled adoption year of the Yuan 授時曆 in China. Song-era calendars are recalled to have used a 進朔 rule.
- Mean-term leap months up to 1812 fit a calendar of the 大統曆 family. China switched to true terms (定氣, 時憲曆) in 1645. The table does **not** follow the Qing calendar before 1813, as ytliu0's data confirm in §6.4 (e.g. 1800 Qing leap 4, converter 3), and does follow it in 1813-1912. Vietnam is recalled to have adopted a 時憲-based calendar (Hiệp Kỷ) around 1813, which the switch would fit. That Vietnamese adoption remains AI recall.
- 1929 (China to 120° E) and 1968 (North Vietnam to UTC+7) are the change years H-MER recalls. The data pin 1968 sharply and bracket the other change between 1920-11 and 1933-07.
- The Chinese calendar of 1925 (ytliu0) had Tết on 1925-01-24. Whether the table's 1925-01-25 reproduces a published Vietnamese almanac of that year is open.

## 10. For the Lead

- New test to register: `backend/test/calendarTableDecode.test.mjs`. Add it to `backend/scripts/runTests.mjs` (unit) and to `docs/engineering/TEST_FIXTURES.md`; suggested class: Property/invariant test. Until then, `fixtureClasses.test.mjs` flags it. It has 7 tests, takes about 0.5 s, is deterministic, imports `solarToLunar` and the decoder, and uses no astronomy.
- Suggested evidence follow-ups (the Lead owns `calendarEvidence.js`):
  - CA-12: dates in the 14 NaN years produce `lunarDay: NaN` today. A guard, or BLOCKED on those 5,562 days, is worth an owner decision.
  - CA-6/CA-7: the code `CALENDAR_PRE1968_CHINESE_MERIDIAN` is accurate for 1900-1967. 1813-1912 is the official Qing calendar (1742 method, Beijing apparent time; 1,235/1,237 month starts), apart from 1890-08-15 and 1906-04-23. 1800-1812 is not Qing: it uses mean-term leap months.
  - Damaged-code finding IDs: CA-11 (lost leap nibble, 54 codes, plus 1726/1727) and CA-12 (5,562 NaN days). CA-9 is the late month starts, CA-10 the Julian offset base.
  - CA-11: for a calendar profile, the 33 "continuous" R1 repairs are exact structure. The 21 "leap lost" years need a leap month number from another source.
- No file under `backend/src`, frontend or `docs/knowledge/research` was changed. The oracle fixture and its test were not changed.

Model: claude-opus-5-5.
