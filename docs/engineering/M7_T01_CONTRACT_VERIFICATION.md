# M7 T01 contract verification and engineering handoff

Baseline: `e225984a8cdf24267bfa3d58c8dce99cc7c482f0`, latest main at task start,
including merged #283, #287, #288, #289 and #298. No open PRs at initial inspection.
This is engineering verification, not contract adoption, source authentication,
editorial review or publication permission. T01 remains execution `NONE`,
interpretation `null`, method `NONE`, publication `WITHHELD`.

Authority: [OD-P7-T01-SCOPE-01](../planning/OD_P7_T01_SCOPE_DECISION.md) confirms
only `SCOPE_APPROVED_CONTRACT_PENDING`, not canonical adoption. Reviewer governance
remains `NOT_APPROVED` for GPT; registered Claude governance is unchanged.

## Evidence and implementation matrix

Classification describes current implementation separately from the new test-only
probe. A verified calculation or rejected mutation does not verify interpretation.
No production source file is changed by this PR.

| Contract requirement | Classification | Current implementation / exact reference | New verification / remaining gap |
| --- | --- | --- | --- |
| Natal chart identity and revision | IMPLEMENTED_AND_VERIFIED | `temporalContext.js:81–95`, `prepareTemporalNatal`: exact LOCAL_PROFILE, recast and chart digest | Real casts; changed chart, stale digest, wrong profile and replay rejection |
| Viewing lunar-year identity | IMPLEMENTED_AND_VERIFIED | `temporalClauseReadiness.js:14–19`; `temporalCanonicalProposal.js:72–82` | #287 already fixed branch-only S-U06; missing year withholds the required pointer and canonical binding operands. Readiness may retain natal-Mệnh diagnostic facts |
| Temporal calculation / research tuple | IMPLEMENTED_AND_VERIFIED | `temporalContext.js:105–111`; `temporalCanonicalProposal.js:67–69` | Exact technical labels only; foreign family/profile/period rejected; equal geometry is not identity |
| Source-family role mapping | OWNER_ADOPTION_REQUIRED | `temporalCanonicalProposal.js:46–49,73–77`; `temporalClauseContract.js:60–68` | Existing overloaded `sourceProfileId` retained. Proposed explicit roles tested only; E-6 / D-T01-4 |
| Required operands | IMPLEMENTED_AND_VERIFIED | `temporalCanonicalProposal.js:71–83`; `temporalContext.js:174–185` | Ordered pointer / physical natal Mệnh, integer TY_ZERO; null/unavailable and wrong-origin mutation controls |
| Calendar provenance and uncertainty | IMPLEMENTED_AND_VERIFIED | `temporalContext.js:148–160,182–185`; `temporalClauseReadiness.js:11–19` | Three uncertain natal dates, uncertain viewing-year fixture, missing timezone/year boundary; no formula changes |
| Source hashes and exact occurrences | IMPLEMENTED_AND_VERIFIED | `temporalCanonicalProposal.js:20–38`; `temporalClauseContract.js:21–43` | Existing source/span deletion and W1 repeated-occurrence tests reused, not reimplemented. New digest/span forgery controls retain all four source records |
| Missing / foreign / forged / stale binding | IMPLEMENTED_AND_VERIFIED | `temporalCanonicalProposal.js:86–90`, `validateTemporalCanonicalBinding` | Exact rederivation of /1 preserved; proposed fixture additionally verifies rehashed identity forgeries |
| Deterministic result identity | IMPLEMENTED_AND_VERIFIED for context; OWNER_ADOPTION_REQUIRED for result/operand revision | `temporalContext.js:135–147` hashes request, natal and evidence | Key-order invariance and same-branch 12-year replay. No active interpretation-result identity exists |
| Typed shape, bounded identity hashing, per-operand digest experiment | SAFE_TO_IMPLEMENT in tests only | New `backend/test/fixtures/t01ContractProbe.mjs` | Implemented, frozen and bounded; no runtime importers. E-6 still gated |
| Rejection statuses and convention registry | OWNER_ADOPTION_REQUIRED | /1 has no `REJECTED_REQUEST` / `REJECTED_BINDING` result axis; enum strings are schema-bounded but not registered | E-2 / E-5 differences explicitly tested, no /2 emitted |
| Operand alternative decisiveness | OWNER_ADOPTION_REQUIRED | #288 helpers are calculation-only, not attached to /1 | Four source-comparative alternatives in test fixture only; E-3b remains open |
| Tết / Lập Xuân window identity | OWNER_ADOPTION_REQUIRED | #288 `b3TetDate` supplies only a B3 calendar fact | No Lập Xuân calculation or AI-recalled date is introduced; E-4b still blocked |
| Canonical typed temporal predicate and Rule E | BLOCKED_BY_M3_M5 | `applicability.js:340–341` retains same-function-palace relation check; no temporal evaluator added | M3 Wave1 is merged, not complete temporal operand/overlap support. Declared temporal peers remain empty |

References above are under `backend/src/knowledge/semantics/interpretationV3/`.
The listed functions identify the relevant checks if subsequent additions shift
line numbers. The input binding is preparatory; AVAILABLE never means APPLIES.

## What is implemented here

The new probe is deliberately located under `backend/test/fixtures/`. It reuses
the existing committed-chart recast and /1 source checks, then constructs a
**test-only** identity envelope (`b3.test-only.t01-contract-probe/1`). It is not
`b3.temporal-canonical-binding/2` and is not accepted by any runtime registry,
transport or public endpoint. A static-import regression checks production source
has no reference to this helper.

The envelope contains explicit source-family/research/calculation roles, exact
source span hashes, canonical and prepared-definition digests, natal revision and
conventions, context/period/viewing lunar year, calendar provenance, profile
evidence digest and an explicitly test-only evaluator revision. Its deterministic
digest is repeated on both typed operands. The natal operand uses the proposed
natal calculation role rather than silently editing the frozen preparation.

Validation snapshots descriptor-safe plain data (4096 nodes, depth 20, 128 keys,
1024-character strings, 64 KiB total), then exactly rederives against the current
committed chart/request/source. Recomputing a forged digest does not authorize
different source, period, calendar or operand values. Replayed identities are
checked against the current request even when a year twelve years later has the
same pointer branch. There is no shared request cache or persisted birth input.
`validateT01Probe` verifies fixture identity, not proposed request admissibility:
an unregistered-convention request can produce a valid faithful fixture with
diagnostic keys. Rejection statuses are a separate synthetic table, not end-to-end
enforcement. Branch/year expectations are independently specified; chart casting
and /1 binding rederivation intentionally use the existing runtime, not a claimed
independent natal or binding implementation.

The canonical digests remain unchanged:

| Identity | SHA-256 |
| --- | --- |
| Canonical proposal | `ac68227f898c03a6e73c7c36e349452959f443a326b58f5685dce7bc808c20e9` |
| Prepared definition | `fb9bf287737c3600265adf992b491cf8027b5cf6d56e22a95beae25788ec0d6e` |
| Evidence revision | `d356d38604560685f50feb09dd8745b2d4eb314ad832005813aee85170a806c1` |
| Proposed delta, LF SHA-256 | `f43cc94fb1adcecf6e9e7db5daec87f701a7f61c06f47eb12df2709028a01342` |

## Independent expectations and limits

- `CURRENT_RUNTIME_OBSERVATION`: actual /1 availability, reasons and source pins;
  never renamed as applicability. It currently accepts unregistered age/leap
  convention strings (S-R12) and reports unavailable rather than a rejection
  status for inconsistent requests (S-R05/06/13/14).
- `PROPOSED_CONTRACT_EXPECTATION`: fixture-only role/digest metadata, convention
  registry and explicitly hypothetical status precedence. Values come from
  [CONTRACT_READINESS](../knowledge/research/v3-m7-t01-contract-readiness/CONTRACT_READINESS.md)
  and its manually authored scenarios. No owner option is selected by the probe.
- `OWNER_APPROVED_EXPECTATION`: only the narrow communicated scope and continued
  withholding in OD-P7-T01-SCOPE-01. No proposed APPLIES outcome is labeled approved.

Real cast comparisons use frozen `independent` branch/year fields, not outputs
generated by the function being tested. Four alternatives reuse the #288 helpers
and the packet's independently authored values. The 144 branch pairs and malformed
bindings are synthetic controls; they are not 144 independently verified natal
charts. A separate SHA-256 known vector checks canonical digest mechanics.

The synthetic nine-row precedence table verifies: binding rejection before request
rejection; missing/uncertain required operands before equality; false equality
before semantic uncertainty/peers; semantic uncertainty before live peers; peers
before convention dependence. `none_stated` cannot produce EXCLUDED. Unknown
required operands are NOT_EVALUABLE, not semantic UNRESOLVED. These are proposed
expectations, not implemented production applicability.

No Lập Xuân instant or boundary window is computed, and no AI-recalled solar-term
date is treated as source data. Exact alternative profile adoption and the 子/癸
attachment still need owner choices. Engine casts do not certify calendar formulas,
historical source authenticity or predictive validity.

## Remaining E tasks and adoption dependencies

| Task | Safe preparation delivered | Exact remaining dependency |
| --- | --- | --- |
| E-2 | Strict fixture rederivation and separate synthetic rejection precedence | D-T01-1 adopts the delta; version /2 without changing /1; implement a distinct pre-applicability rejection result with nonempty reason classes |
| E-3b | Four test-only Mệnh alternatives and changed-truth controls | D-T01-3 A/B/C and D-T01-3b before attaching alternatives or deciding decisive/nondecisive lists on every result, negatives included |
| E-4b | Literal near-Tết controls reuse existing `b3TetDate` | D-T01-3 option A would require a separately reviewed source-backed solar-term/window contract; current AI-recall bounds cannot be silently promoted. Option B excludes Lập Xuân. No option chosen |
| E-5 | Proposed registry checks unknown age/leap values; named unsupported `lap_xuan` stays distinct from unknown values | D-T01-1 before changing active rejection behavior. Preserve valid-but-irrelevant fields and missing-input behavior |
| E-6 | Proposed explicit roles, natal/temporal profile separation and per-operand digest binding | D-T01-1 + D-T01-4, new versioned definition/instance identities, stale-revision rejection and independently reviewed confirmation record of resulting digests |

E-1, E-3a, E-4a, E-7 and E-9 already landed in #287/#288/#289; they are not rebuilt.
The latest status file already documents the natal uncertainty guard; no E-8
planning/status edit is necessary here.

The immutable [decision package](../knowledge/research/v3-m7-t01-contract-readiness/DECISIONS.md)
remains the option authority. D-T01-2 attachment and D-T01-5 uncertain natal handling
remain unadopted choices. This PR neither supplies nor requests an owner decision.

## Exact M3/M5 integration handoff (proposed, not active)

Future integration must accept operands from a rederived binding, not caller
palace indexes or a test probe:

```text
same_branch(
  PERIOD_POINTER_BRANCH { layer: LUU_THAI_TUE_POINTER, calculation: temporal profile,
                          contextId, periodId, bindingDigest, value: TY_ZERO },
  NATAL_MENH_BRANCH     { layer: NATAL, calculation: natal profile,
                          natalRevision, natalConventionDigest, bindingDigest,
                          value: TY_ZERO }
)
```

Require the complete adopted definition, proposal, evidence, evaluator and contract
revisions, validated viewing lunar year and calendar provenance in the shared
instance identity. Never rotate natal function palaces or alias another profile
because its physical branch matches. Missing/uncertain required facts prevent
applicability; an unresolved source semantic leaf remains UNRESOLVED.

The proposed anchor is natal function Mệnh. Today `declaredPeers: []` and
`crossLayerOverlap: NOT_DECLARED`; absence of declaration is not proven disjointness.
A future relation needs source-specific unit IDs, exact peerEffect, attachment,
natal chart/convention identity, temporal period/context and an explicit overlap
ruling. M5 must supply reviewed cross-palace/cross-layer semantics. Do not infer a
peer or contradiction from favourable/adverse polarity, same branch or shared text.

Only after adoption should typed temporal operands reach the canonical evaluator.
Reuse its approved operators and Rule E instead of a research or second runtime
evaluator. Preserve the proposed status ordering above; a live declared applicable
or unresolved peer contests a positive before convention qualification. Unregistered
profiles, unknown overlap, stale identities and missing source evidence must not
become an unconditional positive. Their precise reject/unavailable/semantic status
must come from the adopted contract, not a new implicit fallback.

## Validation, review and readiness

New tests: `backend/test/t01ContractVerification.test.mjs` and
`backend/test/t01ContractVerification.integration.test.mjs`; classifications in
[TEST_FIXTURES](TEST_FIXTURES.md). Exact final commands/counts/tested SHA are recorded
in the PR and completion report. Existing temporal/context/source/calendar and
authenticated preview tests are reused alongside public privacy/security tests.
No browser E2E or hosted workflow dispatch is required. Hosted CI: NOT_RUN /
PENDING_QUOTA as instructed.

Implementation tested at `c7ebb78fd08f4fcb55791f24f32435fd9f5603d7` (Linux, Node
24.19.0, locked dependencies reused through an ignored symlink):

- New unit tests: 13/13 PASS; new real-HTTP test: 1/1 PASS.
- Focused regression: 24 files PASS through the existing `runPool`, four workers,
  with `temporalPreview.integration` and `backendHardening` serial. This includes
  the new tests, existing temporal definition/context/readiness/source tests,
  private calendar helpers, calendar safety, time context, public API/privacy,
  gateway and runner regressions. No full-backend/coverage claim is made for this
  test-only change; no unrelated browser run.
- Successor `v3-m7-t01-readiness-consistency/validate.mjs`: static pins and all
  recorded runtime observations PASS. The old #283 packet remains historical;
  its already documented #287 drift is not rewritten.
- Release ledger checker at base `e225984a8cdf24267bfa3d58c8dce99cc7c482f0`: PASS.
  V3 release builder `--check`: four WITHHELD; documentation links and diff checks:
  PASS.
- Research-integrity validator and frozen-research check: FAIL on exactly the
  three unchanged inherited files below. Nothing in this PR is newly frozen or
  modifies research. These are not passing checks.
- Independent read-only code/security and handoff review: no confirmed HIGH or
  MEDIUM findings; 13/13 unit tests independently passed. Two LOW documentation
  locator/diagnostic-wording findings were corrected. The reviewer did not rerun
  the parent HTTP or 24-file suites, authenticate sources or approve semantics.
- Hosted CI: NOT_RUN / PENDING_QUOTA. No dispatch or settings changes. The token
  cannot read Actions permissions (HTTP 403), so no claim of independently verified
  administrator configuration is made.

Reproduce the new tests from `backend/`:

```sh
node --test --test-isolation=none test/t01ContractVerification.test.mjs
node --test --test-isolation=none test/t01ContractVerification.integration.test.mjs
```

The 24-file command used the existing runner pool (the two wall-clock-sensitive
files run alone after the concurrent group):

```sh
node --input-type=module <<'JS'
import {runPool} from './scripts/runTests.mjs';
const files = [
 't01ContractVerification.test.mjs', 't01ContractVerification.integration.test.mjs',
 'temporalCanonicalProposal.test.mjs', 'temporalClauseContract.test.mjs',
 'temporalClauseReadiness.test.mjs', 'temporalContext.test.mjs',
 'temporalPreview.test.mjs', 'temporalStructure.test.mjs', 'temporalEvidence.test.mjs',
 'temporalReadinessObservations.test.mjs', 'privateCalendarHelpers.test.mjs',
 'privateCalendarHelpers.integration.test.mjs', 'calendarSafety.test.mjs',
 'calendarSafety.integration.test.mjs', 'calendarConventions.test.mjs',
 'timeContext.test.mjs', 'temporalPreview.integration.test.mjs',
 'v3PublicGateway.test.mjs', 'publicApiContract.test.mjs',
 'apiPrivacy.integration.test.mjs', 'logPrivacy.integration.test.mjs',
 'backendHardening.test.mjs', 'safeErrorLog.test.mjs', 'runTestsPool.test.mjs'
];
const serial = ['temporalPreview.integration.test.mjs', 'backendHardening.test.mjs'];
let result = await runPool(files.filter(f=>!serial.includes(f)).map(f=>'test/'+f),4);
if (!result) result = await runPool(serial.map(f=>'test/'+f),1);
if (result) process.exit(result.code);
console.log('M7_T01_24_REGRESSION_FILES_PASSED');
JS
```

From repository root, the remaining checks were:

```sh
node docs/knowledge/research/v3-m7-t01-readiness-consistency/validate.mjs
RESEARCH_CI_BASE=e225984a8cdf24267bfa3d58c8dce99cc7c482f0 node scripts/release/check-star-ledger.mjs
node backend/scripts/buildV3Release.mjs --check
node scripts/check-doc-links.mjs
git diff --check
RESEARCH_CI_BASE=e225984a8cdf24267bfa3d58c8dce99cc7c482f0 node scripts/research/validate-research.mjs
node scripts/research/freeze-research.mjs --check
```

Baseline integrity already fails on three unchanged Wave2 reconciliation files:
`SONNET_BUILD_SPEC.md`, `tools/verify-witnesses.mjs`, and
`validate-reconciliation.test.mjs`, under
`docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/`.
Main's manifest pins match CRLF variants while Git blobs contain LF. The exact
hash evidence is in [Wave1 handoff](M3_WAVE1_INTEGRATION_HANDOFF.md#inherited-latest-main-integrity-blocker).
These frozen files, pins and attributes are not changed here. The owning
workstream must provide an authorized correction before repository integrity is
green; this PR must disclose that blocker.

This work prepares tests and integration evidence only. M7 remains BLOCKED on
contract adoption, typed canonical evaluator/Rule E integration and independent
applicability evidence. Public T01 additionally needs governed editorial review,
a versioned temporal public DTO, P4/P5 readiness or an owner exception, and
D-T01-6 explicit publication authorization. There is no automatic T01 publication.
