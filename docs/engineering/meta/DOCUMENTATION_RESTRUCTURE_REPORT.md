> Conflict reconciliation: merged `origin/main` at `d4c9184` (#173). The original baseline/results below remain a dated record. Star Knowledge V2 now mounts public index/detail routes; all 14 stars remain withheld. Current roadmap/architecture/guides were reconciled without editing the incoming research or runtime files. The refreshed inventory includes upstream additions: 2,733 artifacts, 988 Markdown, 48 archived, 2,286 protected artifacts. Link checker (956 files), checker regression tests, Star Library test and diff checks passed after resolution; full suites were not repeated for this documentation conflict fix.

# Documentation architecture refactor (2026-10-23)

## Scope and baseline

Baseline: `0d83d0ddc310f25f1c05bd4f56f6e68bcdc8be83` (merged main, including PR #172).
The isolated branch is `codex/docs-architecture-refactor`. This is a documentation
change: application implementation, CI workflows, release grants, research
permissions, source hashes and `docs/knowledge/**` remain outside the edit scope.

The earlier 2026-10-14 restructuring report is retained below as a dated historical
record; its validation results apply to that earlier change, not this refactor.

## Inventory and design

The [tracked inventory](DOCUMENTATION_INVENTORY.json) replaces the stale 506-entry
snapshot. It covers all tracked `docs/**` artifacts and Markdown/MDX/RST across
root, frontend, backend, rules, `.cursor`, `.b3` and scripts. It deliberately
excludes untracked dependencies, local skill junctions and worktree metadata.
Each entry records its purpose, category, canonical/supporting role, baseline
Git author date, lifecycle, possible overlap, source-of-truth references, exact
known consumers, path constraints and a KEEP/UPDATE/ARCHIVE recommendation.

The date is a Git change-date proxy, not a claim that the content received a
semantic review on that date. Consumer discovery resolves inline Markdown links
and exact repository path literals; it does not prove external or dynamic
consumer completeness. Focused searches supplement it for every moved file.

Regenerate reproducibly with:

```sh
node scripts/docs-inventory.mjs --base 0d83d0ddc310f25f1c05bd4f56f6e68bcdc8be83
```

Keep the existing purpose-based tree and stable canonical paths. Separate dated
frontend implementation reports and research-index checkpoints from current
navigation using the existing archive. Use one current Tử Vi roadmap, one
research strategy, one engineering task history and the canonical ownership map;
indexes link to those owners instead of repeating changing progress totals.

Baseline physical counts are **981 Markdown files**, **43 under docs/archive/**,
**938 outside that archive**, and **2,275 protected knowledge artifacts**. The
outside-archive count includes research evidence and historical records retained
at stable paths; it is not a count of active specifications. The generated
inventory contains 2,718 documentation artifacts before this refactor.

## Safe moves and intentional preservation

Archive four completed frontend reports, retaining their names and dated content:

- `frontend/FRONTEND_V4_REPORT.md` → `docs/archive/sprints/frontend/FRONTEND_V4_REPORT.md`
- `frontend/FRONTEND_V5_REPORT.md` → `docs/archive/sprints/frontend/FRONTEND_V5_REPORT.md`
- `frontend/FRONTEND_V6_REPORT.md` → `docs/archive/sprints/frontend/FRONTEND_V6_REPORT.md`
- `frontend/FRONTEND_CALENDAR_V4_REPORT.md` → `docs/archive/sprints/frontend/FRONTEND_CALENDAR_V4_REPORT.md`

The pre-move tracked-text basename/full-path audit found no inbound consumers of
these four reports. Parent navigation and the migration map must identify their
new archive paths. Relative outbound links are checked after relocation.

Keep `frontend/STAR_MEANING_UI_V1_REPORT.md`,
`frontend/STAR_KNOWLEDGE_EXPLORER_V2_REPORT.md` and
`frontend/STAR_KNOWLEDGE_API_INTEGRATION_V1_REPORT.md` in place. The API handoff
links to the other two; the library document also links to the meaning UI report.
Moving them would require changing a current Star Knowledge handoff or leaving
redirect documents. Their historical classification is explicit in the inventory.

Keep all protected knowledge artifacts, source/review graphs, research plans,
Claude Star Knowledge V2 packets/editorial/API handoffs, hard-coded test fixtures,
master-plan paths and Sprint 9 reports stable. No document is deleted merely for
being old, and no duplicate candidate is removed without proving that unique
evidence and consumers can be preserved.

## Metrics and validation

- Inventory: 2,718 → 2,719 documentation artifacts; tracked Markdown 981 → 982. One historical index extraction explains the extra file; no document was deleted to improve a count.
- Physical archive: 43 → 48 Markdown files (four moves plus one extracted checkpoint index). Outside archive: 938 → 934. These are location counts, not active-versus-inactive semantic certification. The inventory separately labels protected evidence and heuristic historical records; stable-path reports deliberately remain outside archive.
- Current-status ownership: one authoritative Tử Vi roadmap before and after. No competing roadmap was created or deleted. Removed one stale “Latest research” summary and 28 historical checkpoint blocks from the current navigation index; the historical blocks remain intact in the archive.
- Six current-behavior/navigation documents reconciled: root README, docs index, active roadmap, architecture, AI context and calendar conventions. Backend/frontend guides also corrected. Historical master-plan task rows retain their dates and assertions.
- Internal link check: zero broken supported links before and after; scan coverage 945 → 950 Markdown files because moved reports and the extracted archive now fall under `docs/`. An additional changed-file audit covers frontend/backend READMEs outside the checker's default scope.
- Four moves; zero protected knowledge changes across all 2,275 protected artifacts; zero application implementation or workflow modifications.

### Independent review

Agent A owned inventory/design/generator/report work. Agent B independently verified merged capabilities and reviewed the full integrated diff. The lead owned shared canonical/navigation files, moves and migration records. Review/fix/fresh-review followed the B3 review loop.

DQ-01 (MEDIUM, confirmed): canonical inventory classification duplicated a hand-maintained owner set and omitted authoritative security/CI/projection documents. Fixed by deriving authoritative targets from `CANONICAL_SOURCES.md`; regenerated inventory and checked all target classifications. DQ-02 (LOW, confirmed): one research-CI sentence still implied every push/Draft. Corrected to actual main/manual/ready-PR behavior. Fresh full-diff review found no additional confirmed HIGH/MEDIUM issues.

Independent probes confirmed byte-identical moved reports, exact preservation of all 28 checkpoint payloads after reversing relative-link rebasing, zero missing targets in changed Markdown, existing source-of-truth targets, clean diff formatting and untouched protected/Claude-owned files. Tool performance was reviewed lightly; no application hot path changed, so no specialist performance pass or browser E2E was justified.

### Concurrent ownership exclusions

Avoided all `docs/knowledge/**` (including frozen manifests/packets), `docs/engineering/PUBLIC_API_CONTRACT_V1.md`, `docs/engineering/TEST_FIXTURES.md`, `docs/tuvi/STAR_KNOWLEDGE_LIBRARY.md`, `docs/tuvi/STAR_KNOWLEDGE_V2.md` and `docs/planning/STAR_KNOWLEDGE_V2_PLAN.md`. Active branch diffs (`claude/star-knowledge-v2`, `claude/skv2-api`, editorial/source siblings) established ownership; absence of open PR search results did not imply inactivity. Existing Star Meaning/Explorer/API integration handoff report paths were preserved because those consumers remain relevant.

The public API contract's older Calendar V4 merge/frontend-range wording needs reconciliation by its concurrent owner. Navigation explicitly directs current availability questions to the verified roadmap; this refactor does not rewrite Claude's contract or API handoff.

### Validation execution

Documentation checker/tests and CI routing/browser-scope regressions passed. All four calendar generated-artifact checks passed. Research regression command (the three integrity suites plus citation planner unit/integration tests): **84 passed, 1 symlink case skipped**, no failures. Base-anchored `validate-research.mjs`: **PASS**, 2,179 frozen files, zero problems or policy changes. `freeze-research.mjs --check`: **PASS**, `wouldAdd: 0`, `changedExisting: 0`.

Frontend lint/build: **PASS**. Full coverage run `npm run test:ci -- --maxWorkers=1 --minWorkers=1`: **785/785 tests, 38/38 files passed**; coverage statements/lines 98.74%, branches 94.33%, functions 95.03%. The initial default-worker run under concurrent heavy validation had four 5-second timeouts and one follow-on empty-DOM failure (780 passed / 5 failed). The complete serial rerun passed with unchanged timeouts, assertions and floors. No application/test source was modified to obtain that result.

Backend `npm run test:ci`: **PASS**, all 171 registered unit/integration suites completed, migration syntax check passed, coverage floors held at **96.49% lines / 92.30% branches**. This includes the knowledgeCatalog, fixtureClasses, Formula V1, Sprint 9 adjudication/research/discovery path regressions. `buildCalendarProfiles.mjs --check`, `calendarImpactReport.mjs --check`, `buildB3Calendar.mjs --check`, and `calendarV4Compatibility.mjs --check` all passed.

CI scope computed from the actual diff selects docs/backend on Windows and Linux plus frontend; images and browser E2E are excluded. Local execution here validates Windows only. CI routing regressions passed 42 tests, and browser-scope routing tests passed. Final inventory regeneration is byte-identical, checker scans 950 Markdown files with zero broken supported links, and `git diff --check` passes. No coverage floor or assertion was weakened.

Scoped local validation and independent review: **PASS**, with no remaining confirmed HIGH/MEDIUM findings. Linux/hosted validation remains **UNKNOWN / INCOMPLETE** until a ready PR is run; the Draft delivery is not a hosted-CI approval. Hosted CI is not inferred from local results: the requested Draft PR skips all jobs until ready. Linux behavior is not certified by this Windows run.

## Remaining opportunities

Many dated quality reports remain beside active quality guidance. Keep them at
stable paths during this scoped change: they may carry test, research-locator or
ongoing-owner dependencies. A later owner-approved archive pass should repeat
the same consumer audit. Exact external-link and fragment usage cannot be proven
from the repository alone; moved reports retain their dated contents and are
listed in the migration manifest. No research packet cleanup is authorized. Concurrent Claude API ownership must reconcile the known contract status wording once its branch lands; do not move those stable contracts merely to fix navigation.

---

## Historical report: 2026-10-14

# Documentation restructure report (2026-10-14)

## Outcome

PASS for scoped documentation architecture cleanup on branch `cursor/docs-architecture-cleanup-69e0`. Runtime knowledge JSON/decision trees unchanged except markdown relocation and link updates. Backend `npm run test:ci`, frontend lint/test/build, and `node scripts/check-doc-links.mjs` executed successfully in the agent environment.

## Before → after (top level)

**Before:** flat `docs/*.md` mix of P0/P1 reports, roadmaps, architecture, and domain docs; sprint reports beside executable JSON in `docs/knowledge/`; quality under `docs/quality/`.

**After:**

```text
docs/
├── README.md                 # navigation entrypoint
├── DOCUMENTATION_POLICY.md
├── CHANGELOG.md
├── planning/                 # active roadmaps + AUTODEV V2
├── architecture/
├── engineering/              # CONTRIBUTING, tests, quality/
│   └── meta/                 # inventory, canonical map, manifest
├── tuvi/                     # domain reference docs
├── numerology/               # unchanged layout
├── knowledge/                # runtime JSON + research (stable paths)
└── archive/
    ├── planning/             # AUTODEV V1
    ├── implementation/p0-p1/
    ├── sprints/tuvi/sprint-{8,9,10}/
    ├── prompts/
    ├── audits/
    └── specs/
```

## Deliverables index

| # | Artifact | Location |
| --- | --- | --- |
| 1 | Before/after trees | This file § above |
| 2 | Inventory + classification | [DOCUMENTATION_INVENTORY.json](./DOCUMENTATION_INVENTORY.json) |
| 3 | Canonical map | [CANONICAL_SOURCES.md](./CANONICAL_SOURCES.md) |
| 4 | Migration manifest | [MIGRATION_MANIFEST.md](./MIGRATION_MANIFEST.md) |
| 5 | Duplicates/superseded analysis | Archive prompts + `archive/specs/`; no duplicate master plans |
| 6 | Path-sensitive list | [PATH_SENSITIVE_FILES.md](./PATH_SENSITIVE_FILES.md) |
| 7 | Link validation | `scripts/check-doc-links.mjs` (CI `docs` job) |
| 8 | Tests | Backend/frontend CI commands (see verification log in PR) |
| 9 | Open issues | Portable `rules/*.md` now point at `{B3_HOME}/docs/precedence.md` and `{B3_HOME}/docs/research-methodology.md` (B3 system repo); see `rules/README.md` |
| 10 | Maintenance rules | [DOCUMENTATION_POLICY.md](../../DOCUMENTATION_POLICY.md) |
| 11 | PR | Draft PR on `cursor/docs-architecture-cleanup-69e0` |

## Drift resolutions (active docs)

- **AI_CONTEXT.md:** documents Formula V1 as runtime matcher; `rulesV2.json` as research snapshot.
- **ROADMAP_SPRINT_9_14.md:** sprint report links point to `archive/sprints/`; engineering links use `../engineering/` and `../tuvi/`.
- **Numerology cross-links:** roadmaps under `docs/planning/`.

## Preserved without move

All `docs/knowledge/*.json` imported by backend, `decisions/`, `passages/`, `reviews/`, and `research/sprint-9c/` decision graph. See PATH_SENSITIVE_FILES.md.
