# Vietnamese historical calendar: published evidence V3 (2026-10-22)

**Owner:** Worker A (calendar V3 sprint, [plan](../../planning/CALENDAR_V3_PLAN.md)). **Scope:** which civil lunisolar calendar a Vietnamese date meant, by period, and what published sources say about it. Engineering calendar evidence only; no fortune text. No file under `backend/src` was changed, and `lunar.js` was not opened: `solarToLunar` is used only as a black box in the test.

**Inputs read first:** [TEMPORAL_SOURCE_VALIDATION_V2](../TEMPORAL_SOURCE_VALIDATION_V2.md) §4 (H-MER, the 1925 divergence, 1800–1899, the windows) and [CALCULATION_AUDIT](../quality/CALCULATION_AUDIT.md) C-3 and C-4.

**Outputs:**
- [publishedCalendarReferences.mjs](../../../backend/test/fixtures/publishedCalendarReferences.mjs), each row with URL, access date and level:
  - 271 Hong Kong Observatory month starts (22 years);
  - 2,077 month starts from Yuk Tung Liu's reconstruction of the official Qing and Republican/PRC calendars (lunar years 1800–1967, revision 2, §4);
  - 18 explicit date statements;
  - 6 relative Tết statements.
- [publishedCalendarReferences.test.mjs](../../../backend/test/publishedCalendarReferences.test.mjs): 8 tests, offline, about 90 ms. It is registered by the Lead.

**Revision 2 (2026-10-22, after the domain review G):**
- Added the ytliu0 per-year data (M1).
- §4(b) is upgraded to SUPPORTED as the Qing calendar.
- The 1856 citation is corrected.
- 1890-08-16 is pinned.
- The 1800 leap is added to VH-1.
- South Tết 1969 is downgraded, and a non-HND source is added for 1968 (L3).
- VH-2 is reworded (L4).

## 0. Method

**Web access.** The web was reachable on 2026-10-22 through WebSearch and WebFetch. Some pages failed:

| Page | Failure |
| --- | --- |
| Gallica search | 403 |
| thuvienphapluat.vn (the text of Decision 121-CP and of 134/2002) | 403 |
| luatminhkhue.vn | 403 |
| vietcatholic.net and boxitvn.blogspot.com | DNS failure |
| web.archive.org | Blocked |
| Springer chapter | Login redirect |
| Hồ Ngọc Đức's original uni-leipzig and uni-luebeck pages | 404; read through the xemamlich.uhm.vn mirror, whose pages carry his name |

**Reading the 1 MB ytliu0 script.** The page-reading tool misreads digits now and then. To guard against this:
- every row for 1800–1967 was read in two full passes;
- the 9 rows that differed between passes were re-read 1–4 more times;
- the kept value is the majority read that also passes the 29/30-day month and year-length chain checks (`YTLIU_UNSTABLE_READS`).

1837 month 9 stayed tied (272 vs 273, 3 reads each) and is excluded. As an independent check, all 161 HKO rows of lunar years up to 1967 match the transcription exactly. Residual risk: a misread that both passes repeated identically, which would surface as an unexpected pin.

**Incident.** One WebFetch call on a PDF URL (gwern.net, Aslaksen 2010) was saved automatically by the tool as a binary under the session's `tool-results` folder, outside the repository. It was not opened, used or committed. No other PDF was requested.

**Independence levels:**

| Level | Meaning |
| --- | --- |
| PUBLISHED_REFERENCE | A dated calendar from an institution |
| PUBLISHED_SECONDARY | A paper, an article or a news report |
| SAME_LINEAGE_AS_CONVERTER | Hồ Ngọc Đức's pages. The converter is built from his tables. His historical commentary is evidence, but his dates are not independent. |
| COMPUTED_ASTRONOMY | The repository's Meeus oracle or an exploratory computation |
| AI_RECALL | Not located in any source; never used as a rule |

**Verdicts:** ESTABLISHED (a published source), SUPPORTED (secondary sources agree), PLAUSIBLE_UNLOCATED, CONTRADICTED and UNRESOLVED.

Quotes are copied from the pages and kept to 15 words or fewer. All sources were accessed on 2026-10-22; §9 lists them.

## 1. The 1925 Tết

**Finding.** The converter gives Tết Ất Sửu on 1925-01-25, so it reads 1925-01-24 as 30/12 Giáp Tý.
- The published Chinese calendar gives Tết on 1925-01-24. The HKO 1925 table has "1925/01/24 1st Lunar month", and its 1924 table starts month 12 on 1924-12-26, so that month has 29 days.
- ytliu0 lists the pre-1929 years in which the official Chinese calendar departs from a modern computation: N1914, N1916 and N1920 for new moons. 1925 is not among them. His per-year data (revision 2) also starts Ất Sửu on 1925-01-24, with day count 24.
- The converter therefore does **not** reproduce the Chinese calendar for 1925. The other 124 HKO month starts in 1914–1967 agree, and so do 679 of the 680 ytliu0 starts in 1913–1967.

**Was the Vietnamese calendar different that year?** No 1925 Vietnamese calendar (the Hiệp Kỷ court almanac) or 1925 newspaper was located.
- After 1912 China no longer issued a Qing almanac. Trần Tiến Bình says the Nguyễn court kept compiling and issuing its own calendar in Trung Kỳ, while the French built conversion tables from Chinese data. A Huế-computed calendar could therefore differ from the Chinese one in principle.
- The only statements about the period run the other way:
  - Hồ Ngọc Đức: no difference from the Chinese calendar in 1813–1945.
  - Maître (BEFEO 1909), reviewing Deloustal's 1802–1916 table: the Annamite and Chinese calendars are identical.
- Hồ Ngọc Đức's own tables give 01-25 in a period where his own commentary says Vietnam and China agree. That internal inconsistency points towards a table error, but it is not proof.

| Source | Level | What it states |
| --- | --- | --- |
| HKO T1925e.txt and T1924e.txt | PUBLISHED_REFERENCE | 1st month starts 1925-01-24; month 12 of the previous year starts 1924-12-26 |
| ytliu0 index_c.js (data) | PUBLISHED_SECONDARY (reconstruction) | Row `[1925,24,...]`: month 1 starts 1925-01-24 |
| ytliu0 computation.html | PUBLISHED_SECONDARY | Pre-1929 official deviations only in N1914 m10, N1916 m1 and N1920 m10 (new moons); 1925 not listed |
| Hồ Ngọc Đức histcal.html | SAME_LINEAGE (commentary) | "Không có sự khác biệt giữa lịch Việt Nam và lịch Trung Quốc." (1813–1945) |
| Maître, BEFEO 9 (1909) pp. 161-162 | PUBLISHED_SECONDARY | "Calendrier chinois et calendrier annamite sont donc identiques" (Deloustal table to 1906) |
| thoigian.com.vn (Trần Tiến Bình) | PUBLISHED_SECONDARY | The Nguyễn court still compiled and issued its own calendar in Trung Kỳ after 1813 |
| Modern almanac sites (baonghean, tuoiam and others) | COMPUTED (UTC+7 back-projection) | 01-24; not historical evidence |
| xemlicham.com | SAME_LINEAGE (probably HND tables) | Its grid shows 25/1 as 1/1; not independent |

**Verdicts:**
- Converter value as the Chinese calendar: **CONTRADICTED** (HKO).
- Converter value as a real Vietnamese date: **UNRESOLVED**. No Vietnamese 1925 source was found, and the general statements favour 01-24, so "table error" is **PLAUSIBLE_UNLOCATED**.
- Window: lunar day numbers differ by one from 1925-01-24 to 1925-02-22. Both calendars start month 2 on 1925-02-23.

## 2. The pre-1968 meridian

**Finding (China).** The Chinese convention is now located in a secondary source:
- before 1914, Beijing apparent solar time;
- 1914–1928, Beijing mean solar time (116°25′E, about UT+7:46);
- from 1929, 120°E (UTC+8).

The HKO table agrees with the converter on the three Beijing-mean-time cases ytliu0 names (1914-11-17, 1916-02-03, 1920-11-10) and on the near-boundary leap years 1917 (leap 2) and 1922 (leap 5).

Before 1914 the converter does **not** reproduce one published month start: HKO and ytliu0 both start 1906 month 4 on 04-24, the converter on 04-23. Across 1813–1912, however, the converter equals the ytliu0 reconstruction of the issued Qing calendar on 1,234 of 1,236 month starts (§4).

The converter's pre-1914 tables are therefore best described as the official Qing calendar: Kepler-based methods from 1742 and Beijing apparent time, per ytliu0 computation.html. They are not a fixed Beijing-mean-time computation, and the V2 H-MER label for 1800–1928 is only an approximation (see also [converter audit](CONVERTER_AUDIT_V3.md) CA-7).

**Finding (Vietnam):**

| Period | Calendar used | Sources |
| --- | --- | --- |
| 1813–1945 | Hiệp Kỷ (協紀), computed by the Nguyễn court with the Qing Thời Hiến (時憲) method | Archives article; HND; Trần Tiến Bình |
| 1946–1954 | Probably made from a Chinese Vạn niên thư | HND, hedged "Có lẽ" |
| 1946–1967 | Publishers translated Chinese calendars | Trần Tiến Bình |
| North, until 1967 | Zone 8 | HND |
| North, from 1968 | Zone 7, under Decision 121/CP of 8 Aug 1967 effective 0 h on 1 Jan 1968 | HND; Trần Tiến Bình; English Wikipedia citing Kendall 2003 |

Whether the Huế calendar followed China's 1929 move to 120°E is **not located**.

One pointer contradicts HND: English Wikipedia, citing Selin 2008 (not read), says that from 1841 Hiệp Kỷ differed from Thời Hiến because of longitude.

| Claim (H-MER change years) | Sources | Level | Verdict |
| --- | --- | --- | --- |
| China: Beijing meridian until 1928, 120°E from 1929 | ytliu0 rules.html: "Before 1929, times were based on the Beijing meridian"; faq.html: UT+8 adopted in 1929 | PUBLISHED_SECONDARY | **SUPPORTED** (was AI recall) |
| China: apparent time before 1914, mean time 1914–1928 | ytliu0 computation.html | PUBLISHED_SECONDARY | **SUPPORTED**. H-MER needs a third segment. |
| HKO reproduces the Chinese official calendar 1914–1928 | HKO rows 1914-11-17, 1916-02-03, 1920-11-10, 1917 and 1922 leaps (all also in ytliu0) | PUBLISHED_REFERENCE | **ESTABLISHED** for those rows |
| Vietnam: Hiệp Kỷ = Qing method from 1813 | Archives (Thu Thủy 2024): changed from Vạn Toàn to Hiệp Kỷ on 1/12 Gia Long 11; HND; Trần Tiến Bình; Wikipedia (Selin) | PUBLISHED_SECONDARY | **SUPPORTED** |
| Vietnam = China 1813–1945 day by day | HND (same-lineage commentary); Maître 1909 (to 1906) | SECONDARY + SAME_LINEAGE | **PLAUSIBLE_UNLOCATED**; CONTESTED from 1841 by the Wikipedia/Selin pointer |
| Vietnam followed China's 1929 change (UTC+8 in 1929–1945) | None found | - | **PLAUSIBLE_UNLOCATED** |
| Vietnam 1946–1967: translated Chinese (UTC+8) calendars | thoigian.com.vn (Trần Tiến Bình): "các nhà xuất bản dịch từ lịch Trung Quốc sang"; HND | PUBLISHED_SECONDARY | **SUPPORTED** |
| North Vietnam UTC+7 from 1968 (121/CP, 8 Aug 1967) | Trần Tiến Bình: "múi giờ 7 kể từ 0 giờ ngày 1/1/1968"; Wikipedia vi/en; HND ("before 7/8/1967"); Nhân Dân 2006 (zone 7, State Calendar Board) | PUBLISHED_SECONDARY. The decree text was not readable (403). | **SUPPORTED** (was AI recall) |
| Civil standard time (not the lunar calendar): 1943 GMT+8, 1945 GMT+9, 1947 GMT+8, South 1955 GMT+7 and 1960 GMT+8, 1976 GMT+7 | IANA tz mailing list (Eggert 2014); Trần Tiến Bình | PUBLISHED_SECONDARY | Not a lunar-calendar rule. The civil zone and the lunar-calendar meridian are separate questions. |

**Verdict:**
- The 1929 change year is **SUPPORTED for China** and **PLAUSIBLE_UNLOCATED for Vietnam**.
- The 1968 change year is **SUPPORTED** for the North.
- Before 1914 the converter follows the issued Qing calendar (1813–1912: 1,234 of 1,236 ytliu0 starts). The exceptions are 1890-08-16, where the converter has the Perpetual Calendar value (§4), and 1906-04-24, which is unexplained.

## 3. Southern Vietnam 1968–1975

**Finding.**
- HND's historic-calendar page says the South used zone 8 for the lunar calendar in 1955–1975. A footnote adds that the South used zone 7 from 1 Jul 1955 and returned to zone 8 from 1 Jan 1960; whether that note concerns civil time or the lunar calendar is not stated.
- Nhân Dân 2006 says Vietnamese Tết 1968 and 1969 came one day before the Chinese ones. HKO gives the Chinese dates 1968-01-30 and 1969-02-17, so the North's are 01-29 and 02-16; the converter agrees.
- English Wikipedia, citing Aslaksen (not read), and Vietnamese Wikipedia say North and South celebrated Tết 1968 on different days.
- Revision 2 adds a non-HND secondary source: Todd DePastino, Veterans Breakfast Club, 2025-10-06. It is a popular history article that cites no source for the dates; its links point to Aslaksen and HND. It gives North Tết 1968 on 29 January and the South's "For them, the first day of Tet was on January 30." Both rows are in the fixture: the North row agrees with the converter, and the South row is pinned as `SOUTH_REGIONAL_CALENDAR`.
- No Republic of Vietnam published calendar was located. A search snippet attributes "29-1-1968 North, 30-1-1968 South" to the Nha Khí tượng's *Lịch thế kỷ XX*, but the page could not be loaded, so it is not used.

| Date question | North (UTC+7, converter) | South (UTC+8) | Evidence for the South value | Verdict |
| --- | --- | --- | --- | --- |
| Tết 1968 | 1968-01-29 | 1968-01-30 | DePastino 2025 (states both dates); HKO Chinese date; HND (South zone 8); Wikipedia (different days) | **SUPPORTED** |
| Tết 1969 | 1969-02-16 | 1969-02-17 | HKO Chinese date plus HND's same-lineage zone-8 note only; Nhân Dân supports the North date, not the South one | **PLAUSIBLE_UNLOCATED** (South value inferred) |
| 1974 month 11 | 1974-12-13 | 1974-12-14 | HKO Chinese date only | **PLAUSIBLE_UNLOCATED** |
| 1975 month 3 | 1975-04-11 | 1975-04-12 | HKO Chinese date only | **PLAUSIBLE_UNLOCATED** |
| South 1955-07-01 to 1959-12-31, zone 7 or 8 for the lunar calendar | - | - | HND footnote only | **UNRESOLVED** |

**Windows**, where the lunar day differs by one; the converter and HKO share the next month start:

| From | To |
| --- | --- |
| 1968-01-29 | 1968-02-27 |
| 1969-02-16 | 1969-03-17 |
| 1974-12-13 | 1975-01-11 |
| 1975-04-11 | 1975-05-10 |

The lunar year differs only on 1968-01-29 and 1969-02-16.

## 4. 1800–1899: Nguyễn and Lê calendars vs the Qing calendar

**Finding.** The 16 V2 rows fall into two groups. Revision 2 compares them with ytliu0's per-year reconstruction of the issued Qing calendar (index_c.js, lunar years 1800–1967; PUBLISHED_SECONDARY, a reconstruction from published almanac compilations).

| Lunar years | Converter = Qing reconstruction | Differing rows |
| --- | --- | --- |
| 1800–1812 | 147 of 161 | 14 (all pinned as `VAN_TOAN_PERIOD`) |
| 1813–1912 | 1,234 of 1,236 | 1890-08-16, 1906-04-24 |
| 1913–1967 | 679 of 680 | 1925-01-24 |

1837 month 9 is excluded as an unstable read.

**(a) 1800–1812:** the leap months of 1800, 1803, 1805, 1808 and 1811, the month starts 1801-03-14, 1804-05-09 and 1810-01-05, and the renumbering rows; 14 rows against the Qing data.
- Revision 2 adds 1800: the converter has leap 3, the Qing calendar leap 4. V2 did not flag it because 1800 is only partly checked there.
- Converter vs Qing leap months:

  | Year | Converter | Qing |
  | --- | --- | --- |
  | 1800 | 3 | 4 |
  | 1803 | 1 | 2 |
  | 1805 | 8 | 6 |
  | 1808 | 6 | 5 |
  | 1811 | 2 | 3 |
- Every row falls before the documented switch to Hiệp Kỷ. The Vietnamese State Records and Archives article (Thu Thủy 2024) says Gia Long issued the Vạn Toàn calendar in 1802 on the Ming Đại Thống method, "có nhiều sai lệch", and changed it to Hiệp Kỷ on 1/12 Gia Long 11 (1812).
- HND: after Gia Long's accession the old calendar was kept, "vẫn duy trì lịch cũ (tên là lịch Vạn Toàn) đến 1812"; for 1645–1812, "Lịch ta và lịch Tàu khác nhau nhiều".
- Trần Tiến Bình cites Lê Thành Lân: 92 differences from China in 1631–1801 in *Khâm định vạn niên thư*.

So the converter's 1800–1812 data is most plausibly the Vietnamese Vạn Toàn calendar, not the Qing calendar.
- *Exploratory computation (COMPUTED_ASTRONOMY, not a rule).* A mean-term (平氣) leap rule reproduces all four converter leap months 1803:1, 1805:8, 1808:6 and 1811:2 (not 1800, which the same fit puts at 4) when the mean terms are placed every 365.2425/12 days from the true December solstice minus 0.5 day, at the Beijing meridian. A true-term rule reproduces none of the four.
- The 0.5-day offset was fitted, and the claim that Đại Thống placed leap months by mean terms is AI_RECALL. This supports the hypothesis but does not establish it. (The scratch script is not committed.)

**(b) 1813–1899:** in five months the converter starts one day later than astronomy. The months begin on 1817-10-11, 1820-12-06, 1849-09-17, 1856-11-28 and 1880-11-03; V2 listed the oracle dates, one day earlier. Their new moons fall 14–21 min before Beijing midnight.
- **All five are exactly the issued Qing calendar's month starts** in ytliu0's per-year data. For example, the row for 1817 has month 9 at day count 284, which is 1817-10-11. They are Qing calendar values, not converter errors.
- ytliu0 [rules.html](https://ytliu0.github.io/ChineseCalendar/rules.html) (not computation.html, as revision 1 said) explains the 1856 case: the Shixian calendar's month 11 started "one day later than that listed in the Imperial Perpetual Calendar" of 1824. The per-year data gives that absolute date: 1856 month 11 at day count 333, which is 1856-11-28.
- **1890-08-16 (pinned, `PERPETUAL_CALENDAR_VALUE`).** rules.html says the issued Shixian calendar started 1890 month 7 one day later than the 1862 Imperial Perpetual Calendar. The Qing data has 1890-08-16; the converter starts month 7 on 1890-08-15, which is the Perpetual Calendar's day. Window: 1890-08-15 to 1890-09-13, the day before the shared month-8 start.
- If the Wikipedia/Selin claim held (Huế longitude from 1841), Vietnamese month starts would come earlier than Beijing ones (Huế is about UT+7:10). The converter's rows go the other way. So the converter follows the Qing calendar, whatever Huế did.

| Claim | Sources | Level | Verdict |
| --- | --- | --- | --- |
| 1802–1812 Vạn Toàn (Đại Thống method) differs from Qing | Archives (Thu Thủy 2024); HND histcal; Trần Tiến Bình (Lê Thành Lân, Hoàng Xuân Hãn) | PUBLISHED_SECONDARY | **SUPPORTED** |
| Converter leap rows 1803/1805/1808/1811 = Vạn Toàn leaps | No published 1803–1811 Vietnamese calendar read; mean-term computation fits | COMPUTED + SECONDARY context | **PLAUSIBLE_UNLOCATED** |
| From 1813, Hiệp Kỷ = Qing (Thời Hiến) | Archives; HND; Trần Tiến Bình; Wikipedia (Selin) | PUBLISHED_SECONDARY | **SUPPORTED** |
| The converter's 1813–1912 tables are the issued Qing (Chinese) calendar | ytliu0 per-year data: 1,234 of 1,236 agree, including the 5 later-day rows; rules.html (1856 m11); exceptions 1890-08-16 (Perpetual Calendar value) and 1906-04-24 | PUBLISHED_SECONDARY (reconstruction) | **SUPPORTED** as the Chinese calendar |
| The same tables are the Vietnamese (Hiệp Kỷ) calendar 1813–1912 | Only via "Hiệp Kỷ = Qing" (above) and HND/Maître; no Hiệp Kỷ almanac read | SECONDARY + SAME_LINEAGE | **PLAUSIBLE_UNLOCATED** |
| Hiệp Kỷ diverged from Qing from 1841 (longitude) | English Wikipedia citing Selin 2008 (unread) | Pointer only | **UNRESOLVED** (contested by HND and Maître) |
| 1789–1801 Tây Sơn calendar | HND: "Không rõ nhà Tây Sơn dùng lịch gì" | SAME_LINEAGE commentary | **UNRESOLVED** |

Primary sources to obtain (not read): Deloustal, *Calendrier annamite-français de 1802 à 1916* (Hanoi 1908); *Khâm định vạn niên thư* (National Library, Hanoi; covers 1544–1903); Hoàng Xuân Hãn, *Lịch và lịch Việt Nam* (Tập san Khoa học Xã hội 9, Paris 1982). Of the last, only the page-1 excerpt on hoangxuanhan.net was read; it says "nước ta dùng lịch khác lịch nhà THANH ... từ năm 1644 đến năm 1612", where 1612 is evidently a typo for 1812.

## 5. Before 1582: Julian or Gregorian (a convention only)

| Converter | Convention | Level |
| --- | --- | --- |
| Academia Sinica, two-thousand-year converter | Reform date selectable (1582-10-15, 1582-12-20, 1700-03-01, 1752-09-14, 1918-02-14, 1923-03-01 or custom); the page calls 1582-10-15 the customary reform date | PUBLISHED_REFERENCE (a tool) |
| ytliu0 Julian.html | Gregorian from 1582-10-15, "in Julian calendar before that day" | PUBLISHED_SECONDARY |
| B3 converter `jdn()` | Julian before JD 2299161 (1582-10-15) | ENGINE_CONVENTION (C-4) |
| B3 input gate `isRealSolarDate` | Proleptic Gregorian | ENGINE_CONVENTION (C-4) |

**Verdict.** Published converters use Julian before 1582-10-15, the same as `jdn()`. The input gate is the outlier. This is a convention, not a historical-calendar question; it stays **BLOCKED_BY_OWNER_DECISION** (C-4). Recommendation: any profile before 1582-10-15 must declare the convention and refuse ambiguous input. Both recommended profiles below start well after 1582.

## 6. Local-day boundary and the Tý hour (civil calendar only)

| Claim | Source | Level | Verdict |
| --- | --- | --- | --- |
| Chinese calendar days run midnight to midnight, also under GB/T 33661-2017 | ytliu0 rules.html: "The days are measured from midnight to midnight." | PUBLISHED_SECONDARY | **SUPPORTED** |
| The Vietnamese month starts on the civil day (Hanoi time) containing the new moon; meridian 105°E | HND calrules_en: "Calculations are based on the meridian 105° East." | SAME_LINEAGE | **SUPPORTED** with Nhân Dân 2006 (zone 7 for computing the calendar) |
| The lunar day of a 23:xx birth (Tý hour crossing the day) | No civil-calendar source read | - | **UNRESOLVED** at the civil-calendar level. It stays an engine convention (E-A9-01, alternative A, keeps the civil date). |

**Consequence.** The profiles below use the civil midnight of the stated meridian. The Tý-hour question belongs to the chart engine, not to the calendar profile, and no profile should encode it.

## 7. Recommended profiles (for Worker D)

Dates are Gregorian civil dates, inclusive. "Meridian" means the offset used to assign new moons and principal terms to civil days. Window dates are listed so D can return a flag or UNRESOLVED there, not a silent value.

### 7.1 `vn-reference` (Vietnamese reference)

| Segment | Civil date range | Meridian | Evidence status | Notes |
| --- | --- | --- | --- | --- |
| VR-0 | before 1914-01-01 | - | Outside range: return **UNRESOLVED**, no value (see `vn-historical-experimental`) | Before 1914 the calendar is the Qing almanac (apparent time, Qing methods), which no fixed meridian reproduces; the Vietnamese identity is unlocated |
| VR-1 | 1914-01-01 to 1928-12-31 | Beijing local mean time, 116°25′E = UT+7:45:40 | PLAUSIBLE_UNLOCATED for Vietnam; the Chinese convention is SUPPORTED, and HKO rows agree (ESTABLISHED for those rows) | Window **1925-01-24 to 1925-02-22**: return UNRESOLVED. The Chinese calendar and astronomy give Tết 01-24; the converter gives 01-25; no Vietnamese source. |
| VR-2a | 1929-01-01 to 1945-12-31 | UTC+8 (120°E) | PLAUSIBLE_UNLOCATED (Hiệp Kỷ era; Vietnam following China's 1929 change is not located) | The boundary falls inside lunar year Mậu Thìn (Tết 1929 is 1929-02-10); D should check with the oracle whether any new moon from 1929-01-01 to 1929-02-10 lies between 16:00 and 16:14 UT, which would make the boundary choice matter |
| VR-2b | 1946-01-01 to 1967-12-31 | UTC+8 | SUPPORTED (translated Chinese calendars; North zone 8 until 1967) | South 1955-07-01 to 1959-12-31: flag `SOUTH_LUNAR_ZONE_1955_1959_UNRESOLVED` on days where UTC+7 and UTC+8 month starts differ (D computes them with the oracle) |
| VR-3 | 1968-01-01 to 1975-12-31 | UTC+7 (North, official under 121/CP) | SUPPORTED for the North | Regional windows where the South (UTC+8) differs by one lunar day: 1968-01-29 to 1968-02-27, 1969-02-16 to 1969-03-17, 1974-12-13 to 1975-01-11, 1975-04-11 to 1975-05-10. The lunar year differs on 1968-01-29 and 1969-02-16. Return the North value with a mandatory `regionalAlternative`, or UNRESOLVED when the caller asks for a region-neutral answer. |
| VR-4 | 1976-01-01 to 2100-12-31 | UTC+7 (105°E) | SUPPORTED (Nhân Dân 2006 / State Calendar Board; SGGP 2006; government holiday notices 2024–2026 all agree with the converter) | Near-midnight cases stay windows (HKO names 2057, 2089 and 2097 for UTC+8; the V2 oracle lists UTC+7 near-boundary years) |
| VR-5 | after 2100-12-31 | - | Outside range: **UNRESOLVED** (computed only; Delta T extrapolated) | Use `vn-historical-experimental` VH-4 |

### 7.2 `vn-historical-experimental` (experimental historical)

Opt-in, never a default. Every value carries status EXPERIMENTAL plus the segment's evidence status.

| Segment | Civil date range | Meridian or table | Evidence status | Notes |
| --- | --- | --- | --- | --- |
| VH-0 | before 1800-01-01 | - | **BLOCKED** | C-3 (106 defective years in TK13–TK18); 1645–1812 Vietnam differs widely from China (92 differences in 1631–1801); the C-4 convention applies before 1582-10-15 |
| VH-1 | 1800-01-01 to 1813-01-31 (lunar years up to 1812; the converter's Tết 1813 is 1813-02-01) | Converter tables (HND reconstruction of Vạn Toàn / Đại Thống). No fixed meridian reproduces them. | PLAUSIBLE_UNLOCATED | Pin the leap months 1800:3 (Qing 4), 1803:1, 1805:8, 1808:6 and 1811:2, and the month starts 1801-03-14, 1804-05-09 and 1810-01-05 (Qing dates), as Vạn Toàn-specific: 14 rows against the Qing data. Areas under the Tây Sơn in 1789–1801: UNRESOLVED (not modelled). |
| VH-2 | 1813-02-01 to 1913-12-31 | Converter tables. They behave like the official Qing calendar (Kepler-based method from 1742, Beijing apparent time, per ytliu0): 1,234 of 1,236 month starts equal ytliu0's reconstruction. No fixed meridian reproduces them ([CA-7](CONVERTER_AUDIT_V3.md)). | SUPPORTED as the Chinese (Qing) calendar; PLAUSIBLE_UNLOCATED as the Vietnamese calendar (Vietnam = Qing asserted by HND and Maître; contested from 1841 by an unread Selin pointer) | Windows: 1906-04-23 to 1906-05-22 (HKO and ytliu0 month 4 starts 04-24, converter 04-23); 1890-08-15 to 1890-09-13 (converter has the Perpetual Calendar day; the issued Qing calendar starts month 7 on 08-16). The five later-day months (1817-10-11, 1820-12-06, 1849-09-17, 1856-11-28, 1880-11-03) are Qing values: flag them only as "differs from astronomy", not as converter doubt. The V2 near-boundary years 1822, 1889, 1890, 1893 and 1896 stay windows for the astronomical comparison. |
| VH-3 | 1914-01-01 to 2100-12-31 | As `vn-reference` VR-1 to VR-4 | As VR-1 to VR-4 | Same windows. In 1925-01-24 to 1925-02-22 return both candidates with status UNRESOLVED. |
| VH-4 | 2101-01-01 to 2199-12-31 | UTC+7 | COMPUTED_ASTRONOMY (SUPPORTED_WITH_CONVENTION per V2 TSV-15) | Delta T extrapolated; the V2 near-boundary years (2117, 2175, 2179, 2183, 2199) are windows |

### 7.3 Unsupported-date handling (both profiles)
- Outside the profile range: return `UNRESOLVED`; return `BLOCKED` before 1800 or before 1582-10-15. Never fall back to the converter silently.
- Window dates: return the value plus the window code and alternatives, or UNRESOLVED, whichever D's contract chooses. They must never be reported as ordinary agreement.
- Every response carries the segment id, the meridian and the evidence status.

## 8. Published references vs the converter

| Measure | Count |
| --- | --- |
| HKO month starts transcribed (22 years, 1901–2053) | 271 (PUBLISHED_REFERENCE, Chinese calendar) |
| ytliu0 Qing/Republic/PRC reconstruction (lunar years 1800–1967) | 2,077 month starts (PUBLISHED_SECONDARY, Chinese calendar; 1837 month 9 excluded) |
| Explicit date statements | 18: 2 Chinese, 10 Vietnamese (North/unified) and 1 South (PUBLISHED_SECONDARY); 5 HND (SAME_LINEAGE) |
| Relative Tết statements (Nhân Dân 2006: VN earlier than China by a day or a month) | 6 (PUBLISHED_SECONDARY) |
| Agreements, dated | 2,333 of 2,366 |
| &nbsp;&nbsp;HKO | 256 of 271 |
| &nbsp;&nbsp;ytliu0 | 2,060 of 2,077 |
| &nbsp;&nbsp;Statements | 17 of 18 (the South's 1968 Tết is pinned) |
| Agreements, relative | 6 of 6 |
| ytliu0 by period | 1800–1812: 147 of 161; 1813–1912: 1,234 of 1,236; 1913–1967: 679 of 680 |
| HKO and ytliu0 overlap (lunar years up to 1967) | 161 rows, all identical |
| Vietnamese-calendar independent agreements | 10 dated + 6 relative; the 5 same-lineage HND dates also agree but are not counted as independent |
| HKO 1914–1967 agreements | 124 of 125 (the exception is 1925-01-24) |
| Pinned disagreements | 33 (see table) |

| Pinned class | Count |
| --- | --- |
| EXPECTED_MERIDIAN_DIFFERENCE | 13 |
| UNEXPLAINED_PRE_1968 | 4 (1906 and 1925, in both HKO and ytliu0) |
| VAN_TOAN_PERIOD | 14 |
| PERPETUAL_CALENDAR_VALUE | 1 |
| SOUTH_REGIONAL_CALENDAR | 1 |

| Pinned (HKO, Chinese calendar) | Class | Converter |
| --- | --- | --- |
| 1906-04-24 m4 | UNEXPLAINED_PRE_1968 | m4 starts 04-23 |
| 1925-01-24 Tết | UNEXPLAINED_PRE_1968 | 30/12 Giáp Tý; Tết 01-25 |
| 1968-01-30, 1969-02-17 Tết | EXPECTED (Nhân Dân: VN one day before) | Tết 01-29, 02-16 |
| 1974-12-14 m11, 1975-04-12 m3 | EXPECTED (UTC+7 vs UTC+8) | 12-13, 04-11 |
| 1984-05-31 m5 | EXPECTED (UTC+7 vs UTC+8) | 05-30 |
| 1984-11-23 (CN leap 10), 1984-12-22, 1985-01-21, 1985-02-20, 1985-03-21 | EXPECTED (1984–85: CN leap 10 vs VN leap 2; Nhân Dân: VN Tết one month before) | VN numbering; Tết 1985-01-21 |
| 2007-02-18, 2030-02-03, 2053-02-19 Tết | EXPECTED (Nhân Dân; SGGP for 2007) | Tết one day earlier |

| Pinned (ytliu0 Qing/Republic data, or the South) | Class | Converter |
| --- | --- | --- |
| 1800-04-24, 1800-05-24, 1801-03-14, 1803-02-22, 1803-03-23, 1804-05-09, 1805-07-26, 1805-08-24, 1805-09-23, 1808-06-24, 1808-07-23, 1810-01-05, 1811-03-24, 1811-04-23 | VAN_TOAN_PERIOD | Vạn Toàn-era values (leaps 1800:3, 1803:1, 1805:8, 1808:6, 1811:2) |
| 1890-08-16 m7 | PERPETUAL_CALENDAR_VALUE | m7 starts 08-15 |
| 1906-04-24 m4, 1925-01-24 Tết | UNEXPLAINED_PRE_1968 | As HKO |
| 1968-01-30 Tết (South, DePastino 2025) | SOUTH_REGIONAL_CALENDAR | North Tết 01-29 |

Every Vietnamese-calendar statement agrees with the converter:

| Date | Statement | Source |
| --- | --- | --- |
| 2006-06-25 | 1/6 | Nhân Dân 2006 |
| 1968-01-29 | Tết (North) | DePastino 2025 |
| 2007-02-17 | Tết | Nhân Dân 2006; SGGP 2006 |
| 2024-02-08 | 29/12 Quý Mão | VietNamNet 2024 |
| 2024-02-14 | 5/1 Giáp Thìn | VietNamNet 2024 |
| 2025-01-25 | 26/12 Giáp Thìn | VnEconomy 2024 |
| 2025-02-02 | 5/1 Ất Tỵ | VnEconomy 2024 |
| 2026-02-14 | 27/12 Ất Tỵ | Báo Văn Hóa 2025 |
| 2026-02-22 | 6/1 Bính Ngọ | Báo Văn Hóa 2025 |
| 2030-02-02, 2053-02-18 | Tết | HND, same lineage |
| 1985-01-21 | Tết | HND, same lineage |
| 1985-03-21 | Start of leap month 2 | HND, same lineage |

## 9. Source register (all accessed 2026-10-22)

| Key | URL | Title | Level |
| --- | --- | --- | --- |
| HKO (yearly tables) | https://www.hko.gov.hk/en/gts/time/calendar/text/files/T{YEAR}e.txt (1901, 1903, 1906, 1914, 1916, 1917, 1920, 1922, 1924, 1925, 1935, 1954, 1965, 1968, 1969, 1974, 1975, 1984, 1985, 2007, 2030, 2053) | Gregorian-Lunar Calendar Conversion Table of {YEAR} | PUBLISHED_REFERENCE |
| HKO notes | https://www.hko.gov.hk/en/gts/time/conversion.htm | Gregorian-Lunar Calendar Conversion Table (remarks; the meridian is not stated) | PUBLISHED_REFERENCE |
| ytliu0 rules | https://ytliu0.github.io/ChineseCalendar/rules.html | Rules for the Chinese Calendar | PUBLISHED_SECONDARY |
| ytliu0 computation | https://ytliu0.github.io/ChineseCalendar/computation.html | Calendar computation (modern and Qing periods) | PUBLISHED_SECONDARY |
| ytliu0 FAQ | https://ytliu0.github.io/ChineseCalendar/faq.html | FAQ (data from the Purple Mountain Observatory's New Edition of Perpetual Calendar) | PUBLISHED_SECONDARY |
| ytliu0 data | https://ytliu0.github.io/ChineseCalendar/index_c.js | Calendar page script, `ChineseToGregorian()` per-year month starts (read as data, lunar years 1800–1967) | PUBLISHED_SECONDARY (reconstruction) |
| DePastino 2025 | https://veteransbreakfastclub.org/why-north-vietnam-accidentally-launched-the-tet-offensive-of-1968-a-day-early/ | Why North Vietnam Accidentally Launched the Tet Offensive of 1968 a Day Early | PUBLISHED_SECONDARY (popular) |
| ytliu0 Julian | https://ytliu0.github.io/ChineseCalendar/Julian.html | Julian and Sexagenary Date Calculator | PUBLISHED_SECONDARY |
| Sinica | https://sinocal.sinica.edu.tw/ | Academia Sinica two-thousand-year Chinese-Western calendar converter | PUBLISHED_REFERENCE (tool) |
| Nhân Dân 2006 | https://nhandan.vn/chung-quanh-thong-tin-ve-ngay-am-lich-khac-nhau-tren-mot-so-loai-lich-post489744.html | Chung quanh thông tin về ngày âm lịch khác nhau trên một số loại lịch | PUBLISHED_SECONDARY |
| SGGP 2006 | https://www.sggp.org.vn/sieu-loi-nhuan-93118.html | Siêu lợi nhuận | PUBLISHED_SECONDARY |
| VietNamNet 2024 | https://vietnamnet.vn/lich-nghi-tet-nguyen-dan-giap-thin-2024-2243244.html | Lịch nghỉ Tết Nguyên đán Giáp Thìn 2024 | PUBLISHED_SECONDARY |
| VnEconomy 2024 | https://vneconomy.vn/chinh-thuc-co-lich-nghi-tet-at-ty-bat-dau-tu-26-thang-chap.htm | Chính thức có lịch nghỉ Tết Ất Tỵ | PUBLISHED_SECONDARY |
| Báo Văn Hóa 2025 | https://baovanhoa.vn/doi-song/tet-binh-ngo-duoc-nghi-9-ngay-lien-tuc-174537.html | Tết Bính Ngọ được nghỉ 9 ngày liên tục | PUBLISHED_SECONDARY |
| Archives VN 2024 | https://www.archives.org.vn/gioi-thieu-tai-lieu-nghiep-vu/quy-trinh-bien-soan-lich-hiep-ky-duoi-trieu-nguyen.htm | Quy trình biên soạn lịch Hiệp kỷ dưới triều Nguyễn (Thu Thủy) | PUBLISHED_SECONDARY |
| Trần Tiến Bình (via site) | https://www.thoigian.com.vn/?mPage=P80D01 | Lịch Việt Nam qua các thời kỳ lịch sử (from *Lịch Việt Nam thế kỷ XX–XXI*) | PUBLISHED_SECONDARY |
| BEFEO 1909 | https://www.persee.fr/doc/befeo_0336-1519_1909_num_9_1_1919 | Cl.-E. Maître, "Indochine" (review of Deloustal 1908), BEFEO 9, pp. 161-162 | PUBLISHED_SECONDARY |
| Hoàng Xuân Hãn excerpt | https://hoangxuanhan.net/lich-va-lich-viet-nam/ | Lịch và lịch Việt Nam (page-1 excerpt only) | PUBLISHED_SECONDARY |
| HND histcal | https://www.xemamlich.uhm.vn/histcal.html | Âm lịch Việt Nam qua các thời kỳ lịch sử (Hồ Ngọc Đức; mirror) | SAME_LINEAGE_AS_CONVERTER |
| HND vncal | https://www.xemamlich.uhm.vn/vncal_en.html | Ho Ngoc Duc's Vietnamese lunar calendar ("reconstructed based on Hoang Xuan Han's investigations") | SAME_LINEAGE_AS_CONVERTER |
| HND calrules | https://www.xemamlich.uhm.vn/calrules_en.html | How to compute the Vietnamese lunar calendar | SAME_LINEAGE_AS_CONVERTER |
| Wikipedia (pointer) | https://en.wikipedia.org/wiki/Vietnamese_calendar | Vietnamese calendar (cites Selin 2008, Kendall 2003 and Aslaksen; none of these read) | Pointer only |
| Wikipedia vi (pointer) | https://vi.wikipedia.org/wiki/S%E1%BB%B1_ki%E1%BB%87n_T%E1%BA%BFt_M%E1%BA%ADu_Th%C3%A2n | Sự kiện Tết Mậu Thân (121/CP; Beijing GMT+8 before 1967) | Pointer only |
| IANA tz list | https://lists.iana.org/hyperkitty/list/tz@iana.org/message/QOAJ5DL7GTKCRJEMW433OYUOEBWCDZP2/ | Vietnam civil time-zone history (Eggert, 2014) | PUBLISHED_SECONDARY (civil time only) |

**AI recall, labelled and not used as a rule:**
- The Ming Đại Thống method placed leap months by mean terms (§4).
- Chinese 1984 leap month 10; HKO shows only a repeated month-10 label.
- HKO's tables use UTC+8; the pages read do not say so.

## 10. Follow-ups
1. **Lead:** keep `publishedCalendarReferences.test.mjs` registered; its description in `TEST_FIXTURES.md` should mention the ytliu0 reconstruction rows (PUBLISHED_SECONDARY) and the 33 pins.
2. **Lead:** in `calendarEvidence.js`:
   - change the H-MER change years from AI recall to SUPPORTED (China 1929, North Vietnam 1968), with Vietnam 1929–1945 PLAUSIBLE_UNLOCATED;
   - add the 1914 apparent/mean split;
   - add the 1906, 1890 and 1925 windows;
   - mark 1813–1912 as SUPPORTED for the Chinese (Qing) calendar and PLAUSIBLE_UNLOCATED for the Vietnamese one;
   - add the four 1968–1975 regional month windows.
3. **D (impact report):** the revision-2 rows are in separate exports so that `calendar-impact-report.json` stays byte-identical until its owner adopts them:
   - `ytliuMonthStartRows()`, with ids `YTLIU-DATA:*`;
   - `REGIONAL_DATE_STATEMENTS`, the 1968 North and South rows.

   `calendarImpactReport.mjs` reads only `hkoMonthStartRows`, `DATE_STATEMENTS`, `RELATIVE_TET_STATEMENTS` and `PINNED_DISAGREEMENTS`. Adopting the new rows needs a `VIETNAMESE_SOUTH` calendar key and the new pin classes.
4. **D:** build the profiles from §7. Generate VR-2a/VR-2b and the South 1955–1959 flag days with the oracle. Do not use HKO rows as profile data without transcribing them in full.
5. **Owner:** obtain Deloustal (1908), *Khâm định vạn niên thư*, a 1925 Hiệp Kỷ almanac or 1925 newspaper Tết notices, and a Republic of Vietnam almanac for 1968–1975. These would move items 1, 3 and 4 from UNRESOLVED or PLAUSIBLE towards ESTABLISHED.
