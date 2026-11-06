# Tử Vi interpretation-first roadmap V3

**Date:** 2026-10-25. **Status:** active for the **interpretation domain plan**. It records the owner's 2026-10-25 instruction "Interpretation-First Roadmap V3" as owner decision **OD-IR-01**.
- The [active roadmap](TUVI_ACTIVE_ROADMAP.md) remains the single owner of **current status and release gates**.
- This file owns **interpretation sequencing, phase scope and acceptance criteria**. It does not duplicate status.

**Roles (owner instruction):**
- **Claude** is the domain owner.
- **Codex** is the engineering owner.

**Author.** Claude, model claude-opus-5-5. AI planning work; not a review, an approval or a release grant.

**Companion documents:**
- [Domain audit V3](../tuvi/INTERPRETATION_DOMAIN_AUDIT_V3.md) (P0);
- [Interpretation domain contract](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md) (P1);
- [Reference Chart 001](../tuvi/REFERENCE_CHART_001.md) (acceptance matrix);
- [Codex handoff](../engineering/INTERPRETATION_V3_CODEX_HANDOFF.md).

## 1. Why the priority changes

**The previous priority** was research-first: owner, 2026-10-17, [ROADMAP_KNOWLEDGE_RESEARCH](ROADMAP_KNOWLEDGE_RESEARCH.md). In practice its progress was measured in collected and released records.

**The new priority (OD-IR-01):** measure progress by **the quality of source-grounded interpretation of a chart**, layer by layer:
1. natal chart calculation;
2. individual star interpretation (**mandatory; never skipped**);
3. star interactions and classical formations;
4. integrated palace interpretation;
5. whole-chart synthesis;
6. time-dependent fortune interpretation;
7. source-grounded user-facing presentation.

**Not progress metrics:** the number of stars, records or releases. A phase is done when its acceptance criteria hold on Reference Chart 001 **and** on its independent and counterexample fixtures.

**What does not change:**
- [ROADMAP_KNOWLEDGE_RESEARCH](ROADMAP_KNOWLEDGE_RESEARCH.md) still owns research method.
- Policies OD-INTERP-01/02 and OD-UX-01 still apply.
- [RELEASE_GOVERNANCE_V2](../tuvi/RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`) still governs publication.
- Frozen research packets stay frozen.

## 2. Phase overview

```mermaid
flowchart LR
  P0[P0 Domain audit] --> P1[P1 Domain contract]
  P1 --> P2[P2 Individual star interpretation]
  P2 --> P3[P3 Star interaction and formations]
  P2 --> P4[P4 Palace synthesis]
  P3 --> P4
  P4 --> P5[P5 Whole-chart synthesis]
  P2 --> P6[P6 Public UX and publication]
  P4 --> P6
  P5 --> P6
  P4 --> P7[P7 Fortune and temporal]
  P5 --> P7
```

- P6 is incremental: each layer may be published once its own gate holds. It never runs ahead of its layer.
- P7 depends on P4/P5 **and** on temporal evidence that does not exist yet (audit A-44).

## 3. Phases

**Common to every phase:**
- Claude's outputs are domain specifications and reviews, recorded as AI work.
- Codex's outputs are code, schemas, validators, fixtures and CI.
- Codex never invents an interpretation rule, and Claude never changes engine formulas.
- A gap is reported as UNRESOLVED, never filled.

### P0: Domain audit

| | |
| --- | --- |
| **Claude** | The audit: findings classified CONFIRMED_DEFECT, DESIGN_LIMITATION, SOURCE_SCHOOL_DISPUTE, MISSING_EVIDENCE or FUTURE_ENHANCEMENT. Reference Chart 001 placements captured for planning. Owner-facing decision list (§5). |
| **Codex** | **H-P0-1:** independently capture and audit the Reference Chart 001 engine output; report any placement disagreement. **H-P0-2:** confirm or refute each [S] finding in the audit with file evidence. **H-P0-3:** fix A-01 (comment relabel, E-07) as hygiene. (The display of the A-02 unsourced brightness rows is owner decision D-6, not a Codex decision.) |
| **Dependencies** | None |
| **Inputs** | `main` 4f43d6b; research packets; the runtime |
| **Deliverables** | [INTERPRETATION_DOMAIN_AUDIT_V3](../tuvi/INTERPRETATION_DOMAIN_AUDIT_V3.md) (this PR); Codex's placement audit report |
| **Acceptance** | (1) Every finding has exactly one class and file evidence. (2) No research observation is labelled CONFIRMED_DEFECT without a [V] check. (3) Codex's independent capture of Reference Chart 001 matches §2 of the matrix or lists each difference. (4) Each [S] finding is confirmed or corrected. |
| **Evidence blockers** | None |
| **Independent testing** | The placement audit by a method other than `calculateTuVi`: hand derivation from rules or a second implementation (`RULE_DERIVED_ORACLE` / `CROSS_IMPLEMENTATION_ORACLE`) |

### P1: Domain contract

| | |
| --- | --- |
| **Claude** | The contract ([INTERPRETATION_DOMAIN_CONTRACT](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md), this PR). **R-P1-1:** confirm the node-origin rule-code table (contract §5.2), including the residual codes and each convention's alternative reading. **R-P1-2:** the reviewed relation list (`contradicts`/`qualifies`/…) from CSI-D-*, DSP `affects` and `conflictDisputes` (contract §6.3). **R-P1-3:** the per-unit domain decisions that the mapping leaves open (e.g. KIN_COUNT vs CHILDREN). Review of Codex's schema and migration for domain fidelity. |
| **Codex** | **H-P1-1:** a JSON Schema for units and syntheses. **H-P1-2:** validators enforcing contract §2 invariants. **H-P1-3:** a lossless migration of the 161 contextual entries, the 14 claims, the 14 + 12 star records and the 63 formations, with a report of every unmapped field. **H-P1-4:** an applicability evaluator emitting contract §7 (including `maskedUnresolved` and `APPLIES_UNDER_CONVENTION`). **H-P1-5:** the generalized Rule E peers (§6.3). |
| **Dependencies** | P0; R-P1-1 before H-P1-3; R-P1-2 before H-P1-5 |
| **Inputs** | The contract; existing profile, claims, star records and formations |
| **Deliverables** | Schema, validators, migration, evaluator; no public change |
| **Acceptance** | (1) 100% of existing records migrate, or are listed with a reason; no field is invented. (2) The validator rejects: a unit without a primary locator; a node without evidence or origin; any numeric score, weight or confidence field; a collapsed status. (3) The evaluator reproduces today's resolver result on the 1,152-chart cohort, except where the contract intentionally differs (`APPLIES_UNDER_CONVENTION`, generalized peers); every difference is listed. (4) Reference Chart 001: the seven internal matches reproduce, and every ENCODED unit of [matrix §4](../tuvi/REFERENCE_CHART_001.md) gives its stated contract result, with decisive and non-decisive conventions as stated. |
| **Evidence blockers** | None for the structure. The `origin` of some leaves needs research records (SPECS rulings). |
| **Independent testing** | Contract tests with hand-written units (positive and negative witnesses per invariant); the mutation harness on the evaluator |

### P2: Individual star interpretation (mandatory)

| | |
| --- | --- |
| **Claude** | Research and specify `STAR_PLACEMENT` units for **all 14 main stars** in all 12 function palaces, from the existing records (167/168 cells, `KNOWLEDGE_RECORD_INDEX.json`) into new successor packets (frozen packets untouched). For each star, distinguish:<br>- its identity;<br>- the function palace;<br>- branch and brightness (school-bound);<br>- co-located stars;<br>- supporting and adverse combinations;<br>- Tứ Hóa;<br>- palace relationships;<br>- favourable and unfavourable clauses;<br>- conditions, exclusions and disputes;<br>- unknown predicates;<br>- applicability vs publication.<br>Also:<br>- **co-host sub-clauses inside a star's own entry** (`X同…`) are P2 units, not P3;<br>- research rulings **R-P2-1** (base vs co-host variant), **R-P2-2** (Tử Vi/Phá Quân Phu Thê relation) and **R-P2-3** (section-preamble conditions);<br>- re-open the previously policy-blocked palaces (Tật Ách, Tử Tức, Phụ Mẫu) under OD-INTERP-01;<br>- Vietnamese editorial text;<br>- AI review per unit. |
| **Codex** | **H-P2-1:** new predicates only where Claude supplies a source definition and fixtures (`solo_host`, `vo_chinh_dieu`, `meets_set`, `hoa_on`). **H-P2-2:** the brightness profile mechanism (selection by an approved profile id; none approved yet). **H-P2-3:** encode the units through the P1 pipeline. **H-P2-4:** the fixtures F-02 … F-11 ([matrix §10](../tuvi/REFERENCE_CHART_001.md)). |
| **Dependencies** | P1. Owner decisions D-1 (brightness profile) and D-3 (Tứ Hóa table) for the brightness- and Hóa-keyed units. |
| **Inputs** | Research records; `contextual-stars-v1/COVERAGE_MATRIX.json`; SPECS disputes |
| **Deliverables** | A successor packet `star-placement-v1` (name indicative), units for all 14 stars, fixtures |
| **Acceptance** | (1) Each of the 168 star × function-palace cells has units or an explicit `NO_SOURCE`/`UNRESOLVED` record with its blocker. (2) Reference Chart 001: every unit listed in [matrix §4](../tuvi/REFERENCE_CHART_001.md), including the RESEARCH_ONLY and SPEC_ONLY rows, exists as an encoded unit and gives exactly its stated contract result and decisive conventions. Examples: J2:797 Liêm Trinh solo gives DOES_NOT_APPLY; J2:800 廉貞同福薄 gives APPLIES; brightness-keyed units are UNRESOLVED while D-1 is open; rows marked "until R-P2-1" take the result that ruling fixes. (3) Every unit has positive, negative and (if applicable) UNRESOLVED witnesses. (4) No `governs` fact is used as a placement. (5) No unit's favourable or unfavourable clause is dropped or softened (AI review `polarity_preservation` PASS). |
| **Evidence blockers** | D-1 brightness (Q-BR-01); D-3 Tứ Hóa variants (A-31); the single witness family (A-40); juan 1/3 gaps (A-41) |
| **Independent testing** | Per-unit witnesses derived from locators, not from the evaluator. F-05 brightness-disagreement charts. A source re-read by an independent AI reviewer session. |

### P3: Star interaction and formations

| | |
| --- | --- |
| **Claude** | Specify `STAR_INTERACTION` units for interactions **not stated inside a single star's entry** (those are P2): cross-entry co-host readings, meeting sets, giáp, xung chiếu, and per-Hóa effects. Reconcile the 63 formations against their research (`formulaComparison`), as **disputes**, never silent fixes. Research new formations only from located passages (e.g. the Liêm–Tham Tị/Hợi pairing, R-F1). |
| **Codex** | **H-P3-1:** interaction anchors and evaluation. **H-P3-2:** a server-cast formation evaluation path (A-16); formations as `FORMATION` units carrying their dispute state. **H-P3-3:** CONFLICT formations cannot reach `APPLIES` (validator). |
| **Dependencies** | P2 (units for the member stars); D-2 (formation definition rulings) |
| **Inputs** | `combination-research.json`; `FORMATION_FORMULA_DISCREPANCIES.md`; `TU_HOA_RESEARCH.md` §E |
| **Deliverables** | Interaction units; formation units with dispute data; a Hóa effects packet |
| **Acceptance** | (1) Reference Chart 001: Phủ Tướng Triều Viên is UNRESOLVED (definition dispute, D-2; never APPLIES) and Thiên Ất Củng Mệnh is UNRESOLVED (missing evidence, A-47). Neither feeds synthesis. (2) The Tử Vi/Phá Quân Phu Thê units -05 and -06 surface as R-P2-2 rules them (CONTESTED, or APPLIES with `qualifies`). (3) Every interaction unit names its relation and its source. (4) No formation runtime rule changes without a separate reviewed PR (the existing rule). |
| **Evidence blockers** | Juan 1 for formation definitions (A-41); no Hóa-interpretation packet (A-50); `二殺` and the auspicious-set definitions (A-45) |
| **Independent testing** | Fixtures where each formation's source definition and the runtime formula disagree; a counterexample per interaction |

### P4: Palace synthesis

| | |
| --- | --- |
| **Claude** | Specify `PALACE_SYNTHESIS` as an **evidence dossier** (contract §8): units, cross-palace relations, contested and unresolved items, `method: NONE` until a sourced method is chosen. Research the synthesis methods (`INTERPRETATION_METHOD_COMPARISON.md`) and present the options to the owner as **D-4**. Never pick one silently. Specify the VCD-borrowing research (A-43). |
| **Codex** | **H-P4-1:** the dossier builder (cites units only; no text generation). **H-P4-2:** a validator: every section has cited units, no numeric fields, polarity not netted. **H-P4-3:** an internal preview tool. |
| **Dependencies** | P2, P3; D-4 for any ordered or weighted reading |
| **Inputs** | Units; [matrix §6](../tuvi/REFERENCE_CHART_001.md) |
| **Deliverables** | Dossiers for all 12 palaces of Reference Chart 001 and the fixtures |
| **Acceptance** | (1) For Reference Chart 001, each of the 12 dossiers contains exactly the units and gaps in matrix §6. (2) Tài Bạch and Huynh Đệ say vô chính diệu with borrowing UNRESOLVED (unless D-5 records a sourced rule). (3) There is no overall cát/hung verdict while `method: NONE`. (4) Any editorial text maps sentence by sentence to cited units (AI review). |
| **Evidence blockers** | A-42 (no chosen method); A-43 (VCD) |
| **Independent testing** | Dossier contents derived by hand from the unit list for Reference Chart 001 and two fixtures; a mutation that removes a unit must remove its citation |

### P5: Whole-chart synthesis

| | |
| --- | --- |
| **Claude** | Specify `CHART_SYNTHESIS`: Mệnh/Thân (incl. Thân cư Mệnh), cục vs mệnh, Chủ Mệnh/Chủ Thân, formations, cross-palace patterns. Each item only with a located source. Present synthesis-method options with D-4. |
| **Codex** | **H-P5-1:** the chart dossier; removal of the latent `score` field from `wholeChart.js`. **H-P5-2:** the `chartRef` and `factStatus` emission (contract §13). |
| **Dependencies** | P4; D-4; research for the whole-chart items (none located yet) |
| **Inputs** | Matrix §8 |
| **Deliverables** | A chart dossier; research successor packet(s) for whole-chart items |
| **Acceptance** | (1) Reference Chart 001: each matrix §8 item is in the stated state (NO_UNIT until located; UNRESOLVED overall). (2) No numeric field anywhere in the synthesis. (3) The F-02 and F-03 fixtures discriminate Mệnh/Thân and Chủ Mệnh. |
| **Evidence blockers** | A-42; whole-chart sources not located |
| **Independent testing** | Hand-derived chart dossiers for Reference Chart 001, F-02 and F-03 |

### P6: Public UX and publication (incremental, per layer)

| | |
| --- | --- |
| **Claude** | Editorial Vietnamese per unit and dossier section. AI review requests (Opus by default; Fable only on a recorded escalation). The public wording of disputes, conventions and unresolved items. The decision proposal for displaying unsourced chart facts (A-02, D-6). |
| **Codex** | **H-P6-1:** frontend presentation of units by layer (star, then palace dossier, then chart), keeping OD-UX-01. **H-P6-2:** a DTO extension carrying `disputes`, `conventions` and `unresolved` (contract §6.4, §7), with fail-closed adapters. **H-P6-3:** a single release-state source of truth for tests (audit A-04). |
| **Dependencies** | The layer's own phase; `b3-release-policy/3` per record |
| **Inputs** | Units, dossiers, editorial text |
| **Deliverables** | Released units and dossiers, as the release governance allows |
| **Acceptance** | (1) Nothing is served without RELEASED status and its conditions and caution. (2) A disputed released unit shows its dispute structurally. (3) An `APPLIES_UNDER_CONVENTION` result is labelled as such. (4) UNRESOLVED items are never shown as "nothing exists". (5) The general vs placement separation holds (OD-UX-01). (6) The public payload has no numeric scores. |
| **Evidence blockers** | Rights and source authentication UNRESOLVED (A-46): disclosed, never claimed |
| **Independent testing** | Component and contract tests first. Browser E2E only for a specific browser-only risk (TEST_STRATEGY). |

### P7: Fortune and temporal analysis

| | |
| --- | --- |
| **Claude** | Research temporal units (Đại hạn, Tiểu hạn, lưu niên): classical where located, or **named, disclosed modern profiles** where the owner decides (D-7). Keep natal and period readings separate. |
| **Codex** | **H-P7-1:** `TEMPORAL` anchors and the period context. **H-P7-2:** profile-bound calculation exposure (existing modern profiles are calculation-only). |
| **Dependencies** | P4, P5; D-7; temporal evidence (A-44) |
| **Inputs** | `TEMPORAL_MATRIX.md`; the `fortune/*` packets |
| **Deliverables** | Temporal units and period dossiers |
| **Acceptance** | (1) Every period output carries its calculation profile. (2) No period text without a temporal unit. (3) Reference Chart 001's periods stay UNRESOLVED until units exist. (4) Natal units are never re-labelled as period readings. |
| **Evidence blockers** | A-44: classical Đại hạn/Tiểu hạn evidence insufficient; lưu tứ hóa and lưu tinh unsourced |
| **Independent testing** | Period calculation by an independent method; counterexamples per profile |

## 4. Cross-cutting rules

1. **Fixtures beyond Reference Chart 001** are required for every phase ([matrix §10](../tuvi/REFERENCE_CHART_001.md)). A rule exercised by Reference Chart 001 alone is not accepted.
2. **No silent school resolution.** Brightness, Tứ Hóa, Chủ Mệnh, VCD borrowing and formation definitions stay disputes until the owner decides (§5).
3. **No numeric scoring** in any layer (contract §9).
4. **Traditional claims are not clinical, mortality or scientific claims** (contract §12).
5. **Frozen research packets are append-only through successor packets.** Ledgers and reports change only through the release tooling. No AI approval is fabricated.

## 5. Owner decisions this roadmap needs

**Status 2026-11-06:** **D-8a is adopted** (#391, `docs/planning/adoption/M3-D8A.adoption.json`, statements S1 + S2) and released the Tham Lang, Thiên Lương and Thất Sát Mệnh readings (#397). D-1, D-2, D-3, D-4, D-5, D-6, D-7 and D-8 REG remain open. See [CURRENT_STATUS](CURRENT_STATUS.md).

These are the unresolved domain questions. They are kept separate from the confirmed mistakes in audit §2.

| Id | Decision | Blocks | Evidence |
| --- | --- | --- | --- |
| **D-1** | Which brightness profile (if any) is approved for interpretation: T1, 全書/WQC, or school-selectable | P2 brightness-keyed units (e.g. Reference Chart 001 #4, #5, #11, #12) | Q-BR-01; A-30. **Status 2026-11-06: still open.** The source-grounded 168-cell matrix and the AI decision proposal (source-bound brightness, not adopted) are in [v3-d1-d6-brightness-authority](../knowledge/research/v3-d1-d6-brightness-authority/DECISION_PROPOSAL.md) (#285). |
| **D-2** | How formation definition conflicts are ruled (source definition, runtime rule, or both as variants) | P3 | A-33, A-47 |
| **D-3** | Tứ Hóa table per school (Canh, Tân, Nhâm variants) | Hóa-keyed units | A-31; DSP-01 |
| **D-4** | Whether B3 adopts any source-stated synthesis method (reading order, natal vs hạn precedence) or stays with evidence dossiers only | P4/P5 verdicts | A-42 |
| **D-5** | Whether, and under which school, vô chính diệu palaces borrow stars | P4 for VCD palaces | A-43 |
| **D-6** | Whether to display unsourced engine facts (Hóa / Xương / Khúc brightness) | P6 | A-02. **Status 2026-11-06: still open**; proposed together with D-1 (hide the eight unsourced rows, label the 14 majors "theo Tân Biên"). |
| **D-7** | Classical-only, or named modern temporal profiles | P7 | A-44 |
| **D-8** | Whether the project coding conventions stay disclosed conventions, or are replaced by owner rulings. They are: the ML-1 quorum (DSP-59); the ML-1b zone (DSP-64 / OQ-ML1); the quorum and list readings (DSP-11, DSP-12); the sex-scoped counter-verse ruling (DSP-58); the reading of 祿 in 權祿 (DSP-65); host presence for bare 加 tails (B3-ADJ-v1-016); SI-1, RD-10, EX-1/2/4, CO-1 | Every result whose decisive conventions include them. In Reference Chart 001: Thiên Phủ/Mệnh -12 and v2-01, Thiên Tướng/Quan Lộc J2:751, Vũ Khúc/Thiên Di J2:691, Thái Âm/Phụ Mẫu J2:828 tail. | A-19; contract §5.2, §7.2 |

### 5.1 Claude research rulings (domain owner; recorded as AI research decisions and reviewable by the owner)

| Id | Ruling | Phase | Status (2026-10-25, [v3-domain-rulings-p1](../knowledge/research/v3-domain-rulings-p1/README.md)) |
| --- | --- | --- | --- |
| R-P1-1 | Node-origin rule-code table, residual codes, alternative readings | P1 | Delivered: 4,690 nodes classified; convention registry with rewrites; Reference Chart 001 decisiveness verified on the engine for all 242 SPECS candidates |
| R-P1-2 | Relation list between units | P1 | Delivered: 170 relations; 22 lint pairs and 71 cell disputes queued (R-P1-2-Q) |
| R-P1-3 | Per-unit domain decisions | P1 | Delivered: 348 records, M-D1..16, checks M1–M8 pass |
| R-P2-1 | Base clause vs co-host variant (replace or add), applied uniformly | P2 | **Escalated: convention SCOPE-1** (REPLACE / DIRECTIONAL / ADD; the text is mixed), owner decision D-8a. Encoded units keep their form and report SCOPE-1; new units are UNRESOLVED where the readings differ. |
| R-P2-2 | CSI-D-027: -06 qualifies or contradicts -05 | P2 | **Escalated: UNRESOLVED** (fail-closed live peer) |
| R-P2-3 | Section-preamble conditions | P2 | Ruled: no hidden conditions; method vs section-wide clauses |
| R-P2-4 | CSI-D-042: Vũ Khúc and Thất Sát co-host clauses, qualifies or contradicts | P2 | Ruled: compatible, shown together (no relation type) |

## 6. Relation to the active roadmap

- [TUVI_ACTIVE_ROADMAP](TUVI_ACTIVE_ROADMAP.md) §0 records OD-IR-01 and points here for interpretation sequencing.
- Its historical phases (P0 Baseline … P5 Fortune/AI, 2026-10-23) are kept as history.
- **Status** of each V3 phase is reported **there**, not here.
