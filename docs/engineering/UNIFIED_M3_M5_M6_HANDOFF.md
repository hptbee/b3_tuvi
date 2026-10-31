# Private unified M3 → M5 → M6 evidence context

Baseline `e30e0987` (merged #318). This is an unwired, private engineering context that joins three existing private layers. It adds no interpretation engine, route, generated reading, score, publication grant or owner decision. Every layer status is copied exactly from its own evaluator. D-2, D-4 and D-5 are not adopted. Every interpretation is `UNAVAILABLE`, its method is `NONE` and its content is `null`. Publication is `WITHHELD` with `grant: null`.

Code: `backend/private/unifiedEvidence/` (`index.js`, `bounds.js`, `peerContext.js`, `contract.v1.schema.json`). Schema version: `b3.private-unified-evidence/1`.

## Placement

The module lives in `backend/private/`, not `backend/src/`. Two existing guards, `m5P3Security.test.mjs` and `m6EvidenceSecurity.test.mjs`, fail if any file under `backend/src` or `frontend/src` names the M5 adapter or M6. Those guards exist to keep shipped, public and preview consumers away from the layers.

`backend/private` meets that intent:

- It is not served or routed.
- It is not copied by `deploy/backend.Dockerfile`, which copies only `package.json`, `server.js`, `src` and two release scripts.
- Nothing shipped imports it. `unifiedEvidenceIsolation.test.mjs` checks that nothing under `backend/src` or `frontend/src` references it, and that the benchmark is the only importer among `server.js` and `backend/scripts`.

Two fresh independent reviews judged this placement a legitimate boundary, not a guard evasion. Neither guard scans `backend/private`, so a future private module could import the adapters unchecked (review LOW L4). Codex B should decide whether to add an allowed-importer list.

## Operations

| Operation | Boundary |
| --- | --- |
| `loadUnifiedEvidenceSource()` | Takes no arguments; any argument is rejected before loading. Loads Wave 1, Wave 2 (reusing Wave 1), the M5/P3 adapter and the M6 source from fixed repository paths. The source revision binds the registry ids, the legacy corpus digest, `fingerprintM6Software()` (all of `backend/src` plus the package files) and a recursive fingerprint of this module. |
| `prepareUnifiedChart(committed)` | Takes exactly `{input, chartDigest, profile: LOCAL_PROFILE}`. Recasts the chart, then prepares an M5 chart, an M6 chart and a V3 chart from the same recast. Any failure returns `valid: false`. |
| `evaluateUnifiedEvidence(source, chart)` | Accepts only registered capabilities. Runs `evaluateP2CrossWave` once, M5 evaluate and project, and M6 aggregate and project. Fails closed if the layers disagree on chart revision, profile or convention digest. |
| `projectUnifiedEvidence(evaluation)` | Returns a frozen, deterministic DTO checked by AJV in strict mode. Bytes are counted incrementally before hashing. Output above 4 MiB is rejected, never truncated. |
| `validateUnifiedEvidence(raw, evaluation)` | Takes a bounded, getter-safe snapshot, checks the schema, then requires deep equality with a fresh projection of the minted evaluation. A re-hashed forgery or a replay from another chart is rejected. |
| `classifyStructuralStatus`, `capStructural`, `bindPeerContexts`, `assertLayerChartAgreement` | Pure helpers. `classifyStructuralStatus` maps a status to a structural evidence class (APPLICABLE, NOT_APPLICABLE, UNKNOWN or CONTESTED), not to favourable or adverse. `capStructural` can only narrow APPLICABLE to UNKNOWN. `bindPeerContexts` fails closed on conflicting identities or relations and on stale chart or source revisions. A missing peer is kept as `UNRESOLVED_MISSING_PEER`. |

## Contract contents

- **Chart and profile:** one canonical chart revision (`natal:<sha256>`), the calculation profile and its convention digest, and the calendar provenance. No birth input or name is retained. The revision can be brute-forced back to a birth input offline (inherited from M5 and M6), so it must never become a public identifier.
- **Revisions:** the unified source revision, plus the source revision and result or context digest of each layer: the M3 evidence digest, the M5 `resultDigest` and the M6 `resultDigest`.
- **Identities:** one identity per subject, under the namespaces `unit:`, `formation:`, `natal:` and `external:`.
  - Each digest binds layer content: the M3 prepared-unit hash, the M6 `sourceUnitDigest` or the M5 `definitionDigest`. A conflicting second write for the same key fails.
  - `SHARED_SAME_PINNED_CORPUS_CONTENT` is used only when three conditions hold. The unit id is in the pinned P2 corpus. The Wave 1 registry member is the corpus entry's own prepared handle. M6's `unitsDigest` equals the M3 legacy corpus digest.
  - Migrations are links (`MIGRATION_NOT_ACTIVATED`) and are never merged.
  - External peers that share an id with an archive-only unit are linked with `alsoKnownAs`, never resolved.
  - M5 combo ids carry `p3Alias: NOT_INTEGRATED`.
- **Claims:** one claim per layer and subject. Each claim carries:
  - an evidence pointer and the layer digest;
  - the exact 7-code layer status and its evidence class;
  - the peer context and peers;
  - M5 breaking conditions, whose interpretive effect is `NOT_AUTHORIZED`;
  - declared anchors and which one matched;
  - unresolved operands and convention dependencies;
  - disclosures: declared disputes, missing clause, blocked or missing operands;
  - provenance: chart and source revisions, the layer revision, citation id, exact source refs (file, lines, hash, locator, passage digest) and conflict refs;
  - three separate axes: structural applicability, interpretation (holds) and publication.

  Statement clauses, glosses and valences are never copied. Evidence is referenced by pointer and digest.
- **Palaces:** exactly 12 function palaces in `PALACE_FUNCTION_ORDER`; Thân is never a 13th.
  - Each palace lists M3 and M6 claim ids and groups them by evidence class.
  - M5 formations appear only at their declared anchors, in `declaredAnchorFormationClaimIds` and `matchedAnchorFormationClaimIds`. They never enter the evidence-class buckets.
  - The VCD record keeps `HELD_D5`, has no borrowed claims, and sets `geometryGrantsBorrowing: false`.
- **Whole chart:** counts by status and by evidence class, plus lists of contested, unknown, disclosed and unanchored claims (the five natal relations are unanchored). Synthesis is `NONE`. There is no score field.
- **Cross-layer:** shared identities record `AGREES_ON_THIS_CHART` or `DIVERGES_ON_THIS_CHART` and never pick a winner. Peer precedence is `NONE`. Contradictions come only from declared relations, disputes and CONTESTED results; a divergence between layers is disclosed, not treated as a contradiction.

## D-2, D-4 and D-5 holds

The holds follow the AI-recommended contracts in [PR #320](https://github.com/hptbee/b3_tuvi/pull/320): `docs/planning/d2-d4-d5-contracts.v1.json` at `a085cfe3` (the #320 merge on main; contract ids and options are unchanged from the reviewed head). Every hold is `NOT_ADOPTED` and `active: false`, and nothing depends on adoption.

- **D-2 (D2-C/v1):**
  - Structural APPLIES grants no meaning.
  - `positiveCap` (`NEVER_POSITIVE_UNSOURCED` for FD-P58, `NEVER_POSITIVE_DEFINITION_DISPUTED` for FD-01) can only narrow APPLICABLE to UNKNOWN, and the layer status is kept.
  - Qualifier effects are `NOT_AUTHORIZED`.
  - Formations and star units are peers with no precedence.
  - A formation is placed only at its anchor palaces.
  - The cap criteria are partial: research decision files and formula comparison are not read. This is disclosed as `D2_CAP_CRITERIA_PARTIAL`. On real data the cap never decides a result, because M5 already returns UNRESOLVED for those cases.
- **D-4 (D4-A/v1):** method is `NONE` everywhere, claims are references, unknowns are disclosed, and there are no conclusions or scores. The recommended rule that a dependent claim becomes UNKNOWN is not implemented, because that would be a new algorithm. Layer statuses are copied and every unknown input is disclosed.
- **D-5 (D5-B/v1-narrow):**
  - Tử Tức is `D5-S1_RECOMMENDED_INACTIVE_NO_RECORD`; no record is built.
  - Mệnh is `D5-S2_WITHHELD`; every other palace is `D5-S3_WITHHELD`.
  - Opposite-palace geometry never grants borrowing.

## Layer status

| Layer | Before | After | Tests | Remaining dependencies |
| --- | --- | --- | --- | --- |
| M3 cross-wave | 610 handles, separate from M6 | 610 claims, equal to a direct cross-wave call. Rule E stats on REF001: 610 units, 532 relations, 338 components, largest 42, 0 cross-registry edges, 113 missing-peer relations (61 ids) | Literal stats; equality with a direct call; second chart | External peers unresolved; no pinned cross-registry relation |
| M5 formations | Private adapter, unwired | 7 claims (FD-01 to FD-06, FD-P58) with full source identity, breaking conditions, anchors and positive cap | Literal ids, locators and caps; synthetic cap table | D-2; star-unit peers; P3 alias; anchor semantics |
| M6 (P2/P4/P5, 119 units) | Pinned library, not connected | 119 unit claims and 5 natal claims; 104 shared with M3 by pinned corpus content; 15 M6 only; conflict refs and disclosures carried | Palace membership `[20,11,12,7,10,12,9,7,4,15,12,0]`; direct M6 digest equality | Codex P successor needed to extend past 119 |
| P4/P5 consumers | — | Unchanged (direct re-projection is equal; M6's fingerprint covers `backend/src` only) | Compatibility test | None |

## NOT_INTEGRATED (emitted in `crossLayer.notIntegrated`)

| Code | Reason |
| --- | --- |
| `CROSS_LAYER_RELATIONS_NONE_TRUSTED` | No pinned relation joins a unit, a formation and an M6 record; none is inferred. |
| `D2_CAP_CRITERIA_PARTIAL` | The positive cap does not read research decision files or formula comparison. |
| `M3_CROSS_REGISTRY_RELATIONS_NONE_PINNED` | 0 pinned relations join the two M3 registries. |
| `M3_EXTERNAL_PEERS_UNRESOLVED` | 113 relations (61 peer ids) stay literal absence guards. |
| `M3_EXTERNAL_CROSS_WAVE_LITERAL_GUARD_ONLY` | Cross-wave `resolvesTo` hints are disclosed, never substituted. |
| `M3_EXTERNAL_PEERS_ALSO_ARCHIVE_UNITS` | External ids that equal archive-only unit ids are cross-referenced, not resolved. |
| `M5_ANCHOR_SEMANTICS_DIFFER_FROM_P3` | M5 SHARED/DISJOINT/UNKNOWN anchor handling is not canonical P3. |
| `M5_P3_FORMATION_ALIAS_UNVERIFIED` | M5 combo ids are not aliased to M6's 8 P3 formations. |
| `M5_STAR_UNIT_PEERS_NOT_INTEGRATED` | M5 peers are registered formations only. |
| `M6_EVIDENCE_SECTIONS_NOT_CARRIED` | M6 gaps, relations, interactions, candidates, cross-refs and reference palaces are referenced by digest only. |
| `M6_LEGACY_LIBRARY_119_NOT_EXTENDED` | 15 M6-only units; 506 M3 units are outside M6. |
| `M6_NATAL_RELATIONS_NO_M3_MAPPING` | 5 natal relation units have no M3 counterpart. |
| `M6_P3_FORMATIONS_NO_M5_MAPPING` | 8 P3 source-scoped formations have no verified M5 mapping. |
| `WAVE_MIGRATIONS_NOT_ACTIVATED` | 10 archive-only identities, 9 with migration links; never merged. |
| `UNIFIED_CORPUS_MISMATCH` | Emitted only if M6's corpus digest differs from M3's. All identities are then single-layer. |

## Benchmark

Command, run from `backend/`: `node --expose-gc scripts/benchUnifiedEvidence.mjs --charts=1,10,100` and `--charts=50 --workers=2`. The script is read-only and writes nothing.

Hardware: Intel Core i7-12700K (20 logical cores), 32 GB RAM, Windows 11, Node v22.23.2. These are one workstation's figures, not SLOs.

| Measure | Value |
| --- | --- |
| Cold source load and registry preparation | 52.5 s, once per process (earlier runs took 63 to 67 s; M3 alone took 17.9 s in #318) |
| Per-chart total p50 / p95 (100 charts) | 554 / 667 ms; evaluation dominates (cross-wave, M5 and M6), projection about 0.1 s |
| DTO size | 2.60 MB against a 4 MiB ceiling (38.1% headroom) |
| Peak RSS | 732 MB at batch 25 (one batch of DTOs alive). Heap returns to baseline after GC |
| 2 workers | Deterministic: merged per-chart digests equal the single-thread digest (`f35c4ac0…`). About 3.2 charts/s after load; each worker loads its own source |
| Full 1,152-chart cohort | NOT_RUN: about 26 minutes with the repeat pass |

The bounded batches mean at most one batch's DTOs are alive. No result is cached.

Not measured: production load, HTTP and serialization (no route exists), Linux, hosted CI.

## Reviews

The models used:

| Role | Model |
| --- | --- |
| Lead | Claude Opus 5.5 |
| Implementation, fixes and benchmark | Sonnet |
| Three independent reviews | Opus |

First reviews:

- **Security:** HIGH (runner pool guard), MEDIUM (source revision coverage) and five LOW findings.
- **Semantics:** two HIGH findings (M5 locator and passage-digest loss; M6 dispute and section loss) and six MEDIUM findings. The MEDIUM findings covered:
  - the identity digest and silent overwrite;
  - archive and external duplicates;
  - the positive cap;
  - D2-R7 anchors;
  - unknown operands;
  - shared-identity refs.

All HIGH and MEDIUM findings were fixed.

The fresh re-review returned **PASS_WITH_LOW**. Its first LOW finding, L1 (M5 missing operands collapsed to a placeholder), is fixed. The remaining LOW items are open:

- **L2:** M6 claims list peers by layer evidence only, so the sibling M3 claim carries them.
- **L3:** the M3 chart-agreement check is weak by construction.
- **L4:** there is no guard for future `backend/private` modules.
- **L5:** the cap path is not exercised end to end on a real chart.
- **L6:** a capped claim keeps its layer `status: APPLIES`, so consumers must read `evidenceClass`.

Some census counts are pinned engineering observations on REF001.

## Integration dependencies

**For Codex B (integration QA):**

1. Register and run `unifiedEvidenceIsolation.test.mjs` (light) and `unifiedEvidence.test.mjs` (heavy, about 130 s, loads every layer) inside the consolidated backend suite. Both are listed in `unitTests`.
2. Decide on review item L4: an allowed-importer list for `m5P3Adapter` and `m6Evidence` across `backend/private` and `scripts`, and `backend/private` in `.dockerignore`.
3. Treat the 52 to 67 s cold load and 732 MB RSS as a worker-architecture input. Measure CPU and source loading isolation before any consumer is added.
4. Hosted CI: NOT_RUN. No Actions were dispatched.

**For Codex P (M6 successor):**

1. Shared identity depends on M6 `context.sourceManifest.unitsDigest` equal to `hash(registeredP2Units(wave1.corpus))`, citation `sourceUnitDigest`, `conflictRefs`, `conventionDependencies` and `sourceCompleteness`. Changing these fields or their hashing changes unified identities. Keep them stable or version them.
2. An M6 successor beyond 119 units must provide explicit, verified mappings to M3 unit ids, M5 definition ids and P3 formations. The unified layer will not alias by name or formation id.
3. Expose M6 peer detail per unit if the successor wants M6 claims to carry peers (L2).
4. M6's fingerprint covers `backend/src` only, so changes to `backend/private` never alter the M6 source revision. The unified source revision adds its own module fingerprint.

**For owner and domain work:** adopting D-2, D-4 or D-5 would not activate anything here. It needs a successor contract, reviewed interpretation units, claim entailment, and the release governance in `RELEASE_GOVERNANCE_V2`.
