# M5/P3 security and performance evidence

Runtime/benchmark commit: `75f2969843b175e4a5e72b82f33eb1d42bb3b99b`.
Adapter dependency: `63932bb22252444cc3fcbe3aaba139fca7f36fa1` ([PR #310](https://github.com/hptbee/b3_tuvi/pull/310)).
Benchmark ran with a clean working tree. Subsequent changes add this aggregate
report only. No M3 cross-wave benchmark, protected evaluator, research, decision,
publication or shared Rule E implementation is changed.

Machine-readable measured data: [benchmark.json](benchmark.json). Values below
are observations on one shared cloud environment, not approved SLOs or domain
validation. No chart inputs, private AST or individual evidence objects are stored
in the report. Hashes summarize deterministic private outputs, not anonymization
or authorization tokens.
Recorded JSON SHA-256: `43c0503c1e3e939573650468528ba78306f2ab9d75ba2222765a668db5dc3ed8`.
This pins the measured artifact; reruns produce new timing data, while the semantic
hashes below are deterministic for the stated source/code/cohort.

## Environment and exact commands

Linux x64, Node v24.19.0; reported CPU AMD EPYC 9V74 80-Core Processor, five visible
logical CPUs / four available parallelism. OS-visible memory 35,743,760,384 bytes;
V8 heap limit 4,496,293,888 bytes. These are the environment's reported limits,
not dedicated hardware or a guaranteed container allocation.

From `backend/`:

```sh
node --test --test-isolation=none test/m5P3Adapter.test.mjs test/m5P3Security.test.mjs
node --expose-gc scripts/benchmarkM5P3.mjs --sizes=1,10,100,1152 --repeat=2 > /tmp/m5-p3-benchmark.json
```

Four sizes are prefixes of the deterministic 1984–1995 × 12 months × hours
{0,6,12,18} × genders {1,-1}, day-15 cohort. Every item uses canonical B3 casting.
All 1,152 natal calendar results in the full cohort were COMPUTED. These are
ENGINE_CAST comparisons, not independently certified natal goldens or prevalence
estimates. No synthetic chart moves enter the main benchmark.

The script starts separate fresh Node processes for cold M5 and cold adapter
observations, then one warm process after one warm-up chart. OS caches are not
reset; JIT is not asserted fully converged. The initial full measurement overlapped
the parent's short unit startup, so a clean full run without parent tests was used
for this report. All four semantic hashes agreed across those two measurements;
timing differences are not presented as optimizations.

## Cold and warm results

Cold workers, one observation each:

| Phase | M5 baseline | Adapter |
| --- | ---: | ---: |
| Import + source initialization | 352.41 ms | 408.45 ms |
| First structural evaluation | 8.32 ms | 6.92 ms |
| First projection | not applicable | 7.12 ms |
| Total process-local first run | 370.43 ms | 432.22 ms |
| Lifetime peak RSS | 86.66 MiB | 88.16 MiB |
| Evidence output, same cold chart | 13,351 bytes | 42,816 bytes |

The lower single adapter evaluation is noise/order/JIT-sensitive, not a speedup
claim. Cold initialization includes source loading; worker spawn is outside the
reported worker-local timers. Baseline includes no adapter projection/validation.

Warm per-chart timings, milliseconds:

| Charts | M5 evaluation mean / p95 | Adapter evaluation mean / p95 | Projection mean / p95 | Adapter total mean / p95 |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 2.151 / 2.151 | 1.415 / 1.415 | 2.656 / 2.656 | 6.241 / 6.241 |
| 10 | 1.187 / 1.832 | 1.044 / 1.956 | 2.126 / 3.177 | 4.974 / 5.699 |
| 100 | 0.884 / 1.476 | 0.908 / 1.577 | 2.175 / 3.513 | 5.063 / 9.119 |
| 1,152 | 0.708 / 1.076 | 0.702 / 1.046 | 1.870 / 2.852 | 4.189 / 5.990 |

Adapter total is backend recast/preparation + evaluation + projection, not just
formation evaluation. On the full cohort, mean adapter preparation was 1.616 ms.
Baseline casting/digest was 0.948 ms and M5 preparation 0.510 ms, both reported
separately rather than hidden in evaluation. The warm process holds both baseline
and adapter modules for comparison.

Two repeated calls per chart assert byte-identical complete DTOs. At 1,152 charts,
2,304 repeated evaluations averaged 0.687 ms (p95 1.013); repeated projections
1.846 ms (p95 2.783). No result cache is used. Validation, sampled every 32 charts,
does another complete rederivation: 36 full-cohort samples averaged 4.681 ms
(p95 6.351). It was not timed or claimed for every one of the 1,152 charts.

Full-cohort wall time was 14.56 seconds including comparisons, repeated checks,
validation samples, peer diagnostics, serialization/hash aggregation and yielding;
it is not 1,152 times the primary adapter-total timer.

## Memory, GC and bounded evidence

| Charts | Sampled peak RSS | Sampled peak heap | Lifetime max RSS | Post-GC heap delta | Observed GC entries / duration |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 91.09 MiB | 14.48 MiB | 91.09 MiB | +0.492 MiB | 2 / 6.75 ms |
| 10 | 90.98 MiB | 29.84 MiB | 91.46 MiB | +0.253 MiB | 9 / 12.31 ms |
| 100 | 190.95 MiB | 79.65 MiB | 192.39 MiB | +0.515 MiB | 41 / 61.78 ms |
| 1,152 | 232.36 MiB | 101.46 MiB | 233.01 MiB | -0.596 MiB | 235 / 389.20 ms |

Post-GC heap after the full run was 13,618,840 bytes, 0.596 MiB below that run's
post-GC start. Across all warm sizes it ended about 0.690 MiB above the first
warm run's start. Neither observation proves absence of leaks under all workloads.
RSS can stay allocated after GC. Sampled peaks can miss brief
transients; maxRSS is OS-reported process-lifetime maximum and cannot be reset
between warm sizes. One final forced collection is included in each run's GC
delta; the initial forced collection is excluded. GC kind counts are in the JSON.

Only one chart's full evidence is processed at a time. Small timing arrays and
aggregate counters are retained; no full-evidence cohort is accumulated. Capability
state is WeakMap-owned. Mean output size was 42,705.18 bytes; maximum 43,782 bytes
on the full cohort, versus the adapter's 2 MiB serialized ceiling. The ceiling
does not bound all traversal/heap allocations.

The existing preview worker's 256 MiB old-generation limit is **not** a 256 MiB
RSS budget. This separate benchmark cannot certify combined P3/P4 worker memory,
concurrent requests or transport deadlines. Profile the complete consumer after
explicit integration authorization; do not silently raise worker limits.

## Peer overhead and semantics

Canonical evaluation always includes the registered FREL-01 and all seven M5
members. The API cannot independently remove the fixed default relation, so the
isolated cost of FREL-01 is NOT_SEPARATELY_IDENTIFIABLE without changing the engine.
The script does not claim to measure it directly.

An explicitly synthetic diagnostic adds 32 `NONE` edges through M5's test seam,
outside the adapter. All statuses must remain equal to the canonical control.
On the first 100 charts of the full run, paired means were 0.716 ms baseline and
0.748 ms stress (delta +0.032 ms). A single-chart delta was negative due to timing
noise and is retained in JSON. This is non-activating relation-scaling evidence,
not a source-authorized cross-wave context or a performance guarantee. It does
not demonstrate approved LIVE_PEER/cross-palace interoperability.

Every main-cohort M5 result was byte-equivalent through the adapter: 8,064 rows
for 1,152 charts, plus repeat determinism. Observed structural codes were APPLIES,
DOES_NOT_APPLY and UNRESOLVED. FD-02 had 182 structural APPLIES; FD-06 had 154.
All retained unavailable interpretation and WITHHELD publication. No real
APPLIES_UNDER_CONVENTION, EXCLUDED, CONTESTED or NOT_EVALUABLE witness is inferred
from this cohort. Their vocabulary/engine precedence remains covered by synthetic
mapping and existing M5 tests, not fabricated natal inputs.

Deterministic complete-output SHA-256 values:

| Charts | Semantic output SHA-256 |
| ---: | --- |
| 1 | `c3b5f27e5e6962d96d4d09c852ba6fe417d3cbf577514441ef8dcb3cf34cb085` |
| 10 | `d34670b5f9166073a61f661765a997a4ffa76032cc9a94badab00b38522f2e4b` |
| 100 | `a33f2bf806cd5c13f2b04651573b89cc96aaae50fea529a9320a40a2a2c01d53` |
| 1,152 | `bd690e8536c255e6d6c0b695109ffa4c58c1b4d6b9d8f856a87e086af9992172` |

## Independent reproduction

The full benchmark was independently rerun on a second machine at commit
`dadaae343977d4c362871296c212e33be6b25dfd` with a clean working tree
(`workingTreeDirty: false`). `backend/src` and `backend/scripts/benchmarkM5P3.mjs`
are byte-identical to the original benchmark commit `75f29698`. The script only
writes to stdout, so its output was captured to a new file; the original Linux
[benchmark.json](benchmark.json) is unchanged. Machine-readable data:
[benchmark.windows-repro.json](benchmark.windows-repro.json), SHA-256
`0d277803066c2673a24c408b8f7c37af2b421b5da9b18a823e62917968bd86e0`.

Environment: Windows 11 Pro (win32 x64), Node v22.23.2, 12th Gen Intel(R) Core(TM)
i7-12700K, 20 logical CPUs / 20 available parallelism, 34,107,621,376 bytes
OS-visible memory, V8 heap limit 4,345,298,944 bytes. A developer desktop, not a
dedicated benchmark host. From `backend/` (Git Bash):

```sh
node --expose-gc scripts/benchmarkM5P3.mjs --sizes=1,10,100,1152 --repeat=2 > ../docs/engineering/quality/m5-p3/benchmark.windows-repro.json
```

| Metric (1,152-chart run unless stated) | Original (Linux, Node 24) | Reproduction (Windows, Node 22) |
| --- | ---: | ---: |
| Cold M5 total first run | 370.43 ms | 250.61 ms |
| Cold adapter total first run | 432.22 ms | 273.97 ms |
| Warm process initialization | 395.40 ms | 258.39 ms |
| Adapter total per chart, mean / p95 | 4.19 / 5.99 ms | 3.09 / 4.22 ms |
| M5 baseline evaluation, mean / p95 | 0.71 / 1.08 ms | 0.49 / 0.82 ms |
| Adapter projection, mean / p95 | 1.87 / 2.85 ms | 1.37 / 1.85 ms |
| Validation (full rederivation), mean / p95 | 4.68 / 6.35 ms | 3.70 / 4.93 ms |
| Wall time, 1,152 charts | 14,558.67 ms | 10,653.01 ms |
| Lifetime max RSS | 233.01 MiB | 111.28 MiB |
| Sampled peak heap used | 101.46 MiB | 44.57 MiB |
| Heap growth after final forced GC | -624,952 bytes | -604,544 bytes |
| Evidence bytes, mean / max | 42,705.18 / 43,782 | 42,705.18 / 43,782 |
| Peer stress mean delta (100 charts) | 0.03 ms | -0.02 ms |
| GC events observed | 235 | 870 |

All four semantic output hashes (1, 10, 100 and 1,152 charts) and all four
per-definition outcome histograms are identical to the original run, so the
private outputs are byte-deterministic across platforms and Node major versions.
The adapter-to-baseline cost ratio is similar on both machines. Timing, RSS and GC
counts differ with hardware, OS, Node version and V8 GC heuristics; the faster
desktop numbers are not an optimization claim, and neither run is an SLO.

## Security, review and remaining integration work

New adapter+security tests: **14/14 PASS** (7 adapter, 7 security). Security covers
caller definitions/sources/root/relations, synthetic ID/provenance impersonation,
coherently rehashed evidence, interpretation grants, qualifiers/exclusions,
duplicate/missing/stale/foreign peers, unknown profiles/conventions, getters,
proxies, pollution, depth/size attacks, mutation and cross-chart contamination.
Whole-source import isolation finds no public, narration, formation-release,
canonical P3/P4 or preview consumer of the new module. No extra HTTP smoke or
browser test duplicates #305; no full backend suite duplicates Codex 1's work.

PR1's 12 focused M5/P3/P4/import files passed, including its existing 1,152-chart
M5 regression. Source SHA and evidence determinism checks passed. Ledger and
V3 builder checks remain unchanged (four WITHHELD); inherited Wave2 integrity
failures are disclosed separately and are not fixed in this scope.

Independent PR1 review found MEDIUM M5P3-R01 (rejecting huge containers after full
stringify), fixed with incremental byte accounting and re-reviewed. Its adversarial
measurement improved from 429.56 ms / 134.78 MiB transient heap growth to 9.10 ms /
7.85 MiB; the remaining snapshot traversal is not a serialized-budget violation.
No cohort speedup or domain optimization is claimed.

Independent PR2 code/security/performance review found no confirmed HIGH/MEDIUM.
The reviewer independently passed security 7/7 and a one-chart benchmark smoke,
including matching semantic hash. The full 1,152-chart report was inspected, not
rerun by that reviewer; a later independent full rerun is recorded in
[Independent reproduction](#independent-reproduction). Review is not source authentication, D-2 adoption, editorial
approval or publication authority.

Projection/hashing and cold module/source initialization are the principal added
costs. No remaining measured bottleneck justifies a semantic change, unsafe cache
or speculative optimization in this preparation PR. Future optimization should
profile a real authorized consumer and retain byte-equivalent results, exact
revision keys and bounded lifetimes.

Read [M5/P3 adapter handoff](../../M5_P3_ADAPTER_HANDOFF.md) for the required typed
formation/star references, anchor/overlap reconciliation, full peer-context and
status/qualification rules. Claude's shared Rule E work must provide approved
cross-wave semantics before wiring this adapter. D-2/source qualification and
separate publication gates remain open. Method NONE, content null, interpretation
execution NONE and publication WITHHELD remain enforced.

Hosted CI NOT_RUN / PENDING_QUOTA; no workflow dispatch. PR2 depends on PR1 and is
not independently mergeable before its adapter dependency. No auto-merge.
