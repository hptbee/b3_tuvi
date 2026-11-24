# Documentation lifecycle policy

Applies to `hptbee/b3_tuvi` and Three-Anti / Antigravity agent runs attached to this repository.

## Canonical vs supporting vs archive

- **Canonical** documents are listed in [engineering/meta/CANONICAL_SOURCES.md](engineering/meta/CANONICAL_SOURCES.md). Only one active tracker per concern (e.g. `planning/CURRENT_STATUS.md` and `planning/MASTER_ROADMAP.md` for active V3 status and execution order; `planning/AUTODEV_MASTER_PLAN_V2.md` for historical V2 tracking).
- **Current Tử Vi research planning:** [ROADMAP_KNOWLEDGE_RESEARCH.md](planning/ROADMAP_KNOWLEDGE_RESEARCH.md) owns research method, backlog, inventory strategy, research statuses and quality metrics. Master Plan V2 retains engineering history/future tasks; Sprint 9–14 retains the previous conditional engineering sequence. Reuse source registry identities and topic evidence packets; do not create duplicate catalogs or promote collected material into source/runtime/public approval. Research-planning changes do not invoke AutoDev or technical review loops. Since 2026-10-25 (OD-IR-01), Tử Vi interpretation **sequencing and priority** are owned by [TUVI_INTERPRETATION_ROADMAP_V3.md](planning/TUVI_INTERPRETATION_ROADMAP_V3.md).
- **Supporting** documents explain how to work in the repo (engineering, domain references, numerology specs).
- **Research evidence** lives primarily under `docs/knowledge/` (JSON decisions, passages, reviews). Superseded one-off research dossiers and execution prompts may live under `docs/archive/prompts/` with JSON companions remaining in `docs/knowledge/research/`. Treat as evidence, not as “current product behavior” unless cross-checked with code.
- **Historical** sprint reports, P0/P1 write-ups, and superseded prompts live under `docs/archive/`. Do not rewrite historical conclusions to match today’s code; add a new active doc or archive note instead.

## When to create a document

Create a new markdown file when:

- A **new canonical concern** appears (e.g. a new domain API contract) and no existing canonical doc covers it.
- A **sprint or phase completes** and needs a durable report (place under `docs/archive/sprints/…`, not next to active roadmaps).
- **Research** produces a decision record or evidence bundle (under `docs/knowledge/`, following existing JSON/span conventions).

Do **not** create duplicate master plans, roadmaps, or “final final” reports for unchanged content.

## When to update

- **Current Tử Vi status:** update `planning/CURRENT_STATUS.md` with merged-code/test evidence; update `planning/MASTER_ROADMAP.md` only when milestones, dependencies or priorities change. `planning/TUVI_ACTIVE_ROADMAP.md` is a dated snapshot (2026-10-26) kept for history. The research roadmap owns research strategy; `AUTODEV_MASTER_PLAN_V2.md` owns task contracts/history. Indexes link to these owners instead of appending duplicate status or research checkpoint summaries.
- **Architecture / AI context:** update when public API boundaries or primary modules change.
- **Numerology IMPLEMENTATION_STATUS / API_CONTRACT:** update when shipped behavior changes.

Prefer editing the canonical file over adding a parallel summary.

## When to archive

Move (with `git mv`) to `docs/archive/` when:

- The document describes a **completed phase** (P0/P1, closed sprint) and is no longer the operational entrypoint.
- A **prompt or one-off execution brief** is superseded by workflow or policy.
- An audit or verification checklist refers to **superseded runtime** (e.g. rule engine v2 as primary matcher).

Record old → new paths in [engineering/meta/MIGRATION_MANIFEST.md](engineering/meta/MIGRATION_MANIFEST.md) when moving.

## Naming

- **Plans / roadmaps:** `ROADMAP_*`, `AUTODEV_MASTER_PLAN_V2.md`, domain `*_MASTER_PLAN.md` under the domain folder.
- **Specs:** `*_SPEC.md`, `API_CONTRACT.md` in domain folders.
- **Sprint reports:** `SPRINT_<n>_*.md` under `docs/archive/sprints/<domain>/sprint-<n>/`.
- **Research decisions:** JSON under `docs/knowledge/decisions/` or `docs/knowledge/research/sprint-9c/decisions/`; do not rename slugs without migration.

## Evidence and provenance

Attach source locators (edition, page, span file, review JSON refs) in knowledge JSON, not only in prose. Follow [KNOWLEDGE_CLAIM_MODEL.md](tuvi/KNOWLEDGE_CLAIM_MODEL.md) and `docs/knowledge/provenance-contract.json`.

Software tests passing does **not** upgrade source verification or interpretation approval.

## Maintenance after each sprint or batch

1. Update **CURRENT_STATUS** / **MASTER_ROADMAP** (and **AUTODEV_MASTER_PLAN_V2** only when closing historical V2 references) with verified merge commits and evidence links.
2. Add or update **one** sprint report under `docs/archive/sprints/` (or designated campaign evidence doc) if the batch closes a scoped body of work.
3. Update **roadmap** and **status** sections only with verified facts (merge commits, test runs).
4. Run `node scripts/check-doc-links.mjs` before opening a PR.
5. Do not move path-sensitive knowledge files without updating every consumer (see PATH_SENSITIVE_FILES.md).

## Link integrity in CI

`.github/workflows/ci.yml` runs `node scripts/check-doc-links.mjs` on pushes to `main`, manual dispatch and ready pull requests. Draft pull requests skip all jobs until ready; path routing selects additional applicable jobs (see [CI_OPTIMIZATION.md](engineering/CI_OPTIMIZATION.md)). Fix broken relative links in the same PR as file moves; use `scripts/doc-path-migration-map.json` for bulk path updates when reorganizing.

## Ownership and safe maintenance

Before editing, inspect current branches/PRs for active ownership. Keep canonical paths stable. A completed agent report belongs under `docs/archive/sprints/<domain>/`; retain its original evidence/date and add a navigation link, rather than copying its status into every index. Update this index and the canonical map when a new concern actually needs an owner.

For documentation audits and architecture refactors, `docs/knowledge/**` is immutable: no content changes, moves, hashes, approvals or JSON reformatting. Historical V2/source/editorial/API handoffs remain untouched. Future evidence changes follow their separately authorized research workflow, never a documentation cleanup.

Before any move, enumerate Markdown, backtick, HTML, reference-style, source/test and JSON consumers; check protected callers and potential external links. If a protected consumer needs a rewrite, preserve the original path. Record exact paths in the migration map and manifest; check both ordinary links and literals. External bookmarks and anchors cannot be certified by the local checker: provide the migration record and retain paths where that risk outweighs the benefit.

Regenerate the tracked inventory with `node scripts/docs-inventory.mjs` after documentation changes. Git dates are update proxies, not proof of a substantive review. Empty consumer results mean no tracked literal/link match, not proof of no external readers.
