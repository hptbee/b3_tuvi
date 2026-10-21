# C: claim-relation and precedence diagnostics

**Status:** internal engineering infrastructure, branch `claude/se-contradiction` from `claude/reland-semantics-contract`, 2026-10-21, AI work (model `claude-opus-5-5`). This is not a Source Review score, an owner or panel decision, a c9 case, human or expert verification, or a release. It changes no claim, decision record, binding, eligibility predicate, pipeline semantics, `publicAnalysis`, route or `RECORD_GRANTS`. The existing contradiction path (`pipeline.js:69`, `:113`, `synthesis.js:14`, `wholeChart.js:21`) is unchanged and does not read anything added here.

Inputs: [CONTRADICTION_FRAMEWORK](../CONTRADICTION_FRAMEWORK.md) (classes §3.1, who may declare §3.3) and [CLAIM_SEMANTICS_CONTRACT](../CLAIM_SEMANTICS_CONTRACT.md) (§4 declarations, §7 candidates C1–C20).

## 1. What was added

| File | Role |
| --- | --- |
| `backend/src/knowledge/semantics/contradictionDiagnostics.js` | Pure module with no imports. Validates relation declarations and diagnoses co-firing pairs. Nothing under `backend/src` imports it. |
| `docs/knowledge/claim-relations.proposed.json` | The §7 candidates as **inactive** proposals. Nothing is approved. |
| `backend/test/semanticContradiction.test.mjs` | Schema tables, synthetic diagnosis, file coverage, §7 tuples, 1152-chart cohort, and the not-wired check. |

The per-chart shadow report built on `diagnoseCoFiring` (`relationShadowForChart`) is in [H_SHADOW_RELATIONS](H_SHADOW_RELATIONS.md). It is the module's only consumer and is itself imported by nothing under `backend/src`.

## 2. API

```
RELATION_STATES = ['COMPLEMENTARY', 'DISTINCT_CONTEXT', 'UNRESOLVED', 'SOURCE_PROFILE_DISAGREEMENT', 'APPROVED_CONTRADICTION']
INACTIVE_ONLY_STATES = ['SOURCE_PROFILE_DISAGREEMENT']
validateRelationDeclaration(d, { knownClaimIds?, claims? }) -> { ok, errors: [{ code, path }] }
diagnoseCoFiring(firings, declarations, { knownClaimIds, claims?, sourceProfile?, knownProfiles? }) -> PairRecord[]
validateProposedRelations(doc, { knownClaimIds?, knownFormationIds? }) -> { ok, errors }
```

### 2.1 Declaration schema `claim-relation/v1`

| Key | Rule |
| --- | --- |
| `version` | Exactly `claim-relation/v1`. |
| `id` | Lower-case slug. |
| `claims` | Two distinct non-empty claim ids in code-unit order. A self-relation is rejected. With `knownClaimIds`, both ids must be known. |
| `state` | One of `RELATION_STATES`. |
| `claimProfiles` | Required on `SOURCE_PROFILE_DISAGREEMENT`, forbidden on every other state. Two non-empty profile ids aligned with `claims`. They must differ, and `sourceProfile` (the profile the record is kept in) must be one of them. With `options.claims`, each entry must equal that claim's real `sourceProfile` (`claim_profile_mismatch`). |
| `sourceProfile` | Non-empty. A relation lives inside one profile (contract §0). |
| `evidenceRefs` | Non-empty list of unique non-empty strings. |
| `activation` | `inactive` or `approved`. |
| `approval` | Required when `approved`, forbidden when `inactive`. It is `{ decisionRef, reviewers, evidenceTuple }`, no other key (contract §4.2, §4.3). `decisionRef` is an owner-decision register id: `D-nn`, `X-nn` or `Q-<AREA>-nn` such as `Q-BR-05`. A path or free string is rejected. `reviewers` lists at least two distinct non-empty reviewer ids. `evidenceTuple` is the contract's c9 cast tuple `[year, month, day, hour, gender]`: integers, month 1–12, day 1–31, hour 0–23, gender ±1. The earlier `approvalRef` string is gone and is now rejected as an unknown key. |
| `precedence` (optional) | `{ winner, scope: { sourceProfile } }`. The winner is one of the pair. The scope equals the declaration's profile. It is allowed only on `DISTINCT_CONTEXT`, because specific-over-general is the documented remedy for that class only. A contradiction never selects a winner (`engine/contradiction.js`). |

Any other key is rejected. `APPROVED_CONTRADICTION` requires `activation: 'approved'`. `SOURCE_PROFILE_DISAGREEMENT` (contract §4.1, framework MULTIPLE_TRADITIONS) is **inactive-only**: the schema accepts it with either activation, but it never yields an effect, because it is settled by profile selection (contract §4.4), never by an edge. It also cannot carry `precedence`.

**Version.** The schema stays `claim-relation/v1`. No bump is needed: the new state and the `claimProfiles` key are additive, every record that validated before validates the same way with the same meaning, and a reader that predates them rejects such a record (`bad_state` or `unknown_key`), which fails closed. A bump would be needed only if an existing record changed meaning; none does. The contract label `DIFFERENT_CONTEXT` is called `DISTINCT_CONTEXT` here. `GENUINE_CONTRADICTION` becomes a state only after approval, as `APPROVED_CONTRADICTION`.

### 2.2 `diagnoseCoFiring`

Input: the claims that are eligible on one chart, as `{ claimId, palace }`, or as ids whose palace comes from `options.claims`. More than `MAX_FIRINGS` (64) firing entries throws a `RangeError`: pairs grow quadratically, and the catalog has 14 claims. Unknown ids, missing palaces, invalid declarations, duplicate declaration ids and two declarations for one pair in one profile all throw (fail closed). Output: one record per unordered pair, sorted, independent of input order:

```
{ pair, sharedPalaces, structuralState, declarationId, declaredState, activeEffect, reasons }
```

- `structuralState` depends only on structure. A pair sharing a palace is `UNRESOLVED`, since structure cannot settle it. A cross-palace pair is `DISTINCT_CONTEXT`. Structure never yields `APPROVED_CONTRADICTION`, and a declaration never changes `structuralState`.
- `declaredState` is the matching declaration's state, or `null`. With `options.sourceProfile`, declarations of other profiles are ignored. Without it, a pair with declarations in more than one profile gets `null` and the reason `several_profile_declarations_select_a_profile`.
- `activeEffect` is `CONTRADICTION` only when all of these hold:
  - the declaration is an `approved` `APPROVED_CONTRADICTION` with a full `approval`;
  - the two claims share a palace. This mirrors the runtime edge, which exists only within one statement (`pipeline.js:69`);
  - both claims' `sourceProfile` values come from `options.claims` and equal the declaration's `sourceProfile`.

  The last condition applies contract §0 and §4.1: a cross-profile pair is a SOURCE_PROFILE_DISAGREEMENT and never yields `contradicts`. Every other record has `NONE`. That covers:
  - every `SOURCE_PROFILE_DISAGREEMENT` declaration, approved-shaped or not (`source_profile_disagreement_never_active`; `PROFILE_MISMATCH` when its `claimProfiles` disagree with the claims);
  - inactive declarations;
  - approved non-contradiction states;
  - cross-palace pairs;
  - a profile mismatch, which reports `PROFILE_MISMATCH` on any declaration, approved or not;
  - unknown profiles, which report `PROFILE_UNVERIFIED` (fail closed);
  - recorded precedence.
- `options.knownProfiles` (optional): only these source profiles count as known. A claim of any other profile is treated as unknown (fail closed).
- Reason codes: `source_profile_disagreement_never_active`, `same_palace_cofire`, `different_palace_cofire`, `different_source_profiles_not_compared`, `no_declaration`, `declaration_outside_profile_scope_ignored`, `several_profile_declarations_select_a_profile`, `PROFILE_MISMATCH`, `declaration_inactive_no_effect`, `approved_declaration_no_contradiction_effect`, `approved_contradiction_cross_palace_no_effect`, `approved_contradiction_profile_mismatch_no_effect`, `PROFILE_UNVERIFIED`, `approved_contradiction_active` and `precedence_recorded_no_runtime_effect`.

`activeEffect` is a diagnostic value. Nothing consumes it. Wiring it into the pipeline would be a separate, owner-approved change.

## 3. Proposed data

**Location: `docs/knowledge/claim-relations.proposed.json`, not `backend/src/data/`.** The reasons:

- `backend/src/data/` holds engine runtime tables that `src` code imports.
- `docs/knowledge/` holds the reviewed knowledge records this file describes: `interpretation-claims.json` and the decision records.
- Keeping the file outside `src` means no runtime import path exists. The test pins that no `backend/src` file names it.

| List | Content | Count by state |
| --- | --- | --- |
| `declarations` | §7 candidates naming two eligible interpretation claims: C1 (#2 × #6, Tài Bạch). | COMPLEMENTARY 1 |
| `claimFormationCandidates` | C2 (#1 × `kinh_da_giap_menh`, `tan-bien`), C17 and C18 (#13 and #14 × `hoa_cai_cu_phu_the`, `bound-source`). | UNRESOLVED 3 (contract classes: UNRESOLVED 1, DIFFERENT_CONTEXT 2) |
| `claimClauseCandidates` | C3–C16: one claim against a clause, tail or reciprocal entry of its own source. There is no second claim. | COMPLEMENTARY 5, DISTINCT_CONTEXT 2, UNRESOLVED 7 |
| `notEncoded` | C19 (cross-palace; derived structurally per chart) and C20 (the four structurally exclusive same-palace pairs, 0 co-fire; the contract assigns no class). | — |

Every record is `activation: 'inactive'`. `validateProposedRelations` rejects anything approved, any `APPROVED_CONTRADICTION`, a clause candidate in state `SOURCE_PROFILE_DISAGREEMENT` (a clause of the claim's own entry shares its profile: `clause_candidate_single_profile`), and a formation candidate whose state is not `UNRESOLVED`. An inactive `SOURCE_PROFILE_DISAGREEMENT` declaration is accepted.

**Cross-profile re-check (2026-10-21, branch `claude/shadow-relations`).** No record was reclassified:

- C1, the only two-claim declaration, is #2 × #6, both `quanshu-iztro-2f00e2ab`.
- C2 is #1 × `kinh_da_giap_menh`, both `tan-bien`.
- C17 and C18 pair a quanshu claim with a `bound-source` formation. They are cross-profile, but the contract keeps them `DIFFERENT_CONTEXT`: the formation carries no outcome, and only an attached interpretation would make them a SOURCE_PROFILE_DISAGREEMENT candidate (§7 C17).
- The one measured cross-profile claim pair (#1 × a quanshu claim, under C19) is cross-palace, so it is `DISTINCT_CONTEXT`.

§7 counts SOURCE_PROFILE_DISAGREEMENT **0**, because #1 is the only `tan-bien` claim and no Juan2 claim targets Mệnh. The test pins all of these facts. A formation target has no runtime edge type (contract §4.3), so its relation stays `UNRESOLVED` in this layer. Every formation record carries `stateReason: 'NO_FORMATION_EDGE_TYPE'`, and the validator requires it. That marks `UNRESOLVED` as a limitation of this layer, not the relation class. Each formation record keeps the §7 label in `contractClass`, so C17 and C18 still read `DIFFERENT_CONTEXT`. Clause candidates keep `contractClass` too. Their `clause` slugs name the clause without quoting protected text. No `contradicts` or `supports` key was added to `interpretation-claims.json`. The test pins this.

## 4. Evidence (test `semanticContradiction.test.mjs`)

- **(a)** The five-state list and `INACTIVE_ONLY_STATES`. A SOURCE_PROFILE_DISAGREEMENT schema table: 3 accept cases and 9 reject cases. The rejects cover missing, malformed, equal or swapped `claimProfiles`, a same-profile pair, a recording profile outside the pair, and precedence. Accept table (9 cases plus option forms) and reject table (39 cases, exact error codes). The reject cases include the approval object: missing, legacy `approvalRef`, bad `decisionRef`, fewer than two or duplicate reviewers, and malformed tuple.
- **(b)** Synthetic diagnosis covers:
  - structure only, and determinism under reordering and duplicates;
  - each state × activation, cross-palace approved contradictions, profile scope, precedence and fail-closed inputs;
  - source scope: an approved contradiction on a cross-profile pair, or one declared in another profile, gives `PROFILE_MISMATCH` and NONE; unknown profiles give `PROFILE_UNVERIFIED` and NONE.
  - a SOURCE_PROFILE_DISAGREEMENT declaration, inactive or approved-shaped, from either profile, is NONE. `knownProfiles` narrows which profiles count as known.
- **(c)** The real file validates. It covers C1–C20 exactly once. The cross-profile re-check above holds. Each state follows the contract's machine block, and each evidence ref resolves to a contract row or framework section. The C20 pairs equal the contract's zero co-fire rows.
- **(d)** Every §7 tuple is re-cast through `interpretChart` eligibility. The eligible claims at the palace equal the machine block. C1 diagnoses as `{ structuralState: UNRESOLVED, declaredState: COMPLEMENTARY, activeEffect: NONE }`. The formation candidates co-fire at the claim's palace.
- **(e)** Cohort (1152 charts, 14 claims, 647 charts with a claim, 770 hits):
  - `activeEffect` is NONE on every pair record, and the pipeline reports no `contradiction` anywhere.
  - There are 11 distinct co-firing pairs on 123 charts (CLAIM_QUALITY_AUDIT §3): 2 same-palace records (C1, both `COMPLEMENTARY` as declared) and 121 cross-palace records.
  - Formation co-fire: C2 on 2 charts, C17 on 4, C18 on 2.
  - Non-vacuity: a synthetic, fully approved contradiction on the C1 pair (both claims `quanshu-iztro-2f00e2ab`) turns active on exactly the 2 co-fire charts.
- **(f)** Two child processes hash `interpretChart` (internal and default), `synthesize` and `publicAnalysis` over the cohort, one without and one with the module and file loaded. The hashes are equal. No file under `backend/src` names the file or the schema version, apart from the module itself. No such file names the module either, except `shadowRelations.js`, and no file under `backend/src` names `shadowRelations`. The module has no imports.

## 5. Not done (owner or Lead)

- Wiring `activeEffect` or any declaration into `pipeline.js`, `synthesis.js` or `wholeChart.js`.
- Approving any record. That needs the CONTRADICTION_FRAMEWORK §3.3 path: an owner decision, two reviewers and a c9 case.
- An edge type for claim × formation and claim × clause targets.
- A validator rule rejecting `contradicts` whose class is not GENUINE_CONTRADICTION (contract §8 item 3).
