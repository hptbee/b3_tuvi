# Supporting decision contract MDC-SUPCTX/1: coding conventions for single-star supporting entries in J2 quyển 2

| Field | Value |
| --- | --- |
| **Contract id / version** | `MDC-SUPCTX/1` (draft revision 2) |
| **Decision spec** | `SUP-CTX-DFR/1` (`docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json`, DRAFT) |
| **Status** | **DRAFT_PENDING_LEAD_SELECTION.** This text activates nothing. It records no owner decision, approval, reviewer, adoption or authorization. It is not registered in `contracts.js`, has no pin in `adoptionPins.json` and has no record on the trusted base. |
| Origin of the proposal | A Fable adjudication of the wave 3 escalation in #653, passed to this author by the campaign coordinator on 2026-11-16. There is no repository locator; the text is quoted verbatim in [§3](#3-original-proposal-verbatim). It is an AI adjudication, not an owner decision. |
| Primary analysis | [SUPCTX.primary-analysis.md](SUPCTX.primary-analysis.md) |
| Independent adversarial review | [SUPCTX.adversarial-review.md](SUPCTX.adversarial-review.md). The reviewer is `claude-fable-5-2`, who did not author this package. Verdict: ACCEPT-WITH-CHANGES on S1-S4. **Revision 2 applies every required change, using the reviewer's exact texts as the statements in §4.** |
| Baseline | `origin/main` `747ddbfc631b1c9a3654f3fe66ba1ca051a05be0` |

This contract is separate from `MDC-D8/1` (M3-DFR/1, `docs/planning/m3-domain-decisions.v1.json`) and from `MDC-P2SETS/1` (P2-DFR/1, `backend/src/knowledge/semantics/domainContracts/p2-domain-decisions.v1.json`). Neither spec is changed, and neither is its pinned sha256, so the M3-D8, M3-D8A and P2-SETS records keep binding the same bytes. Statement S4 restates part of `MDC-P2SETS/1` S4 for a new scope. It does not amend the active, hash-bound P2-SETS contract.

## 1. Why a new contract is needed

- `MDC-D8/1` D8-REG adopts EX-1, DSP-64 and B3-ADJ-v1-016 for the conventions used by **M3 unit trees** (`docs/planning/M3_DECISION_CONTRACT_D8.md:21`, `:28`). The M3-D8 record binds that spec by sha256 (`docs/planning/adoption/M3-D8.adoption.json:6-9`).
- SOLO-DEF is not in D8-REG (`backend/src/knowledge/semantics/domainContracts/contracts.js:24`). It is a P2 registry convention whose own verdict is "PROJECT_CONVENTION pending the H-P2-1 solo_host definition" (`docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json:15`). **S3 would be its first adoption.**
- `MDC-P2SETS/1` reaches only P2 palace-family (wave 5) units (`backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_SETS.md:14`; `contracts.js:214-222`).
- So every supporting-star proposal in #653 that depends on one of these operands evaluates UNRESOLVED. See `docs/engineering/supporting-campaign/contextual-wave-3/README.md` (Method, and Escalation 1) on `origin/phutinh/contextual-wave-3` `f9a32aaf`.

## 2. Scope

The contract reaches a unit only if all of the following hold:

1. The unit is a supporting-star contextual unit. Its primary clause is a **single-star supporting entry** in a J2 quyển 2 **palace section**.
   - J2 is `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`, sha256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`.
   - The palace sections are J2:553-847. That runs from the 兄弟宮 heading (J2:553) through the last entry (J2:846) to the navigation line (J2:847).
2. The unit is registered, its source unit is `READY_PENDING_DECISION`, and it lists the decision key in `blockers`.
3. The unit encodes its members explicitly. The decision only authorises that encoding.

**Excluded, even inside J2:553-847:**

- major-star entries;
- joint-subject heads (J2:568, 572, 595, 628, 685, 810, 845);
- 鬥君 lines (J2:711, 815, 846; temporal);
- section introductions (J2:601, 604);
- temporal (太歲 / 二限) sentences;
- any unit that does not list the key.

**Also outside scope:** the star essays before J2:553, including J2:467 and J2:507, and J3 verses.

A decision never turns `UNRESOLVED` into a negative, except where a statement below says so explicitly. Every positive result that depends on a statement is `APPLIES_UNDER_CONVENTION`, never `APPLIES`. Kin and offspring counts (for example J2:569, 570, 623-627) are shown attributed. They are never presented as certain predictions.

## 3. Original proposal (verbatim)

> "For single-star supporting entries in J2 quyển 2 palace sections: (a) EX-1 entry-level applies — an own-entry tail adverse to the base excludes when its listed star is in the host palace; (b) bare 加/見 = host presence (B3-ADJ-v1-016, P2-KIAN), unnamed-zone 會/湊 = DSP-64 tam phương tứ chính, member only outside host UNRESOLVED; (c) 獨守/單居/單守 uses the SOLO-DEF supporting arm (no main star in palace) with NO_OTHER_STAR disclosed non-computable. Results APPLIES_UNDER_CONVENTION, never APPLIES; set membership stays under MDC-P2SETS/1."

The adjudication also proposed extending `MDC-P2SETS/1` S4 (`P2-XIANGSHENG-ZHI`) to supporting units. The statements below replace this proposal. Their texts are the reviewer's exact replacement texts.

## 4. Statements (revision 2)

| Statement | Decision id | Text |
| --- | --- | --- |
| S1 | `SUP-EX1` | Clause (a). An own-entry tail whose verdict contradicts a favourable or neutral base excludes the base when at least one star the tail lists is in the host palace (entry level; the tail and the base are in the same single-star entry). The tail verb must be one that SUP-ZONE decides; for any other verb (for example 有, 逢, 同) the exclusion is UNRESOLVED. A tail that aggravates an adverse base and a tail that softens an adverse base are not S1 exclusions: the adverse base is never excluded under S1. The excluding tail's own reading is shown whenever the base is excluded. Where the same entry has a further adverse limb whose verb or operand is undecided, the base result discloses that limb as UNRESOLVED and does not present the base as unqualified. The NO_TAIL alternative stays computable and is reported when decisive. PAIR_LEVEL has no pair sub-clause to attach to in a single-star entry and is disclosed as not applicable. Requires SUP-ZONE. |
| S2 | `SUP-ZONE` | Clause (b). Bare tail 加 / 見 = presence in the host palace (B3-ADJ-v1-016; P2-KIAN rule). An adverse listed star only in the opposite palace makes the tail UNRESOLVED; an adverse listed star only elsewhere in the 三方 is disclosed on the result; neither is dropped. Unnamed-zone bare 會 is evaluated so that every registered DSP-64 reading agrees: a listed star in the host palace matches, no listed star anywhere in tam phương tứ chính does not match, and a listed star present only outside the host palace is UNRESOLVED. 湊 is not a zone verb: in 見 … 湊 the head verb 見 governs (J2:808, 839); a tail whose only verb is 湊 is UNRESOLVED. Named zones keep their scope. |
| S3 | `SUP-SOLO` | Clause (c). In a single-star supporting entry, 獨守 / 單居 is evaluated so that the SOLO-DEF supporting arm and NO_OTHER_STAR agree as far as the engine can compute: (i) a main star in the palace: does not match; (ii) no main star, and no other star among 文昌 文曲 左輔 右弼 天魁 天鉞 祿存 擎羊 陀羅 火星 鈴星 地空 地劫 nor any star the same entry names: matches under convention; (iii) no main star but another of those stars is present: UNRESOLVED, unless S1 already excludes the base on that star. Tứ Hóa markers are not main stars and are not decided here. The NO_OTHER_STAR alternative is otherwise not computable; every result whose decisive path contains S3 carries ALTERNATIVE_NOT_COMPUTABLE:SOLO-DEF/NO_OTHER_STAR. S3 does not decide which clause 獨守 attaches to where punctuation is open (J2:807): such a unit stays UNRESOLVED. |
| S4 | `SUP-XIANGSHENG` | MDC-P2SETS/1 S4 (SZ-A′) restated for this scope: 相生 is decidable only at 寅 (木) for a supporting star with exactly one element stated in J2, and only where the palace-generates-star reading (SZ-A) and the mutual reading (SZ-B) agree. At 寅 a 火 star matches under convention; a 土 or 金 star does not match, and the result reports SUP-XIANGSHENG as decisive; a 水 star is UNRESOLVED (the readings differ). Every other branch and every two-element star is UNRESOLVED. 有製 / 無製 are not decided in this scope. |

**Binding conditions from the review:**

- S1 and S3 interact. On a line with a 獨守 base and an adverse tail (J2:678, 680, 681, 838, 839), the result reports both keys as decisive.
- S2 is the only statement that decides a zone.
- Each unit states, for each tail, whether the tail is contrary, aggravating or softening. Editorial review checks that classification.
- The star list in S3 (ii) is a narrowing. It only widens UNRESOLVED. It is never a 吉 / 殺 set definition.
- S4 has no product effect in wave 3. The reviewer would accept deferring S4 instead.

**Escalation resolutions (as the review states them):**

- **E1:** reading B. 有, 逢 and 同 stay UNRESOLVED.
- **E2:** reading A. 見 governs, and 湊 is not a zone verb.
- **E3:** the three-way evaluation in S3. NO_OTHER_STAR does not need to become fully computable first.
- **E4:** not blocking. "Set membership stays under MDC-P2SETS/1" is not an extension of P2-SETS S1 or S3.

**Not part of this contract (left UNRESOLVED):**

- 吉 / 吉星 / 諸吉 / 會吉 membership, and bare 殺 / 諸殺 membership, for supporting units.
- Softening and aggravating own tails against an adverse base.
- Tail verbs other than 加, 見 and 會. Examples: 有, 逢, 同, and a bare 湊.
- 耗忌 / 忌星 identity, 多 / 少 / 眾 thresholds, 截路空亡, 權祿, 身命 scope, and co-star identity (such as 破殺).
- 有製 / 無製, Tứ Hóa operands (`MDC-D3/1#L-10`) and supporting-star brightness.

## 5. Runtime behaviour after a future adoption (not implemented)

- A unit whose decisive set contains only active `MDC-SUPCTX/1` keys may be `APPLIES_UNDER_CONVENTION`, `DOES_NOT_APPLY` or `EXCLUDED`. Its decisive keys and their recorded alternatives are reported.
- A positive is withheld (`UNRESOLVED`, `P2_DECISION_PENDING`) until every key the unit lists is active on the trusted base. This is the same rule as for wave 5 P2 units (`backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js:266`).
- This contract authenticates no source and clears no rights.

## 6. Effectiveness

**This contract takes effect only after an owner merge to `main`** of all of the following:

1. this contract and its spec, in their final location;
2. a decision record for `MDC-SUPCTX/1` that has a lead selection and binds both analyses;
3. the record pin and the contract registration in the shared authority files;
4. the scope wiring that lets supporting units list these keys.

Until then every key is inactive and every dependent unit stays UNRESOLVED. This draft does none of these four steps.
