# Time Context V2 (internal, opt-in, additive)

`createFortuneTimeContext` (`backend/src/time/timeContext.js`) keeps version `b3.fortune-time-context/1`. V2 only adds fields and one capability, and no existing field changed shape or meaning, so the version string is unchanged. The new `revision: 'time-context-v2-additive'` lets a consumer detect the additions. Nothing is wired to a route, `timeOverlay` or `/analyze`. Structure only: no prose, no fortune claim. `interpretation` is `null` and `publicFortune` is `false` on every capability.

## Sections

| Section | Content | Origin |
| --- | --- | --- |
| `natal` | lunar year, birth year stem and branch | existing normalized chart |
| `view` | `year`, `date`, `lunarYear`, `yearStem`, `yearBranch`, `origin`, `timezone`, `nominalAge` | caller input; `lunarYear`/stem/branch from `solarToLunar` when a dated view is given |
| `view.origin` | `not_available`, `caller_supplied`, `solarToLunar`, `caller_supplied_checked_against_solarToLunar` | |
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
| `dai_han_label` | `timeOverlay` | NOT_APPLIED (`NATAL_LABEL_IS_NOT_FORTUNE`) |
| `dai_han_modern`, `tieu_han_modern` | `timeOverlay` | SUPPORTED only with an explicit period profile, age, gender and conventions |
| `thien_duc`, `nguyet_duc` | `timeOverlay` | SUPPORTED with a view year branch |
| `leap_month_fortune` | context | UNSUPPORTED_CONVENTION when the view date is in a leap month |
| `tieu_han`, `luu_nien`, `luu_tinh`, `tu_hoa_han` | `timeOverlay` | BLOCKED_SOURCE (unchanged) |

`luu_thai_tue` fields: `status`, `reason`, `profile` (`quanshu-ming-qing-year-branch-palace-v1`, kept on refusals), `branch`, `palaceId`, `functionId`, `interpretation: null`, `publicFortune: false`. Only the caller-supplied `view.date`, `view.yearBranch`, `view.timezone` and `conventions.yearBoundary` are forwarded to the pointer.

## Statuses

Same vocabulary as before: SUPPORTED, NOT_APPLIED, INSUFFICIENT_INPUT, INVALID_INPUT, UNSUPPORTED_CONVENTION, BLOCKED_SOURCE, BLOCKED_APPROVAL. A per-capability change is one edit: a profile or locator in `CAPABILITY_META`, or the status mapping in `thaiTueCapability` / `summarize`.

## Handling of edge cases (each tested in `backend/test/timeContextV2.test.mjs`)

| Case | Result |
| --- | --- |
| view date outside 1200-01-31 .. 2199-12-31 | whole context INVALID_INPUT (`INVALID_VIEW_DATE`); pointer INVALID_INPUT, no branch |
| bare `view.year` | pointer INSUFFICIENT_INPUT `CIVIL_YEAR_NOT_ACCEPTED` (a civil year straddles Tết); an explicit `yearBranch` is accepted |
| view in the natal lunar year, or on the Tết/birth day | SUPPORTED; the pointer is the natal palace of the view branch |
| view before the natal lunar year | INVALID_INPUT (`VIEW_DATE_BEFORE_NATAL_YEAR`, or `VIEW_YEAR_BEFORE_NATAL_YEAR` for a bare year) |
| view date inside a leap month | pointer unchanged; `leap_month_fortune` stays UNSUPPORTED_CONVENTION |
| `yearBranch` conflicting with the date | INVALID_INPUT (`CONFLICTING_VIEW_CAN_CHI`) |
| timezone or yearBoundary missing or unsupported | UNSUPPORTED_CONVENTION (`TIMEZONE_UNSPECIFIED`, `UNSUPPORTED_TIMEZONE`, `YEAR_BOUNDARY_UNSPECIFIED`, `UNSUPPORTED_YEAR_BOUNDARY`); no branch is derived |

## Still blocked

Classical Đại hạn, Tiểu hạn, lưu Tứ Hóa, lưu Lộc, lưu tinh, Nguyệt hạn, lưu niên (`luu_nien`) and any leap-month fortune. The Thái Tuế pointer rests on one worked example plus 12 year-branch headings (see [TEMPORAL_STRUCTURE_V1](TEMPORAL_STRUCTURE_V1.md)); Trung Châu is not applied. Public exposure needs a separate policy decision (E-A9-04).

## Deliberate test changes

- `derivedAge.test.mjs`, "default convention output is byte-identical": the hashes are unchanged. The test now projects the DTO back to its V1 shape before hashing, so it still proves that no V1 field changed.
- `temporalStructure.test.mjs`, non-interference: the old assertions "context has no thai-tue key" and "nothing imports the module" became false by design. They now assert that the only importer is `time/timeContext.js` and that `luu_nien` stays blocked.
