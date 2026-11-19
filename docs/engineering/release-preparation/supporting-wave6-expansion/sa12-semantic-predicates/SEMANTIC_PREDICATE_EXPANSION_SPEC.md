# Wave 6 Semantic Predicate Expansion & Three-Valued Kleene Logic Specification

- **Module:** `backend/private/supportingWave6/wave6SemanticPredicates.js`
- **Version:** `b3.private-wave6-semantic-predicates/1` (`WAVE6_SEMANTIC_PREDICATES_VERSION`)
- **Sub-Agent Scope:** SA-12 — Semantic Predicate Expansion & Three-Valued Logic Engineer (`anti2/w6-sa12`)
- **Governance State:** Private preflight validator and Kleene three-valued trace engine (`publication: 'WITHHELD'`, `editorialRelease: 'WITHHELD'`, `interpretationAllowed: false`, `promotedToCatalog: false`, `publicExposure: false`, `httpRoutes: false`)

---

## 1. Governance Locks & Static Scanner Isolation

`backend/private/supportingWave6/wave6SemanticPredicates.js` operates strictly inside the private preflight boundary and enforces `WAVE6_SEMANTIC_GOVERNANCE_LOCKS`:

| Lock Key | Value | Enforcement Purpose |
| --- | --- | --- |
| `publication` | `'WITHHELD'` | No prepared Wave 5/6 supporting cohort is promoted to public release artifacts by AST validation or Kleene trace inspection. |
| `editorialRelease` | `'WITHHELD'` | AI editorial release review remains an independent digest-bound gate under `b3-release-policy/3`. |
| `interpretationAllowed` | `false` | Private AST validation and Kleene trace evaluation never emit or authorize user-facing prose. |
| `promotedToCatalog` | `false` | Evaluated units remain private pending candidates outside the runtime release catalog. |
| `publicExposure` | `false` | Not imported by `backend/src/**`, `frontend/src/**`, `backend/server.js`, or container build manifests. |
| `httpRoutes` | `false` | Exposes zero HTTP handlers or network endpoints. |
| `sourceAuthentication` | `'UNRESOLVED'` | Preserves classical source authentication state without fabricating clearance. |
| `rights` | `'UNRESOLVED'` | Preserves edition/rights state without claiming clearance. |
| `expertVerified` | `false` | Never claims human expert sign-off. |
| `defaultProfileOverrideAllowed` | `false` | Never overrides `DEFAULT_PROFILE` fail-closed semantics in [contracts.js](../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js). |

### Single-Writer & Static Scanner Invariants

1. **Zero `backend/src/` modification:** All runtime domain contract modules ([contracts.js](../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js), [supportingPendingEval.js](../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js), [supCtx.js](../../../../../backend/src/knowledge/semantics/domainContracts/supCtx.js), [supBr.js](../../../../../backend/src/knowledge/semantics/domainContracts/supBr.js), [supGrp.js](../../../../../backend/src/knowledge/semantics/domainContracts/supGrp.js), and [supSet.js](../../../../../backend/src/knowledge/semantics/domainContracts/supSet.js)) remain untouched, preserving the 8-importer lock verified by [domainContractsTrust.test.mjs](../../../../../backend/test/domainContractsTrust.test.mjs).
2. **Public isolation (`1a` & `1b`):** Validated against [anti3Wave4BaselineAndPublicIsolation.test.mjs](../../../../../backend/test/anti3Wave4BaselineAndPublicIsolation.test.mjs) so that `backend/private/supportingWave6/wave6SemanticPredicates.js` contains zero banned network, filesystem-mutation, dynamic-code-evaluation, or process-environment substrings.

---

## 2. Canonical Supporting AST Operator Catalog (`CANONICAL_SUPPORTING_AST_OPS`)

Every prepared supporting `p2Unit.predicate` tree must use only the 13 frozen operators in `CANONICAL_SUPPORTING_AST_OPS`:

| Operator (`op`) | Category | Required Decision Key | Structural & Semantic Contract |
| --- | --- | --- | --- |
| `and` | Combinator | *(none)* | Non-empty `args` array; evaluated under Kleene strong three-valued conjunction with `EXCLUDED` short-circuit precedence. |
| `or` | Combinator | *(none)* | Non-empty `args` array; evaluated under Kleene strong three-valued disjunction where a clean `MATCH` limb satisfies the disjunction while any `UNRESOLVED` limb stays fail-closed when no clean limb matches. |
| `star_present` | Base Leaf | *(none)* | Checks occupancy of `starId` (`star_id`) in functional `palaceId` (`palace_id`) via `chart.starsByPalace`. |
| `native_sex` | Base Leaf | *(none)* | Matches `chart.nativeSex` (`NAM` / `NU`); returns `UNRESOLVED` if `nativeSex` is absent or unrecognized. |
| `brightness` | Domain Leaf | `MDC-SUPBR/1#SUP-BR` | Evaluates branch brightness tier for `starId` at `palaceId` against `allowedTiers` (`allowed_tiers`) using [supBr.js](../../../../../backend/src/knowledge/semantics/domainContracts/supBr.js). Quarantined for `FORBIDDEN_BRIGHTNESS_5`. |
| `supctx_zone_tail` | Domain Leaf | `MDC-SUPCTX/1#SUP-ZONE` | Evaluates tail star encounter (`mode: 'TAM_PHUONG_4'` or `'CO_SAME_PALACE_1'`) via [supCtx.js](../../../../../backend/src/knowledge/semantics/domainContracts/supCtx.js). |
| `supctx_solo` | Domain Leaf | `MDC-SUPCTX/1#SUP-SOLO` | Evaluates `NO_CHINH_TINH_14_IN_HOST_PALACE` in `palaceId` via [supCtx.js](../../../../../backend/src/knowledge/semantics/domainContracts/supCtx.js). |
| `supctx_xiangsheng` | Domain Leaf | `MDC-SUPCTX/1#SUP-WUXING-PRODUCE` | Evaluates `BIDIRECTIONAL_PALACE_STAR_WUXING_PRODUCE` between the functional palace branch element and pinned star canonical Wuxing in [supCtx.js](../../../../../backend/src/knowledge/semantics/domainContracts/supCtx.js). |
| `supgrp_cohost` | Domain Leaf | `MDC-SUPGRP/1#SUP-COHOST` | Evaluates mandatory dual-star co-hosting (`peerStarId` present in `palaceId`) via [supGrp.js](../../../../../backend/src/knowledge/semantics/domainContracts/supGrp.js). |
| `supset_ji` | Domain Leaf | `MDC-SUPSET/1#SUP-JI` | Evaluates `JI_LUC_CAT_6` (`van_xuong`, `van_khuc`, `ta_phu`, `huu_bat`, `thien_khoi`, `thien_viet`) with mandatory host/co-host self-exclusion via [supSet.js](../../../../../backend/src/knowledge/semantics/domainContracts/supSet.js). |
| `supset_sisha` | Domain Leaf | `MDC-SUPSET/1#SUP-SISHA` | Evaluates `SISHA_TU_SAT_4` (`kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`) with mandatory host/co-host self-exclusion via [supSet.js](../../../../../backend/src/knowledge/semantics/domainContracts/supSet.js). |
| `supset_sha` | Domain Leaf | `MDC-SUPSET/1#SUP-SHA` | Evaluates `SHA_LUC_SAT_6` (`kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, `dia_khong`, `dia_kiep`) with mandatory host/co-host self-exclusion via [supSet.js](../../../../../backend/src/knowledge/semantics/domainContracts/supSet.js). |
| `unresolved` | Quarantine Leaf | *(extended package)* | Fail-closed leaf with explicit non-empty `reason` string; always evaluates to `UNRESOLVED` (`reason: 'PREDICATE_LEAF_UNRESOLVED'`). |

---

## 3. Structural & Domain Validation (`validateSupportingPredicateAst`)

`validateSupportingPredicateAst(p2Unit, options = {})` performs five validation passes before returning an immutable summary:

### 3.1 Adversarial Input & Prototype-Pollution Quarantine
- Rejects any value where `util.types.isProxy(v)` is true across `p2Unit`, `options`, or nested AST nodes.
- Rejects any own property descriptor with a `get` or `set` accessor trap (`ACCESSOR_TRAP_FORBIDDEN`).
- Rejects prototype-pollution keys (`__proto__`, `constructor`, `prototype`) and non-plain prototype chains (`PROTOTYPE_POLLUTION_KEY_FORBIDDEN`).

### 3.2 `FORBIDDEN_BRIGHTNESS_5` Quarantine
Under `MDC-SUPBR/1#SUP-BR` ([supBr.js](../../../../../backend/src/knowledge/semantics/domainContracts/supBr.js)) and the primary witness matrix in [supbr-ext-primary-witness-matrix.v1.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json), only `van_khuc`, `kinh_duong`, and `da_la` have primary *Đẩu Số Toàn Thư* juan 1 (`L339–344`) 12-branch brightness grids. The five stars in `FORBIDDEN_BRIGHTNESS_5` are strictly quarantined:

- `van_xuong` (*Văn Xương*)
- `hoa_tinh` (*Hỏa Tinh*)
- `linh_tinh` (*Linh Tinh*)
- `ta_phu` (*Tả Phụ*)
- `huu_bat` (*Hữu Bật*)

If any unit hosted by one of `FORBIDDEN_BRIGHTNESS_5` declares `MDC-SUPBR/1#SUP-BR` in `requiredDecisions`, or if any `op: "brightness"` leaf targets one of those five stars, `validateSupportingPredicateAst` fails validation (`valid: false`) with `FORBIDDEN_BRIGHTNESS_5_DECISION_DECLARED` or `FORBIDDEN_BRIGHTNESS_5_LEAF_INVOKED` and populates `forbiddenBrightnessViolations`. Any source brightness qualifier on these five stars must remain an `op: "unresolved"` leaf classified under `OD-SUPBR-EXT-01`.

### 3.3 Mandatory Host & Co-Host Self-Exclusion (`EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH`)
For every `supset_ji`, `supset_sisha`, or `supset_sha` leaf:
1. `leaf.palaceId` must equal `p2Unit.palaceId`.
2. `leaf.hostStarId` must be explicitly specified and equal `p2Unit.starId`.
3. `leaf.cohostStarIds` must be an array of non-empty star IDs, and when the AST contains any `supgrp_cohost` leaf with `peerStarId`, every such `peerStarId` must appear in `leaf.cohostStarIds`.

Missing or mismatched host/co-host self-exclusion fails validation (`valid: false`) and populates `selfExclusionViolations`.

### 3.4 Decision Closure & Prerequisite Verification
- Computes `closedDecisions = closeDecisions(p2Unit.requiredDecisions)` via [contracts.js](../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js).
- Any domain operator leaf (`brightness`, `supctx_*`, `supgrp_cohost`, `supset_*`) whose required decision key is absent from `p2Unit.requiredDecisions` triggers `UNDECLARED_LEAF_DECISION_KEY:<key>`.
- Any prerequisite in `closedDecisions` absent from `p2Unit.requiredDecisions` is reported in `missingPrerequisiteDecisions`. When an executable leaf depends on the missing prerequisite (or when `options.strictPrerequisiteClosure === true`), validation fails with `MISSING_DECISION_PREREQUISITE:<key>`; when the decision is only declared documentarily on a unit whose tail is still quarantined behind `op: "unresolved"`, a warning `DOCUMENTARY_DECISION_PREREQUISITE_NOT_CLOSED:<key>` is emitted.

### 3.5 Extended Scope & Unresolved Leaf Classification
- `EXTENDED_SCOPE_CLASSIFIERS` classifies every unit across 8 source/scope categories:
  1. `J2_PALACE_VERSE_553_847` — *Đẩu Số Toàn Thư* juan 2 twelve-palace verses (`L553–847`).
  2. `PRE_J2_553_STAR_ESSAY` — *Đẩu Số Toàn Thư* juan 2 pre-`L553` individual star essays (`L345–551`, Batch N and `P2:dia_kiep:menh:1`).
  3. `TOAN_THU_QA_SHEN_MING` — *Đẩu Số Toàn Thư* juan 3 Q&A `Thân/Mệnh` dual-anchor prose (`L80–266`).
  4. `TAN_BIEN_MENH_COMMA_THAN` — *Tử Vi Đẩu Số Tân Biên* `Mệnh, Thân` comma-header palace sections.
  5. `TAN_BIEN_CHAPTER_INTRO_CAUTION` — *Tân Biên* chapter-intro caution prose requiring `Thân/Mệnh` scope separation.
  6. `TEMPORAL_D7_ANNUAL_POINTER` — Annual / roving pointer clauses (`Tiểu Hạn`, `Thái Tuế`, `Lưu Niên`) gated by `MDC-D7/1`.
  7. `W1_PRIMARY_RESTORATION` — W1 primary woodblock transcription restorations (*Văn Khúc Phúc Đức*, *Thiên Mã Phu Thê*).
  8. `J3_LOCATOR_VERSE` — Juan 3 locator/anchor verses (*Thiên Khốc / Thiên Hư*).
- `classifyUnresolvedLeaf(reason, context)` deterministically maps every `op: "unresolved"` leaf to its exact extended decision package in [supporting-extended-blockers-spec.v1.draft.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json):
  - `OD-SUPBR-EXT-01` (`SUP-BR-EXT`): brightness qualifiers (`HAM_DIA`, `DAC_DIA`, `TEMPLE_BRIGHTNESS`) on stars outside the 3-star `SUP-BR` table (`van_xuong`, `hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`) and composite major-star brightness dependencies (`CHINH_TINH_BRIGHTNESS_DEPENDENCY`).
  - `OD-SUP-VERB-HAO-01` (`SUP-VERB-EXT`): the 18 tail-verb / formation / secondary-effect clauses decomposed in [verb-hao-18-clause-decomposition.v1.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json) (`VERB_HAO`, `TAIL_VERB_HUU`, `COMPOSITE_FORMATION_OR_VERB`, `SECONDARY_STAR_COOCCURRENCE_OR_BRIGHTNESS`).
  - `OD-SUP-THAN-01` (`SUP-THAN-ANCHOR` / `SUP-PRE553-SCOPE`): pre-`L553` star-essay scope (`ESSAY_BEFORE_J2_553_SCOPE`) and `Thân/Mệnh` compound header / Q&A routing audited in [than-and-w1-leads-audit.v1.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json).
  - `MDC-D7/1` (`D-7-TEMPORAL`): temporal / annual pointer leaves (`TEMPORAL_TIEU_HAN_SCOPE`).

---

## 4. Kleene Strong Three-Valued Logic & Trace Engine (`evaluateWave6SupportingUnitWithTrace`)

`evaluateWave6SupportingUnitWithTrace(p2Unit, chart, options = {})` wraps `evaluateSupportingPendingUnit` from [supportingPendingEval.js](../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js) and builds a deterministic bottom-up AST trace (`traceRoot`, `leafSummaries`, `invariants`).

### 4.1 Truth-Value Domain & Precedence
Every AST node evaluates to one of four canonical statuses:
- `MATCH` (Kleene `TRUE`)
- `DOES_NOT_APPLY` (Kleene `FALSE`)
- `UNRESOLVED` (Kleene `UNKNOWN` — missing chart evidence, unactivated decision gate, or quarantined `op: "unresolved"` leaf)
- `EXCLUDED` (Domain contract structural exclusion, e.g., missing host star / co-host star in palace on a `supset_*` or `supctx_zone_tail` node, or unknown star/tier)

### 4.2 Kleene Truth Tables (`and` / `or`)

#### Conjunction (`op: "and"`)
`EXCLUDED` takes immediate short-circuit precedence; otherwise `DOES_NOT_APPLY` dominates `UNRESOLVED`, and `UNRESOLVED` dominates `MATCH`:

| `and(A, B)` | `MATCH` | `DOES_NOT_APPLY` | `UNRESOLVED` | `EXCLUDED` |
| --- | --- | --- | --- | --- |
| **`MATCH`** | `MATCH` | `DOES_NOT_APPLY` | `UNRESOLVED` | `EXCLUDED` |
| **`DOES_NOT_APPLY`** | `DOES_NOT_APPLY` | `DOES_NOT_APPLY` | `DOES_NOT_APPLY` | `EXCLUDED` |
| **`UNRESOLVED`** | `UNRESOLVED` | `DOES_NOT_APPLY` | `UNRESOLVED` | `EXCLUDED` |
| **`EXCLUDED`** | `EXCLUDED` | `EXCLUDED` | `EXCLUDED` | `EXCLUDED` |

#### Disjunction (`op: "or"`)
`EXCLUDED` takes immediate short-circuit precedence; otherwise a clean `MATCH` limb satisfies the disjunction (`or(MATCH, UNRESOLVED) === MATCH`), while if no limb is `MATCH` and at least one limb is `UNRESOLVED`, the disjunction remains fail-closed (`or(DOES_NOT_APPLY, UNRESOLVED) === UNRESOLVED`):

| `or(A, B)` | `MATCH` | `DOES_NOT_APPLY` | `UNRESOLVED` | `EXCLUDED` |
| --- | --- | --- | --- | --- |
| **`MATCH`** | `MATCH` | `MATCH` | `MATCH` | `EXCLUDED` |
| **`DOES_NOT_APPLY`** | `MATCH` | `DOES_NOT_APPLY` | `UNRESOLVED` | `EXCLUDED` |
| **`UNRESOLVED`** | `MATCH` | `UNRESOLVED` | `UNRESOLVED` | `EXCLUDED` |
| **`EXCLUDED`** | `EXCLUDED` | `EXCLUDED` | `EXCLUDED` | `EXCLUDED` |

### 4.3 Clean-Limb Partial Match in Prepared Cohorts
Across the 105 prepared cohorts in Batches A–N (`docs/engineering/release-preparation/supporting-wave5-batches/batch-*/batch.v1.json`), exactly 6 units contain an `op: "or"` node pairing a clean executable limb with an `op: "unresolved"` limb:
1. `P2:linh_tinh:huynh_de:1` ([batch.v1.json](../../supporting-wave5-batches/batch-f-supctx-ext-gated/batch.v1.json))
2. `P2:van_khuc:quan_loc:1` ([batch.v1.json](../../supporting-wave5-batches/batch-g-supbr-ext-gated/batch.v1.json))
3. `P2:van_khuc:tat_ach:1` ([batch.v1.json](../../supporting-wave5-batches/batch-g-supbr-ext-gated/batch.v1.json))
4. `P2:hoa_tinh:no_boc:1` ([batch.v1.json](../../supporting-wave5-batches/batch-h-supset-ext-gated-1/batch.v1.json))
5. `P2:linh_tinh:dien_trach:1` ([batch.v1.json](../../supporting-wave5-batches/batch-h-supset-ext-gated-1/batch.v1.json))
6. `P2:linh_tinh:no_boc:1` ([batch.v1.json](../../supporting-wave5-batches/batch-h-supset-ext-gated-1/batch.v1.json))

When the clean limb evaluates to `MATCH`, the disjunction evaluates to `MATCH` via valid classical sufficient condition. When the clean limb evaluates to `DOES_NOT_APPLY`, the unresolved limb is **never** coerced to `DOES_NOT_APPLY` — the disjunction evaluates to `UNRESOLVED` (`reason: 'PREDICATE_LEAF_UNRESOLVED'`).

---

## 5. Anti 2 -> Anti 1 Integration Patch Blueprint

When Anti 1 integrates Wave 6 semantic predicate validation into the canonical domain-contract test and preflight pipeline (without modifying `backend/src/` during Wave 6 swarm execution), apply the following blueprint:

1. **Preflight Batch Gate:**
   Import `validateSupportingPredicateAst` and `evaluateWave6SupportingUnitWithTrace` from `backend/private/supportingWave6/wave6SemanticPredicates.js` in private batch-admission runners before any candidate is staged for editorial packaging.
2. **Mandatory Invariant Assertions per Candidate:**
   - Assert `validateSupportingPredicateAst(candidate.p2Unit).valid === true`.
   - Assert `validateSupportingPredicateAst(candidate.p2Unit).forbiddenBrightnessViolations.length === 0`.
   - Assert `validateSupportingPredicateAst(candidate.p2Unit).selfExclusionViolations.length === 0`.
   - Assert `evaluateWave6SupportingUnitWithTrace(candidate.p2Unit, controlChart).kleeneStatus === 'UNRESOLVED'` under live `AUTHORITY_V2`.
   - Assert `evaluateWave6SupportingUnitWithTrace(candidate.p2Unit, controlChart, { activeDecisions }).invariants.delegatedParityVerified === true` and `unresolvedNeverReinterpretedAsFalse === true` across all witness controls.
3. **Extended Decision Promotion Path (`OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01`, `MDC-D7/1`):**
   Keep all `op: "unresolved"` leaves fail-closed until the Owner adopts an explicit decision record under `docs/planning/adoption/` and Anti 1 updates `AUTHORITY_V2` in [contracts.js](../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js).
