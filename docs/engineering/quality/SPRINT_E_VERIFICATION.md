# Sprint E verification

Baseline: `530994c35e74dcaec4709ac518e539fcd2c4f384`.
Initial baseline: `d8fda03b855be82c8c3a26a8f04d895550905121`.
Backend implementation: `f9ab4c1bc140d33736df575597420fd791df1516`;
backend handoff: `8743761`.
Preview implementation: `2ed2490107cd5e069cea812d7134d71ffef6b263`.
The checks below ran against the identical runtime/test contents subsequently
committed at those revisions. This final verification document adds no runtime
change. Local Linux / Node 24.19.0; no GitHub CI or Windows pass is claimed.

## Runtime and integration

| Command / working directory | Result | Wall time |
| --- | --- | ---: |
| `TEST_JOBS=auto npm run test:ci` / backend | PASS: all 213 registered files (169 unit, 44 integration), 1,470 reported node:test cases plus plain assertion suites; coverage floor passes: 97.31% lines, 92.33% branches | 668.40 s |
| `npm run test:ci` / frontend | PASS: 60 files, 1,132 tests; coverage: 98.32% lines, 92.81% branches | 201.67 s |
| `node --test scripts/v3-preview-security.mjs scripts/v3-real-transport.mjs` / frontend | PASS: 7/7, including actual chart provider → Vite proxy → authenticated evaluator, ordinary-dev denial and production builds in both modes | 20.21 s |
| `npm run lint` / frontend | PASS | — |

The canonical backend run includes all seven new whole-chart dossier tests and
two whole-chart HTTP/source-metadata tests. The final real HTTP test passes in
21.47 seconds, including host startup and mutation attacks; source-only metadata
pin reproduction passes in 17.53 seconds under coverage. Transport deadlines and
caps were not loosened. Heavy backend and frontend suites ran sequentially.

The new real UI test passes in 18.99 seconds including setup: actual whole chart →
Phu Thê → Tử Vi → palace → overview, then the independently specified F02 input.
It verifies 119 rendered unit identities, favourable/adverse groups, both contested
sides, NO_UNIT/VCD gaps and cross-chart isolation. Existing twelve-palace, star,
calendar, reducer, hook, public-release and component tests are reused. There is
no new browser E2E suite: the changed contracts are covered by real HTTP/proxy and
component tests, with no remaining browser-specific risk identified.

## Canonical source, governance and documentation checks

All commands here run from the repository root unless noted.

| Command | Result |
| --- | --- |
| `node scripts/research/validate-research.mjs --base 530994c` | PASS, zero problems; 2.43 s |
| `node scripts/research/freeze-research.mjs --check` | PASS, zero additions/changed existing; 0.40 s |
| `node scripts/release/check-star-ledger.mjs --base 530994c` | PASS; 2.20 s |
| `node backend/scripts/buildStarRelease.mjs --check` | PASS; 1 existing main-star release, 13 main/12 supporting withheld; 1.00 s |
| `node backend/scripts/buildContextualRelease.mjs --check` | PASS; 0 released, 161 withheld; 1.08 s |
| `node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs` | Initial 78/79: one stalled nested freeze subprocess was terminated after its identical fixture command passed separately in 0.26 s. See successful affected-file replay below. The other two files passed their 29 assertions. |
| `node --test scripts/research/validate-research.test.mjs` | Successful affected-file replay: 50/50; 103.16 s. All 79 distinct shared research assertions passed across these runs; the initial combined run is not described as passing. |
| `node --test scripts/research/citation-remediation/planner.test.mjs scripts/research/citation-remediation/plan.integration.test.mjs` | PASS: 22/22; 48.43 s |
| `node --test scripts/release/check-star-ledger.test.mjs scripts/release/ai-review-tools.test.mjs` | PASS: 24/24; 29.75 s |
| `node --test .github/scripts/ci-scope.test.mjs .github/scripts/ci-gate.test.mjs .github/scripts/ci-workflow.test.mjs .github/scripts/browser-test-scope.test.mjs` | PASS: 45/45 after rerun with subprocess permissions; restricted first attempt could not spawn Git |
| `node --test backend/test/fixtureClasses.test.mjs` | PASS: 1/1; also covered by canonical backend runner |
| `node --test scripts/check-doc-links.test.mjs` and `node scripts/check-doc-links.mjs` | PASS; link scan repeated after final documentation |
| `git diff --check` and staged whitespace check | PASS |

The stalled subprocess required no test, timeout, source or policy alteration.
The original combined failure and replay are retained here rather than hidden.
No private review packet, full source transcription or generated DTO is committed.

## Independent review and limitations

Independent E1 review found no HIGH/MEDIUM after correcting a LOW label issue:
generic runtime meaning holds now remain separate from historical Ref001 labels.
Independent E3 general/security/performance and cumulative interface review found
one confirmed MEDIUM class, S01: nested schemas and relationship/preparation
metadata could be altered while retaining aggregate counts. Isolated fixes add
closed reason/C001/formation schemas, complete source cross-reference and
peer/dispute bindings, per-unit disposition pins and adversarial regressions.
Fresh full-source and cross-task review reports no remaining HIGH/MEDIUM/LOW.
It independently checked 531 source-node bindings; syntax/whitespace checks pass.
The final canonical HTTP and frontend runs verify the fixed runtime behavior.

These are engineering checks, not source authentication, rights clearance,
registered editorial approval or complete independent natal F-01 verification.
F02/F03 and #218 cover their declared subsets only. The four missing P5 meaning
groups, six non-executable candidates, D-1/D-2/D-3 source/school decisions and
D-4/D-5 method/borrowing holds remain visible. No publication or temporal P7
runtime is enabled. See the [backend handoff](../INTERPRETATION_E_WHOLE_CHART.md)
and [private-preview handoff](../INTERPRETATION_E_PRIVATE_PREVIEW.md).
