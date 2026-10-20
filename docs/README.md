# Documentation index (`b3_tuvi`)

Single navigation entry for human-readable documentation. Runtime knowledge JSON, decision records, passages, and reviews stay under [`knowledge/`](knowledge/) with stable paths (see [path-sensitive files](engineering/meta/PATH_SENSITIVE_FILES.md)).

## Start here

| Need | Canonical document |
| --- | --- |
| Product overview | [Repository README](../README.md) |
| Agent / AutoDev routing | [AGENTS.md](../AGENTS.md), [Agent engineering](engineering/AGENT_ENGINEERING.md) |
| What to change and how | [Contributing](engineering/CONTRIBUTING.md) |
| Documentation maintenance | [Documentation policy](DOCUMENTATION_POLICY.md) |

## Planning and task tracking

**Current status:** [TUVI_ACTIVE_ROADMAP.md](planning/TUVI_ACTIVE_ROADMAP.md) holds the verified Tử Vi status, open work and release gates. **Current priority (unchanged): Knowledge-First Research Strategy.** Build a deep, multi-source Tử Vi knowledge base before adding features. Research collection, source review, runtime approval and public-release permission remain separate; research planning does not invoke AutoDev.

| Document | Role |
| --- | --- |
| [TUVI_ACTIVE_ROADMAP.md](planning/TUVI_ACTIVE_ROADMAP.md) | **Active Tử Vi roadmap**: verified status, capability matrix, open work, dependencies and separate release gates. Wins on current status. |
| [ROADMAP_KNOWLEDGE_RESEARCH.md](planning/ROADMAP_KNOWLEDGE_RESEARCH.md) | Research-first priority (unchanged), research method, detailed research backlog (KR-01..08), source inventory strategy and quality metrics |
| [AUTODEV_MASTER_PLAN_V2.md](planning/AUTODEV_MASTER_PLAN_V2.md) | Preserved engineering task history/backlog, including T030–T038 and unresolved T034; future AutoDev only when requested |
| [ROADMAP_SPRINT_9_14.md](planning/ROADMAP_SPRINT_9_14.md) | Previous conditional engineering sequence; deferred behind current research priorities |
| [ROADMAP_NUMEROLOGY_A_TO_Z.md](planning/ROADMAP_NUMEROLOGY_A_TO_Z.md) | Thần Số Học roadmap |
| [AUTODEV_MASTER_PLAN.md](archive/planning/AUTODEV_MASTER_PLAN.md) | Historical V1 plan (locked; do not edit for V2 status) |

Do not create a competing “Master Plan V3”. Completed sprint **reports** live under [`archive/sprints/`](archive/sprints/).

## Architecture and engineering

| Document | Role |
| --- | --- |
| [ARCHITECTURAL_OVERVIEW.md](architecture/ARCHITECTURAL_OVERVIEW.md) | Current system architecture (Tử Vi data flow) |
| [CHART_DOMAIN_MODEL.md](architecture/CHART_DOMAIN_MODEL.md) | Normalized chart model |
| [AI_CONTEXT.md](engineering/AI_CONTEXT.md) | File map for developers and agents |
| [TEST_FIXTURES.md](engineering/TEST_FIXTURES.md) | Backend test fixture classification |
| [KNOWLEDGE_RUNTIME_ARCHITECTURE.md](engineering/KNOWLEDGE_RUNTIME_ARCHITECTURE.md) | Research → runtime layers, data-source audit, legacy seed migration, storage decision |
| [KNOWLEDGE_PROJECTION_CONTRACT.md](engineering/KNOWLEDGE_PROJECTION_CONTRACT.md) | Research projection input/output contract and fail-closed release policy |
| [KNOWLEDGE_INTEGRATION_STATUS.md](engineering/KNOWLEDGE_INTEGRATION_STATUS.md) | Ingested, staged, rejected and release-eligible counts |
| [quality/](engineering/quality/) | Test strategy, coverage baselines, release readiness notes |
| [CHANGELOG.md](CHANGELOG.md) | Product changelog |

## Tử Vi domain

| Document | Role |
| --- | --- |
| [DOMAIN_KNOWLEDGE.md](tuvi/DOMAIN_KNOWLEDGE.md) | Domain terminology and rules |
| [TU_VI_SCHOOL_VARIANTS.md](tuvi/TU_VI_SCHOOL_VARIANTS.md) | School variants |
| [ENGINE_CALENDAR_CONVENTIONS.md](tuvi/ENGINE_CALENDAR_CONVENTIONS.md) | Engine calendar and hour conventions (E-08) |
| [KNOWLEDGE_CLAIM_MODEL.md](tuvi/KNOWLEDGE_CLAIM_MODEL.md) | Claim and provenance model |
| [knowledge/](knowledge/) | Sources, matrix, decisions, research evidence (includes runtime JSON) |

**Live formula spec:** Formula V1 in code (`backend/src/data/formulaV1.mjs`, evaluated via `backend/src/engine/combinationMatch.js`); human spec in [SPRINT_9_FINAL_FORMULA_SPEC.md](archive/sprints/tuvi/sprint-9/SPRINT_9_FINAL_FORMULA_SPEC.md). `rulesV2.json` is a research snapshot, not the runtime matcher.

**Active backlog (research):** [UNRESOLVED_COMBINATIONS.md](knowledge/UNRESOLVED_COMBINATIONS.md), [RULE_REMEDIATION_BACKLOG.md](knowledge/RULE_REMEDIATION_BACKLOG.md).

Research priority and batch selection belong to the [knowledge research roadmap](planning/ROADMAP_KNOWLEDGE_RESEARCH.md). The two lists above retain detailed combination gaps, not a competing roadmap. Registered identities remain in [sources.json](knowledge/sources.json); the [dated source register](tuvi/TU_VI_SOURCE_REGISTRY.md) and [source coverage report](knowledge/SOURCE_COVERAGE_REPORT.md) retain their historical scope. New topic research reuses [knowledge/research/](knowledge/research/), existing passages, reviews and decisions.

Latest research: [Batch30 assessment](knowledge/research/knowledge-first-batch-30/MATURITY_ASSESSMENT.md), [all-star/palace A–F matrix](knowledge/research/knowledge-first-batch-30/PER_STAR_PALACE_ASSESSMENT.md), [domain gaps](knowledge/research/knowledge-first-batch-30/DOMAIN_GAPS.md) and [next roadmap](knowledge/research/knowledge-first-batch-30/POST_BATCH_30_ROADMAP.md). Canonical index:160records/140contextual/28locator-only;155comparisonobjects. The27newcontexts and supporting/formation research are not new approvedinterpretations.20open/0resolved,0eligiblecandidates;14internalclaims publiclywithheld. Earlier checkpoint sections are historical snapshots.

## Thần Số Học domain

| Document | Role |
| --- | --- |
| [numerology/IMPLEMENTATION_STATUS.md](numerology/IMPLEMENTATION_STATUS.md) | Current capability snapshot |
| [numerology/FORMULA_SPEC.md](numerology/FORMULA_SPEC.md) | Formula specification |
| [numerology/API_CONTRACT.md](numerology/API_CONTRACT.md) | API contract |
| [numerology/RELEASE_READINESS.md](numerology/RELEASE_READINESS.md) | Release gates |

## Archives and evidence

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
| [DOCUMENTATION_RESTRUCTURE_REPORT.md](engineering/meta/DOCUMENTATION_RESTRUCTURE_REPORT.md) | 2026-10-14 cleanup summary |

## Link integrity

Run from repository root:

```bash
npm run docs:links
npm run docs:links:test
```

Details: [DOC_LINK_CHECKER.md](engineering/DOC_LINK_CHECKER.md). CI runs tests + link scan on every push and pull request.

## Knowledge Research integrity (CI)

```bash
node --test scripts/research/validate-research.test.mjs
node scripts/research/validate-research.mjs
```

Base-anchored checks for frozen history, CI policy, canonical index, records, comparisons, dispositions, approved-claim pins and new research packets. They run in the `research` CI job on every push and pull request. Details: [scripts/research/README.md](../scripts/research/README.md).

## Knowledge-First Batch 13 checkpoint

[Source identity/conflict audit](knowledge/research/knowledge-first-batch-13/README.md) preserves85records/65contextual cells and18open dispositions. NDL SRU blocked before origin; no new original edition or independent witness. Continue bounded standalone contexts in Batch14; no source approval or runtime changes.

## Knowledge-First Batch 14 checkpoint

[Deep Vũ/Liêm/Tham/Cự Điền–Phúc research](knowledge/research/knowledge-first-batch-14/README.md): eight new standalone contexts,93records/73contextual/95locator-only. Full continuations, source ambiguities and terminal clauses retained; eight same-family comparisons, no new independent author.18open/0resolved; no approval or activation.

## Knowledge-First Batch 15 checkpoint

[Tướng/Sát/Phá complete contexts](knowledge/research/knowledge-first-batch-15/README.md): six new standalone contexts,99records/79contextual/89locator-only. Sát uses Nô and Phúc; no invented Sát/Điền or Sát/Tài standalone. Terminal gender claim retained as unverified historical text, no personal inference.18open/0resolved; all new comparisons same-family, no source approval.

## Knowledge-First Batch 16 checkpoint

[Modifier/relation/exception analysis](knowledge/research/knowledge-first-batch-16/README.md):20bounded documentation matrix topics and semantic audit, zero new indexed records.99records/79contextual/89locator-only unchanged. Distinguishes named/generic operands, host/beneficiary, missing relations, natal/temporal layers and terminal exclusions. No scoring, runtime rules or approval.

## Knowledge-First Batch 17 — historical consolidated checkpoint

[Final maturity, readiness and next roadmap](knowledge/research/knowledge-first-batch-17/README.md): 99 records (92 star/palace and 7 non-cell), 79/168 contextual cells (47.02%), and 89 locator-only cells. The 41 historically authored-compared cells include partial and disputed scopes. All 18 dispositions remain open; none is resolved with evidence. No new independent author or original edition was authenticated.

All 168 cells have a non-exclusive research-depth assessment. The 20 methodology topics are documentation, not approved rules. Source-review preparation remains **NO_ELIGIBLE_CANDIDATE**: all 99 research records have source review unexecuted, while the separate 14 internal claims remain publicly withheld. Continue targeted source, glossary and independent exact-context research; formal review requires its actual entry criteria, and an engineering pilot requires separate authorization. No AutoDev, merge, deployment or runtime/public-gate change.

## Knowledge-First Batch 18 checkpoint

[Evidence-layer and textual audit](knowledge/research/knowledge-first-batch-18/README.md): ten scoped cases, no new indexed records. Two new institutional catalogue routes denied before origin. Retained S145/S147 notes separated from fresh image authentication; source/predicate gaps remain explicit.99records/79contextual/18open/0resolved; no new independent author, edition or approval.

## Knowledge-First Batch 19 checkpoint

[Deep Đồng and Phủ contexts](knowledge/research/knowledge-first-batch-19/README.md): eight new Đồng cells and PhủĐiền/PhuThê, ten full standalone records with governing preambles/continuations and modifier analysis.109records/89contextual/79locator-only; Đồng9contexts,Phủ7. New comparisons are all same-family;41historicallyauthored-compared cells remain; two newly recorded Đồng questions bring open dispositions to20,0resolved. No source/runtime/public approval.

## Knowledge-First Batch 20 — historical consolidated checkpoint

[Semantic completeness, maturity and next roadmap](knowledge/research/knowledge-first-batch-20/README.md): 109 records (102 star/palace and 7 non-cell), 89/168 contextual cells (52.98%), and 79 locator-only cells. Ten representative old/new cases were audited. There are 20 open dispositions (18 inherited plus 2 new Đồng questions), none resolved with evidence.

The 104 comparison objects remain distinct from the 41 historically authored-compared cells, which include partial/disputed scopes. No new independent exact authored match or edition authentication. Source-review preparation remains **NO_ELIGIBLE_CANDIDATE**; all 109 research source reviews are unexecuted, and the separate 14 internal claims remain publicly withheld. Continue targeted source, glossary and independent-context research. Formal review and any future authorized engineering pilot retain their actual entry gates. No AutoDev, runtime or public-permission change.

## Batch 21 — evidence-first checkpoint

[Focused Đồng textual research and blocker matrix](knowledge/research/knowledge-first-batch-21/README.md) concludes **NO_MATERIAL_EVIDENCE_GAIN**. A newly read raw Markdown pin repeats the same unresolved Quan and Canh-branch strings; general modern prose is not independent exact-configuration evidence. B19D19/B19D20 remain open, no candidate qualifies. Canonical index unchanged:109records/89contextual/104comparisonobjects/20open/0resolved; all source/runtime/public gates preserved. Next task is an identified complete Quanpage and exact authored gloss, not automatic coverage expansion.

## Coverage expansion — Batch 22

[Validated research checkpoint](knowledge/research/knowledge-first-batch-22/README.md): 117 records /97 contextual /71 locator-only; +8 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 23

[Validated research checkpoint](knowledge/research/knowledge-first-batch-23/README.md): 127 records /107 contextual /61 locator-only; +10 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 24

[Validated research checkpoint](knowledge/research/knowledge-first-batch-24/README.md): 133 records /113 contextual /55 locator-only; +6 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 25

[Validated research checkpoint](knowledge/research/knowledge-first-batch-25/README.md): 141 records /121 contextual /47 locator-only; +8 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 26

[Validated research checkpoint](knowledge/research/knowledge-first-batch-26/README.md): 150 records /130 contextual /38 locator-only; +9 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 27

[Validated research checkpoint](knowledge/research/knowledge-first-batch-27/README.md): 160 records /140 contextual /28 locator-only; +10 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 28

[Validated research checkpoint](knowledge/research/knowledge-first-batch-28/README.md): 160 records /140 contextual /28 locator-only; +0 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 29

[Validated research checkpoint](knowledge/research/knowledge-first-batch-29/README.md): 160 records /140 contextual /28 locator-only; +0 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 30

[Validated research checkpoint](knowledge/research/knowledge-first-batch-30/README.md): 160 records /140 contextual /28 locator-only; +0 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 31

[Validated research checkpoint](knowledge/research/knowledge-first-batch-31/README.md): 171 records /151 contextual /17 locator-only; +11 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 32

[Validated research checkpoint](knowledge/research/knowledge-first-batch-32/README.md): 171 records /151 contextual /17 locator-only; +0 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Knowledge hardening — Batch 33

[Consolidated checkpoint](knowledge/research/knowledge-first-batch-33/README.md): 171 records, 151/168 contextual cells and seventeen remaining locators. Four scopes screened against all ten Source Review entry criteria; zero eligible candidates, no formal review or new approval. Canonical index unchanged since Batch 31.

[Next bounded research option](knowledge/research/knowledge-first-batch-33/NEXT_STEP.md): recover selected readable Nô Bộc contexts from the existing corpus. Remaining gaps comprise nine readable unselected cells, five Mệnh layer analyses and three cases without standalone evidence in the inspected section. External evidence intake follows the [future integration checklist](knowledge/research/knowledge-first-batch-33/CLAUDE_INTEGRATION_CHECKLIST.md) only when separately authorized and independently verified. No automatic next batch, engineering or release transition.

## Research checkpoint — Batch 34

[Packet](knowledge/research/knowledge-first-batch-34/README.md): 171 records, 151/168 contextual, 17 locator-only. Printed-image verification remains unavailable under observed proxy denial; no source approval, independent-author increase or runtime/public permission change.

## Research checkpoint — Batch 35

[Packet](knowledge/research/knowledge-first-batch-35/README.md): 185 records, 165/168 contextual, 3 locator-only. Printed-image verification remains unavailable under observed proxy denial; no source approval, independent-author increase or runtime/public permission change.

## Research checkpoint — Batch 36

[Packet](knowledge/research/knowledge-first-batch-36/README.md): 185 records, 165/168 contextual, 3 locator-only. Printed-image verification remains unavailable under observed proxy denial; no source approval, independent-author increase or runtime/public permission change.

## Research checkpoint — Evidence integration (sequence 37)

[Packet](knowledge/research/evidence-integration/README.md): 185 records, 165/168 contextual, 3 locator-only (unchanged). The custody of the Ming print 内閣文庫 子060-0001 was verified directly (catalogue plus 33 re-acquired images). Batch 6's archive.org witness is the same copy and, by AI visual comparison, the same digitization. Vietnamese sources were re-verified, structural placement constraints proven, and 20 dispositions carried forward open. No claim, registry, runtime or public permission change.

## Research audit — Full knowledge audit and standardization

[Packet](knowledge/research/full-knowledge-audit/KNOWLEDGE_AUDIT_REPORT.md): repository-wide audit with a 94-gap register, terminology standard and evidence rules. 33 of the 39 formations previously recorded as PASSAGE_NOT_LOCATED now have located passages (T1, V1 or W2), all review-only for Codex. The 3 locator-only cells have no own entry in W2 or the W1 print (AI read) and stay unchanged. Records, index, dispositions (20 open), claims, decisions, registry and runtime are unchanged.

## Research checkpoint — Batch 37

[Packet](knowledge/research/knowledge-first-batch-37/README.md): 187 records, 167/168 contextual, 1 locator-only. Two direct named-star QA contexts, with explicit joint/conditional limits, add 2 cells; Sát/Tài stays locator-only. Seven external searches were inaccessible, while native Git reproduced the existing QA pin. No new author, print witness, source approval or runtime/public permission change.

## Research — Knowledge wave 2

[Packet](knowledge/research/knowledge-wave-2/README.md): classical formation chapters were mapped in the Ming print (NAJ 子060-0001) and partly transcribed by AI (139 pages, not human-verified). All 63 formations were reassessed against Ming and Qing 全書 text: 56 now have a Chinese governing passage for the formation itself (60 counting related-pattern passages), 0 are expert-verified. The packet also adds a supporting-star inventory, a coverage proposal and dossiers; brightness, Tứ Hóa and temporal source matrices (Ming 庚 四化 variant; 壬 天府化科 in both Ming and Qing); and a delta for PR #83's 94 gaps. Research only; the packet validator is a Codex handoff.
