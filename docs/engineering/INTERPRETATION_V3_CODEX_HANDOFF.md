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
| **H-P1-4** | P1 | An evaluator emitting contract §7: `APPLIES_UNDER_CONVENTION`, `maskedUnresolved`, `peers` | H-P1-3 | Cohort parity report vs the current resolver, with intentional differences listed. Reference Chart 001: the 7 internal matches reproduce, and every ENCODED unit in matrix §4 gives its stated result, where the P1 consequences table ([P2_RULINGS](../knowledge/research/v3-domain-rulings-p1/P2_RULINGS.md)) governs over stale §4 rows. Example: Thiên Phủ/Mệnh -12 gives APPLIES_UNDER_CONVENTION with decisive DSP-59 (the ML-1 / Lead ruling 2 quorum) only. *P1 correction:* DSP-11 is not decisive (§1a). DSP-12 is non-decisive here, because its alternative concerns other lists (contract §7.1 decision table, §7.2 decisiveness and admissible alternatives). |
| **H-P1-5** | P1 | Generalized Rule E peers (contract §6.3): cross-star peers in the same function palace, **from Claude's relation list only** | H-P1-4; Claude R-P1-2 | A hand-made fixture with two different star ids in one palace and a `contradicts` relation gives CONTESTED. MIXED and NEUTRAL units become peers only through the list. |
| **H-P2-1** | P2 | New predicates **only with Claude's source definition**: `solo_host`, `vo_chinh_dieu`, `meets_set`, `hoa_on` | Claude spec per predicate | Positive and negative witnesses each; F-06 (`solo_host`) passes |
| **H-P2-2** | P2 | Brightness-profile selection mechanism. **Default: none approved.** | D-1 for any activation | Without D-1 every brightness leaf stays UNRESOLVED (`BRIGHTNESS_UNAPPROVED`) |
| **H-P2-3** | P2 | Encode Claude's `STAR_PLACEMENT` units through the P1 pipeline | Claude's successor packet ([v3-p2-ref001-star-specs](../knowledge/research/v3-p2-ref001-star-specs/README.md): `star-specs.json`, with proposed trees, node origins and alternatives); R-P2-1..3 | Every unit in `star-specs.json` (119: the matrix §4 rows, RESEARCH_ONLY and SPEC_ONLY included) exists and gives its expected contract result and decisive conventions on Reference Chart 001 (`ref001-verification.json`) |
| **H-P2-4** | P2 | Fixtures F-02 … F-11 (matrix §10) | Claude supplies the expectations per fixture. First set: the 77 witnesses in `star-specs.json` (72 synthetic and 5 engine-cast; see §1c), which are Reference Chart 001 mutations, each with a rule-derived result. Branch-gated clauses need cast charts. | Each fixture's expectations are traced to a locator or rule |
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

## 1a. P1 domain inputs (delivered 2026-10-25)

Packet: [`docs/knowledge/research/v3-domain-rulings-p1/`](../knowledge/research/v3-domain-rulings-p1/README.md). Every machine-readable decision links to its rationale document there.

| Work item | Consume | Exact use |
| --- | --- | --- |
| H-P1-1 schema | contract §2, §5.2 (amendment A1: `RESEARCH_UNRESOLVED` origin), `conventions.json` `origins` | Origin enum; a `conventions[]` id list per node |
| H-P1-2 validators | `rule-classes.json`, `conventions.json` `admissibility`, `migration-rulings.json` | Reject an unknown rule code (no default origin), an unknown convention id or an inadmissible rewrite. Migration checks M1–M8 become validator rules. |
| H-P1-3 migration | `migration-rulings.json` (scope rules S1–S7, `fieldDispositions`, `valueMaps`, decisions M-D1..M-D16), `node-origins.json` (join by `unit` + `side` + `path`), `migration-register.json` (expected per-record mapping) | One unit per register row. Report every difference from the register. `confidence` and `evidenceScore` go to provenance only (M-D1). |
| H-P1-4 evaluator | `conventions.json` `rewriteTypes` and each alternative's `rewrite`; contract §7.1 and §7.2 (amendment A2: side-aware NEUTRALIZE) | Decisiveness = re-evaluate with each admissible rewrite, for every result. Reproduce `ref001-decisiveness.json` over all 242 SPECS candidates, or report the difference. Matches: Thiên Phủ/Mệnh -12 DSP-59; v2-01 DSP-59 and DSP-64; the other four none computable. Non-matches: Tử Vi/Phu Thê -01 and Thiên Đồng/Nô Bộc v2-01 SCOPE-1; -09 B3-ADJ-v1-016. `NOT_COMPUTABLE_YET`, the brightness and Tứ Hóa tables, and `UNCOARSEN` are reported as not computable (`alternativeData: missing`), never as non-decisive. `ATTACH_PAIR_LEVEL` only via `attachments[]`. |
| H-P1-5 generalized Rule E | `relations.json` (`peerEffect`, `status`); contract §6.3 amendment A3 | `peerEffect` is normative, not `type`. LIVE_PEER for `contradicts`, UNRESOLVED and UNVERIFIED_LINT (fail-closed). SHOWN_TOGETHER for `qualifies`, `supports` and `variant_of`, and where a compatible pair says so (REL-R-02). NONE for disjoint pairs and exceptions encoded as exclusions. Expose `relationStatus` in `peers[]`. Never derive a relation from valence. |

**Blockers and open items:**
- **R-P1-2-Q:** 22 lint pairs and 71 cell disputes, all fail-closed.
- **R-P2-2:** escalated.
- **TREE-LIMIT:** 26 coarsened nodes (10 roots). Lift the 64-node limit, then re-encode from SPECS.
- **R-P2-1 is escalated as convention SCOPE-1 (owner D-8a).** Carry SCOPE-1 in `conventions[]` on the 44 tagged solo-gate nodes and on the 13 host claims (M-D16). Do not re-encode any unit to another reading. A co-host with no listed variant is also a SCOPE-1 case: encoded units keep their result and report SCOPE-1 (no `unlistedCoHost` re-encoding; withdrawn in review 2).
- **Owner decisions:** D-1..D-8 stay open; see [OWNER_DECISION_OPTIONS.md](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md), including what is safe to build before each one.

## 1b. Fit with the merged H-P1-1/2 foundation (#201)

[INTERPRETATION_V3_P1_FOUNDATION](INTERPRETATION_V3_P1_FOUNDATION.md) was written before these rulings, so four points need Codex's schema/validator changes. This is domain input to Codex's own schema, not a competing one.

| # | Merged foundation | What the P1 rulings need | Evidence |
| --- | --- | --- | --- |
| 1 | `node.origin` enum: SOURCE_STATED, SCHOOL_RULE, PROJECT_CONVENTION, EDITORIAL_SPLIT | Add `RESEARCH_UNRESOLVED` (contract amendment A1) | 65 nodes (`node-origins.json`) |
| 2 | `nodeOrigins` registry keyed by `ruleCode` alone, one `origin` and one `decisionRef` per code | Key the reviewed record by `unit` + `side` + `path`, as `node-origins.json` does. The same rule text takes different origins by operator and position (structural pass: a repeated operand leaf, a brightness leaf, a host gate, a solo gate). A node can also carry several conventions. | 181 of 271 rule texts map to more than one origin-and-convention set (3,729 nodes); 624 nodes carry several non-school conventions |
| 3 | `relations` record `{fromUnitId, type, targetUnitId, decisionRef}` with a required `type` | Allow `type: null` with `status` and a normative `peerEffect` (contract §6.3 amendment A3). UNRESOLVED and UNVERIFIED_LINT relations are live peers with no type; compatible pairs can be SHOWN_TOGETHER. | 95 of 170 relations have `type: null` |
| 4 | `unresolvedOperand.reasonCode` (… FORMATION_UNDEFINED, CONVENTION_OPEN …) | Per placeholder, use the reason code from the node's origin and convention, never by string substitution (table below) | 129 placeholders |

**Placeholder reason codes:**

| Placeholder origin / convention | `reasonCode` | Count |
| --- | --- | --- |
| PROJECT_CONVENTION, any convention (DSP-59/64/11/12/65, CO-1, EX-2/EX-4, DSP-58, TREE-LIMIT) | `CONVENTION_OPEN` | 91 |
| RESEARCH_UNRESOLVED RU.UNDEFINED_SET or RU.ERSHA, without RU.READING_OPEN (an undefined set; the identity of 二殺) | `FORMATION_UNDEFINED` | 28 |
| RESEARCH_UNRESOLVED RU.READING_OPEN (the source admits more than one reading; it wins over RU.ERSHA on the one node that carries both, so that node is counted here, not in the row above) | **no exact code.** It is neither silence nor an undefined formation. Recommended: a new `READING_OPEN`. Until then, block these nodes in the migration report. | 10. Four of them are also RU.MARKER (空亡 as a marker; the marker predicate is refused, A-17), where `PREDICATE_UNSUPPORTED` applies as well. |

Until 1–3 land, H-P1-3 cannot load the packet losslessly into the merged validator. Report that as a migration blocker; never collapse a record to fit.

## 1c. P2 inputs: Reference Chart 001 star specifications (delivered 2026-10-25, PR #203)

Packet: [`v3-p2-ref001-star-specs`](../knowledge/research/v3-p2-ref001-star-specs/README.md). The registry is [`star-specs.json`](../knowledge/research/v3-p2-ref001-star-specs/star-specs.json), with human-readable tables in [STAR_SPECS.md](../knowledge/research/v3-p2-ref001-star-specs/STAR_SPECS.md) and engine evidence in [`ref001-verification.json`](../knowledge/research/v3-p2-ref001-star-specs/ref001-verification.json). It replaces REFERENCE_CHART_001 §4 where they differ. Nothing here is released, and no owner decision is recorded.

**What each of the 119 units carries:**
- the J2 locator and line sha256, and the literal clause;
- gloss, valence, domains, and kin or health status;
- a proposed `condition` / `exclusion` tree in the existing operators;
- node origins (never defaulted) and conventions with their node paths;
- every alternative reading (generated per tagged node or hand-written, plus `notComputable`);
- the expected contract result and decisive set on Reference Chart 001;
- witnesses;
- `encodeStatus` and `blockers`.

**Expected results:** 8 APPLIES, 6 APPLIES_UNDER_CONVENTION, 2 CONTESTED, 4 EXCLUDED, 30 UNRESOLVED, 69 DOES_NOT_APPLY.

**Witnesses (77).**
- **72 synthetic:** star moves on a copy of Ref001. They test rule behaviour, not a chart that can occur.
- **5 engine-cast:** birth inputs, with `requiredFacts` checked first. Their placements come from the engine, are not independently audited (F-01), and are not source-verified.

Do not promote either kind to real-chart evidence.

| Status (80 authored or claim units; the 39 SPECS units are already encoded or SPEC_ONLY) | Count | What Codex may do |
| --- | ---: | --- |
| **READY**: determinate today | 36 | Encode as given |
| **READY_PENDING_DECISION**: encodable now; some outcomes stay fail-closed until an owner decision | 17 | Encode. Brightness leaves stay UNRESOLVED (D-1, 14 units). SCOPE-1 openings stay as specified and report SCOPE-1 (D-8a, 6 units). |
| **ENCODABLE_PENDING_RESEARCH**: a placeholder stays UNRESOLVED until a source definition exists | 20 | Encode with the placeholder (`CONVENTION_OPEN` / `FORMATION_UNDEFINED`, §1b). Never replace it with a predicate. |
| **NEEDS_PREDICATE**: the tree is chart-specific | 5 | Build H-P2-1 `day_night_birth` and `brightness_any_palace` first (J2:604, J2:818) |
| **BLOCKED_RESEARCH**: the condition as written cannot be met | 2 | Do not encode as applicable. RB-607 (J2:607): Thiên Cơ and Thiên Lương never share Dần/Thân. |

**Predicates H-P2-1 must define** (with Claude's source definition):
- `solo_host`: 獨守. Source-stated for main stars (J2:467). For supporting stars it is SOLO-DEF, with the NO_OTHER_STAR reading not computable yet.
- `day_night_birth`;
- `brightness_any_palace`: a luminary's grade wherever it sits;
- the existing `vo_chinh_dieu` / `meets_set` / `hoa_on` items.

**Real-chart fixtures needed** (`realChartFixtures` in the registry; no placement is fabricated):
- FX-DAY-NIGHT
- FX-BRIGHTNESS (after D-1 only)
- FX-ANY-PALACE
- FX-SOLO-MINOR
- FX-SPECS-BRANCH, with an engine-cast example for Tử Vi alone in Phu Thê at Tí
- FX-RB-607: none possible

**Domain decisions still required before any publication:**
- D-1 (brightness), D-3 (Tứ Hóa tables), D-5 (VCD), D-8a (SCOPE-1);
- R-P2-2 (Tử Vi / Phá Quân);
- RB-607;
- the open readings: 殺/刑殺, 小耗, 陽宮/陰宮, 照, 反背, 羊鈴, 太陰同 in J2:667, and the attachment of the J2:700 and J2:750-751 tails.

**Corrections to earlier inputs:**
- J2:797's tail is pair level (再加: J2:606, 608, 612). This supersedes P1 R-P1-1-ATT-04 and P2_RULINGS 4.14 unit 2.
- J2:601 is UNRESOLVED, not DOES_NOT_APPLY.
- J2:661 (魁鉞, either star) APPLIES.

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
