# R-P1-1: Node origins, conventions and alternative readings

**Date:** 2026-10-25. **Status:** DOMAIN RULING (AI research by Claude, claude-opus-5-5, V3 domain owner). Not a human, expert or product-owner decision.
**Baseline:** `main` `ddd088d`.
**Serves:** contract §5.2 and §7.2; Codex H-P1-1 … H-P1-4.

**Data, all in this packet:**

| File | Contents |
| --- | --- |
| [conventions.json](conventions.json) | The registry. One entry per convention, with its origin, chosen semantics, recorded alternatives as rewrites, admissibility, decisiveness, verdict, limitations and Codex notes. |
| [rule-classes.json](rule-classes.json) | The ordered classifier from SPECS `nodeLocators[].rule` text to origin and conventions. |
| [node-origins.json](node-origins.json) | Derived by `build.mjs`: every node of every candidate. |
| [ref001-decisiveness.json](ref001-decisiveness.json) | Verification run (`tools/ref001-decisiveness.mjs`). |

## 1. Result

| Measure | Value |
| --- | --- |
| Candidates covered | 242: the 161 profile entries plus 81 SPEC_ONLY candidates |
| Condition and exclusion nodes | **4,690**. All 3,942 profile nodes are covered, and each matches its SPECS locator by path and operator. |
| Unclassified nodes | **0**. An unclassified rule text is a build error, never a default. |
| Evidence locators | Every node's locators were re-hashed from the source text (SPECS `hashMethod.evidence`). **All verify.** |
| Origins | SOURCE_STATED 2,854 · PROJECT_CONVENTION 1,402 · SCHOOL_RULE 369 · RESEARCH_UNRESOLVED 65 |
| Nodes carrying a non-school convention | 1,525 (and 2,355 leaves that are operands of a parent's convention, non-empty `withinConventions`) |

**What the numbers say.**
- About 30% of the nodes are **B3 coding convention** (PROJECT_CONVENTION), not source text.
- The largest conventions by tagged node are:
  - CO-1 co-host exclusions: 706;
  - bare-tail host gates (B3-ADJ-v1-016): 297;
  - the meeting quorum (DSP-59): 225;
  - SI-1 implied branches: 187.
- The first draft reported 3,539 PROJECT_CONVENTION nodes. That was inflated (independent review M1): a leaf that only repeats its parent's rule text is an operand of the parent's convention, not a convention of its own.

The trees are fail-closed codings of what the sources leave open. Contract §5.2 requires the results to say so.

**Structural pass** (build.mjs, review M1, M2, H2). Origins that depend on the node's operator, not only its rule text:
1. A leaf repeating its parent's rule text is SOURCE_STATED, with `withinConventions` naming the parent's conventions. Unresolved placeholders are excepted.
2. Every `brightness` leaf is SCHOOL_RULE + SCH.BRIGHTNESS, and every `tu_hoa` leaf is SCHOOL_RULE + SCH.TU_HOA. A non-school node is never SCHOOL_RULE. The validator checks both.
3. A host gate (an `or` of malefic `star_present` leaves on the unit's palace) carries B3-ADJ-v1-016. Excepted:
   - a source-stated zone (同垣);
   - a meeting quorum (by rule text or a DSP-59 tag);
   - the malefic's own entry clause (e.g. J2:596 羊陀入廟加吉星). That is the star's own placement, not a 加 tail, so the host-plus-opposite alternative is inadmissible for it.
4. Every solo gate (`host_stars` exact, one star) and its implied-branch sibling carry SCOPE-1 (R-P2-1): 44 nodes.

## 2. Origins (contract §5.2, with amendment A1)

| Origin | Meaning |
| --- | --- |
| `SOURCE_STATED` | The locator states the condition; or the node is a structural composition (and, or, not, exclusion union) of source-stated parts. |
| `SCHOOL_RULE` | A school table decides the operand: the brightness profile (D-1) or the Tứ Hóa table (D-3). |
| `PROJECT_CONVENTION` | A B3 coding decision where the source is silent or ambiguous. |
| `RESEARCH_UNRESOLVED` | **New (amendment A1).** An open research question: an undefined star set (吉星, 會吉, 吉多), the identity of 二殺, 空亡 as a marker, an operand with no meaning (相生). The node evaluates UNRESOLVED or is a placeholder. |
| `EDITORIAL_SPLIT` | One source sentence split into several entries (entry level). |

The contract listed four origins and had no class for the fourth category the brief requires ("unresolved research interpretation"). A1 adds it; see `docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md` §5.2.

## 3. Conventions and alternatives

Each convention has an id, its chosen semantics (quoted from SPECS `rules`, `disputes` or the adjudication board), and its **recorded alternatives as tree rewrites** that Codex can apply mechanically:

| Rewrite | Effect |
| --- | --- |
| `QUORUM_ALL_MEMBERS`, `QUORUM_HOST_ANY` | Replace a meeting quorum |
| `ZONE_TO_HOST`, `ZONE_TO_TAM_HOP` | Narrow a zone |
| `HOST_PLUS_OPPOSITE_UNRESOLVED` | Widen a host gate |
| `SEX_GATE_REMOVE`, `BRANCH_REMOVE` | Drop a sex gate or an implied branch |
| `PAIR_CONJUNCTIVE` | Read a pair list conjunctively |
| `QUYEN_LOC_DISJUNCTIVE` | Read 權祿 disjunctively |
| `ANY_TO_ALL` | Any-of becomes all-of |
| `ATTACH_PAIR_LEVEL` | Attach a tail to the pair clause it follows (needs `attachments[]`) |
| `NEUTRALIZE` | Remove the node (amendment A2), side-aware: a condition conjunct becomes TRUE, a child of `or` or any exclusion node FALSE; a child of `not` is neutralised at the `not` |
| `EXCLUSION_FRAGMENT_REMOVE` | An exclusion fragment stops firing (FALSE); for exclusion-side conventions (CO-1, R-GRADE) |
| `RESOLVE_PLACEHOLDER_BOTH` | Replace an `unresolved` placeholder in the node by TRUE, then by FALSE; decisive if either changes the result (DSP-11) |
| `SOLO_GATE_REMOVE` | The ADD reading of SCOPE-1: the solo gate becomes `star_present`, and its implied branch is removed with it |
| `NOT_COMPUTABLE_YET` | A recorded reading with no mechanical rewrite yet (SCOPE-1 DIRECTIONAL; EX-1 ENTRY_LEVEL). Reported as `notComputable`, never as "not decisive". |
| `UNCOARSEN` | Restore the full tree; not reconstructible today |

TRUE and FALSE are the constants `or(P, not P)` and `and(P, not P)` on the unit's own anchor, so a rewritten tree stays inside the existing operator set.

**Admissibility** (conventions.json `admissibility`, applying contract §7.2 exactly):

1. The node carries the convention.
2. The rewrite applies to **that node's own operand**. Examples:
   - `PAIR_CONJUNCTIVE` needs both members of 左右 or 空劫 in an `or` within the node's subtree, on the condition side (昌曲 is not a DSP-12 list);
   - zone rewrites need a zone leaf;
   - a zone written as 三方 or 同垣 is source-stated, so it is never rewritten.
3. The rewritten node is satisfiable on some chart. Kình and Đà never co-occur, and Vũ Khúc never sits with both Thất Sát and Phá Quân.
4. A ruling and its dispute id are one convention. Lead ruling 2 is DSP-59.
5. A convention is decisive when an admissible alternative changes the contract result.

**Amendment A2.** Where no specific alternative is recorded, the alternative is **NEUTRALIZE**: the node is removed (the identity element of its parent). This replaces the earlier "decisive by default", which would have marked a node decisive even where removing it cannot change anything.

**The conventions.** The full text is in conventions.json; the main ones:

| Convention | Origin | Alternative(s) | Notes |
| --- | --- | --- | --- |
| DSP-59 ML-1 quorum | PROJECT_CONVENTION | ALL_MEMBERS, HOST_ANY | No source states a quorum |
| DSP-64 ML-1b zone | PROJECT_CONVENTION | ZONE_TAM_HOP, ZONE_HOST | Only where the source names no zone; never for 三方 |
| DSP-11 meeting zone (legacy) | PROJECT_CONVENTION | RESOLVE_PLACEHOLDER_BOTH | Lives on the quorum-open placeholder arm |
| DSP-12 pair lists | PROJECT_CONVENTION | PAIR_CONJUNCTIVE | 左右 and 空劫 only, on the condition side only |
| DSP-58 sex-scoped counter-verse | PROJECT_CONVENTION | SEX_GATE_REMOVE | Exclusion side. The header gate on a verse used as its own candidate is SOURCE_STATED. |
| RD-10 wife or husband named | PROJECT_CONVENTION | SEX_GATE_REMOVE | — |
| DSP-65 權祿 | PROJECT_CONVENTION | QUYEN_LOC_DISJUNCTIVE | Revised ruling: only 權 or only 祿 gives UNRESOLVED; neither gives NO_MATCH |
| B3-ADJ-v1-016 bare 加/見 tails | PROJECT_CONVENTION | HOST_PLUS_OPPOSITE_UNRESOLVED | AI board: host is a sufficient gate (W2:601). Not for a malefic's own clause. |
| SCOPE-1 base vs co-host variant | PROJECT_CONVENTION (no chosen form; D-8a) | REPLACE (current SPECS form), DIRECTIONAL (NOT_COMPUTABLE_YET; board 9B), ADD (SOLO_GATE_REMOVE) | R-P2-1, escalated |
| EX-1 own tail and attachment | PROJECT_CONVENTION | PAIR_LEVEL (DSP-33/36), ENTRY_LEVEL (NOT_COMPUTABLE_YET), NEUTRALIZE | Uses `attachments[]` |
| CO-1, R-GRADE | PROJECT_CONVENTION | EXCLUSION_FRAGMENT_REMOVE | Exclusion side |
| EX-2, EX-4, SI-1, DSP-53, DSP-41, DSP-66, DSP-60, DSP-55 | PROJECT_CONVENTION | See file | SI-1 is never decisive by construction (a validator check) |
| SCH.BRIGHTNESS / SCH.TU_HOA | SCHOOL_RULE | Profile or table selection | D-1 / D-3, fail-closed |
| TREE-LIMIT | PROJECT_CONVENTION | UNCOARSEN (alternative data missing) | **Engineering coarsening for the 64-node limit, not a domain rule** (10 coarsened roots, 26 nodes with their operands) |
| RU.* | RESEARCH_UNRESOLVED | — | Undefined sets, 二殺, 空亡 marker, open readings |

## 4. Findings and corrections

1. **DSP-12 for Thiên Phủ/Mệnh -12: NOT decisive. Verified.** SPECS lists -12 under DSP-12 `affects`, but -12's lists are 羊陀火鈴 pairs. No node of -12 holds a 左右, 空劫 or 昌曲 pair, so the recorded alternative, a conjunctive 左右/空劫, is inadmissible for it.
2. **DSP-12 for Thiên Tướng J2:751 (加羊陀火鈴空劫有貶謫): admissible but NOT decisive on Reference Chart 001.** *Correction* to REFERENCE_CHART_001 §4.5 and to the brief's working example.
   - The list contains 空劫, so `PAIR_CONJUNCTIVE` is admissible.
   - But Kình Dương alone in Quan Lộc satisfies the remaining disjunction under either reading.
   - B3-ADJ-v1-016 is likewise not decisive: Kình is in the host itself.
   - The convention that **is** decisive for J2:751 is the **EX-1 attachment** (R-P1-1-ATT-01). The tail follows 廉貞同崢嶸權貴. Under the pair-level reading it needs Liêm Trinh in Quan Lộc, which is absent, and does not apply.
3. **Reference Chart 001: the decisive set, verified on the engine.** `ref001-decisiveness.json` evaluates all 242 SPECS candidates with the resolver's per-entry path (`evaluateContextualEntry` plus the anchor invariant). It cross-checks the 161 profile entries against `resolveContextualInterpretation` with 0 mismatches. 29 admissible alternatives were tested on the 6 matches.
   - CSI-v1-thien_phu-menh-12: **DSP-59 only.** ALL_MEMBERS gives DOES_NOT_APPLY. DSP-11 is not decisive: resolving its placeholder either way leaves MATCH. DSP-64 is inadmissible, because 三方 is written. DSP-12 is inadmissible, as in finding 1. *Correction:* the handoff's H-P1-4 example named DSP-11 as decisive.
   - CSI-v2-thien_phu-menh-01: **DSP-59 and DSP-64.** ZONE_TO_HOST gives UNRESOLVED, because only Hỏa Tinh is in Mệnh.
   - CSI-v1-tu_vi-phu_the-05 and -06, CSI-v2-thien_dong-no_boc-04 and -10: **no computable decisive convention.** SI-1, RD-10 (on this male chart), CO-1 and the B3-ADJ alternatives change nothing. Not computable: their brightness alternatives (D-1), the Tứ Hóa tables (D-3), and for -04 the EX-1 attachment alternatives. The -04 tail trigger is absent in both the host and the opposite palace (hand).
   - **Non-matches with a decisive convention** (contract §7.2: reported for any result):
     - CSI-v1-tu_vi-phu_the-01 and CSI-v2-thien_dong-no_boc-01 (the co-hosted solo openings): **SCOPE-1**. Under ADD both MATCH.
     - CSI-v1-tu_vi-phu_the-09 (SPEC_ONLY, the L577 tail 加羊陀火鈴亦刑): **B3-ADJ-v1-016**. Kình Dương at Sửu is opposite Phu Thê (Mùi), giving UNRESOLVED.
   - CSI-v1-thien_phu-menh-14 (SPEC_ONLY): UNRESOLVED on its liked-star placeholder and brightness. DSP-12 is **not testable** here: PAIR_CONJUNCTIVE cannot apply to a placeholder. *Correction* to REFERENCE_CHART_001 §4.3.
   - **SI-1 is decisive nowhere** on this chart. The validator fails the packet if any result says otherwise.
   - P2 units that are not SPECS candidates are hand-derived ([P2_RULINGS](P2_RULINGS.md), consequences table, each row labelled).
4. **Tree-limit coarsening** (26 nodes; rule texts "coarsened", "merged for the tree limit", "64-node limit") is a documented engineering simplification and must not be presented as a domain rule. Codex should re-encode it once the limit is lifted (migration decision M-D14).
5. **Most exclusions are conventions.** The CO-1 co-host exclusions (EX-3) are B3's fail-closed coding of "a co-host's clause that runs against the candidate withholds it". Under the relation registry (R-P1-2), several of them become `qualifies` or `contradicts` relations rather than silent withholding. This is design input for H-P1-5, not a change made here.

## 5. For Codex

- Assign `origin` and `conventions` per node from node-origins.json, joined by `unit` + `side` + `path`. Never default.
- Implement each rewrite type as specified. Evaluate decisiveness per unit and per chart, never stored (contract §7.2).
- `ATTACH_PAIR_LEVEL` only via `attachments[]`. `UNCOARSEN` reports `alternativeData: missing`.
- `ref001-decisiveness.json` is the domain owner's expected decisive set for Reference Chart 001 (all 242 SPECS candidates). H-P1-4 must reproduce it, or report the difference. A `notComputable` alternative must be reported as such, never as "not decisive".

## 6. Limitations

- Classification is by rule text, which SPECS writes in English with quoted Chinese. A rule text that changes in a successor packet needs a new class or it fails the build. That is fail-closed by design.
- The brightness and Tứ Hóa alternatives are not computable until a profile or table exists (D-1, D-3). SCOPE-1 DIRECTIONAL and EX-1 ENTRY_LEVEL have no mechanical rewrite yet.
- Evidence class: the engine run covers SPECS candidates only. P2 units are hand-derived.
- No human or expert has reviewed these rulings.
