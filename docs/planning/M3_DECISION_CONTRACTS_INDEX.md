# M3 domain decision contracts: index

| Field | Value |
| --- | --- |
| **Status** | **RECOMMENDED_PENDING_OWNER_ADOPTION** for every contract listed. Nothing is adopted. No owner decision, approval, reviewer or authorization record is created or implied. |
| Prepared by | AI domain analyst (Claude, Workstream A), from a delegated task. The delegation is not an owner decision. |
| Baseline | `main` at `3ea8ec01` |
| Revised | 2026-10-31, after an independent domain review (A4). See [Independent review (A4)](#independent-review-a4). |
| Builds on | [M3_DOMAIN_BLOCKER_DECISION_PACKAGE](M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md); [Wave 1](../engineering/M3_WAVE1_INTEGRATION_HANDOFF.md) and [Wave 2](../engineering/M3_WAVE2_INTEGRATION_HANDOFF.md) integration handoffs |
| Policy | [Interpretation and editorial policy](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (OD-INTERP-01/02) |

The package lists options. These contracts evaluate them independently. Each contract:
- picks one option or withholds;
- states allowed and disallowed runtime behaviour and the fail-closed handling;
- recounts the affected units from the frozen packet JSON;
- ends with an adversarial self-review.

## Contracts

| Decision | Contract | Recommendation | Units tagged (claimed → recounted) | Tag-level unlock on this decision alone (claimed → under this contract) |
| --- | --- | --- | --- | --- |
| D-8 | [MDC-D8/1](M3_DECISION_CONTRACT_D8.md) | D8-A for the **12** p1 registry `PROJECT_CONVENTION` entries that M3 unit trees use (DSP-59, -64, -11, -12, -58, -65, B3-ADJ-v1-016, EX-1, EX-2, EX-4, RD-10, PVE), with a per-entry alternatives and computability table recounted from every unit's `notComputable` list; PVE only with an owner note that its effect cannot be audited. CO-1 and R-GRADE go to D-8a, FDEF to D-2, DSP-60 to OQ-4, TREE-LIMIT to engineering; five unused entries are deferred. Packet-local rulings are **not** adopted; they are evaluated by the all-combinations-of-recorded-alternatives-agree rule (D8-L-AGREE). OQ-3, OQ-4, F1, F4, YEAR-PILLAR and OQ-5 are withheld. | 199 → 199 | 28 → **14** by tag (13 if PVE is not adopted). thien_tuong:03 stays an unlock but carries `ALTERNATIVE_NOT_COMPUTABLE:DSP-12/PAIR_CONJUNCTIVE`. D8-L-AGREE unlocks **no** exclusion-domain unit on any chart today, because LITERAL_EX4 / LITERAL_BLOCK is not computable; per-chart determinacy for the 9 non-EX D8-LOCAL units was not counted. |
| D-1/D-6 | [MDC-D1-D6/1](M3_DECISION_CONTRACT_D1_D6.md) | OD-D1-D6 §6 with **A1** (天梁 申 `CONTESTED`: J2:338 against an open reading of J2:341) and **A2** (Thái Dương grade leaves wait for DN-GRADE COMBINED, now defined at leaf level and listed as a B3 convention). D6-B for display, with an attribution rule: a reading names the grade and source it used. | 165 → 165 | 20 → **19** (thai_duong:17 waits for DN-GRADE) |
| D-3 | [MDC-D3/1](M3_DECISION_CONTRACT_D3.md) | L-10 over all five registered profiles. The source-bound 全書 alternative stays visible; it is determinate in more places than L-10 (辛 Quyền, 壬 Khoa). | 67 → 67 | 2 → **2**. 10 units are structurally insensitive; up to 57 are sensitive on Canh, Tân or Nhâm charts only. |
| D-8a | [MDC-D8A/1](M3_DECISION_CONTRACT_D8A.md) | D8a-0 with solo agreement: determinate on solo-host charts, `UNRESOLVED` when co-hosted. No reading is chosen. | 46 → 46 | 0 by the package's D8a-0 → **15, on solo-host charts only** |

**Totals checked:**
- 313 units, 313 distinct ids.
- 22 READY; 291 blocked.
- The private-positive allowlist is 20 (15 Wave 1 + 5 Wave 2). 2 Wave 2 READY units are withheld by review.
- The histogram of blocker-group counts reproduces: 86 / 103 / 75 / 23 / 4.
- All 313 J2 line hashes were verified against `derived-juan2.txt` (SHA-256 `b824c61e…72d4a7`). Clauses: 259 by `clauseSha256`; the 54 W1A units, which have no `clauseSha256`, by their `clauseSegments` literal; all 313 as a literal inside their line.

## Joint effect of the recommended set

The recommended set is D-1 with A1 and A2, D-3 L-10, D8-REG (12 entries) and D8a-0 with solo agreement. Joint counts are tag-level, and every row in this table is **with A2**:

| Resolved together | Units |
| --- | ---: |
| D-1 (A2) + D8-REG | 35 (34 if PVE is not adopted) |
| D-1 (A2) + D-3 + D8-REG | 44 (43 if PVE is not adopted) |
| … + D-8a (solo-host charts only for SCOPE-1 units) | 71 (70 if PVE is not adopted) |
| Package maximum: D-1 + D-3 + D-8 (extended) + D-8a | 152 (165 without A2) |

These counts are lower than the package's because no AI packet-local ruling is adopted. The recommendation was not chosen to raise the unlock count: in each contract the higher-unlock option was examined and rejected on the evidence.

## Cross-cutting findings

1. **The registry scope was understated, and the first correction overstated it.** 158 units use at least one p1 `PROJECT_CONVENTION`, through 13 entries; only the 7 ids written as blockers were in the package's REG group. The other 9 registry entries are in no M3 tree, so adopting "all 22" would have adopted entries that no result uses, some of which settle open disputes. D8-REG names the 12 used entries (FDEF goes to D-2). 4 READY units already depend on DSP-64, EX-1 or B3-ADJ-v1-016 ([MDC-D8](M3_DECISION_CONTRACT_D8.md) §1, §3.1a, §3.1b).
2. **D-1 as drafted would silently settle B4D03.** The profile prints 天梁 申 陷地 only (following J2:338), but J2:341 may list 申 among the 入廟 seats, depending on its open reading (SEAT_LIST / GRADE_TEMPLE) ([MDC-D1-D6](M3_DECISION_CONTRACT_D1_D6.md) A1).
3. **D8a-0 over-blocked solo-host charts.** All three SCOPE-1 readings agree there ([MDC-D8A](M3_DECISION_CONTRACT_D8A.md) §1).
4. **The pattern is the same throughout, with two stated qualifications.** For D-3 profiles, D-8 packet-local alternatives, D-8a readings and day/night boundaries, B3 asserts a result only where the recorded readings agree. The qualifications: the day/night rule agrees over DN-A…DN-D and leaves out the uncomputable DN-E, which is safe only at hours where DN-E is analytically fixed ([MDC-D1-D6](M3_DECISION_CONTRACT_D1_D6.md) §1.1); and D-8a solo agreement treats the non-computable DIRECTIONAL reading as vacuous on solo-host charts, an analytic exception limited to SCOPE-1 ([MDC-D8A](M3_DECISION_CONTRACT_D8A.md) §3). D8-REG is the deliberate exception: an adopted registry convention decides even where its alternative is not computable, and the result is flagged `ALTERNATIVE_NOT_COMPUTABLE:<id>`.
5. **Displayed and evaluated grades can differ.** The chart displays Tân Biên grades, clause evaluation uses J2, and they differ in 37 of 50 Wave 1 units. Each reading names the grade and source it used ([MDC-D1-D6](M3_DECISION_CONTRACT_D1_D6.md) §1).

## Disputes that cannot be resolved here and stay visible

- **Brightness:** 閑 (Q-BR-01 A); 陷 referents (Q-BR-01 B); 利 against 利益; 天梁 申 (B4D03, HWF-10); DN-GRADE (J2:164 against J2:165–170).
- **Tứ Hóa:** 庚 Khoa and Kỵ; 辛 Quyền; 壬 Khoa.
- **SCOPE-1:** REPLACE / DIRECTIONAL / ADD on co-hosted charts. No Mệnh-section witness exists.
- **D-8 packet-local:** EX-DOMAIN arm selection; DSP-59/64 quorum and zone; 落閑宮; 曲; OQ-3/OQ-4; F1/F4.
- **Registry entries routed out of D8-REG:** CO-1 and R-GRADE (D-8a), FDEF (D-2), DSP-60 (OQ-4), TREE-LIMIT (engineering).

## What could not be verified

- The Tứ Hóa cell readings themselves. They are cited from OD-D3 and the research MATRIX and were not re-derived from the source bytes here.
- Per-chart unlock counts under D8-L-AGREE, the solo-agreement rule and COMBINED. These need the evaluator, which was not run. For exclusion-domain units the answer is already known: none, until LITERAL_EX4 / LITERAL_BLOCK is generated.
- Whether each of the 15 D-8a-only stars has a solo-host Mệnh seat. Expected from standard placement, not verified with the engine.
- Whether J2 has other verse-against-table grade conflicts like J2:341 against J2:338. Only that one is known.
- Whether a registered AI reviewer may satisfy the two-reviewer approval requirement (R6). That is an owner question.
- The inherited frozen-manifest integrity blocker (three reconciliation-packet files) is unchanged. It must be corrected under its own governed record.

## Independent review (A4)

An independent AI domain reviewer, working in a separate context that did not author these contracts, reviewed all five files at `509e6196`. The review is not an owner decision, approval or adoption, and it names no human reviewer. It reproduced every count and id claimed, and found **0 CRITICAL, 4 HIGH, 5 MEDIUM and 8 LOW** findings. Its re-verification of `77580da0` found 16 of 17 resolved, H2 partial, and two new findings (N1 MEDIUM, N2 LOW), which were then applied. A final check of `553f8c4f` raised one more LOW finding (N3), also applied. All HIGH, MEDIUM and LOW findings were applied here. No LOW finding was deferred: each was textual and safe to apply. One question underneath L8 (at which hours DN-E is analytically fixed) is left to the day/night decision, as noted in its row.

| Finding | Status | How |
| --- | --- | --- |
| H1: the 22-entry scope rested on a false usage claim | Resolved | D8-REG names the 12 used entries; §11 now gives per-id usage; the 9 unused entries are routed or deferred ([MDC-D8](M3_DECISION_CONTRACT_D8.md) §1, §3.1a, §3.1b, §11) |
| H2: "every registry entry records its alternatives" was false | Resolved (after re-verification N1) | Sentence struck; per-entry alternatives and computability table; `ALTERNATIVE_NOT_COMPUTABLE:<id>` flag; PVE adoptable only with an owner note (MDC-D8 §3.1, §3.1a, §4) |
| H3: adopting all 22 would settle SCOPE-1, D-2 and OQ-4 | Resolved | CO-1 and R-GRADE to D-8a (SPECS encodings unratified), FDEF to D-2, DSP-60 to OQ-4, TREE-LIMIT to engineering; explicit "does not decide" sentence (MDC-D8 §1, §3.1b; [MDC-D8A](M3_DECISION_CONTRACT_D8A.md) §6) |
| H4: the D8-L-AGREE effect on exclusion units was misstated | Resolved | All 99 exclusion-domain units are `UNRESOLVED` on every chart until LITERAL_EX4 / LITERAL_BLOCK is generated (needs A-45 first); §5, §9 test 2 and §11 rewritten (MDC-D8 §3.5, §5, §9, §11) |
| M1: COMBINED underspecified and not listed as a convention | Resolved | Leaf-level definition with grade agreement and leaf agreement, 廟旺 as a set, leaf-specific tests, listed as a B3 convention ([MDC-D1-D6](M3_DECISION_CONTRACT_D1_D6.md) §1.1, §2, §8) |
| M2: J2:341 presented as source fact | Resolved | Presented as an open reading (SEAT_LIST / GRADE_TEMPLE); label names one source and two lines (MDC-D1-D6 A1, §6; finding 2 above) |
| M3: no attribution rule between displayed and evaluated grades | Resolved | Attribution rule and test (MDC-D1-D6 §1, §4, §8) |
| M4: wrong subset claim for the 全書 family; inconsistent display argument | Resolved | Superset stated (辛 Quyền, 壬 Khoa); the display argument dropped in D-3 and rejected as a reason in D-1 ([MDC-D3](M3_DECISION_CONTRACT_D3.md) §3; MDC-D1-D6 §3) |
| M5: D8-L-AGREE did not say whether alternatives combine | Resolved | Joint Cartesian evaluation, cap of 64 combinations, proof-only shortcut, interaction test (MDC-D8 §4, §9) |
| L1: joint counts not marked with or without A2 | Resolved | A2 columns added (MDC-D8 §5, MDC-D8A §5, joint table above) |
| L2: clause-hash method overstated | Resolved | "259 by `clauseSha256`; 54 W1A by `clauseSegments`; 313 literal" (MDC-D8 §2, §7; totals above) |
| L3: "Only DOCUMENTED cells give MATCH or NO_MATCH" too broad | Resolved | 閑 overlays and the fold approval added (MDC-D1-D6 §4, §8) |
| L4: profile provenance limits not disclosed | Resolved | "not human-verified" label and `authenticated: false` disclosed (MDC-D1-D6 §2) |
| L5: no guard for clauses presupposing an unassigned Hóa cell | Resolved | Guard, test and residual risk added (MDC-D3 §4, §8, §10) |
| L6: DIRECTIONAL solo agreement rests on analysis | Resolved | Stated as an analytic exception limited to SCOPE-1, with a test (MDC-D8A §3, §8) |
| L7: "inheriting the natal table in the decadal overlay" undefined | Resolved | Decadal-layer Hóa leaves out of scope and `UNRESOLVED`, with a test (MDC-D3 §4, §8) |
| N1 (re-verification, MEDIUM): the computability table misstated DSP-12, DSP-65 and EX-1/PAIR_LEVEL | Resolved | Table recounted from every unit's `notComputable` list: DSP-12 partly (cu_mon:21b, thien_tuong:03), DSP-65/DISJUNCTIVE not computable on 3 units, EX-1 PAIR_LEVEL and ENTRY_LEVEL both not computable on 23 of 24. The flag is now derived per unit from that list. thien_tuong:03 re-checked: it stays an unlock under D8-REG, flagged; no unlock figure changed (MDC-D8 §3.1, §3.1a, §4, §5, §9) |
| N2 (re-verification, LOW): PVE caveat missing from joint figures | Resolved | Joint figures show the without-PVE value: 34 / 43 / 70 with A2 (MDC-D8 §5, joint table above) |
| N3 (final check, LOW): DSP-12 quotes swapped; flag scope on units without the id in their tree; over-flagging from a computed entry | Resolved | Quotes now sit with their own units (cu_mon:21b: B3-ADJ host-presence node; thien_tuong:03: quorum), checked against the data. On thien_tuong:03, cu_mon:21b (DSP-12) and cu_mon:07b, thien_co:14b (DSP-65), which have no node for the id, the flag is attached unconditionally. The flag is derived from entries marked not computable; thai_duong:19b's `DSP-65/INTERSECTION` entry says it was computed, so a literal derivation would over-flag (fail-safe) and is not the rule (MDC-D8 §3.1, §3.1a, §5) |
| L8: two statements needed qualifying | Resolved | The 341-tag statement and cross-cutting finding 4 are qualified. The DN-E question itself (which hours DN-E is analytically fixed for) is deferred to the day/night decision (package §3.10), because it is a boundary rule this contract set does not own; COMBINED returns `UNRESOLVED` until it is settled. |

Items the reviewer could not verify (per-chart determinacy, solo-host seats for the 15 D-8a-only stars, the `host_stars exact` predicate code, the witness bytes behind the Tứ Hóa cells, a full J2 scan for other verse-against-table conflicts) remain open; see [What could not be verified](#what-could-not-be-verified). No contract was adopted as a result of the review. Every contract stays `RECOMMENDED_PENDING_OWNER_ADOPTION`.

## Method

- The six frozen packet files were read only.
- The package §2 group rule was reimplemented independently in scratch scripts (not committed).
- No frozen file, manifest, registry, release ledger or runtime file was changed. Nothing under `backend/src/knowledge/semantics/interpretationV3/` was touched.
- Two tests were run:
  - `backend/test/brightnessSourceProfile.test.mjs`: 24/24 pass;
  - a direct recomputation of the W2 profile hash.
- The full backend test suite was not run.
