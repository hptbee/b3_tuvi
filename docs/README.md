# Documentation index (`b3_tuvi`)

> **Current-state note — 2026-11-15 (documentation refresh against `main` `8149500f`).** The status banners and tables below are dated snapshots and are kept as written. Where they conflict with this note, this note and the committed artifacts win. On `main`:
> - **General supporting-star library:** 79 canonical records, **79 RELEASED**, 0 WITHHELD, 0 unregistered ([`supporting-star-release.v1.json`](../backend/src/knowledge/stars/supporting-star-release.v1.json); [campaign checkpoints](../docs/engineering/supporting-campaign/README.md)). The last registrations were decided in [OD-SUP-TQ-01](../docs/planning/adoption/OD-SUP-TQ-01.decision.md), [OD-SUP-NHH-01](../docs/planning/adoption/OD-SUP-NHH-01.decision.md), [OD-SUP-KV-01](../docs/planning/adoption/OD-SUP-KV-01.decision.md), [OD-SUP-PAIR-01](../docs/planning/adoption/OD-SUP-PAIR-01.decision.md) and [OD-SUP-QPHU-01](../docs/planning/adoption/OD-SUP-QPHU-01.decision.md) (Quan Phủ `quan_phu_1ee7`, two sources, released). Source authentication and rights stay UNRESOLVED.
> - **Other libraries:** main stars 1 RELEASED / 13 WITHHELD; contextual 0 RELEASED / 161 WITHHELD; V3 artifact 155 RELEASED / 12 WITHHELD of 167 (from `buildStarRelease.mjs`, `buildContextualRelease.mjs` and `buildV3Release.mjs --check`). All 8 supporting contextual units are RELEASED, including the Phá Toái × Mệnh successor (#595). **Runtime (derived, needs a Git-capable trusted runtime):** the AUTHORITY_V2 lane is on at `V3_DOMAIN_AUTHORITY_V2_BASE` `8bb26890` (the #530 merge; switched on by #600), the combined capability is `OWNER_ADOPTION_V1_V2`, and all 155 released V3 records are served (`V3_COMMITTED_UNSERVED` is empty). The `MDC-P2BR/1` palace-brightness contract (#601/#602) is implemented but not adopted, so it is inactive.
> - **Reviewer registry:** [`ai-reviewers.json`](../docs/knowledge/releases/ai-reviewers.json) also holds the Claude Fable 5.2 (thinking effort low) escalation profile `claude-fable52-escalation`, added add-only beside the Fable 5.1 one by [OD-REV-FABLE52-01](../docs/planning/adoption/OD-REV-FABLE52-01.decision.md); see [Release governance V2](../docs/tuvi/RELEASE_GOVERNANCE_V2.md).
> - **Source reproducibility:** [OD-SRC-TB-01](planning/adoption/OD-SRC-TB-01.decision.md) (#592) added the tracked [source-context manifest](engineering/release-preparation/supporting-release-audit/source-context-manifest.json) and `scripts/release/rebuild-supporting-source-context.mjs --pdf`, which rebuilds the private source contexts locally; they stay uncommitted. Six released supporting records are `REPRODUCIBLE_WITH_AUTHORIZED_SOURCE`, never `CLEAN_CHECKOUT`. Two are `NOT_REPRODUCIBLE`: the withheld Tướng Quân primary record (`RECORD_BLOCKED`, Han in its public content; the star is served by `tuong_quan.toan_thu`) and `pha_toai` (`SOURCE_BLOCKED`, still released). #599 revised the Lưu Hà / Phá Toái general disclosure under [OD-REV-CLAIMS-01](planning/adoption/OD-REV-CLAIMS-01.decision.md); the reviewers who approved the revised `pha_toai` digest also read a private excerpt the manifest does not reproduce, so it moved to the manifest's `notReproducible` list. The audit matrix is RELEASED 78, SOURCE_BLOCKED 1, RECORD_BLOCKED 1. Publication stays 79/79 released. Source authentication and rights stay UNRESOLVED ([details](engineering/release-preparation/supporting-release-audit/README.md#source-context-reproducibility)).

> **Current supporting reconciliation — 2026-11-10 Asia/Saigon, IN_PROGRESS.** Local `phutinh/main-reconciliation` combines supporting `55cd7078` with latest verified main `5bd73fd9` (merged #438). General supporting knowledge is **52 canonical /37 RELEASED /15 WITHHELD /27 unregistered**; supporting contextual units are **8 canonical, all WITHHELD /0 RELEASED**. The combined V3 artifact is **106/135 RELEASED**, preserving all127 incoming-main records and authority base `57eee207`; no unmerged #506 decisions are adopted. [Reconciliation evidence](engineering/supporting-campaign/MAIN_RECONCILIATION_2026-11-10.md) records focused tests and two independently found/fixed merge/UI defects. Final [PR #464](https://github.com/hptbee/b3_tuvi/pull/464) remains DRAFT; current full-suite acceptance and integration delivery are pending. Earlier “running” claims and counts below are dated checkpoints, not current PASS evidence. No new editorial approval or release is claimed.


> **Latest supporting integration checkpoint — 2026-11-08 Asia/Saigon, IN_PROGRESS.** On `feature/phutinh` at `e76bddfb25c9bfc462bc167019f1c366164b0497`, general knowledge is **52 canonical /37 RELEASED /15 WITHHELD /27 unregistered** across79 identities. Supporting contextual records are **2 canonical /0 RELEASED**, both Giải Thần and WITHHELD. This supersedes earlier supporting-branch checkpoints below, not historical main facts. Main remains `c52fb6cddd13001a6154a490a71c4c6a2421f6ce`; final [PR #464](https://github.com/hptbee/b3_tuvi/pull/464) exists and remains DRAFT. Full backend acceptance is running on isolated `e76bddfb`; frontend full acceptance and reconciliation with major [#438](https://github.com/hptbee/b3_tuvi/pull/438) remain pending. No new editorial approval, release or deployment is claimed.

> **Supporting-star campaign navigation — 2026-11-08:** [campaign tracker](engineering/supporting-campaign/README.md), [bounded inventory](engineering/supporting-campaign/INVENTORY.md), [placement evidence index](engineering/supporting-campaign/placement/README.md), [private Khốc/Hư source successors](engineering/supporting-campaign/contextual-sources/README.md), and [WITHHELD Lưu Hà registration](engineering/release-preparation/supporting-luu-ha-1/README.md). Main baseline `c52fb6cd` has 51 canonical / 37 RELEASED; supporting integration checkpoint `36ec85a5` has 52 / 37, 15 WITHHELD and 27 unregistered. These are distinct branch scopes, not production measures. Final merged-head acceptance and the one supporting-to-main PR remain pending; no new editorial approval or public release is recorded by this documentation.

Single navigation entry for human-readable documentation. Runtime knowledge JSON, decision records, passages, and reviews stay under [`knowledge/`](knowledge/) with stable paths (see [path-sensitive files](engineering/meta/PATH_SENSITIVE_FILES.md)).

## Start here

| Need | Canonical document |
| --- | --- |
| Product overview | [Repository README](../README.md) |
| Agent / AutoDev routing | [AGENTS.md](../AGENTS.md), [Agent engineering](engineering/AGENT_ENGINEERING.md) |
| What to change and how | [Contributing](engineering/CONTRIBUTING.md) |
| Documentation maintenance | [Documentation policy](DOCUMENTATION_POLICY.md) |

## Planning and task tracking

**Current navigation (09/11/2026, `feature/chinhtinh` evidence checkpoint `ec154f33`; final PR #438 remains Draft):** V3 artifact **104/116 RELEASED, 12 WITHHELD, 77/168 cells, 11/14 Mệnh stars**; runtime-authorized **104 units / 77 cells is derived**, not deployment verification. #489/#490 merged QA and sync, #493/#494 are research-only without domain activation. **PR #492 OPEN disputes the matrix's 63 SOURCE_READY cells**, so review it before coverage implementation. See [CURRENT_STATUS](planning/CURRENT_STATUS.md), [campaign tracker](planning/chinhtinh-campaign/TRACKER.md) and [coverage matrix](planning/chinhtinh-campaign/COVERAGE_MATRIX.md).

**Historical navigation (verified 2026-11-07, `main` `0c562209`):** [CURRENT_STATUS](planning/CURRENT_STATUS.md) owns release/runtime measurements and [MASTER_ROADMAP](planning/MASTER_ROADMAP.md) owns execution. All PRs including #430–#433 merged, **0 open**. V3 artifact: **45/59 RELEASED, 14 WITHHELD, 23/168 star×palace cells, 11/14 Mệnh stars**. Trusted Git-capable runtime: **44 authorized, 22 cells, 10 Mệnh stars**; Thiên Cơ × Mệnh 03a (#431) is artifact RELEASED but not served until the already-adopted D-8 #430 S1/S2 is included in `V3_DOMAIN_AUTHORITY_BASE` (currently `b2fe16ff`). General major-star knowledge **1/14**; supporting **37/51 RELEASED, 14 WITHHELD, 51/79 registered, 28 unregistered** (Thiên Không/Đào Hoa #432 still withheld). #433's image verification is per-SHA only. Latest main CI was in progress at inspection; no full integrated PASS or deployment claimed.

Do not execute dated work allocations or recompute status from the older 2026-10-26 [TUVI_ACTIVE_ROADMAP](planning/TUVI_ACTIVE_ROADMAP.md), versioned 168-cell ledgers, PR titles, or phase-contract research packets. Keep the hash-pinned [V3 interpretation phase plan](planning/TUVI_INTERPRETATION_ROADMAP_V3.md) unchanged.

| Document | Role |
| --- | --- |
| [CURRENT_STATUS.md](planning/CURRENT_STATUS.md) | **Current Tử Vi status** (sole owner): feature matrix with `DONE / PARTIAL / NOT_STARTED / BLOCKED / UNVERIFIED`, headline release facts, known stale documents and separate measures. Wins on current status. |
| [MASTER_ROADMAP.md](planning/MASTER_ROADMAP.md) | **Canonical execution roadmap**: milestones M0–M8, priority classes PRI-0..3, critical path, parallel lanes, the next PRs, test strategy, release gates and the owner decisions needed. |
| [TUVI_INTERPRETATION_ROADMAP_V3.md](planning/TUVI_INTERPRETATION_ROADMAP_V3.md) | **Interpretation-first priority** (OD-IR-01): phases V3-P0–P7, Claude/Codex responsibilities, acceptance criteria, owner decisions D-1..D-8. Companions: [domain audit](tuvi/INTERPRETATION_DOMAIN_AUDIT_V3.md), [domain contract](tuvi/INTERPRETATION_DOMAIN_CONTRACT.md), [Reference Chart 001](tuvi/REFERENCE_CHART_001.md), [Codex handoff](engineering/INTERPRETATION_V3_CODEX_HANDOFF.md). Phase status is in CURRENT_STATUS. |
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
| [ARCHITECTURAL_OVERVIEW.md](architecture/ARCHITECTURAL_OVERVIEW.md) | Current system architecture (Tử Vi data flow) |
| [CHART_DOMAIN_MODEL.md](architecture/CHART_DOMAIN_MODEL.md) | Normalized chart model |
| [PUBLIC_API_CONTRACT_V1.md](engineering/PUBLIC_API_CONTRACT_V1.md) | Public API contract; see [CURRENT_STATUS](planning/CURRENT_STATUS.md) for current merged status. Calendar V4 is in §11; concurrent Claude API ownership leaves older status wording pending reconciliation. |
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
| [CONTEXTUAL_PUBLICATION_V1.md](tuvi/CONTEXTUAL_PUBLICATION_V1.md) | Contextual interpretations under release policy V2: per-candidate release unit, ledger, artifact and the chart-scoped endpoint (nothing released) |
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
