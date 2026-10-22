# Time-based Tử Vi capability analysis

Analysis only, at main 785fe34. No code, data or runtime behaviour changes. Status values: COMPLETED, PARTIAL, NOT_IMPLEMENTED, BLOCKED_BY_EVIDENCE, BLOCKED_BY_OWNER_DECISION. "COMPLETED" means the scoped, named, placement-only profile that exists; it never means a public fortune claim. All sources are AI-read secondary or modern-software material; no expert or book verification exists ([roadmap §3](../planning/TUVI_ACTIVE_ROADMAP.md), [§11](../planning/TUVI_ACTIVE_ROADMAP.md)).

## 1. Common contract (what the secured public API already enforces)

- `/analyze` appends `time: timeOverlay(chart, timeOptions)` (`backend/src/interpretation/analyze.js:47`); the overlay is placement only, with top level `interpretation: null` (`backend/src/time/timeEngine.js:40`).
- Every placing capability carries `publicFortune: false`, `interpretation: null`, `interpretationStatus: 'blocked'` (`modernMajor.js:49`, `modernMinor.js:35`, `thienDuc.js:20-27`).
- Blocked capabilities are `{ id, status: 'blocked', reason: 'no_approved_formula', interpretation: null }` (`timeEngine.js:5-9`, entries at `:31-36`).
- Internal opt-in adapter `createFortuneTimeContext` (`timeContext.js:120`) wraps the overlay into the DTO `b3.fortune-time-context/1`; it is not called by any route (`timeContext.js:119`). Its status vocabulary: SUPPORTED, BLOCKED_SOURCE, BLOCKED_APPROVAL, UNSUPPORTED_CONVENTION, INSUFFICIENT_INPUT, INVALID_INPUT, NOT_APPLIED (`timeContext.js:104-117`).
- Age is never derived: caller supplies `nominalAge` (Đại hạn 1-125, Tiểu hạn 1-120); `ageDerivation: not_applied`. The caller-supplied age requires `conventions.ageConvention = caller_supplied_nominal_age` in the context (`timeContext.js:153-154`).
- Any new capability must add only structural fields (ids, branch, palaceId, functionId, ages, enums), never prose, and keep `publicFortune: false`.

## 2. Capability matrix

| # | Capability | Status | Evidence (file:line) |
| --- | --- | --- | --- |
| 1 | Đại hạn, classical | BLOCKED_BY_EVIDENCE | `timeEngine.js:24-30,56-62` (`direction_without_age_step`; missing starting_age, years_per_palace, yin_yang_definition) |
| 2 | Đại hạn, modern | COMPLETED (scoped) | `modernMajor.js:19-33,89-113`; three profiles: chi only, chi + can, chi + can + Tứ Hóa links; [profile](../tuvi/MODERN_MAJOR_PROFILE.md) |
| 3 | Tiểu hạn, classical | BLOCKED_BY_EVIDENCE | `timeEngine.js:31,43,62` (missing age_on_start_palace, step_size) |
| 4 | Tiểu hạn, modern | COMPLETED (scoped) | `modernMinor.js:19-26,40-`; [profile](../tuvi/MODERN_MINOR_PROFILE.md) |
| 5 | Lưu niên (annual palace / Thái Tuế) | BLOCKED_BY_EVIDENCE | `timeEngine.js:33,44`; viewing-year meaning open (HW3-C-12, A9-03). Only the view-year branch is accepted (`thienDuc.js:51-77`) |
| 6 | Lưu tinh (lưu Lộc/Kình/Đà, Tang Môn, Bạch Hổ, Điếu Khách, Quan Phủ) | BLOCKED_BY_EVIDENCE | `timeEngine.js:34,45-48`; `juan2-annual-star-review.json` decision DO_NOT_IMPLEMENT |
| 7 | Tứ Hóa hạn / lưu Tứ Hóa | PARTIAL | Đại hạn mutagen links under the modern profile only (`modernMajor.js:93,101,113`); classical `tu_hoa_han` and any annual-stem Tứ Hóa blocked (`timeEngine.js:35,46`) |
| 8 | Nguyệt hạn / lưu nguyệt | BLOCKED_BY_EVIDENCE | Not in `timeOverlay`; three anchors, none with a leap rule (A9-05, FORTUNE_CONVENTIONS §3.3) |
| 9 | Thiên Đức / Nguyệt Đức | PARTIAL | Branch + natal palace mapping only (`thienDuc.js:43-49,88-115`; `timeEngine.js:49-50`); `BRANCH_PLACEMENT_ONLY`, interpretation blocked |
| 10 | Leap-month fortune | BLOCKED_BY_OWNER_DECISION | `timeEngine.js:37`, `timeContext.js:180`; day 15 unresolved, a policy matter (A9-04, A9-05, E1 rulings) |
| 11 | Time-dependent interpretation | BLOCKED_BY_OWNER_DECISION | `interpretation: null` at every level; needs public-interpretation and public-fortune gates ([roadmap §11](../planning/TUVI_ACTIVE_ROADMAP.md)) |
| 12 | Multi-palace reasoning over time (flow palace x natal palace x star) | NOT_IMPLEMENTED | No module; would consume rows 2, 4, 5, 6 which are placement-only or blocked |
| 13 | Explanation / narrative | BLOCKED_BY_OWNER_DECISION | `backend/src/ai/narrator.js:8-55` grounds only on `claimIds` from released analysis; no time claim ids exist; roadmap P5 |
| 14 | Derived age (tuổi mụ), supporting | NOT_IMPLEMENTED | `timeContext.js:39,148,200`; `ageDerivation: not_applied`; A9-06 / E-A9-04 allow an internal helper |

Counts: COMPLETED 2, PARTIAL 2, NOT_IMPLEMENTED 2, BLOCKED_BY_EVIDENCE 5, BLOCKED_BY_OWNER_DECISION 3 (14 rows).

## 3. Per-capability dependencies and plan data

Definitions: Math = mathematical dependency. Source = which source/edition would define it, and what is missing. Oracle = validation strategy. Cx = complexity. Conf = research confidence. Release = restriction.

### 3.1 Đại hạn, classical (row 1)

**V4 update (2026-10-22).** See [CLASSICAL_DAI_HAN_V1](time/CLASSICAL_DAI_HAN_V1.md):
- the first palace (Phụ Mẫu forward, Huynh Đệ backward) and the direction are stated directly in the classical text;
- the start age (= Cục) and ten years per palace are implied by the Ming volume-6 example charts (a single AI read, which needs human confirmation);
- stem and branch give the same yin/yang;
- a classical leap-month natal rule gates leap births on days 1–14.

The owner decision asked for below is no longer needed for yin/yang. An internal opt-in engine is in progress; nothing is public.
- Math: Mệnh palace, Cục number, yin/yang of sex and year, direction, start age, years per palace.
- Source: 紫微斗數全書 volume 2 (Wikisource transcription, not a photographed edition) gives only the start palace and direction rule (`ziwei-quanshu-juan2-limits.txt:6-7`); no start age or step (`juan2-limit-review.json`). The Vietnamese Mệnh-Cục reading is not located in a verified Vietnamese witness.
- Unblocks: a located passage or named edition giving start age and years per palace, plus an owner decision on the yin/yang definition (year branch vs year stem vs stem of month).
- DTO: reuse the `dai_han_modern` field set (`profile`, `nominalAge`, `branch`, `decadeIndex`, `decadeStartAge`, `decadeEndAge`, `palaceId`, `functionId`) under a new classical profile id.
- Oracle: independent human-transcribed worked examples from the edition; none exist. Cx: M. Conf: LOW. Release: withheld.

### 3.2 Đại hạn, modern (row 2) - done
- Math: Cục start age, 12 decades of 10 ages, direction by sex x year-branch parity, Ngũ Hổ stem from Dần-based palace index, default mutagen table by decade stem. Source: pinned iztro; two independent model reviews and 288-decade fixtures (`modern-decadal*/`). Oracle used: independent replay (`independent-replay.mjs`), still software-to-software, not a book or expert oracle. Cx: done. Conf: MEDIUM for software equivalence, LOW for tradition. Release: placement only; no Đồng hạn, no age derivation, `publicFortune: false`.

### 3.3 Tiểu hạn, classical (row 3)
- Source: 紫微斗數全書 volume 2 gives the branch triad table (`ziwei-quanshu-juan2-limits.txt:9-10`) and "forward for all men, backward for all women" wording that conflicts with modern profiles; missing age at the start palace and step. Unblocks: located passage plus decision on the conflict recorded in `juan2-limit-review.json`. Cx: S once sourced. Conf: LOW. Release: withheld.

### 3.4 Tiểu hạn, modern (row 4) - done
- Math: triad start branch, ageAtStart, direction by gender, modulo 12 (`modernMinor.js:19-26`). Oracle: all 12 branch x 2 sex x supported ages enumerated in the dossier; software-to-software. Conf: MEDIUM/LOW as row 2.

### 3.5 Lưu niên (row 5)
- Math: view-year branch (from a view date via Tết boundary) to natal palace; trivial index lookup once a view-year identity exists. Existing code already maps any branch to the natal palace (`thienDuc.js:88-115`).
- Source: Thái Tuế as year branch is stated for the lưu-niên stars in 紫微斗數全書 volume 2 (`ziwei-quanshu-juan2-annual-stars.txt:6`), but "flow-year meaning" is open (HW3-C-12) and the ruling notes Lưu Thái Tuế is reported to differ in Trung Châu (secondary, unverified), so a pointer must be profile-scoped (E-A9-04).
- DTO: `{ id: 'luu_thai_tue_position', profile, viewYearBranch, palaceId, functionId, publicFortune: false, interpretation: null }`.
- Oracle: weak, because branch to palace is tautological with the natal layout; the real risk is the year identity (Tết boundary), checkable against an independent calendar. Cx: S. Conf: MEDIUM for positional identity, LOW for any meaning. Release: internal opt-in; any exposure needs a policy change (E-A9-04).

### 3.6 Lưu tinh (row 6)
- Lưu Lộc/Kình/Đà: the only text is one worked example for the year Kỷ-Sửu (Lộc at Ngọ, Kình at Mùi, Đà at Tị; `...annual-stars.txt:10`); both reviewers say it is an example, not a rule. The Lộc Tồn stem table exists in the natal engine (`tuviRules.mjs:138`) but reusing it for the flowing stem is an unstated source assumption. Unblocks: either a located general statement (annual stem table) or an owner decision approving "same table as natal" as a named profile, ideally backed by the pinned iztro yearly-star code (a new dossier, as for Đại hạn).
- Tang Môn / Điếu Khách / Bạch Hổ / Quan Phủ: reviewers disagree on whether 前/後 means ahead/behind in the branch order (`juan2-annual-star-review.json`: "neither states a branch order"). Owner decision plus a second witness needed.
- DTO: `{ starId, branch, palaceId, functionId }` list per view year. Oracle: independent iztro yearly-star replay or a published table. Cx: M. Conf: LOW (example only). Release: withheld.

### 3.7 Tứ Hóa hạn / lưu Tứ Hóa (row 7)
- Done: Đại hạn stem to four links (modern default table, 40 cells, two reviewers). Missing: annual-stem Tứ Hóa (needs a view-year stem and a table choice among variants; the pinned table differs from other schools at Khoa for Mậu and Nhâm) and chained transformations (explicitly not approved). Unblocks: owner decision on the table variant for annual use. Cx: S (code exists), M (evidence). Conf: MEDIUM for table equivalence with iztro, LOW for tradition. Release: links only, never cát/hung.

### 3.8 Nguyệt hạn (row 8)
- Math: monthly layer anchored on the flow-year palace; three possible anchors (flow-year Thái Tuế per 全書, natal per modern text, tiểu hạn palace); leap rule absent. Unblocks: owner choice of anchor, evidence for leap treatment. Rated INSUFFICIENT_EVIDENCE by E1. Cx: M. Conf: LOW. Release: not to be prepared (E1).

### 3.9 Thiên Đức / Nguyệt Đức (row 9)
- Math: Thiên Đức starts Tí at Dậu going forward to the year branch; Nguyệt Đức starts Tí at Tí (`thienDuc.js:43-49`). Source: 紫微斗數全書 volume 2 (`...annual-stars.txt:13`); the order of 順 is fixed by an engineering convention (the Hong Kong Observatory branch sequence) because reviewers disagreed (`juan2-annual-star-review.json`). Status therefore PARTIAL: positional and convention-scoped, no meaning. Oracle: hand lookup per branch (12 cases) - this is the only time capability with a hand-checkable table. Cx: done. Release: branch placement only, as is.

### 3.10 Leap-month fortune (row 10)
- No witness states any leap rule; engine natal split (day < 15 keep, >= 15 next) is provisional, day 15 unresolved (A9-04). Alternatives and measured impact: leap as ordinary month changes 27,216 of 52,080 charts; split after day 15 only changes 1,776 (FORTUNE_CONVENTIONS §2). Unblocks: owner policy decision on leap handling for the natal layer and a separate decision for temporal layers. Cx: S after decision. Release: `leap_month_fortune` stays `not_applied`.

### 3.11 Time-dependent interpretation (row 11)
- Depends on rows 2-9 plus the public-interpretation gate (Source Review c1-c10, `owner_released`, rights) and public-fortune gate (approved formulas or named modern profiles). Unblocks: owner release records; nothing in this repository can supply them. Cx: L. Conf: n/a. Release: withheld.

### 3.12 Multi-palace reasoning (row 12)
- Would combine flow palace, Đại hạn palace, Tiểu hạn palace and star facts (tam phương tứ chính over time). The three-direction geometry exists for natal; the temporal inputs are placement-only or blocked, and any combining rule is a new interpretive claim. Unblocks: rows 2/4/5 stable DTO in the time context, then a claim-authoring step through the existing claim/review pipeline. Cx: L. Release: withheld.

### 3.13 Explanation / narrative (row 13)
- `narrator.js` grounds sentences only in `claimIds` present in the analysis (`narrator.js:8-23,30-55`); `time` is not a claim source. Unblocks: released time claims with ids, S13 grounding and privacy review ([roadmap §11](../planning/TUVI_ACTIVE_ROADMAP.md)). Cx: M. Release: withheld.

### 3.14 Derived age (row 14, supporting)
- Math: nominal age = viewLunarYear - natalLunarYear + 1, increasing at Tết; both years from `solarToLunar` (`timeContext.js:159`). Source: Vietnamese practice plus the pinned source default; AI_SELECTED_PROVISIONAL (A9-06); alternative upstream "after the birthday" variant documented. Rulings: E-A9-04 allows an internal opt-in helper requiring `view.date` or an explicit lunar year; exposure or interpretation needs a policy change.
- Oracle: independent. Tết dates are published calendar facts (see 5.1), so expected values are hand-derived, not produced by the engine.

## 4. Ranking (value x independent verifiability x unblocked)

1. Derived tuổi mụ helper (row 14): unblocks real use of rows 2 and 4 (today the caller must hand-enter the age), is verifiable against published Tết dates, and is explicitly cleared as "engineering safe to prepare" by E1. Prerequisite met except Lead scheduling a separate PR (A9 marks `SEPARATE_PR_REQUIRED`).
2. Positional viewing-year pointer, profile-scoped (row 5, positional part only): cleared by the same ruling; low semantic value and a weak oracle, so ranked second.
3. Thiên Đức / Nguyệt Đức: already done; a 12-row hand-table regression test is worthwhile hygiene if absent.
4. Annual-stem Tứ Hóa and lưu Lộc/Kình/Đà via a new pinned-iztro yearly dossier: higher value but needs a new source-profile decision and a two-reviewer dossier (not implementable now).
5. Classical Đại hạn / Tiểu hạn, Nguyệt hạn, leap fortune: blocked on missing source passages or owner policy.
6. Interpretation, multi-palace, narrative: blocked by release gates.

## 5. Implementation-ready plan for #1 (prerequisites met; internal opt-in only)

### 5.1 Scope
New pure helper `deriveNominalAge({ natalLunarYear, viewLunarYear })` and an opt-in convention `conventions.ageConvention = 'lunar_year_difference_plus_one'` inside `createFortuneTimeContext`. No route change, no change to `timeOverlay`, `/analyze` or the default convention (`caller_supplied_nominal_age` keeps working unchanged). The derived age is exposed only as `dto.derived.age` (already a null slot at `timeContext.js:38`) with `provenance.ageDerivation = 'lunar_year_difference_plus_one'`.

### 5.2 Files and functions
- `backend/src/time/derivedAge.js` (new): `deriveNominalAge`, integer validation, range 1-125 else `null` with reason.
- `backend/src/time/timeContext.js`: accept the new convention string (`:153`); require `view.date` (reuse `:158-166` path, which already yields `derived.viewLunarCalendar.lunarYear`) and `yearBoundary = lunar_new_year`; reject a bare civil `view.year` with a new reason `DERIVED_AGE_REQUIRES_VIEW_DATE` (A9-06: never only a civil year). Feed the derived age to `majorPeriod` / `minorPeriod` only when the caller supplies a profile without `nominalAge`; keep the existing `CONFLICTING_EXPLICIT_AGES` check (`:71-72`) when both are supplied. This needs `validateMajorPeriod` / `validateMinorPeriod` to stay strict (exactly two keys): derive and then call with the age filled in at the adapter boundary, not by loosening the public validators.
- `backend/test/time/derivedAge.test.js` (new). Follow [TEST_STRATEGY](quality/TEST_STRATEGY.md): backend unit first, one targeted context integration test, no browser test.

### 5.3 Tests with independent expected values
Expected values are derived by hand from published lunar-calendar facts (Tết 2020: 25 Jan; Tết 2021: 12 Feb; Tết 2023: 22 Jan; Tết 2024: 10 Feb; Tết 1990: 27 Jan), not from the engine. Re-confirm each date against a second published calendar before committing.

| Case | Natal birth | View date | Expected nominal age |
| --- | --- | --- | --- |
| After Tết | 1990-06-15 (lunar 1990) | 2024-02-10 (Tết day, lunar 2024) | 35 |
| Day before Tết | 1990-06-15 | 2024-02-09 (lunar 2023) | 34 |
| Born before Tết | 1990-01-20 (lunar 1989) | 2024-02-10 | 36 |
| Same lunar year | 1990-06-15 | 1990-12-31 (lunar 1990) | 1 |
| Early January view | 1990-06-15 | 2024-01-15 (lunar 2023) | 34 |
| Leap month in view year | 1990-06-15 | 2023-04-04 (lunar 2023, leap month 2) | 34 (leap does not change the year count) |
| Context rejection | any | `view.year` only, no `view.date` | `DERIVED_AGE_REQUIRES_VIEW_DATE`, age `null` |
| View before natal | 2000-06-15 | 1999-06-15 | `VIEW_DATE_BEFORE_NATAL_YEAR` (existing `:161`) |
| Out of range | 1990-06-15 | 2200-01-01 | `INVALID_VIEW_DATE` (existing parse) |

Also assert: result age fed into a Đại hạn profile equals the existing explicit-age path with the same age (self-consistency with `dai_han_modern`), `publicFortune` stays `false`, `interpretation` stays `null`, `/analyze` output is byte-identical for requests without the new convention.

### 5.4 Acceptance criteria
1. All table rows pass with hand-derived expected values; no expected value read from engine output.
2. Existing time-context and modern-profile tests unchanged and green.
3. Default behaviour (`caller_supplied_nominal_age`) unchanged; `timeOverlay` and public responses unchanged.
4. Diagnostics (`timeContextDiagnostics`) report the derivation by enum only, never the age, years or dates (`timeContext.js:188-201`).
5. A `docs/tuvi` note states: provisional Vietnamese convention, upstream "after the birthday" variant not applied, Tý-hour and leap-month natal conventions inherited, no exposure.
6. Dated-calendar sanity for 1200-2199 reuses the existing converter range; no new calendar data.

### 5.5 Plan for #2 (brief, after #1)
Profile id `luu_thai_tue_position`, input `view.date` (or explicit lunar year plus branch), output `{ viewYearBranch, palaceId, functionId }` via `mapAnnualStarToPalace`. Tests: for each of 12 view-year branches the palace's `branchName` equals the branch (12 hand cases) plus the Tết boundary pair above. The profile must be named separately from any Trung Châu variant and stay internal.

## 6. What unblocks the rest (exact evidence or decision)

| Item | Evidence needed | Decision needed |
| --- | --- | --- |
| Classical Đại hạn / Tiểu hạn | Passage giving start age and years per palace; second witness on Tiểu hạn direction | Yin/yang definition; which edition governs |
| Lưu Lộc / Kình / Đà | General annual-stem rule, or pinned-iztro yearly code with a two-reviewer dossier | Approve "same table as natal" as a named profile |
| Tang Môn / Bạch Hổ / Điếu Khách / Quan Phủ | Second witness fixing branch order of 前/後 | Pick the order convention |
| Annual Tứ Hóa | Dossier of the pinned table for annual stems | Table variant for annual use |
| Nguyệt hạn | Evidence on the monthly anchor and leap treatment | Anchor choice |
| Leap-month fortune | None possible from text (no witness) | Policy: ordinary month vs day-15 split vs after-15 |
| Interpretation, multi-palace, narrative | Released claims, rights, S13 grounding and privacy review | Owner release |

## 7. Release restrictions (all rows)
`publicFortune: false` and `interpretation: null` stay everywhere. Nothing in this document is human or expert verified. Modern profiles show software-to-software structural agreement, not life-outcome validity. No capability here may be exposed on a public route without the public-fortune gate in [roadmap §11](../planning/TUVI_ACTIVE_ROADMAP.md).

## 8. Update: temporal structure v1 (branch `claude/temporal-structure`, from 760c76b)

Evidence was re-read for each candidate; details and locators are in [TEMPORAL_STRUCTURE_V1.md](TEMPORAL_STRUCTURE_V1.md). Rows not listed are unchanged.

| # | Capability | Status now | Change |
| --- | --- | --- | --- |
| 5 | Lưu niên (Thái Tuế palace) | PARTIAL (positional pointer, internal opt-in) | New id `luu_thai_tue_position_quanshu`, profile `quanshu-ming-qing-year-branch-palace-v1`, in `backend/src/time/temporalStructure.js`. Rule: year branch X gives the natal palace of branch X (TEMPORAL_MATRIX TC-18/19/20; ruling E-A9-04 item 2). The evidence (revised by TEMPORAL_SOURCE_VALIDATION_V2, TSV-01) is the 12 year-branch headings, "year X, Thái Tuế with Tiểu hạn at palace X", in both witnesses (W1-J L39 ff., IZ3 L176 ff.) plus the Qing anchors ws2 L59 and L65. The worked example (Mệnh at Tí: W1-I L155-156, IZ3 L149) names no year. Dated views carry an evidence status and convention codes (TSV-07 to TSV-17); ambiguous calendar days return no position. Wired only into the internal opt-in time context as capability `luu_thai_tue` ([TIME_CONTEXT_V2](TIME_CONTEXT_V2.md)); `luu_nien` stays `blocked`, and there is no route, overlay or `/analyze` field. Oracle: the published VN Tết table (`placementReference.json` `tetDates`, including the VN-only 1968, 1985 and 2007 dates) plus hand-derived Mệnh. `publicFortune: false`, `interpretation: null`. |
| 1 | Đại hạn, classical | BLOCKED_BY_EVIDENCE (re-confirmed) | Ming W1-K L77-79 and Qing limits.txt L6-7 give only the adjacent first palace (父母/兄弟). No start age anywhere (U-04). Ten years per palace is only implied (U-05). 陰陽 is undefined. |
| 3 | Tiểu hạn, classical | BLOCKED_BY_EVIDENCE (re-confirmed) | Triad start and sex direction only (W1-K L83-85, ws2 file L82-84). 童限 (W1-K L86-88) leaves the start age and handover undefined (U-12). |
| 7 | Lưu Tứ Hóa | PARTIAL (unchanged) | Annual-stem Tứ Hóa is not source-backed: 四化 is keyed "論生年干" (TC-45), no witness gives a year stem (U-01), and the natal table variants are open. |
| 8 | Nguyệt hạn | BLOCKED_BY_EVIDENCE (unchanged) | E-A9-04 item 3: do not prepare (three anchors, no leap rule, U-06). |
| 6 | Lưu tinh | BLOCKED_BY_EVIDENCE (unchanged) | Lưu Lộc/Kình/Đà: two examples, no rule (U-08). Tang Môn group: 前二位 count open (U-07, HW3-C-04). |
| 14 | Derived age (tuổi mụ) | COMPLETED (scoped, internal opt-in) | Observed on main: `backend/src/time/derivedAge.js` and the `lunar_year_difference_plus_one` convention in `createFortuneTimeContext` (`backend/test/derivedAge.test.mjs`). Recorded here only; not part of this change. |

Counts after update: COMPLETED 3, PARTIAL 3, NOT_IMPLEMENTED 1, BLOCKED_BY_EVIDENCE 4, BLOCKED_BY_OWNER_DECISION 3 (14 rows).

Verification: the cohort applicability sha256 `f6ba17c8…` is unchanged, and a 258-request `/analyze` sample hash is identical before and after. The change only adds files. `backend/test/temporalStructure.test.mjs` passes 10/10. It is registered in `backend/scripts/runTests.mjs` and classified in `docs/engineering/TEST_FIXTURES.md`.

## 9. Update: classical Đại hạn V1 (branch `claude/cv4-daihan-engine`)

| # | Capability | Status now | Change |
| --- | --- | --- | --- |
| 3a | Đại hạn, classical (Toàn Thư literal) | PARTIAL (placement only, internal opt-in, SUPPORTED_WITH_CONVENTION) | Profile `quanshu-classical-major-v1`, `backend/src/time/classicalMajor.js`, binding `knowledge/classicalMajorBinding.js`, spec [CLASSICAL_DAI_HAN_V1](time/CLASSICAL_DAI_HAN_V1.md). Palace = Mệnh + d·(k+1); start age = Cục (CLASSICAL_IMPLIED from W1 example charts, one AI read, not human-verified). No decade stem or Tứ Hóa (MODERN_PRACTICE_ONLY), no childhood limit (UNRESOLVED). Leap-month natal day < 15 refused. Wired as time-context capability `dai_han_classical`; no route, overlay or `/analyze` field. `publicFortune: false`, `interpretation: null`. |
