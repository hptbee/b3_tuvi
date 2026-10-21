# I. Semantic hardening V2 (SHADOW-D01, D02, D03)

Status: internal robustness fix. No source decision, no approval, no claim, eligibility, pipeline, route or `RECORD_GRANTS` change. Findings and reproductions: [CLAUDE_HANDOFF](../quality/semantic-shadow-validation/CLAUDE_HANDOFF.md), [desired-contract-findings.json](../quality/semantic-shadow-validation/desired-contract-findings.json); `node backend/test/fixtures/semanticShadowFindings.mjs` now exits 0 (was 1). Tests: `backend/test/semanticHardeningV2.test.mjs`.

## Contract

Every caller-supplied object that a semantic module validates is first copied once into **bounded plain data**, and nothing afterwards reads the caller's object. The copy (`semantics/plainSnapshot.js`; `qualifiers.js` already had the same rule) accepts `null`, booleans, finite numbers, strings, plain objects and dense `Array.prototype` arrays whose own properties are enumerable data properties. It rejects accessors, Proxies (`util.types.isProxy`), symbols, sparse arrays (holes), cycles, class instances, `__proto__`/`constructor`/`prototype` keys and anything over a node, depth, key-count or string limit. The limits are checked before a container is enumerated, so the cost is independent of the input; the walk recurses only to the depth limit. A rejection is a structured result, never a thrown `RangeError` and never a caller getter executing.

| Module | Input copied | Limits (nodes / depth) | Rejection |
| --- | --- | --- | --- |
| `diagnostics.js` `validateScenario` / `runClaimDiagnostics` | the whole scenario document, before operator discovery (`treeOps` is now iterative) | 65536 / 48 (files are ~600-900 / ~10; the condition engine's own 64-node, depth-8 limit still applies later) | `validateScenario` -> `{ ok: false, errors: ['scenario must be bounded plain data ...'] }`; `runClaimDiagnostics` -> `ok: false`, `errors: ['INVALID_SCENARIO', ...]` |
| `brightnessProfiles.js` | the named profile (and its approval), the clause `expected`; `query` and `options` are read as own data properties | 20000 / 16 | `lookupBrightness` / `evaluateBrightnessLeaf` -> `UNRESOLVED` / `PROFILE_INVALID`; `describeBrightnessCell` -> `null`; `validateBrightnessProfile` / `approvalErrors` -> error strings |
| `contradictionDiagnostics.js` | each declaration (4096 / 8), a proposed-relations document (65536 / 8); options, claim records and firings are read as own data properties | | `validateRelationDeclaration` -> `{ ok: false, errors: [{ code: 'not_plain_data', path: '' }] }`; `validateProposedRelations` -> `not_plain_data` at `$`; `diagnoseCoFiring` keeps its documented `TypeError` for an invalid declaration (so it is never active) |
| `qualifiers.js` | unchanged (already snapshot-based; sparse and accessor reviewers rejected, covered by the new tests) | 8192 / 32 | `INVALID_QUALIFIER` |

## D01 - scenario validation

`validateScenario` previously ran a recursive `treeOps` over `condition` and each qualifier `condition` before any resource guard, so a JSON-deep condition (10,000 nested `not` nodes) raised `RangeError`. The document is now snapshotted first (iterative operator discovery afterwards); a deep, oversized, cyclic, accessor or Proxy scenario is `INVALID_SCENARIO`. The scenario map, scenario entry and `options` are read through own data descriptors only. `runClaimDiagnostics` evaluates the validated snapshot, never the live object. A valid but over-engine-limit tree (for example 20 nested `not`) still validates and is `UNRESOLVED` (`TREE_LIMIT`) exactly as before.

## D02 - brightness profile accessors

`approvalErrors`, `validateBrightnessProfile`, `profileContentSha256`, `lookupBrightness`, `describeBrightnessCell` and `evaluateBrightnessLeaf` no longer read a caller profile or approval directly. Profile containers (object, `Map`, array) are read by own data descriptor; an accessor entry, Proxy container or unreadable profile is `PROFILE_INVALID` (never `PROFILE_NOT_FOUND`-then-fallback: there is still no fallback to another profile). Edition (`expected`), version, content-hash and `registered` checks are unchanged and run on the snapshot.

One compatibility rule: a **cycle or an over-deep subtree** inside a profile is cut and flagged `truncated` instead of failing the copy, so the long-standing behaviour "an unhashable profile is never current: `APPROVAL_STALE`, no throw" and the validator message `profile must be acyclic plain JSON data` are preserved (pinned by `semanticHardening`). A truncated snapshot can never match an approval hash.

A `brightness_in` leaf passed directly to `evaluateBrightnessLeaf` keeps its documented field-by-field check (`semanticHardening` pins that a plain getter on a leaf yields plain data); leaves from the condition engine are already `copyData` snapshots. This is the one caller-object read left in the brightness module and is out of the D02 scope (profile/approval).

## D03 - sparse reviewer arrays

`['ONLY-ONE']` with `length = 2` skipped the hole in `every` and put `undefined` into the distinctness set. Snapshotting rejects every sparse array at its source, and the brightness approval check additionally validates each index (`denseEvery`: own element, non-empty string) before count and distinctness. A relation declaration with a sparse `reviewers`, `claims`, `evidenceRefs` or `evidenceTuple` is `not_plain_data`. The JSON `null` control still rejects (`bad_reviewers` / `PROFILE_INVALID`).

## Intentional contract change (one existing assertion)

`semanticHardening.test.mjs` previously asserted that a getter-backed `evidenceRefs` on a relation declaration was *read* and the declaration accepted. That is the behaviour this hardening removes (the getter is caller code); the assertion now expects `not_plain_data` and a `TypeError` from `diagnoseCoFiring` (inactive declaration, so no effect either way). No other existing assertion changed.

## Evidence of no behaviour change on valid input

All pre-existing semantic tests pass unchanged apart from the assertion above. Cohort applicability output sha256 `f6ba17c85af1dae369ca8beed70ed9e770e685e0cc33eefd786e2af026052ccb` is unchanged; `shadowParityReport`, `semanticDiagnosticsReport`, `claimTraceability`, `decisionQueue` and `buildBrightnessProfiles` pass `--check`.

## Residual scope

`diagnoseCoFiring` still throws `TypeError`/`RangeError` for caller *type* errors (non-array firings, missing `knownClaimIds`, more than `MAX_FIRINGS`), as documented. `contradictionDiagnostics.js` stays import-free (its test pins that), so it carries a private copy of the helpers and detects Proxies via `process.getBuiltinModule('node:util')` (Node 22.3+, the CI version); without it the copy still reads descriptors only inside a `try/catch`.
