# Claim semantics contract

**Contract version:** `claim-semantics-contract/v1` (design only, **not active**).

**Status:** internal engineering design, branch `claude/claim-semantics-contract` from `claude/land-contradiction-framework` (`5003106`, main `1e82fb9` plus the contradiction framework, PR #141), 2026-10-21, AI analysis (model `claude-opus-5-5`). This document is not a Source Review score, a panel or owner decision, a c9 case, human or expert verification, or a release. It changes no claim, decision, binding, eligibility predicate, pipeline semantics, `publicAnalysis`, route or `RECORD_GRANTS`. Every field it names is **reserved and absent**, and `backend/test/claimSemanticsContract.test.mjs` pins that absence. Protected source text is described, not quoted (Han runs of 4 characters or fewer).

Inputs: [CONTRADICTION_FRAMEWORK](CONTRADICTION_FRAMEWORK.md) (relationship classes §3.1, six-kind taxonomy §3.2, who may declare §3.3), [CONDITIONAL_OPERATORS](CONDITIONAL_OPERATORS.md), [claim semantics #1–#7](quality/claim-semantics/CLAIMS_01_07.md), [claim semantics #8–#14](quality/claim-semantics/CLAIMS_08_14.md), [CLAIM_QUALITY_AUDIT](quality/CLAIM_QUALITY_AUDIT.md), [KNOWLEDGE_CLAIM_MODEL](../tuvi/KNOWLEDGE_CLAIM_MODEL.md), and runtime `backend/src/interpretation/{eligibility,pipeline,synthesis,wholeChart,publicAnalysis}.js`, `backend/src/engine/conditionEval.js` and `backend/src/knowledge/validateKnowledge.js`. Claim numbering #1–#14 follows CLAIM_QUALITY_AUDIT §1.

## 0. Scope and non-activation

- **Source-scoped.** Every rule below applies inside one `(sourceId, editionId, sourceProfile)` triple. Two units with different `sourceProfile` or `schoolId` are never compared by this contract. They are separated by profile selection (the `school_mismatch` gate and the profile scope in `conditionEval.js:74-78`). Today the triples are `thai-thu-lang-tan-bien / tan-bien-retypeset-277-cover-1956 / tan-bien` (#1) and `ziwei-quanshu-iztro-transcription / iztro-juan2-2f00e2ab0c80 / quanshu-iztro-2f00e2ab` (#2–#14).
- **Nothing is active.** No claim, decision record or runtime path reads any field reserved in §2–§5. The only executable semantics remain the stored `conditionTree` (#2–#14), the bound formula plus `yearStem` (#1), and the existing `contradicts` edge path (CONTRADICTION_FRAMEWORK §1.1).
- **Activation is a deliberate act.** Writing any reserved field into a stored claim fails the exact binding today (`interpretationBinding.js:157`, `sourcePalaceBinding.js:388`). It therefore needs a new reviewed claim version, a decision record, a binding update and an update to the pins in `claimSemanticsContract.test.mjs` (§8). A runtime path, test, script or single AI pass may never write one (CONTRADICTION_FRAMEWORK §3.3).

## 1. Host conditions: single-star and multi-star

The host is `relatedPalaces[0]`. Every claim has exactly one, and every leaf in its `conditionTree` targets it (`direct_host_only`). The host class is a structural property of the stored predicate:

| Class | Predicate shape | Meaning | Says nothing about |
| --- | --- | --- | --- |
| `SINGLE_STAR_HOST` | `star_present(host, X)` | Star X is in the host. X is the star of the cited source entry (locator `juan2/<palace>/<X>`). | Co-host stars, adverse stars, brightness, Tuần/Triệt. `presence_does_not_mean_standalone`. |
| `SINGLE_STAR_HOST_WITH_REQUIRED_MODIFIER` | `and(star_present(host, X), or(star_present(host, M1..Mn)))` | X is in the host, and the clause's own alternative list is met in the host (a MANDATORY_CONDITION, §2). | Members of the list that are not encoded (#2: Không/Kiếp). |
| `MULTI_STAR_HOST` | `same_palace(host, [X, Y])` | X and Y share the host. Y is a co-host branch of the X entry, or the locator names both reciprocal entries (`X+Y`). | Third stars and the rest of each entry. |
| `MULTI_STAR_HOST_BRANCH` | `and(same_palace(host, [X, Y]), branch(host, [B]))` | As above, restricted to the host branch B that the branch clause names. | The other branch clause of the same sentence. |
| `FORMULA_BOUND` | no `conditionTree`; formula `formulaCatalogId` bound on the same palace, plus `yearStem` | The formula's palace, branch and same-palace stars, and the year stem. | The verse's own exclusion (#1: no Sát). |

Rules (this contract):

1. **H-1 (operand traceability).** The locator's star or stars are required positive operands, not under `or`/`not`. Every star and branch operand occurs in the decision's span file. The locator's palace equals the host. The claim's `conditionIds` equal the decision's `conditions`. Checked in `claimSemanticsContract.test.mjs` (a).
2. **H-2 (single-star openings).** A co-host clause in the same entry is a further statement about a star pair, not a condition of the opening (CLAIMS_08_14 §2). A single-star claim must therefore **not** gain `star_absent(co-host)` by inference. It may be narrowed only by an owner ruling of specific-over-general, as an ALTERNATIVE_CASE (§2) in a new claim version. Solitary markers (獨守, 單居) in the same section are weak evidence and do not settle this alone.
3. **H-3 (multi-star co-host).** A same-palace claim covers exactly the named pair in the host. A reciprocal entry (the Y entry's own clause about X) is a separate governing statement. If its direction differs, it is recorded as a relation (§4), not merged into the predicate.
4. **H-4 (no palace widening).** A host claim never reaches flanks, the opposite palace, tam hợp or tam phương tứ chính by implication. Any such scope is a SOURCE_AMBIGUITY (§5, axes A1 and A4) until a ruling, and then a new operand in a new version.

## 2. The six qualifier kinds

Qualifier kinds come from CONTRADICTION_FRAMEWORK §3.2. The table defines how each would be **encoded** and **evaluated** once it is approved. No claim carries any of these today.

Reserved claim field: `semanticQualifiers: Qualifier[]`, where

```
Qualifier = {
  qualifierId: string,                       // stable, unique within the claim
  kind: MANDATORY_CONDITION | OPTIONAL_INTENSIFIER | EXCLUSION | ALTERNATIVE_CASE | CONTEXTUAL_NOTE | SOURCE_AMBIGUITY,
  clauseRef: { spanFile: string, anchor: string },   // anchor: ≤ 4 Han characters that occur in spanFile
  scope: 'host' | 'flanks' | 'opposite' | 'tam_hop' | 'tam_phuong_tu_chinh',
  direction: 'same' | 'opposite' | 'none',   // relative to the approved wording's outcome
  predicate: ConditionTree | null,           // accepted grammar only; null for CONTEXTUAL_NOTE
  status: 'proposed' | 'owner_ruled',
  rulingRef: string | null,                  // decision record path; required when owner_ruled
  ambiguityRefs: string[]                    // §5 axis ids that block the ruling
}
```

| Kind | Encoded as | Evaluation (when activated) | Effect on eligibility | Effect on wording / public | Blocked operand today |
| --- | --- | --- | --- | --- | --- |
| MANDATORY_CONDITION | Not metadata. A conjunct of `conditionTree` in a reviewed claim version. A qualifier entry may document provenance only (`status: owner_ruled`). | `evaluateCondition`. A failure gives `conditions_not_met`; an unevaluable leaf gives `conditions_not_evaluated`. | Gates. | None. | brightness, tu_hoa, marker |
| OPTIONAL_INTENSIFIER | `semanticQualifiers` entry with `direction: 'same'` and a `predicate`. | Evaluated separately into an internal `modifiers` trace `{qualifierId, status}`. Never a gate. | None. | Never changes the approved wording. Internal trace only; never public. | Không/Kiếp aliases in six-adverse lists |
| EXCLUSION | `proposed`: a metadata entry with no runtime effect. `owner_ruled`: `not(predicate)` under the claim's `and`, in a new version. | `proposed`: optional internal trace. `owner_ruled`: as MANDATORY_CONDITION. | Only after a ruling. | None. | marker (Tuần/Triệt), brightness (陷) |
| ALTERNATIVE_CASE | The general claim gains `not(branchPredicate)` in a new version. The branch is its own claim with its own decision. The two versions are released together. | As MANDATORY_CONDITION on both claims. | Only after a ruling. | Each claim keeps its own wording. | brightness for brightness-split branches (Liêm 入廟) |
| CONTEXTUAL_NOTE | A `limitations` code (existing practice, e.g. `historical_servant_role_not_general_friend_or_colleague`). No predicate. | None. | None. | Wording discloses it. Internal only. | — |
| SOURCE_AMBIGUITY | `ambiguityMarkers` entry (§5). If the ambiguity gates a predicate, its leaf is `unresolved` (`UNSUPPORTED_OPERAND`) and fails closed. | Fails closed. Never `satisfied`. | Blocks only where encoded in the predicate. | The claim cannot move beyond `withheld` while a gating marker is open. | Resolution is a source decision, not an operator. |

Ordering inside one claim: SOURCE_AMBIGUITY (fail closed) > EXCLUSION / ALTERNATIVE_CASE (ruled) > MANDATORY_CONDITION > OPTIONAL_INTENSIFIER (trace) > CONTEXTUAL_NOTE. An opposite-direction tail is never an OPTIONAL_INTENSIFIER. It is an EXCLUSION or ALTERNATIVE_CASE candidate, `proposed` until ruled.

### Reserved keys (machine-read by the test)

None of these keys may appear on any claim in `interpretation-claims.json` or `pilotClaims.json`, or on any interpretation decision record, until a deliberate activation (§8). `contradicts` and `supports` are pre-existing schema fields (KNOWLEDGE_CLAIM_MODEL). They are listed because no claim may carry them either.

<!-- machine:reserved-keys -->
```json
["contradicts", "supports", "semanticQualifiers", "ambiguityMarkers", "contradictionDeclarations", "wordingPerspective", "semanticsContractVersion", "modifiers", "exclusions", "alternativeCases"]
```

## 3. Historical gender-specific wording

Several Juan2 spouse entries are written from one sex's side (#13 speaks of the wife, so the owner is the husband; #14 speaks of the husband being older). Other entries in the same section say 男女 explicitly (CLAIMS_08_14 #13).

Reserved claim field: `wordingPerspective: { ownerSex: 'male' | 'female' | 'any', basis: 'source_text' | 'owner_ruling', disclosure: string }`.

| Rule | Contract rule |
| --- | --- |
| G-1 Preserve | The source's gender and relative-age wording is preserved and attributed (`historical_gender_and_relative_age_preserved`). It is never silently re-targeted to the chart owner's sex or neutralized. |
| G-2 Not a predicate | Chart sex is not an operand of the accepted grammar (13 operators; no `sex`). The perspective cannot gate eligibility under this contract. A sex operand would need a new operator through the CONDITIONAL_OPERATORS admission path. |
| G-3 Owner options | (A) attribute to both sexes with disclosure (current behaviour; review B of the family packet records it as deliberate); (B) restrict to the stated side, which needs G-2's operator; (C) withhold on charts of the other sex. Choosing is an owner decision. |
| G-4 Never a trait | The wording never asserts the real spouse's traits or a marriage event (`no_factual_spouse_traits_or_marriage_event_claim`, `not_personal_marriage_advice`). |
| Unresolved | #13: 48 female-owner hits of 96 (22 also meet the discord tail). #14: 57 female-owner hits of 114 (27 meet the tail). Cohort tuple: `[1984,3,15,12,-1]` (#13 fires on a female-owner chart). Counts are from CLAIMS_08_14. |

## 4. Contradiction declarations

### 4.1 Classes (contract labels)

| Contract label | Framework class (§3.1) | Declared as |
| --- | --- | --- |
| `COMPLEMENTARY` | COMPLEMENTARY | Nothing, or optionally `supports`. Never `contradicts`. |
| `DIFFERENT_CONTEXT` | DIFFERENT_CONTEXT | Never `contradicts`. After a specific-over-general ruling: an ALTERNATIVE_CASE (§2). |
| `GENUINE_CONTRADICTION` | GENUINE_CONTRADICTION | `contradicts` on **both** claims, plus a `contradictionDeclarations` entry. |
| `SOURCE_PROFILE_DISAGREEMENT` | MULTIPLE_TRADITIONS | Never `contradicts`. Resolved by profile selection; other profiles are mentioned without content. |
| `UNRESOLVED` | UNRESOLVED_SOURCE_DISAGREEMENT, and any pair whose class depends on an open §5 axis or owner ruling | An open item in the decision record. Never on the claim. |

### 4.2 Who declares

As CONTRADICTION_FRAMEWORK §3.3. Anyone may **propose** a class in a research packet. A **declaration** on a stored claim needs an owner decision on a reviewed decision record, two independent reviewers agreeing on the class, and a c9 positive case where both conditions hold. Runtime code, tests, scripts and single AI passes never declare.

### 4.3 Schema (reserved)

```
contradictionDeclarations: [{
  declarationId: string,
  class: 'COMPLEMENTARY' | 'DIFFERENT_CONTEXT' | 'GENUINE_CONTRADICTION' | 'SOURCE_PROFILE_DISAGREEMENT' | 'UNRESOLVED',
  otherUnit: { kind: 'claim' | 'formation' | 'source_clause', id: string },   // formation: catalogId; source_clause: spanFile#anchor
  evidenceTuple: [year, month, day, hour, gender],                          // a cohort chart on which both units hold
  clauseRefs: [{ spanFile, anchor }],
  decisionRef: string,
  reviewers: [string, string],
  status: 'open' | 'declared'
}]
```

- `contradicts` stays the only runtime edge. It is written only for `GENUINE_CONTRADICTION` with `otherUnit.kind: 'claim'` and `status: 'declared'`, on both claims.
- A `formation` or `source_clause` target has no runtime edge type (CONTRADICTION_FRAMEWORK §3.4 item 5). Until one is designed, such a declaration is documentation only.

### 4.4 Precedence and the unresolved state

`SOURCE_PROFILE_DISAGREEMENT` is resolved first, by profile selection. Then, as in the framework: `UNRESOLVED` > `GENUINE_CONTRADICTION` > `DIFFERENT_CONTEXT` > `COMPLEMENTARY`.

Unresolved state, internal surface: the affected unit's prose would be withheld with a `source_disagreement_open` limitation (not implemented). Public surface: none. `publicAnalysis` exposes no claim id, applicability, evidence link, availability status other than `insufficient_evidence`, limitation other than `public_interpretation_withheld`, or prose (pinned on 1152 cohort charts, test (b)).

## 5. Source-ambiguity markers

Reserved claim field: `ambiguityMarkers: [{ markerId, axis, options: string[], affects: 'predicate' | 'wording' | 'relation', openItemRef }]`. A marker with `affects: 'predicate'` must be encoded as an `unresolved` leaf if the predicate depends on it. No claim encodes one today, so every axis below is a **wording or relation** ambiguity at runtime.

| Axis | Question | Claims | Cohort effect (from the audits) |
| --- | --- | --- | --- |
| A1 | Scope of the tail particle 加: host only, or tam phương tứ chính | #10, #12, #13, #14 (and #5, #7 tails) | host / TPTC: #10 30/91, #12 43/73, #13 40/85, #14 52/93 |
| A2 | Does 空 cover Thiên Không as well as Địa Không; are 空劫 aliases implemented | #2, #10, #12, #13, #14 | #2: 6 Không/Kiếp-only charts not reached; with Thiên Không #10 36, #12 50, #13 46, #14 54 |
| A3 | Does 不旺 scope over the co-host branches of the Tử Vi entry | #2 (and #6 via the shared sentence) | 17/22 #2 hits have a co-host major |
| A4 | Scope and membership of "Sát" in #1's verse (host, TPTC or flanks; four or six) | #1 | 2/2 hits have Kình/Đà/Hỏa/Linh in the flanks only; 35 latent Giáp hits outside the cohort have one in the host |
| A5 | Liêm 入廟: does it qualify Liêm Trinh (reading L) or Thiên Tướng (reading T) | #14 | reading L: 73/114 hits under opposite clauses; reading T: 58/114 |
| A6 | Does 先大後小 attach to the Dậu branch alone | #11 | 10 Dậu hits |
| A7 | Reading of 大 as seniority; the transcription has 朵 where 多 is likely (retained, not emended) | #13 | wording only |
| A8 | Authority: verse (with no-Sát) or commentary sentence (without) | #1 | 2/2 hits |
| A9 | Source brightness vs engine brightness | #4, #7, #10, #11, #14 | e.g. Cự H 46/98 (#10); Liêm engine V 18/18 (#14) |
| A10 | Does the 更不美 tail attach to the whole Cự entry or to its 陷宮 clause | #4, #7 | #7 4/18, #4 0/4 |

## 6. Per-claim semantic consequences

Kinds: MC = MANDATORY_CONDITION, OI = OPTIONAL_INTENSIFIER, EX = EXCLUSION, AC = ALTERNATIVE_CASE, CN = CONTEXTUAL_NOTE, SA = SOURCE_AMBIGUITY. "Candidate" means proposed, never ruled. The host-class column is machine-checked against the stored `conditionTree` by test (c).

| # | Claim | Host class | Kinds that apply (contract reading) | Stays unresolved |
| --- | --- | --- | --- | --- |
| 1 | `interp-tu-phu-dong-cung-giap-menh` | `FORMULA_BOUND` | MC (formula, Giáp); EX candidate (verse no-Sát); SA A4, A8; CN certainty is the commentator's | No-Sát scope and membership; verse vs commentary authority; certainty wording; relation to `kinh_da_giap_menh` (§7 C2) |
| 2 | `interp-quanshu-tai-bach-tu-vi-four-adverse-host` | `SINGLE_STAR_HOST_WITH_REQUIRED_MODIFIER` | MC (Tử Vi + any of four); SA A2, A3; AC candidates (co-host Phủ/Sát branches with own clauses) | 6 Không/Kiếp-only charts; 不旺 attachment over 17/22 co-host hits; precedence vs #6 (COMPLEMENTARY, §7 C1) |
| 3 | `interp-quanshu-phuc-duc-dong-luong-host` | `MULTI_STAR_HOST` | MC only | Nothing semantic. Không/Kiếp 8/20 is context with no clause; `dong_cu_tension` cannot arise |
| 4 | `interp-quanshu-quan-loc-co-cu-dau-host` | `MULTI_STAR_HOST_BRANCH` | MC (pair + Dậu); 入廟 opening co-applies (COMPLEMENTARY, separate clause); SA A9, A10 | Tail attachment (0/4 met) |
| 5 | `interp-quanshu-phuc-co-cu-host` | `MULTI_STAR_HOST` | MC; OI (same-direction six-adverse tails of both entries, 6/18) | Intensifier tracing not implemented; A2 |
| 6 | `interp-quanshu-tai-tuvi-pha-quan-host` | `MULTI_STAR_HOST` | MC; CN reciprocal Phá entry (same direction); EX/OI candidate (空劫 tail of the Phá entry, 0/10, must never surface) | Relation to #2 on 2/10 (A3) |
| 7 | `interp-quanshu-quan-co-cu-mao-host` | `MULTI_STAR_HOST_BRANCH` | MC (pair + Mão); EX candidate (opposite-direction 更不美 tail, 4/18); SA A9, A10 | Tail scope and precedence |
| 8 | `interp-quanshu-thien-di-thien-luong-host` | `SINGLE_STAR_HOST` | MC; OI-like additive co-host clauses (Đồng 20, Cơ 16); CN borrowing not modelled | Nothing opposite-direction |
| 9 | `interp-quanshu-no-boc-thien-luong-host` | `SINGLE_STAR_HOST` | MC; AC candidate (Thiên Cơ 不一心, 18/92); CN historical servant role | Specific-over-general precedence (owner) |
| 10 | `interp-quanshu-thien-di-cu-mon-host` | `SINGLE_STAR_HOST` | MC; OI (愈甚 tail, 30/98); SA A1, A2, A9 | Reciprocal Thiên Cơ entry reads the pair favourably on 16/98 (§7 C13) |
| 11 | `interp-quanshu-dien-trach-thien-co-host` | `SINGLE_STAR_HOST` | MC; additive co-host clauses (Cự Mão/Dậu, Lương, Thái Âm); SA A6, A9 | Reciprocal Thiên Lương entry (入廟/旺 + no-adverse) on 16/92 (§7 C14) |
| 12 | `interp-quanshu-huynh-de-tu-vi-host` | `SINGLE_STAR_HOST` | MC; EX candidate (克害 tail, 43/88); CN sibling-count clauses and historical family framing; SA A1, A2 | Tail precedence; reciprocal count conflicts (Phủ, Phá entries) |
| 13 | `interp-quanshu-phu-the-thien-luong-host` | `SINGLE_STAR_HOST` | MC; EX candidate (discord tail, 40/96); CN historical gender (§3); SA A1, A2, A7 | Tail precedence; perspective on 48 female-owner hits |
| 14 | `interp-quanshu-phu-the-thien-tuong-host` | `SINGLE_STAR_HOST` | MC; AC candidates (Vũ 少和 28; Liêm 入廟 18, brightness-blocked); EX candidate (刑克 tail, 52/114); CN kin-marriage and gender; SA A1, A2, A5, A9 | Precedence; reading L/T; perspective on 57 female-owner hits |

No claim has a ruled EX, AC or SA, and no claim's predicate contains `not`, `star_absent` or `unresolved` (pinned).

## 7. Contradiction semantics: candidate evaluation

Every overlapping pair or candidate named in CLAIM_QUALITY_AUDIT §3, CLAIMS_01_07, CLAIMS_08_14 and CONTRADICTION_FRAMEWORK §2 is classified. The tuple is `[year, month, day, hour, gender]` (solar; gender 1 male, −1 female), cast as in `interpretationApplicability.mjs:34-36`. Test (d) re-casts every tuple and checks the stated facts: palace, eligible claims, host stars, host branch and formula hits. No declaration is written to any claim.

| Id | Units | Class | Evidence | Tuple |
| --- | --- | --- | --- | --- |
| C1 | #2 × #6 (Tài Bạch) | `COMPLEMENTARY` | One Tử Vi entry, one sentence. 不旺 and 先難後易 are not exclusive, and each wording scopes itself. Residual A3. Co-fire 2 charts. | `[1988,8,15,6,-1]` |
| C2 | #1 × formation `kinh_da_giap_menh` (same profile `tan-bien`) | `UNRESOLVED` | For Giáp at Dần the flank is entailed (Lộc Tồn at Dần). A4 and A8 decide EXCLUSION of #1 or GENUINE_CONTRADICTION. The formation target has no edge type. | `[1994,2,15,0,-1]` |
| C3 | #9 opening × Thiên Cơ branch | `DIFFERENT_CONTEXT` | Same sentence; opposite-direction co-host clause (18/92). Precedence is an owner decision; a ruling makes it AC. | `[1987,12,15,0,1]` |
| C4 | #11 opening × Cự Môn Dậu branch | `COMPLEMENTARY` | The Dậu clause agrees on leaving the ancestral estate (CLAIMS_08_14 #11). Residual A6. | `[1988,12,15,12,1]` |
| C5 | #14 opening × Vũ Khúc branch | `DIFFERENT_CONTEXT` | Opposite-direction co-host clause (28/114), as C3. This chart also meets the tail (Địa Không). | `[1984,1,15,18,1]` |
| C6 | #14 opening × 刑克 tail | `UNRESOLVED` | Opposite-valence closing clause (52/114 host). The class depends on A1/A2 and an owner precedence ruling (EX candidate). | `[1984,2,15,18,1]` |
| C7 | #14 opening × Liêm 入廟 branch | `UNRESOLVED` | A5: reading L gives an implied harm, reading T an exemption. Engine brightness answers neither. | `[1985,2,15,12,1]` |
| C8 | #12 opening × 克害 tail | `UNRESOLVED` | Opposite-direction closing clause (43/88). The two AI reviews call it material; precedence and A1 are open. | `[1984,5,15,6,1]` |
| C9 | #13 opening × discord tail | `UNRESOLVED` | Opposite-direction closing clause (40/96); A1/A2 and precedence open. | `[1986,3,15,12,1]` |
| C10 | #7 Mão branch × 更不美 tail | `UNRESOLVED` | A10: whether the tail attaches to the whole entry (4/18). | `[1984,11,15,0,-1]` |
| C11 | #5 × six-adverse tails of both entries | `COMPLEMENTARY` | Same-direction intensifiers (OI), 6/18. | `[1990,11,15,6,-1]` |
| C12 | #10 opening × 愈甚 tail | `COMPLEMENTARY` | Same-direction intensifier (OI), 30/98. | `[1986,9,15,18,1]` |
| C13 | #10 × reciprocal Thiên Cơ entry (its Cự pair favourable) | `UNRESOLVED` | Two entries of one source give opposite readings for the same pair in the same palace (16/98). A GENUINE_CONTRADICTION candidate inside one source, but the reciprocal clause is not a claim and is never surfaced; c10 item. | `[1989,6,15,18,1]` |
| C14 | #11 × reciprocal Thiên Lương entry | `UNRESOLVED` | The reciprocal opening is conditioned on 入廟/旺 and adds a no-adverse condition for the Cơ pair (16/92). A9 blocks the comparison. | `[1984,1,15,12,1]` |
| C15 | #6 × reciprocal Phá Quân entry | `COMPLEMENTARY` | Different phrasing in the same direction (`reciprocal_context_retained_not_harmonized`). | `[1986,8,15,18,-1]` |
| C16 | #4 × 入廟 opening of the Cự entry | `COMPLEMENTARY` | A separate opening clause, not a qualifier of the Cơ branch (CLAIMS_01_07 #4); same direction. | `[1985,2,15,18,1]` |
| C17 | #13 × formation `hoa_cai_cu_phu_the` (profile `bound-source`) | `DIFFERENT_CONTEXT` | Different condition in the same palace. The formation carries no outcome and sits in another profile. If an interpretation is ever attached, it becomes a SOURCE_PROFILE_DISAGREEMENT candidate settled by profile selection. | `[1984,9,15,6,-1]` |
| C18 | #14 × formation `hoa_cai_cu_phu_the` | `DIFFERENT_CONTEXT` | As C17. | `[1989,3,15,0,1]` |
| C19 | Cross-palace co-fire (11 pairs, 123 charts) | `DIFFERENT_CONTEXT` | Different palaces; the edge path ignores them by design. | — |
| C20 | Same-palace opposite-valence pairs #3×#5, #4×#7, #8×#10, #13×#14 | none (0 co-fire) | Structurally exclusive (disjoint star pairs or branches). | — |

Totals: COMPLEMENTARY 6, DIFFERENT_CONTEXT 5 (C19 counted once), UNRESOLVED 8, GENUINE_CONTRADICTION **0**, SOURCE_PROFILE_DISAGREEMENT **0**. The only claim in another profile is #1 (Mệnh), and no Juan2 claim targets Mệnh. Consequence: no `contradicts` declaration is justified on current evidence. Every UNRESOLVED item is an owner/panel question (c6/c10), not an engineering one.

Measurement note: the hoa_cai co-fire is **4** cohort charts for #13 and **2** for #14 (this branch, measured by re-casting the cohort). CLAIM_QUALITY_AUDIT §3 gives "#13 2 and #14 2". The #13 figure there looks like a per-sex-pair count; the difference affects no class.

Machine-checked evidence for the table (test (d)). `stars` and `formulas` are subsets of what is present at the palace; `eligible` is the exact set of eligible interpretation claims at that palace:

<!-- machine:pair-evidence -->
```json
[
  {"id":"C1","class":"COMPLEMENTARY","tuple":[1988,8,15,6,-1],"palace":"tai_bach","eligible":["interp-quanshu-tai-bach-tu-vi-four-adverse-host","interp-quanshu-tai-tuvi-pha-quan-host"],"stars":["tu_vi","pha_quan","linh_tinh"],"formulas":[]},
  {"id":"C2","class":"UNRESOLVED","tuple":[1994,2,15,0,-1],"palace":"menh","branch":"Dần","eligible":["interp-tu-phu-dong-cung-giap-menh"],"stars":["tu_vi","thien_phu","loc_ton"],"formulas":["tu_phu_dong_cung","kinh_da_giap_menh"]},
  {"id":"C3","class":"DIFFERENT_CONTEXT","tuple":[1987,12,15,0,1],"palace":"no_boc","eligible":["interp-quanshu-no-boc-thien-luong-host"],"stars":["thien_luong","thien_co"],"formulas":[]},
  {"id":"C4","class":"COMPLEMENTARY","tuple":[1988,12,15,12,1],"palace":"dien_trach","branch":"Dậu","eligible":["interp-quanshu-dien-trach-thien-co-host"],"stars":["thien_co","cu_mon"],"formulas":[]},
  {"id":"C5","class":"DIFFERENT_CONTEXT","tuple":[1984,1,15,18,1],"palace":"phu_the","eligible":["interp-quanshu-phu-the-thien-tuong-host"],"stars":["thien_tuong","vu_khuc"],"formulas":[]},
  {"id":"C6","class":"UNRESOLVED","tuple":[1984,2,15,18,1],"palace":"phu_the","eligible":["interp-quanshu-phu-the-thien-tuong-host"],"stars":["thien_tuong","kinh_duong"],"formulas":[]},
  {"id":"C7","class":"UNRESOLVED","tuple":[1985,2,15,12,1],"palace":"phu_the","eligible":["interp-quanshu-phu-the-thien-tuong-host"],"stars":["thien_tuong","liem_trinh"],"formulas":[]},
  {"id":"C8","class":"UNRESOLVED","tuple":[1984,5,15,6,1],"palace":"huynh_de","eligible":["interp-quanshu-huynh-de-tu-vi-host"],"stars":["tu_vi","pha_quan","da_la"],"formulas":[]},
  {"id":"C9","class":"UNRESOLVED","tuple":[1986,3,15,12,1],"palace":"phu_the","eligible":["interp-quanshu-phu-the-thien-luong-host"],"stars":["thien_luong","hoa_tinh"],"formulas":[]},
  {"id":"C10","class":"UNRESOLVED","tuple":[1984,11,15,0,-1],"palace":"quan_loc","branch":"Mão","eligible":["interp-quanshu-quan-co-cu-mao-host"],"stars":["thien_co","cu_mon","kinh_duong"],"formulas":[]},
  {"id":"C11","class":"COMPLEMENTARY","tuple":[1990,11,15,6,-1],"palace":"phuc_duc","eligible":["interp-quanshu-phuc-co-cu-host"],"stars":["thien_co","cu_mon","kinh_duong"],"formulas":[]},
  {"id":"C12","class":"COMPLEMENTARY","tuple":[1986,9,15,18,1],"palace":"thien_di","eligible":["interp-quanshu-thien-di-cu-mon-host"],"stars":["cu_mon","kinh_duong","linh_tinh"],"formulas":[]},
  {"id":"C13","class":"UNRESOLVED","tuple":[1989,6,15,18,1],"palace":"thien_di","eligible":["interp-quanshu-thien-di-cu-mon-host"],"stars":["cu_mon","thien_co"],"formulas":[]},
  {"id":"C14","class":"UNRESOLVED","tuple":[1984,1,15,12,1],"palace":"dien_trach","eligible":["interp-quanshu-dien-trach-thien-co-host"],"stars":["thien_co","thien_luong"],"formulas":[]},
  {"id":"C15","class":"COMPLEMENTARY","tuple":[1986,8,15,18,-1],"palace":"tai_bach","eligible":["interp-quanshu-tai-tuvi-pha-quan-host"],"stars":["tu_vi","pha_quan"],"formulas":[]},
  {"id":"C16","class":"COMPLEMENTARY","tuple":[1985,2,15,18,1],"palace":"quan_loc","branch":"Dậu","eligible":["interp-quanshu-quan-loc-co-cu-dau-host"],"stars":["thien_co","cu_mon"],"formulas":[]},
  {"id":"C17","class":"DIFFERENT_CONTEXT","tuple":[1984,9,15,6,-1],"palace":"phu_the","eligible":["interp-quanshu-phu-the-thien-luong-host"],"stars":["thien_luong","hoa_cai"],"formulas":["hoa_cai_cu_phu_the"]},
  {"id":"C18","class":"DIFFERENT_CONTEXT","tuple":[1989,3,15,0,1],"palace":"phu_the","eligible":["interp-quanshu-phu-the-thien-tuong-host"],"stars":["thien_tuong","hoa_cai"],"formulas":["hoa_cai_cu_phu_the"]}
]
```

Same-palace co-fire counts over the 1152-chart cohort (`solar-1984-1995-monthly15-hours0-6-12-18-sex-v1`), from CLAIM_QUALITY_AUDIT §3:

<!-- machine:cofire -->
```json
[
  {"pair":["interp-quanshu-tai-bach-tu-vi-four-adverse-host","interp-quanshu-tai-tuvi-pha-quan-host"],"charts":2},
  {"pair":["interp-quanshu-phuc-duc-dong-luong-host","interp-quanshu-phuc-co-cu-host"],"charts":0},
  {"pair":["interp-quanshu-quan-loc-co-cu-dau-host","interp-quanshu-quan-co-cu-mao-host"],"charts":0},
  {"pair":["interp-quanshu-thien-di-thien-luong-host","interp-quanshu-thien-di-cu-mon-host"],"charts":0},
  {"pair":["interp-quanshu-phu-the-thien-luong-host","interp-quanshu-phu-the-thien-tuong-host"],"charts":0}
]
```

## 8. Activation checklist (not done here)

Activating any reserved field, or narrowing any predicate, requires all of:

1. An owner ruling on the §5 axis or §7 item, recorded in a decision record with two independent reviewers and a c9 case.
2. A new claim version (never an in-place edit), binding pins updated, and `interpretationApplicability.mjs` deltas reported with `--baseline`.
3. For relations: `validateKnowledgeBundle` called with `interpretationClaims` (§9), so link targets are checked. A declaration whose class is not `GENUINE_CONTRADICTION` must be rejected; that rule is designed here, not implemented.
4. An update to the pins in `claimSemanticsContract.test.mjs` (c): reserved keys, the predicate operator set and the host-class table.
5. Public surface unchanged: test (b) must still pass. Any public semantics are a separate release decision.

## 9. Validation added and engineering defect

`backend/test/claimSemanticsContract.test.mjs` (internal only; expected values come from committed claims, decision records, span files and this document, never from re-calling the function under test as an oracle):

- **(a) Source-to-predicate traceability.** For #2–#14: the locator palace equals the host; every leaf targets the host; locator stars are required positives; every star and branch operand occurs in the span file (full or abbreviated Han form); `conditionIds` equal the decision's `conditions`; the decision's `claimId`, `locator`, `target`, source, edition, school and profile match the claim; span, context, wording and condition-tree digests re-hash; every `requiredAnchors` entry occurs in the span. For #1: the decision locator matches; the span re-hashes to the formula decision's `sourceDigest` (without the final LF); the approved sentence minus the standard caveat occurs verbatim in the span; the bound formula is Mệnh, Dần/Thân, Tử Vi + Thiên Phủ under `tan-bien`; the (Vietnamese) span names the pair, both branches and the Giáp stem.
- **(b) Withheld semantics cannot surface publicly.** On all 1152 cohort charts, `publicAnalysis(interpretChart(chart, { includeInternal: true }))` contains no claim id, `interp-` prefix, approved wording, required anchor, claim-specific limitation or condition id, reserved key, `contradiction` status or claim source id. Every statement has the fixed withheld shape. Non-vacuous: internal eligibility reaches 647 charts (CLAIM_QUALITY_AUDIT §0). A synthetic declared contradiction carrying reserved metadata is withheld internally and invisible publicly.
- **(c) Activation must be deliberate.** No claim (interpretation or pilot) or interpretation decision carries a reserved key. Every predicate uses only `and`, `or`, `star_present`, `same_palace` and `branch`. The §6 host-class column equals the class derived from each stored predicate.
- **(d) §7 evidence.** Every tuple re-casts to the stated facts; the classes use only the five contract labels, with GENUINE_CONTRADICTION and SOURCE_PROFILE_DISAGREEMENT at 0; the same-palace co-fire counts equal the §7 machine block.

**Defect found and fixed (non-semantic).** `validateKnowledgeBundle` validated `contradicts`/`supports` targets only for `pilot.claims` (`validateKnowledge.js:299-301`). `interpretation-claims.json` was never in its scope, so a dangling or malformed link there (for example a string instead of a list, which would be iterated character by character) passed silently. Fix: an **opt-in** `bundle.interpretationClaims` input (array or `{ claims }`). When present, each interpretation claim's `contradicts`/`supports` must be an array of non-empty strings naming a claim in the interpretation or pilot set; errors are `malformed_json` (non-object entry or non-list link field), `broken_reference` (unknown target) or `self_link`. The self-link rejection is stricter than the pilot path, which accepts a link to the claim itself (left unchanged). When absent (every current caller, including the pipeline's default bundle), behaviour is byte-for-byte unchanged. The live data passes with the option on (no links exist). Regression tests are in test (e). Wiring the option into `pipeline.js` `defaultKnowledgeBundle()` is left to the Lead (it changes a runtime file outside this task's ownership); with today's data it would change nothing.
