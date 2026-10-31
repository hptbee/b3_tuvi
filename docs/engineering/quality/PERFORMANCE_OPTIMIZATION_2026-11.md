# Performance and resource optimisation, 2026-11

Scope: existing hot paths on main at `ecad6c3f` (Unified V1 `backend/private/unifiedEvidence/`, `m6Successor/`, shared loaders in
`interpretationV3/`, `m6Evidence/`, `m5P3Adapter/`). No SLO is asserted; the Unified V1 and M6 Successor V2 workloads differ and are not
compared with each other. Engineering measurement only: no domain, publication or authority claim.

## Environment

| Item | Value |
| --- | --- |
| OS / CPU / RAM | Windows 11 Pro 10.0.26300, Intel i7-12700K (20 logical cores), 31.8 GB |
| Node | v22.23.2, `--expose-gc` for the benchmarks |
| Linux | NOT_RUN |
| Noise | Shared workstation (other Codex node processes were running). Differences below roughly 10% on a single run, and every RSS/worker number, are not conclusive. Cold-init and digest results are not noise-sensitive. |

Commands (run from `backend/`):

```text
node --expose-gc scripts/benchUnifiedEvidence.mjs --charts=1,10,100
node --expose-gc scripts/benchUnifiedEvidence.mjs --charts=10,100 --workers=2
node --expose-gc scripts/benchmarkM6Successor.mjs
node --cpu-prof --cpu-prof-dir=<dir> <scratch loader script>        # profiling, scratch only
```

Baseline = unmodified `ecad6c3f`; Optimised = this change. Digest comparison uses a pinned-fingerprint run (below).

## D1 Profiling findings (baseline, one process)

| Finding | Number |
| --- | --- |
| `loadP2Wave1` / `loadP2Wave2` / `loadM6Evidence` | 14.6 s / 5.2 s / 13.2 s |
| CPU spent in `snapshotData` `copy` (`plainSnapshot.js`) | 22.6 s of 36.0 s (63%) |
| `snapshotData` calls / nodes copied during the three loads | 13,813 calls, 44.6 M nodes (about 0.5 us per node) |
| By call site (nodes): `reviewedPacket.js plain()` | 27.3 M nodes, 6,776 calls, 13.4 s (the whole per-unit packet is re-snapshotted per unit and side) |
| `validate.js` / `p2Encoding.js` / `applicability.js` snapshot | 7.6 M / 6.0 M / 3.6 M nodes |
| `reviewedDigest` canonical ordering (`ordered`) | about 3.1 s |
| Ajv validation (`validate16`, `validate35`) | about 2.2 s |
| `fingerprintM6Software()` (293 files) | 24-30 ms per call; **not** a meaningful cost, left unchanged |
| GC | 1.4 s of load CPU; about 2,500 young-generation GCs per 100 charts |

Per-chart (after the loader fix): remaining cost is evaluation (`applicability.js` `visit`/`freeze`, owned by Lead B), canonical JSON and SHA-256
over about 2.6-3.0 MB of evidence per chart, Ajv output validation, and GC. These are inherent to producing and verifying the evidence and were
not changed.

## D2 Changes (all semantics-preserving)

1. `plainSnapshot.js` `snapshotData`: same checks, same limits, same output; implementation only.
   - Descriptors are read per key instead of materialising `getOwnPropertyDescriptors` plus `Object.keys(...).filter(...)` arrays.
   - Dense-array validation uses the exact identity "own keys are `0..len-1` then `length`", which rejects holes and extra properties as before.
   - The cycle `Set` is kept only when `truncate: true`. Without `truncate` a cycle can never succeed (it is walked until `depth`/`nodes` is exceeded,
     which fails the copy), so `{ ok, value, truncated }` is identical.
   - Still never invokes a getter, Proxy trap or `toJSON`; still returns a fresh copy sharing nothing with the input.
2. `reviewedPacket.js` `reviewedDigest`: canonical ordering builds the sorted object directly. Arrays still use `map` (species-aware, as before).
   Any object that has a key which already exists on a fresh `{}` (`__proto__`, `constructor`, `toString`, a polluted key) keeps the original
   `Object.fromEntries` construction, because assignment and CreateDataProperty differ there; digests are identical for those too.

Opus review (round 1) found: (HIGH) the first draft used `'value' in d`, which accepts an accessor when `Object.prototype.value` is polluted; restored
`Object.hasOwn(d, 'value')` and added a pollution test. (MEDIUM) first-draft `reviewedDigest` diverged for array subclasses/species and inherited keys;
fixed as above with tests. (LOW) without `truncate`, a wide cycle costs up to the node limit before failing (same `ok:false`); now documented and tested.

Not done, deliberately:

- No cache of snapshots or of `validateReviewedPacket` results. Callers pass freshly built, mutable, unfrozen packets; an identity cache would be unsafe,
  and re-validation of caller data is a security check. Recommendation only: a loader-owned, deep-frozen packet could be validated once per
  revision (future work, would need its own security review).
- No change to `fingerprintM6Software`, timeouts, heap or worker limits, preview code, or `applicability.js` / `domainContracts` (other leads).

## D3 Verification

### Semantic equality

`test/performanceEquivalence.test.mjs` embeds the pre-optimisation `snapshotData` and `reviewedDigest` verbatim and requires identical results
(ok, value, truncated, JSON key order, digest) over 6,000 and 4,000 deterministic generated inputs, 8 limit sets, structural adversaries, both sides of
every limit boundary, and the four registry JSON files. 6 of 6 pass.

End-to-end digests: the evidence digests include the software fingerprint of `backend/src`, so they necessarily change when any source file changes
(unpinned: base `abc7edc2...` vs optimised `47452064...` for 1 chart, which is expected and says nothing about semantics). To compare semantics, both trees
(baseline in a separate `git worktree` at `ecad6c3f`, optimised here) were run with an identical Node loader hook that pins `fingerprintM6Software()` and the
Unified `moduleFingerprint()` to constants. Result, all equal:

| Workload | Baseline digest | Optimised digest | Equal |
| --- | --- | --- | --- |
| Unified V1, 1 chart | `e077d5495ef2b052...` | `e077d5495ef2b052...` | yes |
| Unified V1, 10 charts | `f3958cd0c7d5ac51...` | `f3958cd0c7d5ac51...` | yes |
| Unified V1, 100 charts | `e343af7d21a406a9...` | `e343af7d21a406a9...` | yes |
| M6 Successor V2, 1 chart | `4709ded1a4a1eea6...` | `4709ded1a4a1eea6...` | yes |
| M6 Successor V2, 10 charts | `54c815ad2d38d34c...` | `54c815ad2d38d34c...` | yes |
| M6 Successor V2, 100 charts | `9973cddc21cb335a...` | `9973cddc21cb335a...` | yes |
| Unified V1, 2 workers (merged vs single thread) | equal in both runs | equal in both runs | yes |

Evidence bytes per chart are unchanged (Unified 2,596,444-2,596,560 mean; M6 Successor 2,963,2xx).

### Before / after

Unpinned runs on the same machine, equal workloads (charts 1/10/100 from the shared cohort picker). "Baseline" and "Optimised" are single runs.

| Metric | Baseline | Optimised | Change | Environment |
| --- | --- | --- | --- | --- |
| Unified V1 cold init (all sources) | 33.7 s | 15.7 s | -53% | Win11, i7-12700K, Node 22.23.2 |
| Unified V1 cold init, pinned run | 32.2 s | 16.3 s | -49% | same |
| Unified V1 100 charts: total / p50 / p95 per chart | 41.9 s / 414 / 485 ms | 34.1 s / 335 / 397 ms | -19% (single unpinned run, not conclusive) | same. Pinned runs: 38.9 s to 36.2 s (-7%), final-code rerun 35.8 s; treat the per-chart gain as small (about 5-10%) and within noise |
| Unified V1 10 charts: p50 / p95 | 356 / 423 ms | 355 / 446 ms | within noise | same |
| Unified V1 first chart (1 chart run) | 665 ms | 725 ms | within noise | same |
| Unified V1 peak RSS (100 charts) | 758 MB | 792 MB | +4% (noise range) | same |
| Unified V1 sampled peak heap (100 charts) | 596 MB | 646 MB | +8% (sampled, noise range) | same |
| Unified V1 post-GC heap | 124 MB | 125 MB | none | same |
| Unified V1 natural GC events / time (100 charts) | 2,508 / 2.68 s | 2,339 / 2.40 s | -7% / -10% | same |
| Unified V1 evidence bytes / chart | 2,596,560 | 2,596,560 | none | same |
| Unified V1, 2 workers, 10 charts: per-worker load / total wall | 38.3 s / 41.7 s | 18.6 s / 21.7 s | -51% / -48% | same |
| Unified V1, 2 workers, 100 charts: total wall | 64.5 s | 51.6 s | -20% | same (other load present) |
| Unified V1, 2 workers process peak RSS (100 charts) | 1,477 MB | 1,382 MB | -6% (noise range) | same |
| M6 Successor V2 sequential init (pinned) | 36.8 s | 19.0 s | -48% | same |
| M6 Successor V2 whole benchmark wall (init + all cohorts + repeat) | 113.2 s | 87.7 s (rerun on final code: 98.2 s) | -13% to -23%, dominated by init | same (pinned) |
| M6 Successor V2 100 charts: aggregate p50 / validate p50 | 349 / 175 ms | 342 / 143 ms (final-code rerun 372 / 159) | within noise | same |
| M6 Successor V2 evidence bytes / chart | 2,963,252 | 2,963,252 | none | same |
| M6 Successor V2 process max RSS | 738 MB | 765 MB | +4% (noise range) | same |
| M6 Successor V2 2-worker cold wall (10 charts) / sampled RSS peak | 45.7 s / 1,085 MB | 23.1 s / 861 MB | -49% / -21% | same |
| Preview worker startup (plain) | 15.2-16.1 s | 6.1-6.5 s | -60% | same |
| Preview worker startup under c8 coverage | 21.3 s | 11.7 s | -45% | same |

Memory is essentially unchanged because the change removes CPU work, not retained data; no heap, worker or timeout limit was changed.

### PREVIEW_STARTUP_TIMEOUT

Not reproduced on this machine, so this is NOT a confirmed fix. Under c8 coverage the baseline `interpretationV3LocalPreview.test.mjs` passes in 23.7 s;
the preview worker's startup (`createLocalEvaluator`, a synchronous load of the same registries) takes 15-16 s plain and 21.3 s under c8, against the
fixed 30 s limit in `preview/transport.js`. Likely cause: that startup is dominated by the `snapshotData` registry load profiled above, so coverage
instrumentation plus CPU contention (such as a parallel full run) could push it past 30 s. The change adds headroom: startup under c8 is now 11.7 s
(headroom 8.7 s to 18.3 s). Preview code and the timeout were not changed. A timeout under contention was not forced here.

## Recommendations for Unified V2 (Lead C)

- Reuse the optimised `snapshotData`; avoid re-snapshotting the same immutable source per chart or unit.
- Prepare revision-bound immutable sources once per worker; do not call `fingerprintM6Software` or hash module files per chart (cheap at about 28 ms, but needless).
- Keep per-chart canonical-JSON hashing single-pass; it and the Ajv output check are the main remaining per-chart costs along with evaluation.
- Do not add unbounded caches; key anything shared by exact source revision and keep it bounded.
