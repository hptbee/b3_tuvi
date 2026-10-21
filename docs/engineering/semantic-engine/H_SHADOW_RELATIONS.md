# H: shadow relations and brightness dependencies

**Status:** internal engineering infrastructure on branch `claude/shadow-relations` (from `origin/main` `9d3e1e4`), 2026-10-21. This is AI work by model `claude-opus-5-5`. It is not a Source Review score, an owner or panel decision, a c9 case, human or expert verification, an approval or a release. It does not change:

- any claim, decision record, legacy eligibility, `RECORD_GRANTS` or claim;
- `pipeline.js`, `synthesis.js`, `wholeChart.js`, `publicAnalysis` or any route.

No relation is declared or activated. No brightness profile is approved, and WQC is never read in place of W2. The 1152-chart cohort is unchanged: 14 claims, 647 charts with a claim, 770 hits.

Inputs:

- [C_CONTRADICTION](C_CONTRADICTION.md): relation states and `diagnoseCoFiring`.
- [D_BRIGHTNESS](D_BRIGHTNESS.md): profiles and lookup.
- [F_DIAGNOSTICS](F_DIAGNOSTICS.md): scenario readings.
- [CLAIM_SEMANTICS_CONTRACT](../CLAIM_SEMANTICS_CONTRACT.md) §0, §4 and §7.
- [CONTRADICTION_FRAMEWORK](../CONTRADICTION_FRAMEWORK.md) §3.1.
- [BRIGHTNESS_ADJUDICATION](../BRIGHTNESS_ADJUDICATION.md) Q-BR-04.

## 1. Files

| File | Role |
| --- | --- |
| `backend/src/knowledge/semantics/shadowRelations.js` | `relationShadowForChart`, `brightnessDependencies`, `coHostBranches`, `MAJOR_STAR_LAYOUTS`. It is pure: no file access, no module state, and it never mutates its inputs. Nothing under `backend/src` imports it (tested). |
| `backend/test/shadowRelations.test.mjs` | Tests (7): the state table, the cohort, brightness dependencies, profile isolation, byte-identical pipeline output, and not-wired. |

Related changes: `contradictionDiagnostics.js` gains the `SOURCE_PROFILE_DISAGREEMENT` state and the `knownProfiles` option (C_CONTRADICTION §2). `brightnessProfiles.js` gains `describeBrightnessCell` (D_BRIGHTNESS §4).

## 2. The five relation states

| State | Where it comes from | Can it be active? |
| --- | --- | --- |
| `COMPLEMENTARY` | A declaration only | No |
| `DISTINCT_CONTEXT` | Structure (a cross-palace pair, contract C19) or a declaration | No |
| `UNRESOLVED` | Structure (a same-palace, same-profile pair) or a declaration | No |
| `SOURCE_PROFILE_DISAGREEMENT` | Structure (a same-palace pair whose two known profiles differ, contract §0 and §4.4) or a declaration with two different `claimProfiles` | **Never**, even when approved-shaped. It is settled by profile selection. |
| `APPROVED_CONTRADICTION` | An approved declaration only | Only an approved, in-profile, same-palace declaration with a full approval (owner decision, two reviewers, c9 tuple). None exists. |

## 3. `relationShadowForChart(firingClaimIds, { claims, declarations, profiles })`

The arguments:

- `firingClaimIds` are claim ids, or `{ claimId, palace }` entries. More than `MAX_FIRINGS` (64) throws a `RangeError`.
- `claims` are the claim records. They are required, and they define which ids are known, each claim's palace and its `sourceProfile`.
- `declarations` are relation declarations. They are validated, and invalid input throws.
- `profiles` (optional) lists the source profiles that count as known. A claim of any other profile is unverified, so its pair is never called cross-profile.

The function returns one record per co-firing pair, sorted by pair:

```
{ pair, sharedPalaces, sourceProfiles, structuralState, declarationId, declaredState, declaredActivation, activeEffect, reasons }
```

- `structuralState` comes from structure and profile only, and never declares anything:
  - a cross-palace pair is `DISTINCT_CONTEXT`;
  - a same-palace pair with two known, different profiles is `SOURCE_PROFILE_DISAGREEMENT`, with the reason `cross_profile_same_palace_resolved_by_profile_selection`;
  - any other same-palace pair is `UNRESOLVED`. If a profile is unknown, the reason `source_profile_unknown_structure_only` is added.
- `declaredState`, `declaredActivation`, `activeEffect` and the remaining `reasons` come from `diagnoseCoFiring`, unchanged.

The output holds claim ids, palace ids and profile ids, and no birth input.

**Cohort result (1152 charts, `PROPOSED.declarations`).** There are 123 pair records: 2 `UNRESOLVED` (the C1 pair, declared `COMPLEMENTARY`, inactive) and 121 `DISTINCT_CONTEXT`. None is `SOURCE_PROFILE_DISAGREEMENT`, which agrees with contract §7 (count 0: #1 is the only `tan-bien` claim, and no Juan2 claim targets Mệnh). `activeEffect` is `NONE` on every record.

## 4. `brightnessDependencies(scenarioDocs, { profiles })`

The function looks at every representable scenario reading that has a `brightness_in` leaf. For each one it lists the cells of its single named profile that can decide the reading, and reports whether those cells could be served.

The arguments:

- `scenarioDocs` is the scenario documents, as an array or as an object keyed by claimId (the `loadScenarios` output).
- `profiles` is the `loadBrightnessProfiles` output. It is never loaded here.

Only the reading's own profile is read. Each lookup is bound to the claim's `sourceEdition`, so a profile of another edition (WQC, the engine convention) is `PROFILE_MISMATCH`, and a missing profile is `PROFILE_NOT_FOUND`. There is no fallback.

**Cells touched.** A cell is the leaf's star at a branch where every major star the reading requires in the leaf's target palace can sit together. The required stars are:

- the leaf star;
- the positive host leaves (`star_present`, `host_stars`) of the enclosing `and`;
- the positive host leaves of the reading condition. A base `NO_MATCH` is `NOT_APPLICABLE` whatever the qualifiers say, so these count.

`MAJOR_STAR_LAYOUTS` holds the 12 major-star layouts, one per Tử Vi branch. They are built from the same ring seeds and offsets that `calculateTuVi` uses. The test checks every cohort chart against one of these rows.

**Record fields.** Each record holds:

- `claimId`, `readingId`, `sourceProfile`, `profileId` and `edition`;
- `profile`: `{ version, kind, registered, editionMatches, approval: { status, decisionRef, covers } }`;
- `leaves`: `scope`, `pointer`, `starId`, `target`, `grades`, `requiredHostStars` and `branches`;
- `cells`: `starId`, `branch`, `status`, `folded`, `inferenceIds`, `gapReason`, `served` and `lookupReasons`;
- `shadowStatus` and `reasons`.

`shadowStatus` is `RESOLVABLE` only when every touched cell would be served. That needs an approved, current and registered profile of the claim's edition, with every fold and inference covered. Otherwise it is `UNRESOLVED`. Scenario witnesses are never copied into the output.

**Result.** Exactly four readings depend on brightness, all on claim #14 (`interp-quanshu-phu-the-thien-tuong-host`) and all on `w2-iztro-juan2`. That profile is edition `iztro-juan2-2f00e2ab0c80`, registered and unapproved.

| Reading | Leaf star | Cells (star × branch) | Cell status | Shadow status |
| --- | --- | --- | --- | --- |
| 14L | Liêm Trinh | `liem_trinh` × 1 (Tí), 7 (Ngọ) | DOCUMENTED, folded, `INF-W2-FOLD-01` | UNRESOLVED (`PROFILE_NOT_APPROVED`) |
| 14T | Thiên Tướng | `thien_tuong` × 1, 7 | DOCUMENTED, folded, `INF-W2-FOLD-01` | UNRESOLVED (`PROFILE_NOT_APPROVED`) |
| 14P-T | Thiên Tướng | `thien_tuong` × 1, 7 | DOCUMENTED, folded, `INF-W2-FOLD-01` | UNRESOLVED (`PROFILE_NOT_APPROVED`) |
| 14P-L | Liêm Trinh | `liem_trinh` × 1, 7 | DOCUMENTED, folded, `INF-W2-FOLD-01` | UNRESOLVED (`PROFILE_NOT_APPROVED`) |

Tí and Ngọ are the only branches where Liêm Trinh and Thiên Tướng share a palace. On the cohort, Phu Thê holds both on 6 charts at Tí and 12 at Ngọ, which matches BRIGHTNESS_ADJUDICATION's 18 co-host hits. These four cells are what Q-BR-04 would have to approve, together with the fold `INF-W2-FOLD-01`. None of them is among the 9 W2 gaps, so the WQC gap-substitution question (Q-BR-03) does not reach these readings.

**Non-vacuity check.** This uses an in-memory fixture approval of W2, labelled synthetic and never written. With the fold covered, all four readings are `RESOLVABLE`. Without it, they stay `UNRESOLVED` (`FOLD_NOT_APPROVED`).

## 5. Tests

Run `cd backend && node --test test/shadowRelations.test.mjs`. It covers:

- The state table: every declared state × activation, the structural states, and SOURCE_PROFILE_DISAGREEMENT never active (approved-shaped, from either profile). Approved contradictions across palaces or across profiles stay NONE.
- Determinism, input order and duplicates, deep-frozen inputs, the `MAX_FIRINGS` bound (64 accepted, 65 throws) and fail-closed input errors.
- The cohort: 1152 charts, 647 / 770, `activeEffect` NONE on all 123 records, structural counts as in §3, no birth input in any record, each chart's major-star layout found in `MAJOR_STAR_LAYOUTS`, and Liêm co-host counts {Tí 6, Ngọ 12}.
- The brightness report as in §4, with array and object input agreeing on frozen inputs.
- Profile isolation:
  - a `Proxy` on the profile map shows only `w2-iztro-juan2` is ever touched, and the map is never enumerated;
  - with W2 absent and WQC present, the result is `PROFILE_NOT_FOUND` and UNRESOLVED;
  - a reading pointed at an approved WQC fixture is `PROFILE_MISMATCH` and UNRESOLVED;
  - the synthetic W2 approval check from §4.
- Two child processes hash `interpretChart` (internal and default), `synthesize` and `publicAnalysis` over the cohort, without and with both reports run. The hashes are equal.
- No file under `backend/src` names the module or its version strings.

## 6. Registration (not edited here)

- `backend/scripts/runTests.mjs`: add `'test/shadowRelations.test.mjs'` to `unitTests`.
- `docs/engineering/TEST_FIXTURES.md`: add a `shadowRelations.test.mjs` row for internal shadow relation and brightness dependency reports. Its fixtures are the 1152-chart cohort from `interpretationApplicability.mjs`, the committed scenarios and profiles, and synthetic in-memory approvals.

## 7. Not done (owner or Lead)

- Wiring any shadow record or `shadowStatus` into eligibility, the pipeline or a public surface.
- Approving W2 or its fold (Q-BR-04), registering WQC (Q-BR-03), or declaring any relation. These need the CONTRADICTION_FRAMEWORK §3.3 path.
- An edge type for claim × formation targets. That includes C17 and C18, which would become SOURCE_PROFILE_DISAGREEMENT candidates only if an interpretation were attached to the formation.
