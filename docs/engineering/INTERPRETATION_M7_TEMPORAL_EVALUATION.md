# M7 temporal evaluation — private structured evidence (workstream F)

Status: **private, unwired to any public route. Interpretation null, publication WITHHELD.**
Baseline `main` `e267b36a`. Module `backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js`, schema `b3.temporal-evaluation/1`.
Consumer: the existing authenticated loopback preview worker, selection kind `temporal-evaluation` (`preview/temporalEvaluation.js`, envelope `v3-temporal-evaluation-preview/1`).
D-7 is still OPEN. This change adopts no profile, no clause contract and no publication decision.

## 1. Inventory: what exists and what it rests on

Calendar assumptions were checked by reading the code (`calendar/b3Calendar.js`, `time/calendarEvidence.js`, `time/derivedAge.js`, `time/timeContext.js`, `time/temporalStructure.js`). Nothing in them was changed.

| Layer | Code | Calculation | Convention status |
| --- | --- | --- | --- |
| Calendar (civil to lunar, 1960–2199, UTC+7) | `calendar/b3Calendar.js` `convertB3` | `COMPUTED` / `BOUNDARY_UNCERTAIN` | **Owner-adopted** (OD-CAL-01/02/04, [record](../planning/OD_CALENDAR_V4_DECISION_RECORD.md)) |
| Viewing-year identity | `time/calendarEvidence.js` `classifyViewDate` | `SUPPORTED_WITH_CONVENTION`; `UNRESOLVED` on a boundary-uncertain lunar year; after 2025 the Delta T is extrapolated (disclosed) | Engine convention (Tết boundary; Lập Xuân not applied) |
| Nominal age | `time/derivedAge.js` (`lunar_year_difference_plus_one`), or caller-supplied | Opt-in only; needs a dated view | Provisional opt-in (A9-06, E-A9-04) / engine convention |
| Đại Vận, classical | `time/classicalMajor.js`, profile `quanshu-classical-major-v1` | Placement; start age classical-implied from one unverified AI read | Not adopted (D-7) |
| Đại Vận, modern | `time/modernMajor.js`, `iztro-pinned-menh-cuc-decadal` (+ `-stem`, `-mutagen`) | Placement; decade stem and Tứ Hóa links in the stem/mutagen profiles | Not adopted (D-7); software convention, not classical authority |
| Tiểu Vận, modern | `time/modernMinor.js`, `iztro-pinned-age1-sex-triad` | Placement | Not adopted (D-7) |
| Tiểu Vận, classical | none | — | Blocked by evidence (start age and handover undefined, U-12) |
| Lưu Thái Tuế pointer | `time/temporalStructure.js`, `quanshu-ming-qing-year-branch-palace-v1` | Year branch X gives the natal palace of branch X | Not adopted (D-7; T01 `PROPOSED_NOT_ADOPTED`); Trung Châu variant not applied |
| Lưu Niên (generic annual palace, lưu niên Mệnh rotation) | `timeEngine.js` `luu_nien: blocked` | none | Blocked (HW3-C-12, A9-03). The Thái Tuế pointer is explicitly **not** the generic Lưu Niên |
| Đại Vận Tứ Hóa | `modernMajor.js` mutagen profile | Inverse membership on natal physical palaces | Not admitted by `b3.temporal-context/1`; classical profile defines no decade stem (MODERN_PRACTICE_ONLY) |
| Annual (lưu) Tứ Hóa | `timeEngine.js` `tu_hoa_han: blocked` | none | Blocked: Tứ Hóa is keyed to the birth-year stem (TC-45); no witness gives a year-stem rule (U-01) |
| Annual Thiên Mã (T1) | `interpretationV3/annualMa.js`, `buildProposedAnnualMa` | Proposed instance | Proposed, not adopted (P7-T05, D-7) |
| Thiên Đức / Nguyệt Đức | `time/thienDuc.js` | Branch placement | Not adopted: lưu tinh sit under D-7 (CURRENT_STATUS F-12), and the forward direction is an engineering convention chosen after reviewers disagreed (TIME_ANALYSIS_STATUS §3.9). Branch placement only; interpretation blocked |
| Lưu Lộc / Kình / Đà; Tang Môn group | blocked in `timeEngine.js` | none | Blocked (U-08; U-07, HW3-C-04) |
| Nguyệt hạn | absent | none | Blocked (E-A9-04 item 3, U-06) |
| Temporal clauses | `temporalClauseContract.js`, `temporalClauseReadiness.js`, `temporalCanonicalProposal.js` | Inert definitions; T01 operands only | `PROPOSED_NOT_ADOPTED`, execution `NONE`/`DENIED`, publication `WITHHELD` |
| Released temporal records | `v3-release.v1.json` | — | **0** of 167 candidates are temporal (`temporal:` unit ids); 155 released are natal P2/M3 |

## 2. Contract

### Natal capability

`prepareTemporalEvaluationNatal({ input, chartDigest, profile })` takes the same committed input as `prepareTemporalNatal`. It obtains that temporal natal capability, recasts the chart, rechecks the digest, evaluates the registered V1 natal formations once (`formationsV3`, `ENGINE_CAST`, pinned sources), and returns an opaque process-local handle. A client chart, a stale digest or a copied handle is refused.

### Request `b3.temporal-evaluation-request/1`

```json
{ "schemaVersion": "b3.temporal-evaluation-request/1",
  "view": { "date": { "day": 1, "month": 6, "year": 2026 }, "timezone": "Asia/Ho_Chi_Minh" },
  "conventions": { "yearBoundary": "lunar_new_year", "ageConvention": "lunar_year_difference_plus_one" },
  "nominalAge": 37 }
```

- A dated view is required. A bare civil year is rejected because it can straddle Tết. The caller picks the date; the module never selects one.
- `ageConvention` is explicit: `lunar_year_difference_plus_one` (provisional derivation) or `caller_supplied_nominal_age` together with `nominalAge`. `leapMonth` is optional. Any other value passes to the existing time context, which returns its native refusal (`UNSUPPORTED_CONVENTION`, etc.).

### Output `b3.temporal-evaluation/1` (frozen; `validateTemporalEvaluation` rederives the whole object)

| Field | Content |
| --- | --- |
| `natal`, `request`, `view` | Natal revision; echoed request; viewing lunar year, stem, branch and nominal age as established by the existing layers |
| `conventions` | The declarative register `TEMPORAL_CONVENTIONS` with an `adoption` value for each convention (OWNER_ADOPTED, ENGINE_CONVENTION, PROVISIONAL_OPT_IN, NOT_ADOPTED, PROPOSED, BLOCKED) and decision references |
| `layers[]` | `DAI_VAN`, `TIEU_VAN`, `LUU_THAI_TUE`, `LUU_NIEN`. Each has `resolution` (RESOLVED / UNRESOLVED / NOT_EVALUABLE), `resolvedBranch` and `candidates[]`. A candidate is a projection of an unchanged `b3.temporal-context/1` context (contextId, source/calculation profile, calculation and evidence status, Tý-zero physical branch, natal function mapping, limitations). `agreement` is SINGLE_PROFILE, PROFILES_DISAGREE or SAME_BRANCH_IDENTITIES_SEPARATE |
| `transformations[]` | `DAI_VAN_TU_HOA`: the modern decade stem and four mutagen links when the mutagen profile places, cross-checked against the admitted modern Đại Vận branch (it fails closed on a mismatch), plus `classical: NOT_DEFINED_BY_PROFILE`. `ANNUAL_TU_HOA`: always UNRESOLVED, no mutagens. Both carry `tableVariance`: the four research Tứ Hóa tables compared for that stem, attribution only |
| `annualStars[]` | Thiên Mã (proposed T1 instance, UNRESOLVED), Thiên Đức / Nguyệt Đức (UNRESOLVED; the branch is still returned as an attributed candidate), and the blocked lưu tinh groups with no branch |
| `overlays[]` | One entry per natal branch reached by any pointer: the pointers (each with `resolution`, which is RESOLVED only for an owner-adopted candidate of a RESOLVED item), the natal palace (id, function, Mệnh/Thân), the natal stars and natal Tứ Hóa there, the registered natal formations anchored on that function palace (live statuses only), and `geometry` marked `GEOMETRY_ONLY_NOT_OCCUPANCY` |
| `signals[]` | `PROFILE_DISAGREEMENT`, `PROFILE_POSITION_COINCIDENCE`, `POINTER_OVERLAP`, `MUTAGEN_STACKING` (natal and decade Hóa on one palace, `sameSourceStarIds`, `mixedKinds`), `TU_HOA_SCHOOL_TABLE_VARIANT`, `CALENDAR_UNCERTAINTY`, `CALENDAR_CONVENTION_DISCLOSURE`. Each carries a disposition. `POINTER_OVERLAP` and `MUTAGEN_STACKING` also carry `resolution`; an overlap additionally carries per-source `provenance`. An overlap is UNRESOLVED (disposition `UNRESOLVED_CANDIDATE_COINCIDENCE_NO_NETTING`) unless every pointer in it is RESOLVED. None is netted, scored or ranked |
| `prose` | `items: []`, `releasedTemporalClauseCount`, `eventDating: NO_EXACT_EVENT_DATES`, and one gap marker per target (`NO_RELEASED_TEMPORAL_CLAUSE`; it would be `RELEASED_CLAUSE_EVALUATOR_NOT_AUTHORIZED` if a temporal record were ever released before an evaluator is authorized). T01/T05 readiness is attached to the Thái Tuế and annual-star gaps |
| top level | `polarityNetting: NOT_PERFORMED`, `scoring: NONE`, `interpretation: null`, `interpretationStatus: UNAVAILABLE`, `publicRelease: WITHHELD`, `method: NONE`, `evaluationId` (SHA-256 of the content) |

### Resolution rule

A layer is RESOLVED only when at least one SUPPORTED candidate's profile convention is `OWNER_ADOPTED` and all such adopted candidates agree on the branch. Today no period profile is adopted, so every layer is UNRESOLVED (`PROFILE_NOT_ADOPTED`, `D7_OPEN`) or NOT_EVALUABLE, and the calculated positions stay visible as candidates. A future adoption changes the register only through a reviewed code change that cites an owner decision record. No request, environment or runtime input can change it.

## 3. Adopted vs UNRESOLVED

- **Applied as adopted:** B3 calendar `b3-vietnamese-utc7/v1` and UTC+7 (owner decisions).
- **Applied as engine or provisional conventions, and disclosed:** Tết year boundary; caller-supplied or derived nominal age; natal leap-month day-15 split.
- **Calculated but UNRESOLVED (not adopted):** classical and modern Đại Vận, modern Tiểu Vận, Lưu Thái Tuế, modern Đại Vận Tứ Hóa, annual Thiên Mã, Thiên Đức, Nguyệt Đức.
- No layer, transformation, placement, pointer or signal carries a RESOLVED value unless its convention is `OWNER_ADOPTED`. Today none does.
- **UNRESOLVED, nothing calculated:** generic Lưu Niên palace, annual Tứ Hóa, lưu Lộc/Kình/Đà, Tang Môn group, classical Tiểu Vận, Nguyệt hạn, leap-month fortune.

## 4. Gaps and blockers

- D-7 (temporal profile choice) is open. Until an owner decision adopts a profile, nothing is RESOLVED.
- No temporal clause is released, and no clause evaluator is authorized. T01 is `PROPOSED_NOT_ADOPTED` and still needs its source-family identity (E-6 / D-T01-4), operand decisiveness (E-3b) and a Tết/Lập Xuân choice (E-4b). T05 needs the annual Mã profile adopted. So the module produces no prose.
- Overlays use only the natal V1 formation register (FD-01…FD-06, FD-P58). Star-level P2 readings are not attached to overlays, because natal readings must not be relabelled as period readings (`validate.js` PERIOD_BOUND rule).
- Classical Đại Vận start age rests on one unverified AI read (`START_AGE_FROM_UNVERIFIED_AI_READ`).

## 5. Handoff to the product-integration agent

- Call it through the existing private provider only: `selection = { kind: 'temporal-evaluation', chartId, requestId, evaluation: <request> }`, with the same committed `input`, `chartDigest` and `profile` as the other preview kinds. The response is `{ schemaVersion: 'v3-temporal-evaluation-preview/1', selection, state: 'ready', evaluation }`, capped at 64 KiB (typical size about 24 KiB). An oversized DTO is refused, never truncated (`boundedTemporalEvaluationDto`). `validateTemporalEvaluation` snapshots at most 16384 nodes and 16 levels deep, and rejects anything larger.
- Show `layers[].candidates` side by side with their profile names; never pick one. Show UNRESOLVED and the reason codes, and render the `prose.gaps` as an explicit "no released temporal reading" notice. Never compose text from the structural fields.
- When a frontend mapper is added, extend `frontend/scripts/v3-preview-security.mjs` so production builds also exclude `v3-temporal-evaluation-preview/1` and `b3.temporal-evaluation/1`, as they already do for the other private temporal schemas.
- No public route, `/analyze` field or `timeOverlay` change exists or is proposed here.

Verification: `node --check` on the changed modules, plus a local smoke run of the pure builder and the preview adapter on three engine-cast charts and four dates. Results: deterministic ID, rederivation PASS, no RESOLVED value, over-cap candidate rejected, oversized DTO and over-limit request refused, tamper rejected, bare civil year rejected. The authored tests also cover the worker `kinds` dispatch through the real authenticated loopback (inherited and unknown kinds never reach the adapter). A mutagen whose palace id has no natal palace makes `DAI_VAN_TU_HOA` NOT_EVALUABLE (`DECADE_MUTAGEN_PALACE_UNMAPPED`). `backend/test/temporalEvaluation.test.mjs` is authored and registered but **NOT_RUN — OWNER-DIRECTED DEVELOPMENT MODE**.
