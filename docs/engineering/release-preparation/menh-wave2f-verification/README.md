# Tử Vi / Thiên Phủ × Mệnh: independent takeover verification

> **Superseded (2026-11-05), pending merge.** The first-round history this README names as the remaining blocker is now reconstructed from the host transcripts. Round 1 decided `approved` on all five records, `record-ai-review.mjs` refused every report with `AI_REPORT_MALFORMED` (finding key shape), and round 2 re-sent byte-identical bundles. The round-2 approvals are recorded in [M3_MENH_TU_VI_THIEN_PHU_RELEASE.md](../../M3_MENH_TU_VI_THIEN_PHU_RELEASE.md), with the audit in [review-history-reconciliation.json](review-history-reconciliation.json). The status below is kept as it was written.

Research: [#361](https://github.com/hptbee/b3_tuvi/pull/361), `6cb144af313ec4856a149dc44e1fd43a585ddd9c`, still unmerged. Preserved release WIP: `c7a251331f0f096c9e0c043c62e604d810b835c0`. Main baseline independently tested: `a8817dac02ff61bddfecbedaacdedd09b434c88e`. This branch retains those commits and existing definitions; it does not restart the implementation or modify #360.

**Publication BLOCKED, not rejected.** Main remains **6/14 Mệnh stars, 12/168 cells, 23 released records**. This branch has 28 registered records, of which the five Wave 2f candidates remain WITHHELD / AI_NO_DECISION. They are mechanically VERIFIED source units, not five newly released interpretations. No owner decision or reviewer registration is changed.

## Independent source and engineering review

A fresh isolated domain review of every changed research file checked the original J2 text, clauses, AST provenance, R1–R5 and the post-HIGH fixes for Thiên Phủ `05` and `06a`. No reproducible HIGH/CRITICAL/MEDIUM domain issue remains. R1 retains legacy relations and DIFFERENT_AXIS; R2 includes the source male 空劫 peer and the explicit unadopted DSP-58 ALL_CHARTS guard; R3 retains Mùi's source-definition conflict; R4 never nets generic meanings; R5 includes all three co-host peers for `05` and nine for `06b`. `06a` has no same-palace main-star co-host at its three seats. This does not adopt DSP-58, D-1, D-8 or any owner decision.

All 30 LIVE_PEERs are reachable. Source-literal conditions independently replayed on 51 engine casts: 9 positives, 27 contested, 15 negatives. Engine casts are not independent natal-placement goldens. Byte hashes do not authenticate the transcription or clear rights. J2:128,138,237 polarity, seat/stem and male-verse boundaries are preserved. Research validators pass; no research-branch fix was necessary.

## Review history and supplied transcript evidence

All five WIP reports were initially mechanically approved but had only a shared parent-session reference. Independent review confirmed that the five report hashes, digests and seven rubric dimensions were internally correct; that alone did not establish genuine review execution.

The owner then supplied five second-round JSONL transcripts, with meta/prefix files. An isolated reviewer reconstructed all complete scoped bundles (including split Read output), checked all bundle fields against the current canonical bundles, compared policy bytes, and found the report writes byte-for-byte equal to the WIP reports. The recorded model is `claude-opus-5-5`; distinct agent IDs and actual logged request IDs are in [the safe audit summary](transcript-verification.json). Observed calls read only bundle/policy, obtain UTC time, write the report and hand back. No authoring conversation or first-round verdict was visible. This is an inspectable owner-supplied audit trail, not cryptographic/provider authentication. Full transcripts, prompts and bundles are not committed.

**Remaining history gap:** the owner identifies an earlier five-reviewer round (14:58–15:01Z), followed by the uploaded round (15:02–15:05Z). Earlier agent IDs: `a0beba54071728c3c`, `a6d263ab2aade8a30`, `a89c36f99fb3e3e68`, `a6f9cd162c268640e`, `a672c7c937ac064c7`. Earlier bundles/verdicts and the reason for repeating review are unavailable. This does not prove a prior rejection or wrongdoing. It prevents checking one-review-per-record/digest, retained history and unresolved findings under RELEASE_GOVERNANCE_V2. The owner explicitly states these reviews are not yet valid and recommends a fresh review if the first round cannot be explained.

The five original WIP reports are preserved unchanged under [unverified-wip-reports](unverified-wip-reports), with original paths/hashes in [wip-review-verification.json](wip-review-verification.json), and in the preserved `c7a25133` commit. Their unmerged WIP approval entries are removed from the active canonical ledger; each new identity has zero active decisions. Existing main review history and released digests remain byte-equivalent. No registered rejection, timestamp, execution or substitute GPT approval is invented. No registered reviewer was executed in this session.

Frozen ledger v8 is preserved as an **unmerged WIP snapshot based on unverified approvals**, not current coverage. The additive [ledger v9](../../../knowledge/research/v3-p2-cell-coverage-ledger-v9/README.md) reports the actual corrected state: 12 RELEASED cells, 2 VERIFIED-only, 13 COMPILED-only, 1 SOURCE_LIMITED, 140 NO_UNIT; 23 released records and five withheld candidates. Do not use v8 to claim 8/14 released stars.

## Integration and remaining work

The existing bounded Wave 2 registry, source-preserving executor, canonical current-content derivation and public /2 DTO are reused. Canonical API/React cases for Tử Vi and Thiên Phủ expose no draft text. An isolated in-memory permission test exercises all five source cases through the real executor and HTTP route without fabricating report files or canonical decisions. It preserves positive/negative/CONTESTED/uncertain outcomes and private-data filtering. Existing 23 released interpretations retain actual HTTP→React witnesses.

The production-image-input test failed on independently tested main and research head with the same `V3_SOURCE_OR_DEFINITION_INVALID`. The release branch restores missing current-content inputs (Liêm Trinh09 cohort, Ref001 cohost cohort, relation successor) to its simulation and packaging lists, without weakening assertions. The focused corrected simulation passes. This is distinct from a Docker build. Docker build was attempted before the owner's stop instruction and failed for disk exhaustion; Docker work is now NOT_RUN further — OWNER DEFERRED. No image/deployment success is claimed.

Next: obtain all first-round bundles/verdicts plus an authentic rerun explanation; reconcile duplicate-digest history and any findings. If that cannot be established, perform a new registered review process that explicitly retains and accounts for both earlier rounds. Record actual transcript/agent/hash/request references under existing immutable report/revision tooling; never silently edit a historical approval or reuse approval after content changes. Re-run canonical builder/ledger, source and product regressions. Only then propose a genuine publication change. No automatic merge.

## Exact current identities and review preparation

[canonical-identities.json](canonical-identities.json) records each unchanged content digest, source revision and editorial version. The canonical `prepare-ai-review.mjs --library v3 --star <token>` command successfully exported all five exact-content bundles privately under `.b3/ai-review/`. This does not execute a reviewer or authorize publication. Full transcript and bundle payloads stay outside tracked files.

## Source census / historical checkpoint repair

Full integration exposed census assertions still tied to pre-successor 635/554 source counts. Independent main `a8817dac` reproduces the existing 562-vs-554 graph mismatch. Wave2f legitimately adds five units and46relations; [source-census.py](source-census.py) independently reconstructs the graph using only pinned raw JSON, without importing V2, M6, the planner or evaluator. [source-census.json](source-census.json) records all input LF hashes and independently derived counts:640units,608relations,339components,max52,141missing-reference edges,75external identities. V1/V2 exact identity/status and unknown-provenance assertions remain intact. No unknown operand is resolved by changing a census.

The old fixed-fingerprint regression checkpoints remain byte-identical. A new engineering checkpoint was generated independently from a clean detached `6cb144af` research worktree with the unchanged underlying-layer regression tool (which does not import V2). Each of its four charts differs from e55e only in the same five source-dependent M3/successor hashes; all calculation, calendar, M5 and legacy hashes stay identical. Current runtime output must equal that new checkpoint in every field. This is source-expansion engineering evidence, not an invented classical golden chart. Independent review found no HIGH/MEDIUM issue or loosened assertion; its LOW checkpoint-description inconsistency was corrected.

## Final local validation

Tested implementation: `ecf84c914fe1d4e88f5b2a68d7613fc37e570878` (runtime/source definitions unchanged since `69ff5873`). Final changes after that SHA contain only this evidence documentation. Local PASS is not hosted CI or publication permission.

| Check / exact command | Result |
| --- | --- |
| `node …/v3-m3-menh-wave2f-tu-vi-thien-phu-units/build-units.mjs --check` | PASS, exit0 |
| `node …/v3-m3-menh-wave2f-tu-vi-thien-phu-units/validate-wave2f.mjs` | PASS, exit0 |
| `node …/v3-m3-menh-wave2f-tu-vi-thien-phu-units/tools/verify-witnesses.mjs` | PASS,51/51,9positive/27contested/15negative,all30LIVE_PEER reachable |
| `node --test …/v3-m3-menh-wave2f-tu-vi-thien-phu-units/validate-wave2f.test.mjs` | PASS,42/42; plus both editorial validator files4/4 |
| `node docs/knowledge/research/v3-p2-cell-coverage-ledger-v9/validate-ledger.test.mjs` | PASS,10/10,24.29s |
| `node backend/scripts/registerWave2.mjs --check` | PASS,239registered source units,10private positive-eligible |
| `TEST_JOBS=4 B3_TEST_EXECUTION_REPORT=/tmp/wave2f-backend-execution.json npm test --prefix backend` | Initial invocation FAIL,exit1 after217PASS; see repair history below |
| Complete backend registry sweep after targeted repairs | PASS,288/288files across recorded runs,exact inventory/multiplicity verified; **not a single clean npm invocation** |
| `node backend/test/unifiedEvidenceV2.test.mjs` | PASS,30/30,26.43s |
| `node backend/test/unifiedEvidenceV2V1Compat.test.mjs` | PASS,4/4; source loading occurs before node:test duration |
| `node backend/test/unifiedEvidenceV2Regression.test.mjs` | PASS,4/4,98.35s |
| `npm run test --prefix frontend -- --maxWorkers=1 --minWorkers=1` | PASS,72files/1234tests,exit0,839.61s |
| `node backend/scripts/buildV3Release.mjs --check` | PASS,exit0;23released+5WITHHELD/AI_NO_DECISION |
| `node scripts/release/check-star-ledger.mjs` | PASS,exit0,accepted basea8817dac |
| `node scripts/research/freeze-research.mjs --check` | PASS,exit0;0missing/changed/blob mismatches |
| `RESEARCH_CI_BASE=a8817dac02ff61bddfecbedaacdedd09b434c88e node scripts/research/validate-research.mjs` | PASS,exit0;10packet commands,0problems,base-anchored |
| `node scripts/verification/security-contract-probe.test.mjs` | PASS,1/1,exit0 |
| `npm run lint --prefix frontend`; `npm run build --prefix frontend` | PASS,exit0;built JS contains none of the targeted private unit IDs,parent session or Chinese clauses |
| `node scripts/check-doc-links.test.mjs`; `node scripts/check-doc-links.mjs`; `git diff --check` | PASS,exit0 |
| Docker / browser E2E / hosted CI / deployment | NOT_RUN further: Docker stopped by Owner; HTTP/component coverage used, no browser-only risk; no hosted/deployment claim |

Here `…/` denotes `docs/knowledge/research/`; all commands run from the repository root unless the command names backend cwd. [backend-verification.json](backend-verification.json) records inventory and actual failed/incomplete intermediate runs. An ignored driver imports the canonical `runPool`, `unitTests`, `integrationTests`, `serialTests` and execution-evidence writer, runs only unfinished/terminated files with four workers and the unchanged serial isolation, then executes the canonical migration syntax check. Passed sets are217initial +58first-resume +10final-tail +3repaired UnifiedV2 files =288, with no missing or duplicate registry occurrence. It does not exclude a registered test or change runner behavior.

**Failures and corrections retained honestly:** the initial full run stopped on the strict static-input allowlist; three in-flight files were terminated, not PASSED. Exact canonical cohort paths and sibling-deny rules were repaired and static4/4passes. The first resume stopped on stale UnifiedV2 census literals; three more in-flight files were terminated. V2/V1 compatibility also had an exact +5count mismatch. All were corrected from independently pinned source counts, retaining strict claim/status comparisons. The historical hash checkpoint mismatch was resolved with a separately generated research-head checkpoint while keeping both old fixtures unchanged and comparing every field. An intermediate loopback helper had `runtime` undefined; corrected to the canonical default and retested (including the full14-test wave HTTP/differential file). Temporary dependency relocation initially caused module resolution failure before frontend discovery; the environment path was corrected without package/lockfile changes. No production/domain implementation was altered to satisfy an expected source result.

**Base-vs-regression evidence:** maina8817dac and research6cb144af independently reproduce the same pre-existing V3image-input simulation failure (9/10each). Independently tested main also reproduces the pre-existing UnifiedV2 RuleEgraph mismatch (562actual versus554historical); Wave2f contributes an independently counted5units/46relations beyond it. The final branch fixes the test/source-input bookkeeping and keeps calculation/meaning/gate logic unchanged. Docker attempts before the Owner stop did not yield a successful build; no Docker success is claimed.

Independent source, engineering/security, transcript and final test-oracle review found no unresolved confirmed HIGH/MEDIUM implementation defect. Publication remains BLOCKED solely by unreconciled first-round review history/rerun rationale; both research and release PRs must remain unmerged by this agent.

## PR361 conflict reconciliation, 2026-11-03

Merged main `53c35571ae07d10b6064abb3bda5a4153b71fd15` into research head `8662dfb1088f3cd8e9df5b15220dd9f4650eba83`. Kept both exact cohort definitions and all parent ledger entries/decisions; canonical ordering alone changed. Current artifact:29records,23RELEASED,6WITHHELD. All existing released rows are unchanged. No approval or domain decision was added. Thiên Đồng successor keeps its main-source identity; Wave2f source packets and old regression checkpoints stay frozen. A combined engineering checkpoint records the merge; it differs from the old Wave2f checkpoint only in the four source/provenance-dependent hashes. Both parents' historical checkpoint tests are retained.

Local checks: Wave2 witness suite12/12 PASS after adopting main's151pending-positive count; source/publication validators49/49 passed in the first combined run (which also exposed the two stale pending-count assertions, subsequently fixed). Successor3/3 PASS; checkpoint6/6 plus the added merge-delta assertion1/1 PASS. Real HTTP→React42/42 PASS. Registration, release builder--check, base-anchored ledger, freeze, research integrity(10packet checks,0problems), doc links and whitespace checks PASS. No full backend rerun, Docker build, hosted CI or publication is claimed.
