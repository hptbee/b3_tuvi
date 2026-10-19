# Fortune and calendar conventions for the Vietnamese profile (A9)

Worker A9. Rows: TP-03, TP-04, TP-05, HW3-C-10, HW3-C-05. Machine-readable form: [DECISIONS.json](DECISIONS.json); open questions: [ESCALATIONS.json](ESCALATIONS.json). All states below describe AI research and engineering readiness only. `humanGateUnchanged: true` for every row. Nothing here is human or expert verified, and nothing changes runtime behaviour.

Three questions are kept apart throughout: what a witness says (historical reading), which convention the Vietnamese product prefers (editorial), and whether either is scientifically valid (not claimed).

## 1. Implemented / recommended / unapproved

| Topic | Implemented today (engine) | Recommended Vietnamese convention | Unapproved historical fortune semantics (not computed) | Record, state |
| --- | --- | --- | --- | --- |
| Birth year vs viewing year | Birth year = lunar year of the solar date (`lunar.js:93-126`). Viewing year is a separate civil label; derived age is always `null` (Sprint 12 doc; `timeContext.js`) | Keep two separate identities; a bare civil year is never promoted to Can Chi or age | Any luu nien / viewing-year formula (`timeEngine.js:33-35` blocked) | A9-01, AI_RECOMMENDED_FOR_VN_PROFILE |
| Year boundary, natal stem/branch (TP-03) | Tết. Year rolls at lunar month 1 day 1 (`lunar.js:93-98`) | Tết as the one default; 立春 a named non-default profile | What the 全書 or T1 intends: no witness read states it | A9-02, AI_RECOMMENDED_FOR_VN_PROFILE + MULTIPLE_VALID_PROFILES |
| Year boundary, temporal rules (HW3-C-10) | Dai han/Tieu han read the natal Tết-based parity/triad (`modernMajor.js:27-28`, `modernMinor.js:46-53`); `dateBoundary: not_evaluated` | Natal part = Tết. Viewing-year layer: provisional Tết, no formula | Flow-year (歲限 / 流年) meaning is open (HW3-C-12) | A9-03, AI_SELECTED_PROVISIONAL + INSUFFICIENT_EVIDENCE |
| Leap month, natal (TP-04) | Day < 15 keep month, day >= 15 next month (`tuviRules.mjs:22-26`); drives Mệnh/Thân, Tả/Hữu, 5 minor stars, Đẩu Quân. `schoolProfile.leapMonth` is not read by any code | Keep the mid-month split family provisionally; day-15 itself unresolved; "ordinary month" valid alternative | No witness states any leap rule | A9-04, AI_SELECTED_PROVISIONAL + MULTIPLE_VALID_PROFILES + UNRESOLVED_CONFLICT |
| Leap month and Đẩu Quân anchor, monthly layers (HW3-C-05) | Natal Đẩu Quân only (`tuviRules.mjs:224`); `leap_month_fortune` is `not_applied` | No selection | Three anchors (全書 flow-year Thái Tuế; T1 §8.35 natal; T1 §10.4 tiểu hạn palace), none with a leap rule | A9-05, INSUFFICIENT_EVIDENCE + MULTIPLE_VALID_PROFILES |
| Age (tuổi mụ) | None derived; caller supplies an integer nominal age (Major 1–125, Minor 1–120) | If derivation is ever approved: lunar-year difference + 1, advancing at Tết; Western birthday age not used for Đại/Tiểu hạn | Tiểu hạn/Đại hạn age scale in the 全書 (start age and step missing: HW3-C-06) | A9-06, AI_SELECTED_PROVISIONAL + MULTIPLE_VALID_PROFILES. Any derived-age helper must require view.date or an explicit lunar year (never only a civil year) and inherits the Tý rollover dependency; the viewing-year pointer is a separate profile-scoped capability |
| Midnight / Tý hour (TP-05) | Hours 23 and 0 are both Tý; date as entered; day changes at 00:00 (`hourBranch.js:5-9`); `tyHour` key is documentation only | Same as engine; 23:00-day-change is a named alternative | Ming print reading puts 23:xx in the previous day's Hợi (AI transcription) | A9-07, AI_RECOMMENDED_FOR_VN_PROFILE + TEXTUALLY_SUPPORTED (separate readings only) + MULTIPLE_VALID_PROFILES + UNRESOLVED_CONFLICT. Candidate A is an engine / VN-practice convention that combines T1's branch with the 全書-family date; no witness states the pair. 23:30 and 00:30 on the same date give identical charts |

Net result: every recommendation equals current engine behaviour or leaves a capability blocked. No difference from the engine is recommended. The differences are the alternatives priced below.

## 2. Measured runtime impact of the alternatives (read-only)

[counts.mjs](counts.mjs) calls the existing `solarToLunar`, `calculateTuVi` and `hourBranchIndex` over 1900-01-01 to 2100-12-31 (73,414 days), 12 hour branches, both genders. It is drift-guarded by the LF sha256 of the four engine files it uses.

| Question | Alternative | Scope | Charts changed |
| --- | --- | --- | --- |
| Year boundary | 立春 instead of Tết | 1,486 of 73,414 days (2.02%; up to 15 days in a year; Tết after 立春 in 103 years, before in 93, same day in 5) | 35,664 of 35,664 tested |
| Leap month | Ordinary month | 74 leap months, 2,170 days (1,036 before day 15, 1,134 from day 15, 74 exactly day 15) | 27,216 of 52,080 (every day >= 15) |
| Leap month | Always following month | same | 24,864 of 52,080 (every day < 15) |
| Leap month | Split after day 15 only (modern iztro style) | same | 1,776 of 52,080 (only day 15) |
| Tý hour | 23:xx rolls to next day | 146,826 date-gender cases at hour 23 | 146,826 (all) |
| Tý hour | 23:xx is same-date Hợi | same | 146,826 (all) |
| Age | Civil-year difference instead of lunar-year difference | 73,049 birth dates, view date 1 July | 6,924 ages differ (9.48%, the dates from 1 January to Tết) |

The 立春 day windows use a low-precision solar-longitude estimate (minutes). It sizes the windows and is not a calendar source; the repository contains no solar-term table. A "changed" chart means the full `calculateTuVi` result differs; the leap flag echoed in the output is excluded from the comparison.

## 3. Reasoning per topic

### 3.1 Birth year and viewing year (A9-01)

The engine and the Sprint 12 contract already separate the two. The recommendation is to keep that separation as the product convention and say it plainly: "the year of birth" is the lunar (Tết-based) year, and a viewing year is a named, separate input.
- Engine: `lunar.js:103-126`; `timeContext.js:155-163`.
- T1 (key Vietnamese witness): the form lists the birth data and the person's age-year Can and Chi as the basis for Bản Mệnh and âm dương (p.5-6, text layer lines 112-113, 136-170). T1 does not say whether the year is lunar or solar.
- Counterargument: the lunar reading of "tuổi" is common Vietnamese practice and engine design, not a located T1 statement.

### 3.2 Tết or 立春 (TP-03, HW3-C-10; A9-02, A9-03)

Recommendation: Tết, as one default for the natal stem/branch and for the yin/yang parity that fixes Đại hạn direction, because the Vietnamese lunar converter already provides it and the pinned modern profile defaults to it. 立春 is a valid alternative tradition (BaZi-style) and stays a named, non-default profile, never mixed into one calculation.
- Classical/Qing: `TEMPORAL_PROFILES.md:69-71` records that stem and branch parity always agree, so only the boundary matters, and that no source settles it. The Qing and Ming excerpts read here do not state a year start.
- T1: the text layer has no occurrence of Tết, Lập Xuân, âm lịch or dương lịch. Absence in a pypdf text layer is not proof about the print. T1 uses "tháng sinh" as a lunar month in its Mệnh counting (p.6, lines 181-185), which implies a lunar date but does not fix the year change.
- Confidence MEDIUM for the natal part, LOW for any viewing-year extension. The viewing-year extension is a provisional preference only; no flow-year formula is approved.

### 3.3 Leap month (TP-04, HW3-C-05; A9-04, A9-05)

The engine's day-15 split changes `anSaoMonth`, which feeds Mệnh/Thân (`tuviRules.mjs:65-69`), Tả Phù/Hữu Bật (:157), Thiên Hình, Thiên Diêu, Thiên Y, Thiên Giải, Địa Giải (:195-200) and Đẩu Quân (:224). Findings:
- No witness read states a leap-month rule. T1's only "nhuận" hits (lines 2700, 3432, 4274) are the unrelated word for fresh skin. The Qing excerpt places Tả Phù/Hữu Bật by the birth month without a leap rule (`ws2-1963110.txt:7`).
- The registry names "ordinary month" as an equal alternative (`schools.json:46-51`). The modern iztro source splits after day 15, the engine from day 15 (`source-analysis.md:24`).
- `schoolProfile.js:21-22` declares `leapMonth: 'day15'`, but no code reads it; the rule is hard-coded in `resolveAnSaoMonth`.
- Recommendation: keep the engine family provisionally for continuity; leave the exact day-15 treatment UNRESOLVED_CONFLICT (escalated). For monthly layers (HW3-C-05) select nothing: three anchors exist (T1 §10.4 itself offers three methods and invites testing all three, p.23 lines 703-719) and none has a leap rule. `leap_month_fortune` stays `not_applied`.

### 3.4 Age (A9-06)

The engine derives no age. The existing profiles define a nominal-age scale in which a newborn is 1: the Cục number is the Đại hạn start age (2-6, `modernMajor.js:24,31`) and Tiểu hạn puts age 1 on the anchor (`modernMinor.js:24`). T1 writes Đại hạn as ages starting at the Cục number (p.20-21, lines 610-631) without defining the scale.
- Recommendation: tuổi mụ = lunar-year difference + 1 (advance at Tết), used only if a derivation is ever approved; the caller-supplied value stays as is. Western birthday age is not used for these periods.
- Counterargument: upstream also documents a lunar-birthday variant that increments strictly after the birthday (`source-analysis.md:20`); the Tết-advance custom is Vietnamese practice plus the pinned source, not a T1 statement.
- A derivation helper would be a new runtime calculation, so it is `SEPARATE_PR_REQUIRED` and escalated (E-A9-04).

### 3.5 Tý hour and day rollover (TP-05; A9-07)

Engine: hours 23 and 0 are both the Tý branch, the solar date is as entered, and the day changes at 00:00, so 23:30 on the 5th is day 5 and 00:30 on the 6th is day 6. T1's hour table matches the branch assignment (p.6, lines 170-177); T1 states no rollover.
- Terminology trap: the repository calls 23:00-00:00 "Tý muộn" in `schoolProfile.js:23` and calls the 23:00 day-change variant "Tý sớm" in `schools.json:54-56`. Specify alternatives by clock time and day, not by early/late.
- Conflict: the Ming print, AI transcription only (`w1_juan5a_I.txt:95-96`), assigns the first half of the Tý period to the previous night's Hợi hour. That differs from T1 and the engine on the hour branch itself. Left UNRESOLVED_CONFLICT (E-A9-01) pending human classical confirmation.
- Time zone and true solar time are not modelled; historical Vietnam timezone changes are UNKNOWN here.

## 4. What this packet does not do

It adds no fortune formula, edits no engine file, and activates no profile. Recommendations that match the engine need no change. Any selector for leap month, Tý hour, year boundary or derived age is `SEPARATE_PR_REQUIRED` (or `NONE`), would need fixtures on both sides of each boundary, and cannot be accepted by this packet.

## 5. Escalation rulings (E1)

[ESCALATION_RULINGS.json](../escalations/ESCALATION_RULINGS.json) rules on E-A9-01 to E-A9-04: Tý-hour candidate A kept as default with B and C as named profiles and the 亥 branch meaning unresolved; leap-month engine split kept provisionally with day 15 unresolved and any change a policy matter; Tết for the natal year as a Vietnamese convention; derived age helper and positional viewing-year pointer may be prepared internal opt-in, monthly layer not. Each record carries `statesScope` where a selected value coexists with an unresolved state.
