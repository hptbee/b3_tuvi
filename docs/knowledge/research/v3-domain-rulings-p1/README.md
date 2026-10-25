# v3-domain-rulings-p1: P1 domain rulings for the Interpretation-First Roadmap V3

**Date:** 2026-10-25. **Baseline:** `main` `ddd088d`.
**Author:** Claude (claude-opus-5-5), V3 domain owner. AI domain research: **not** a human, expert or product-owner decision, and **not** a release.

**Serves:**
- [TUVI_INTERPRETATION_ROADMAP_V3](../../../planning/TUVI_INTERPRETATION_ROADMAP_V3.md), phase P1: rulings R-P1-1 to R-P1-3, plus the rulings R-P2-1 to R-P2-4 that P2 depends on;
- the [interpretation domain contract](../../../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md);
- Codex H-P1-1 to H-P1-5 ([handoff](../../../engineering/INTERPRETATION_V3_CODEX_HANDOFF.md)).

**Boundaries.**
- No production code, formula, brightness table, frozen packet, ledger, AI review report, release artifact or public content is changed.
- Nothing is released.
- Every machine-readable decision links to its rationale document.

## Contents

| Deliverable | Rationale | Data (machine-readable) |
| --- | --- | --- |
| **R-P1-1** node origins and conventions | [R-P1-1_NODE_ORIGINS.md](R-P1-1_NODE_ORIGINS.md) | [conventions.json](conventions.json) (authored), [rule-classes.json](rule-classes.json) (authored), [node-origins.json](node-origins.json) (derived, 4,690 nodes), [ref001-decisiveness.json](ref001-decisiveness.json) (verification) |
| **R-P1-2** relations | [R-P1-2_RELATIONS.md](R-P1-2_RELATIONS.md) | [relation-rulings.json](relation-rulings.json) (authored), [relations.json](relations.json) (derived, 170 relations plus 71 cell disputes) |
| **R-P1-3** migration decisions | [R-P1-3_MIGRATION_DECISIONS.md](R-P1-3_MIGRATION_DECISIONS.md) | [migration-rulings.json](migration-rulings.json) (authored), [migration-register.json](migration-register.json) (derived, 348 records, checks M1–M8) |
| **R-P2-1..4** | [P2_RULINGS.md](P2_RULINGS.md) | conventions.json `SCOPE-1`; relation-rulings.json REL-R-01..04 |
| Owner decisions D-1..D-8 and D-8a (options only) | [OWNER_DECISION_OPTIONS.md](OWNER_DECISION_OPTIONS.md) | — |

## Reproduce

```text
node build.mjs                    # node-origins.json   (--check to verify)
node build-relations.mjs          # relations.json      (--check)
node build-migration.mjs          # migration-register.json (--check)
node tools/ref001-decisiveness.mjs  # ref001-decisiveness.json (the resolver per-entry path, all 242 SPECS candidates; evidence only)
node validate-v3-rulings.mjs      # packet validator (research CI)
node --test validate-v3-rulings.test.mjs
```

**What the builds verify:**
- every SPECS evidence hash, recomputed from the source text;
- every quoted J2 phrase in the rulings, as a literal substring of its cited line;
- no unclassified node and no unknown convention;
- every dispute that the profile declares is represented as a relation;
- the migration checks M1–M8.

## Main results

1. **About 30% of the encoded logic is B3 coding convention, not source text.** Of 4,690 nodes: 2,854 SOURCE_STATED, 1,402 PROJECT_CONVENTION, 369 SCHOOL_RULE and 65 RESEARCH_UNRESOLVED. Results that depend on a convention are reportable as such.
2. **Decisive conventions on Reference Chart 001.** These are verified on the engine for all 242 SPECS candidates, with 0 mismatches against the resolver.
   - Thiên Phủ/Mệnh -12: DSP-59 only. DSP-11 is not decisive (a correction to the handoff example), and DSP-12 is inadmissible.
   - v2-01: DSP-59 and DSP-64.
   - The other four matches have no computable decisive convention. Their brightness and Tứ Hóa alternatives wait on D-1 and D-3.
   - Non-matches: the co-hosted solo openings depend on SCOPE-1, and the L577 tail on B3-ADJ-v1-016.
   - DSP-12 is not decisive for -12 (inadmissible), **nor for Thiên Tướng J2:751** (admissible, but Kình Dương in the host decides). That was a correction; the decisive convention there is the EX-1 attachment.
3. **Relations.** A valence-only declaration is never a contradiction: 22 lint pairs stay fail-closed and unruled. 120 relations are cross-star. `peerEffect` is normative (contract amendment A3).
4. **Rulings:**
   - **R-P2-1: escalated** as convention SCOPE-1 (D-8a). The text is mixed, and the existing encodings already disagree (contextual entries REPLACE; claim #9 DIRECTIONAL by AI board 9B; the other host claims host-gate-only).
   - **R-P2-2: escalated** as UNRESOLVED.
   - R-P2-3: preambles add no hidden conditions; their section-wide clauses become units.
   - R-P2-4: compatible, shown together.
5. **New source evidence for D-5:** J2:602 states borrowing for Tử Tức only. The source is silent elsewhere.
6. **Independent review** (separate AI session, 2026-10-25). Its HIGH and MEDIUM findings are addressed in this version; P2_RULINGS §5 lists the corrections. It is AI review, not expert verification.

## Limitations

- **Single witness family** (J2, W2 iztro). There is no print-authenticated witness, and no human or expert review.
- **The 64-node tree-limit coarsening** (26 nodes, 10 roots) is an engineering simplification. It is recorded, not reconstructed.
- **Evidence class.** The engine run covers SPECS candidates. P2 units are hand-derived and labelled as such.
- **The brightness and Tứ Hóa alternatives** cannot be computed until a profile or table is approved (D-1, D-3). SCOPE-1 DIRECTIONAL and EX-1 ENTRY_LEVEL have no mechanical rewrite yet.
