# K: domain candidate profile (internal, not wired)

**Gate:** `internal-domain-candidates/v1`. **Profile:** `b3-domain-candidates` `v1`, status `PROVISIONAL_INTERNAL_CANDIDATE`. **Branch:** `claude/dt2-candidate-profile` from `claude/domain-time-v2` @`0b2c259` (plan: [DOMAIN_TIME_V2_PLAN](../../planning/DOMAIN_TIME_V2_PLAN.md), decision 1), AI engineering.

**Authority.** The profile is a container for NEW internal candidate claims, separate from the 14 shipped claims. It is PROVISIONAL INTERNAL: not a human, classical-expert, Source Review or owner approval, and not a publication or release grant. The validator rejects any other status and any authority text that omits this. Nothing here changes `interpretation-claims.json`, `eligibility.js`, `pipeline.js`, `publicAnalysis.js`, routes, `app.js`, `RECORD_GRANTS`, `releasePermission`, the provisional editorial profile ([J](J_PROVISIONAL_PROFILE.md)) or any scenario file.

Inputs: [A condition](A_CONDITION.md) (the only evaluator used: no second interpretation engine), [B qualifiers](B_QUALIFIERS.md) (exclusions are conditions, never new operators), [J provisional profile](J_PROVISIONAL_PROFILE.md) (pattern followed).

## 1. Files

| File | Role |
| --- | --- |
| `backend/src/knowledge/semantics/profiles/b3-domain-candidates.v1.json` | the profile; six entries (phase 2), all `enabled: false` |
| `backend/src/knowledge/semantics/candidateProfile.js` | `evaluateDomainCandidates`, `validateCandidateProfile`, `withEnabledEntries`, `DEFAULT_CANDIDATE_PROFILE`, `CANDIDATE_GATE` |
| `backend/scripts/domainCandidateReport.mjs` | cohort report (`--write` / `--check`) |
| `docs/engineering/semantic-engine/domain-candidates-report.json` | committed report |
| `backend/test/candidateProfile.test.mjs` | unit tests (include the import-graph isolation guard) |

Nothing reachable from `backend/server.js`, `app.js`, the pipeline, eligibility or `publicAnalysis` imports the module or the profile, and no other file under `backend/src` or `backend/scripts` refers to them (import-graph walk and text scan in the test).

## 2. Profile

```json
{ "profileId": "b3-domain-candidates", "version": "v1", "status": "PROVISIONAL_INTERNAL_CANDIDATE",
  "authority": "... PROVISIONAL INTERNAL ...", "researchRef": "docs/knowledge/research/domain-expansion-v1", "retiredEntryIds": ["B3-DC-v1-005"],
  "entries": [ { "entryId", "candidateId", "palace", "locators", "sourceEdition", "sourceProfile", "confidence", "boardVerdict", "decisionCondition", "sensitivity", "condition", "exclusion", "intensifier",
                 "unresolvedBehaviour", "erratumRefs", "cohortDelta", "rollback", "enabled" } ] }
```

| Entry field | Rule |
| --- | --- |
| `entryId` | `B3-DC-v1-nnn`, unique |
| `candidateId` | research id, `DE-Pn-nn` |
| `palace` | a function palace id known to the palace catalog (not the Thân overlay) |
| `locators` | 1..32 of `{file, entry, line, lfLineSha256, lineChars, role}`: `file` the repository path, `entry` the research entry path inside it (string or `null` for edition-usage lines). `lfLineSha256` is the SHA-256 of the UTF-8 text of line `line` (CRLF read as LF) plus one LF; `lineChars` its length in code points. The test (not the runtime) re-checks both against the file. |
| `sourceEdition` | exactly `{sourceId, editionId}` |
| `sourceProfile` | non-empty string |
| `sensitivity` | `{level: LOW|MEDIUM|HIGH, codes}`, 1..8 unique UPPER_CASE codes from the spec (no prose) |
| `intensifier` | optional tree (`null` when absent), see below |
| `decisionCondition` | code `CONDITIONAL_ON_BOARD_RATIFICATION` (the spec's prose condition: the entry stands only if the board ratifies the record and CO-1) |
| `boardVerdict` | AI board V3 code: `PROVISIONAL_SUPPORTED`, `PROVISIONAL_SUPPORTED_WITH_LIMITATIONS` (001-004, 006), `CONTESTED` (007), `REJECTED`, `ABSTAIN_INSUFFICIENT_EVIDENCE`. A reason code only: it never changes a result. `REJECTED` and `ABSTAIN_INSUFFICIENT_EVIDENCE` entries can never be enabled (the validator refuses `enabled: true`, and `withEnabledEntries` leaves them disabled). |
| `confidence` | `LOW` .. `HIGH` label from the evaluation spec (internal note, never wording) |
| `condition` | required tree; `exclusion` a tree or `null` |
| `unresolvedBehaviour` | exactly `FAIL_CLOSED` (the spec's prose is summarised by this enum) |
| `erratumRefs` | list of `E-n` ids (research errata); the spec's explanatory text is not copied |
| `cohortDelta` | `{positives, exclusionHits, unresolved, net, overlapWithEligible, gain, intensifierHits}`, non-negative integers with `net = positives - exclusionHits - unresolved`, `overlapWithEligible + gain = net` and `intensifierHits <= positives` (0 without an intensifier); `domainCandidateReport.mjs --check` compares it with the computed values |
| `rollback` | non-empty note: flip `enabled` or delete the entry; no other entry or module depends on it |
| `enabled` | boolean; **must be `false` in the committed file** (import throws otherwise) |

**Retired ids.** `retiredEntryIds` lists ids that were withdrawn (B3-DC-v1-005, formerly DE-P2-06, now ABSTAIN in specs revision 2). The validator rejects an entry that uses one, so an id is never reused.

**Intensifier.** An optional tree (generic support; no committed entry uses it since the AI board V3 moved DE-P2-04's Dia Khong / Dia Kiep into its host exclusion). It is evaluated only when the result is `MATCH`, adds the reason `INTENSIFIER_PRESENT`, and never changes the result or any count except the report's `intensifierHits`.

**Trees** are `and` / `or` / `not` over the Semantic Engine leaves plus `host_stars`, at most 8 levels, 64 nodes and 8 children per node. Every non-logic leaf goes through the engine's own contract (`validateInternalCondition`): a known function palace and catalog star ids. `unresolved` placeholders (operands brightness, tu_hoa, ...) are allowed: they evaluate UNRESOLVED, so an exclusion that cannot be settled gives `UNRESOLVED`, never `MATCH`; unknown or blocked operators (brightness, marker, tu_hoa) are rejected. Validation is whole-profile fail-closed; the input is first copied as bounded plain data (no getters, Proxies, symbols, holes, cycles, class instances or prototype keys). Unknown keys, duplicate ids and an approval-like status are errors.

## 3. Evaluation

```js
evaluateDomainCandidates(normalizedChart, { enabled: true, profile? })
// gate off: { enabled: false, gate }                                                        (frozen; nothing read)
// gate on:  { enabled: true, gate, profileId, version, status, authority, ok, errors,
//             entries: [{ entryId, candidateId, palace, result, reasons }] }               (deep-frozen)
```

- **Gate.** Off unless `enabled` is an own enumerable data property exactly `true`. Getters, inherited or non-enumerable properties, `'true'` and Proxy options leave it off; getters are never invoked.
- **Profile.** Absent: the committed profile. Present (even `undefined`): validated; any problem gives `ok: false`, `errors`, and no entries.
- **Per entry** (`factsForChart` once per call, then `evaluateSemanticCondition`):
  - `enabled === false`: `DISABLED` (nothing evaluated).
  - condition `NO_MATCH`: `NO_MATCH`.
  - condition `UNRESOLVED`: `UNRESOLVED` (fail-closed, whatever the exclusion says; never `MATCH`).
  - condition `MATCH`, no exclusion: `MATCH`.
  - condition `MATCH`, exclusion `MATCH`: `EXCLUDED`; exclusion `NO_MATCH`: `MATCH`; exclusion `UNRESOLVED`: `UNRESOLVED`.
- Reason codes: `ENTRY_DISABLED`, `CONDITION_MET`, `CONDITION_NOT_MET`, `EXCLUSION_MET`, `EXCLUSION_NOT_MET`, `CONDITION_UNRESOLVED`, `EXCLUSION_UNRESOLVED`, `CONDITION_<engine reason>`, `EXCLUSION_<engine reason>`, `FAIL_CLOSED`.
- **Output** holds ids, results and reason codes only: no locator, wording, rollback note, birth input or chart payload. Inputs are never mutated and no module state is written. Entries are independent, so removing or disabling one changes no other result.

## 4. Report

`node backend/scripts/domainCandidateReport.mjs [--write | --check]` evaluates every entry as if enabled over the fixed 1,152-chart cohort of `interpretationApplicability.mjs` (cast with `castChart` of `semanticDiagnosticsReport.mjs`). Per entry: `positives` (condition met), `exclusionHits` (EXCLUDED), `unresolved` (exclusion unresolved), `net` (MATCH = positives - exclusionHits - unresolved), `overlapWithEligible` (MATCH charts that already have a default-eligible claim) and `gain` (MATCH charts with none). It also records the unchanged default totals and fails unless they are 647 charts / 770 hits with applicability output sha256 `f6ba17c8...` (equal to the shadow parity report).

## 5. Limits

- A result is a structural matching fact. It is not an interpretation, a source approval or a release, and is not shown to users.
- The research labels (SAFE_TO_PREPARE) are not source approval; an entry exists only after its predicate is bounded and source-supported (plan decision 2).
- Entries come from [candidate-specs.json](domain-candidates/candidate-specs.json) revision 5 (decision PREPARE_PROVISIONAL): DE-P2-01, 02, 03, 04, 07, 05 as `B3-DC-v1-001, 002, 003, 004, 006, 007`. DE-P2-06 and DE-P2-09 are ABSTAIN and are not entries; 005 is retired.
- Cohort figures (positives / exclusion hits / unresolved / net / overlap / gain): 01 22/12/6/4/4/0, 02 12/1/6/5/0/5, 03 28/6/12/10/0/10, 04 16/12/1/3/0/3 (AI board V3: Dia Khong / Dia Kiep moved from the intensifier to the host exclusion, net 5 to 3), 05 50/34/9/7/7/0, 07 6/0/0/6/6/0. Union (charts with at least one MATCH): net 33, gain 18, hypothetical coverage 647 to 665; default stays 647 charts / 770 hits. Reproduced exactly by the report and pinned in the test.
