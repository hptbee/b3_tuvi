# F: internal interpretation diagnostics (EXPERIMENTAL_NOT_APPROVED)

**Gate:** `internal-semantic-diagnostics/v1`. **Status:** internal engineering tooling, landed on `claude/semantic-engine-v1` (`3bb24ae`, test registered in `runTests.mjs` and `TEST_FIXTURES.md`); review fixes on `claude/se-diagnostics-fix`, 2026-10-21, AI engineering (model `claude-opus-5-5`). It is not an owner decision, panel decision, Source Review score, human or expert verification, approval or release. It changes no claim, `interpretation-claims.json`, eligibility rule, `pipeline.js`, `publicAnalysis.js`, route, `app.js`, `RECORD_GRANTS`, Tứ Hóa or brightness default, or the calendar. R-CO and R-ZONE are not applied as defaults. Every scenario qualifier is `inactive`, and no brightness profile is approved.

Inputs: [A condition](A_CONDITION.md), [B qualifiers](B_QUALIFIERS.md), [D brightness](D_BRIGHTNESS.md), the adjudication JSON for [#1, #2, #7](../quality/adjudication/claims_01_02_07.json) and [#9, #12, #13, #14](../quality/adjudication/claims_09_12_13_14.json), and the [owner decision register](../quality/decision-packets/OWNER_DECISION_REGISTER.md). Handoff for independent oracles: [CODEX_HANDOFF.md](CODEX_HANDOFF.md).

## 1. Files

| File | Role |
| --- | --- |
| `backend/src/knowledge/semantics/diagnostics.js` | `runClaimDiagnostics`, `validateScenario`, `loadScenarios`, constants |
| `backend/src/knowledge/semantics/scenarios/<claimId>.json` | 7 scenario files, one per disputed claim (`semantic-scenario/v1`) |
| `backend/scripts/semanticDiagnosticsReport.mjs` | cohort report; `--write`, `--check` |
| `docs/engineering/semantic-engine/diagnostics-report.json` | committed report (`semantic-diagnostics-report/v1`) |
| `backend/test/semanticDiagnostics.test.mjs` | tests (18) |

Nothing under `backend/src` outside `semantics/` refers to the runner or the scenario directory, and the other semantics modules do not either (tested). Only the report script and the test import the runner. `claimTraceability.mjs` reads the scenario files by path, as its existing hook already did.

## 2. API

```js
import { DIAGNOSTICS_GATE, runClaimDiagnostics, loadScenarios } from './knowledge/semantics/diagnostics.js';
import { loadBrightnessProfiles } from './knowledge/semantics/brightnessProfiles.js';

runClaimDiagnostics(claimId, normalizedChart)                       // { enabled: false, gate }  (no work at all)
runClaimDiagnostics(claimId, normalizedChart, { enabled: true, scenarios: loadScenarios(), profiles: loadBrightnessProfiles() })
// { enabled: true, gate, claimId, label, ok, errors, baseline: { eligible, reasons } | null, records: [...] }
```

- **Gate.** Only an own data property `enabled` that is exactly `true` turns it on. `'true'`, `1`, a getter, `null` options or no options return `{ enabled: false, gate }` without touching the chart, scenarios or profiles (the test passes throwing proxies).
- **Fail closed.** No scenario for the claim gives `ok: false, errors: ['NO_SCENARIO']`. A scenario that fails `validateScenario` (for example an `approved` qualifier) gives `INVALID_SCENARIO` and no records.
- **Baseline.** `baselineEligible` is the `eligible` flag of the claim's gate on its host palace, read by calling the unchanged `interpretChart` (which calls `claimEligibility`). Nothing in eligibility is reimplemented or modified.
- **Pure.** No module state. Inputs are not mutated (tested on deep-frozen scenarios; chart JSON unchanged). Same inputs give deep-equal results.

### 2.1 Record

| Field | Meaning |
| --- | --- |
| `claimId`, `readingId` | reading id exactly as in the adjudication JSON |
| `label` | always `EXPERIMENTAL_NOT_APPROVED` |
| `sourceProfile` | the claim's source profile (`tan-bien`, `quanshu-iztro-2f00e2ab`) |
| `brightnessProfile` | the single profile a `brightness_in` leaf reads, or `null` |
| `representable` | `false` for readings that need an operand the grammar lacks |
| `baselineEligible` | current runtime eligibility (boolean; `null` only if the gate is missing) |
| `baseStatus` | `MATCH` / `NO_MATCH` / `UNRESOLVED` of the reading condition (`evaluateSemanticCondition`) |
| `hypotheticalApplicability` | `APPLIES` / `NOT_APPLICABLE` / `EXCLUDED` / `UNRESOLVED`: `applyQualifiers(...).hypotheticalApplicability` (every scenario qualifier is inactive, so this is the only view that sees them), combined with the runtime gates below |
| `evaluatedConditions` | `{scope, path, op, status}` for the condition (`scope: 'condition'`) and each qualifier (`scope: <qualifier id>`) |
| `unresolvedOperands` | `{scope, path, op, reason}`; brightness leaves add `profileId` and the lookup reasons (`PROFILE_NOT_APPROVED`, ...) |
| `qualifiers` | `perQualifier` from the qualifier engine |
| `alternativeNotes` | ids of `ALTERNATIVE_CASE` + `BASE_PREVAILS` qualifiers whose condition matched on an `APPLIES` chart (the C "note" readings) |
| `reasonCodes` | sorted union of condition, qualifier (hypothetical view), brightness and gate reasons |
| `comparison` | `SAME`, `GAINED`, `LOST` (fires = `APPLIES` vs `baselineEligible`) or `UNRESOLVED` |

`hypotheticalApplicability` `UNRESOLVED` always gives `comparison` `UNRESOLVED` (fail closed). An unrepresentable reading is always `UNRESOLVED` with `NOT_REPRESENTABLE` and `UNSUPPORTED_OPERAND_<OPERAND>`; it is never approximated.

### 2.2 Composition with the runtime gate

Each scenario file names one composition:

- `REPLACES_CONDITION_TREE` (#2, #7, #9, #12, #13, #14). The reading condition stands in for the stored `conditionTree`. Only `conditions_not_met` is overridden. Any other runtime reason still applies: the reading is `NOT_APPLICABLE` (`NON_CONDITION_GATE_FAILED` plus the runtime reason, for example `school_mismatch`). `conditions_not_evaluated` is never overridden, because eligibility also emits it for data-integrity failures (`missing_or_ambiguous_palace`, `inconsistent_star_index` in `sourcePalaceConditions`): the reading is `UNRESOLVED` (`RUNTIME_CONDITIONS_NOT_EVALUATED`, fail closed). This is the adjudication method ("non-condition gates of the runtime gate AND hypothetical predicate"); neither case occurs on the cohort, so the counts are unchanged.
- `CONJOINS_RUNTIME_GATE` (#1). The claim is `FORMULA_BOUND` (formula `tu_phu_dong_cung` plus year stem Giáp). The grammar has no formula or year-stem operand, so the full unchanged runtime gate is required and the reading is a conjunct over it, as the adjudication defined these readings (`runtimeGate: unchanged` plus `extraConjunct`). The condition restates the structural core of the formula (`host_stars(menh, [tu_vi, thien_phu], includes)` and `branch(menh, [Dần, Thân])`); on every cohort chart where the gate holds it matches.

## 3. Scenario format `semantic-scenario/v1`

File keys: `schemaVersion`, `label`, `status`, `claimId`, `n`, `palace`, `sourceProfile`, `sourceRef {sourceId, locator}`, `sourceEdition {sourceId, editionId}` (the claim's edition; every `brightness_in` leaf passes it to the resolver as `expected`, so a profile of another edition is `PROFILE_MISMATCH`), `composition`, `compositionNote?`, `adjudication`, `baselineReadingId`, `readings[]`, `unrepresentableReadings[]`.

- `readings[]` (representable): `id`, `description` (the adjudication label), `sourceRef`, `adjudicationRef` (JSON pointer into the adjudication file), `dependsOnDecisions` (register ids), `representable: true`, `brightnessProfile`, `condition` (semantic-condition/v1 tree in contract form: catalog star ids, branch ids 1..12), `qualifiers[]` (B schema, `activation: 'inactive'` only), `encodingNote?`, `witnesses {positive[], negative[]}` (tuples `YYYY-MM-DD hH gG`, copied from the adjudication JSON).
- `unrepresentableReadings[]`: the same identity fields, `representable: false`, `unsupportedOperand`, `reason`, `witnesses`. They are kept out of `readings[]` so `claimTraceability.mjs` does not mark them `DIAGNOSTIC_ONLY`.

Encoding choices (each checked by parity in section 4):

| Adjudication semantics | Encoding |
| --- | --- |
| Tail / Sát / co-host clause as exclusion | `EXCLUSION` qualifier, condition = `or` of the stars in the zone |
| Co-host clause overrides the opening (9B, 9D, 14V, I2-D, I2-E) | `ALTERNATIVE_CASE` with `precedence: ALTERNATIVE_OVERRIDES` (source-scoped) |
| Alternative-case note, opening unchanged (9C, 12C, 13C, 14C) | `ALTERNATIVE_CASE` with `precedence: BASE_PREVAILS`; note count = `alternativeNotes` |
| Wider star set (I2-B, I2-C, I2-C2) and wider zone (I2-Z6) | new base condition (these gain charts, which a qualifier cannot) |
| Zone tam phương tứ chính | `tam_phuong_tu_chinh(target, [star])` per star |
| Flanks of Mệnh (I1-D4, I1-D6) | `star_present` in `phu_mau` or `huynh_de`, which are always the two branch neighbours of Mệnh |
| Solo Tử Vi (I2-E4, I2-E6) | `not(host_stars(tai_bach, [tu_vi], exact))` as the overriding alternative |
| 入廟 exemption of the Liêm Trinh clause (14L, 14T, 14P-T, 14P-L) | `ALTERNATIVE_CASE` overriding with `and(Liêm co-host, not(brightness_in(star, [廟])))` on `w2-iztro-juan2`; L reads Liêm Trinh, T reads Thiên Tướng |

Not representable (6): **I7-G** needs the lunar year stem; **13G-male, 13G-male+B-host, 14G-male, 14G-male+B-host, 14P-T+male** need the owner sex, which is not a chart operand of the contract. The adjudication marks the five sex readings `expressibleInCurrentGrammar: false` and the register marks I7-G not expressible.

## 4. Results on the 1152-chart cohort

`node backend/scripts/semanticDiagnosticsReport.mjs` (full table in [diagnostics-report.json](diagnostics-report.json) and [CODEX_HANDOFF.md](CODEX_HANDOFF.md) section 3). 61 readings, 55 representable:

- **51 MATCH.** Every representable reading without a brightness leaf reproduces the adjudication `firesAfter`, the note counts (`alternativeCaseNoteFires`), the exact lost and gained chart lists for #1, #2, #7, and the removed counts by owner sex for #9 to #14.
- **4 BOUNDED_UNRESOLVED.** 14L, 14T, 14P-T, 14P-L read the W2 profile, which is unapproved, so the Liêm co-host charts are `UNRESOLVED` (18 for 14L/14T; 15 for 14P-*, where 3 Liêm charts are already excluded by the tail). The recorded `firesAfter` lies between `APPLIES` and `APPLIES + UNRESOLVED`. Because that bound can hold two readings at once (14L and 14T both lie in [96, 114]), the report also re-runs these four readings against an in-memory copy of W2 with a fixture approval (`syntheticApprovalProfiles`, label `SYNTHETIC_IN_MEMORY_APPROVAL_NOT_A_DECISION`, stored per reading as `syntheticApprovalCheck`), and `--check` fails unless each gives its exact `firesAfter`; a swapped 入廟 star fails it (tested). With that in-memory approval (never written to a profile: pinned to version and content hash, two fixture reviewers, covering the grade-fold inference `INF-W2-FOLD-01`, because the Liêm 和平 and Tướng 入廟 cells are folded labels) the counts equal the recorded 96, 114, 56 and 41. The same approval without the fold covered stays `UNRESOLVED` (`FOLD_NOT_APPROVED`). This is the honest result: the adjudication folded W2 grades into a structural predicate that no approved profile backs.
- **6 NOT_REPRESENTABLE**, all charts `UNRESOLVED`.
- Every baseline reading compares `SAME` on all 1152 charts, and its fires equal the runtime positives from `interpretationApplicability.mjs`.

No mismatch was found, so no expected value was touched.

## 5. Tests

`cd backend && node --test test/semanticDiagnostics.test.mjs`: gate off does no work; missing or invalid scenario fails closed; scenario files valid, ids exact, witnesses equal to the adjudication, decisions in the register, no restricted witness code, no Han run over 4; unrepresentable readings flagged; validator negatives; baseline equals runtime on 1152 charts with cohort totals 647 / 770; 51-reading parity (counts, chart lists, sex split, notes); brightness-gated readings unresolved with the real profile and exact under the synthetic approval, no profile fallback, `FOLD_NOT_APPROVED` without fold cover, `PROFILE_MISMATCH` for another edition; the report's synthetic-approval check (a 14L star swap fails it); a non-condition runtime reason (`school_mismatch` through the chart's `schoolId`) gives `NOT_APPLICABLE`; runtime `conditions_not_evaluated` (inconsistent star index, unknown host palace) gives `UNRESOLVED`; all witnesses; committed report current; record shape; unresolved operand and blocked operator fail closed; purity and determinism; byte-identical `interpretChart` / `synthesize` / `publicAnalysis` output with diagnostics enabled (144-chart sample in child processes, plus same-process); no import from runtime code.

Registered in `backend/scripts/runTests.mjs` `unitTests` and in `docs/engineering/TEST_FIXTURES.md` (commit `3bb24ae`).

## 6. Limits

- Witnesses and counts come from the same engine family as the adjudication reproducers; parity shows the encodings agree with those scripts, not that any reading is correct for the source.
- The #1 outside-cohort scan (120 charts) is not reproduced here.
- A reading's `hypotheticalApplicability` is an engineering what-if. Adopting any reading still needs an owner decision, a new reviewed claim version, a decision record and binding pins (register X-08).
