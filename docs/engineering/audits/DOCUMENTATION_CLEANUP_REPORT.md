# Documentation cleanup report (2026-10-29)

**Base:** `26a849335ac2d038a6280c6c444f980f4c376a4d`.

**Policy applied:** [DOCUMENTATION_POLICY](../../DOCUMENTATION_POLICY.md):
- keep canonical paths stable;
- do not touch `docs/knowledge/**`;
- archive with `git mv` and record each move;
- never rewrite historical conclusions.

**Approach:** the smallest safe restructure.

## 1. Inventory before

The base has **1,256** tracked `.md` files.

| Class | Files | Where |
| --- | --- | --- |
| Research, evidence and domain references (protected) | 857 | `docs/knowledge/**` |
| Engineering and technical design | 146 | `docs/engineering/**` (excl. audits and handoffs) |
| Historical and archive | 56 | `docs/archive/**` |
| Agent instructions | 47 | `.b3/`, `.cursor/`, `rules/` |
| Numerology (separate product) | 35 | `docs/numerology/**` |
| Audit and review reports | 33 | `*_AUDIT*`, `*_REVIEW*`, `*_VALIDATION*` across `docs/`, plus `docs/engineering/audits/` and the root |
| Canonical Tử Vi domain specifications | 22 | `docs/tuvi/` |
| Sprint handoffs and progress | 18 + 11 | `docs/planning/progress/`, `docs/engineering/*_HANDOFF*.md` |
| Roadmaps and plans | 15 | `docs/planning/` |
| Owner decision records | 3 | `docs/planning/OD_*.md` |
| Architecture | 2 | `docs/architecture/` |
| Navigation and other | 12 | `README.md`, `docs/README.md`, `frontend/`, `backend/`, `scripts/` |

The per-file inventory is the generated [DOCUMENTATION_INVENTORY.json](../meta/DOCUMENTATION_INVENTORY.json), regenerated in this PR.

## 2. Problems found

| Problem | Evidence | Resolution |
| --- | --- | --- |
| **Conflicting status owners.** `TUVI_ACTIVE_ROADMAP.md` claimed to be the single status source, but it was stale. Plan docs (`AUTODEV_MASTER_PLAN_V2`, `ROADMAP_SPRINT_9_14`, `ROADMAP_KNOWLEDGE_RESEARCH`) repeated that claim. | AR §0 vs code ([ROADMAP_REBASELINE_AUDIT §2](ROADMAP_REBASELINE_AUDIT.md#2-why-the-roadmap-had-to-change)) | New sole status owner [CURRENT_STATUS](../../planning/CURRENT_STATUS.md). The old file keeps its path with a superseded banner. The three plans get a dated pointer. |
| **No canonical execution roadmap across the V3 phases and operations** | Sequencing was split across V3, AR §7/§10, AUTODEV V2 and Sprint 9–14 | New [MASTER_ROADMAP](../../planning/MASTER_ROADMAP.md). The V3 file keeps its phase acceptance criteria (OD-IR-01). |
| **Stale readiness facts** | `CHART_ONLY_RELEASE_READINESS.md` lines 13–14, 24, 33 | Dated note at the top; corrections listed in CURRENT_STATUS §3. The text is not rewritten. |
| **Audit report in the repository root** | `SPRINT_AG_GOVERNANCE_AUDIT.md` | Moved to `docs/engineering/audits/`; links rebased |
| **Obsolete note in `docs/planning`** | `TUVI_SOURCE_COMPLETION_PR_STACK_20261015.md` (an unmerged 2026-10-15 PR stack) | Archived to `docs/archive/planning/` |
| **Completed sprint plans still in `docs/planning`:** `CALENDAR_V3_PLAN`, `CALENDAR_V4_DAIHAN_PLAN`, `CONTEXTUAL_INTERPRETATION_V2_PLAN`, `CONTEXTUAL_STAR_V1_PLAN`, `STAR_KNOWLEDGE_V2_PLAN`, `CONTEXTUAL_PUBLICATION_V1_PLAN`, `DOMAIN_TIME_V2_PLAN` | Each has consumers in protected `docs/knowledge/**`, in code or tests (`backend/src/time/calendarEvidence.js`, `backend/test/fixtures/publishedNewMoons.mjs`), or in canonical specs | **Left in place** (path-stability rule). Classified HISTORICAL in §5. |
| **Progress handoffs in `docs/planning/progress/`** rather than `docs/archive/sprints/` | 18 files with many consumers | Left in place; recommended as a separate migration |
| **Broken links** | `npm run docs:links` on the base | None found before or after (§7) |

## 3. Files created

| File | Role |
| --- | --- |
| `docs/planning/MASTER_ROADMAP.md` | Canonical execution roadmap |
| `docs/planning/CURRENT_STATUS.md` | Canonical current status |
| `docs/engineering/audits/ROADMAP_REBASELINE_AUDIT.md` | Evidence and rationale |
| `docs/engineering/audits/DOCUMENTATION_CLEANUP_REPORT.md` | This report |
| `docs/engineering/audits/B3_TUVI_FEATURE_AUDIT_CLAUDE_2026-10-29.md` | Independent feature audit (evidence) |
| `docs/engineering/audits/B3_TUVI_AUDIT_COMPARISON_V4_2026-10-29.md` | Owner-supplied comparison of the GPT-6 and Claude audits. Imported with an import note; the link to the absent GPT-6 file became plain text. Original SHA-256 `1999c18b…416d`. |

**Path choice:** the files use `docs/planning/` and `docs/engineering/audits/` rather than new `docs/roadmap/` and `docs/audits/` trees. Those folders are the repository's existing homes for plans and audits, and a parallel tree would fragment navigation.

## 4. Files updated, moved, archived or deleted

**Updated, with additive notes only:**
- `docs/planning/TUVI_ACTIVE_ROADMAP.md`: superseded banner.
- `docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md`: navigation note.
- `docs/planning/CHART_ONLY_RELEASE_READINESS.md`: stale-facts note.
- `docs/planning/AUTODEV_MASTER_PLAN_V2.md`, `ROADMAP_SPRINT_9_14.md`, `ROADMAP_KNOWLEDGE_RESEARCH.md`: dated pointer.

**Navigation and governance:**
- `README.md` (Vietnamese entry point).
- `docs/README.md` (index).
- `docs/engineering/meta/CANONICAL_SOURCES.md`.
- `docs/DOCUMENTATION_POLICY.md`: the status-owner rule.
- `docs/engineering/AI_CONTEXT.md`.
- `docs/engineering/meta/MIGRATION_MANIFEST.md`.
- `scripts/doc-path-migration-map.json`.

**Docs tooling** (one line, so the generated inventory names the new status owner):
- `scripts/docs-inventory.mjs`: `current` constant.

**Generated:**
- `docs/engineering/meta/DOCUMENTATION_INVENTORY.json`.

**Moved:**
- `SPRINT_AG_GOVERNANCE_AUDIT.md` → `docs/engineering/audits/`, with root-relative links rebased.

**Archived:**
- `docs/planning/TUVI_SOURCE_COMPLETION_PR_STACK_20261015.md` → `docs/archive/planning/`.

**Deleted:** none.

**Not touched:**
- `docs/knowledge/**`;
- all product code;
- release artifacts, ledgers and reviewer registries;
- owner decision records;
- open PR #259's file.

## 5. Classification of the remaining planning files

| File | Lifecycle |
| --- | --- |
| `MASTER_ROADMAP.md`, `CURRENT_STATUS.md` | CANONICAL |
| `TUVI_INTERPRETATION_ROADMAP_V3.md` | CANONICAL (phase definitions; OD-IR-01) |
| `ROADMAP_KNOWLEDGE_RESEARCH.md` | CANONICAL (research method) |
| `OD_*.md` | CANONICAL decision records |
| `ROADMAP_NUMEROLOGY_A_TO_Z.md` | CANONICAL (separate product) |
| `TUVI_ACTIVE_ROADMAP.md` | HISTORICAL snapshot (path kept: 30 consumers, including protected research) |
| `AUTODEV_MASTER_PLAN_V2.md` | HISTORICAL task contracts (path-locked) |
| `ROADMAP_SPRINT_9_14.md` | HISTORICAL |
| `CHART_ONLY_RELEASE_READINESS.md` | CURRENT_REFERENCE, partly stale (noted) |
| `CALENDAR_V3_PLAN.md`, `CALENDAR_V4_DAIHAN_PLAN.md`, `CONTEXTUAL_*_PLAN.md`, `STAR_KNOWLEDGE_V2_PLAN.md`, `DOMAIN_TIME_V2_PLAN.md` | HISTORICAL completed plans; paths kept for consumers |
| `progress/*` | HISTORICAL handoffs |

## 6. Independent review and reconciliation

To be completed after review. See the PR description.

## 7. Validation

To be completed after validation. See the PR description.
