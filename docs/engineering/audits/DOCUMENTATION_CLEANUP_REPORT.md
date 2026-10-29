# Documentation cleanup report (2026-10-29)

**Base:** `26a849335ac2d038a6280c6c444f980f4c376a4d`.

**Policy applied:** [DOCUMENTATION_POLICY](../../DOCUMENTATION_POLICY.md):
- keep canonical paths stable;
- do not touch `docs/knowledge/**`;
- archive with `git mv` and record each move;
- never rewrite historical conclusions.

**Approach:** the smallest safe restructure.

## 1. Inventory before

The base has **1,256** tracked `.md` files (`git ls-tree -r --name-only 26a84933 | grep -c '.md

| Class | Files | Where |
| --- | --- | --- |
| Research, evidence and domain references (protected) | 857 | `docs/knowledge/**` |
| Engineering and technical design | 146 | `docs/engineering/**` (excl. audits and handoffs) |
| Historical and archive | 56 | `docs/archive/**` |
| Agent instructions | 47 | `.b3/`, `.cursor/`, `rules/` |
| Numerology (separate product) | 35 | `docs/numerology/**` |
| Audit and review reports | 32 | `*_AUDIT*`, `*_REVIEW*`, `*_VALIDATION*` across `docs/`, plus `docs/engineering/audits/` and the root |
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
| **Conflicting status owners.** `TUVI_ACTIVE_ROADMAP.md` claimed to be the single status source, but it was stale. Several docs repeated the claim: the plan docs (`AUTODEV_MASTER_PLAN_V2`, `ROADMAP_SPRINT_9_14`, `ROADMAP_KNOWLEDGE_RESEARCH`), `frontend/README.md`, `backend/README.md`, `docs/architecture/ARCHITECTURAL_OVERVIEW.md`, five rows of `CANONICAL_SOURCES.md` and one row of `docs/README.md`. #261 covered the first group; the review-correction PR covered the rest. | AR §0 vs code ([ROADMAP_REBASELINE_AUDIT §2](ROADMAP_REBASELINE_AUDIT.md#2-why-the-roadmap-had-to-change)) | New sole status owner [CURRENT_STATUS](../../planning/CURRENT_STATUS.md). The old file keeps its path with a superseded banner. The three plans get a dated pointer. |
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
- `docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md`: navigation note added by #261, then **reverted by the review-correction PR**. The file is hash-pinned (`dc7d0a5f…`) by 8 V3 research packets; the edit broke `interpretationV3NatalDossier`, `PalaceDossiers` and `WholeChart` with an input hash mismatch. The original bytes are restored.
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

Four independent AI review sub-agents reviewed #261's drafts. All were Claude sessions with no authoring role, not human reviewers.

- **A:** domain completeness.
- **B:** architecture and technical debt.
- **C:** roadmap and dependencies.
- **D:** documentation quality.

#261 merged before their findings were applied. The corrections landed in the follow-up review-correction PR. The lead checked each adopted finding against code.

| Reviewer | Verdict | Adopted corrections |
| --- | --- | --- |
| A | Accurate and conservative, with 1 HIGH | §4 witness measure split: 39/119 counting the Ref001 baseline; **0/119** engine-cast. F-15 is `PARTIAL` (relation geometry exists in `interpretation/pipeline.js:133-138`). Rows F-33..F-37 added. Public overlay vs V3 DTO gating clarified. The formation count source is stated. F-14 rule breakdown corrected. |
| B | All 6 defects confirmed; 2 mislocated | CRLF fix goes in the checker reader (`check-star-ledger.mjs:383`), not `.gitattributes`. T01 guard goes in the readiness path, not `timeContext.js:338`. **New:** V3 gateway calendar-uncertainty gate (M4 task 5, an M2 prerequisite). **New:** `ci-scope.mjs` vs Dockerfile COPY alignment. **New:** pinned-runtime-input warning. "Enforce as written" blocks M2. Rate-limit wording and the three coordinated files. |
| C | FAIL (fixable), 2 HIGH | M2 reordered so fixtures and privacy tests merge first, with the approval-recording PR alone and owner-inspected. M7 follows all five OD-P7-T01 conditions, with explicit publication authorization and no auto-publish. M6 depends on M5; M5 on M3. M2 states it is a per-record release, not the layer gate. ENG lane per OD-IR-01. Reviewer profile wording. PR table dependencies fixed and rows added. CRLF before digest map. M8 design-only before OD-CHART. Gate 1 wording. |
| D | FAIL (fixable), 1 HIGH | Remaining status-owner claims repointed (§2). Inventory count note. V4 import blank line. Inventory regenerated after all files were committed. |

**Not adopted:**
- C L1 suggested moving M1 tasks 2–3 to PRI-1. They stay in PRI-0 M1, but are marked "blocks M2" and "latent hardening".
- D noted a stale fragment link: `AUTODEV_MASTER_PLAN_V2.md:403` points to `TUVI_ACTIVE_ROADMAP.md#6-task-status-corrections-verified-against-main`. It predates this work, and its target heading is historical, so it is left as is.

**M0 diagnosis:** after #261, the lead found that GitHub Actions is **disabled** for the repository (`actions/permissions` reports `enabled:false`). That replaces the earlier "root cause undiagnosed".

## 7. Validation

| Check | Result |
| --- | --- |
| `npm run docs:links` | PASSED for #261 and for the review-correction PR (local) |
| `npm run docs:links:test` | all assertions passed |
| `node scripts/docs-inventory.mjs` | regenerated |
| `git diff --check` | only the deliberate two-space Markdown line breaks in the imported V4 file |
| Anchor check | Every new `#fragment` resolves, checked by reviewer D's GitHub-slug checker. The link checker itself skips fragments. |
| Hosted CI | **Not available**: Actions disabled |
`). The classes are exclusive: a file whose name marks it as an audit, review or validation is counted only under "Audit".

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
- `docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md`: navigation note added by #261, then **reverted by the review-correction PR**. The file is hash-pinned (`dc7d0a5f…`) by 8 V3 research packets; the edit broke `interpretationV3NatalDossier`, `PalaceDossiers` and `WholeChart` with an input hash mismatch. The original bytes are restored.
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
