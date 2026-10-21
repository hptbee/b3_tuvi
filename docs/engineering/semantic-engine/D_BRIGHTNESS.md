# D: source-scoped brightness foundation

**Status:** internal only, branch `claude/se-brightness` from `claude/reland-semantics-contract`. Nothing here changes `calculateTuVi`, `tuviRules.mjs`, `starStatus.json`, any claim, `RECORD_GRANTS`, eligibility, Tứ Hóa or calendar code. No profile is approved, so no claim qualifier can read a profile today. WQC is not used in place of W2. No restricted witness-source codes appear in code or data (letters M V Đ B H are grades). Han runs are at most 4 characters.

Design inputs: [brightness adjudication](../BRIGHTNESS_ADJUDICATION.md) (cell classes, the 9 W2 gaps, `INF-WQC-01`), [brightness profiles](../BRIGHTNESS_PROFILES.md), draft [profile schema](../brightness-profile.schema.json).

## 1. Files

| File | Role |
| --- | --- |
| `backend/src/knowledge/semantics/brightnessProfiles.js` | loader, validator, `lookupBrightness`, `brightnessResolver`, `evaluateBrightnessLeaf` |
| `backend/src/data/brightness-profiles/*.v1.json` | generated profile files (one version of one profile per file) |
| `backend/scripts/buildBrightnessProfiles.mjs` | generator; `--check` fails if any file differs from a fresh build or an unexpected file exists |
| `backend/test/brightnessProfiles.test.mjs` | tests (15) |

Regenerate with `node backend/scripts/buildBrightnessProfiles.mjs`; verify with `... --check`. The generator reads committed files only: `starStatus.json`, the wave-2 brightness matrix, `sources.json`, the committed WS2 excerpt and its index. Each profile records LF sha256 of its inputs in `source.provenance`, so a changed input makes `--check` fail until regenerated.

## 2. Profiles

| profileId | kind | cells | registered | approval |
| --- | --- | --- | --- | --- |
| `rt-engine-convention` | ENGINE_CONVENTION | 168 `ENGINE_CONVENTION` (14 major stars x 12 branches) | no (no source) | unapproved |
| `w2-iztro-juan2` | SOURCE_TABLE | 159 `DOCUMENTED`, 9 `UNRESOLVED` | yes: `iztro-juan2-2f00e2ab0c80` (computed from `sources.json`; that edition is not authenticated) | unapproved |
| `wqc-qing-ws2` | SOURCE_TABLE | 144 `DOCUMENTED`, 24 `INFERRED` (all Sun and Moon cells, `INF-WQC-01`) | no (`sourceId` and `editionId` null; proposed edition id recorded) | unapproved |

- **RT** is what `getStarStatus` serves today. Its approval is `unapproved` with a note: BRIGHTNESS_ADJUDICATION section 1 records no approval of any brightness table, and this profile IS the default engine output. It is never a fallback. Only the 14 major stars are included (the runtime table also holds minor-star rows; they are not in scope).
- **W2** gaps: 7 `UNMARKED_IN_SOURCE`, 1 `OVERLAY_ONLY`, 1 `NOT_LISTED`. The 111 long-form cells (for example printed 旺地) keep the printed label as `grade` and `rawLabel`, carry the folded value as `foldedGrade` (旺) and name `inferenceIds: [INF-W2-FOLD-01]`; the other 48 short-form cells carry no fold. The fold list is part of the versioned content (`normalisation.gradeFolds`). The folded grade is served only when an approval covers `INF-W2-FOLD-01`, so approving W2 does not silently approve the fold, and the raw-label-only reading (Q-BR-04 option B) is expressible (section 4). The 閑 overlay is stored per cell as `overlay`, never as a grade. Labels 利 and 利益 stay distinct, as the fold rule does not join them.
- **WQC** is re-derived from the committed excerpt (range hash checked against the excerpt index) and must equal the matrix WQC column on all 168 cells, or the build fails. It stays unregistered and unapproved; Q-BR-03 is still an owner decision.

## 3. Profile format (refines the draft schema)

`schemaVersion brightness-profile/v1`. Keys: `profileId`, `version`, `kind`, `source {sourceId, editionId, registered, label, provenance[]}`, `approval {status: approved|unapproved, ref|null, decisionRef|null, reviewers[], version|null, contentSha256|null, covers[], note?}`, `gradeVocabulary`, `normalisation`, `starIdentity?`, `inferences?`, `cells[starId][1..12]`, `contentSha256`.

Differences from the draft schema, all deliberate:

| Draft | Here | Why |
| --- | --- | --- |
| `tableId`, `tableVersion` | `profileId`, `version` | the names used by lookup and the resolver |
| `status` DRAFT/OWNER_APPROVED/WITHDRAWN + `approvals[]` | `approval {status, ref, covers}` | one current approval record. Approved: `ref`, `decisionRef` (Q-BR-nn), at least 2 distinct `reviewers` (the shape of CLAIM_SEMANTICS_CONTRACT 4.3), and `version` plus `contentSha256` equal to the profile's. Unapproved: all of those empty |
| five cell classes | cell `status`: `DOCUMENTED`, `INFERRED`, `ENGINE_CONVENTION`, `UNRESOLVED` | `HUMAN_APPROVED_CONVENTION` is empty everywhere; approval is profile-level, not a cell class |
| `gaps[]` | the `UNRESOLVED` cell carries `reason` (same enum) | one place, cannot disagree |
| `profile {sourceId, editionId, schoolId}` | `source {...}` with `registered` | `schoolId` is out of scope here; registration is computed from `sources.json` |
| `contentSha256` over content incl. approvals | over content excluding `approval` | recording an approval does not change the content hash |

Validation rules enforced by `validateBrightnessProfile` (and by the loader): exactly branches 1..12 per star; grades are members of `gradeVocabulary`; `UNRESOLVED` has null grade and a reason; `INFERRED` names inference ids that exist; `ENGINE_CONVENTION` cells only in an ENGINE_CONVENTION profile; `foldedGrade` only on a `DOCUMENTED` cell whose `grade` equals `rawLabel` and that names a defined fold inference; an approved profile needs the full approval shape above; a registered source needs ids; no restricted witness-code text; no Han run longer than 4 characters (unified, compatibility and supplementary-plane ideographs); the content hash matches.

## 4. Lookup and resolver

`lookupBrightness({profileId, starId, branch, version?}, {profiles}) -> {status, grade, profile:{id, version, kind, registered, approval}, reasons[], diagnosticGrade?, diagnosticStatus?}`. `branch` is an integer 1..12 (1 = Tí, as in `chartFacts` `branchId`) or its canonical decimal text; `"01"`, `"1.0"` and similar are `INVALID_BRANCH`. `profiles` is an object keyed by profileId (a Map or array also works); `loadBrightnessProfiles()` returns that object.

| Situation | status | reasons |
| --- | --- | --- |
| unknown profile | UNRESOLVED | `PROFILE_NOT_FOUND` |
| unapproved profile | UNRESOLVED, plus `diagnosticGrade` and `diagnosticStatus` | `PROFILE_NOT_APPROVED` |
| approval whose `version` or `contentSha256` differs from the profile (hash recomputed from the content) | UNRESOLVED, plus diagnostics | `APPROVAL_STALE` |
| SOURCE_TABLE with unregistered edition | UNRESOLVED, plus diagnostics | `EDITION_NOT_REGISTERED` (added to the above when both apply) |
| clause `expected {sourceId, editionId}` differs from the profile's (or is malformed) | UNRESOLVED, no diagnostics | `PROFILE_MISMATCH` |
| folded W2 cell, approval does not cover `INF-W2-FOLD-01` | UNRESOLVED, plus `diagnosticGrade` (folded), `diagnosticRawLabel` | `FOLD_NOT_APPROVED` |
| folded W2 cell, fold covered | `DOCUMENTED`, grade = `foldedGrade` | `FOLD_APPLIED` |
| folded W2 cell with `useRawLabel: true`, profile otherwise usable | `DOCUMENTED`, grade = printed label | `RAW_LABEL` |
| `UNRESOLVED` cell | UNRESOLVED, grade null | `CELL_UNRESOLVED` and the gap reason |
| `INFERRED` cell, approved and registered profile | `INFERRED`, never `DOCUMENTED` | `CELL_INFERRED` |
| `DOCUMENTED` / `ENGINE_CONVENTION` cell, approved profile | the cell status and grade | none |
| caller-supplied profile that lacks the structure lookup relies on (approved without the full approval object, missing or malformed cell, bad `kind`) | UNRESOLVED, no diagnostics | `PROFILE_INVALID` (never a TypeError) |
| bad branch, unknown star, version mismatch | UNRESOLVED | `INVALID_BRANCH`, `STAR_NOT_IN_PROFILE`, `PROFILE_VERSION_MISMATCH` |

There is no fallback: a lookup reads only the named profile, and a gap in one profile is never filled from another. Grade vocabularies are not crosswalked.

`describeBrightnessCell({profileId, starId, branch}, {profiles}) -> {starId, branch, status, folded, inferenceIds, gapReason} | null` reports what one profile records at one cell, for dependency reports. It never returns a grade, and approval does not change its answer. It returns `null` for an unknown or unusable profile, star, branch or cell. Whether a cell may be served is decided by `lookupBrightness` alone. [H_SHADOW_RELATIONS](H_SHADOW_RELATIONS.md) uses it to list the W2 cells behind the four Liêm-clause readings: Liêm Trinh and Thiên Tướng at Tí and Ngọ, all `DOCUMENTED` folded labels needing `INF-W2-FOLD-01`. Those readings stay `UNRESOLVED` while W2 is unapproved.

`lookupBrightness` takes an optional `expected` (`{sourceId, editionId}` of the clause) and `useRawLabel`. `brightnessResolver(profileId, {profiles, expected?})` returns `resolver(leaf, facts, {expected}?)` for a leaf `{op: 'brightness_in', target?, star, grades[]}`. `star` is an engine starId; `target`, if given, is a palace `functionId` that must hold the star. `facts` must be a snapshot made by `adaptChartFacts`; the resolver reads it through `normalizedFacts`, the same gate `condition.js` applies, so a forged, deserialized, spread-copied or hand-built object that merely looks like facts is `INSUFFICIENT_FACTS` and can never `MATCH` (or `NO_MATCH`). The star's branch is the palace `branchId`. The leaf must have exactly the keys `op`, `star`, `grades` and optionally `target`; any other key is `INVALID_LEAF`. Result: `MATCH` if the looked-up grade is in `grades`, `NO_MATCH` if not, or if the star is not in the target palace, and `UNRESOLVED` for: an invalid leaf, unusable facts, an unknown, unapproved or stale-approved profile (always, so the engine convention can never satisfy a condition), a clause/profile mismatch (a W2 clause can never read WQC or the engine convention), an unregistered edition, a folded cell whose fold is not approved, an unresolved cell, or an `INFERRED` cell whose inference ids are not all in `approval.covers`. `evaluateBrightnessLeaf` returns the same result with the lookup and reasons for traceability.

## 5. Tests

`node --test backend/test/brightnessProfiles.test.mjs`: the RT profile equals `starStatus.json` read directly on 168 cells and equals the brightness `calculateTuVi` writes on 36 real charts (504 palace stars); counts per profile; W2 gap list and WQC inferred rows; `--check` and generator byte equality; validator negative cases; the lookup table above; no cross-profile fallback; the resolver on real charts and on W2/WQC variants; and `tuviRules.mjs` and `starStatus.json` unchanged, asserted always by pinned LF sha256 values taken from `origin/main` (no git ref needed, so shallow CI checkouts are covered); fold, stale-approval, clause-mismatch and approval-shape cases; literal per-profile grade samples typed from the sources (so a generator transcription error is caught); forged-facts, malformed-profile, leaf-key and branch-text cases; `describeBrightnessCell` on the Liêm/Tướng co-host cells, a short-form cell, a gap, an INFERRED and an ENGINE_CONVENTION cell, with approval-invariance and the null cases; and an import-graph walk from `backend/server.js` showing neither the profiles module nor the generator is reachable. Approved profiles in tests are synthetic fixtures built in memory.

For `backend/scripts/runTests.mjs` (not edited here), add to `unitTests`: `'test/brightnessProfiles.test.mjs'`. Add to `docs/engineering/TEST_FIXTURES.md` a line for `brightnessProfiles.test.mjs` (internal brightness profiles, no fixtures).

## 6. Limits

- All cells are AI reads recorded in the wave-2 matrix (WQC cells re-derived by script); no human verified any cell.
- Nothing activates a brightness qualifier on any claim; the resolver is not wired into the condition evaluator, which still rejects `brightness`.
- Approving a profile later means editing its `approval` (with a `ref` to a recorded decision) and, for `INFERRED` cells, listing the covered inference ids. That is an owner decision (Q-BR-02 to Q-BR-05), not made here.
