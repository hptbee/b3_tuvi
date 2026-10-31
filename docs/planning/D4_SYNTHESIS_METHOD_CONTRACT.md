# D-4 decision contract: palace and whole-chart synthesis method

**Contract identity:** `D4-SYNTHESIS-METHOD/v1`. **Status: `RECOMMENDED_PENDING_OWNER_ADOPTION`.** The machine-readable form is [d2-d4-d5-contracts.v1.json](d2-d4-d5-contracts.v1.json) (`contracts[1]`). Where the two differ, this text governs. It applies [INTERPRETATION_DOMAIN_CONTRACT.md](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md) §8 (syntheses) and §9 (no arbitrary numeric scoring) and does not replace them.

**Prepared by:** an AI governance agent (Lead B, Claude Opus 5.5, `claude-opus-5-5`) at baseline `e30e0987`. This contract adopts nothing. Adoption needs a signed owner commit ([OD_M1_FINAL_DECISIONS.md](OD_M1_FINAL_DECISIONS.md) §4).

## 1. Sources read

| Tag | Source | What it shows |
| --- | --- | --- |
| OPTIONS | [OWNER_DECISION_OPTIONS.md D-4](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md#d-4-palace-and-whole-chart-synthesis-method) | D4-A (dossiers, `method: NONE`), D4-B (section-stated methods), D4-C (owner-chosen method) |
| METHODS | [INTERPRETATION_METHOD_COMPARISON.md](../knowledge/research/knowledge-wave-2/INTERPRETATION_METHOD_COMPARISON.md) | §7: counting 吉/凶 is not final (W1 gloss 56R c6); T1 p.248 "quá nửa" is scoped to hạn; W1-F 45L c5 counter-case. §8: natal vs hạn precedence DIFFERS (WS1 發微論 l.135 vs T1 p.249). §9: reading orders differ, and W1/Q is internally split. §10: no witness gives numeric scores. |
| J2 | [derived-juan2.txt](../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt), a secondary transcription (iztro `2f00e2ab`) | Line 664 (疾厄宮): 先看命宮星曜…又看疾厄宮星曜. Lines 601–603 (子女宮): 先看本宮 → 次看對宮 → 又看三方四正. These are reading orders, not combination rules. |
| M6 | [M6_PRIVATE_EVIDENCE_HANDOFF.md](../engineering/M6_PRIVATE_EVIDENCE_HANDOFF.md) | Dossiers: `method: NONE`; citations `EVIDENCE_REFERENCE_ONLY`, `sentenceEligible: false` |

## 2. Decision

**Select D4-A with claim-level traceability (D4-A/v1).** D4-B reading orders are admitted only as presentation-order metadata.

| Rejected | Reason |
| --- | --- |
| D4-B as method authority | J2:664 and J2:601–603 say what to look at first, not how to combine what is found. Deriving a verdict from them would invent a combination rule. |
| D4-C | An owner-chosen cross-section method has no source, and the sources disagree on order, precedence and counting (METHODS §7–§10). |
| Counting or majority | W1 says counting is not final. T1's "quá nửa" applies only to hạn. |
| Scores | No witness gives numeric scores (METHODS §10). |

## 3. Rules

| Id | Topic | Rule |
| --- | --- | --- |
| D4-R1 | Claim entailment | A synthesis claim is a reference to one or more evidence items: a unit result, a formation structural result or a calculated fact. A claim can become text only when a separately verified entailment record shows that it follows from the cited passage under the exact conditions, exclusions and peers evaluated. Aggregation alone never makes a claim eligible. |
| D4-R2 | Contradiction treatment | Only source relations, recorded disputes and `CONTESTED` results count as contradictions; opposite polarity alone does not. Both sides are kept with citations, with no winner and no netting. |
| D4-R3 | Unknown propagation | These states propagate: <ul><li>`UNRESOLVED`, `NOT_EVALUABLE` and `CONTESTED`;</li><li>`UNRESOLVED_D5`;</li><li>`MISSING_CLAUSE`;</li><li>`NOT_INTEGRATED` and missing peers.</li></ul> A claim that depends on one is `UNKNOWN`. An unknown is never dropped, never read as negative and never averaged out. **Every** unknown is disclosed, decisive or not (domain contract §8.2: contested and unresolved items are always listed). |
| D4-R4 | Attribution | Every claim carries: <ul><li>its `unitId` or `definitionId`;</li><li>the source id, edition, locator and passage digest;</li><li>the chart and source revisions;</li><li>its convention dependencies and dispute references.</li></ul> Claims from different sources are never merged into one unattributed statement. |
| D4-R5 | Method authority | `method` is `NONE` for every palace and for the whole chart. A section-stated order may be recorded as `presentationOrder {sourceRef, order}`. It orders evidence only and never changes a status or yields a conclusion. |
| D4-R6 | No conclusions | No favourable or adverse overall conclusion, verdict, score, grade, ranking or netting, at palace or whole-chart level. The legacy `score: null` is removed only by a versioned API change. |
| D4-R7 | Review and release prerequisites | Synthesis text needs all of these: <ul><li>an adopted successor contract for claim entailment;</li><li>per-claim independent review bound to the claim digest under [RELEASE_GOVERNANCE_V2.md](../tuvi/RELEASE_GOVERNANCE_V2.md), with revision 3.1 attestation if adopted;</li><li>for formation-dependent claims: D-2 adoption, a D2-R3 reviewed interpretation unit, and M5 interoperability;</li><li>for brightness-dependent claims, D-1/D-6; for Tứ Hóa-dependent claims, D-3;</li><li>D-5, for claims that depend on vô chính diệu.</li></ul> Until then, publication stays `WITHHELD`. |

## 4. Counterexamples

| Id | Case | Expected |
| --- | --- | --- |
| D4-CX1 | 3 favourable units APPLIES and 1 adverse unit UNRESOLVED in one palace | No "mostly favourable" conclusion; the UNRESOLVED unit is disclosed; `method: NONE` |
| D4-CX2 | Tật Ách, where J2:664 says read Mệnh first | Mệnh evidence is listed first via `presentationOrder`; no status or conclusion changes |
| D4-CX3 | Natal unit favourable, hạn unit adverse | No precedence applied, because WS1 l.135 and T1 p.249 differ; both kept |
| D4-CX4 | Two sources state the same meaning in different words | Two attributed claims, not one merged claim |

## 5. Holds for engineering

- Every M6 dossier keeps `method: NONE`, interpretation `null` and publication `WITHHELD`.
- No text field, narrator or template exists.
- `D4_NOT_ADOPTED` stays until a signed adoption exists. Adoption itself still leaves `method: NONE`.

**What adoption unblocks:** private claim-reference indexes, `presentationOrder` metadata and unknown propagation. It does not unblock prose or publication.

## 6. Owner action

A signed owner commit that states: "Adopt `D4-SYNTHESIS-METHOD/v1` as written" (or with named edits).
