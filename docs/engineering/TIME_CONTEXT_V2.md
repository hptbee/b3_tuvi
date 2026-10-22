# Time Context V2 (internal, opt-in, additive)

`createFortuneTimeContext` (`backend/src/time/timeContext.js`) keeps version `b3.fortune-time-context/1`. V2 only adds fields and capabilities, so the version string is unchanged. Calendar V4 changed two things of meaning: view dates go through the B3 convention, with the origin label `b3_convention`; and the modern Đại hạn closes as UNRESOLVED on a boundary-uncertain natal date. The `derivedAge` V1 projection maps both back and proves no other V1 field changed. The new `revision: 'time-context-v2-additive'` lets a consumer detect the additions. Nothing is wired to a route, `timeOverlay` or `/analyze`. Structure only: no prose, no fortune claim. `interpretation` is `null` and `publicFortune` is `false` on every capability.

## Sections

| Section | Content | Origin |
| --- | --- | --- |
| `natal` | lunar year, birth year stem and branch | existing normalized chart |
| `view` | `year`, `date`, `lunarYear`, `yearStem`, `yearBranch`, `origin`, `timezone`, `nominalAge` | caller input; `lunarYear`/stem/branch from the B3 calendar convention (`convertB3`) when a dated view is given |
| `view.origin` | `not_available`, `caller_supplied`, `b3_convention`, `caller_supplied_checked_against_b3_convention` | |
| `age` | `convention`, `nominalAge`, `origin`, `derivation` | projection of `conventions` and `provenance` |
| `profiles` | `capabilities[id]` profile id (or `null`), `majorPeriod`, `minorPeriod` | projection of capability entries |
| `structure.positions` | `{ capability, profile, branch, palaceId, functionId }` for SUPPORTED capabilities that have a palace | projection |
| `provenance.capabilitySources` | per capability: registered locators and `sourceId`/`sourcePin` (ids and paths only) | static table `CAPABILITY_META` plus overlay |
| `summary` | `supported` ids; `unresolved` as `{ id, status, reason }` | projection |

The last five sections are computed in one place (`seal()`), purely from fields already present. No calculation is duplicated.

## Capabilities

| Id | Source of status | State |
| --- | --- | --- |
| `luu_thai_tue` (new) | `luuThaiTuePosition` (`temporalStructure.js`), repackaged | SUPPORTED when a dated view (or an explicit branch) fixes the year branch |
| `dai_han_classical` (new, internal) | `classicalMajorCapability` (`classicalMajor.js`) | Opt-in: runs only for `majorPeriod: { profile: 'quanshu-classical-major-v1', nominalAge }`; otherwise NOT_APPLIED (`NO_EXPLICIT_CLASSICAL_PROFILE`) |
| `dai_han_label` | `timeOverlay` | NOT_APPLIED (`NATAL_LABEL_IS_NOT_FORTUNE`) |
| `dai_han_modern`, `tieu_han_modern` | `timeOverlay` | SUPPORTED only with an explicit period profile, age, gender and conventions |
| `thien_duc`, `nguyet_duc` | `timeOverlay` | SUPPORTED with a view year branch |
| `leap_month_fortune` | context | UNSUPPORTED_CONVENTION when the view date is in a leap month |
| `tieu_han`, `luu_nien`, `luu_tinh`, `tu_hoa_han` | `timeOverlay` | BLOCKED_SOURCE (unchanged) |

`luu_thai_tue` fields: `status`, `reason`, `profile` (`quanshu-ming-qing-year-branch-palace-v1`, kept on refusals), `branch`, `palaceId`, `functionId`, `interpretation: null`, `publicFortune: false`. Only the caller-supplied `view.date`, `view.yearBranch`, `view.timezone` and `conventions.yearBoundary` are forwarded to the pointer.

## Statuses

The V1 vocabulary is kept: SUPPORTED, NOT_APPLIED, INSUFFICIENT_INPUT, INVALID_INPUT, UNSUPPORTED_CONVENTION, BLOCKED_SOURCE, BLOCKED_APPROVAL. V2 adds **UNRESOLVED** (the input does not fix the answer; no position) for `luu_thai_tue`, `thien_duc` and `nguyet_duc` on ambiguous dates. Inside the context, `luu_thai_tue` follows the same gating as `thien_duc`: if the context gate closes the siblings (for example no timezone), a branch-only pointer closes with their status and reason (the standalone `luuThaiTuePosition` keeps TSV-05). `timeContextDiagnostics` gives `required: 'calendar_range_validation'` for `CONVERTER_RANGE_NOT_VALIDATED`. A per-capability change is one edit: a profile or locator in `CAPABILITY_META`, or the status mapping in `thaiTueCapability` / `summarize`.

## Handling of edge cases (each tested in `backend/test/timeContextV2.test.mjs`)

| Case | Result |
| --- | --- |
| view date outside 1960-01-01 .. 2199-12-31 (Calendar V4, OD-CAL-01; was 1200-01-31 .. 2199-12-31) | whole context INVALID_INPUT (`INVALID_VIEW_DATE`); pointer INVALID_INPUT, no branch |
| bare `view.year` | pointer INSUFFICIENT_INPUT `CIVIL_YEAR_NOT_ACCEPTED` (a civil year straddles Tết); an explicit `yearBranch` is accepted |
| view in the natal lunar year, or on the Tết/birth day | SUPPORTED; the pointer is the natal palace of the view branch |
| view before the natal lunar year | INVALID_INPUT (`VIEW_DATE_BEFORE_NATAL_YEAR`, or `VIEW_YEAR_BEFORE_NATAL_YEAR` for a bare year) |
| view date inside a leap month | pointer unchanged; `leap_month_fortune` stays UNSUPPORTED_CONVENTION |
| `yearBranch` conflicting with the date | INVALID_INPUT (`CONFLICTING_VIEW_CAN_CHI`) |
| timezone or yearBoundary missing or unsupported | UNSUPPORTED_CONVENTION (`TIMEZONE_UNSPECIFIED`, `UNSUPPORTED_TIMEZONE`, `YEAR_BOUNDARY_UNSPECIFIED`, `UNSUPPORTED_YEAR_BOUNDARY`); no branch is derived |

## Still blocked

Classical Đại hạn, Tiểu hạn, lưu Tứ Hóa, lưu Lộc, lưu tinh, Nguyệt hạn, lưu niên (`luu_nien`) and any leap-month fortune. The Thái Tuế pointer rests on the 12 year-branch headings in both witnesses plus the Qing anchors ws2 L59 and L65; the worked example names no year (TSV-01, see [TEMPORAL_STRUCTURE_V1](TEMPORAL_STRUCTURE_V1.md)); Trung Châu is not applied. Public exposure needs a separate policy decision (E-A9-04).

## Deliberate test changes

- `derivedAge.test.mjs`, "default convention output is byte-identical": the hashes are unchanged. The test now projects the DTO back to its V1 shape before hashing, so it still proves that no V1 field changed.
- `temporalStructure.test.mjs`, non-interference: the old assertions "context has no thai-tue key" and "nothing imports the module" became false by design. They now assert that the only importer is `time/timeContext.js` and that `luu_nien` stays blocked.
- `temporalStructure.test.mjs`, Tết boundary and 2007/1985/1968 tests: 1968-01-29 is a North/South divergence date, so it is now UNRESOLVED; the next day (30 January) is Thân. The drift test also pins E-A9-03 and ws2 L59/L65.
- `lunisolarOracle.test.mjs`, pointer sweep: Tết or eve dates that are window dates are now asserted UNRESOLVED instead of a branch.

## luu_thai_tue evidence status

Phase 2 adds `evidenceStatus` and `conventionReasons` (sorted codes) to every `luuThaiTuePosition` result and to the `luu_thai_tue` capability. The table follows [TEMPORAL_SOURCE_VALIDATION_V2](TEMPORAL_SOURCE_VALIDATION_V2.md) (TSV rows). Calendar V4 (OD-CAL-01/02/04): the rows below replace the per-range codes and hand-listed windows. The classification is `classifyViewDate` in `backend/src/time/calendarEvidence.js`; the year-uncertain set is generated from the oracle into the B3 calendar override table (`backend/scripts/buildB3Calendar.mjs`) and `backend/test/temporalEvidence.test.mjs` cross-checks it against Worker A's independent list. When several rows apply, the strongest wins: BLOCKED > UNRESOLVED > SUPPORTED_WITH_CONVENTION > SUPPORTED.

| Case | Runtime `status` | `evidenceStatus` | `reason` / `conventionReasons` |
| --- | --- | --- | --- |
| explicit `yearBranch`, no date (TSV-05, 09) | SUPPORTED | SUPPORTED | none |
| dated view 1960-01-01 to 2199-12-31 (Calendar V4) | SUPPORTED | SUPPORTED_WITH_CONVENTION | `B3_VIETNAMESE_UTC7_V1` and `YEAR_BOUNDARY_TET_VN_CONVENTION` |
| 2117-02-01, 2175-01-22, 2179-02-06, 2199-01-26 (lunar YEAR boundary-uncertain, derived from the adapter's `lunarYearUncertain` set, cross-checked against `calendar/b3-calendar-v1-expected.json`) | UNRESOLVED | UNRESOLVED | `CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN`; no position |
| other uncertain days (day or month only; 1,135 of the 1,139 `BOUNDARY_UNCERTAIN` days) | SUPPORTED | SUPPORTED_WITH_CONVENTION | the lunar year is not in doubt |
| view date outside 1960-01-01 .. 2199-12-31 | INVALID_INPUT (`INVALID_VIEW_DATE`) | BLOCKED | the whole context is refused; `classifyViewDate` itself reports `OUTSIDE_PRODUCT_RANGE` |
| bare `view.year` (TSV-06) | INVALID_INPUT in the pointer, INSUFFICIENT_INPUT in the context | BLOCKED | `CIVIL_YEAR_NOT_ACCEPTED` |
| other `yearBoundary` (TSV-08); view before natal year (TSV-19) | UNSUPPORTED_CONVENTION / INVALID_INPUT | BLOCKED | existing codes |
| missing view identity | INSUFFICIENT_INPUT | UNRESOLVED | `MISSING_VIEW_YEAR_IDENTITY` |

**Historical notes, no longer runtime rules (OD-CAL-04).** Before Calendar V4 the pointer carried: range codes `CALENDAR_PRE1968_CHINESE_MERIDIAN` (1900-1967) and `CALENDAR_NORTH_UTC7_1968_1975` (1968-1975), `CALENDAR_FUTURE_DELTA_T_EXTRAPOLATED` (2101-2199); windows `UTC7_VS_HISTORICAL_MERIDIAN_YEAR_AMBIGUOUS` (1903-01-28, 1935-02-03, 1965-02-01), `NORTH_SOUTH_CALENDAR_YEAR_DIVERGENCE` (1968-01-29, 1969-02-16), `CONVERTER_TET_UNEXPLAINED` (1925-01-24) and `CALENDAR_NEAR_BOUNDARY` (the four 2117-2199 dates); and the ranges 1800-1899 (`VIEW_DATE_OUTSIDE_CORE_ORACLE_RANGE`) and pre-1800 (`BLOCKED_SOURCE`, `CONVERTER_RANGE_NOT_VALIDATED`). A historical disagreement with a regional calendar does not by itself invalidate a consistently computed UTC+7 result, so these are documentation now; the evidence stays in [VN_HISTORICAL_CALENDAR_V3](calendar/VN_HISTORICAL_CALENDAR_V3.md), and the old classifier is kept only for the opt-in research profile (`backend/src/calendar/legacyConverterEvidence.js`). Under the convention, 1965-02-01 is Tết (Ất Tị) and 1968-01-29 is Tết (Mậu Thân).

*Pre-V4 note on* `BLOCKED_SOURCE` *for the pre-1800 range:* INVALID_INPUT would call a date inside `TIME_CALENDAR_RANGE` malformed, and UNSUPPORTED_CONVENTION would blame a convention the caller did not choose. It is the time-context word for "no evidence". Window dates keep the range codes in `conventionReasons`. UNRESOLVED and BLOCKED results of the pointer never report a branch, palace or function, and its own `view.lunarYear` and `view.yearBranch` are null. In the context, the same holds for `view.lunarYear`, `view.yearStem`, `view.yearBranch` and `derived.viewLunarCalendar` when the date is classified UNRESOLVED or BLOCKED and the timezone and year boundary are supplied (see the year-keyed closure below). `view.year` (the civil year) and `view.date` are echoed as supplied.

Bare civil year, deliberate exception to TSV-06: the standalone pointer returns INVALID_INPUT, but inside the context an INVALID_INPUT capability turns the whole DTO INVALID_INPUT, and a bare `view.year` is valid input for the other capabilities. The context therefore reports INSUFFICIENT_INPUT / `CIVIL_YEAR_NOT_ACCEPTED` with `evidenceStatus: BLOCKED`. This is the simpler correct option: aligning to INVALID_INPUT would invalidate unrelated capabilities.

Natal-side codes are added to `conventionReasons` only where the normalized chart carries the fact:
- `NATAL_LEAP_MONTH_CONVENTION` (TSV-11): `chart.lunar.isLeapMonth === true`; it concerns `functionId`.
- `VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR` (TSV-20): the view lunar date is earlier than the `chart.lunar` month, leap flag and day inside the natal lunar year.
- `NATAL_DATE_IN_AMBIGUOUS_CALENDAR_WINDOW` (TSV-23): needs the solar birth date in `chart.input`.
- `NATAL_YEAR_TY_ROLLOVER_CONVENTION` (TSV-22): needs the `chart.input` solar date and `hour === 23`; an unknown hour is not guessed.

Year-keyed closure (review finding M2). When a dated view (timezone and `lunar_new_year` supplied) classifies as UNRESOLVED or BLOCKED, the context applies it to the whole view, not only to `luu_thai_tue`:
- `view.lunarYear`, `view.yearStem`, `view.yearBranch` are `null`, `view.origin` is `not_available`, and `derived.viewLunarCalendar` is `null`. Caller-supplied stem and branch are not kept and not compared against the converter's candidate year, because the ambiguity may be exactly which calendar they follow.
- `thien_duc`, `nguyet_duc` and `luu_thai_tue` close with the date's status (`UNRESOLVED`, or `BLOCKED_SOURCE` before 1800) and reason. None is placed from the converter's year.
- A derived age (`lunar_year_difference_plus_one`) also closes: it is the difference of lunar years, so it would inherit the ambiguity. `derived.age` is `null` and the window code is added to `reasons`. A caller-supplied age is the caller's fact and is not touched.
- The context-level `status` is not changed by this closure (capability statuses and `summary.unresolved` carry it). A caller-supplied `yearBranch` with no date is unaffected.

`summary` lists three groups: `supported` (unconditional only), `supportedWithConvention` (SUPPORTED runtime status whose `evidenceStatus` is SUPPORTED_WITH_CONVENTION, for example `luu_thai_tue` on any dated view) and `unresolved` (everything else).

Time context: the `luu_thai_tue` capability carries both fields, `summary.evidence[id]` repeats them, and its `summary.unresolved` entry includes them. SUPPORTED with conventions is listed in `summary.supportedWithConvention`, not in `summary.supported`. Other capabilities do not carry these fields.

TC-20 cites T1 p.268, which is not in the repository, so it cannot be drift-tested; only the matrix row text is. E-A9-03 and ws2 L59/L65 are now in `LUU_THAI_TUE_SOURCES` and pinned in `temporalStructure.test.mjs`.

## dai_han_classical (classical Đại hạn V1, internal opt-in)

- Selected by the same `majorPeriod` option as the modern profile, but with profile `quanshu-classical-major-v1`. The two profiles are mutually exclusive on one request: a classical `majorPeriod` leaves `dai_han_modern` NOT_APPLIED (`CLASSICAL_PROFILE_SELECTED`) and a modern one leaves `dai_han_classical` NOT_APPLIED. There is never a fallback from one rule to the other. `minorPeriod` is independent.
- Needs gender, the supported timezone and age convention, like the modern capability. Age gates: `before_first_period` and `after_last_period` are NOT_APPLIED; a natal leap-month birth on lunar day < 15 is UNSUPPORTED_CONVENTION with reason `LEAP_MONTH_NATAL_CONVENTION_CONFLICT` (the classical rule treats every leap day as the next month, the B3 natal chart splits at day 15).
- A computed result is `status: SUPPORTED` with `evidenceStatus: SUPPORTED_WITH_CONVENTION` and `conventionReasons` `START_AGE_CLASSICAL_IMPLIED` and `START_AGE_FROM_UNVERIFIED_AI_READ` (the start age rests on one unverified AI reading of two Ming example frames), so it is listed in `summary.supportedWithConvention`, not `summary.supported`. Position is in `structure.positions` with its profile.
- `profiles.capabilities.dai_han_classical` is the profile only when selected (otherwise `null`). `provenance.capabilitySources.dai_han_classical` carries the spec id and `component:<id>:<STATUS>` codes (start age and age convention are CLASSICAL_IMPLIED; decade stem and decade Tứ Hóa are MODERN_PRACTICE_ONLY and not implemented).
- Spec: [time/CLASSICAL_DAI_HAN_V1.md](time/CLASSICAL_DAI_HAN_V1.md). Tests: `timeContextClassical.test.mjs`. `timeOverlay`, routes and `/analyze` are untouched; `interpretation: null`, `publicFortune: false`.
- **Natal calendar certainty (both Đại hạn capabilities).** When `chart.input` carries the natal solar date, the context classifies it with `convertB3`. A `BOUNDARY_UNCERTAIN` natal date makes `dai_han_classical` and `dai_han_modern` UNRESOLVED with reason `NATAL_CALENDAR_BOUNDARY_UNCERTAIN`, because the natal Mệnh, Cục, year stem and the leap-month day-15 split can change with the other calendar candidate. When `chart.input` has no usable solar date (or it is outside the B3 range), the status is unchanged and `dai_han_classical` adds the convention reason `NATAL_CALENDAR_CERTAINTY_NOT_CHECKED` (`dai_han_modern` has no convention-reason field, so it carries nothing).
- **Do not show side by side without a profile label.** The public natal `daiHan` label (`tuviRules.mjs:111`) is anchored at Mệnh, one palace off the classical rule (classical period k = modern period k+1). Surfacing the two together without naming the profile of each would present two different palaces for the same age as one fact.
- **Natal-layout closure.** If the chart's lunar date differs from the B3 conversion of its own birth date (for example a chart cast with the legacy converter for 1965-02-01), dai_han_modern, 	ieu_han_modern, 	hien_duc, 
guyet_duc and luu_thai_tue close as UNRESOLVED / `CONFLICTING_NATAL_CALENDAR` when they would otherwise be SUPPORTED (the requested classical profile returns INVALID_INPUT instead). On a boundary-uncertain natal date dai_han_modern and 	ieu_han_modern close as UNRESOLVED / `NATAL_CALENDAR_BOUNDARY_UNCERTAIN`.
