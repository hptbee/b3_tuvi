# T01 contract readiness and proposed delta

**Research label:** `b3.m7-t01-contract-delta/1`, **`PROPOSED_NOT_ADOPTED`**. This is a proposed delta to `b3.temporal-canonical-proposal/1` ([AA1 proposal](../../../engineering/INTERPRETATION_TEMPORAL_CLAUSE_PROPOSAL.md), `temporalCanonicalProposal.js`). It is not an adoption.

Adoption requires, separately:
- independent contract review;
- owner adoption ([OD-P7-T01-SCOPE-01](../../../planning/OD_P7_T01_SCOPE_DECISION.md) condition 1).

Nothing here authorizes execution or publication.

Current digests observed at base `65aa2417`:
- canonical proposal `contentDigest`: `ac68227f898c03a6e73c7c36e349452959f443a326b58f5685dce7bc808c20e9`;
- prepared definition `contentDigest`: `fb9bf287737c3600265adf992b491cf8027b5cf6d56e22a95beae25788ec0d6e`;
- `evidenceRevision`: `d356d38604560685f50feb09dd8745b2d4eb314ad832005813aee85170a806c1`.

## 1. Inventory

| Item | State | Evidence |
| --- | --- | --- |
| Scope tuple, `MIXED / EMPHASIS_ONLY`, `none_stated` exclusion | **OWNER-DECISION recorded** (`SCOPE_APPROVED_CONTRACT_PENDING`) | OD-P7-T01-SCOPE-01/v1 §3, §5 |
| Clause, spans and hashes Q-TAISUI / W1-TAISUI | **VERIFIED** (bytes and presence; not authenticated) | [SOURCE_VERIFICATION §1](SOURCE_VERIFICATION.md#1-clause-and-full-section), validator |
| Pointer = viewing lunar-year branch, no natal rotation | **VERIFIED** in code and against the arithmetic oracle, 40 scenarios | `temporalStructure.js`; scenarios.json |
| Natal Mệnh operand = physical Mệnh of the recast committed chart | **VERIFIED** (engine agrees with the independent An Mệnh arithmetic in every available scenario) | scenarios.json `independent` |
| Uncertain natal date closes T01 readiness and binding (M4 task 2) | **VERIFIED, implemented** (PR #270) | S-U01 to S-U03, S-R10 |
| Uncertain view lunar year, bare civil year, missing or other timezone or boundary give no pointer | **VERIFIED** | S-U04, S-U05, S-U07 to S-U10 |
| Stale chart digest, unsupported tuple, foreign period, forged operand or availability rejected | **VERIFIED** | S-R01 to S-R04, S-R09 to S-R11 |
| Typed temporal definition/instance identity, operand bindings | **PROPOSED** (AA1 + this delta §2–§3) | — |
| Label mapping (`QUANSHU_MING_QING` ↔ `P7-C-TAISUI`; `LUU_THAI_TUE` ↔ `luu_thai_tue`; three origin layers) | **PROPOSED**; needs adoption | `mapping` in the canonical proposal |
| Status precedence for T01: the frozen eight-row contract, preceded by two rejection steps (nine rows in §6) | **PROPOSED**. This delta adds the rejection steps, the reason-code classes and operand conventions. | §6 |
| Operand-convention decisiveness (leap, 23h, year boundary) | **PROPOSED here; OWNER-DECISION needed** | §5, D-T01-3 |
| 子/癸 example attachment | **UNRESOLVED; OWNER-DECISION** | D-T01-2 |
| Rule E cross-layer relations | **BLOCKED** on M3/M5 | §7 |
| Contract adoption, execution, editorial review, publication | **NOT DONE** | OD record §3 conditions 1–5 |

## 2. Gaps found in current code (read-only observation)

| # | Gap | Evidence | Proposed resolution |
| --- | --- | --- | --- |
| G-1 | CURRENT_STATUS F-02/F-24 say the T01 natal uncertainty guard is missing; PR #270 implemented it | S-U01 to S-U03 | Planning-doc correction (owner/maintainer). Not changed here. |
| G-2 | `buildTemporalClauseReadiness` reports `calculationReadiness: READY` and emits a `PERIOD_POINTER_BRANCH` for a caller-supplied `yearBranch` with no viewing lunar year. `buildTemporalCanonicalBinding` reports `NOT_EVALUABLE` with **empty** `reasonCodes`. | S-U06 | Require `viewingLunarYear !== null` in readiness. Add reason `MISSING_VIEW_LUNAR_YEAR_IDENTITY` to the binding. Make the canonical binding the only evaluator input. |
| G-3 | Natal conventions that change Mệnh appear only as context `reasonCodes`, not on the Mệnh operand. The AA1 counterfactual rule covers AST nodes only. | S-P06, S-P07, S-N07, S-N08 | §5 operand conventions |
| G-4 | The year boundary is decisive inside the Tết/Lập Xuân window. No alternative can be computed (B3 has no solar terms). | S-N02, S-N03 | §5; D-T01-3 |
| G-5 | A conflicting `yearBranch` or a view before the natal year gives binding `availability: NOT_EVALUABLE`, the same shape as a missing input | S-R05, S-R06 | §6 `REJECTED_REQUEST`, before applicability |
| G-6 | Unregistered `ageConvention` / `leapMonth` values are accepted silently on a T01 request. They enter `contextId`, but no reason is reported. | S-R12 | One outcome: `REJECTED_REQUEST` with `UNSUPPORTED_CONVENTION_VALUE` (§6 step 0b). Registered but irrelevant values never block (S-P09). |
| G-7 | Role names collide: `sourceProfileId` = `QUANSHU_MING_QING` in research-evidence and the proposal mapping, but `P7-C-TAISUI` in the request; the binding maps technical `sourceProfileId` to `researchProfileId` | `temporalCanonicalProposal.js` mapping; S-R02 | §3 role fields; the mapping is decided by D-T01-4 and implemented by E-6 after adoption |
| G-8 | The prepared definition's right operand `NATAL_MENH_BRANCH` carries the temporal `calculationProfileId` and source `QUANSHU_MING_QING`. Natal Mệnh is computed by the natal profile. | `prepareTemporalClauseDefinition('P7-T01').condition.right` | §3 |
| G-9 | Binding operands carry only `contextId`/`periodId`; the full identity lives on the binding object | `buildTemporalCanonicalBinding` | §3 per-operand `bindingDigest` |
| G-10 | The phrase 禍福尤緊 occurs twice in W1 | SOURCE_VERIFICATION §1 | §4 span-bound identity. Current code already checks exact spans (`temporalCanonicalProposal.js:31-38`), so only a regression test is needed (E-9). |
| G-11 | A profile evidence pin mismatch gives context `BLOCKED_SOURCE` and binding `NOT_EVALUABLE`, the same shape as a missing input | S-R15 (code inspection) | `REJECTED_BINDING` with `SOURCE_EVIDENCE_PIN_MISMATCH` (§6 step 0a) |

## 3. Proposed identity and input binding

**Role fields (replace overloaded names).**

```text
sourceFamilyId          = QUANSHU_MING_QING                         (research/source family)
researchProfileId       = P7-C-TAISUI                               (research profile; also the technical request's sourceProfileId)
calculationProfileId    = quanshu-ming-qing-year-branch-palace-v1
domainPeriod            = LUU_THAI_TUE        technicalPeriodKind = luu_thai_tue
originLayers            = { source: LUU_THAI_TUE, preparation: PERIOD, technical: LUU_THAI_TUE_POINTER }
```

- Bind one typed `mapping` record into the definition digest.
- The evaluator accepts only technical labels on input and resolves source labels through the record.
- There is no alias in either direction:
  - `sourceProfileId: QUANSHU_MING_QING` is rejected (S-R02);
  - `periodKind: LUU_THAI_TUE` is rejected (S-R03).

**Definition revision** (immutable). It binds:
- `unitId temporal:QUANSHU_MING_QING:P7-T01`;
- the prepared definition `contentDigest`;
- the canonical proposal `contentDigest`;
- `evidenceRevision`;
- the source span pins (path, lines, LF hash, file hash) for Q-TAISUI, W1-TAISUI, Q-HEADINGS and Q-ANNUAL;
- the mapping record;
- the status-contract version;
- `contractRevision`.

Any byte change gives a new revision.

**Evaluation instance.** It binds:
- `definitionDigest`;
- `natal { chartId, revision (chartDigest), conventionDigest (LOCAL_PROFILE) }`;
- `contextId`;
- `period { id, viewingLunarYear, yearBranch }`;
- `calendarProvenance { convention: b3-vietnamese-utc7/v1, overridesSha256, viewCertainty, natalCertainty, conventionReasons }`;
- `profileEvidenceDigest`;
- `evaluatorRevision`.

**Operands.**
- **Left:** `PERIOD_POINTER_BRANCH`, technical layer `LUU_THAI_TUE_POINTER`, calculation `quanshu-ming-qing-year-branch-palace-v1`.
- **Right:** `NATAL_MENH_BRANCH`, layer `NATAL`. It binds the natal profile (`b3-normalized-natal-v1`, `natalConventionDigest`), **not** the temporal calculation profile (corrects G-8).
- **Both:** carry `bindingDigest = digest(instance identity)` and a TY_ZERO index (0–11 integer). Out-of-range, one-based or Dần-first values are rejected.

## 4. Source provenance

Identity binds spans, not strings. W1 has two 禍福尤緊 (G-10). Required provenance on any result:
- the span pins above;
- `witnessFamilies [QING_TRANSCRIPTION_FAMILY, MING_PRINT_AI_ONLY]`;
- `authenticated: false`, `rights: UNRESOLVED`, `traditionalValidation: NONE`, `sourceFidelity: NOT_REVIEWED`.

These are disclosures. They are never permissions.

## 5. Operand conventions (new section)

A convention that derives an operand is an **operand convention**. It differs from an AST node:

| Code | Operand | Recorded alternative | Realizable now |
| --- | --- | --- | --- |
| `NATAL_LEAP_MONTH_CONVENTION` | Mệnh | Other month of the leap pair | Yes (arithmetic) |
| `NATAL_YEAR_TY_ROLLOVER_CONVENTION` | Mệnh | Next lunar day (lunar 1/1 when it is Tết eve) | Yes (calendar) |
| `YEAR_BOUNDARY_TET_VN_CONVENTION` | Pointer | 立春 branch (pointer ±1) inside the window `[min(Tết, 02-03), max(Tết−1, 02-05)]` | Window: yes. Exact Lập Xuân: no (AI-recall bounds) |
| `VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR` | Period existence | No flowing year: `NOT_EVALUABLE`. The owner chooses which reading is the default (D-T01-3b; S-P08). | Yes |
| `B3_VIETNAMESE_UTC7_V1`, `CALENDAR_FUTURE_DELTA_T_EXTRAPOLATED` | Both | None registered | Disclosed; nondecisive |

**Rule.** A convention is decisive when its recorded alternative changes the condition truth. `VIEW_PRECEDES_BIRTH` is decisive only for positives, because its alternative removes the period.
- Decisive and nondecisive conventions are listed on every result, negatives included.
- `SOURCE_STATED` nodes are never neutralized.
- For the year boundary, an in-window date is decisive when either neighbouring branch flips the truth.

## 6. Status conditions (MATCH / NO_MATCH / UNKNOWN)

Applied top to bottom. Steps 0a and 0b come before the frozen eight-row research contract, which follows as steps 1 to 7. Together that is nine rows; EXCLUDED cannot occur because the only exclusion is `none_stated`.

This is implemented as the reference function `referenceOutcome` in the validator. It is a check, not an evaluator.

| Step | Condition | Result |
| --- | --- | --- |
| 0a | Untrusted binding or evidence | `REJECTED_BINDING` (no applicability status) |
| 0b | Request internally inconsistent or using an unregistered convention value | `REJECTED_REQUEST` |
| 1 | A required operand is absent or uncertain | `NOT_EVALUABLE`. Not `UNRESOLVED`. |
| 2 | `same_branch(pointer, Mệnh)` false | `DOES_NOT_APPLY` (decisive conventions retained) |
| 3 | Exclusion `none_stated` | Evaluates NO_MATCH, so `EXCLUDED` is unreachable |
| 4 | A semantic UNRESOLVED leaf | `UNRESOLVED`. There is none under D-T01-2 options A and B. Under option C, every MATCH becomes `UNRESOLVED`. |
| 5 | A live declared peer (APPLIES or UNRESOLVED) | `CONTESTED`. None is declared today; Rule E is pending (§7). |
| 6 | MATCH with ≥1 decisive operand convention | `APPLIES_UNDER_CONVENTION` |
| 7 | MATCH otherwise | `APPLIES` |

**Reason codes.** Each code belongs to exactly one of steps 0a, 0b and 1, so each input has one outcome. A non-applicability outcome always names at least one code. The validator's `REASON_CLASSES` enforces this. Codes marked † are introduced by this delta; current code does not emit them.

| Step | Codes |
| --- | --- |
| 0a `REJECTED_BINDING` | `INVALID_BIRTH_INPUT`, `INVALID_CALENDAR_INPUT`, `INVALID_COMMITTED_CHART`, `STALE_OR_MISMATCHED_NATAL_CHART`, `CONFLICTING_NATAL_CALENDAR`, `INVALID_TEMPORAL_REQUEST` (schema; e.g. view year 2200), `UNSUPPORTED_SOURCE_CALCULATION_PERIOD_BINDING`, `UNSUPPORTED_TEMPORAL_CANONICAL_BINDING`, `UNTRUSTED_TEMPORAL_NATAL`, `UNTRUSTED_TEMPORAL_CONTEXT`, `SOURCE_EVIDENCE_PIN_MISMATCH`, `TEMPORAL_SOURCE_PIN_MISMATCH`, `TEMPORAL_CANONICAL_SOURCE_PIN_MISMATCH`, `BINDING_REDERIVATION_MISMATCH`† (foreign or forged binding) |
| 0b `REJECTED_REQUEST` | `CONFLICTING_VIEW_CAN_CHI`, `CONFLICTING_VIEW_BRANCH`, `VIEW_YEAR_BEFORE_NATAL_YEAR`, `VIEW_DATE_BEFORE_NATAL_YEAR`, `INVALID_VIEW_DATE` (e.g. 2032-02-30, which passes the schema), `VIEW_DATE_OUTSIDE_CALENDAR`, `DERIVED_AGE_REQUIRES_VIEW_DATE`, `CONFLICTING_EXPLICIT_AGES`, `INVALID_TEMPORAL_OPTIONS`, `UNSUPPORTED_CONVENTION_VALUE`† |
| 1 `NOT_EVALUABLE` | `NATAL_CALENDAR_BOUNDARY_UNCERTAIN`, `CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN`, `OUTSIDE_PRODUCT_RANGE`, `CIVIL_YEAR_NOT_ACCEPTED`, `MISSING_VIEW_YEAR_IDENTITY`, `missing_view_year_branch`, `MISSING_VIEW_LUNAR_YEAR_IDENTITY`†, `TIMEZONE_UNSPECIFIED`, `UNSUPPORTED_TIMEZONE`, `YEAR_BOUNDARY_UNSPECIFIED`, `UNSUPPORTED_YEAR_BOUNDARY` |

**Convention registry for step 0b.**
- `ageConvention`: `caller_supplied_nominal_age`, `lunar_year_difference_plus_one`.
- `yearBoundary`: `lunar_new_year`, plus `lap_xuan`, which is named but not admitted and so gives step 1 `UNSUPPORTED_YEAR_BOUNDARY`.
- `leapMonth`: `not_applied`.

Any other value gives `UNSUPPORTED_CONVENTION_VALUE` (S-R12). Valid but irrelevant inputs, such as a nominal age or the derived-age convention with a dated view, never block (S-P09).

Every result carries `executionAuthorization: NONE` until adopted, and `publication: WITHHELD` always. An applicability result never grants release.

## 7. Rule E and peers

- **Declared peers:** `[]`.
- **Cross-layer overlap:** `NOT_DECLARED`. It is disclosed, not treated as false.
- **Anchor:** natal function Mệnh.

A future natal Mệnh unit with a declared `peerEffect` against T01 would make T01 `CONTESTED` before conventions. That needs M5's explicit cross-palace semantics and M3's natal units.

## 8. Stale profile and revision rejection

| Stale item | Current behaviour | Proposed |
| --- | --- | --- |
| Natal chart digest | `STALE_OR_MISMATCHED_NATAL_CHART` (S-R01) | Keep: `REJECTED_BINDING` |
| Profile evidence pins | Context `BLOCKED_SOURCE` / `SOURCE_EVIDENCE_PIN_MISMATCH`; binding `NOT_EVALUABLE` (code inspection, `temporalContext.js:55-60,111,127-135`; S-R15) | `REJECTED_BINDING`, not `NOT_EVALUABLE` (G-11). The reference function and S-R15 encode this. |
| Definition/source pins | Throws `TEMPORAL_CANONICAL_SOURCE_PIN_MISMATCH` / `TEMPORAL_SOURCE_PIN_MISMATCH` | Keep: `REJECTED_BINDING` |
| Contract or evaluator revision | Not bound | Add `contractRevision` / `evaluatorRevision` to the instance. A cached result with any other revision is recomputed, never reused. |
| Context/period | Exact rederivation (`validateTemporalCanonicalBinding`) | Keep (S-R09 to S-R11) |

## 9. Private/public boundary

- Results are private, behind the authenticated preview only.
- Never log or persist birth inputs, operands or raw source text.
- `contextId` is a digest, not anonymization.
- The public DTO `b3.v3-public-interpretations/1` is natal-only. It cannot carry T01. A temporal extension needs:
  - a separate versioned schema;
  - a context/selection binding;
  - registered digest-bound editorial review;
  - an explicit **owner publication authorization** (M7 item 5; T01 never auto-publishes).
