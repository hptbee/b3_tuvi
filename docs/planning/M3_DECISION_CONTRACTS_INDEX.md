# M3 domain decision contracts: index

| Field | Value |
| --- | --- |
| **Status** | **RECOMMENDED_PENDING_OWNER_ADOPTION** for every contract listed. Nothing is adopted. No owner decision, approval, reviewer or authorization record is created or implied. |
| Prepared by | AI domain analyst (Claude, Workstream A), from a delegated task. The delegation is not an owner decision. |
| Baseline | `main` at `3ea8ec01` |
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
| D-8 | [MDC-D8/1](M3_DECISION_CONTRACT_D8.md) | D8-A for **all 22** p1 registry `PROJECT_CONVENTION` entries. Packet-local rulings are **not** adopted; they are evaluated by the all-recorded-alternatives-agree rule (D8-L-AGREE). OQ-3, OQ-4, F1, F4, YEAR-PILLAR and OQ-5 are withheld. | 199 → 199 | 28 → **14** by tag. D8-L-AGREE adds per-chart determinacy that was not counted. |
| D-1/D-6 | [MDC-D1-D6/1](M3_DECISION_CONTRACT_D1_D6.md) | OD-D1-D6 §6 with **A1** (天梁 申 `CONTESTED`: J2:338 against J2:341) and **A2** (Thái Dương grade leaves wait for DN-GRADE COMBINED). D6-B for display. | 165 → 165 | 20 → **19** (thai_duong:17 waits for DN-GRADE) |
| D-3 | [MDC-D3/1](M3_DECISION_CONTRACT_D3.md) | L-10 over all five registered profiles. The source-bound 全書 alternative stays visible. | 67 → 67 | 2 → **2**. 10 units are structurally insensitive; up to 57 are sensitive on Canh, Tân or Nhâm charts only. |
| D-8a | [MDC-D8A/1](M3_DECISION_CONTRACT_D8A.md) | D8a-0 with solo agreement: determinate on solo-host charts, `UNRESOLVED` when co-hosted. No reading is chosen. | 46 → 46 | 0 by the package's D8a-0 → **15, on solo-host charts only** |

**Totals checked:**
- 313 units, 313 distinct ids.
- 22 READY; 291 blocked.
- The private-positive allowlist is 20 (15 Wave 1 + 5 Wave 2). 2 Wave 2 READY units are withheld by review.
- The histogram of blocker-group counts reproduces: 86 / 103 / 75 / 23 / 4.
- All 313 J2 line hashes and clause literals were verified against `derived-juan2.txt` (SHA-256 `b824c61e…72d4a7`).

## Joint effect of the recommended set

The recommended set is D-1 with A1 and A2, D-3 L-10, D8-REG and D8a-0 with solo agreement. Joint counts are tag-level:

| Resolved together | Units |
| --- | ---: |
| D-1 (A2) + D-3 + D8-REG | 44 |
| … + D-8a (solo-host charts only for SCOPE-1 units) | 71 |
| Package maximum: D-1 + D-3 + D-8 (extended) + D-8a | 165 (152 with A2) |

These counts are lower than the package's because no AI packet-local ruling is adopted. The recommendation was not chosen to raise the unlock count: in each contract the higher-unlock option was examined and rejected on the evidence.

## Cross-cutting findings

1. **The registry scope was understated.** 158 units use at least one p1 `PROJECT_CONVENTION`, but only the 7 ids written as blockers were in the package's REG group. 4 READY units already depend on DSP-64, EX-1 or B3-ADJ-v1-016 ([MDC-D8](M3_DECISION_CONTRACT_D8.md) §1).
2. **D-1 as drafted would silently settle B4D03.** The profile prints 天梁 申 陷地 only, but J2:341 lists 申 among the 入廟 seats ([MDC-D1-D6](M3_DECISION_CONTRACT_D1_D6.md) A1).
3. **D8a-0 over-blocked solo-host charts.** All three SCOPE-1 readings agree there ([MDC-D8A](M3_DECISION_CONTRACT_D8A.md) §1).
4. **The pattern is the same throughout.** For D-3 profiles, D-8 packet-local alternatives, D-8a readings and day/night boundaries, B3 asserts a result only where every recorded reading agrees.

## Disputes that cannot be resolved here and stay visible

- **Brightness:** 閑 (Q-BR-01 A); 陷 referents (Q-BR-01 B); 利 against 利益; 天梁 申 (B4D03, HWF-10); DN-GRADE (J2:164 against J2:165–170).
- **Tứ Hóa:** 庚 Khoa and Kỵ; 辛 Quyền; 壬 Khoa.
- **SCOPE-1:** REPLACE / DIRECTIONAL / ADD on co-hosted charts. No Mệnh-section witness exists.
- **D-8 packet-local:** EX-DOMAIN arm selection; DSP-59/64 quorum and zone; 落閑宮; 曲; OQ-3/OQ-4; F1/F4.

## What could not be verified

- The Tứ Hóa cell readings themselves. They are cited from OD-D3 and the research MATRIX and were not re-derived from the source bytes here.
- Per-chart unlock counts under D8-L-AGREE and the solo-agreement rule. These need the evaluator, which was not run.
- Whether J2 has other verse-against-table grade conflicts like J2:341 against J2:338. Only that one is known.
- Whether a registered AI reviewer may satisfy the two-reviewer approval requirement (R6). That is an owner question.
- The inherited frozen-manifest integrity blocker (three reconciliation-packet files) is unchanged. It must be corrected under its own governed record.

## Method

- The six frozen packet files were read only.
- The package §2 group rule was reimplemented independently in scratch scripts (not committed).
- No frozen file, manifest, registry, release ledger or runtime file was changed. Nothing under `backend/src/knowledge/semantics/interpretationV3/` was touched.
- Two tests were run:
  - `backend/test/brightnessSourceProfile.test.mjs`: 24/24 pass;
  - a direct recomputation of the W2 profile hash.
- The full backend test suite was not run.
