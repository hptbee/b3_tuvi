# Sprint F verification and release handoff

Sprint F establishes infrastructure only. No live registered review, report, release
permission or publication was created. Merge the slices in order: [F1 #228](https://github.com/hptbee/b3_tuvi/pull/228),
[F2 #229](https://github.com/hptbee/b3_tuvi/pull/229), [F3 #230](https://github.com/hptbee/b3_tuvi/pull/230).
Rebase and retarget stacked PRs after their dependency merges (especially after a squash merge); no automatic merge is enabled.

Baseline: `878d8d28072aaa3bbc6190150a237839df0885f2` (includes research-only #226).
Code commits: F1 `4b0cda2f50464ef6131b360a028a127e3ed8f67a`,
F2 `a85afd7e953f1bc368d7e9a26703c7d4de68417d`, F3
`525906feaa07bd409aebdd6bf2a2d792d60eba14`. The additive backend boundary-test
follow-up is F2 `dd80ceb`; cumulative tested head is
`de8ca7ea0df60aa86cd8c18b88c2ac4110f94552` (merges the boundary-test follow-up
and F2 packaging-contract follow-up `ecf53a7` into F3).
Frontend coverage ran at `525906f`; later changes affect only backend tests.
Final backend tests use the cumulative head; this handoff is documentation added afterward. These are local Linux
results, not GitHub CI or Windows results. Integrity/build checks were repeated at
the final cumulative head. Shared research/tool tests ran while preparing F3; their
read-only snapshot case was rerun after branch restructuring. Subsequent changes
affect only backend boundary/packaging tests and this handoff. The completed backend
log survived a workspace reconnect; coverage-floor validation was independently
rerun successfully afterward.

## Identity and current permission

Family: `v3-interpretation-units`; packet/content/artifact contracts:
`b3.v3-publication-packet/1`, `b3.v3-publication-content/1`, `b3.v3-release/1`.
Original identity: `P2:tham_lang:phuc_duc:2`; reversible canonical token:
`v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI`.
Content digest: `f3bf3757c36c71177fbd1beffa4f08765afa95b034e8ab42e6f9834c87831dc1`.
Definition/source revision: `1e9cacedb12d34c63a2699390c4ac4ff977f9b0e451db06a628f432302b64ca7`.
Editorial version: `92a7bf4a18b902e3dac64992cded796442bce64cd58e2d3df34b02c2a7e3e001`.
The exact source clause/anchors/cohost/conditions/exclusions/polarity/conventions,
P2 source lineage and declared P1 relations are bound separately from the versioned
Vietnamese text and sentence/source mappings. All meaningful served text and
disclosures contribute to the editorial/content identity. A text revision preserves
the definition and requires a fresh digest-bound registered review.

The shared policy/3 evaluator reports one released general Tử Vi, thirteen withheld
main stars, twelve withheld supporting stars, 161 withheld contextual entries and
one withheld V3 candidate (`AI_NO_DECISION`). Nothing reuses the same-line CSI
clause, general Tham Lang or general Tử Vi permission. Source authenticity and
rights remain UNRESOLVED; hash integrity is not authentication or rights clearance.

## Verification

Commands ran from the repository root unless a working directory is shown.

| Check | Result |
| --- | --- |
| `TEST_JOBS=auto npm run test:ci --prefix backend` | PASS: 215 files (170 unit / 45 integration), 671.97 s; coverage lines 97.34%, branches 92.21%, functions 97.84%; floor PASS |
| `npm run test:ci` (frontend) | 63 files / 1,139 tests PASS, 177.40 s; statements/lines 98.36%, branches 92.75%, functions 95.05% |
| New governance + public gateway tests | 10 PASS; isolated RELEASED/rejected/revised fixtures only |
| New frontend mapper/hook/actual public HTTP panel tests | 7 PASS; full suite also covers the updated contextual/private-preview mocks |
| Research, citation planner and shared release-tool tests (command below) | All 126 cases verified: 125 passed in the initial combined run (207.06 s), the read-only snapshot case passed after tree stabilization (57.86 s) |
| `RESEARCH_CI_BASE=878d8d28072aaa3bbc6190150a237839df0885f2 node scripts/research/validate-research.mjs` | PASS: 2,456 frozen files, zero problems |
| `node scripts/research/freeze-research.mjs --check` | PASS: zero additions or changed existing files |
| `RESEARCH_CI_BASE=878d8d28072aaa3bbc6190150a237839df0885f2 node scripts/release/check-star-ledger.mjs` | PASS: all four families, base-anchored |
| `node backend/scripts/buildStarRelease.mjs --check` | PASS: 1 released / 13 withheld main; 12 withheld supporting |
| `node backend/scripts/buildContextualRelease.mjs --check` | PASS: 0 released / 161 withheld |
| `node backend/scripts/buildV3Release.mjs --check` | PASS: pilot WITHHELD / AI_NO_DECISION |
| `node scripts/release/prepare-ai-review.mjs --library v3 --star v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI --dry-run` | PASS: integrity/regression true, AI verification false; no writes/review |
| `npm run lint --prefix frontend` | PASS |
| `node --test .github/scripts/ci-scope.test.mjs .github/scripts/ci-workflow.test.mjs .github/scripts/ci-gate.test.mjs` | 47 PASS, 0.80 s |
| Production graph/transport checks (commands below) | 7 PASS: graph/security 6 (4.17 s), actual local proxy/provider 1 (15.11 s) |
| Backend Docker build and nonroot read-only probes | PASS; actual normal CMD/SQLite startup, health, WITHHELD, no-store, private404, no writable code |
| `npm run docs:links`; `git diff --check` | PASS: 1,107 Markdown files scanned; no whitespace errors |

Research/tool command:

```sh
node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs scripts/research/citation-remediation/planner.test.mjs scripts/research/citation-remediation/plan.integration.test.mjs scripts/release/check-star-ledger.test.mjs scripts/release/ai-review-tools.test.mjs
node --test --test-name-pattern='full live dry-run validates V3 and changes no tracked file' scripts/research/citation-remediation/plan.integration.test.mjs
```

Production checks:

```sh
node --test frontend/scripts/v3-preview-security.mjs
node --test frontend/scripts/v3-real-transport.mjs
```

Backend image command (managed daemon selectors cleared, inherited registry/proxy
configuration preserved):

```sh
env -u DOCKER_HOST -u DOCKER_CONTEXT -u DOCKER_TLS -u DOCKER_TLS_VERIFY -u DOCKER_CERT_PATH BUILDX_CONFIG=/tmp/b3-f-buildx docker --host=unix:///var/run/docker.sock build --secret id=proxy_ca,src="$CODEX_PROXY_CERT" -f deploy/backend.Dockerfile -t b3-sprint-f-backend:local .
```

Image: `sha256:a6e518cbbb58c14b4ac158caa4180ae16523335ebe2e9f8680501812fe48d178`.
Probes used `docker run --rm --read-only --tmpfs /tmp` for module/HTTP checks and
normal `CMD` startup with an ephemeral container and no published host port. The
image runs as UID 1000, reads canonical inputs, rejects code writes, and omits old
family ledgers, tests, private bundles and research builders. No deployment or image
publication occurred. The optional CA secret is mounted only during npm install;
TLS verification remains enabled and the CA does not enter image layers.

Earlier attempts are not reported as passes: backend runs exposed the private
profile import and old architecture/packaging assertions; the import was removed
and assertions were replaced with exact governed boundaries and bypass controls.
The first frontend run failed two outdated endpoint mocks, corrected without
changing their behavior assertions. The read-only planner initially overlapped
branch restructuring; its stable-tree rerun passed. A preview transport probe hit
its unchanged startup limit during concurrent checks; its later rerun passed.
No timeout, regression threshold, source rule or release gate was weakened.


## Independent review and resolved findings

Independent engineering/security reviews covered the governance, gateway and
presentation slices and the final cumulative import/packaging changes. Final review
reported no unresolved HIGH, MEDIUM or LOW findings. Independently executed checks:
10 governance/gateway tests, 7 frontend mapper/hook/actual HTTP component tests,
38 CI scope/workflow tests and 84 import-isolation/quality/policy tests. A follow-up
review inspected the final mock/CI changes. These engineering reviews are not
registered publication reviews and establish no source-authenticity decision.

Resolved findings: family-specific ledger instructions; public text rejecting raw
paths/private IDs; Docker input whitelist and nonroot readability; extraction of
the unchanged pure text detector so the public graph cannot import the legacy
candidate profile. Candidate-profile isolation remains intact. The old blanket prohibition on all
V3 public evaluation was replaced with an exact nine-module dependency closure
through the governed gateway only. Private diagnostics/preview/P3/P4/P5 remain
forbidden, and a scratch mutation proves a direct evaluator bypass is detected.
The same-drive scratch directory avoids cross-drive Windows import ambiguity.
Packaging contracts now pin the exact eleven additional V3 COPY inputs while
retaining all older general/supporting/contextual packet and ledger exclusions,
private-bundle/tool exclusions and broad-COPY guards. Independent follow-up
packaging review passed four tests without findings.
The policy import check also forbids legacy profile dependencies. The original detector constants
and matching functions were independently compared byte-for-byte.

## Exact next release steps

1. Merge/retarget the three code PRs in dependency order and complete their GitHub
   checks. Rebuild the current private bundle with the existing preparation tool;
   inspect source lineage, all Vietnamese fields and the unresolved SCOPE-1 notice.
   Read-only dry-run is bundle-ready; the ignored bundle is not a public artifact.
2. Separately authorize a real independent registered default-tier review. Use the
   actual reviewer run and truthful session/API provenance; the #222 research
   assessment is not such a review. No reviewer output is supplied by this sprint.
3. Record the actual result through `record-ai-review.mjs --library v3`. On rejection,
   retain history and propose an immutable text revision with the exact rejected
   base digest, registered motivating report and complete new sentence/source
   mappings; synchronize and obtain a fresh review. Do not overwrite frozen P2/P6
   inputs or import another unit's approval.
4. Only once the canonical policy evaluator permits the exact current digest,
   explicitly synchronize/build/check the family artifact through the established
   tools. Publication is not inferred from APPLIES, an engineering review or UI state.
5. Deploy consistent server-only source/reviewer/ledger/report/artifact inputs and
   restart the read-only deploy snapshot. Verify the actual authoritative chart and
   selected star/palace response, source qualifications, no-store and public isolation.

The initial public adapter supports this convention-free APPLIES pilot only.
CONTESTED and convention-dependent presentation require separately approved typed
contracts and independently reviewed disclosures; no unreleased peer may be quoted.
SCOPE-1 remains unresolved and disclosed without choosing REPLACE or ADD. There is
no public P4/P5 dossier release, overall score, whole-chart prediction or P7 runtime.
