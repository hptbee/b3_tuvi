# M6 private successor: claim references and resource verification

Baseline: `e30e09876124a6d9d4316237453deaacecfef857` (#318). This is additive engineering infrastructure, not source authentication, interpretation approval or release authority. The current V1/P4/P5 consumers and shared Rule E evaluator remain unchanged.

## Private contract

`backend/src/knowledge/semantics/m6Successor/index.js` exports the versioned `b3.private-m6-evidence/2` contract. There is no production import, HTTP route, narrator, UI or automatic activation. Imports are guarded by security tests. The two older isolation guards now allow only the exact successor consumer files; a new guard forbids any production consumer of the successor.

1. Load any explicit subset of `loadM6LegacySource()`, `loadM6M3Source()` and `loadM6M5Source()`.
2. Call `createM6Successor(handles)` with a dense capability array. An empty array means missing sources, never a default provider. Duplicate identical handles are counted and suppressed; independently loaded handles of the same kind are rejected rather than presumed equivalent.
3. Pass `{input:{day,month,year,hour,gender},chartDigest,profile}` to `prepareM6SuccessorChart`. This independently recasts the canonical engine input under `LOCAL_PROFILE` and checks the committed chart digest. Names and display state are not accepted.
4. Call `aggregateM6Successor(runtime, chart.handle)` and `projectM6Successor(evaluation)`. Validate with all current capabilities: `validateM6Successor(dto,evaluation,runtime,chart.handle)`.
5. Resolve complete original source/conditions/exclusions/evaluation using `resolveM6SuccessorEvidence(evaluation,evidenceId)`. Citation JSON cannot mint this capability. References are evaluation/chart scoped. The compact chart projection contains locators and hashes rather than repeated source paragraphs.

Source, chart, runtime and evaluation capabilities are module-private WeakMap registrations. New capabilities do not implicitly validate old evaluations, even when their visible metadata matches. Software identity includes the existing LF-normalized backend source/lock fingerprint; it is not installed-package attestation or continuous filesystem freshness. Rebuild the runtime after a software/source update. The fixed loaders verify their own existing source contracts; arbitrary roots, records, decisions and callbacks are refused.

The complete registered inventory is **774 references**: 132 legacy (119 P2, five natal, eight formations), 610 compiled cross-wave members, 25 blocked source archives (15 original corpus, five Wave1, five Wave2), and seven M5 definitions. Context-only cross-wave members are retained, not silently discarded. Typed namespaces distinguish these inventories. Equal canonical strings across namespaces are marked `MIGRATION_UNRESOLVED`; equality is not an adopted mapping. Archives remain `NOT_EVALUABLE`. Identical complete identity headers deduplicate; conflicting headers remain separate with `CONFLICTING_IDENTITY`, without voting or choosing a preferred source.

All twelve function palaces retain their canonical branch identity. VCD is computed only from actual major-star occupancy; the opposite palace is calculated geometry and never a borrowed reading. Thân is an overlay, not a thirteenth palace. No-source, negative, contested, excluded, unresolved and not-evaluable evidence remain distinct. Natal references without one function-palace anchor are explicitly unassigned.

## Attribution and closed gates

Claims bind chart/calculation/profile/source revisions, typed unit identity, source locators, condition/exclusion digests and resolver pointers, peer/convention dependencies, contradiction references and migration state. Complete source paragraphs and evaluation evidence remain available in the private resolver. Supporting/qualifying M3 relations remain in the original peer context and are not called contradictions. Both waves retain validated source conventions; test-only witness/expected/coverage fields are excluded.

`SOURCE_BOUND` records provider source binding only. `STRUCTURALLY_APPLICABLE` requires raw `APPLIES`; it does not approve a source convention or prove a proposition. `SEMANTICALLY_SUPPORTED` and `EDITORIALLY_APPROVED` are `NOT_ESTABLISHED`; `PUBLICATION_AUTHORIZED` is `NOT_AUTHORIZED`. No editorial reviewer or release authority is fabricated. Every claim and sentence remains ineligible, with interpretation null, method `NONE`, publication `WITHHELD`. D-2/D-4/D-5 are `NOT_VERIFIED` and are not activated.

M3 uses the existing cross-wave evaluator and preserves its plan/registry context. Compact evaluation does not export full determining-node traces; this limitation is explicit. M5 preserves its source-bound alternatives, breaking conditions and unresolved operands. **M3 and M5 peer scopes are separate.** No M5 peer is substituted into Rule E. `pendingM6UnifiedSource()` returns `MISSING_TRUSTED_INPUT`, not a source capability.

## Reproducible validation and benchmark

From the repository root:

```sh
npm ci --ignore-scripts --prefix backend
node --test --test-concurrency=1 backend/test/m6Successor.test.mjs backend/test/m6SuccessorSecurity.test.mjs backend/test/m6EvidenceSecurity.test.mjs backend/test/m5P3Security.test.mjs
node --expose-gc backend/scripts/benchmarkM6Successor.mjs > benchmark.json
npm run test:ci --prefix backend
npm run docs:links:test
npm run docs:links
```

The benchmark uses actual provider loading, canonical casts, preparation, aggregation, projection, validation, complete-evidence lookup and serialization. It measures actual 1/10/100-chart sequential walls, an independent-isolate one-chart deterministic repeat and two cold workers processing five charts each. It retains numeric metrics and result digests, not a chart corpus. No heap limit is raised and no unbounded cache is introduced. Original canonical preparation currently repeats casts through upstream capability boundaries; this cost is measured rather than bypassed.

Memory reports distinguish phase-sampled heap/RSS, process lifetime maximum RSS, post-explicit-GC heap and observed GC activity. Phase sampling can miss transient heap peaks. Concurrent workers report isolate heap separately; their timings/heaps are never summed into a claimed production peak or latency. Concurrent process RSS includes the main isolate. Cold two-worker startup is not warm service throughput. This is a bounded engineering cohort, not the full 1,152-chart applicability audit and not an expert natal golden.

The existing local preview transport is not a compatible delivery surface for this whole projection: it has a 256 KiB response cap, a 30-second startup deadline and a 256 MiB worker old-generation bound. The measured successor projection is about 2.96 MB; its source-factory cold loading is 40.6 seconds in the measured main-isolate configuration. Those measurements do not establish bounded-preview worker compatibility. The baseline preview also reproduces startup timeouts under coverage on this Windows environment. Keep the successor programmatic and isolated; Claude must resolve shared startup/delivery constraints before any reviewed integration. This PR raises none of those limits.

## Independent review and Claude handoff

Independent read-only review confirmed one MEDIUM defect: noncontradictory M3 relations were mislabeled as contradictions. It was corrected with a relation-type regression. A second suspected finding about omitted Wave2 conventions was retracted: the upstream `wave1` flag actually denotes the shared packet layout in both waves, and existing archives already preserved the metadata. Explicit pinned metadata mapping and regressions now cover all 204 compiled Wave2 records, including the exact `M3:menh:thien_co:02a` `SCOPE-1`/`SCH.BRIGHTNESS` references. Fresh review reported no remaining confirmed HIGH/MEDIUM finding. Actual command results and resource measurements are recorded in the delivery report.

Claude must supply a reviewed, versioned unified M3/M5 source capability and peer-completeness/verifier contract before unified consumption can be registered. It must specify source-revision binding, cross-domain relation semantics, conflict handling and explicit historical migration mappings. A claim entailment contract and legitimate digest-bound editorial/release capabilities are separate future dependencies. This PR does not prescribe their domain semantics or change shared runtime files, research, decisions, adoption records or release artifacts.
