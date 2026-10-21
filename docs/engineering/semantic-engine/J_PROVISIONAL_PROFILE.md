# J: provisional editorial profile (internal, not wired)

**Gate:** `internal-provisional-profile/v1`. **Profile:** `b3-provisional-editorial` `v1`, status `PROVISIONAL_AI_BOARD`. **Branch:** `claude/provisional-profile` from `claude/adjudication-board` @`acdd686` (main `fc7278b` plus the board files and the final `DECISIONS.json`), 2026-10-21, AI engineering (model `claude-opus-5-5`).

**Authority.** The profile implements AI adjudication board decisions (Claude models only, separate contexts, not independent model families; record status `FINAL_AI_BOARD_V1` after the round-2 safety (F) and adversarial (G) reviews). It is PROVISIONAL INTERNAL EDITORIAL: not a human, classical-expert, Source Review or owner approval, and not a publication or release grant. The status is never `approved`, and the evaluator rejects any profile that says it is. Nothing here changes `interpretation-claims.json`, `eligibility.js`, `pipeline.js`, `publicAnalysis.js`, routes, `app.js`, `RECORD_GRANTS`, `releasePermission` or any scenario file.

Inputs: [A condition](A_CONDITION.md), [B qualifiers](B_QUALIFIERS.md), [F diagnostics](F_DIAGNOSTICS.md) (the readings already exist there as EXPERIMENTAL scenarios), [G shadow](G_SHADOW.md) (how the runtime gate is read without changing it), `docs/engineering/quality/adjudication-board/DECISIONS.json`.

## 1. Files

| File | Role |
| --- | --- |
| `backend/src/knowledge/semantics/profiles/b3-provisional-editorial.v1.json` | the profile: one entry per board decision |
| `backend/src/knowledge/semantics/provisionalProfile.js` | `evaluateProvisionalProfile`, `validateProvisionalProfile`, `withEnabledDecisions`, `DEFAULT_PROVISIONAL_PROFILE`, `PROVISIONAL_GATE` |
| `backend/scripts/provisionalProfileReport.mjs` | cohort report (`--write` / `--check`) with cross-checks |
| `docs/engineering/semantic-engine/provisional-profile-report.json` | committed report |
| `backend/test/provisionalProfile.test.mjs` | tests (20; not registered in `runTests.mjs` / `TEST_FIXTURES.md`, run with `node --test`) |

Nothing reachable from `backend/server.js` imports the module or the profile, and no other file under `backend/src` or `backend/scripts` refers to them (tested by an import-graph walk and a text scan).

## 2. Profile

```json
{ "profileId": "b3-provisional-editorial", "version": "v1", "status": "PROVISIONAL_AI_BOARD",
  "authority": "... PROVISIONAL INTERNAL EDITORIAL ...", "decisionsRef": "docs/engineering/quality/adjudication-board/DECISIONS.json",
  "entries": [ { "decisionId", "claimId", "readingId", "kind", "effect", "precedence", "condition", "sourceProfile", "sourceEdition",
                 "confidence", "reversalConditions", "wordingStatus", "disclosureStatus", "enabled" } ] }
```

Only the decisions with `implementInProvisionalProfile: true` are entries, one entry each, so a later review can drop a decision by setting its `enabled` to `false` or deleting its entry without touching the others. `confidence` and `reversalConditions` are copied verbatim from `DECISIONS.json` (checked by the report and the tests).

| Decision | Claim | Reading | Kind / effect | Condition (host palace, explicit star ids) | Confidence | Flag |
| --- | --- | --- | --- | --- | --- | --- |
| B3-ADJ-v1-020 | #1 Tử Phủ đồng cung | none | EXCLUSION / QUARANTINES | none (every chart) | HIGH (safety) | reason `WORDING_QUARANTINED` |
| B3-ADJ-v1-001 | #2 Tài Bạch Tử Vi | I2-B | ALTERNATIVE_CASE / WIDENS | `tu_vi` and any of `kinh_duong, da_la, hoa_tinh, linh_tinh, dia_khong, dia_kiep` | MEDIUM | `wordingStatus: NEEDS_UPDATE_NAMES_DIA_KHONG_DIA_KIEP` |
| B3-ADJ-v1-003 | #9 Nô Bộc Thiên Lương | 9B | ALTERNATIVE_CASE (ALTERNATIVE_OVERRIDES) / EXCLUDES | `thien_co` | LOW-MEDIUM | |
| B3-ADJ-v1-004 | #12 Huynh Đệ Tử Vi | 12B-host | EXCLUSION / EXCLUDES | any of the six sát | MEDIUM | `disclosureStatus: HOST_TAIL_EVALUATED_IN_PROFILE` |
| B3-ADJ-v1-005 | #13 Phu Thê Thiên Lương | 13B-host | EXCLUSION / EXCLUDES | any of the six sát | LOW | same |
| B3-ADJ-v1-006 | #14 Phu Thê Thiên Tướng | 14B-host | EXCLUSION / EXCLUDES | any of the six sát | LOW-MEDIUM | same; named reversal: the Liêm-only tail reading (114 -> 111, or 83 with -007) |
| B3-ADJ-v1-007 | #14 Phu Thê Thiên Tướng | 14V | ALTERNATIVE_CASE (ALTERNATIVE_OVERRIDES) / EXCLUDES | `vu_khuc` | LOW | |

Each entry is literally its scenario reading (condition, kind, precedence, source edition; tested). The six sát are Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp; Thiên Không is not included (B3-ADJ-v1-001, -016). The #14 Liêm Trinh clause is not evaluated and no brightness operand is used (B3-ADJ-v1-008, -018): the profile has no `brightness_in` leaf and no `liem_trinh` star.

**Validation** (`validateProvisionalProfile`, whole-profile fail-closed). The input is copied as bounded plain data first: getters are never invoked, and Proxies, class instances, symbols, holes, cycles and `__proto__` / `constructor` / `prototype` keys are rejected. Then exact keys at both levels; `profileId`, `version`, `status === 'PROVISIONAL_AI_BOARD'`; the authority statement; 1 to 32 entries; unique `B3-ADJ-v1-nnn` ids; a known, withheld claim; `sourceProfile` and `sourceEdition` equal to the claim's; `enabled` boolean. Kinds: EXCLUDES takes EXCLUSION or MANDATORY_CONDITION (precedence `null`) or ALTERNATIVE_CASE with a source-scoped `ALTERNATIVE_OVERRIDES`; WIDENS takes ALTERNATIVE_CASE with precedence `null`; OPTIONAL_INTENSIFIER, CONTEXTUAL_NOTE and SOURCE_AMBIGUITY are rejected (no notes, B3-ADJ-v1-015). Conditions are `and` / `or` / `not` over `star_present` / `star_absent` leaves with exactly `{op, target, starId}`, the claim's host palace as target and a catalog star id (no star names, zones, placeholders or brightness), at most 8 levels and 64 nodes. EXCLUDES entries are also checked with `validateQualifier`. QUARANTINES takes EXCLUSION with `readingId`, `precedence` and `condition` all `null`. `confidence` must be a board label (LOW .. HIGH, optional parenthesised note); `reversalConditions` non-empty; `wordingStatus` is `null` or `NEEDS_UPDATE_NAMES_DIA_KHONG_DIA_KIEP` and only on a WIDENS entry; `disclosureStatus` is `null` or `HOST_TAIL_EVALUATED_IN_PROFILE` and only on an EXCLUDES entry. An approval object, an `activation` key or any other extra key is a key error.

## 3. Evaluation

```js
evaluateProvisionalProfile(normalizedChart, { enabled: true, profile? })
// gate off:  { enabled: false, gate }                                     (frozen; nothing read)
// gate on:   { enabled: true, gate, profileId, version, status, ok, errors,
//              records: [{ claimId, defaultEligible, provisionalEligible, appliedDecisions, reasons,
//                          wordingStatus, disclosureStatus }] }                         (deep-frozen)
```

- **Gate.** Off unless `enabled` is an own data property exactly `true` (as `shadow.js`). Getters, inherited properties and Proxy options leave it off.
- **Default.** One unchanged `interpretChart` call; each claim's gate is read from its host palace statement (not the Thân overlay). `defaultEligible` is that gate. It is never changed and nothing is written back.
- **Profile.** `profile` absent: the committed profile (validated and frozen at import). `profile` present (any value, including `undefined`): validated; any problem makes `ok: false` and every claim `provisionalEligible: false` with reason `PROFILE_INVALID`.
- **Per claim** (enabled entries of that claim only; a claim without entries keeps its default):
  0. **QUARANTINES** (#1). Dominates: `provisionalEligible: false`, reason `WORDING_QUARANTINED`, on every chart (whatever the default); nothing else is evaluated for that claim. The default is unchanged.
  1. **WIDENS** (#2). Only when the runtime gate failed on the condition layer alone (every reason `conditions_not_met`): the alternative predicate is evaluated with `evaluateSemanticCondition`. MATCH makes the claim eligible (`<id>:WIDENED`); UNRESOLVED fails closed. A widening never removes a chart and never overrides a non-condition gate or `conditions_not_evaluated`.
  2. **EXCLUDES.** When the claim is (still) eligible, the entries go to `applyQualifiers('MATCH', ...)` as `inactive` qualifiers and only the hypothetical view is read: this is how the entries are ACTIVE inside this profile only. `EXCLUDED` withholds the claim (`<id>:EXCLUSION_EXCLUDES` / `<id>:ALTERNATIVE_CASE_EXCLUDES`); `UNRESOLVED` fails closed.
  3. `provisionalEligible` = the result, false on any fail-closed step (`PROVISIONAL_UNRESOLVED_FAIL_CLOSED`).
  4. **Flags** (only on a provisionally eligible record, `null` otherwise): `wordingStatus` from the WIDENS entry that gained the chart (#2 charts gained via I2-B: the wording must name both Địa Không and Địa Kiếp before it could ever be served; charts that fire by default are not flagged); `disclosureStatus` from an EXCLUDES entry whose host tail was evaluated and did not withhold the claim (#12, #13, #14 while -004 / -005 / -006 is on). A missing or malformed runtime gate gives `defaultEligible: null`, `provisionalEligible: false`, `LEGACY_GATE_UNAVAILABLE`.
- **Output** holds claim ids, decision ids and reason codes only: no birth input, chart payload, wording, section or locator.

`withEnabledDecisions(profile, ids)` returns a plain copy with exactly those decisions enabled (per-decision toggles for the report and tests).

## 4. Cohort report

`node scripts/provisionalProfileReport.mjs --write | --check` runs the fixed 1152-chart cohort with every decision on and with each decision on alone.

| Claim | Decisions | Default fires | Provisional fires | Gained | Lost | Reference |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| #1 | 020 | 2 | 0 | 0 | 2 | WORDING_QUARANTINED (1152 records) |
| #2 | 001 | 22 | 28 | 6 | 0 | I2-B (6 wording flags) |
| #9 | 003 | 92 | 74 | 0 | 18 | 9B |
| #12 | 004 | 88 | 45 | 0 | 43 | 12B-host |
| #13 | 005 | 96 | 56 | 0 | 40 | 13B-host |
| #14 | 006 + 007 | 114 | 56 | 0 | 58 | 14P-T losses (14B-host 62 alone, 14V 86 alone) |
| other 8 claims | none | unchanged | unchanged | 0 | 0 | |

Totals, reported separately: **baseline** 647 charts with at least one claim, 770 claim hits (the shadow parity baseline); **provisional** 532 charts, 615 claim hits; 6 gained, 161 lost; 157 disclosure flags (45 + 56 + 56).

Cross-checks (`--write` refuses and `--check` fails on any): default fires per claim and totals equal `shadow-parity-report.json`; cohort input hash and applicability output hash (`f6ba17c8…`) equal the shadow / diagnostics reports; each decision alone equals its `diagnostics-report.json` reading (fires, gained and lost tuple lists, no unresolved) and leaves every other claim unchanged; provisional fires equal the adjudication JSON `firesAfter` and the board record; #14 losses equal the union of the 14B-host and 14V losses and the 14P-T losses, with 56 fires = 14P-T `firesAfter` (14P-T itself also carries the Liêm clause, so its 15 Liêm co-host charts are UNRESOLVED there and fire here); #1 alone loses every baseline fire and every record carries `WORDING_QUARANTINED`; wording flags equal the #2 gains and disclosure flags equal the #12-#14 provisional fires; provisional claim hits equal the baseline plus the board deltas; profile entries equal the `implementInProvisionalProfile` decisions of the `FINAL_AI_BOARD_V1` record, each named reading, confidence and reversal.

## 5. Tests

`backend/test/provisionalProfile.test.mjs` (20): board record and profile shape (confidence, reversal, flags); literal scenario correspondence; #1 quarantine (I1-A witnesses, toggle restores the default); record flags; gate off touches nothing (Proxy chart, getter, inherited, Proxy options); default path byte-identical (`interpretChart`, `publicAnalysis`, the chart itself) with `defaultEligible` checked against an independent read of the runtime gate; result shape and no birth input (sentinel); for every decision and for #14 combined, at least two positive and two negative witnesses with expected values read from the adjudication JSON (removal witnesses fire by default; #2 gained witnesses go from false to true); per-decision toggles (all off equals default, each decision touches only its claim, locality, #14 decisions independent); 49 malformed profiles (plus an accessor `profile` option) fail closed with no getter invoked; unresolved conditions and unavailable runtime gates fail closed; import-graph isolation from `server.js`; committed report counts against the board record and the shadow baseline.

## 6. Limits

- Engineering cohort counts, not prevalence. A provisional fire is not a verified life event, and nothing here is shown to a user.
- The board record is final for v1 but remains an AI board record; any decision may be withdrawn by its entry.
- Registration: `fixtureClasses.test.mjs` requires every test file to be listed once in `docs/engineering/TEST_FIXTURES.md`; that line and the `runTests.mjs` entry are left to the integrator, so until then `npm run test:ci` fails only on that listing check.
- R-CO is not a global rule (B3-ADJ-v1-017): each entry is per claim and per source.
