# Private Unified Evidence V2 over the M6 Successor

Baseline `ecad6c3f` (merged #326). Schema `b3.private-unified-evidence/2`. Code: `backend/private/unifiedEvidenceV2/`.

This is a private, unwired, versioned successor of [Unified Evidence V1](UNIFIED_M3_M5_M6_HANDOFF.md). V1, the M6 Successor V2 projection and every existing consumer are unchanged. V2 adds no evaluator, interpretation, route, public DTO, score, prose or release artifact. D-2, D-4 and D-5 are inactive holds. Every claim has `interpretation: null`, method `NONE`, publication `WITHHELD` with `grant: null`.

## What V2 consumes

V2 consumes the [M6 Successor V2](M6_SUCCESSOR_HANDOFF.md) through its capability interface. The successor already runs each layer exactly once: M3 cross-wave Rule E, the M5/P3 adapter, and the legacy P2/P3/P4/P5 library (119 units, 5 natal relations, 8 P3 formations). V2 never calls `evaluateP2CrossWave`, `evaluateM5ForP3`, `aggregateM6Evidence`, `castLocalChart` or `prepareV3Chart` itself.

- Each V2 claim maps to one successor claim (774 on REF001). It references that claim by `successorClaimId` and `successorEvidenceId`.
- Statuses, condition and exclusion digests, and source unit digests are copied, never recomputed.
- Complete source paragraphs and evaluation evidence stay in the successor resolver. `resolveUnifiedEvidenceV2(evaluation, claimId)` delegates to it.

| Operation | Boundary |
| --- | --- |
| `loadUnifiedEvidenceV2()` | Takes no arguments. Loads the three successor sources and returns `createUnifiedEvidenceV2(runtime)`. |
| `createUnifiedEvidenceV2(successorRuntime)` | Takes one argument, so a caller (the benchmark, tests or Lead D) can share an already-loaded successor runtime. The runtime is verified when evaluation runs. All three source kinds must be registered, otherwise `UNIFIED_V2_SOURCE_INCOMPLETE`. |
| `prepareUnifiedChartV2(committed)` | Delegates to `prepareM6SuccessorChart`, which recasts and checks the committed digest. A stale digest returns `UNIFIED_V2_STALE_CHART`. |
| `evaluateUnifiedEvidenceV2(source, chart)` | Runs successor aggregate and project once each, plus the corpus inspector. Resolver lookups are used only for M3 disputes, M5 records and archive migration links. Fails closed if any successor claim or the M5 peer context names another chart revision or profile. |
| `projectUnifiedEvidenceV2(evaluation)` | Returns a frozen DTO checked by strict AJV, with incremental byte accounting. Output above 6 MiB is rejected, never truncated. |
| `validateUnifiedEvidenceV2(raw, evaluation, source, chart)` | Requires the exact source and chart capabilities, a valid successor DTO (`validateM6Successor`), the schema, and deep equality with a fresh projection. |

Source revision: `unifiedSourceRevision = hash(version, successor sourceRevision, module fingerprint, hold-contract sha256)`. The successor revision already binds the backend software fingerprint and each layer's revision. The module fingerprint covers this directory (excluding `tools/`) plus the two reused V1 helper files, `peerContext.js` and `bounds.js`.

## C2 contract contents

- **Chart and profile:** one canonical chart revision, calculation revision, profile, convention digest and calendar provenance. The successor's revision is used.
- **Revisions:** stable successor, layer and corpus revisions: `legacyUnitsDigest`, `m3CorpusUnitsDigest` and `match`.
- **Identities:** typed subject keys:
  - `m3:` for M3 units
  - `legacy:`, `natal:` and `legacyformation:` for M6 legacy
  - `m5:` for M5 definitions
  - `archive:` for archives
  - `external:` for unresolved external peers

  Each claim's `ids` keeps the M3 unit id, the M5 definition and formation ids, the legacy M6 id, the successor claim and evidence ids, and a V1-compatible claim key.
- **Verified mappings:** an exact canonical-id equality is only a candidate. Display names, star names and labels are never read. Only `legacy:` ↔ `m3:` can be verified (`VERIFIED_SAME_PINNED_CORPUS_CONTENT`), and only when all three conditions hold:
  1. The legacy and M3 corpus digests are equal.
  2. The M3 registry member is the pinned corpus entry's own prepared handle.
  3. The palace anchors are equal.

  Every other candidate is `NOT_INTEGRATED` with a reason: `UNIFIED_CORPUS_MISMATCH`, `CORPUS_BINDING_MISSING`, `M3_MEMBER_NOT_PINNED_CORPUS_HANDLE`, `PALACE_ANCHOR_MISMATCH`, `ARCHIVE_ONLY_NOT_EVALUABLE`, `M5_P3_FORMATION_ALIAS_UNVERIFIED`, `DOMAIN_MISMATCH` or `NO_REGISTERED_MAPPING_VERIFIER`.
- **Migrations:** each claim carries the successor's own migration state by reference (`migration.successor`). The V2 status is one of four values:
  - `MIGRATION_NOT_ACTIVATED`: a source-declared archive link (`existingEncoding.candidateId`, listed in `crossLayer.migrations` with target keys).
  - `RESOLVED_BY_VERIFIED_MAPPING`: a successor id collision whose pair V2 verified.
  - `MIGRATION_UNRESOLVED`: any other non-`NONE` successor migration state. This is usually an unverified id collision; one archive has the successor state `ARCHIVE_ONLY`. It is also disclosed as an unknown-provenance code.
  - `NONE`: no migration state applies.

  Nothing is ever merged. REF001 counts:
  - M3: 104 resolved, 506 none.
  - Legacy P2: 104 resolved, 15 unresolved.
  - Archives: 9 not activated, 16 unresolved.
- **M5 relation classes:** a relation class outside the declared formationsV3 set fails closed with `UNIFIED_V2_UNKNOWN_RELATION_CLASS`.
- **Cross-layer peers:** three peer scopes (`M3_RULE_E`, `M5_REGISTERED_FORMATIONS`, `M6_LEGACY_LIBRARY`) are bound through V1 `bindPeerContexts`. A missing peer stays `UNRESOLVED_MISSING_PEER`.
  - Verified pairs carry `sharedIdentities`, recording `AGREES_ON_THIS_CHART` or `DIVERGES_ON_THIS_CHART` and whether the peer sets are equal. No winner is chosen, and peer precedence is `NONE`.
- **Provenance:**
  - normalised passage locators, hashes and passage digests
  - convention states: `APPROVED`, `UNAPPROVED`, `NOT_REQUIRED` or `NOT_REPORTED_BY_LAYER`
  - domain authority for D2, D4 and D5, which is `HELD_NOT_ADOPTED` or `NOT_APPLICABLE`
  - contradictions from declared relations, declared disputes, CONTESTED results or identity conflicts only
  - unknown provenance codes
  - a deterministic `resultDigest`

## C3 attribution

Every claim keeps the following:

- exact source, passages, source binding and completeness
- unit or formation id
- chart revision
- condition and exclusion evidence references
- peer dependencies with binding state
- disputed readings, as relation ids, dispute ids and `readingRelation`
- convention dependencies
- `sourceAuthentication: UNRESOLVED`
- `interpretationAuthority: NONE`
- editorial review and release authority, both `NOT_BOUND`
- publication `WITHHELD`

The four axes are separate:

- `structuralApplicability` can be `STRUCTURALLY_APPLICABLE`, `…_UNDER_CONVENTION`, `UNKNOWN_CAPPED`, `NOT_APPLICABLE`, `UNKNOWN` or `CONTESTED`.
- `semanticSupport` is always `NOT_ESTABLISHED`.
- `editorialApproval` is always `NOT_ESTABLISHED`.
- `releasePermission` is always `NOT_AUTHORIZED`.

A structural positive never sets any other axis or an interpretation. The D-2 positive cap (`NEVER_POSITIVE_UNSOURCED` or `NEVER_POSITIVE_DEFINITION_DISPUTED`) only narrows the evidence class, and the layer status is kept.

Unknown and contested inputs are propagated as disclosures (`PEER_UNKNOWN`, `PEER_MISSING`, `PEER_CONTESTED`, `OPERAND_*`, `CONVENTION_UNAPPROVED`, …). They never change a status, because D-4 is inactive.

**Holds:** `holds.js` reads `docs/planning/d2-d4-d5-contracts.v1.json` at load. If the contract-set id, a contract id or a status differs from the reviewed `RECOMMENDED_PENDING_OWNER_ADOPTION` state, it fails closed with `UNIFIED_V2_HOLD_CONTRACT_CHANGED`, so a later adoption must be reviewed and never activates silently. The LF sha256 of the file is carried in `holds.contractSet`.

**Palaces:** exactly 12 function palaces; Thân is an overlay (`isBodyPalace`). Formations appear at their declared or matched anchors only, never in the evidence-class buckets. VCD borrowing is `HELD_D5` with `borrowedClaimIds: []` and `geometryGrantsBorrowing: false`. The D5 scope is `D5-S1_RECOMMENDED_INACTIVE_NO_RECORD` for Tử Tức, `D5-S2_WITHHELD` for Mệnh, and `D5-S3_WITHHELD` for every other palace.

## Layer status (REF001)

| Layer | Old state | New state | Tests | Missing contracts |
| --- | --- | --- | --- | --- |
| M3 cross-wave | V1: 610 claims beside the 119-unit M6 | 610 claims by successor reference; Rule E stats are 610/532/338/42/0/113; 113 unresolved relations with 61 M3 external ids | Literal stats; status equals direct successor; regression digest equals main | No pinned cross-registry relation; external peers unresolved |
| M5 formations | V1: 7 claims, no successor link | 7 claims (FD-01 to FD-06, FD-P58) with locators, breaking conditions, anchors, positive cap and the FREL-01 declared dispute | Literal ids; direct M5 comparison | D-2; star-unit peers; P3 alias |
| M6 legacy (P2/P3/P4/P5) | V1 only: 119 units and 5 natal relations | 132 claims: 119 P2, 5 natal, 8 P3 formations. 104 verified legacy ↔ M3 mappings; 15 `P2:*:section:*` units collide only with M3 archives (`NOT_INTEGRATED`) | Palace membership `[20,11,12,7,10,12,9,7,4,15,12,0]`; statuses equal a direct M6 call; V1 compatibility per claim | Verified mapping for natal relations and P3 formations |
| M6 Successor V2 | Not consumed (`MISSING_TRUSTED_INPUT`) | Consumed: 774 references with the `resultDigest` bound | Each V2 claim equals the successor claim; validate requires `validateM6Successor` | Claim entailment; editorial and release capability |
| M3 archives | V1: identities only | 25 `NOT_EVALUABLE` claims; 9 declared migrations not activated | Migration targets equal the resolver's | Migration adoption |
| P4/P5 and public chart | — | Unchanged | C5 regression: digests equal main for 4 charts | None |

## NOT_INTEGRATED (`crossLayer.notIntegrated`, REF001 counts)

- `CLAIM_ENTAILMENT_CONTRACT_MISSING`, `EDITORIAL_REVIEW_NOT_BOUND` and `RELEASE_AUTHORITY_NOT_BOUND`: no verifier or authority exists.
- `CROSS_LAYER_RELATIONS_NONE_TRUSTED`: no pinned relation joins a unit, a formation and a legacy record.
- `D2_CAP_CRITERIA_PARTIAL` (7): the cap does not read decision files or formula parity.
- `D4_UNKNOWN_DEPENDENCY_NOT_NARROWED` (6): the inactive D4-R3 would make a claim that depends on an unknown or missing peer UNKNOWN. These claims keep their layer class and disclose `PEER_UNKNOWN` or `PEER_MISSING`.
- `MAPPING_VERIFIED_BY_CORPUS_NOT_UNIT_DIGEST` (104): a verified pair is bound by the corpus digest, the pinned handle and equal palace anchors. Legacy and M3 unit digests use different hashing schemes and are carried side by side, never claimed equal.
- `M3_CROSS_REGISTRY_RELATIONS_NONE_PINNED` (0).
- `M3_EXTERNAL_CROSS_WAVE_LITERAL_GUARD_ONLY` (64).
- `M3_EXTERNAL_PEERS_UNRESOLVED` (113 relations).
- `M3_EXTERNAL_PEERS_ALSO_KNOWN_IDS` (10): cross-referenced, not resolved.
- `M3_FULL_EVALUATION_TRACE_NOT_EXPORTED`: a successor limitation.
- `M3_UNITS_OUTSIDE_LEGACY` (506).
- `M5_ANCHOR_SEMANTICS_DIFFER_FROM_P3` (7), `M5_P3_FORMATION_ALIAS_UNVERIFIED` (15 formation claims) and `M5_STAR_UNIT_PEERS_NOT_INTEGRATED`.
- `M6_LEGACY_EVIDENCE_SECTIONS_BY_REFERENCE`: gaps, relations and interactions are referenced through the successor context only.
- `M6_LEGACY_ONLY_UNITS` (15 without a verified M3 counterpart).
- `M6_NATAL_RELATIONS_NO_M3_MAPPING` (5).
- `MAPPING_PAIRS_NOT_INTEGRATED` (15).
- `WAVE_ARCHIVES_NOT_EVALUABLE` (25).
- `WAVE_MIGRATIONS_NOT_ACTIVATED` (9).
- `UNIFIED_CORPUS_MISMATCH`: emitted only when the corpus digests differ. Every mapping then becomes `NOT_INTEGRATED`.

## Additive shared-module change

`backend/src/knowledge/semantics/m6Successor/index.js` gains one read-only export, `inspectM6SuccessorCorpusBinding(evaluationHandle)`. It returns `{legacyUnitsDigest, m3: {corpusUnitsDigest, corpusHandleUnitIds}}`: the corpus identity facts V1 obtained by loading the waves itself. The facts are computed once at source load and kept outside every projection and revision.

**Byte-equivalence evidence:** `private/unifiedEvidenceV2/tools/regression.mjs` pins the software fingerprint with a module hook, because any `backend/src` edit legitimately changes `fingerprintM6Software`. On 4 charts it emits digests for the public chart, the calendar, M3 cross-wave, M3 applicability, M5, M5 applicability, M6 legacy (full DTO, P3/P4/P5 evidence, palaces, citations), the M6 Successor DTO, successor claims, and publication eligibility.

The output on unmodified main (`ecad6c3f`) and on this branch is byte-identical: sha256 `4eba7365df823bf055d37437ac4dcedc0c5b45bf42c73945c9b91082f072ad0e`. `test/fixtures/unifiedEvidenceV2/regression-main.json` pins it, and `test/unifiedEvidenceV2Regression.test.mjs` re-runs it.

## Tests

From `backend/`, run each file with `node --test --test-concurrency=1 <file>`:

- `test/unifiedEvidenceV2Contract.test.mjs` (light, synthetic; `unitTests`) covers mappings, source identity mismatch, migrations, missing peers, propagation, caps and axes, holds, schema forgery, and public/private import isolation.
- `test/unifiedEvidenceV2.test.mjs` (heavy) covers palaces, Rule E, M5, legacy and successor compatibility, contradictions, VCD, contested claims, stale charts and replay.
- `test/unifiedEvidenceV2V1Compat.test.mjs` (heavy) checks that every V1 claim has a V2 claim with the same key and status, and the 104 shared identities.
- `test/unifiedEvidenceV2Regression.test.mjs` (heavy, C5) is the regression run described above.

The three heavy files are registered in `integrationTests`.

## Benchmark baseline (for Lead D)

Command, from `backend/`: `node --expose-gc private/unifiedEvidenceV2/tools/bench.mjs --charts=1,10,100`. It is read-only. The benchmark sits under `tools/` because V1's isolation test allows only its own benchmark among `backend/scripts` importers.

Hardware: Windows 11, Intel i7-12700K, Node v22.23.2. These are one workstation's figures, not SLOs.

| Measure | 1 chart | 10 charts | 100 charts |
| --- | --- | --- | --- |
| Total p50 / p95 per chart, ms | 1,890 / 1,890 | 1,467 / 1,584 | 1,257 / 1,413 |
| Evaluate p50 / p95, ms | 1,148 | 748 / 828 | 643 / 710 |
| Project p50 / p95, ms | 168 | 134 / 183 | 117 / 137 |
| Validate p50 / p95, ms | 557 | 561 / 637 | 485 / 569 |
| Peak RSS / heap, MB | 341 / 220 | 667 / 548 | 726 / 621 |
| Heap after GC, MB | 145 | 146 | 146 |
| Evidence bytes (mean) | 3,764,493 | 3,760,791 | 3,759,937 |

Other measures:

- **Cold initialisation:** 50.3 s. This is the successor's source loading. After load, RSS is 355 MB and heap is 273 MB, or 114 MB after GC.
- **Determinism:** all per-chart digests are distinct and stable.
- **Validate:** cost is dominated by re-projecting and validating the successor DTO. That is a deliberate trust re-check, not a cache miss.

Not measured: workers, production load, HTTP (no route exists), Linux, hosted CI.

## Reviews

**First fresh Opus review: FAIL.** It found one MEDIUM (M-1: the per-claim migration replaced the successor's `MIGRATION_UNRESOLVED` with `NONE`) and four LOW (L-1 to L-4). All five are fixed in `21bd3331`.

**Fresh Opus re-review: PASS_WITH_LOW.** These LOW items are open:
- `RESOLVED_BY_VERIFIED_MAPPING` could overclaim for a group spanning three namespaces. This is latent: 0 such groups exist in the fixed corpus.
- The 9 linked archives show `MIGRATION_NOT_ACTIVATED` without the extra `MIGRATION_UNRESOLVED` code. They are still disclosed through `ARCHIVE_NOT_EVALUABLE` and `WAVE_MIGRATIONS_NOT_ACTIVATED`.
- No test triggers `UNIFIED_V2_UNKNOWN_RELATION_CLASS`. The fixed sources cannot inject a bad class.
- `migration.successor.status` is a free string in the schema. It is still bound by deep equality with a fresh projection. Models used: Claude Opus 5.5 as lead; Sonnet for implementation, tests and benchmark; Opus for the fresh review.
