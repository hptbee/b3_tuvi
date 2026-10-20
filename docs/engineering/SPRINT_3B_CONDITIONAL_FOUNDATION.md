# Sprint 3B: internal conditional interpretation foundation

Baseline `ea64765564c7dbfea9529b4a5f8f19276e985cd5` includes PR #103. This is a small internal structural-evaluation API. It adds no route, public consumer, historical interpretation, default school, source approval or release grant. Existing Meaning V1/V2, interpretation routes, claims and pipeline remain unchanged.

## Architecture and reuse

The module lives under `backend/src/knowledge/conditional/` because it combines chart-fact evaluation with the existing knowledge trust/release boundary. It is separate from the public interpretation pipeline and can be imported explicitly by internal tooling.

| Component | Responsibility and existing code reused |
| --- | --- |
| `contract.js` | Bounded JSON-data validation, canonical star/palace ID lookup, explicit source/edition/school selection and compilation into the existing condition evaluator's vocabulary |
| `chartFacts.js` | Read-only adapter over existing `calculateTuVi` output, reusing `normalizeChart`, canonical catalogs and branch-name normalization. Constructs a private normalized snapshot and a frozen public fact view |
| `evidence.js` | Explicit offline trust boundary: existing `verifyExistingProjection`, artifact validation, registry input digest continuity and existing `evaluateRecordRelease` with production defaults |
| `evaluate.js` | Pure deterministic per-chart orchestration, reusing `engine/conditionEval.js` for the actual boolean, star and palace geometry semantics. No filesystem reads or full source rebuilds here |

No formation matcher, placement formula, brightness table, Tứ Hóa table, school profile, public route or old interpretation function is replaced. The old evaluator remains unchanged; this wrapper supplies validation and input completeness guarantees its existing callers do not necessarily require.

## Versioned condition syntax

```js
const profile = { sourceId: 'src-a', editionId: 'ed-a', schoolId: null }; // synthetic fixture identity
const condition = {
  schemaVersion: 'b3.internal-condition/1',
  conditionId: 'synthetic-slice',
  profile,
  evidenceRefs: ['R-1'],
  expression: {
    op: 'and',
    items: [
      { op: 'star_present', target: 'menh', starId: 'tu_vi' },
      { op: 'branch', target: 'menh', branchIds: [1] }
    ]
  }
};
```

This example is an engineering predicate, not a source interpretation. A record ID is an evidence-availability reference, never approval for the supplied expression. Candidate root/profile/operand keys are exact allowlists. IDs are bounded, slash-free identifiers; unknown canonical star/palace IDs and catalog entries with category `marker` are invalid. Tuần (`tuan`) and Triệt (`triet`) are chart flags, not supported ordinary-star operands; the whole tree is rejected with `INVALID_CONDITION`, even inside AND/OR/NOT. No aliases are added. The same ID representation is accepted by the existing catalogs.

| Expression | Exact meaning |
| --- | --- |
| `{op:'star_present', target, starId}` | The canonical star is in the function palace |
| `{op:'star_absent', target, starId}` | The canonical star is absent from that complete function palace |
| `{op:'same_palace', target, starIds}` | Every listed star is in the function palace |
| `{op:'opposite', target, starIds}` | Every listed star is in the opposite branch location, as computed by the existing evaluator |
| `{op:'branch', target, branchIds}` | The function palace occupies one of the explicit branch positions, integer 1–12, with 1 = Tí and 12 = Hợi |
| `{op:'and'|'or', items}` | Existing engine boolean semantics over all validated children |
| `{op:'not', item}` | Existing engine negation; unknown/unsupported never becomes true |
| `{op:'unresolved', operand}` | Explicitly unsupported: `brightness`, `tu_hoa`, `formation`, `r10`, `xian_gong` |

Only twelve **function** palace IDs are accepted as targets. `than` is an overlay, and branch IDs/names are not palace IDs. 天空/Thiên Không (`thien_khong`) and 地空/Địa Không (`dia_khong`) remain separate catalog identities. Relationships beyond the listed opposite/same-palace checks are outside this version.

Maximum tree depth is eight nodes including the root, maximum total expression nodes 64, maximum AND/OR children eight, maximum star-list size eight and evidence references eight. Empty/duplicate operand lists, cycles, accessors, inherited/custom-prototype data, sparse arrays, unknown fields and over-limit inputs fail validation. Generic bounded data copying also limits pre-validation work and never invokes getters, `toJSON` or generated JavaScript. Unknown bare operators return `UNSUPPORTED`; a malformed shape returns `INVALID_CONDITION`.

The entire tree is checked before evaluation. An unsupported operand cannot be hidden behind a successful OR branch; the complete candidate remains unsupported.

No source prose is parsed. No predicate proposal from projections is compiled automatically. Brightness, 陷/閑宮 equivalence, R10, formations/grade/breaking semantics, Tứ Hóa school choice and temporal claims are deliberately unsupported even if older engine functions can perform some structural checks. No priority or universal adverse-star roster is introduced.

## Chart facts

```js
const facts = adaptChartFacts({ tuviInfo: calculateTuVi(/* existing engine arguments */) });
const result = evaluateInternalCondition(condition, facts, {
  profile, intendedUse: 'public_interpretation', evidence
});
```

The adapter accepts existing engine output rather than trusting a supplied normalized star index. All twelve boxes, their branch labels, unique function labels, Mệnh/Thân locations and the engine's complete major/good/bad lists are checked. `minorStars` is optional because the current engine does not always emit that field; if supplied it must be a complete bounded string list. Unknown star names, duplicate catalog-star occurrences, inconsistent function/branch/Mệnh/Thân metadata and malformed lists invalidate the snapshot. Missing required boxes/lists produce insufficient facts. An invalid or incomplete chart never establishes a negative star predicate, including under NOT.

The adapter reuses normalization and reconstructs its star index from those lists. It does not validate a chart's historical calculation accuracy or invent a missing placement. Its public view contains canonical star IDs, function IDs and branch positions only. Birth/name data, raw labels, brightness, transformations and research prose are not exposed. Both public facts and the private normalized view are frozen. Forged/deserialized fact objects lack the private adapter association and produce indeterminate evaluation. Input charts are not mutated.

## Explicit profile applicability

The candidate declares `{sourceId, editionId, schoolId}` and the caller must independently select the same profile in evaluation options. A missing selection or array of possible selections gives `PROFILE_AMBIGUOUS`. A different explicit selection gives `PROFILE_MISMATCH`. No default is taken from engine school metadata or the candidate alone.

With loaded evidence, source/edition identity must exist in the verified registry and match every referenced record. A non-null school must match registered/source record metadata; missing record assignment is ambiguous. `schoolId: null` explicitly means **unqualified school scope**, not verification or selection of an arbitrary school. It does not erase a record's original attribution. Source+edition must still match. Seven current records lack a selectable registered source/edition pair; tests leave their selection absent and verify profile ambiguity, rather than filling that gap from other records.

Profile compatibility does not approve predicates or transfer chart-calculation conventions to historical source semantics. Unsupported school-sensitive operands remain unsupported even for a named profile.

## Trust establishment and release

```js
// Offline/operator-controlled initialization, once for a selected source snapshot.
const evidence = loadConditionalEvidence({
  artifactPath, repoRoot,
  version: 2, withSupportingEvidence: true,
  trustBase: approvedFullCommitSha
});
```

The loader requires the existing strict verifier: an explicit full base SHA, correct selected format, frozen/config trust checks, validated stored/rebuilt artifacts and complete deterministic source-backed comparison. It checks that the later artifact and parsed source-registry read still match the verified snapshot's digest/input hash. Errors are bounded (`CONDITIONAL_EVIDENCE_LOAD_FAILED`), without raw source text or file paths. Default projection selection is V1; V2 and Supporting use existing opt-in options unchanged.

The operator must independently trust the selected commit, executing code and workspace. Local commit existence, a recomputable checksum, JSON `base_anchored` label, fixture approval flags or a copied verification receipt is insufficient. A private WeakMap capability is returned; caller objects cannot manufacture it. The loaded snapshot is stable even if the artifact is subsequently removed. It is not a live filesystem monitor: a new evidence revision requires explicit reloading. This trust boundary does not claim cryptographic artifact origin, scholarly authenticity, legal permission or expert source verification.

Release uses the current production policy only, with no injectable policy/grant override. Source-backed research evidence, interpretation/source review, runtime approval, public permission and condition binding are distinct output layers. Declared research conflicts (`CONFLICTING` or nonempty contradiction references) fail closed as `SOURCE_CONFLICT`; no textual reconciliation is attempted. Unknown approval statuses deny internal/public interpretation and are reported as `UNKNOWN_STATUS` without echoing their free-text value. `research_staging` follows the unchanged storage-only policy: unrelated unknown review/runtime/public statuses do not themselves remove storage eligibility.

**No existing research record binds an approved executable condition tree in this module.** Internal/public interpretation therefore also requires a currently missing `CONDITION_EVIDENCE_BINDING_MISSING` gate, regardless of a synthetic match or cited record. Existing fourteen internal claims continue through their existing exact binding and runtime pipeline; they are not imported as generic grants here. Supporting/formation evidence remains descriptive, not executable.

`research_staging` can be allowed for matched, explicitly scoped, nonconflicting source-backed records because that intended use already exists in the release policy. It permits this diagnostic staging result only. It does not authorize interpretation. `structural_match` remains not applicable to research records under the unchanged policy even when structural evaluation returns MATCH.

## Result and reasons

Results use `b3.internal-condition-result/1`, stable reason/ref ordering and JSON-compatible fields. They contain no quotations, historical outcomes, raw research fields, physical paths or generated narration.

```json
{
  "formatVersion": "b3.internal-condition-result/1",
  "conditionId": "synthetic-slice",
  "conditionVersion": "b3.internal-condition/1",
  "evaluation": "MATCH",
  "reasonCodes": ["CONDITION_EVIDENCE_BINDING_MISSING", "INTERPRETATION_NOT_SOURCED", "MATCH", "PUBLIC_RELEASE_NOT_GRANTED", "RUNTIME_APPROVAL_NOT_GRANTED", "SOURCE_REVIEW_NOT_GRANTED"],
  "profile": {"sourceId":"src-a","editionId":"ed-a","schoolId":null},
  "evidenceRefs": ["R-1"],
  "intendedUse": "public_interpretation",
  "evidence": {
    "availability":"available", "sourceConsistency":"source_consistent",
    "sourceReview":"not_granted", "runtimeApproval":"not_granted",
    "publicRelease":"withheld", "conditionBinding":"not_established"
  },
  "release": {"allowed":false,"reasons":["CONDITION_EVIDENCE_BINDING_MISSING","INTERPRETATION_NOT_SOURCED","PUBLIC_RELEASE_NOT_GRANTED","RUNTIME_APPROVAL_NOT_GRANTED","SOURCE_REVIEW_NOT_GRANTED"]}
}
```

This is the synthetic fixture's matched-but-withheld public result. Consumers must check `release.allowed` for the selected intended use; MATCH is diagnostic and can coexist with profile mismatch, ambiguity, source conflict or withholding. There is deliberately no public consumer in this sprint.

| Outcome / reason | Meaning |
| --- | --- |
| `MATCH`, `NO_MATCH` | Complete supported chart-fact predicates are true/false, independent of evidence permission |
| `INDETERMINATE`, `INSUFFICIENT_FACTS`, `INVALID_CHART_FACTS` | No reliable complete fact snapshot; no negative inference |
| `UNSUPPORTED`, `UNSUPPORTED_OPERAND`, `UNRESOLVED_*`, `UNKNOWN_OPERATOR` | Operand/operator has no supported semantics in this slice |
| `INVALID_CONDITION` | Invalid version, IDs, shape or input bounds; no evaluation |
| `PROFILE_MISMATCH`, `PROFILE_AMBIGUOUS` | Explicit source/edition/school applicability failed |
| `SOURCE_CONFLICT` | Referenced research declares unresolved contrary evidence |
| `MISSING_TRUSTED_EVIDENCE` | No genuine loaded snapshot, missing record ref or no refs |
| `CONDITION_EVIDENCE_BINDING_MISSING` | A supplied tree has no approved binding to the referenced historical evidence |
| Existing release-policy reasons / `UNKNOWN_STATUS` / `UNKNOWN_INTENDED_USE` | Intended use withheld under the unchanged policy |

## Validation and future integration requirements

Tests distinguish synthetic predicate expectations, real-engine identity observations and source-consistency/release regressions; none is an expert-verified golden chart. The current research integration loads all 187 canonical records through strict Supporting verification and checks 374 internal/public evaluations remain withheld, including seven missing source/edition selections. Synthetic tests exercise getters/prototypes/cycles/bounds, missing facts vs false, distinct 空 identities, profile mismatch/ambiguity, conflicts, unknown release states, forged handles/flags and standalone-valid redigested artifact mismatch. Three reachable engine inputs confirm adapter compatibility without claiming new source formulas.

Before a future interpretation integration: obtain exact separately approved source-scoped predicate semantics, introduce a reviewed binding between the exact versioned tree and approved evidence, preserve real source/profile identity and exceptional conditions, add independent positive/negative/boundary fixtures, and apply existing claim/runtime/public release gates. No future binding or release process is implemented or started here. No new Source Review candidates or approvals are inferred from PR #103.

Run focused tests with `node --test backend/test/conditionalFoundation.test.mjs backend/test/conditionalFoundation.integration.test.mjs`. Both are registered in the existing backend runner. Full backend unit/integration/CI, existing projection/interpretation/Meaning compatibility, research integrity, frozen checks and docs links are required for delivery. No browser test is needed for this internal backend module.

Delivery validation (Linux / Node 22):

- Focused tests: both files passed, including all 187 current records / 374 withheld interpretation evaluations and three real-engine identity witnesses.
- From `backend/`: `npm run test:unit`, `npm run test:integration`, `npm run test:ci` passed. Full suites include existing projection/strict-verification, interpretation and Meaning V1/V2 compatibility tests. Coverage floors hold at 95.16% lines / 90.57% branches.
- `node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs`: 63 passed.
- `RESEARCH_CI_BASE=ea64765564c7dbfea9529b4a5f8f19276e985cd5 node scripts/research/validate-research.mjs`: 1,968 frozen files, 187 records, 182 comparisons, zero problems or policy changes.
- `node scripts/research/freeze-research.mjs --check`: zero additions or changed frozen entries.
- `npm run docs:links:test`, `npm run docs:links`, `node backend/test/fixtureClasses.test.mjs`, syntax checks on all four new modules and `git diff --check` passed.
- One independent security/code review ran the focused tests and found no blocker or major issue. Documentation follow-up clarified MATCH versus authorization, null-school scope and unchanged storage-only research staging; no new grants were introduced.

Windows and browser/frontend checks were not run locally; existing public behavior is covered by backend compatibility suites. No frozen data or citation tooling was modified. The current 0/19 Source Review readiness and all existing source/runtime/public gates remain separate from this engineering foundation.


## SP-01 — marker rejection regression

Starting main: `e1a4079cc79d47aea5a12c27a1bc183ed2901f6d`. The two cases from the [SP-01 implementation proposal](../knowledge/research/vietnamese-editorial-adjudication-v1/INTERNAL_IMPLEMENTATION_PLAN.md) were independently regenerated and inspected:

| Engine arguments | Verified Mệnh | Flag on Mệnh | Before: presence / absence | After: all four star operators |
| --- | --- | --- | --- | --- |
| `calculateTuVi(0,1,10,1,5,1)` | Tuất (11) | `isTuan: true`, `isTriet: false` | `NO_MATCH` / `MATCH` for Tuần | `UNSUPPORTED` with `INVALID_CONDITION` |
| `calculateTuVi(0,1,10,3,9,1)` | Thân (9) | `isTuan: false`, `isTriet: true` | `NO_MATCH` / `MATCH` for Triệt | `UNSUPPORTED` with `INVALID_CONDITION` |

In both current engine outputs, Tuần flags occupy Tuất/Hợi (11/12) and Triệt flags occupy Thân/Dậu (9/10). These are verified observations of the current engine and read-only placement code, not new historical approval or expert-verified golden charts. No chart facts, formulas, flag placements, public API output, school profiles or release grants change. No marker operand or marker interpretation is introduced.

Regression coverage extends the existing registered test files:

- 80 direct/nested contract rejection cases: both markers, all four operators, mixed star lists in either order, AND/OR short-circuit siblings, NOT and combined nesting.
- All 97 current non-marker catalog identities still validate; existing ordinary MATCH/NO_MATCH and logical cases remain unchanged.
- 640 real-chart evaluations across the two report charts, Mệnh/flagged/opposite-unflagged targets, four operators, four logical forms and every existing intended use. Every marker condition is rejected before evaluation, with release denied and public evidence withheld, including when a real loaded research-evidence handle would permit ordinary research staging.
- Eight real-chart ordinary-star positive controls, both marker spans and unchanged raw chart snapshots.

The new unit regression first failed against main's accepting validator. It then passed with the category guard. Before-fix wrong evaluations are documented here, not pinned as accepted behavior in tests.

Validation: the two focused Node test files passed; full backend `npm run test:ci` passed all 75 unit files, 27 integration files and syntax check, with coverage floors holding at 95.29% lines / 90.97% branches. Research harness: 63 tests passed with no failures/skips. Base-anchored research CI against the starting main verified 2,134 frozen files, 187 records and 182 comparison objects with no integrity problems or policy changes; frozen-file check found zero additions/modifications. Code-only scope did not select historical packet validators. Documentation tests/link checks passed across 790 Markdown files, as did `git diff --check`.

One independent focused read-only review found no concrete blockers/major findings and separately passed eight nested-marker checks on the two real charts, verifying flags and chart immutability. This is engineering review, not source approval. Backend-only scope requires no frontend or browser runs. Local backend CI is verified; hosted CI status remains unverified until retrieved from GitHub.
