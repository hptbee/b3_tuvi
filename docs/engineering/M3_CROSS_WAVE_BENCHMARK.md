# M3 cross-wave Rule E: engineering benchmark

Scope: `backend/src/knowledge/semantics/interpretationV3/crossWave.js` evaluates the Wave 1 registry (406 handles) and the Wave 2 registry (204 handles) together, 610 handles, which is above the 512-handle batch bound. The bound is unchanged. This is private engineering evidence only. No route, no publication, no new interpretation authority. Every record stays WITHHELD.

Reproduce: `node --expose-gc backend/scripts/benchCrossWave.mjs --charts=1,10,100 --cohort [--witnesses]` (read-only, writes nothing, prints JSON). Environment: Node v22.23.2, win32-x64, a single process, otherwise idle workstation. The numbers are one workstation's wall-clock figures, not a production SLO.

## How evaluation is bounded

1. The planner joins every registry into one identity pool (one handle per unit id; the same handle in two registries is one unit).
2. Relations form an undirected graph over the pool. Connected components are the unit of evaluation, because Rule E only ever looks at a unit's relation peers.
3. Whole components are packed deterministically (sorted by first unit id) into batches of at most 512 handles and evaluated by the existing `evaluateV3Batch`. A component is never split.
4. Fail-closed: conflicting or asymmetric relations, `REPLACES_RIGHT`, conflicting identities, more than 8 registries, 2,048 units, 8,192 edges, or a component larger than 512 are refused and are never truncated.

Real data: 610 units, 532 relations, 338 components, largest component 42, 2 batches per chart, 0 pinned relations that join two registries. A relation that did join two registries is covered by a real LIVE_PEER witness (`CSI-v1-tu_vi-menh-16` and `-22`): evaluated apart it is `CONTESTED` on a missing peer, evaluated through the planner it equals the single-registry result.

Peers outside both registries: 113 relations point at a unit that is in neither registry. 66 carry an external identity (45 of them with a literal absence guard) and 47 are unencoded peers (26 with an absence guard). 24 of the 113 are LIVE_PEER (23 guarded, 1 unguarded); all are handled conservatively (an unproven absent peer is UNRESOLVED and contests a positive; it never creates one).

"Live peer edges" in the table (`livePeerEdges` in the script) counts every live peer evaluated for a chart across all 610 units, whichever registry it sits in. It is not a count of cross-wave relations; that count is 0.

## Results

All figures are per chart evaluation of all 610 units unless stated.

| Charts | Evaluation p50 / p95 / max (ms) | Mean (ms) | Compact evidence (bytes, mean / max) | Peer evaluations (total, per chart) | Live peer edges | Sampled peak heap (MB) | Heap growth after GC (MB) | Peak RSS (MB) | GC events during the run | Repeatable (two in-process passes) |
| ---: | --- | ---: | --- | --- | ---: | ---: | ---: | ---: | --- | --- |
| 1 | 209.8 (cold) | 209.8 | 303,982 / 303,982 | 951 / 951 | 5 | 95.1 | 7.5 | 223 | 0 | yes |
| 10 | 111.5 / 123.2 / 123.2 | 113.2 | 303,937 / 304,074 | 9,510 / 951 | 18 | 107.7 | 0.4 | 243 | 1,146 (678 ms) | yes |
| 100 | 108.1 / 121.6 / 137.6 | 110.3 | 303,955 / 304,458 | 95,100 / 951 | 352 | 173.0 | -0.8 | 262 | 197 (160 ms) | yes |
| 1,152 (representative cohort) | 106.9 / 126.9 / 207.8 | 110.1 | 303,918 / 304,458 | 1,095,552 / 951 | 4,997 | 187.4 | 0.2 | 307 | 1,971 (1,298 ms) | yes |

- Chart preparation (outside the evaluation): about 1.5 to 2 ms per chart (p50 1.54 ms on the cohort).
- Registry initialisation, once per process: Wave 1 about 13.0 s, Wave 2 about 4.9 s, 17.9 s combined (pinned-file hashing, JSON parse, compile and prepare of every unit), heap after init 95 MB, RSS 223 MB. It is never paid per chart.
- Cold first chart 118 to 210 ms against a warm p50 of about 107 ms. This is JIT warm-up only.
- Cache: none is implemented. Results are never cached and nothing is retained between charts except the pinned registries and a WeakMap-owned per-chart handle, so there is no unbounded structure. Cache effectiveness is therefore not applicable (hit rate undefined); the cold-versus-warm column is the only warm-up effect.
- Evidence size: cross-wave compact evidence is about 304 KB per chart (0.29 MB). The existing full per-registry envelopes for one chart are 4.70 MB (Wave 1, 223 units) and 8.48 MB (Wave 2, 209 units) against the 8 MiB and 16 MiB ceilings. The full cohort total of 350 MB of evidence was streamed, hashed and dropped; at most one chart's evidence is alive at a time.
- Memory: heap returns to its pre-run level after GC for every cohort size (growth 0.2 MB after 1,152 charts). Peak sampled heap 187 MB; process peak RSS 307 MB for the cohort run.
- GC pressure: observed with `PerformanceObserver('gc')`. Mostly minor scavenges; maximum single pause 24 ms; about 1.3 s of GC across the 1,152-chart first pass of about 127 s (about 1%).
- Per-chart cost shape: 951 peer evaluations per chart, constant, because the relation graph is fixed. Cost is linear in charts; there is no super-linear growth between 10, 100 and 1,152 charts.

## Determinism

- In-process: each cohort size was evaluated twice over the same inputs, each chart prepared afresh. The SHA-256 running digest over every chart's compact evidence is identical between passes for all four sizes (`repeatable: true`). The only field excluded from the digest is `calculationRevision`, a per-preparation UUID that binds evidence to one prepared chart; it is the sole difference between two preparations of the same input (verified by diffing two evidence objects).
- Across processes: two separate Node processes (separate cold starts) produced identical digests for every size.

| Charts | SHA-256 of per-chart evidence digests (both processes) |
| ---: | --- |
| 1 | `d66a2ae776421bb95c9831c02bad48df1fb9e2a5a53f96a551c891b83746c711` |
| 10 | `e97d7c8098e1fb1e6035d8df0541e488c9f33a54ab8120d2d8173a317209a266` |
| 100 | `e233ce7d7fc624a598386da2ffdc082a567ec1f8acea6772f4aa0a3bc2b4aad1` |
| 1,152 | `7cc52504d43724a7db8581c86406968ce957ba0a9627811566c56ec81c8a03bb` |

## Partition independence on real witnesses

`--witnesses` evaluates every distinct ENGINE_CAST witness cast (496 distinct casts from the 386 Wave 1 and 1,051 Wave 2 witnesses) for each registry alone and across both registries, and compares the full applicability outcome of every unit (result, peers, traces, errors) by digest. Result: equal on all 496 casts, 0 differences (about 301 ms per cast for the double evaluation, total 149 s). The unit test `interpretationV3CrossWave.test.mjs` asserts the same result on a sample plus a partition sweep (2, 3, 5 and 8-way random partitions, reversed registry order) and the synthetic demonstration that a relation crossing registries changes the per-registry outcome but never the cross-wave one.

## Not measured

Wall-clock under production load, HTTP and serialisation cost (no route exists), multi-process concurrency, Windows-versus-Linux differences, hosted CI.
