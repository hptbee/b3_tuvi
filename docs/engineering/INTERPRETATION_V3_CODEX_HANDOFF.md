# Codex handoff: Interpretation-First Roadmap V3

**For:** Codex (engineering owner: backend, frontend, schemas, validators, fixtures, CI). **From:** Claude (domain owner), with [roadmap V3](../planning/TUVI_INTERPRETATION_ROADMAP_V3.md), the [domain contract](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md), the [domain audit](../tuvi/INTERPRETATION_DOMAIN_AUDIT_V3.md) and [Reference Chart 001](../tuvi/REFERENCE_CHART_001.md).

**State today:** see the [active roadmap](../planning/TUVI_ACTIVE_ROADMAP.md) §0 and §3a. That file owns status.

Nothing in this handoff releases content or changes a calculation formula.

## 0. Boundaries (apply to every item)

| Codex owns | Codex does **not** do | Escalate to Claude when |
| --- | --- | --- |
| Schemas, validators, evaluators, migration, DTOs, adapters, UI, fixtures, CI | Invent or edit an interpretation rule, a condition, a polarity, a dispute resolution or Vietnamese meaning text | A source is ambiguous; a field has no mapping; a fixture expectation cannot be derived from a locator or rule |
| Fail-closed handling of every unknown | Change engine formulas (`tuviRules.mjs`, `starStatus.json`, `tuHoaMap.json`, `formulaV1.mjs`) or school defaults | A test seems to require a formula change |
| Proposing predicates **after** Claude supplies a source definition | Add a predicate without a source definition and fixtures | — |
| Running the release tooling as specified | Edit ledgers or reports by hand; record any approval | — |
| Successor packets' code and validation | Modify frozen research packets | — |

**Test policy:** [TEST_STRATEGY](quality/TEST_STRATEGY.md):
- Unit tests first, then integration.
- Browser E2E only for a browser-only risk.
- Expected values never come from the function under test.
- Register each test in `backend/scripts/runTests.mjs` and in `docs/engineering/TEST_FIXTURES.md`.

## 1. Work items

| Id | Phase | Work | Depends on | Done when |
| --- | --- | --- | --- | --- |
| **H-P0-1** | P0 | Independently capture and audit the Reference Chart 001 placements (matrix §2) | — | A placement report by rule derivation or a second implementation; every difference listed |
| **H-P0-2** | P0 | Confirm or refute each audit finding marked [S] | — | Each [S] row carries Codex's file evidence |
| **H-P0-3** | P0 | A-01: relabel the `tuviRules.mjs:28` brightness provenance comment (= E-07) | — | Comment only; no behaviour change |
| **H-P1-1** | P1 | JSON Schema for `InterpretationUnit` and `Synthesis` (contract §2, §8) | P0 | Schema committed; examples validate |
| **H-P1-2** | P1 | Validators for the contract §2 invariants | H-P1-1 | Rejection tests for each invariant: missing primary locator; node without evidence or origin; any numeric score, weight or confidence; collapsed status |
| **H-P1-3** | P1 | Lossless migration of the 161 entries, 14 claims, 14 + 12 star records and 63 formations (contract §14). Node origin comes from SPECS `nodeLocators` through the contract §5.2 table, with no default. | H-P1-1; Claude R-P1-1 and R-P1-3 | A migration report lists every unmapped or dropped field (e.g. `confidence`, `evidenceScore`). Claude reviews it. |
| **H-P1-4** | P1 | An evaluator emitting contract §7: `APPLIES_UNDER_CONVENTION`, `maskedUnresolved`, `peers` | H-P1-3 | Cohort parity report vs the current resolver, with intentional differences listed. Reference Chart 001: the 7 internal matches reproduce, and every ENCODED unit in matrix §4 gives its stated result. Example: Thiên Phủ/Mệnh -12 gives APPLIES_UNDER_CONVENTION with decisive DSP-59 (the ML-1 / Lead ruling 2 quorum) and DSP-11. DSP-12 is non-decisive here, because its alternative concerns other lists (contract §7.1 decision table, §7.2 decisiveness and admissible alternatives). |
| **H-P1-5** | P1 | Generalized Rule E peers (contract §6.3): cross-star peers in the same function palace, **from Claude's relation list only** | H-P1-4; Claude R-P1-2 | A hand-made fixture with two different star ids in one palace and a `contradicts` relation gives CONTESTED. MIXED and NEUTRAL units become peers only through the list. |
| **H-P2-1** | P2 | New predicates **only with Claude's source definition**: `solo_host`, `vo_chinh_dieu`, `meets_set`, `hoa_on` | Claude spec per predicate | Positive and negative witnesses each; F-06 (`solo_host`) passes |
| **H-P2-2** | P2 | Brightness-profile selection mechanism. **Default: none approved.** | D-1 for any activation | Without D-1 every brightness leaf stays UNRESOLVED (`BRIGHTNESS_UNAPPROVED`) |
| **H-P2-3** | P2 | Encode Claude's `STAR_PLACEMENT` units through the P1 pipeline | Claude's successor packet; R-P2-1..3 | Every matrix §4 unit, including the RESEARCH_ONLY and SPEC_ONLY rows, exists and gives its stated contract result and decisive conventions on Reference Chart 001 |
| **H-P2-4** | P2 | Fixtures F-02 … F-11 (matrix §10) | Claude supplies the expectations per fixture | Each fixture's expectations are traced to a locator or rule |
| **H-P3-1** | P3 | `STAR_INTERACTION` anchors and evaluation | P2 | Interaction units evaluate with relation-named anchors |
| **H-P3-2** | P3 | A server-cast formation path (audit A-16); formations as `FORMATION` units with dispute state | P1 | Formations are evaluated on the server-cast chart; the client `boxes` path is documented as legacy |
| **H-P3-3** | P3 | Validator: a formation with `formulaComparison: CONFLICT` or an unlocated identity can never be `APPLIES` | H-P3-2 | Reference Chart 001: Phủ Tướng Triều Viên UNRESOLVED (definition dispute, D-2), Thiên Ất Củng Mệnh UNRESOLVED (missing evidence); neither is ever APPLIES |
| **H-P4-1** | P4 | Palace dossier builder (cites units only; no text generation) | P2, P3 | The 12 Reference Chart 001 dossiers equal matrix §6 |
| **H-P4-2** | P4 | Dossier validator: cited units per section; no numeric fields; polarity not netted | H-P4-1 | Mutation: removing a unit removes its citation |
| **H-P5-1** | P5 | Chart dossier; remove the latent `score` field from `wholeChart.js` | P4 | No numeric field in any synthesis output |
| **H-P5-2** | P5 | Emit `chartRef` and per-fact `factStatus` (contract §13); A-02 rows marked `UNSOURCED` | P1 | Reference Chart 001: Hóa brightness facts are `UNSOURCED` and never used as operands |
| **H-P6-1** | P6 | UI by layer (star placement, then palace dossier, then chart), keeping OD-UX-01 | The layer's release | Component tests: conditions and cautions are complete; no general substitution |
| **H-P6-2** | P6 | DTO extension: `disputes`, `conventions`, `unresolved` (contract §6.4, §7); fail-closed adapters | P1 | Contract fixtures with rejection cases, mirroring `normalizeContextualInterpretations` |
| **H-P6-3** | P6 | One release-state source of truth for tests (audit A-04) | — | No test hard-codes the released set |
| **H-P7-1** | P7 | `TEMPORAL` anchors and period context | P4/P5; D-7 | Period outputs carry their profile |

## 2. Data contracts Codex must not reinterpret

- **Function palace vs branch.** `functionPalaceId` is the anchor; branch is a condition leaf (contract §3.1).
- **Governs ≠ occupies** (contract §3.2). `facts.governs` is never a placement operand.
- **Node `origin`** (contract §5.2) comes per node path from SPECS `nodeLocators` through the normative rule-code table. An unknown rule code or a missing origin is a validation error, escalated to Claude, never a default.
- **Status axes** (contract §10) are four separate fields. `traditionalValidation` can only be set by a human record. Code never sets it.

## 3. Privacy and safety

These are unchanged from the existing routes:
- birth input is never echoed, stored or logged;
- server-side casting only, for interpretation paths;
- no client-supplied chart is accepted for new interpretation endpoints.

## 4. First-release blockers per layer

| Layer | Blocker |
| --- | --- |
| Star placement | H-P1-2, H-P1-4, H-P6-2 merged. The unit passes `b3-release-policy/3`. Its disputes, conventions and unresolved items are carried in the DTO. |
| Palace / chart dossier | H-P4-2 / H-P5-1 merged; D-4 recorded if any verdict is shown |
| Temporal | D-7 recorded; H-P7-1 merged |
