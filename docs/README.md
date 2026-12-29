# Documentation index (`b3_tuvi`)

> **Live baseline & execution order:** Read [`CURRENT_STATUS.md`](planning/CURRENT_STATUS.md) for current verified counts on `origin/main` and [`MASTER_ROADMAP.md`](planning/MASTER_ROADMAP.md) for active sequencing. Legacy branch/dated checkpoint banners were retired into [`CURRENT_STATUS.md`](planning/CURRENT_STATUS.md) and Git history so this index links directly to canonical owners instead of duplicating status tables.

Single navigation entry for human-readable documentation. Runtime knowledge JSON, decision records, passages, and reviews stay under [`knowledge/`](knowledge/) with stable paths (see [path-sensitive files](engineering/meta/PATH_SENSITIVE_FILES.md)).

## Start here

| Need | Canonical document |
| --- | --- |
| Product overview & local setup | [Repository README](../README.md) |
| Agent rules & project governance | [AGENTS.md](../AGENTS.md) |
| Three-Anti roles, single-writer & handoffs | [Three-Anti Architecture & Orchestration](planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md) |
| Antigravity runtime models & reviewers | [Antigravity Agent Workflow](engineering/ANTIGRAVITY_AGENT_WORKFLOW.md) |
| What to change and how | [Contributing](engineering/CONTRIBUTING.md) |
| Documentation maintenance | [Documentation policy](DOCUMENTATION_POLICY.md) |

## Planning and task tracking

Do not execute dated work allocations or recompute status from the older 2026-10-26 [TUVI_ACTIVE_ROADMAP](planning/TUVI_ACTIVE_ROADMAP.md), versioned 168-cell ledgers, PR titles, or phase-contract research packets. Keep the hash-pinned [V3 interpretation phase plan](planning/TUVI_INTERPRETATION_ROADMAP_V3.md) unchanged.

| Document | Role |
| --- | --- |
| [CURRENT_STATUS.md](planning/CURRENT_STATUS.md) | **Current Tử Vi status** (sole live owner): merged `origin/main` metrics, runtime/authority pins, release counts, and QA evidence. |
| [COVERAGE_MATRIX.md](planning/chinhtinh-campaign/COVERAGE_MATRIX.md) | Major-star coverage by palace, applicability on sampled charts and sampling limits. Use the release grid for inventory and the empirical tables for observed matches. |
| [MASTER_ROADMAP.md](planning/MASTER_ROADMAP.md) | **Canonical execution roadmap**: active backlog, dependencies, Supporting-150 progression, release gates, and pending Owner decisions. |
| [Phase 10 work plan](planning/PHASE_10_SCOPE008_AND_CHART_COVERAGE.md) | Scope-008 decisions, reduction of unknowns, distinct chart gains and independent evaluation. |
| [Phase 9 work plan](planning/PHASE_9_KNOWLEDGE_DEPTH.md) | Source-backed Vietnamese readings, palace priorities, interaction evidence and fresh holdout evaluation. |
| [Phase 8 work plan](planning/PHASE_8_DEEP_INTERPRETATION.md) | Chart coverage benchmark, palace depth, formations, whole-chart readings and time. Includes task IDs and acceptance evidence. |
| [THREE_ANTI_KNOWLEDGE_ACTIVATION.md](planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md) | **Three-Anti orchestration protocol**: Anti 1/2/3 ownership, hard authority prohibitions, PR naming (`[Anti1]`/`[Anti2]`/`[Anti3]`), and 5-point handoffs. |
| [supporting-150-expansion-anti3/README.md](engineering/release-preparation/supporting-150-expansion-anti3/README.md) | Supporting-150 expansion (`948`-cell partition, `110`-unit canonical witnesses, Batches `Q1–Q4` `INERT`, decision optimizer & handoff). |
| [TUVI_INTERPRETATION_ROADMAP_V3.md](planning/TUVI_INTERPRETATION_ROADMAP_V3.md) | **Interpretation-first specification** (historical `OD-IR-01` provenance): phases V3-P0–P7, acceptance criteria, and owner decisions `D-1..D-8`. Companions: [domain audit](tuvi/INTERPRETATION_DOMAIN_AUDIT_V3.md), [domain contract](tuvi/INTERPRETATION_DOMAIN_CONTRACT.md), [Reference Chart 001](tuvi/REFERENCE_CHART_001.md), [historical Codex handoff](engineering/INTERPRETATION_V3_CODEX_HANDOFF.md). Phase status is in `CURRENT_STATUS.md`. |
| [TUVI_ACTIVE_ROADMAP.md](planning/TUVI_ACTIVE_ROADMAP.md) | Dated snapshot (2026-10-26) of the former status owner; kept for history and existing links |
| [ROADMAP_KNOWLEDGE_RESEARCH.md](planning/ROADMAP_KNOWLEDGE_RESEARCH.md) | Research method (authoritative); research-first priority of 2026-10-17, now serving the V3 phases, detailed research backlog (KR-01..08), source inventory strategy and quality metrics |
| [AUTODEV_MASTER_PLAN_V2.md](planning/AUTODEV_MASTER_PLAN_V2.md) | Preserved engineering task history/backlog, including T030–T038 and unresolved T034; future AutoDev only when requested |
| [ROADMAP_SPRINT_9_14.md](planning/ROADMAP_SPRINT_9_14.md) | Previous conditional engineering sequence; deferred behind current research priorities |
| [ROADMAP_NUMEROLOGY_A_TO_Z.md](planning/ROADMAP_NUMEROLOGY_A_TO_Z.md) | Thần Số Học roadmap |
| [AUTODEV_MASTER_PLAN.md](archive/planning/AUTODEV_MASTER_PLAN.md) | Historical V1 plan (locked; do not edit for V2 status) |

Do not create a competing master plan or status file: update MASTER_ROADMAP and CURRENT_STATUS instead. Completed sprint **reports** live under [`archive/sprints/`](archive/sprints/). Audit reports, including the 2026-10-29 [feature audit](engineering/audits/B3_TUVI_FEATURE_AUDIT_CLAUDE_2026-10-29.md), the [audit comparison V4](engineering/audits/B3_TUVI_AUDIT_COMPARISON_V4_2026-10-29.md), the [Sprint AG governance audit](engineering/audits/SPRINT_AG_GOVERNANCE_AUDIT.md) and the [documentation cleanup report](engineering/audits/DOCUMENTATION_CLEANUP_REPORT.md), live under [`engineering/audits/`](engineering/audits/).

## Architecture and engineering

| Document | Role |
| --- | --- |
| [ARCHITECTURAL_OVERVIEW.md](architecture/ARCHITECTURAL_OVERVIEW.md) | Current system architecture (Tử Vi data flow & runtime boundaries) |
| [FOUR_LAYER_ARCHITECTURE_CONTRACT.md](tuvi/FOUR_LAYER_ARCHITECTURE_CONTRACT.md) | **Canonical 4-layer interpretation contract** & fail-closed runtime boundaries |
| [CHART_DOMAIN_MODEL.md](architecture/CHART_DOMAIN_MODEL.md) | Normalized chart model |
| [PUBLIC_API_CONTRACT_V1.md](engineering/PUBLIC_API_CONTRACT_V1.md) | Public API contract; see [CURRENT_STATUS](planning/CURRENT_STATUS.md) for current merged status. Calendar V4 is in §11. |
| [PUBLIC_API_SECURITY.md](engineering/PUBLIC_API_SECURITY.md) | Public projection and abuse controls |
| [TEST_STRATEGY.md](engineering/quality/TEST_STRATEGY.md) | Unit-first test selection |
| [CI_OPTIMIZATION.md](engineering/CI_OPTIMIZATION.md) | Path-based CI selection and draft behavior |
| [AI_CONTEXT.md](engineering/AI_CONTEXT.md) | File map for developers and agents |
| [TEST_FIXTURES.md](engineering/TEST_FIXTURES.md) | Backend test fixture classification |
| [KNOWLEDGE_RUNTIME_ARCHITECTURE.md](engineering/KNOWLEDGE_RUNTIME_ARCHITECTURE.md) | Research → runtime layers, data-source audit, legacy seed migration, storage decision |
| [KNOWLEDGE_PROJECTION_CONTRACT.md](engineering/KNOWLEDGE_PROJECTION_CONTRACT.md) | Research projection input/output contract and fail-closed release policy |
| [KNOWLEDGE_INTEGRATION_STATUS.md](engineering/KNOWLEDGE_INTEGRATION_STATUS.md) | Historical V2 Phase A counts (2026-10-20), not current V3 release coverage |
| [quality/](engineering/quality/) | Test strategy, coverage baselines, release readiness notes |
| [CHANGELOG.md](CHANGELOG.md) | Product changelog |

## Tử Vi domain

| Document | Role |
| --- | --- |
| [DOMAIN_KNOWLEDGE.md](tuvi/DOMAIN_KNOWLEDGE.md) | Domain terminology and rules |
| [RELEASE_GOVERNANCE_V2.md](tuvi/RELEASE_GOVERNANCE_V2.md) | **Canonical release policy** (`b3-release-policy/3`): AI-verified, digest-bound publication |
| [CONTEXTUAL_PUBLICATION_V1.md](tuvi/CONTEXTUAL_PUBLICATION_V1.md) | Contextual interpretations contract under release policy V2: release units, ledger, artifact and chart-scoped endpoint (live counts in `CURRENT_STATUS.md`) |
| [INTERPRETATION_EDITORIAL_POLICY.md](tuvi/INTERPRETATION_EDITORIAL_POLICY.md) | **Canonical interpretation policy** (OD-INTERP-01): classical fidelity, no topic-based exclusion, separate release gates |
| [TU_VI_SCHOOL_VARIANTS.md](tuvi/TU_VI_SCHOOL_VARIANTS.md) | School variants |
| [ENGINE_CALENDAR_CONVENTIONS.md](tuvi/ENGINE_CALENDAR_CONVENTIONS.md) | Engine calendar and hour conventions (E-08) |
| [KNOWLEDGE_CLAIM_MODEL.md](tuvi/KNOWLEDGE_CLAIM_MODEL.md) | Claim and provenance model |
| [knowledge/](knowledge/) | Sources, matrix, decisions, research evidence (includes runtime JSON) |

**Live formula spec:** Formula V1 in code (`backend/src/data/formulaV1.mjs`, evaluated via `backend/src/engine/combinationMatch.js`); human spec in [SPRINT_9_FINAL_FORMULA_SPEC.md](archive/sprints/tuvi/sprint-9/SPRINT_9_FINAL_FORMULA_SPEC.md). `rulesV2.json` is a research snapshot, not the runtime matcher.

**Active backlog (research):** [UNRESOLVED_COMBINATIONS.md](knowledge/UNRESOLVED_COMBINATIONS.md), [RULE_REMEDIATION_BACKLOG.md](knowledge/RULE_REMEDIATION_BACKLOG.md).

Research priority and batch selection belong to the [knowledge research roadmap](planning/ROADMAP_KNOWLEDGE_RESEARCH.md). The two lists above retain detailed combination gaps, not a competing roadmap. Registered identities remain in [sources.json](knowledge/sources.json); the [dated source register](tuvi/TU_VI_SOURCE_REGISTRY.md) and [source coverage report](knowledge/SOURCE_COVERAGE_REPORT.md) retain their historical scope. New topic research reuses [knowledge/research/](knowledge/research/), existing passages, reviews and decisions.

Research measurements and research sequencing belong to the [research roadmap](planning/ROADMAP_KNOWLEDGE_RESEARCH.md) and its dated packets. Earlier navigation checkpoints are preserved in the [historical checkpoint index](archive/sprints/tuvi/RESEARCH_INDEX_CHECKPOINTS_2026-10-23.md); their counts are not a live status feed.

## Thần Số Học domain

| Document | Role |
| --- | --- |
| [numerology/IMPLEMENTATION_STATUS.md](numerology/IMPLEMENTATION_STATUS.md) | Current capability snapshot |
| [numerology/FORMULA_SPEC.md](numerology/FORMULA_SPEC.md) | Formula specification |
| [numerology/API_CONTRACT.md](numerology/API_CONTRACT.md) | API contract |
| [numerology/RELEASE_READINESS.md](numerology/RELEASE_READINESS.md) | Release gates |

## Archives and evidence

Completed frontend reports: [V4](archive/sprints/frontend/FRONTEND_V4_REPORT.md), [V5](archive/sprints/frontend/FRONTEND_V5_REPORT.md), [V6](archive/sprints/frontend/FRONTEND_V6_REPORT.md), [Calendar V4](archive/sprints/frontend/FRONTEND_CALENDAR_V4_REPORT.md). The [Star Meaning](../frontend/STAR_MEANING_UI_V1_REPORT.md), [Star Explorer](../frontend/STAR_KNOWLEDGE_EXPLORER_V2_REPORT.md) and [API integration](../frontend/STAR_KNOWLEDGE_API_INTEGRATION_V1_REPORT.md) report paths remain stable for existing handoff consumers.

The [historical research checkpoint index](archive/sprints/tuvi/RESEARCH_INDEX_CHECKPOINTS_2026-10-23.md) preserves the former index appendices. Protected research evidence stays in place.

| Location | Contents |
| --- | --- |
| [archive/implementation/p0-p1/](archive/implementation/p0-p1/) | P0/P1 implementation reports |
| [archive/sprints/tuvi/](archive/sprints/tuvi/) | Sprint 8–10 Tử Vi completion reports |
| [archive/prompts/](archive/prompts/) | Superseded Cursor/B3 execution prompts |
| [archive/audits/](archive/audits/) | Historical repository audits |
| [archive/specs/](archive/specs/) | Superseded verification specs (e.g. rule engine v2 checklist) |

## Meta (documentation system)

| Document | Role |
| --- | --- |
| [CANONICAL_SOURCES.md](engineering/meta/CANONICAL_SOURCES.md) | Source-of-truth map |
| [MIGRATION_MANIFEST.md](engineering/meta/MIGRATION_MANIFEST.md) | Path moves from 2026-10-14 restructure |
| [DOCUMENTATION_INVENTORY.json](engineering/meta/DOCUMENTATION_INVENTORY.json) | Generated file inventory |
| [PATH_SENSITIVE_FILES.md](engineering/meta/PATH_SENSITIVE_FILES.md) | Files that must not move casually |
| [DOCUMENTATION_RESTRUCTURE_REPORT.md](engineering/meta/DOCUMENTATION_RESTRUCTURE_REPORT.md) | Documentation migration evidence and current refactor validation |

## Link integrity

Run from repository root:

```bash
npm run docs:links
npm run docs:links:test
```

Details: [DOC_LINK_CHECKER.md](engineering/DOC_LINK_CHECKER.md). CI runs the docs job on pushes to `main`, manual runs and ready pull requests. Draft pull requests skip validation until marked ready; [CI routing](engineering/CI_OPTIMIZATION.md) defines the applicable jobs.

## Knowledge Research integrity (CI)

```bash
node --test scripts/research/validate-research.test.mjs
node scripts/research/validate-research.mjs
```

Base-anchored checks for frozen history, CI policy, canonical index, records, comparisons, dispositions, approved-claim pins and new research packets. They run in the `research` CI job on pushes to `main`, manual dispatch and ready pull requests; Draft PRs skip all jobs until ready. Details: [scripts/research/README.md](../scripts/research/README.md).
