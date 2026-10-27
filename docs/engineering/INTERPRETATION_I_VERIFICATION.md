# Sprint I verification and handoff

Baseline main: `f1dcc3f06a72136f22c5dd73f13643830f44c32a` (#227–#230 merged).
PRs: [I1 #232](https://github.com/hptbee/b3_tuvi/pull/232), then
[I2 #233](https://github.com/hptbee/b3_tuvi/pull/233). No automatic merge or deployment.
Rebase/retarget the dependent PR after its base merges, especially after a squash.

Implementation commits:

- I1 contract and predicates: `f0582bbddde58729897fd7d18e8c644a14237409`.
- I2 private dossier/wire: `5dab6d2128eef37fb8c667366b2575bc9cd53285`.
- I2 private UI/strict mapper/security: `f4590e48df377a828fa6d996d45bf6857619f7df`.

Full local runtime/UI regressions use the last code tree; this final handoff adds
only documentation and security-probe vectors afterward. Local Linux/Node24
results do not certify hosted CI, Windows or a real browser matrix.

## Contract adoption and scope

[AM-H-FACT/1](../tuvi/INTERPRETATION_NATAL_RELATION_CONTRACT_V1.md) is a reviewed,
versioned additive contract implemented by I1; canonical deployment adoption awaits
merge. No unresolved named owner D-decision was selected for these five narrow
predicates. The original full-file-pinned domain contract and all frozen research
remain unchanged. The separate addendum is itself pinned during preparation.

Exactly **five** new source-bound `/4` identities are executable privately:
H-MC-01/02/03 and H-HOUR-01/02. They are five branches from **two governing passages**,
not five independently discovered classical sources. Raw research envelopes and
zero-execution historical counts stay unchanged. H-BODY-01/02 are not adopted.
Calculated facts, source-specific relations, InterpretationUnits and P5 sections
citing those units stay separate. Existing intrinsic/Rule E/status machinery is
reused; no stored research MATCH is copied into runtime applicability.

## Actual independent-fixture acceptance

A = APPLIES; DNA = DOES_NOT_APPLY. These actual per-chart results were recomputed
through strict prepared handles and the existing evaluator and checked against all45
frozen #227 source-derived expected cells. These are independently covered natal
subsets, not complete expert-verified golden charts or life-outcome validation.

| Fixture | H-MC-01 | H-MC-02 | H-MC-03 | H-HOUR-01 | H-HOUR-02 |
| --- | --- | --- | --- | --- | --- |
| REF001 | DNA | DNA | A | DNA | A |
| F02-F03-PT | A | DNA | DNA | DNA | A |
| KV-FLANK | DNA | A | DNA | DNA | A |
| KV-OPPOSITE | DNA | DNA | DNA | A | DNA |
| CANH-PROFILE | DNA | A | DNA | A | DNA |
| KV-GONG-CONTRAST | A | DNA | DNA | A | DNA |
| NHAM-THAN | DNA | DNA | A | A | DNA |
| FEMALE-HL | A | DNA | DNA | A | DNA |
| NHAM-FEMALE | DNA | DNA | A | A | DNA |

The required five positive/negative examples all pass. Missing required facts yield
NOT_EVALUABLE; wrong source/profile/identity/origin or attribution fails preparation
or strict presentation. A complete false condition remains DOES_NOT_APPLY.
Unspecified SAME/OVERCOME_BY meanings remain explicit NO_UNIT/UNRESOLVED gaps.
Synthetic controls cover144 source-class pairs, reversed predicates, source/hash/
node corruption, missing facts and stale calculation provenance. The expected
matrix comes from research, not the evaluator under test.

## Ref001 evidence delta and unchanged libraries

The original119 P2 dictionary, all twelve P4 dossiers and P3 results compare
identically to the existing builder. P2 evaluates once; the five natal handles
are evaluated separately. Original P2 statuses remain8 APPLIES,6
APPLIES_UNDER_CONVENTION,2 CONTESTED,19 UNRESOLVED,26 NOT_EVALUABLE,54
DOES_NOT_APPLY and4 EXCLUDED. The new five add2 APPLIES and3 DOES_NOT_APPLY;
these are separate evidence counts, with no polarity balance or overall verdict.

Only P5-G-CUC changes to PARTIAL_SOURCE_COVERAGE for the three T1 branches.
SAME and OVERCOME_BY still have no source-bound interpretation. P5-G-THAN,
P5-G-YIN and P5-G-LORD retain NO_UNIT. Hour/Mệnh classes do not clear the separate
year/sex gap; the original six P5 candidates stay non-executable, including the
unresolved Ming transcription variant. Body scope/rescue, lord meanings, tight/
loose meanings and D-4/D-5 synthesis/borrowing decisions remain outside adoption.
Tài Bạch and Huynh Đệ retain their existing VCD/borrowing holds.

## Internal UI and public boundary

Actual authenticated HTTP → strict version2 mapper → existing whole-chart inspector
was exercised for Ref001 and F02. Five separate natal articles show attributed
Vietnamese/original meaning, exact conditions/exclusions, source/profile identity,
calculation facts, actual relations, limitations and missing meanings. The existing
119 articles and chart→palace→star navigation remain intact. Committed revision,
server recast/input hash/profile, loopback bearer and stale-selection guards remain.

The new section uses bounded standard gzip/base64 to preserve complete source
content within the unchanged256KiB total response limit:32KiB decoded,8KiB compressed,
2s client-decode deadline. Ref001's probe response is260,919 bytes; all nine fixtures
fit with maximum128-character chart identities. Source fingerprints/proof references
are validated before display. Unsupported native gzip support fails closed.

Production graph checks exclude the private modules/identities in both build modes;
ordinary development blocks private source URLs. The public gateway rejects H-unit
requests, private packet paths and client profile/permission toggles. These identities
have no public family registration or publication review. Existing canonical states:
1 general Tử Vi released;13 main stars,12 supporting stars,161 contextual records and
the P6 V3 pilot withheld. Pilot digest remains
`f3bf3757c36c71177fbd1beffa4f08765afa95b034e8ab42e6f9834c87831dc1`.
No ledger, reviewer registry/report, publication decision, frozen packet or P7
calculation changed. Source authentication/rights remain UNRESOLVED.

## Executed local checks

Commands below use code tree `f4590e4` (or its identical working code immediately
before that commit); focused I1 checks also ran at `f0582bb`.

| Command / check | Result |
| --- | --- |
| `TEST_JOBS=auto npm run test:ci` (backend) | PASS:217 files (172 unit /45 integration),794.40s; coverage floors97.36% lines/92.09% branches (functions97.88%) |
| `npm run test:ci` (frontend) | PASS:64 files/1,143 tests,178.05s; coverage98.4% lines/92.26% branches/94.97% functions |
| `node backend/test/interpretationV3NatalRelations.test.mjs` | 6 PASS:45 independent source cells/144 synthetic pairs and preparation controls |
| `node backend/test/interpretationV3NatalDossier.test.mjs` | 3 PASS:119/12/P3 equivalence, all9 fixtures/wire caps, missing/source/stale mutations |
| `node backend/test/interpretationV3WholeChart.test.mjs` | Existing7 PASS with exact partial-gap expectations |
| `node backend/test/interpretationV3ChartPreview.test.mjs` | 3 PASS:source-only metadata pins and actual authenticated HTTP/mutations, including inconsistent year indices |
| `node backend/test/v3PublicGateway.test.mjs` | 5 PASS, including new H-unit/private-packet negative probes |
| `npx vitest run src/preview/natalEvidence.test.js src/preview/RealV3ChartInspector.integration.test.jsx` (frontend) | 5 PASS:codec4 +actual authenticated UI1 |
| `node --test docs/knowledge/research/v3-p5-domain-completeness/validate.test.mjs` | 47 PASS:source packet stays unchanged/research-only |
| Research/planner/release-tool command below | 126 PASS,277.83s |
| `RESEARCH_CI_BASE=f1dcc3f06a72136f22c5dd73f13643830f44c32a node scripts/research/validate-research.mjs` | PASS:2,492 frozen files,zero problems |
| `node scripts/research/freeze-research.mjs --check` | PASS:zero additions/changed existing files |
| `RESEARCH_CI_BASE=f1dcc3f06a72136f22c5dd73f13643830f44c32a node scripts/release/check-star-ledger.mjs` | PASS:base-anchored four-family governance |
| `node backend/scripts/buildStarRelease.mjs --check` | PASS:existing1/13 main and12 supporting release states unchanged |
| `node backend/scripts/buildContextualRelease.mjs --check` | PASS:all161 withheld |
| `node backend/scripts/buildV3Release.mjs --check` | PASS:pilot WITHHELD/AI_NO_DECISION,digest unchanged |
| `npm run lint --prefix frontend`; `npm run build --prefix frontend` | PASS |
| `node --test .github/scripts/ci-scope.test.mjs .github/scripts/ci-workflow.test.mjs .github/scripts/ci-gate.test.mjs` | 47 PASS |
| `node --test frontend/scripts/v3-preview-security.mjs` | 6 PASS,4.66s; includes the three new private source URLs and both production graph modes |
| `node --test frontend/scripts/v3-real-transport.mjs` | 1 PASS,14.39s:actual local proxy/provider/evaluator and auth/origin/body limits |
| `npm run docs:links`; `git diff --check` | PASS:documentation checker tests and1,120 Markdown files scanned; whitespace clean |

```sh
node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs scripts/research/citation-remediation/planner.test.mjs scripts/research/citation-remediation/plan.integration.test.mjs scripts/release/check-star-ledger.test.mjs scripts/release/ai-review-tools.test.mjs
```

No new browser E2E suite: focused Web Streams controls, actual HTTP/component
integration and production graph/source-denial checks cover the changed boundaries.
Unsupported native decompression explicitly fails closed; no legacy-browser claim
or complete historical/leap-calendar golden is made. No Docker packaging input
changes were needed: the private source loader stays out of the public graph, and
the pure helper's local schema/pins live under the existing backend/src copy.

## Independent review

Contract inspection found no named owner blocker for the five source-specific
branches. Independent I1 contract/code review, I2 dossier/wire review and security
review reported no HIGH/MEDIUM findings. The initial I3 engineering review confirmed
MEDIUM I3-R001: contradictory natal year-index provenance was accepted despite
same-chart existing facts. An isolated fixer added equality checks against both
stem facts and both branch facts, plus six altered/null/missing-index actual-wire
mutations. Fresh full implementation/cross-cut review independently verified baseline
ready and both original tamper reproductions invalid_response. No unresolved HIGH,
MEDIUM or LOW findings remain. These are engineering reviews, not registered
publication/editorial review, expert validation or source authentication.

## Hosted CI and remaining handoff

Hosted CI: UNVERIFIED. The connected GitHub queries for #232's exact commit return
no observable workflow runs or status checks; a direct check-run API request is
forbidden in this environment. No hosted pass, Windows pass or CI failure is inferred
from those observations. #233 is a dependent draft; the workflow targets main and
requires rebase/retargeting after #232 merges. Local passes above remain distinct
from hosted CI. Owner must inspect/complete the actual GitHub checks before merging.

After merge, use the existing explicit authenticated local-preview workflow to
inspect the five source-bound units. No additional named owner decision is needed
for this narrow cohort; do not activate H-BODY or owner-dependent synthesis rules.
Domain research should continue separately on body scope/rescue, missing same/
reverse-element meanings, year/sex and lord meanings, and the Ming variant.
Any future public release of these five requires its own canonical publication
identity/digest and registered editorial review; neither a private APPLIES result
nor this engineering review grants it. No automatic merge, review execution,
publication, public synthesis or P7 runtime is part of this sprint.
