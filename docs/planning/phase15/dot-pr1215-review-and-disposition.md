# Anti 2 Phase 15 — Dot PR `#1215` B3 Review, Simplification & Remediation (`T007–T024`)

- **Reviewed Input:** Dot Draft PR `#1215` (`8065536f008db789795be26c662c3104a59b7938`, base `585f53ec`, `9` commits, `30` changed files, `+10,966 / -11`). Dot's branch and PR `#1215` remain untouched and open for Owner disposition.
- **Accepted Baseline (`origin/main`):** `867e89335c78a72ca844b313000b419f3871bb85` (tree `23b7057e373983cbd654f61368c5c40fd524bc91`; `1,879` registered / `1,655` `released` / `224` `withheld`, `86` active authority keys).
- **Independent Architecture Reviewer:** Subagent A (`b3-architecture-reviewer`, `Gemini Carbon (High)`, session `3cf41050`).

## 1. Consolidated Findings (`T016`) & Anti 2 Remediation (`T017–T023`)

| ID | Severity | Location | Root Cause | Minimal Fix Applied by Anti 2 | Status |
| --- | --- | --- | --- | --- | --- |
| `P15-ARCH-01` | `HIGH` | `backend/test/v3PreparedCastBinding.test.mjs`, `backend/test/phase15TetCoverageReducer.test.mjs` | Omitted from `backend/scripts/runTests.mjs` and `docs/engineering/TEST_FIXTURES.md`, breaking mandatory `wave25TestCompleteness.test.mjs`. | Registered `test/v3PreparedCastBinding.test.mjs` in `runTests.mjs` (`integrationTests`) and `TEST_FIXTURES.md`; dropped redundant `phase15TetCoverageReducer.test.mjs`. | **FIXED** (`wave25TestCompleteness` 6/6 PASS) |
| `P15-ARCH-02` | `HIGH` | `docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md` | Dot's v3 plan omitted `interfaces:` on `W01–W08` and referenced unmerged `phase15/*` relative links. | Upgraded to Master Plan v4 (`157` tasks = `57` preserved + `100` `P15A2-T001..T100`), added `interfaces:` to `W01–W08`, unlinked dropped Dot files. | **FIXED** (`b3 guard plan-check` exit `0`, `docs:links` exit `0`) |
| `P15-ARCH-03` | `MEDIUM` | `docs/planning/phase15/*.aggregate.json` (`3` files, `7,365` lines) | Stale `585f53ec` (`2,662` NE) unreferenced JSON dumps triplicating cell rows already summarized in Markdown. | Omitted all 3 `.aggregate.json` dumps (`-7,365` lines); replaced with compact reproducible Markdown dossiers + fresh `867e8933` matched measurement. | **FIXED** (`-7,365` lines) |
| `P15-ARCH-04` | `MEDIUM` | `scripts/evaluation/phase15TetCoverage.mjs` (`120L`), `phase15TetCoverageReducer.mjs` (`226L`), `phase15TetCoverageReducer.test.mjs` (`134L`) | Added 6th/7th Tết 2027 scripts duplicating `phase13TetProtocol.mjs` / `evaluatePhase13L.mjs`, with `0` CLI tests on runner. | Omitted all 3 files (`-480` lines); preserved `scripts/evaluation/phase13EvalWorker.mjs` (`+7/-2` worker readiness metadata) and reused existing Phase 13 evaluation helpers. | **FIXED** (`-480` lines) |
| `P15-ARCH-05` | `LOW` | `backend/src/knowledge/v3Release/v3Runtime.js:425-626`, `backend/test/formationsV3Boundary.test.mjs:148` | `evaluateCast` re-read `cast.calculationIdentity` 4 times on unfrozen `cast`; `unknownId` test omitted `FACT_CONFLICT` error code assertion. | Snapshotted `const calculationIdentity = cast.calculationIdentity` once in `evaluateCast`; asserted `errors.some(e => e.code === 'FACT_CONFLICT')`. | **FIXED** |

## 2. 30-File Classification & Selective Disposition (`T007`)

| # | Dot PR `#1215` Path | Diff | Classification | Anti 2 Disposition |
| ---: | --- | ---: | --- | --- |
| 1 | `backend/src/knowledge/v3Release/v3Runtime.js` | +49/-4 | `Required` | **PRESERVED + FIXED (`P15-ARCH-05`)** |
| 2 | `backend/src/knowledge/semantics/formationsV3/chartFacts.js` | +9/-1 | `Required` | **PRESERVED** (`PALACE_FUNCTION_ORDER` ring check) |
| 3 | `backend/src/knowledge/semantics/formationsV3/evaluate.js` | +4/-2 | `Required` | **PRESERVED** (`side.result.intrinsicResult` Rule E fix) |
| 4 | `backend/private/formationsV3Ext/evaluateExt.js` | +4/-2 | `Required` | **PRESERVED** (mirrored V3Ext Rule E fix) |
| 5 | `backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js` | +5/-0 | `Required` | **PRESERVED** (`one_per_palace` physical branch distinctness) |
| 6 | `backend/test/formationsV3Boundary.test.mjs` | +114/-0 | `Required` | **PRESERVED + FIXED (`P15-ARCH-05`)** |
| 7 | `backend/test/formationsV3Peers.test.mjs` | +61/-0 | `Required` | **PRESERVED** |
| 8 | `backend/test/v3PreparedCastBinding.test.mjs` | +164/-0 | `Required` | **PRESERVED + REGISTERED (`P15-ARCH-01`)** |
| 9 | `backend/test/phase15TetCoverageReducer.test.mjs` | +134/-0 | `Risky` | **DROPPED (`P15-ARCH-01/04`)** |
| 10 | `scripts/evaluation/phase13EvalWorker.mjs` | +7/-2 | `Useful` | **PRESERVED** (`warmSucceeded`/`readinessStatus`/`bootDiagnostics`) |
| 11 | `scripts/evaluation/phase15TetCoverage.mjs` | +120/-0 | `Redundant` | **DROPPED (`P15-ARCH-04`)** |
| 12 | `scripts/evaluation/phase15TetCoverageReducer.mjs` | +226/-0 | `Redundant` | **DROPPED (`P15-ARCH-04`)** |
| 13 | `docs/planning/PHASE_15_MASTER_IMPLEMENTATION_PLAN.md` | +806/-0 | `Superseded` | **UPGRADED TO V4 (`157` tasks; all `57` Dot tasks preserved)** |
| 14 | `docs/planning/phase15/HANDOFF.md` | +32/-0 | `Superseded` | **DROPPED** (self-marked superseded by Dot) |
| 15 | `docs/planning/phase15/coverage-baseline.aggregate.json` | +2881/-0 | `Redundant` | **DROPPED (`P15-ARCH-03`)** |
| 16 | `docs/planning/phase15/coverage-top50-probe.aggregate.json` | +3807/-0 | `Redundant` | **DROPPED (`P15-ARCH-03`)** |
| 17 | `docs/planning/phase15/tet-matched-vector-comparison.aggregate.json` | +677/-0 | `Redundant` | **DROPPED (`P15-ARCH-03`)** |
| 18–20 | `tet-comparison.md`, `coverage-evidence.md`, `female-multipalace.md` | +314/-0 | `Superseded` | **CONSOLIDATED** into Anti 2 `867e8933` dossiers |
| 21–24 | `runtime-prepared-cast-binding.md`, `formation-interactions.md`, `continuation-coverage.md`, `continuation-engineering.md` | +297/-0 | `Useful` | **CONSOLIDATED** with `867e8933` reconciliation |
| 25–29 | `major-combinations.md`, `source-adjudication.md`, `continuation-sources.md`, `continuation-adjudication.md`, `continuation-authoring.md` | +350/-0 | `Requires independent verification` | **INDEPENDENTLY VERIFIED & CORRECTED** (incl. Ming `W1 v2_f0049 L c8` on `J3:333`) |
| 30 | `docs/planning/phase15/continuation-inactive-drafts.json` | +916/-0 | `Requires independent verification` | **AUDITED (`28/28`) & REFINED** in `phase15-inactive-knowledge-packages.v1.json` |

## 3. Simplification Summary & Recommendation for Dot PR `#1215`

- **Net Over-Engineering Removed:** **`-7,845` lines** (`-7,365L` stale `.aggregate.json` + `-480L` duplicate Tết CLI/reducer/test) while preserving `100%` of Dot's `4` genuine engine/formation correctness fixes, `1` worker readiness enhancement, `3` targeted test suites, and `28` researched draft leads (with full Dot attribution).
- **Recommendation for Original PR `#1215`:** Keep PR `#1215` open and untouched until Owner reviews Anti 2's Draft PR (`#1218`); once Owner approves Anti 2's PR, PR `#1215` can be superseded by Owner without losing any engineering fix or provenance.
