# Sprint 12: Internal fortune time context foundation

## Gap analysis and scope

| Requirement | Existing implementation | This increment |
| --- | --- | --- |
| S12-02: natal/view separation and lineage | `timeOverlay` exposes natal decade annotations and separately gated placements | Versioned internal DTO, explicit supplied/derived field lineage and value-free diagnostic view |
| S12-02: source-specific periods | Modern Major/Minor implementations already validate explicit profiles, ages and source bindings | Delegate to those implementations without duplicating placement formulas |
| S12-06: independently actionable boundaries | Existing lunar converter and chart input checks | Strict temporal inputs; Tết, leap-month, date-range, identity and compatibility regression checks |
| S12-06: historical/domain acceptance | Requires complete source semantics and independent approvals | Remains outside this increment; no new formula or approval |

This completes the bounded internal S12-02 contract and engineering boundary portion of S12-06. It does **not** complete Sprint 12 or establish historical correctness of unsupported fortune calculations. No public consumer calls this helper.

## Contract

`backend/src/time/timeContext.js` exports `createFortuneTimeContext(normalizedChart, options)` and `timeContextDiagnostics(context)`. The immutable, JSON-serializable DTO has version `b3.fortune-time-context/1`. Construction is deterministic and does not modify the chart or options.

Optional input fields:

```js
{
  view: {
    year: 2024, // Civil-year label; never used to derive age.
    date: { day: 10, month: 2, year: 2024 }, // Optional civil date, not an instant.
    nominalAge: 12, // Optional caller assertion, not a calculated age.
    yearStem: 'Giáp', yearBranch: 'Thìn', // Optional explicit identities.
    timezone: 'Asia/Ho_Chi_Minh'
  },
  conventions: {
    ageConvention: 'caller_supplied_nominal_age',
    yearBoundary: 'lunar_new_year',
    leapMonth: 'not_applied'
  },
  gender: 1, // Explicit native period input; must agree with natal input if present.
  majorPeriod: { profile: 'iztro-pinned-menh-cuc-decadal', nominalAge: 12 },
  minorPeriod: { profile: 'iztro-pinned-age1-sex-triad', nominalAge: 12 }
}
```

There are no default age, timezone, year-boundary, profile or leap-month conventions. Unknown convention strings yield `UNSUPPORTED_CONVENTION`; malformed values or unsupported period profiles yield `INVALID_INPUT`. Missing facts remain missing. Numbers must be integers, not strings or booleans. Unknown properties, accessors, prototypes, cyclic data and oversized input graphs are rejected by the existing bounded data-copy contract.

Viewing years must be 1200–2199. Standalone nominal age is 1–125; requested Major/Minor periods retain their existing 1–125 / 1–120 limits. All explicitly supplied ages must agree. A view year/date-year mismatch, impossible stem/branch parity, conflicting gender or invalid natal identity/layout fails closed. Before natal-year comparisons, natal Can Chi must agree with the existing converter's year identity. Unsupported native capability chart facts invalidate all placements in this DTO.

A civil year can overlap two lunar years. Supplied Can Chi must match one possible identity from the existing converter's supported beginning/end dates, without filling missing fields or choosing between those identities. When an exact civil date is evaluated, supplied Can Chi must also match that date. Year-only input never derives lunar year, Can Chi or age. This consistency check is separate from selecting a fortune convention.

The output separates:

- `natal`: existing normalized lunar birth year and Can Chi; natal decade labels are annotation-only.
- `view`: supplied year/age/identities/timezone; a supplied date contributes its civil-year label.
- `conventions`: explicitly selected conventions and Major/Minor profiles.
- `derived.viewLunarCalendar`: existing `solarToLunar` observations, only when an exact date, Vietnam timezone and `lunar_new_year` are explicit.
- `derived.age`: always `null`; no fortune age formula is introduced.
- `provenance`: supplied/derived field names, explicit age origin and operations not performed.
- `capabilities`: individually gated placements, source identity/pin where provided by the native function, and blocked states.

If an age is supplied inside a requested period rather than `view`, `view.nominalAge` preserves that supplied value and `provenance.ageOrigin` identifies its origin. Age-only native projections can remain supported while the aggregate context reports missing viewing year. An aggregate `SUPPORTED` status validates the context; callers must inspect each capability. It does not authorize every capability or any interpretation.

## Calendar and timezone boundary

Reuse [the existing lunar converter](../../backend/src/engine/lunar.js), [chart input validation](../../backend/src/engine/chartInput.js) and [normalized chart](../../backend/src/engine/normalizeChart.js). No second calendar or Can Chi formula is added. Actual supported converter dates are **1200-01-31 through 2199-12-31**, narrower than a year-only input bound at the beginning of 1200.

The selected timezone declares Vietnam civil-day semantics. The converter consumes day/month/year; it does not convert UTC instants, DST offsets or historical timezone transitions. `UTC`, `Asia/Saigon`, timestamps, hour fields and implicit system timezone are not accepted substitutes. Exact birth time is not inspected. No midnight/23:00 rollover convention is inferred, and no exact birth-date chronology beyond supported year checks is claimed.

Tests cover civil-year versus lunar-year transitions, the days around Tết 2024, the 2023 leap second lunar month, February 29, actual min/max dates and unsupported date/timezone inputs. These are engineering/calendar regression observations, not new expert-verified fortune goldens. Leap-month detection does not establish a leap-month fortune rule; that capability remains unsupported.

## Delegation and approval boundaries

Reuse [timeOverlay](../../backend/src/time/timeEngine.js), [modern Major](../../backend/src/time/modernMajor.js), [modern Minor](../../backend/src/time/modernMinor.js), existing binding checks and annual branch-to-palace mapping. The Major branch/stem/mutagen profiles retain their existing identities and verified dependencies. No period profile is selected automatically. Explicit age convention, Vietnam timezone and gender are required for this helper's period delegation; unsupported explicitly selected year/leap conventions block delegation. Calendar-year boundary selection is unnecessary for an age-only period.

Internal capability statuses are `SUPPORTED`, `NOT_APPLIED`, `INSUFFICIENT_INPUT`, `UNSUPPORTED_CONVENTION`, `BLOCKED_SOURCE`, `BLOCKED_APPROVAL`, and `INVALID_INPUT`. Existing native statuses are retained separately as `nativeStatus`; public field names are unchanged. Missing bindings remain governed by native approval checks. Natal labels are `NOT_APPLIED` as fortune calculations. Existing Thien Đức/Nguyet Đức placements can use explicit or date-derived year branch; placement does not imply interpretation.

Classical Tiểu hạn, Lưu niên, Lưu tinh, Tứ Hóa hạn and leap-month fortune rules remain blocked or not applied. Every capability has `interpretation: null` and `publicFortune: false`. No research, source profile, release permission, public route or existing API response is modified.

## Diagnostics and review

The DTO is internal data containing temporal facts, **not a logging payload**. Use `timeContextDiagnostics` for diagnostics: it accepts only genuine helper-produced DTOs and returns fixed statuses/reasons, selected allowlisted profiles, the existing calendar operation name and input/derived **field names**, without years, dates, age values, gender, names, paths, source passages or approval secrets. It identifies evidence/permission categories still required. It performs no logging and adds no endpoint.

Independent review found an exception-message leak and a null-throw crash at the input boundary. The fix recognizes only validation errors created inside this module through a private weak map; arbitrary thrown values normalize to `INVALID_TEMPORAL_OPTIONS` without reading their properties. Hostile Proxy/error/null/string regressions cover this case. Supplied civil-year/Can Chi consistency was also tightened during the same bounded review cycle.

## Verification and remaining work

[Unit tests](../../backend/test/timeContext.test.mjs) cover deterministic output, strict validation, malicious inputs, calendar boundaries, privacy and conflicting facts. [Integration tests](../../backend/test/timeContext.integration.test.mjs) compare delegated outputs across 28 existing natal fixtures and 924 native capability comparisons, including Major branch/stem/mutagen profiles and Minor periods. These are engineering compatibility assertions against existing implementations; underlying source-comparative fixtures retain their original classification. Public `analyzeChartRequest` responses, normalized charts and default `timeOverlay` behavior remain unchanged. Existing HTTP/API suites supply broader response compatibility checks.

Run `npm run test:unit`, `npm run test:integration` and `npm run test:ci` in `backend` with Node 22, plus research integrity and documentation checks. Exact execution counts belong in the PR validation report; skipped checks must not be described as passing. No frontend or browser behavior changes.

Future integration requires separately accepted age derivation, school/profile decisions, complete temporal formula evidence and source bindings, unknown/conflicting-data behavior, and explicit interpretation/public-release permissions. Historical timezone or exact-birth-time support needs its own specified contract and independent reference cases. This increment neither selects those conventions nor replaces human/domain review, and does not activate a new fortune integration.
