# Canonical sources of truth

Last navigation/ownership rebaseline: 2026-10-23; historical task and research records retain their own dates.

Planning precedence updated 2026-10-17: Knowledge-First Research Strategy is the active Tử Vi priority; existing engineering history and all source evidence remain in place.

| Concern | Authoritative location | Notes |
| --- | --- | --- |
| Current Tử Vi implementation, open work and release gates | [planning/TUVI_ACTIVE_ROADMAP.md](../../planning/TUVI_ACTIVE_ROADMAP.md) | Sole current product-status owner; research metrics and task snapshots are not competing status trackers |
| Calendar and clock conventions | [tuvi/ENGINE_CALENDAR_CONVENTIONS.md](../../tuvi/ENGINE_CALENDAR_CONVENTIONS.md) | Current public convention distinguished from legacy converter evidence |
| Public API / security | [engineering/PUBLIC_API_CONTRACT_V1.md](../PUBLIC_API_CONTRACT_V1.md), [PUBLIC_API_SECURITY.md](../PUBLIC_API_SECURITY.md) | Stable contracts; API wording reconciliation belongs to concurrent Claude API owner. Current merged availability is in the active roadmap |
| Test selection / CI routing | [quality/TEST_STRATEGY.md](../quality/TEST_STRATEGY.md), [CI_OPTIMIZATION.md](../CI_OPTIMIZATION.md) | Unit-first selection; ready PR scope and draft skips |
| Documentation lifecycle | [DOCUMENTATION_POLICY.md](../../DOCUMENTATION_POLICY.md) | Update existing canonical owner; completed agent reports go to archive |
| Tử Vi research strategy, backlog, inventory process, research statuses and metrics | [planning/ROADMAP_KNOWLEDGE_RESEARCH.md](../../planning/ROADMAP_KNOWLEDGE_RESEARCH.md) | Active knowledge-first priority; collected/source-reviewed/runtime-approved/public permissions stay separate |
| Tử Vi engineering task history and future AutoDev tracking | [planning/AUTODEV_MASTER_PLAN_V2.md](../../planning/AUTODEV_MASTER_PLAN_V2.md) | T030–T038 and unresolved T034 preserved; no current AutoDev invocation implied |
| Previous Tử Vi engineering sequence (Sprints 9–14) | [planning/ROADMAP_SPRINT_9_14.md](../../planning/ROADMAP_SPRINT_9_14.md) | Reference/deferred behind research strategy; historical baselines retained |
| Thần Số Học roadmap | [planning/ROADMAP_NUMEROLOGY_A_TO_Z.md](../../planning/ROADMAP_NUMEROLOGY_A_TO_Z.md) | |
| System architecture | [architecture/ARCHITECTURAL_OVERVIEW.md](../../architecture/ARCHITECTURAL_OVERVIEW.md) | |
| Normalized chart model | [architecture/CHART_DOMAIN_MODEL.md](../../architecture/CHART_DOMAIN_MODEL.md) | |
| Developer/agent module map | [engineering/AI_CONTEXT.md](../AI_CONTEXT.md) | File navigation; current status stays in the active roadmap |
| Star Knowledge library contract | [tuvi/STAR_KNOWLEDGE_LIBRARY.md](../../tuvi/STAR_KNOWLEDGE_LIBRARY.md) | Stable contract owned by concurrent Claude work; current public availability is in the active roadmap |
| Agent / contributor rules | [engineering/AGENT_ENGINEERING.md](../AGENT_ENGINEERING.md), [engineering/CONTRIBUTING.md](../CONTRIBUTING.md) | |
| Backend test fixtures | [engineering/TEST_FIXTURES.md](../TEST_FIXTURES.md) | Enforced by `fixtureClasses.test.mjs` |
| Legacy star/palace meaning content | `backend/src/data/meanings/legacy-stars.v1.json`, `legacy-palaces.v1.json` | Seeded by `npm run db:seed`; legacy, unverified, no historical source |
| Star and palace identity | `backend/src/engine/starCatalog.js`, `backend/src/engine/palaceCatalog.js` | Research `starId`/`palaceId` use the same IDs |
| Research projection (research-only) | [engineering/KNOWLEDGE_PROJECTION_CONTRACT.md](../KNOWLEDGE_PROJECTION_CONTRACT.md) | Generated, gitignored; not a public data source |
| Tử Vi domain terms | [tuvi/DOMAIN_KNOWLEDGE.md](../../tuvi/DOMAIN_KNOWLEDGE.md) | |
| Contextual publication | [tuvi/CONTEXTUAL_PUBLICATION_V1.md](../../tuvi/CONTEXTUAL_PUBLICATION_V1.md) | Release unit (entry + editorial, one digest), the `contextual-stars-v2` AI ledger, the derived artifact and `POST /api/contextual-interpretations` (MATCH only, no internals). It applies `b3-release-policy/3` unchanged (revision 3 changed only the reviewer registry) |
| Release governance (publication) | [tuvi/RELEASE_GOVERNANCE_V2.md](../../tuvi/RELEASE_GOVERNANCE_V2.md) | `b3-release-policy/3` (OD-REL-01..04, revision 3 OD-P2-01..04): AI-verified, digest-bound, automatic publication; source authentication and rights are separate statuses. It supersedes the human gates of STAR_KNOWLEDGE_V2 §5–7 |
| Tử Vi interpretation and editorial policy | [tuvi/INTERPRETATION_EDITORIAL_POLICY.md](../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) | Owner decision OD-INTERP-01. Classical fidelity, no topic-based exclusion, conditional applicability, separate research, rule, editorial and release gates. Product-specific; not a portable B3 rule |
| Source / provenance policy | [tuvi/KNOWLEDGE_CLAIM_MODEL.md](../../tuvi/KNOWLEDGE_CLAIM_MODEL.md), [knowledge/provenance-contract.json](../../knowledge/provenance-contract.json) | |
| Runtime knowledge registry | [knowledge/sources.json](../../knowledge/sources.json), [knowledge/combination-source-matrix.json](../../knowledge/combination-source-matrix.json) | Imported by backend |
| Formula V1 (executable) | `backend/src/data/formulaV1.mjs` (called from `backend/src/engine/combinationMatch.js`) | Human spec: [archive sprint 9 spec](../../archive/sprints/tuvi/sprint-9/SPRINT_9_FINAL_FORMULA_SPEC.md). There is no `backend/src/engine/formulaV1.mjs`. |
| Rule engine v2 snapshot | `backend/src/data/rulesV2.json` | Research/historical; not runtime matcher |
| Condition engine (Sprint 10) | `backend/src/engine/conditionEval.js` | Report: [SPRINT_10_FINAL_REPORT.md](../../archive/sprints/tuvi/sprint-10/SPRINT_10_FINAL_REPORT.md) |
| Thần Số Học current implementation | [numerology/IMPLEMENTATION_STATUS.md](../../numerology/IMPLEMENTATION_STATUS.md) | Separate from Tử Vi status and research counts |
| Thần Số Học formulas | [numerology/FORMULA_SPEC.md](../../numerology/FORMULA_SPEC.md) | |
| Thần Số Học API | [numerology/API_CONTRACT.md](../../numerology/API_CONTRACT.md) | |
| Thần Số Học release gates | [numerology/RELEASE_READINESS.md](../../numerology/RELEASE_READINESS.md) | |
| CI / quality baselines | [engineering/quality/](../quality/) | |
| Documentation index | [README.md](../../README.md) | This file’s parent index |
