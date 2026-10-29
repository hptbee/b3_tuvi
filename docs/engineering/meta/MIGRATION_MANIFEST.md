# Documentation migration manifest (2026-10-14)

Bulk path updates were applied with `scripts/apply-doc-path-migration.mjs` from `scripts/doc-path-migration-map.json`. Below is the human-readable summary.

## Planning

| Old path | New path |
| --- | --- |
| `docs/AUTODEV_MASTER_PLAN_V2.md` | `docs/planning/AUTODEV_MASTER_PLAN_V2.md` |
| `docs/AUTODEV_MASTER_PLAN.md` | `docs/archive/planning/AUTODEV_MASTER_PLAN.md` |
| `docs/ROADMAP_SPRINT_9_14.md` | `docs/planning/ROADMAP_SPRINT_9_14.md` |
| `docs/ROADMAP_NUMEROLOGY_A_TO_Z.md` | `docs/planning/ROADMAP_NUMEROLOGY_A_TO_Z.md` |

## Architecture and engineering

| Old path | New path |
| --- | --- |
| `docs/ARCHITECTURAL_OVERVIEW.md` | `docs/architecture/ARCHITECTURAL_OVERVIEW.md` |
| `docs/CHART_DOMAIN_MODEL.md` | `docs/architecture/CHART_DOMAIN_MODEL.md` |
| `docs/AGENT_ENGINEERING.md` | `docs/engineering/AGENT_ENGINEERING.md` |
| `docs/CONTRIBUTING.md` | `docs/engineering/CONTRIBUTING.md` |
| `docs/AI_CONTEXT.md` | `docs/engineering/AI_CONTEXT.md` |
| `docs/CODEX_CLOUD_B3.md` | `docs/engineering/CODEX_CLOUD_B3.md` |
| `docs/TEST_FIXTURES.md` | `docs/engineering/TEST_FIXTURES.md` |
| `docs/quality/` | `docs/engineering/quality/` |

## Tử Vi domain (human docs)

| Old path | New path |
| --- | --- |
| `docs/DOMAIN_KNOWLEDGE.md` | `docs/tuvi/DOMAIN_KNOWLEDGE.md` |
| `docs/TU_VI_*`, `PALACE_*`, `COMBINATION_*`, etc. | `docs/tuvi/` (same filenames) |

## Archives

| Old path | New path |
| --- | --- |
| `docs/P0_*`, `docs/P1_*` | `docs/archive/implementation/p0-p1/` |
| `docs/RULE_ENGINE_V2_VERIFICATION.md` | `docs/archive/specs/` |
| `docs/SQLITE_MIGRATION_VERIFICATION.md` | `docs/archive/specs/` |
| `docs/audits/` | `docs/archive/audits/` |
| `docs/knowledge/SPRINT_9*.md` | `docs/archive/sprints/tuvi/sprint-9/` |
| `docs/knowledge/SPRINT_10*.md` | `docs/archive/sprints/tuvi/sprint-10/` |
| `docs/engineering/quality/SPRINT_8_FINAL_REPORT.md` | `docs/archive/sprints/tuvi/sprint-8/` |
| `docs/knowledge/research/B3_*.md`, `CURSOR_PROMPT.md` | `docs/archive/prompts/` |

## Rationale

- Separate **active navigation** (planning, architecture, engineering, domain) from **historical sprint artifacts** and **one-off prompts**.
- Keep **executable knowledge** under `docs/knowledge/` unchanged.
- Preserve git history via `git mv`.

## 2026-10-23 — focused architecture refactor

Base: `0d83d0ddc310f25f1c05bd4f56f6e68bcdc8be83`. Four completed frontend reports moved with `git mv` to `docs/archive/sprints/frontend/`:

| Old path | New path |
| --- | --- |
| `frontend/FRONTEND_V4_REPORT.md` | `docs/archive/sprints/frontend/FRONTEND_V4_REPORT.md` |
| `frontend/FRONTEND_V5_REPORT.md` | `docs/archive/sprints/frontend/FRONTEND_V5_REPORT.md` |
| `frontend/FRONTEND_V6_REPORT.md` | `docs/archive/sprints/frontend/FRONTEND_V6_REPORT.md` |
| `frontend/FRONTEND_CALENDAR_V4_REPORT.md` | `docs/archive/sprints/frontend/FRONTEND_CALENDAR_V4_REPORT.md` |

Tracked Markdown, source/test, JSON, HTML/reference-link and basename searches found no consumers of these four old paths. New navigation is in `docs/README.md` and `frontend/README.md`. Reports keep their original dated context; relative Markdown destinations, where present, are rebased to the same targets. The JSON migration map records each move. Old paths now occur only as migration/inventory evidence. External bookmarks cannot be enumerated locally; use this map or Git history to resolve them.

The 28 historical checkpoint sections beginning `Knowledge-First Batch 13 checkpoint` were extracted from `docs/README.md` into [RESEARCH_INDEX_CHECKPOINTS_2026-10-23.md](../../archive/sprints/tuvi/RESEARCH_INDEX_CHECKPOINTS_2026-10-23.md). Their original headings and paragraphs are preserved, with relative link targets rebased. Old `docs/README.md` checkpoint fragments map to the same fragments in this archive file. The extraction is not a fifth file move. No tracked fragment consumers were found; unknown external fragment bookmarks require this migration record.

Canonical paths, all `docs/knowledge/**`, pinned Sprint 9/fixture/master-plan paths and concurrent Claude V2/API handoffs remain stable. Star Meaning/Explorer reports remain in `frontend/` because their consumers include stable handoff documents; rewriting those callers would interfere with concurrent ownership. No duplicate evidence was deleted and no release permissions were changed.

## Roadmap rebaseline (2026-10-29)

Base: `26a849335ac2d038a6280c6c444f980f4c376a4d`. Two files were moved with `git mv`:

| Old path | New path | Reason |
| --- | --- | --- |
| `SPRINT_AG_GOVERNANCE_AUDIT.md` | `docs/engineering/audits/SPRINT_AG_GOVERNANCE_AUDIT.md` | An audit report sitting in the repository root |
| `docs/planning/TUVI_SOURCE_COMPLETION_PR_STACK_20261015.md` | `docs/archive/planning/TUVI_SOURCE_COMPLETION_PR_STACK_20261015.md` | An obsolete 2026-10-15 PR-stack note |

**Links and consumers:**
- The audit's root-relative links were rebased to resolve from its new folder. Its text is otherwise unchanged.
- Neither old path has a tracked Markdown-link consumer.
- One historical log literal remains: `.b3/autodev/progress.md:435`. It is left as written and resolves through this record.

**Status ownership:** current status now lives in [CURRENT_STATUS.md](../../planning/CURRENT_STATUS.md), and execution sequencing in [MASTER_ROADMAP.md](../../planning/MASTER_ROADMAP.md). `TUVI_ACTIVE_ROADMAP.md` keeps its path and becomes a dated snapshot. The full report is [DOCUMENTATION_CLEANUP_REPORT.md](../audits/DOCUMENTATION_CLEANUP_REPORT.md).
