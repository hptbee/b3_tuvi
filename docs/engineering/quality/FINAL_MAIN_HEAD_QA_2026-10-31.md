# Final main-head QA — 2026-10-31

**Backend single-SHA: PASS. Publication/adoption readiness: NO-GO.**

**Later-main delta:** main advanced to `a085cfe3c63dfbc9517a87724e69ce5f9c8a4bb7`
after this run, merging M6 successor #323 and revised #320 at `f171c71c`. Follow-up
[Completed follow-up QA](FINAL_INTEGRATION_DELTA_QA_2026-10-31.md) records the separate latest-main delta and local integration run. This full PASS applies only to `e30e098`; it does not certify
the successor or new incoming #324/#325/#326. Findings below against #320
`5b364ac0` are historical: the revised merge-tree check fixes that counterexample;
the remaining findings and expanded audit scope are documented in that follow-up.

The full canonical backend command passed once on clean merged main
`e30e09876124a6d9d4316237453deaacecfef857`: **212 unit +54 integration registrations,
266/266 completed files,1849 reported Node test cases passed,0 failed/skipped/
TODO/cancelled**. Coverage passed unchanged floors. This supersedes no historical
evidence: #317's different tested SHA is not combined with this result.

The enclosing current-main local gate correctly ends **FAIL / exit1**, with actual
EOL/research failures, a stale simulation test and additional false-negative
summary parsing. One freeze child stalled after printing its result and was
terminated; that primary execution stays BLOCKED. A bounded direct retry actually
exited1 on the same three known pins. No repository-wide PASS is claimed.

[Machine evidence, exact inventory and log hashes](final-main-head-qa/e30e098.evidence.json)
SHA-256: `99468e729134237b9b6677b40c2f8e3ce97f82bdd8edd6d49409cba54ad4ea5d`.
[QA PR #321](https://github.com/hptbee/b3_tuvi/pull/321) changes QA tooling/tests and
this report only. No engine, frontend, Claude runtime, source packet, governance
policy, owner/reviewer record, manifest, ledger or publication artifact changes.

## Exact-SHA area matrix

`M` below means `e30e09876124a6d9d4316237453deaacecfef857`, not an incoming PR.
The rows overlap; their counts must not be added as independent test totals.

| Area | Exact SHA | PASS | FAIL | BLOCKED | Notes |
| --- | --- | --- | --- | --- | --- |
| Backend single-SHA | M |266/266 files;1849/1849 reported cases |0 |0 incomplete files | Runner and package command exit0; fresh coverage |
| M3 Cross-wave | M |10 integrated tests; all496 distinct casts;386+1051 authored assertions |0 observed | Reconciliation F5; future real cross-registry evidence |610 handles;512 batch cap retained;0 real cross-registry edges |
| M5/P3 | M | Registered formation/adapter/security/real-witness/P3 suites |0 observed | D-2; canonical integration pending | Structural recognition remains separate from meaning |
| M6 | M | Both registered M6 files,15 cases; source/library/replay/claim holds |0 observed | D-4/D-5; missing M5/cross-wave input | No new performance cohort; Codex P owns performance/attribution work |
| Research/freeze | M | Historical byte/hash evidence; EOL hardening controls | Actual validation exit1,3 pins; research regressions96/99 | BASELINE_BLOCKED; authentic adoption pending | Primary freeze SIGKILL; separate retry exit1; post-correction NOT_RUN |
| M1 governance | M |91 attestation cases +24 supplemental governance/EOL cases | Two-tip conformance probe | G1–G6/owner actions; remote enforcement unverified | Real state INERT; parser/JSON validity is not authentic approval |
| Release gates | M |36 ledger tests,ledger check,all builders | No artifact drift | No new publication permission |1 general released;13 general/12 supporting/161 contextual/4 V3 withheld |
| Security/privacy | M | Registered HTTP,rate-budget,privacy,log,identity,forgery suites | No new public leak observed | Production worker/concurrency capacity unverified | Current public trustProxy forced false; no operational setting changed |
| Frontend | M | — | — | — | NOT_RUN: no affected frontend files/contracts since #317 tested baseline; E2E NOT_RUN |
| Incoming #320 | `5b364ac0b48bdf3841551a6456f2349a416c53ed` | Docs links/tests,source/hash checks; no activation | Adoption-readiness/runbook findings below | Owner decisions remain pending | Separate clean detached tree; no backend PASS transferred to this SHA |
| QA tooling fixes | `4ca1acd4438eaf66241aa946e42a60415eea1faa` |32/32 focused cases | Standalone probes intentionally expose target defects | Full all-group readiness not claimed | Tooling-only gate exit0,selection PASS,readiness INCOMPLETE because other groups not selected |

## Commands, environment and completion proof

From the clean main worktree:

```sh
npm ci --prefix backend --cache /tmp/b3-final-qa-npm-cache
B3_CROSS_WAVE_FULL=1 node scripts/verification/local-gate.mjs --run \
  --groups tooling,integrity,backend,release --jobs 2 \
  --output .b3/verification/final-main-e30e098
```

The backend child was the canonical chain:

```text
npm run test:ci --prefix backend
  npm run test:coverage && node scripts/checkCoverageFloor.mjs
    c8 node scripts/runTests.mjs all
```

No partial restart, coverage continuation/merge or second full backend run occurred.
The initial npm attempt failed accessing its default cache; the locked install
succeeded with the permitted task cache. Lockfiles did not change. Node24.19.0,
npm11.9.0,Linux x64,Git2.52.0; exact CPU/OS/memory and production dependency
versions are in the artifact. Production `npm audit --omit=dev` exited0 with0
reported vulnerabilities; that is advisory evidence, not exploit-proof security.

On31 October2026,Asia/Saigon: backend11:59:49–12:19:54, **1205554ms
(20m5.554s)**. Entire selected gate **2623129ms (43m43.129s)**, including the
**1230631ms** stalled freeze child. The shell returned1 for the enclosing gate.
Orchestrator peak RSS43892KiB excludes children; no combined worker memory claim.

The execution sidecar records every indexed occurrence, start and terminal result:
266 expected/completed/PASS,0 failed/pending/running,`complete:true`,runnerExit0.
There are259 pool stdout headers and7 serial executions. Headers alone are not
the proof; exact registry membership and per-file completion are. Backend source
and lockfile hashes were rechecked after the run. Both starting/finished trees
are clean,HEAD unchanged and tree fingerprint identical. Tracked backend source
fingerprint (274 files): `d0ecc51ad90a073f34fa08f593c0c57c97165ed273745b716a47ad5e2b3a7208`.

| Coverage | Measured | Existing floor |
| --- | ---: | ---: |
| Lines |95.84% |76.06% |
| Statements |95.84% |76.06% |
| Functions |97.90% |88.67% |
| Branches |91.49% |82.29% |

The existing baseline/floor script hashes are recorded and unchanged. Coverage
summary freshness was validated by the local gate. No thresholds were lowered.

Main's observer recognizes TAP `#` but misses Node24's `ℹ` spec summaries. Thus
its raw report falsely marks citation/workbench/ledger/attestation commands
NO_NODE_TEST_EVIDENCE despite exit0. The report and logs are preserved unchanged.
The corrected,regression-tested parser reads **the same main-run logs**, yielding
22 citation,51 workbench,36 ledger,91 attestation and1849 backend cases,all passing.
This is diagnostic reanalysis of one execution,not a new run or a PASS of old
main tooling. Actual failed tests remain failed: tooling26/27,research96/99.

The missing local-catalog tripwires were run separately on the same clean main:

```sh
node --test scripts/research/freeze-eol-correction.test.mjs \
  scripts/release/validate-attestation-governance.test.mjs
```

Result24/24,exit0. These supplement the catalog; they are not additional backend
registrations. The QA fix adds them to future canonical local selection.

## M3, private evidence and public release checks

The configured full-mode integrated test compares all496 distinct ENGINE_CAST
inputs (124 Wave1,372 Wave2),not the default24-cast sample. Its comparison took
489291.26ms; the cross-wave file passed10/10 in504809.54ms. Existing Wave1/Wave2
files separately verify all386/1051 frozen authored expectations on the same SHA.
Together these establish frozen expectation compatibility with the new integrated
path. They do not independently verify natal placement formulas or source truth.

The merged evaluator handles610 prepared units through relation components capped
at512. Oversized/conflicting/asymmetric/foreign/replacement inputs reject. Rule E
precedence,unknown peers,partition/registry-order invariance,source identity and
publication holds are tested. The pinned registries have **zero real cross-registry
relation edges**. The nontrivial control synthetically partitions a genuine legacy
LIVE_PEER relation: its chart/relation are real,its registry split is synthetic.
Future source-defined cross-registry relationships require their own evidence.

M5/P3 remains private/unwired,D-2 held; M6 still uses the pinned original119-unit
P5 evidence scope,not all610 handles. It explicitly reports missing cross-wave/M5
integration,retains D-4/D-5,never borrows units and cannot mark a sentence eligible.
Private source/AST/peer/reviewer evidence is not a public response. Source/private
import,forgery,proxy/getter,pollution,size,digest,chart/profile replay and status
separation checks pass in the canonical registry. Existing public gateway tests
cover wrong identities,uncertain calendar dates,non-applicable charts and ambiguous
multiple matches; no arbitrary first result becomes published content.

Public privacy/shared-rate tests use actual application routes. `app.js:28-32`
forces public trustProxy false and ignores caller proxy-token settings; forwarded
headers cannot mint budget identities. Numerology retains its separately named
opt-in contract; deployment trust configuration is untouched. Birth-input/log
privacy suites pass. Existing loopback preview requires nonce authentication,
rejects origins/foreign hosts,and bounds worker startup30s,evaluation5s,body8KiB,
output256KiB and worker old-generation256MiB. M6 is not wired there; its larger
private envelope and future combined worker capacity are not certified by these
limits or by this QA run. No redundant benchmark or browser test was added.

Actual `--check` builders and trusted-base ledger checks pass:

| Artifact | Released | Withheld | Diff |
| --- | ---: | ---: | --- |
| General stars |1 (`tu_vi`) |13 |None |
| Supporting stars |0 |12 |None |
| Contextual |0 |161 |None |
| V3 interpretations |0 |4 |None |

All artifact SHA-256 values match the exact committed main bytes. Structural
APPLIES never grants release. The existing `tu_vi` provenance shortfall remains
an owner-governed issue; no backfill,withdrawal,review or disclosure is fabricated.

## EOL integrity and actual authority state

Historical registration is `5a9f6e9b0d2a5462555a062a34bc08de3e70aae5`. All three
source blobs match that registration,contain no CR and round-trip as UTF-8.
Their original manifest pins equal SHA256(CRLF form); current Git bytes are LF.
The artifact records every LF/CRLF/pin/blob value. No source byte or manifest
history changed. Current config has none of the proposed three overrides; the
owner proposal remains PROPOSED and the prepared patch has no authorizedBy.

Actual research CLI: exit1,exactly3 frozen-file errors. Original freeze child
printed the expected3 changed/index/EOL mismatches then stalled during shutdown;
SIGKILL is recorded as BLOCKED,never normal failure/PASS. Because that exit was
incomplete,a bounded direct retry was necessary:

```sh
RESEARCH_CI_BASE=e30e09876124a6d9d4316237453deaacecfef857 \
  timeout 60s node scripts/research/freeze-research.mjs --check
```

It actually exited1,with wouldAdd0,changedExisting3,pinBlobMismatch3,
eolEquivalentPin3,overridesUnauthorised0. This is BASELINE_BLOCKED,not corrected.
The three `validate-research.test.mjs` failures at59,328 and375 expect a pristine
state but observe those same pins; assertions were not weakened. Reconciliation
also exits2/UNKNOWN_INCOMPLETE for F5's missing source evidence. **Post-correction
verification: NOT_RUN / PENDING_OWNER_ADOPTION.** Synthetic LF/CRLF,invalid-authority
and tamper controls do not constitute a repository correction or native Windows
run. Historical Batch37 authorization remains an agent paraphrase,not newly
authenticated owner authority.

## Findings and safe corrections

| ID | Severity | Exact evidence | Impact / disposition |
| --- | --- | --- | --- |
| QA-01 |MEDIUM | Main `scripts/verification/local-gate.mjs:43` only matches TAP `#` | Spec skipped/TODO/cancelled/failure counts disappear; false zero-test failures. **FIXED** exact TAP/spec parsing and positive/negative regression |
| QA-02 |MEDIUM | Main `scripts/verification/eol-integrity.test.mjs:35` deletes history and expects SIMULATION authorization accepted | Breaks tooling gate under correctly hardened validation. **FIXED** preserve history,assert authorization refusal; lower-level byte simulation remains non-authoritative |
| QA-03 |LOW | Main `scripts/verification/local-gate.mjs:104` expects old freeze messages | New diagnostic format misclassified. **FIXED** exact version/count/path controls; extra/foreign/unauthorized failures still FAIL |
| QA-04 |LOW | Main `scripts/verification/eol-audit.mjs:15` reads working config/proposal with commit blobs | Dirty-tree metadata can be attributed to wrong SHA. **FIXED** commit-bound reads,explicit older absence,temp-Git poison control |
| QA-05 |MEDIUM | Main `scripts/verification/local-plan.mjs:24` and attestation catalog omit two merged CI tripwires | Local selection misses new enforcement negatives. **FIXED** register existing EOL/governance files,guard catalog; no CI activation |
| QA-06 |MEDIUM,latent | Main `scripts/release/validate-attestation-enforce.mjs:323`,consumer101 | First non-null tip text hides another different non-null record. Actual CLI returns ACTIVE/PASSED on A≠B. **OPEN / Claude runtime correction before G6** |
| QA-07 |LOW | Main `scripts/research/validate-research.mjs:204` | Membership permits reorder/prepend rather than an append-only prefix. Both standalone conformance cases fail. **OPEN / Claude validator handoff** |

Standalone conformance commands deliberately fail against their reviewed targets;
they are not hidden in a claimed passing backend inventory:

```sh
node scripts/verification/target-tip-contract.mjs \
  /workspace/b3_tuvi-final-main-qa e30e09876124a6d9d4316237453deaacecfef857
B3_QA_REVIEW_ROOT=/workspace/b3_tuvi-final-main-qa \
  B3_QA_REVIEW_SHA=e30e09876124a6d9d4316237453deaacecfef857 \
  node --test scripts/verification/policy-history-contract.test.mjs
node scripts/verification/merge-content-contract.mjs \
  /workspace/b3_tuvi-qa-pr320 5b364ac0b48bdf3841551a6456f2349a416c53ed
```

The first exits1 because the actual enforcer incorrectly exits0/ACTIVE on two
valid-looking but different tip records. A valid future probe result must include
the intended mismatch diagnostic and INVALID/FAILED; unrelated crashes cannot
pass (four synthetic oracle controls). The second fails2/2 expected append-only
contracts. The third produces the structural counterexample below. Every new
adoption-shaped fixture lives only in disposable Git repositories. None is an
owner signature or authentic approval.

## Incoming PR #320: actionable Claude handoff

Reviewed clean exact head`5b364ac0b48bdf3841551a6456f2349a416c53ed`. Seven docs/
inventory files only; links/tests pass (1323 Markdown scanned). D2/D4/D5 JSON and
documents remain explicitly RECOMMENDED_PENDING_OWNER_ADOPTION. J2:602/664
quotations,formation-count partitions and the three EOL hashes match checked
sources. No runtime consumes the proposed JSON. That does not make its adoption
procedure security-ready.

1. **QA-08 HIGH — merged bytes and audit scope.**
   [Final decisions §4,lines91–94](https://github.com/hptbee/b3_tuvi/blob/5b364ac0b48bdf3841551a6456f2349a416c53ed/docs/planning/OD_M1_FINAL_DECISIONS.md#L91)
   accepts the correct second parent plus equal changed-path lists. A disposable
   20-line Git example has independent nonconflicting head/main edits; Git computes
   a clean expected merge tree. Adding an unreviewed third-line change preserves
   both documented checks but changes the tree. ParentMatches=true,pathListsMatch=
   true,treeMatches=false; the standalone contract exits1. This is a structural
   counterexample **assuming** a legitimately verified head; no real signature was
   generated or claimed. Require exact expected-tree/content verification or
   explicit owner verification/signing of the actual merged tree,including conflict
   resolution. The Free-plan audit also omits release scripts,validator/enforcer
   code,attestation modules and workflows despite calling itself a governed-path
   audit. Audit the complete trust-bearing range/tree with explicit failure criteria.
2. **QA-09 MEDIUM — E-1 falsely closed.** Lines55,57,73,116 mark GAP-P1-02 complete
   and say every target tip is compared. QA-06's actual CLI reproduction disproves
   that assurance. Mark PARTIAL/OPEN and require a two-non-null-tip regression and
   runtime repair before treating G1/G6 as ready; do not alter owner decisions.
3. **QA-10 MEDIUM — R-1 procedure cannot pass its own test.**
   [EOL runbook lines27,85–90](https://github.com/hptbee/b3_tuvi/blob/5b364ac0b48bdf3841551a6456f2349a416c53ed/docs/planning/OD_RESEARCH_FREEZE_EOL_OWNER_RUNBOOK.md#L85)
   requires a config-only change and then `freeze-eol-correction.test.mjs`,but its
   L4 at259 asserts every override is absent from live config. Inserting the three
   overrides contradicts that assertion. Prepare a reviewed state-aware transition
   of the test/runbook before owner execution; preserve historical pins and never
   fill authorization on the owner's behalf. This is prospective analysis,not a
   post-adoption test or authorization.
4. **QA-11 MEDIUM — unsupported independence claim.** Final-decisions line63 says
   the attestation checks that reviewers did not locate/transcribe/author source
   material. `reviewAttestation.js:241–247` checks capturer vs reviewer identity;
   there are no locator/transcriber/unit-author identity operands. Mark the stronger
   independence control unimplemented/manual or pending a provenance contract.
   G1 adoption alone cannot implement it; never fabricate evidence identities.

These are handoffs,not edits to Claude's runtime or decision documents. Formatting
an owner URL is not authentication. The proposed future ADMIN action is not an
authorization for this QA session to enable or run hosted workflows.

## Remote protection, review limits and final readiness

Read-only GitHub requests: repository private,default main; current API actor
`hptbee`,repository token permissions include admin. That is the agent's API
identity,not proof a human owner approved any record. Rulesets return403
(plan/visibility feature message); main protection and Actions permissions return
403 (integration permissions). **REMOTE_PROTECTION_UNVERIFIED**. CODEOWNERS text
covers the named M1/gate paths after #319; file presence does not prove required
Code Owner approval. No setting,visibility,credential or workflow was changed.
Hosted CI is NOT_RUN / PENDING_QUOTA; no enable/dispatch/rerun.

Isolated GPT-6 High reviewers inspected M1 trust code,EOL/source history,M3/M5/M6
boundaries,incoming #320,and the QA-only fixes. They ran small focused probes and
rechecked the fixed low-severity probe-oracle issue. The QA implementation has no
remaining confirmed HIGH/MEDIUM review finding. The runtime/documentation handoff
findings remain open; they are not waived by successful tests.

The lead previously authored M5/M6 preparation,so the lead's own reread is not an
independent author review. Fresh isolated reviewers assessed those merged
boundaries; full-suite execution was fresh on main. No review here is editorial,
human/expert,source-authentication,rights,provider confirmation or owner approval.
No native Windows runner or production concurrency/load test was available; the
new tests demonstrate bounded synthetic EOL/input behavior only.

**Readiness:** backend implementation regressions PASS on exact main M. **NO-GO
for publication or owner-adoption execution.** First correct QA-06 and the #320
runbooks/claims,obtain genuine owner decisions and verified branch/security
controls,then perform actual authorized EOL correction and fresh source/freeze
checks. Keep G6 unwired and all four V3 candidates withheld meanwhile. When new
integration heads arrive,test them as separate SHAs; do not relabel this run.
