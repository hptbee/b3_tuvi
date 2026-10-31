# Main delta and incoming integration QA — 2026-10-31

This follows the [completed main-head report](FINAL_MAIN_HEAD_QA_2026-10-31.md).
That full backend PASS remains bound to `e30e09876124a6d9d4316237453deaacecfef857`.
Main subsequently advanced. No result from a different tree is relabeled as a
full PASS of latest main. All times shown to the user are Asia/Saigon.

## Separate verified trees

| Scope | Exact SHA | Evidence |
| --- | --- | --- |
| Original main | `e30e09876124a6d9d4316237453deaacecfef857` | Full canonical 266/266 files,1849 reported cases; coverage/floors passed |
| New main after #323/#320 | `a085cfe3c63dfbc9517a87724e69ce5f9c8a4bb7` | Targeted 12 files,87/87 cases; no full-suite PASS claimed here |
| Local integration of a085 +#324 +#325 | `bfc0a3cb08aa8d393bb34a0bba273f4696fb57a9` | Full canonical PASS:272/272 files,1940 reported cases; not main,not adoption |
| #322 proposal/spec docs | `52091ea084dda8dd9850ecff739f0d6eab964b83` | Independent source/pin/authority review; no adoption |
| #324 unified evidence | `b99d44b060b1aee9986131daf96b27865dcbea59` | Code/security review; runtime files included unchanged in local integration |
| #325 domain runtime | `51642396a5a06f6e3e4b358d180160500daf39ec` | Closed-gate review; runtime files included unchanged in local integration |
| #326 audit-path proposal | `d598b3188a3d47b17a064759ac97939bf6d4df93` | Read-only review; not included in integration tree |

The local reconciled checkout is not a remote merge or an owner decision. No PR
was merged by this QA session. Registry/fixture append conflicts retain both test
sets. Derived documentation inventory was retained from main. No runtime conflict
required an edited resolution. The resulting registry has217 unit +55 integration
entries,272 unique files. #322/#326 documentation changes are separate review
targets,not silently included in that tree.

## Latest-main delta

[Exact delta evidence](final-main-head-qa/a085cfe3.delta.json), SHA-256
`5d523b1f5bdf7a26a3b5422378f61bc01093003cb00041fefac4cbb78b3de46f`.
The existing `runPool(files,2)` selected both M6 successor files,the original
M6 tests,the modified M5/M6 isolation tests,M5 adapter,cross-module trust,P3/P4/P5,
V3 matching and API privacy. All12 files completed with87 passing reported cases,
0 failure/skip/TODO/cancellation; pool exit0.

This specifically checks #323's additive private successor against the previously
verified runtime. All source/engine/public files inherited from the old main are
unchanged except the documented additive successor and test registration/isolation
guards. Existing main release ledger and V3 builder checks pass,all four V3 records
remain WITHHELD,and docs links pass across1325 Markdown files. Actual research
validation still exits1 on exactly the same three historical frozen pins. EOL
correction remains unadopted; post-correction verification is NOT_RUN.

No performance cohort was repeated: Codex P owns M6 performance and attribution
engineering. Reported resource measurements from #323 are not replaced by this
functional QA. No browser-specific change or new public contract requires E2E.

## Full local integration execution

Status: **PASS for this exact local integration SHA only**.

The exact clean local tree contains current main and both incoming code heads.
It retains all test registrations and runs the existing canonical package command:

```sh
B3_CROSS_WAVE_FULL=1 TEST_JOBS=2 \
  B3_TEST_EXECUTION_REPORT=<absolute path>/backend.execution.json \
  npm run test:ci --prefix backend
```

Logs and start/end metadata are under:
`/workspace/b3_tuvi-qa-reconciled/.b3/verification/reconciled-bfc0a3cb/`.
The run started at14:48:30 and finished at15:18:45 Asia/Saigon on2026-10-31
(UTC timestamps are preserved in machine evidence). Elapsed:1,815,355ms
(30m15.355s). Package exit0; runner complete:true / exit0. All272 distinct
registered files completed PASS; no pending/running/failed files or signals.
Reported Node summaries total1940 cases,1940 pass,0 fail/skip/TODO/cancel.
The checkout was clean before and after,with identical SHA and tree.

Coverage: lines/statements96.02%,functions97.93%,branches91.00%. Unchanged floors:
76.06/76.06/88.67/82.29 respectively. **Coverage scope matters:** canonical c8
includes `backend/src` and `server.js`; `backend/private/unifiedEvidence` is outside
that coverage include. Its behavioral/isolation tests passed,but no private-module
line-coverage percentage is claimed. No threshold/configuration was changed.

[Complete execution inventory,coverage,source/log hashes and release-check exits](final-main-head-qa/bfc0a3cb.integration.json), SHA-256:
`265d7096292a025a49944bc83188984f8130787d7f0f285f4263612434616464`.
The three release builders and ledger checker each exit0 on this same tree; artifacts
remain unchanged,including all four V3 records WITHHELD.

Both full cross-wave and closed-domain-gate engine cohorts ran in the canonical
registry. Cross-wave compares the integrated and per-registry paths over all496
distinct casts. Separately registered W1/W2 verifier tests assert386 +1051 frozen
source expectations in the same full run; the existing registry has0 actual
cross-registry relation edges.
Synthetic partition controls remain synthetic. Domain gate byte-equivalence
integration covers496 real casts; simulation invariants cover248 casts under two
simulated capabilities (496 simulated runs),not actual owner adoption. Counts are
separate from the old-main execution and are not added to it.

## Updated findings and source authority

**Merged #320 correction.** The reviewed first head `5b364ac0` used second-parent
and changed-path comparisons for merge integrity. The final merged head `f171c71c`
adds an exact `git merge-tree --write-tree` comparison. This fixes the demonstrated
nonconflicting altered-byte counterexample. The earlier HIGH must not be reported
as an unchanged byte-check defect of current main. The instructions still use
`|| echo` and depend on human noticing errors; explicit abort criteria would
strengthen an executable owner procedure. No genuine signature or adoption was
performed by QA.

Remaining M1 findings are unchanged in main: different non-null target-tip records
are not all compared (MEDIUM latent code defect),the EOL one-file correction
procedure conflicts with the existing L4 unapplied-state tripwire (MEDIUM),and the
attestation checks capturer/reviewer rather than source-author/reviewer identity
(MEDIUM documentation/control overclaim). M1 is still INERT. Source `policyChanges`
history is membership-preserved rather than strictly prefix-preserved (LOW).

**#322 — MEDIUM, contradictory activation instructions.** The committed spec
`docs/planning/m3-domain-decisions.v1.json:1430,2027,2365,2592` says an owner completes
`.adoption.proposed.json`; its own status note and narrative164–166 require a
separate `.adoption.json`,as does #325. Correct the proposal instructions and
coordinate the resulting spec digest with the runtime pin; do not turn a proposal
into an adoption. A LOW summary discrepancy says two J2 contests while the detailed
list/spec/proposal correctly list three (including Tham Lang). All10 source-file
pins and the exact spec digest `33facb9a727ebb378c95ba93bf9e0fe13c6028e24842dcf003c9cd2511cbc6ad`
match. Four records remain PROPOSED_NOT_ADOPTED without owner identity/date/approval;
no actual adoption file or claim-ready flag exists. Matching pins do not
authenticate source editions or owner authority.

**#324 — integration boundary.** No confirmed current authority bypass was found
in the scoped code review. Full M3 peer context,missing relations,M5 anchors and
closed publication axes are explicit. Backend software and the private module's
own files both contribute to source identity. It is based on old main and uses
the original119-unit M6 evidence library,not #323's successor. The two private
APIs therefore coexist; this is not successor consumption or authorization for
unified interpretation. The reconciled run tests coexistence,not a newly invented
semantic mapping. M6 P3 formations/M5 definitions with no reviewed mapping remain
unmapped,not aliases derived from labels or polarity.

**#325 — MEDIUM, future activation trust boundary.** Current records/spec are
absent and the trusted hash list is empty,so all decisions are closed. However,
`domainContracts/authority.js:25,113–140` uses a trust list in the evaluating head;
`loadAuthority.js:27–29` reads records from that same tree. `reviewedCommit` gets a
format check,not a trusted-base/ancestry check. A future head containing a new
spec,record and compiled pin can activate on itself. Unlike M1,it has no
base-side activation and immutable base/head record comparison. This is a future
adoption-path design gap,not a bypass active at the reviewed SHA. Require a
reviewed trusted-base/build authority boundary before adding actual pins. No
signed owner record was invented or added to reproduce this assessment.

**#326 — incomplete owner audit scope.** Adding `authority.js` and the adoption
directory improves the list,but #325 also relies on `contracts.js` and
`loadAuthority.js`; they are omitted. Audit the whole domain-contract directory at
minimum,and all governed validators/workflows/trust inputs rather than direct
`research/*.mjs` files only. A filtered audit cannot certify the complete trust
root on an unprotected/unverified branch. References to absent #325 files in the
#326 base are prospective,not actual adoption evidence.

These findings are handoffs to Claude. QA changes no domain decisions or runtime
conventions,and no HIGH/MEDIUM item is silently waived. The public baseline is
unchanged:1 existing general-star release,all other general/supporting/contextual
and four V3 candidates withheld. No interpretation content,score,review/ledger,
owner record or frozen research byte changes.

## Review and readiness

Independent isolated GPT-6 High reviewers examined incoming code/proposals and
rechecked the merged runbook correction. Their observations are engineering/source
binding reviews,not editorial approval,source authentication,provider confirmation
or human/expert adoption. The lead's earlier authorship of M5/M6 is disclosed in
the baseline report; fresh reviewers assess those boundaries.

Current verdict: **NO-GO for publication/adoption execution**. Authentic owner
adoption,EOL correction,M1 trust fixes,complete audit protection and exact-head
hosted CI remain outstanding. Hosted is NOT_RUN / PENDING_QUOTA; no hosted workflow
was enabled,dispatched or rerun. Remote protection remains UNVERIFIED after403
responses. Newer source heads,if published,need their own delta review rather than
being certified by the pinned runs above.

## Late-head cutoff and focused delta

At the final fetch,main remains `a085cfe3`. #324 advanced to
`8d434283762f7b0538adb6013a5683648a9be57b`; #325 advanced to
`4716ae3cdadf51f258905d0fa6e7a728df54fa5d`. Neither is included in the
272-file full PASS above. Both incorporate already-tested main. Relative to their
previously tested code,#324 changes the held contract reference from5b364ac0 to
a085cfe3 and updates its test/doc reference; it still uses legacy M6. #325 adds a
conservative D8 negative refusal for mixed computed/uncomputable nodes and makes
the simulation minter a one-shot handoff. An isolated independent review found no
new confirmed HIGH/MEDIUM regression in this bounded delta; the future base-trust
finding remains. One-shot claiming is not caller authentication: a different first
importer could claim it,but no current production importer does and simulated
capabilities remain refused by production entry points.

On clean #325 `4716ae3c`,targeted unit tests pass38/38 with0 skips/failures and
exit0. The first attempt failed before tests because dependencies were absent;
initial npm installation also failed on its default inaccessible cache. Retrying
with an explicit writable offline cache installed the locked dependencies,then
the stated tests passed. Those failed setup attempts are not counted as PASS.
Log: `/tmp/finalqa-pr325-4716-unit-retry.log`.

The safe QA branch at73c0aaf2 reran32/32 tooling/evidence/probe tests,exit0,
0 failures/skips/TODO/cancellation. No production or governance code was changed.
Native Windows,frontend and E2E are NOT_RUN in this follow-up; no frontend change
exists and synthetic EOL tests do not certify a native Windows environment.

On clean #324 `8d434283`,both unified-evidence functional/isolation files pass
36/36 cases,exit0,0 failures/skips/TODO/cancellation (89,830.284ms).
This focused check does not relabel the old local full run as current-head PASS.
[Late-head results and log hashes](final-main-head-qa/late-heads.delta.json), SHA-256:
`b7d71b354fe390d497b75e482d59f55276a6a4a4847e7c3db8b39928ec494866`.

Final isolated evidence review independently verified all272 unique PASS entries,
1940 passing cases across142 Node summary blocks,17 log hashes and293 source
hashes. No confirmed HIGH/MEDIUM factual issue was found. Two LOW clarity items
were corrected: explicit result versus clean-worktree status,and separation of
cross-wave equivalence from the frozen-source verifier assertions.
