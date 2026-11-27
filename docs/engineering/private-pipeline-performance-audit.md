# Private pipeline performance and cache audit

Starting main: `c6bd21f81a6ec9e7707e66f535a4d4e7e8b33b96`. Pre-PR #961: `899ab31d3a090b168760987b2628239d7d2af72f` (first parent of merge `0e088bd26ed183876f149f12a95a8ddf29ca8d84`). These revisions differ by subsequent changes as well as #961. The baseline process used the current checkout as its working directory; no process.cwd() calls were found in the baseline private and knowledge/data directories, but transitive cwd dependence was not ruled out.

## Reproduction and measurements

Use two separate checkouts with installed backend dependencies. Replace the quoted example paths below with their actual paths. Run from this checkout, sequentially and without other heavy workloads:

```powershell
node --expose-gc backend/scripts/benchmarkPrivatePipeline.mjs --root="C:/path/to/baseline" --warmup=1 --rounds=3 > baseline.json
node --expose-gc backend/scripts/benchmarkPrivatePipeline.mjs --root="C:/path/to/current" --warmup=1 --rounds=3 > current.json
$b = Get-Content -Raw baseline.json | ConvertFrom-Json
$a = Get-Content -Raw current.json | ConvertFrom-Json
foreach ($n in $b.workloads.PSObject.Properties.Name) { "$n : " + (($b.workloads.$n.outputSha256ByCase | ForEach-Object -Begin { $i = 0 } -Process { $_ -eq $a.workloads.$n.outputSha256ByCase[$i++] }) -join ',') }
node --test backend/test/privatePipelineCacheCorrectness.test.mjs
```

Node v22.23.2, Windows 10.0.26300.0 x64, Intel Core i7-12700K. Seven fixed real-cast inputs; one warm-up cohort; three measured cohorts (21 observations per function). Median / P95 milliseconds and call-time-derived throughput per second:

| Workload | Baseline median / P95 | Main median / P95 | Baseline / main calls/s |
| --- | --- | --- | --- |
| Whole chart | 462.567 / 716.095 | 292.838 / 363.825 | 2.010 / 3.247 |
| Temporal pilot | 438.723 / 517.178 | 113.303 / 144.444 | 2.280 / 8.430 |
| Consistency auditor | 2225.652 / 2739.231 | 1149.572 / 1300.915 | 0.437 / 0.877 |

First invocations in workload order were 1722 / 629 ms, 350 / 217 ms, and 33804 / 40832 ms (baseline / main). These are not independent process-cold measurements: module imports and earlier workload initialization are excluded, and OS caches are uncontrolled. P95 is coarse with 21 samples. Throughput excludes digesting, garbage collection, and harness gaps.

Forced-GC heap samples in bytes after warm-up and each measured cohort were: whole chart baseline 48227288, 48809224, 48913664, 49133248; main 48142936, 48704536, 48908824, 49118224. Temporal baseline 48815904, 48001904, 48077384, 48150304; main 48775000, 48894760, 48849648, 48937912. Auditor baseline 156990488, 158089320, 158342416, 158187560; main 156447896, 157333840, 157663152, 157967496. These limited checkpoints do not establish leak freedom.

Complete JSON output SHA-256 matched all seven baseline/main cases for whole-chart and temporal workloads. All seven auditor output hashes differed; subsequent main changes mean this comparison alone does not attribute the difference to #961. Do not claim full digest parity. The test also independently compares current pipeline layer/result digests with the pre-optimization sorted-JSON hash algorithm.

## Historical Anti 1 handoff: context reuse

PR #983 (`556ab2da`) subsequently fixed the context-reuse defects described below. The three regression cases in this PR now run as required tests rather than TODOs. The M6/M7 report reconciliation remains separate.

`backend/private/phiTinh/temporalAndThreePlate.js` has three reproducible failures in its exported context-taking API. Severity is unclassified pending an assessment of whether reuse is supported; ordinary pipeline entry points construct call-scoped contexts, and cross-request leakage is not established.

1. `resolveCtxView` updates the view key without invalidating dependent cached calculations. Evaluate birth `1990-06-15 08:00`, gender 1, for 2026-06-01 and then 2027-06-01 with the same context: the latter reports viewing lunar year 2026 and age 37; fresh evaluation reports 2027 and age 38.
2. `resolveCtxNatal` does not bind its cached natal result to birth input. Reuse a context for that birth, then change the birth year to 1991: the old digest `05e2a1f295a61205cbd8a1ada64521830fc2fd888ce6b42574e299631ebf7525` and age 37 persist; fresh evaluation yields `8087be700324a6cb64ce1b084c48d21844fb9338e45daec912b1af77448717fd` and age 36.
3. A date with matching day/month/year and an extra property bypasses validation on a cache hit: reused context returns success; fresh evaluation returns `INVALID_VIEW_DATE`.

The three cases in the test file are enforced regression specifications. Consider binding the context to validated chart/date inputs or invalidating all dependent entries and revalidating each new input. The suite is not registered in `backend/scripts/runTests.mjs`, which is in PR #963's active scope; Anti 1 should register it after coordinating that overlap. No runtime files are changed here.


## Existing consistency validation failure

At `c6bd21f`, `node docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs --check` exited 1 with `DRIFT detected`. The targeted five-file integration run had 38 passes and one failure: `wave16CalendarAndRuntimeIntegration.test.mjs` compares a recomputed digest `c4084f2d5a9a772acffe5d8e6ea1cf9fca053001a3e2289a42fc5a1c997d5652` to recorded `9403917ad9dbabfdddf603473cf4c905a8007cfb0aa7de7aad5159910ee367c3`. The public/private HTTP isolation subtest passed within that run. Neither the artifact nor the expected hash was changed.

In a field-level comparison of the first benchmark auditor case across the two revisions, only `chartIdentity.bridgeDigest` and `auditDigest` differed; all other auditor fields matched. PR #965 subsequently modified the bridge and the consistency report predates that change, but causation has not been isolated. Anti 1 should trace the bridge digest input and determine whether behavior or the recorded artifact is wrong before updating any expectation. The 7/7 auditor digest mismatch remains unresolved.

## Post-PR #983 / PR #986 / Wave 23 verification & measurements (2026-11-27)

Merged `origin/main` (`d822dc7b`, incorporating PR #983 `556ab2da` and PR #986 `9831420e`) into `anti2/wave23-pr976-finalize` (`9763e519`) cleanly with zero conflicts. Note that `backend/private/**` and `backend/src/**` on the merged branch are identical to `origin/main` (`d822dc7b`).

### M6/M7 consistency reconciliation (PR #986)

- `node docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs --check` passed without regenerating digests: `7 charts, 0 private gaps, 0 Anti 1 shared-runtime gaps, 0 invariant violations, digest=b6fc74549cce9c4d...`.
- `backend/test/m6m7Wave12Consistency.test.mjs`, `backend/test/m6m7Wave15SharedIntegration.test.mjs`, and `backend/test/wave16CalendarAndRuntimeIntegration.test.mjs` all passed on the merged tree.

### Temporal context cache verification & runner registration (PR #983)

- `backend/test/privatePipelineCacheCorrectness.test.mjs` is registered in `backend/scripts/runTests.mjs` (`integrationTests`, 0 `todo`/`skip` markers) and passes alongside `backend/test/runTestsScheduling.test.mjs`, `backend/test/runTestsPool.test.mjs`, and `backend/test/temporalAndThreePlate.test.mjs`.
- Verified scenarios: view-date cache invalidation across Tết and uncertain boundaries, natal input identity binding, in-place mutation of both `birth` and `viewDate`, strict validation before cache hit, seeded `createTemporalEvalContext` validation (including rejection of malformed/mismatched seeds), cross-request `Promise.all` isolation, and fail-closed rejection of non-plain, circular, unexpected-key, getter, `__proto__`, and `Proxy` inputs with zero traps fired.
- Caveat observed during read-only inspection of `backend/private/phiTinh/temporalAndThreePlate.js`: `createTemporalEvalContext(null)` throws `TypeError` on parameter destructuring, and `canSeedChart(input, chart, digest)` does not check `convertB3(input)`, `hour`/`gender` bounds, `snapshotData(chart)` / Proxy-safety on `chart`, or `chart`-to-`input` structural binding if an arbitrary `chart` + matching `chartDigest(chart)` pair is supplied directly to `createTemporalEvalContext`.

### Controlled benchmark run (`9763e519`, 2026-11-27)

Command: `node --expose-gc backend/scripts/benchmarkPrivatePipeline.mjs --warmup=1 --rounds=3`
Environment: Node `v22.23.2`, Windows `10.0.26300` x64, `12th Gen Intel(R) Core(TM) i7-12700K`. Seven fixed real-cast inputs, 1 warm-up cohort, 3 measured cohorts (21 observations per workload):

| Workload | First invocation (ms) | Warm median / P95 (ms) | Throughput (calls/s) | Post-GC heap checkpoints (bytes) |
| --- | --- | --- | --- | --- |
| Whole chart (`evaluateWholeChartPipeline`) | 1315.758 | 486.989 / 676.716 | 1.867 | 48109192, 48649256, 48881024, 49084088 |
| Temporal pilot (`evaluateTemporalPilotOnChart`) | 158.522 | 130.833 / 222.038 | 7.263 | 48753240, 48867744, 48830480, 48902576 |
| Consistency auditor (`auditM6M7ConsistencyOnChart`) | 19486.141 | 697.019 / 789.608 | 1.449 | 156492656, 157455864, 157053160, 157929112 |

Single-subject `temporalAndThreePlate.js` 4-entrypoint check (`1982-08-15 16:00 M`, `2026-06-15`, 21 warm samples): uncached cold `222.37 ms`, `createTemporalEvalContext` first pass `53.204 ms`, warm context-reuse median `5.017 ms` / P95 `5.473 ms`, with bit-identical complete JSON SHA-256 digests (`2435bdcd...`, `325d1464...`, `eccff072...`, `e2e6091e...`) across uncached, cold-context, and warm-context calls.
