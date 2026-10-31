# M6 private foundation verification

Baseline `6bd3732816feb342af75a1274b1e5d8a4c6d039a` (#314).
**Tested implementation:** `07894358668163fd8562428790a08425eadea2bc`.
The subsequent report-only commit adds these measurements; no runtime or tests
change. This is local engineering evidence, not domain adoption, editorial
approval, publication, source authentication or an exact-head hosted CI result.

## Capability boundaries

| Capability | Implemented | Tested | Blocked |
| --- | --- | --- | --- |
| Private M6 evidence schema | Versioned strict wrapper and capability validator | 15 new unit/security tests | Not a public or narrative contract |
| 12-palace aggregation | P5-based deterministic library and indexes | Three canonical casts and original P4 membership | Expanded M3 cross-wave input pending |
| Source attribution | Original source spans/digests, unit/condition/exclusion/result pointers | Native SHA span comparisons; complete P5 library equality | Authentication/rights unresolved |
| Contradiction preservation | Existing relations, disputes, contested unit IDs | Ref001 and mutation controls | No new Rule E or polarity-derived conflicts |
| VCD readiness | Empty/main-star facts, opposite geometry, section-scoped source reference | Occupied/empty casts; partial-chart refusal | D-5; no borrowing or copied units |
| Whole-chart evidence index | Palace/natal/fact/domain/gap references | Complete unique unit accounting | No overall reading, D-4 |
| Sentence attribution contract | Inert citation references only | Forged eligibility/claims rejected | No sentence generation or entailment/review authority |
| M5 compatibility | Explicit missing trusted-input/peer prerequisite | No fake M5 result injection; existing adapter tests | D-2 and cross-wave input contract |
| Security boundaries | Opaque capabilities, bounds, snapshot, immutability, no public imports | Tamper/replay/resource/import tests | No production authorization/transport introduced |
| Performance | Bounded three-cast measurements below | 18 deterministic aggregation/projection runs | Combined worker/concurrency budgets unverified |

## Exact local checks

From repository root unless noted:

| Command / selection | Result |
| --- | --- |
| `node --test backend/test/m6Evidence.test.mjs backend/test/m6EvidenceSecurity.test.mjs` | **PASS 15/15**, 9 evidence tests +6 security tests; final committed repeat 32040.98ms |
| Existing `runPool(files,3)` from `backend/scripts/runTests.mjs`, ten files listed below | **PASS 101/101**, ten files, no skipped/failed cases |
| `node backend/test/runTestsPool.test.mjs` | **PASS**, registration/orchestration assertions |
| `node scripts/check-doc-links.mjs` | **PASS**,1308 Markdown files |
| `node scripts/check-doc-links.test.mjs` | **PASS**, all assertions |
| `RESEARCH_CI_BASE=6bd3732816feb342af75a1274b1e5d8a4c6d039a node scripts/release/check-star-ledger.mjs` | **PASS**, trusted base anchored |
| `node backend/scripts/buildV3Release.mjs --check` | **PASS**, all four public V3 units WITHHELD / AI_NO_DECISION |
| `RESEARCH_CI_BASE=6bd3732816feb342af75a1274b1e5d8a4c6d039a node scripts/research/validate-research.mjs` | **FAIL**, three inherited frozen pins; zero new research packets/policy changes |
| `node scripts/research/freeze-research.mjs --check` | **FAIL**, wouldAdd0 / changedExisting3 / pinBlobMismatch3, same inherited files |
| `git diff --check` | **PASS** |
| `git apply --check --include=backend/scripts/runTests.mjs --include=docs/engineering/TEST_FIXTURES.md /tmp/m6-pr315.patch` | **PASS**, downloaded #315 patch cleanly coexists at different locations; nothing applied |
| Hosted CI | **NOT_RUN / PENDING_QUOTA**, no dispatch/rerun/enable |

Ten regression files and case counts:

- `m5P3Adapter.test.mjs` (7), `m5P3Security.test.mjs` (7).
- `interpretationV3P3Runtime.test.mjs` (6), `interpretationV3PalaceDossiers.test.mjs` (9), `interpretationV3WholeChart.test.mjs` (7).
- `interpretationV3NatalRelations.test.mjs` (6), `interpretationV3P2Integration.test.mjs` (9), `v3RuntimeSelection.test.mjs` (5).
- `apiPrivacy.integration.test.mjs` (14), `logPrivacy.integration.test.mjs` (31).

No new endpoint or public DTO exists. A static scan of all other backend/frontend
source files rejects an M6 import; existing privacy/gateway behavior is unchanged.
New security cases include29 coherently rehashed mutations, malformed/stale
committed inputs, proxies/getters with zero invocations, pollution, cycles,
oversized/deep inputs, source/peer/claim changes and cross-chart replay. JSON byte
rejection is tested without serializing any hostile container. Full library
equality verifies conditions, exclusions, original passages, masked operands,
disputes and source/peer evidence were not rewritten. Applicability status axes
are not collapsed. Real casts are canonical-engine regressions, not independently
verified natal goldens.

A test initially assumed the section-wide J2:602 borrowing unit would be negative
on occupied Tử Tức. The pinned packet has a null star anchor, and its existing
result is NOT_EVALUABLE. The test now asserts that explicit blocker. No source
rule, expected frozen artifact or existing evaluator changed.

## Independent code/security/architecture review

An isolated GPT-6 reviewer inspected the defined diff, trust boundaries, resource
bounds, authority separation, deterministic identity, source preservation, VCD,
architecture and simplification. It found **one MEDIUM**, M6-R001: partial
entrypoint hashes omitted active natal evaluator/calculation dependencies, allowing
a changed result under the same context identity.

Fixed: the source manifest fingerprints all backend/src JS/MJS/JSON files,
package/lock files and imported P4/P5 helper code (272 source files +4 extras at
this commit). It includes active natal predicates, calendar/engine code, source
adapters and M6 itself. Conservative invalidation of unrelated backend edits is
intentional. A synthetic temporary evaluator-file mutation proves changed
software/source/context digests, and LF/CRLF identity remains stable. No shared
source file was modified to test this.

The reviewer independently reran **14/14** tests after this fix, performed a
three-chart `--repeat=1` benchmark, and verified M6-R001 closed. It found no
remaining confirmed CRITICAL/HIGH/MEDIUM findings. It later read the committed
full-library fidelity test (the fifteenth test) and final handoff, without another
heavy run during measurement. Parent execution supplies15/15 and101/101 results.
The reviewer separately checked the final JSON/report hash, timings, status totals,
memory conversions, GC counts and scope limitations; no material discrepancy or
remaining MEDIUM+ finding was identified. It did not rerun the final5-repeat
measurement or the broader parent-run validation.

Limitations: this is independent AI engineering review, not a registered
editorial verification, expert natal validation, historical source/rights
approval or owner decision. GPT reviewer eligibility remains unchanged.

## Measured performance

From backend, with a clean implementation worktree:

```sh
node --expose-gc scripts/benchmarkM6Evidence.mjs --repeat=5
```

The committed [benchmark.json](benchmark.json) records actual values, tested SHA,
`workingTreeDirty:false`, environment, status counts, memory and GC. SHA-256:
`b8e2c0550f1c0f8bf0ac47512377371304f369ac4a3711bb4cb84df1002233ac`.
Node24.19.0, Linux x64, AMD EPYC9V74,4 available parallelism. No1152-chart cohort
or speculative optimization. This reuses the existing benchmark approach
(perf_hooks, native memory/GC observations, aggregate-only output), without
coupling to M5's executable CLI or changing its benchmark.

Each chart builds the complete12-palace evidence index: one first run plus5 warm
runs,18 total. Source compilation/load is **13408.37ms**; module import time is
excluded and OS page cache is not reset. This is a load-path observation including
existing pinned loaders, not proof that the new fingerprint scan causes that
startup cost. There is no before/after optimization or production latency claim.

| Canonical case | First aggregate /12-palace projection ms | Warm aggregate mean /p95 ms | Warm12-palace projection mean /p95 ms | JSON bytes |
| --- | ---: | ---: | ---: | ---: |
| Ref001, real contested/missing/unknown evidence |171.61 /91.85 |96.57 /101.66 |84.79 /94.72 |1351558 |
| Existing M5 engine-cast regression, local negatives/missing units |107.13 /80.29 |91.82 /104.33 |80.19 /91.73 |1319618 |
| Calendar-uncertain canonical cast |99.73 /79.02 |88.40 /91.69 |80.23 /83.63 |1325365 |

Aggregate means existing P5/P4/P3/P2 evaluation plus bounded copy/revision binding.
Projection includes all12 palace indexes,124 inert citations, canonical hashing,
snapshot, byte and schema validation. It is not a single-palace lookup benchmark.
Single-chart aggregation and12-palace aggregation are the same complete operation,
not two independent workloads. Reference-validation observations are135.49,
132.23 and144.06ms (one sample per chart); canonical recast preparation2.81–5.81ms.

Ref001 retains8 APPLIES,6 APPLIES_UNDER_CONVENTION,2 CONTESTED,19 UNRESOLVED,
26 NOT_EVALUABLE,54 DOES_NOT_APPLY and4 EXCLUDED. All119 remain separate evidence
records, every citation is ineligible for sentences and all synthesis stays
unavailable. The uncertain cast retains nominal private evaluator statuses plus
BOUNDARY_UNCERTAIN metadata/reasons; these are never public eligibility or an
interpretation grant. No synthetic result is presented as a real benchmark case.

Post-GC heap:61.321MiB before to69.997MiB after (**+8.676MiB**). Sampled peak heap
203.960MiB, sampled peak RSS408.242MiB, process-lifetime maxRSS417.129MiB.
GC:248 events,409.68ms total (242 minor,4 major,2 incremental). The final forced
collection is included; the initial one is excluded from the counted interval.
No chart/evidence cache is retained by the module; one loop iteration is live at
a time. These measurements do **not** establish a flat retained heap, absence of
all leaks, per-worker old-generation use or safe concurrent capacity. JIT/source
runtime and retained process state are included; transient peaks may be missed.
The8MiB serialized budget is not a memory ceiling.

Earlier local timing attempts overlapped validation and are not used in this
report; the final run was isolated from this session's tests and review commands.
Only the isolated aggregate report is committed. The independent reviewer's separate small run is
corroborating smoke evidence, not an independent repetition of this5-repeat run.

## Blockers and next integration

The same baseline frozen integrity mismatch remains in:

- `docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/SONNET_BUILD_SPEC.md`.
- Its `tools/verify-witnesses.mjs`.
- Its `validate-reconciliation.test.mjs`.

These files/pins are unchanged from main. Claude owns the EOL correction (#313
is unmerged); no validator, historical byte or hash is rewritten here. Therefore
this is a draft prerequisite PR with incomplete global integrity/hosted gates,
not an all-green release claim. Codex1 retains consolidated full-backend QA.

Ready: the isolated private119-unit evidence foundation and its scoped tests.
Blocked: D-4 synthesis, D-5 borrowing, D-2 formation meaning, expanded M3 cross-wave
identity/peer reconciliation, approved M5 input, incomplete source clauses and
meanings, claim-level entailment/review/release authority, production worker/
concurrency profiling, inherited integrity and hosted CI. See the
[engineering handoff](../../M6_PRIVATE_EVIDENCE_HANDOFF.md) for the exact next steps.
No public endpoint, fortune prose, score, borrowing, activation or release is added.
