# Supporting decision contract MDC-SUPCTX/1: coding conventions for single-star supporting entries in J2 quyển 2

| Field | Value |
| --- | --- |
| **Contract id / version** | `MDC-SUPCTX/1` |
| **Decision spec** | `SUP-CTX-DFR/1` (`docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json`, DRAFT) |
| **Status** | **DRAFT_PENDING_ADVERSARIAL_REVIEW.** This text activates nothing. It records no owner decision, approval, reviewer, adoption or authorization. It is not registered in `contracts.js`, has no pin in `adoptionPins.json` and has no record on the trusted base. |
| Origin of the proposal | A Fable adjudication of the wave 3 escalation in #653, passed to this author by the campaign coordinator on 2026-11-16 (no repository locator; quoted verbatim in [§3](#3-proposed-text-verbatim)). It is an AI adjudication, not an owner decision. |
| Primary analysis | [SUPCTX.primary-analysis.md](SUPCTX.primary-analysis.md) |
| Independent adversarial review | **PENDING.** Not written. The coordinator arranges it. |
| Baseline | `origin/main` `747ddbfc631b1c9a3654f3fe66ba1ca051a05be0` |

This contract is separate from `MDC-D8/1` (M3-DFR/1, `docs/planning/m3-domain-decisions.v1.json`) and from `MDC-P2SETS/1` (P2-DFR/1, `backend/src/knowledge/semantics/domainContracts/p2-domain-decisions.v1.json`). Neither spec nor its pinned sha256 is changed, so the M3-D8, M3-D8A and P2-SETS records keep binding the same bytes. Statement S4 restates `MDC-P2SETS/1` S4 for a new scope instead of amending the active, hash-bound P2-SETS contract.

## 1. Why a new contract is needed

- `MDC-D8/1` D8-REG adopts EX-1, DSP-64 and B3-ADJ-v1-016 for the conventions that **M3 unit trees** use (`docs/planning/M3_DECISION_CONTRACT_D8.md:21`, `:28`). The M3-D8 record binds that spec by sha256 (`docs/planning/adoption/M3-D8.adoption.json:6-9`).
- SOLO-DEF is not in D8-REG at all (`backend/src/knowledge/semantics/domainContracts/contracts.js:24`). It is a P2 registry convention whose own verdict is "PROJECT_CONVENTION pending the H-P2-1 solo_host definition" (`docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json:15`).
- `MDC-P2SETS/1` reaches only P2 palace-family (wave 5) units (`backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_SETS.md:14`; `contracts.js:214-222`).
- So every supporting-star proposal in #653 that depends on one of these operands evaluates UNRESOLVED (`docs/engineering/supporting-campaign/contextual-wave-3/README.md`, Method and Escalation 1, on `origin/phutinh/contextual-wave-3` `f9a32aaf`).

## 2. Scope

The contract reaches only units that satisfy all of these:

1. The unit is a supporting-star contextual unit whose primary clause is a **single-star supporting entry** in a J2 quyển 2 **palace section** (J2 = `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`, sha256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`). The palace sections are J2:553-847, from the 兄弟宮 heading to the end of the 父母宮 section. The star essays before J2:553 are outside scope.
2. The unit is registered, its source unit is `READY_PENDING_DECISION`, and it lists the decision key in `blockers`.
3. The unit encodes its members explicitly. The decision only authorises that encoding.

It does not reach major-star units, J3 verses, general (non-palace) star descriptions, joint-subject entries, temporal (太歲 / 二限) sentences or any unit that does not list the key. A decision never turns `UNRESOLVED` into a negative. Every positive result that depends on a statement is `APPLIES_UNDER_CONVENTION`, never `APPLIES`.

## 3. Proposed text (verbatim)

> "For single-star supporting entries in J2 quyển 2 palace sections: (a) EX-1 entry-level applies — an own-entry tail adverse to the base excludes when its listed star is in the host palace; (b) bare 加/見 = host presence (B3-ADJ-v1-016, P2-KIAN), unnamed-zone 會/湊 = DSP-64 tam phương tứ chính, member only outside host UNRESOLVED; (c) 獨守/單居/單守 uses the SOLO-DEF supporting arm (no main star in palace) with NO_OTHER_STAR disclosed non-computable. Results APPLIES_UNDER_CONVENTION, never APPLIES; set membership stays under MDC-P2SETS/1."

The adjudication also proposed extending `MDC-P2SETS/1` S4 (`P2-XIANGSHENG-ZHI`) to supporting units.

## 4. Statements

Each statement adopts the proposed text exactly, split by clause. Every UNRESOLVED arm and every disclosure is part of the statement.

| Statement | Decision id | Text |
| --- | --- | --- |
| S1 | `SUP-EX1` | Clause (a). An own-entry tail whose verdict is adverse to the base excludes the base when at least one star the tail lists is in the host palace (entry level; the tail and the base are in the same single-star entry). The NO_TAIL alternative stays computable and is reported when decisive. PAIR_LEVEL has no pair sub-clause to attach to in a single-star entry and is disclosed as not applicable. A tail that softens an adverse base is not an S1 exclusion. Requires `SUP-ZONE`. |
| S2 | `SUP-ZONE` | Clause (b). Bare tail 加 / 見 = presence in the host palace (B3-ADJ-v1-016; `P2-KIAN` rule): an adverse listed star only in the opposite palace or the 三方 is disclosed or UNRESOLVED, never dropped. Unnamed-zone 會 / 湊 = tam phương tứ chính (DSP-64), with a listed star present only outside the host palace UNRESOLVED. Named zones keep their scope. |
| S3 | `SUP-SOLO` | Clause (c). 獨守 / 單居 / 單守 = the SOLO-DEF supporting arm: the supporting star is present and the palace has no main star (`host_stars` exact with no stars); Tứ Hóa markers are not main stars. The NO_OTHER_STAR alternative is not computable; every result whose decisive path contains S3 carries `ALTERNATIVE_NOT_COMPUTABLE:SOLO-DEF/NO_OTHER_STAR`. |
| S4 | `SUP-XIANGSHENG` | `MDC-P2SETS/1` S4 (SZ-A′ + SZ-C′) restated for this scope: 相生 is decidable only at 寅 (木) for a supporting star with one element stated in J2; 有製 at J2:622 = 紫微 / 天府 / 天梁 present; 無製 UNRESOLVED; every other branch and every two-element star UNRESOLVED. |

**Not part of this contract (left UNRESOLVED):**

- 吉 / 吉星 / 諸吉 / 會吉 and bare 殺 / 諸殺 set membership. The proposed text says "set membership stays under MDC-P2SETS/1". `MDC-P2SETS/1` does not reach supporting units, so these operands stay UNRESOLVED for supporting units. No extension of P2-SETS S1 or S3 is proposed here.
- 耗忌 / 忌星 identity, 多 / 少 / 眾 thresholds, 截路空亡, 權祿, 身命 scope, and co-star identity such as 破殺.
- Tail verbs other than 加, 見, 會 and 湊 (for example 有, 逢, 同). See ESCALATION E1 in the primary analysis.
- Tứ Hóa operands (`MDC-D3/1#L-10`) and supporting-star brightness.

## 5. Runtime behaviour after a future adoption (not implemented)

- A unit whose decisive set contains only active `MDC-SUPCTX/1` keys may be `APPLIES_UNDER_CONVENTION`, `DOES_NOT_APPLY` or `EXCLUDED`. Its decisive keys and their recorded alternatives are reported.
- A positive is withheld (`UNRESOLVED`, `P2_DECISION_PENDING`) until every key the unit lists is active on the trusted base, as for wave 5 P2 units (`backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js:266`).
- No source is authenticated and no rights are cleared by this contract.

## 6. Effectiveness

**Effective only after an owner merge to `main`** of (1) this contract and its spec in their final location, (2) a decision record for `MDC-SUPCTX/1` with the independent adversarial review attached, (3) the record pin and contract registration in the shared authority files, and (4) the scope wiring that lets supporting units list these keys. Until then every key is inactive and every dependent unit stays UNRESOLVED. This draft does none of these.
