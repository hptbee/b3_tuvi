# Chart engine and contextual matching quality V1

Base: `f20bad3aac1f15ad3970845df25c196672d3692c` (main, #195).
Branch: `codex/chart-engine-context-quality`, isolated worktree. Discovery found
Claude's active editorial-revision PR #193; its review reports, revisions, ledgers,
release artifacts and implementation are outside this change. No runtime or
traditional content is changed; no new traditional rule or golden chart is asserted.

## Audit: reuse versus genuine gaps

| Risk | Existing evidence reused | Decision |
| --- | --- | --- |
| Solar/lunar limits, leap months, century boundaries | `b3Calendar.test.mjs`, `b3CalendarOracle.test.mjs`, `calendarUtc7Oracle.test.mjs`, `calendarBoundaryExtensionV1.test.mjs`, `calculationAudit.test.mjs` A8/A9 | Already covers all supported civil days, override/uncertain-span edges, DE441/published references and 400-year legacy continuity. Do not add another calendar sweep. |
| Tý hours / leap-month day 15 | `calendarConventions.test.mjs` tests1–3, `engine.test.mjs`, `placement.tables.test.mjs` | Already pins entered-date behavior at 23/0 versus 22/1 and leap-month 14/15/16, including month 12 wrapping. Reuse current-school conventions, not a new classical claim. |
| Twelve palace identities and geometry | `palaceRelation.test.mjs`, calculation audit A1/A6, `normalizeChart.test.mjs`, `conditionalOperators.test.mjs` | Literal12-branch relationship table, symmetry, independent counting and normalization/operand tests already present. No duplicate relation table. |
| Major placement / brightness | Calculation audit A2 (all 5 Cục ×30 days), `brightnessProfiles.test.mjs`, `domainCandidateOracle.test.mjs` | Independent rule/source-comparative oracles and profile/fail-closed checks already present. Existing engine brightness remains a convention, not authenticated classical truth. |
| Configured-school Tứ Hóa | Calculation audit A3 (all 60 years), `contextualLeaves.test.mjs` all stems ×slots ×capable stars, `calendarConventions.test.mjs` school wiring | Already covers engine placement and explicit school disagreement → UNRESOLVED. No new mapping and no implicit choice of tradition. |
| MATCH / NO_MATCH / UNRESOLVED composition | Candidate/condition/contextual leaves/resolver/golden suites plus `semanticReliabilityV1.test.mjs` | Existing bounded grammar and Kleene tests retained. Add coverage only at the Rule E public-applicability boundary. |
| Conflicting contextual readings / Rule E | `contextualRelease.test.mjs` differential test and its relation symmetry check | **Oracle gap:** expected related peers are selected using production `related()`. This can couple the expected result to the same relationship implementation. Add independent, isolated relationship cases with literal contract expectations. |
| Determinism | `independentProperties.test.mjs` (1,600 charts, input/school freezing, repeated outputs), existing profile byte identity and calendar fresh-result checks | Add entry-order semantic invariance and calculation A→B→A/caller-output ownership, which the inspected tests do not explicitly exercise. |

## Focused additions

`contextualPeerContract.test.mjs` has 8 tests covering 44 bounded scenarios:

- Five isolated peer relationships (opposite valence, same group, same scope,
  outgoing dispute, incoming dispute), each with MATCH, NO_MATCH, UNRESOLVED,
  EXCLUDED and unresolved exclusion. The peer has no released artifact item and
  is disabled by default; it must still participate as-if-enabled in Rule E.
- Seven negative controls: no peer/self, unrelated same-context entries, mixed
  valence, different group, no named dispute, and applicable peers in other
  star/palace contexts. The six peer controls are asserted to actually MATCH,
  avoiding a vacuous nonblocking check on an absent peer.
- Six precedence tuples with two blocking peers, including an unresolved peer:
  strict minimum beats both; a tie, missing integer or one stronger peer blocks.
- All six permutations of three entry definitions: full internal resolver JSON
  stays identical, public applicability stays blocked and inputs remain unchanged.

The serving oracle is the literal contract in
[CONTEXTUAL_PUBLICATION_V1 §4.3](../../../tuvi/CONTEXTUAL_PUBLICATION_V1.md#43-what-a-chart-returns),
not `related()` or a generated expected chart. Runtime artifact data is a strictly
in-memory synthetic seam with test prose and digest validation; there is no review
report, ledger write, artifact file or grant. Profiles are validated before use.
Production release eligibility is independently tested by existing suites, not
claimed by this runtime-unit fixture.

Four parameterized cases added to `calculationAudit.test.mjs` check stateless
ownership across interleaved births and caller edits. They use valid bounded
lunar inputs around day 14/15, month/year edges, hour 1/12, both genders and leap
flags under the existing default school. Later calls cannot change an earlier
chart; editing returned palace/star arrays cannot affect the next identical
request. Equality here is a determinism property, not an independent placement
oracle or a traditional golden case.

Only one new ordinary-CI file is registered in `backend/scripts/runTests.mjs`.
The four calculation cases reuse an existing registered file. No framework,
dependency, production guard, assertion or coverage threshold is removed/loosened.
Fixture classes are documented in [TEST_FIXTURES](../../../engineering/TEST_FIXTURES.md).

## Mutation sensitivity

Seven opt-in definitions in `test/fixtures/contextualPeerMutants.mjs` reuse the
existing loader-based verification harness. They alter source in child-process
memory only; production files are never rewritten. Ordinary CI does not execute
these seven mutation subprocesses.

| Mutation | New detector outcome |
| --- | --- |
| Drop shared-group relationship | KILLED by assertion |
| Drop shared-scope relationship | KILLED by assertion |
| Ignore incoming dispute direction | KILLED by assertion |
| Ignore UNRESOLVED blocking peers | KILLED by assertion |
| Any one peer is enough for precedence | KILLED by assertion |
| Allow equal precedence | KILLED by assertion |
| Allow blocking across star/palace context | KILLED by assertion |

Baseline detector PASS, mutation application markers verified: 7 KILLED,
0 SURVIVED/INVALID/INCOMPLETE. This is sensitivity to seven selected plausible
regressions, not a universal mutation score. An optional comparison using the old
`contextualRelease.test.mjs` as detector exceeded the harness's 30-second unmutated
baseline limit: **INCOMPLETE**, not SURVIVED or KILLED. No claim that all seven
would escape every previous suite follows from this audit.

Reproduce from `backend/` (can take longer under coverage/concurrency):

```sh
node test/contextualPeerContract.test.mjs
node test/calculationAudit.test.mjs
node --input-type=module <<'JS'
import { mutationReport } from './scripts/verificationMutation.mjs';
import { contextualPeerMutants } from './test/fixtures/contextualPeerMutants.mjs';
const report = mutationReport(contextualPeerMutants);
console.log(JSON.stringify(report, null, 2));
if (report.results.some(r => r.outcome !== 'KILLED')) process.exitCode = 1;
JS
```

## Validation and review

All checks below ran against the proposed changes on the exact base above.
Times are local observations, not CI guarantees.

| Command (repository root unless noted) | Result | Observed time |
| --- | --- | --- |
| `cd backend && TEST_JOBS=auto npm run test:ci` | PASS, exit 0: 189 registered test files (149 unit, 40 integration), migration syntax check and coverage floor; 1,254 reported `node:test` cases across 64 summaries, plus standalone assertion scripts | 347.1 s wall, measured from log creation to last write |
| `node backend/test/contextualPeerContract.test.mjs` | 8/8 tests, 44 bounded scenarios | 0.645 s |
| `node backend/test/calculationAudit.test.mjs` | 15/15 tests; four added isolation bodies total about 2.4 ms | 1.352 s |
| Opt-in mutation command above | Baseline PASS; all 7 selected mutations KILLED by assertion | 8.912 s |
| `node backend/test/fixtureClasses.test.mjs` | PASS, each test catalogued exactly once | Included in complete run |
| `npm run docs:links:test` and `npm run docs:links` | PASS, checker regression cases and repository Markdown links | Not separately timed |
| `git diff --check` | PASS | Not separately timed |

Coverage floor reports **97.07% lines, 92.62% branches** for its configured
production scope. No coverage thresholds change. The clean full run includes
three serial performance test files, which do not print the parallel runner's
file headings; the 189 total comes from the registered lists, not heading counts.
An earlier full attempt failed the fixture catalog's duplicate-name check after
an extra catalog entry was added; the description was merged into its original
entry and the complete run above passed. No assertion was weakened.

The ordinary-CI increment is one small test process (8 tests) and four test bodies
in an existing process. The 8.9-second opt-in mutation run adds no ordinary-CI
cost. Runtime varies under instrumentation; no before/after suite speedup is
claimed. Local success is not a hosted GitHub Actions result.
Focused unit invocations use Node 24.19.0 in this workspace; hosted Node 22 is
separate evidence. No browser or frontend test is needed for test-only backend
changes. No new source authentication, real publication, editorial correctness,
rights clearance or expert verification follows from these engineering checks.

Self-review checks the current diff against the documented serving contract,
fixture reachability, independence of expected membership, negative-control
vacuity, bounded permutations, input ownership and CI registration. The applicable
peer controls were strengthened during review so that they MATCH in their own
contexts, rather than passing merely because absent. No separate-model review is
claimed. The PR is independently reviewable through literal assertions, documented
oracles, test registration and opt-in mutation reproduction.

**Actual bugs found/fixed:** none confirmed. This change strengthens regression
detection; it does not modify calculation or contextual matching behavior.

Remaining limits: historical brightness/source authenticity is unverified; existing
calendar references retain their recorded uncertainty/profile assumptions;
synthetic contextual definitions prove software applicability contracts, not the
truth of traditional interpretations. Different schools and unsupported operands
remain distinct or UNRESOLVED under existing policy. Human/editorial/release work
continues separately in Claude's PR.
