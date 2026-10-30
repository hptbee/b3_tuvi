# D-1/D-6 implementation spec: source-bound brightness evaluator (infrastructure only)

| Field | Value |
| --- | --- |
| Status | Ready for implementation. **Infrastructure only.** Changes no chart output and adopts no convention. |
| Decision record | [OD_D1_D6_BRIGHTNESS_DECISION](../planning/OD_D1_D6_BRIGHTNESS_DECISION.md): `OWNER_ADOPTION_REQUIRED`, nothing adopted |
| Research basis | [v3-d1-d6-brightness-authority](../knowledge/research/v3-d1-d6-brightness-authority/README.md), in particular its [ENGINEERING_HANDOFF](../knowledge/research/v3-d1-d6-brightness-authority/ENGINEERING_HANDOFF.md) |
| Existing module reused (read-only) | `backend/src/knowledge/semantics/brightnessProfiles.js` (loader, schema validator, approval and hash checks, `lookupBrightness`) |
| Implementer | A Sonnet coding agent. Follow this file exactly. If a step cannot be done as written, stop and report; do not improvise. |
| Author | Agent A (Claude, `claude-opus-5-5`, self-reported) |

## 1. Scope and hard limits

**Build:** a pure, deterministic, source-bound brightness evaluator in **new files only**, with every clause binding set to `adopted: false`, and two new test files.

**Never edit** (any edit is a spec violation):
- `backend/src/data/**`, including `starStatus.json` and `backend/src/data/brightness-profiles/*.json`;
- `backend/src/engine/tuviRules.mjs`, `backend/src/engine/schoolProfile.js`;
- `backend/src/knowledge/semantics/brightnessProfiles.js` and every other existing file under `backend/src/knowledge/semantics/`, including `interpretationV3/**`;
- Tứ Hóa files, release-governance files, `docs/knowledge/**`, `scripts/research/frozen-research-manifest.json`, `docs/engineering/meta/DOCUMENTATION_INVENTORY.json`, `docs/planning/CURRENT_STATUS.md`, `docs/planning/MASTER_ROADMAP.md`.

**One exception, needs the caller's explicit OK first:** registering the two new tests in `backend/scripts/runTests.mjs` (§8). Without it, `npm test` does not run them.

**Stays unchanged:**
- `starStatus.json`, `tuviRules.mjs`, `schoolProfile.js` and every chart output.
- The V3 runtime keeps `chartRef.brightnessProfile === null`, and brightness leaves keep evaluating `UNRESOLVED` (`BRIGHTNESS_UNAPPROVED:D-1`).

Wiring the evaluator into any runtime path is a separate, owner-gated step (§9).

**Why the directory is under `semantics/`.** The brief allowed `backend/src/knowledge/brightness/`. However, `backend/test/backendHardening.test.mjs` fails if any file outside `knowledge/semantics/` imports from `semantics/`, and the new module must reuse `semantics/brightnessProfiles.js` rather than duplicate its approval and hash logic. The new directory is therefore `backend/src/knowledge/semantics/sourceBrightness/`. It is new, it is not under `interpretationV3/`, and the same guard keeps it unreachable from served code. (`ENGINEERING_DECISION`)

## 2. Files

| Path | Kind |
| --- | --- |
| `backend/src/knowledge/semantics/sourceBrightness/bindings.js` | New. Frozen proposed clause bindings. |
| `backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js` | New. Validator, loader, binding resolver, cell description, letter decoding, evaluator. |
| `backend/test/brightnessSourceProfile.test.mjs` | New. Behaviour and the full 14 × 12 matrix. |
| `backend/test/brightnessSourceProfileIsolation.test.mjs` | New. No importers, no forbidden reads, chart output parity. |

Allowed imports, exactly:
- `bindings.js`: none.
- `sourceBrightness.js`:
  - `node:crypto`, `node:fs`, `node:path`, `node:url` (if needed);
  - `'../brightnessProfiles.js'`: `loadBrightnessProfiles`, `validateBrightnessProfile`, `lookupBrightness`, `profileContentSha256`, `approvalErrors`, `DEFAULT_PROFILE_DIR`;
  - `'./bindings.js'`.

Nothing else. In particular, never import `starStatus.json`, `tuviRules.mjs`, `schoolProfile.js` or `chartFacts.js`.

Style: ESM, 4-space indent, no new dependencies, a header comment saying "Internal only; not wired; see docs/engineering/D1_D6_IMPLEMENTATION_SPEC.md".

## 3. `bindings.js`

```js
export const BINDING_DECISION_REF = 'OD-D1-D6';
export const PROPOSED_CLAUSE_BINDINGS = Object.freeze([
    Object.freeze({
        clauseSource: 'J2',
        sourceId: 'ziwei-quanshu-iztro-transcription',
        editionId: 'iztro-juan2-2f00e2ab0c80',
        profileId: 'w2-iztro-juan2',
        profileVersion: 1,
        profileContentSha256: 'f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555',
        decisionRef: 'OD-D1-D6',
        adopted: false
    })
]);
```

- `adopted: false` is mandatory. Setting it to `true` is the owner-gated step; a test pins it to `false` (T18).
- No entry exists for T1, WQC, W1C or any other source. Those are `PROFILE_NOT_BOUND`.
- `clauseSource` is compared with the binding key exactly (case-sensitive, no trimming). `J2` is the key used by the frozen packet records; a compiled unit does not carry it (see §9 for how the wiring derives it from `binding.sources`).

## 4. `sourceBrightness.js`: constants

```js
export const SOURCE_BRIGHTNESS_VERSION = 'b3-source-brightness/1';
export const MAJOR_STAR_IDS = Object.freeze(['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
    'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan']);
export const LEAF_RESULTS = Object.freeze(['MATCH', 'NO_MATCH', 'UNRESOLVED', 'CONTESTED']);
export const CELL_OUTCOMES = Object.freeze(['DOCUMENTED', 'INFERRED', 'UNKNOWN', 'CONTESTED']);
export const KNOWN_OVERLAYS = Object.freeze(['閑']);
// Labels no source equates or distinguishes; a condition naming one never decides at a seat carrying another (OD R14).
export const PENDING_LABEL_GROUPS = Object.freeze([Object.freeze(['利', '利益'])]);
// Authoring convention of the frozen M3 Wave 1a/1b packets (research ENGINEERING_HANDOFF §2). Not a grade crosswalk.
export const WAVE1_LETTER_WORDS = Object.freeze({ M: '廟', V: '旺', 'Đ': '得地', B: '平和', H: '陷' });
export const OVERLAY_CANDIDATE_WORDS = Object.freeze(['陷', '閑']); // plus the printed grade; Q-BR-01 part A readings A1–A4
```

### 4.1 Reason codes (exact strings; export as a frozen `REASONS` object whose keys equal values)

| Code | Stage | Meaning |
| --- | --- | --- |
| `INVALID_CONDITION` | input | Query or condition object malformed |
| `UNSUPPORTED_LEAF_ENCODING` | input | Letters other than one of `M V Đ B H` or exactly the set `{V, Đ, B, H}` |
| `BINDING_INVALID` | binding | The bindings list fails validation (§5.3) |
| `PROFILE_NOT_BOUND` | binding | No binding for this `clauseSource` |
| `BINDING_NOT_ADOPTED` | binding | Binding exists with `adopted: false` |
| `PROFILE_NOT_FOUND` | profile | Bound `profileId` absent from the profiles map |
| `PROFILE_INVALID` | profile | Fails `validateSourceProfile` |
| `PROFILE_NOT_SOURCE_TABLE` | profile | `kind` is `ENGINE_CONVENTION` |
| `PROFILE_VERSION_MISMATCH` | profile | `profile.version !== binding.profileVersion` |
| `PROFILE_HASH_MISMATCH` | profile | `profile.contentSha256 !== binding.profileContentSha256` |
| `PROFILE_MISMATCH` | profile | Profile source or edition differ from the binding |
| `PROFILE_NOT_APPROVED`, `APPROVAL_STALE`, `EDITION_NOT_REGISTERED` | approval | Same meaning as in `brightnessProfiles.js` |
| `FOLD_NOT_APPROVED` | approval | The profile has a folded cell and the approval does not cover every fold inference id. This is checked profile-wide, so it also applies at unfolded cells. |
| `INFERENCE_NOT_APPROVED` | cell | An `INFERRED` cell whose inference ids the approval does not cover |
| `STAR_NOT_IN_PROFILE` | input | `starId` not in `MAJOR_STAR_IDS` or not in the profile |
| `BRANCH_UNKNOWN` | input | `branch` is `null` or `undefined` (the host's branch is not computed) |
| `INVALID_BRANCH` | input | `branch` is not an integer 1..12 (no string coercion) |
| `WORD_PENDING_QBR01A` | word | The condition names 閑 |
| `WORD_NOT_IN_PROFILE_VOCABULARY` | word | A word is not in the profile's word space (§6.2) |
| `WORD_HAS_NO_SEAT_IN_OWN_TABLE` | word | A condition word has no graded seat in the star's row. The word is unknown, never false (§6.4 step 7). |
| `CELL_UNKNOWN` | cell | Cell ungraded. Always followed by the gap reason, e.g. `['CELL_UNKNOWN', 'UNMARKED_IN_SOURCE']`. |
| `CELL_CONTESTED` | cell | Cell gap reason `MULTI_LABEL` |
| `LABEL_EQUIVALENCE_PENDING` | cell | §6.4 step 10 |
| `OVERLAY_PENDING_QBR01A` | cell | §6.4 step 11 |

### 4.2 Error class

```js
export class SourceBrightnessError extends Error {
    constructor(code, message, details = []) { super(`${code}: ${message}`); this.name = 'SourceBrightnessError'; this.code = code; this.details = details; }
}
```

Only `loadSourceProfiles` throws, with code `SBP_PROFILE_INVALID`, `SBP_DUPLICATE_PROFILE` or `SBP_LOAD_FAILED`. Every other export returns a result and never throws on caller data.

## 5. Validation, loading, binding

### 5.1 `validateSourceProfile(profile) → { ok: boolean, errors: Array<{ code, path, message }> }`

The checks run in this order. All errors are collected, and `ok` is `errors.length === 0`.

| Code | Rule |
| --- | --- |
| `SCHEMA_INVALID` | `validateBrightnessProfile(profile)` returns errors. Use one entry per message, with `path: ''`. If any occur, return immediately. |
| `PROFILE_NOT_SOURCE_TABLE` | `profile.kind !== 'SOURCE_TABLE'` |
| `STAR_SET_MISMATCH` | `Object.keys(profile.cells).sort()` does not equal `[...MAJOR_STAR_IDS].sort()` |
| `OVERLAY_INVALID` | A cell has `overlay` that is not a non-empty array of unique strings, each in `KNOWN_OVERLAYS` and in `profile.normalisation.dropOverlays`. `path` is `cells.<star>.<branch>.overlay`. |
| `FOLD_TABLE_INVALID` | Any value of `profile.normalisation.gradeFolds` is not in `profile.gradeVocabulary` |

The `dropOverlays` list only declares the overlay token. This module **never drops** an overlay.

### 5.2 `loadSourceProfiles(dir = DEFAULT_PROFILE_DIR) → frozen object { [profileId]: profile }`

1. Call `loadBrightnessProfiles(dir)`. On a throw, rethrow as `SBP_LOAD_FAILED`.
2. Skip every profile whose `kind` is `ENGINE_CONVENTION`. Today this is `rt-engine-convention`, which therefore never appears in the map.
3. Run `validateSourceProfile` on each remaining profile. On failure, throw `SBP_PROFILE_INVALID` with the errors as `details`.
4. Return a deep-frozen `structuredClone`. Expected keys today: `['w2-iztro-juan2', 'wqc-qing-ws2']`.
5. A module-level lazy cache supplies the default `profiles` option of every function below.

### 5.3 Bindings validation (internal `validateBindings(list)`)

The list is valid when:
- it is an array;
- each entry has **exactly** the 8 keys of §3, with types string, string, string, string, positive integer, 64-hex string, string and boolean;
- no `clauseSource` repeats.

An invalid list makes every call return `UNRESOLVED` with `['BINDING_INVALID']`.

### 5.4 `resolveClauseBinding(clauseSource, { bindings = PROPOSED_CLAUSE_BINDINGS, profiles = <default> } = {})`

Returns:

```js
{ status: 'BOUND' | 'UNRESOLVED', reasons: string[], binding: <frozen copy> | null, profile: <identity> | null }
```

where `identity = { profileId, version, contentSha256, sourceId, editionId, approvalStatus }`.

The function returns at the first failing step:
1. The bindings list fails validation → `BINDING_INVALID`.
2. No entry matches `clauseSource` → `PROFILE_NOT_BOUND`. A non-string or empty `clauseSource` → `INVALID_CONDITION`.
3. `adopted !== true` → `BINDING_NOT_ADOPTED`. The binding is returned with the result.
4. The profile is missing from the map → `PROFILE_NOT_FOUND`.
5. `kind === 'ENGINE_CONVENTION'` → `PROFILE_NOT_SOURCE_TABLE`. This step runs before step 6, so an injected `rt-engine-convention` gives this code.
6. `validateSourceProfile` fails → `PROFILE_INVALID`. Cache validity per object in a `WeakMap`.
7. Then, in this order:
   - `PROFILE_VERSION_MISMATCH`;
   - `PROFILE_HASH_MISMATCH`;
   - `PROFILE_MISMATCH` (`sourceId` or `editionId` differs).
8. Approval gates, collected **together** in this fixed order, mirroring `brightnessProfiles.js` `profileBlockers`:
   - `PROFILE_NOT_APPROVED` if `approval.status !== 'approved'`;
   - otherwise `APPROVAL_STALE` if `approvalErrors(approval)` is non-empty, or `approval.version !== profile.version`, or `approval.contentSha256 !== profileContentSha256(profile)`;
   - then `EDITION_NOT_REGISTERED` if `source.registered !== true`;
   - then `FOLD_NOT_APPROVED` if some cell has `foldedGrade` and an inference id of such a cell is missing from `approval.covers`. Skip this check when `PROFILE_NOT_APPROVED` is already present.
9. Otherwise the result is `BOUND` with `reasons: []`.

## 6. Cells, decoding and evaluation

### 6.1 `describeSourceCell({ profileId, starId, branch }, { profiles = <default> } = {})`

A diagnostic description. It is **not** gated by binding or approval, and it never serves a usable grade.

It returns `null` when:
- the profile is missing or invalid;
- the star is not in `MAJOR_STAR_IDS`;
- the branch is not an integer 1..12.

Otherwise it returns a frozen object:

```js
{ profileId, profileVersion, profileContentSha256, starId, branch,
  outcome,            // 'DOCUMENTED' | 'INFERRED' | 'UNKNOWN' | 'CONTESTED'
  printedLabel,       // cell.rawLabel ?? cell.grade ?? null
  grade,              // cell.foldedGrade ?? cell.grade ?? null  (fold is the profile's own; null when ungraded)
  folded,             // cell.foldedGrade !== undefined
  overlay,            // copy of cell.overlay or []
  gapReason,          // cell.reason when status UNRESOLVED, else null
  usable: false }
```

`outcome` is set as follows:
- status `UNRESOLVED` with reason `MULTI_LABEL` → `CONTESTED`;
- any other status `UNRESOLVED` → `UNKNOWN`;
- otherwise the cell status.

### 6.2 Word space and normalisation

- `wordSpace(profile)` is `gradeVocabulary` ∪ the values of `normalisation.gradeFolds`.
- `normaliseWord(profile, w)` applies `scriptFolds`, then `gradeFolds`, within the same profile only. For example, `陷宮` becomes `陷` and `入廟` becomes `廟`.
- A word outside `wordSpace` ∪ the keys of `gradeFolds` ∪ the keys of `scriptFolds` is `WORD_NOT_IN_PROFILE_VOCABULARY`.

No word is ever mapped to another profile's word, and no letter is a word. `落陷`, `H` and `hãm` are all `WORD_NOT_IN_PROFILE_VOCABULARY` against W2.

### 6.3 `decodeWave1Letters(letters) → { ok: true, condition: { form: 'WORDS', words, negated } } | { ok: false, reason: 'UNSUPPORTED_LEAF_ENCODING' }`

- Exactly one letter from `WAVE1_LETTER_WORDS` → `{ words: [thatWord], negated: false }`.
- Exactly four distinct letters forming the set `{V, Đ, B, H}`, in any order → `{ words: ['廟'], negated: true }`. This means 不入廟. It is the only complement form the 50 units use.
- Anything else → `UNSUPPORTED_LEAF_ENCODING`. That covers `[]`, two or three letters, duplicates, unknown letters, non-arrays, and all five letters.

This is stricter than the research handoff, which reads "three or more letters" as a complement. Only `[M]`, `[V]`, `[H]` and `[V, Đ, B, H]` occur in the 50 units, so an unseen encoding fails closed. (`ENGINEERING_DECISION`)

### 6.4 `evaluateSourceBoundCondition(query, { profiles = <default>, bindings = PROPOSED_CLAUSE_BINDINGS } = {})`

```js
query = { clauseSource: string, starId: string, branch: 1..12 | null | undefined,
          condition: { form: 'WORDS', words: string[], negated?: boolean }
                   | { form: 'WAVE1_LETTERS', letters: string[] } }
```

It returns a deep-frozen result:

```js
{ result: 'MATCH' | 'NO_MATCH' | 'UNRESOLVED' | 'CONTESTED', reasons: string[], cell: <describeSourceCell result> | null,
  provenance: { schema: SOURCE_BRIGHTNESS_VERSION, clauseSource, binding: { profileId, profileVersion, profileContentSha256, decisionRef, adopted } | null,
                profile: <identity> | null, condition: { words, negated } | null } }
```

Read the query fields as own data properties only, through a `structuredClone` of the query. A query that `structuredClone` rejects is `INVALID_CONDITION`.

**Order.** The first failing step returns. `MATCH` and `NO_MATCH` always have `reasons: []`.

1. Shape. `clauseSource` and `starId` must be non-empty strings, and `condition` an object with `form` either `WORDS` or `WAVE1_LETTERS`. Otherwise `INVALID_CONDITION`.
   - For `WORDS`: `words` must be a non-empty array of unique non-empty strings, and `negated`, if present, a boolean (default `false`).
   - For `WAVE1_LETTERS`: decode it (§6.3). On failure, `UNSUPPORTED_LEAF_ENCODING`.
2. Binding. `resolveClauseBinding(clauseSource, { bindings, profiles })`. If the result is not `BOUND`, return `UNRESOLVED` with its reasons.
3. Star. If the star is not in `MAJOR_STAR_IDS`, or not in `profile.cells` → `STAR_NOT_IN_PROFILE`.
4. Branch. `null` or `undefined` → `BRANCH_UNKNOWN`. Anything that is not `Number.isInteger` within 1..12 → `INVALID_BRANCH`.
5. Words. If any raw word is `閑` → `WORD_PENDING_QBR01A`. Otherwise normalise every word (§6.2); on failure, `WORD_NOT_IN_PROFILE_VOCABULARY`. Let `S` be the set of normalised words.
6. Defence-in-depth lookup. Call `lookupBrightness({ profileId, starId, branch, version: binding.profileVersion, expected: { sourceId, editionId } }, { profiles })`.
   - If `lookup.status === 'UNRESOLVED'` and `lookup.reasons[0] !== 'CELL_UNRESOLVED'`, return `UNRESOLVED` with `lookup.reasons`. This should be unreachable after step 2; test T20 checks that the two layers agree.
7. Per-word three-valued evaluation (Kleene). Let `row` be the 12 cells of the star, `seats` the set of `cell.foldedGrade ?? cell.grade` over cells whose status is `DOCUMENTED` or `INFERRED`, `raw` the cell at `branch` and `g = raw.foldedGrade ?? raw.grade`. Each normalised word `w` of `S` is evaluated on its own:
   - **Unknown** with these reasons, checked in this order (the first that applies):
     1. `w` is not in `seats` → `WORD_HAS_NO_SEAT_IN_OWN_TABLE`, except that `w === '陷'` with some cell of the row carrying the overlay `閑` → `OVERLAY_PENDING_QBR01A` (a 閑 seat could supply the 陷 referent under Q-BR-01 reading A3, for example 七殺 辰/亥 and 武曲 申). This applies to negated conditions too.
     2. `raw` is `UNRESOLVED`: reason `MULTI_LABEL` → result `CONTESTED` with `['CELL_CONTESTED']`; any other gap → `UNRESOLVED` with `['CELL_UNKNOWN', raw.reason]`.
     3. `raw` is `INFERRED` and an id of `raw.inferenceIds` is missing from `approval.covers` → `INFERENCE_NOT_APPROVED`.
     4. Label equivalence: some group `G` in `PENDING_LABEL_GROUPS` has `g ∈ G`, `w ∈ G` and `w ≠ g` → `LABEL_EQUIVALENCE_PENDING`.
   - **Otherwise known.** Its truth at a candidate value `x` is `w === x`. The candidates are `[g]`, or `[g, '陷', '閑']` when `raw.overlay` includes `閑` (Q-BR-01 readings A1–A4).
8. Combine. For each candidate, the condition is the OR of its words (a known word equal to the candidate is TRUE and decides the OR; otherwise any unknown word leaves the OR unknown; otherwise FALSE). Negation flips TRUE and FALSE and keeps unknown.
9. If any candidate is unknown → `UNRESOLVED` (or `CONTESTED`) with the reasons of one unknown word. The pick is deterministic whatever the word order: a contested word first, then the smallest comma-joined reason list. A seatless word therefore never silently counts as false: 武曲 子 `[廟, 陷]` is `UNRESOLVED`, and so is its negation.
10. Otherwise, if the candidates do not all give the same value → `OVERLAY_PENDING_QBR01A`.
11. Otherwise `MATCH` when the value is TRUE and `NO_MATCH` when it is FALSE.

For a single word this is exactly: seatless → unknown; cell gap; inference; label equivalence; then the overlay set rule `hit(x) = S.has(x) !== negated` over the candidates; then `hit(g)`.

`UNRESOLVED` and `CONTESTED` are never converted to `NO_MATCH` anywhere in this module.

## 7. Tests

**Rule for expected values.** Expected values come from the source tables, never from the module or from `starStatus.json`:
- the W2 column of `docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json`, whose sha256 the test pins to `1b9a65110fb8a051978d96786902af6b6f56cfc92d1868ab56b130e89d8fca86`;
- hand-typed literals from the research handoff §4.

The test parses the matrix with its **own** code:
- branch order `子丑寅卯辰巳午未申酉戌亥` maps to 1..12;
- star Han names map to ids (`紫微 tu_vi, 天機 thien_co, 太陽 thai_duong, 武曲 vu_khuc, 天同 thien_dong, 廉貞 liem_trinh, 天府 thien_phu, 太陰 thai_am, 貪狼 tham_lang, 巨門 cu_mon, 天相 thien_tuong, 天梁 thien_luong, 七殺 that_sat, 破軍 pha_quan`);
- the cell string is split on `;`;
- the token `閑` is an overlay, and `(無標)` means no grade;
- no grade token, with `(無標)` present, means `UNMARKED_IN_SOURCE` (for example 紫微 子 `(無標);閑`);
- no grade token and no `(無標)`, with only `閑`, means `OVERLAY_ONLY` (天梁 巳);
- a cell absent from the row means `NOT_LISTED` (天梁 亥);
- a remaining token containing `/`, or more than one remaining grade token, means contested;
- the test's own literal fold list is `{入廟:廟, 庙:廟, 旺地:旺, 旺宮:旺, 陷地:陷, 陷宮:陷, 和平:平和}`.

If the oracle and the profile disagree on any cell, the test must fail. Do not "fix" the data: stop and report.

**Synthetic approval helper (test-only, in memory).**
- Clone the profile.
- Set `approval = { status: 'approved', ref: 'synthetic-test-fixture', decisionRef: 'Q-BR-99', reviewers: ['synthetic-reviewer-a', 'synthetic-reviewer-b'], version: p.version, contentSha256: profileContentSha256(p), covers }`.
- Give the synthetic adopted binding `{ ...PROPOSED_CLAUSE_BINDINGS[0], adopted: true }`.
- Label every such fixture `SYNTHETIC` in a comment.

Approval does not change the content hash, so the binding pin stays `f5bfb1c5…`. When a test edits cells, it recomputes `contentSha256` (as `brightnessProfiles.test.mjs` does), re-approves, and re-pins the binding.

### 7.1 `backend/test/brightnessSourceProfile.test.mjs`

| Id | Test |
| --- | --- |
| T01 | `loadSourceProfiles()` keys are exactly `['w2-iztro-juan2', 'wqc-qing-ws2']` (no `rt-engine-convention`). The result is deep-frozen: a write throws in strict mode. |
| T02 | `validateSourceProfile` rejects, each with its exact code: <br>• the `rt-engine-convention` profile (`PROFILE_NOT_SOURCE_TABLE`); <br>• W2 with one star row deleted and re-hashed (`STAR_SET_MISMATCH`); <br>• an overlay `['X']` (`OVERLAY_INVALID`); <br>• an overlay `'閑'` as a string (`OVERLAY_INVALID`); <br>• a fold value outside the vocabulary (`FOLD_TABLE_INVALID`); <br>• a cell edited without re-hashing (`SCHEMA_INVALID`). <br>It accepts the real W2 and WQC profiles. |
| T03 | **Full 14 × 12 matrix.** For all 168 W2 cells, `describeSourceCell` equals the oracle in `outcome`, `printedLabel`, `grade`, `folded`, `overlay` and `gapReason`. Totals: 159 `DOCUMENTED`, 9 `UNKNOWN` (`UNMARKED_IN_SOURCE` 7, `OVERLAY_ONLY` 1, `NOT_LISTED` 1), 0 `CONTESTED`, 15 cells with overlay `['閑']`, 111 folded. The 9 unknown cells are exactly 紫微 子卯酉, 天府 子午, 天梁 巳亥, 破軍 巳亥. |
| T04 | With the defaults, every 168 cells × words `廟 旺 得地 平和 陷` (840 calls) with `clauseSource: 'J2'` gives `UNRESOLVED` with `['BINDING_NOT_ADOPTED']`. |
| T05 | Synthetic adopted binding plus the real, unapproved profile: all 840 give `['PROFILE_NOT_APPROVED']`. |
| T06 | Synthetic approval covering `INF-W2-FOLD-01`, plus the adopted binding. For all 840 cell × word pairs, and for the negated `廟`, the module result equals the test's **own** rule copy of the single-word case of §6.4 steps 7–11 applied to the oracle cells. That copy cannot catch a shared spec error, so T07, T10, T21–T24 hold hand-typed expectations. |
| T07 | **Literal Wave 1 rows** (hand-typed from research handoff §4; branch 1 = Tí), under the T06 set-up. Every listed branch is checked: <br>• 破軍 `[H]`: MATCH 4, 10; NO_MATCH 1, 2, 3, 5, 7, 8, 11; `['CELL_UNKNOWN','UNMARKED_IN_SOURCE']` at 6, 12; `OVERLAY_PENDING_QBR01A` at 9. <br>• 破軍 `[M]`: MATCH 1, 7; NO_MATCH 2, 3, 4, 5, 8, 9, 10, 11; CELL_UNKNOWN 6, 12. <br>• 武曲 `[M]`: MATCH 2, 5, 8, 11; NO_MATCH the other 8, including 9 (得地;閑). <br>• 武曲 `[H]`: all 12 `OVERLAY_PENDING_QBR01A` (武曲 has no 陷 seat but a 閑 seat at 申). <br>• 巨門 `[M]`: MATCH 3, 4, 9, 10; NO_MATCH the other 8. <br>• 巨門 `[V,Đ,B,H]`: MATCH 1, 2, 5, 6, 7, 8, 11, 12; NO_MATCH 3, 4, 9, 10. <br>• 巨門 `[V]`: MATCH 1, 6, 7, 12; NO_MATCH the other 8. <br>• 巨門 `[H]`: all 12 `WORD_HAS_NO_SEAT_IN_OWN_TABLE`. <br>• 天相 `[M]`: MATCH 1, 2, 3, 7, 9; NO_MATCH 4, 5, 6, 8, 10, 11, 12. <br>All use `form: 'WAVE1_LETTERS'`. |
| T08 | `decodeWave1Letters`: <br>• `[M]`→廟, `[V]`→旺, `[Đ]`→得地, `[B]`→平和, `[H]`→陷; <br>• `[H,B,Đ,V]` → `{words:['廟'], negated:true}`; <br>• `[]`, `[M,V]`, `[Đ,B,H]`, `[H,H]`, `[M,V,Đ,B,H]`, `['X']`, `'H'` → `UNSUPPORTED_LEAF_ENCODING`. |
| T09 | Words under the T06 set-up: <br>• `閑` → `WORD_PENDING_QBR01A`; <br>• `落陷`, `H` and `hãm` → `WORD_NOT_IN_PROFILE_VOCABULARY`; <br>• `陷宮` behaves exactly like `陷`, and `入廟` like `廟`, on all 12 branches of 破軍. |
| T10 | Overlay set rule under T06: <br>• 七殺 5 (入廟;閑): `廟` → OVERLAY_PENDING; negated `廟` → OVERLAY_PENDING; `旺` → NO_MATCH; `陷` → OVERLAY_PENDING (no own 陷 seat, but 七殺 has 閑 seats; also at 七殺 1); 武曲 9 `陷` → OVERLAY_PENDING. <br>• 破軍 9 (得地;閑): `陷` → OVERLAY_PENDING; `廟` → NO_MATCH; `得地` → OVERLAY_PENDING. <br>• 天相 5 (得地;閑): `廟` → NO_MATCH. <br>• 天梁 6 (overlay only): `['CELL_UNKNOWN','OVERLAY_ONLY']`. |
| T11 | CONTESTED: a synthetic clone with 巨門 1 set to `{grade:null,status:'UNRESOLVED',reason:'MULTI_LABEL'}`, re-hashed, re-approved and re-pinned. Words `旺` and negated `廟` at branch 1 → `CONTESTED` / `['CELL_CONTESTED']`. `陷` at branch 1 → `UNRESOLVED` / `['WORD_HAS_NO_SEAT_IN_OWN_TABLE']`, because 巨門 has no 陷 seat and no 閑 seat (the seatless word is answered first). Never `NO_MATCH`. A contested cell is not a graded seat: if it held the row's only seat of a word (天同 午 for 陷), the word is `WORD_HAS_NO_SEAT_IN_OWN_TABLE`, not `CONTESTED` (T23). |
| T12 | 利/利益 under T06: <br>• 天同 `利益` → `WORD_HAS_NO_SEAT_IN_OWN_TABLE` (the row has no 利益); <br>• on a synthetic clone with 天同 1 set to `{grade:'利益',status:'DOCUMENTED',rawLabel:'利益'}` (re-hashed and so on): `利益` at 3 → `LABEL_EQUIVALENCE_PENDING`, at 1 → MATCH; `利` at 1 → `LABEL_EQUIVALENCE_PENDING`. |
| T13 | Identity: <br>• a binding with `profileVersion: 2` → `PROFILE_VERSION_MISMATCH`; <br>• another hash → `PROFILE_HASH_MISMATCH`; <br>• another `editionId` → `PROFILE_MISMATCH`; <br>• bound to `rt-engine-convention` with the default map → `PROFILE_NOT_FOUND`; <br>• the same with a map that injects the rt profile → `PROFILE_NOT_SOURCE_TABLE`; <br>• bound to a SYNTHETIC `wqc-qing-ws2` clone (the real profile has `source.sourceId` and `source.editionId` set to `null`, which a binding cannot pin, so the clone gets the placeholder ids `synthetic-wqc-source` and `synthetic-wqc-edition`, is re-hashed, approved with all its inference ids, and keeps `registered:false`) → `['EDITION_NOT_REGISTERED']`; <br>• W2 approved, then a cell edited and re-hashed, with the binding re-pinned to the new hash → `['APPROVAL_STALE']`. |
| T14 | Synthetic approval with `covers: []` → `['FOLD_NOT_APPROVED']` on all 168 cells, including the 48 unfolded ones. |
| T15 | `clauseSource` `'T1'`, `'WQC'`, `'W1C'` and `'j2'` → `['PROFILE_NOT_BOUND']`. `''`, `undefined` and `7` → `['INVALID_CONDITION']`. |
| T16 | Under T06: <br>• `branch` `null` or `undefined` → `BRANCH_UNKNOWN`; <br>• `0`, `13`, `1.5`, `'3'` and `NaN` → `INVALID_BRANCH`; <br>• `starId` `'van_xuong'`, `'Tử Vi'` and `''` → `STAR_NOT_IN_PROFILE`, or `INVALID_CONDITION` for `''`. |
| T17 | Determinism and purity: <br>• the same query twice gives deep-equal, frozen results; <br>• the query object and the profiles map are deep-equal before and after; <br>• the 840 T06 calls in a shuffled order (fixed seed) give the same results. |
| T18 | `PROPOSED_CLAUSE_BINDINGS` has exactly one entry, `clauseSource: 'J2'`, `adopted: false`. Its `profileContentSha256` equals `loadSourceProfiles()['w2-iztro-juan2'].contentSha256`. A bindings list with a duplicate `clauseSource`, an extra key, or `adopted: 'yes'` → `['BINDING_INVALID']`. |
| T19 | Fail-closed: under T06, for every case where the oracle (T06) yields `UNRESOLVED` or `CONTESTED`, the module never yields `MATCH` or `NO_MATCH`, and vice versa. |
| T20 | Layer agreement: for each approval mutation in T13 and T14, `resolveClauseBinding(...).reasons` equals the `reasons` of `lookupBrightness` on the same profile at 破軍 4, wherever both report an approval-stage blocker. |
| T21 | Multi-word conditions, hand-typed. 武曲 子 `[廟,陷]` and its negation → `OVERLAY_PENDING_QBR01A`; 武曲 丑 `[廟,陷]` → MATCH, negated → NO_MATCH; 武曲 子 `[利,廟]` → `WORD_HAS_NO_SEAT_IN_OWN_TABLE`; 七殺 寅 `[旺,陷]` → `OVERLAY_PENDING_QBR01A`; 七殺 子 `[旺,陷]` → MATCH; 巨門 子 `[廟,陷]` (and negated) → `WORD_HAS_NO_SEAT_IN_OWN_TABLE`; 巨門 寅 `[廟,陷]` → MATCH, negated → NO_MATCH; the answer does not depend on word order. |
| T22 | Multi-word on an overlay cell, 破軍 申 (得地;閑): `[得地,旺]` → OVERLAY_PENDING; `[廟,旺]` → NO_MATCH, negated → MATCH; `[廟,陷]` and its negation → OVERLAY_PENDING. |
| T23 | Multi-word on a contested cell (巨門 子 `MULTI_LABEL`): `[旺,廟]`, negated, and `[旺,陷]` / `[陷,旺]` → `CONTESTED`; the contested cell holding a word's only seat → `WORD_HAS_NO_SEAT_IN_OWN_TABLE`. |
| T24 | A synthetic INFERRED cell (武曲 子, inference `INF-TEST-01`) not covered by the approval → `INFERENCE_NOT_APPROVED` for any word at that cell; covered → MATCH / NO_MATCH. |

### 7.2 `backend/test/brightnessSourceProfileIsolation.test.mjs`

| Id | Test |
| --- | --- |
| I1 | No file under `backend/src` outside `knowledge/semantics/sourceBrightness/` contains the string `sourceBrightness/`. The wiring PR (§9) changes this test, not this spec. |
| I2 | The `import` lines of the two module files are exactly the allowed list (§2). The module source does not contain `starStatus`, `tuviRules`, `schoolProfile` or `chartFacts`. |
| I3 | Chart output parity: import the module, then run `calculateTuVi` on the 36-chart grid used in `brightnessProfiles.test.mjs`. For every box `b` and every `majorStars` string `"<name> (<mark>)"`, `mark` equals `starStatus.json[name][b]`, read directly with `readFileSync`. The sha256 of `starStatus.json` equals the `rt-engine-convention` provenance pin (`2e354de3…be3f`). |
| I4 | The V3 runtime still rejects a non-null brightness profile. `backend/src/knowledge/semantics/interpretationV3/applicability.js` source still contains `chartRef.brightnessProfile !== null` (a string check, read-only). |

## 8. Commands and done criteria

1. With the caller's OK only, add `'test/brightnessSourceProfile.test.mjs'` and `'test/brightnessSourceProfileIsolation.test.mjs'` to `unitTests` in `backend/scripts/runTests.mjs`, right after `'test/brightnessProfiles.test.mjs'`. Change nothing else.
2. Run, from `backend/`:
   - `node test/brightnessSourceProfile.test.mjs`;
   - `node test/brightnessSourceProfileIsolation.test.mjs`;
   - `node test/brightnessProfiles.test.mjs`;
   - `node test/backendHardening.test.mjs`;
   - `node test/runTestsPool.test.mjs`;
   - then `npm run test:unit`.
3. Run `node scripts/check-doc-links.mjs` from the repository root.
4. `git diff --stat origin/main` lists only the four new files, plus `runTests.mjs` if step 1 was approved.

**Done:** all of the above pass, and no file in §1 "Never edit" appears in the diff. Report every command and its pass/fail counts. Report any oracle/profile disagreement instead of fixing it.

## 9. Handoff to Codex B: M3 brightness predicates

**Now (before adoption).** Change nothing in `interpretationV3/**`.
- Brightness leaves keep `UNRESOLVED` (`BRIGHTNESS_UNAPPROVED:D-1`).
- `chartRef.brightnessProfile` stays `null`.
- Do not import `sourceBrightness/`: test I1 fails by design.
- Do not use `evaluateBrightnessLeaf` or `brightnessResolver` for J2 clauses (OD R7).
- Do not reuse the frozen `SEAT_LABEL_OWN_TABLE` alternatives (OD R17).

**After adoption.** Three separate PRs, in order:
1. **Binding.** The owner records the OD-D1-D6 adoption. One PR sets `adopted: true` in `bindings.js` and updates T04 and T18.
2. **Approval.** One PR edits `w2-iztro-juan2.v1.json` `approval` only. The content hash is unchanged. It needs the two reviewers the owner names, `decisionRef: 'Q-BR-04'`, `ref` set to the adoption record, `covers: ['INF-W2-FOLD-01']`, `version: 1` and `contentSha256: f5bfb1c5…99555`.
3. **Wiring** (P2 runtime owner). It replaces the two places where brightness is a hard unknown today and makes exactly one file import `sourceBrightness/sourceBrightness.js`. I1 is updated to that one importer. The insertion points are:
   - `backend/src/knowledge/semantics/interpretationV3/p3Runtime.js` line 82, `case 'brightness_unapproved'`, which yields `unknown('BRIGHTNESS_UNAPPROVED:D-1')`;
   - `backend/src/knowledge/semantics/contextualLeaves.js` line 252, the `brightness` leaf, which returns `UNRESOLVED` / `BRIGHTNESS_UNAPPROVED`.
   - `applicability.js` only holds the `chartRef.brightnessProfile !== null` guard (I4); it is not where brightness is evaluated.

For each frozen leaf `{ op: 'brightness', target, star, grades }` of a unit:
- **Star presence.** If `star` is not in palace `target`, apply the existing star-presence semantics and do not call the evaluator.
- **Branch.** Use the branch of `target`. Pass `null` when the chart cannot compute it.
- **Clause source.** A compiled unit carries `binding.sources[].sourceId` and `editionId`; `locator.source` exists only on raw P2 records (`p2Encoding.js`, around line 39), not on compiled units. Derive the key from `binding.sources`: collect the distinct `{sourceId, editionId}` pairs; if there is exactly one and it equals a binding's `sourceId` and `editionId`, use that binding's `clauseSource` (`J2` today); otherwise the leaf is `UNRESOLVED` with `PROFILE_NOT_BOUND`.
- **Call.** `evaluateSourceBoundCondition({ clauseSource, starId: star, branch, condition: { form: 'WAVE1_LETTERS', letters: grades } })`.
- **Mapping.**
  - `MATCH` → true; `NO_MATCH` → false.
  - `UNRESOLVED` → Kleene unknown, carrying `reasons`.
  - `CONTESTED` → the existing contested channel. If the evaluator has none, unknown with `CELL_CONTESTED`. Never false.
- **Provenance.** Record `result.provenance` (profile id, version, hash, binding `decisionRef`) in the unit result's convention trail.

**The 11 seat-label rows.** These are 巨門 09, 10, 12, 16 and 天相 06–12. They carry no leaf, and none should be added. They are gated on `resolveClauseBinding('J2').status === 'BOUND'`; otherwise `UNRESOLVED` with its reasons. Their seats come from the unit's own `SEAT_LABELS`.

**Expected outcomes for fixtures.**
- Use the T07 table. Engine-cast charts with the host in Mệnh need one positive, one negative and one unknown/no-referent seat per row.
- Implementable after all three PRs: `P2M3:pha_quan:menh:19`, `P2M3:vu_khuc:menh:03b`, `P2M3:vu_khuc:menh:07a`, `M3:menh:cu_mon:10`, `M3:menh:cu_mon:12`, `M3:menh:cu_mon:16`.
- The other 44 keep their listed blockers (`brightness-authority.json` `wave1Handoff[].otherBlockers`):
  - 18 have a no-referent 陷 leaf (Q-BR-01 B);
  - 20 have a 閑 seat (Q-BR-01 A);
  - the two groups overlap.

**Later schema.** A unit schema that carries the clause word directly should call the evaluator with `{ form: 'WORDS', words: ['陷'] }`, which retires the letter decoding.

## 10. Labels

| Item | Label |
| --- | --- |
| Directory under `semantics/`, reuse of `brightnessProfiles.js`, reason codes, evaluation order, set rule for 閑, strict letter decoding, `MULTI_LABEL` → `CONTESTED`, profile-wide fold gate, identity pins, isolation tests | `ENGINEERING_DECISION` |
| Expected cell values (W2 column of the frozen matrix; research handoff §4) | `SOURCE_FACT` |
| `adopted: true`, W2 approval, wiring, "theo Tân Biên" label, hiding the 8 rows | `OWNER_ADOPTION_REQUIRED` |
| A T1 profile; the meanings of 閑, 陷 (G1–G3, 巨門) and 利/利益 | `BLOCKED` |
