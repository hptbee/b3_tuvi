# Private M5/P3 adapter preparation

Baseline `3ea8ec01512ab4df21eb9713568b26084d939068`, merged #308 and #309; no open
PRs at initial inspection. This adapter is unwired. It changes no canonical P3/P4
consumer, M5 definition/semantics, P2 compiler, Rule E, public route or release.

Authority remains [D-2 OPEN](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md#d-2-conflicting-formation-definitions).
[The current domain decision package](../planning/M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md#312-d-2-formation-interpretive-authority-0-units-not-adopted)
also states no D-2 adoption. Structural APPLIES is never an interpretation grant.
The adapter sets interpretation `UNAVAILABLE / OWNER_DECISION_BLOCKED`, execution
`NONE`, content `null`, method `NONE`, publication `WITHHELD` for every status.

## Contract and capabilities

New private module:
`backend/src/knowledge/semantics/m5P3Adapter/index.js`.
Shape schema: `contract.v1.schema.json`, version `b3.private-m5-p3-evidence/1`.
Neither is imported by existing consumers. There is no feature flag, route,
synthetic-definition seam, caller-provided source table or publication callback.

| Operation | Input | Output / trust boundary |
| --- | --- | --- |
| `loadM5P3Adapter()` | No arguments | Opaque source capability: fixed seven M5 definitions, trusted evidence loader, conventions and relations |
| `prepareM5P3Chart(committed)` | Exact `{input, chartDigest, profile}`; exact integer date/hour/gender and LOCAL_PROFILE | Recast and digest comparison, then opaque M5 chart capability. No caller boxes or claimed ENGINE_CAST |
| `evaluateM5ForP3(source, chart)` | Both registered opaque capabilities only | Opaque evaluation capability, complete seven-member registered peer batch |
| `projectM5P3Evidence(evaluation)` | Registered evaluation capability | Frozen, bounded private evidence DTO |
| `validateM5P3Evidence(dto, source, chart)` | Descriptor-safe bounded plain data and current capabilities | Schema **and** complete re-evaluation/reprojection equality; a new digest on forged data does not validate it |
| `mapM5StructuralStatus(status)` | One of seven structural codes | Pure vocabulary mapping with denial fields; not a capability or trusted result |

Definition registration is six source-bound definitions plus `FD-P58`, the
unsourced Kình/Đà peer. Source and definition identities are not formation-name
lookups. They do not replace the existing P3 eight source-scoped records or the
63-record legacy inventory. No implicit cross-packet alias or duplicate unit is
introduced.

The source revision hashes the frozen definition/convention/relation data and
loader-bound evidence snapshot. Each row also carries its full definition digest,
source ID/edition/locator/passage digest and actual M5 evidence. COMPLETE means
the existing loader's byte/literal/decision-accounting conditions passed, not
historical authentication, school adoption, independent expert review or rights.

Source capabilities are immutable snapshots, not a live source cache. Load a new
capability after an intentional source update and use its revision. The adapter
does not promise disk freshness for an old snapshot. Validation uses the supplied
current source/chart capabilities; deployment/source updates require new ones.

## Required DTO fields and status separation

| Field | Meaning |
| --- | --- |
| `contextId` | Deterministic digest of schema, source revision, canonical chart/profile/calendar identity and full registered peer context |
| `resultDigest` | Digest of the complete projected content; validate by rederivation, never by hash equality alone |
| `chart` | Canonical chart ID/revision, convention digest, exact profile and calendar provenance. No birth input/name field |
| `sourceRevision` | Registered M5 definition/convention/relation/evidence snapshot identity |
| `records[].definitionId / formationId / definitionDigest` | M5 definition and catalog identity without granting a P3 interpretation unit |
| `sourceIdentity / sourceEvidence / specification` | Complete source identity, trusted evidence and original condition/exclusion/qualifier definitions |
| `structural.applicability` | M5's exact seven-status result; not interpretation applicability |
| `structural.conditionTruth` | MATCH or NO_MATCH only if all source readings agree; otherwise UNKNOWN. Qualifier uncertainty can coexist with a MATCH condition |
| `m5Evidence` | Byte-equivalent original M5 result, retaining readings, traces, alternatives, masked operands, source disputes, anchors, grades and reasons |
| `breakingConditions` | Separate exclusion and qualifier evidence; interpretive effects NOT_AUTHORIZED |
| `peerReferences / peerContext` | Actual registered M5 Rule E evidence and chart/source-bound membership; natal star-unit integration NOT_INTEGRATED |
| `unresolvedOperands / conventionDependencies` | Exact missing/blocked operands and decisive/nondecisive/unapproved convention metadata |
| `interpretation / publication` | Permanent unavailable/withheld boundary; independent of structural status |
| `reasonCodes` | Separate structural codes from M5 and interpretation holds `D2_NOT_ADOPTED`, `M5_P3_ADAPTER_UNWIRED`, `STAR_UNIT_PEERS_NOT_INTEGRATED` |

APPLIES, APPLIES_UNDER_CONVENTION, DOES_NOT_APPLY, EXCLUDED, UNRESOLVED,
CONTESTED and NOT_EVALUABLE remain distinct. UNKNOWN denotes condition knowledge,
not an invented eighth applicability code. Do not infer a favourable/adverse
reading, strength, score or breaking-condition interpretation from any of them.
No new precedence algorithm exists: the adapter delegates to M5 unchanged.

The schema validates the wrapper and named axes. Inherited M5 definition/evidence
objects are preserved as opaque structured payloads; their trust is checked by
capability construction and exact rederivation, not by standalone AJV acceptance.
Source text inside private specifications is evidence, not released prose. This
is not a public DTO and must never be used as one.

## Rule E and cross-wave interoperability handoff

Current M5 always includes `FD-01..FD-06` and `FD-P58`; callers cannot submit a
subset or replacement peer status. `FREL-01` remains source-declared, unresolved,
and LIVE_PEER where M5's anchor check says so. The unsourced peer cannot acquire
positive status through caller-supplied COMPLETE evidence.

M5's SHARED/DISJOINT/UNKNOWN anchor handling is an explicit extension beyond the
existing canonical V3 same-function-palace check. This adapter preserves it only
as M5 evidence. It does not adopt it into P3 or modify Claude's cross-wave Rule E.
`crossWaveOverlap: NOT_DECLARED` is not proven disjointness. Missing/unknown peers
must not silently become negative or disappear when the future context is built.

Future interoperability needs a reviewed typed union:

```text
FormationRef = { kind: FORMATION, definitionId, definitionDigest, sourceRevision,
                 chartRevision, conventionDigest, functionAnchors }
StarUnitRef  = { kind: STAR_UNIT, unitId, sourceUnitRevision, starId,
                 functionPalaceId, chartRevision, conventionDigest }
Relation    = { relationId, left: FormationRef|StarUnitRef, right: ...,
                 relationClass, relationStatus, peerEffect,
                 sourceEvidenceDigest, scope, anchorPair, nodeEvidence }
```

Requirements for Claude's future shared contract:

1. Source/definition and chart/convention identities must match the current full
   batch. Reject stale or foreign peer contexts before any applicability use.
2. Resolve explicit formation-to-formation and formation-to-star-unit IDs. Do not
   alias by label, same physical branch, identical text or polarity.
3. Cross-palace anchor pairs need source-backed scope and function identity; a
   physical branch is an operand, not a function-palace replacement. Unknown
   overlap remains unresolved/live according to the adopted Rule E contract.
4. Reject duplicate relation IDs, conflicting definitions and unauthorized
   conventions. Sort relations deterministically by relation ID and target ID.
5. Preserve all declared competing relations and source readings; never choose a
   winner or infer contradictions from cát/hung polarity. A missing source mapping
   is a blocker, not permission to suppress a peer.
6. Reconcile M5's anchor relaxation with canonical P3's stricter check through
   reviewed domain/engineering decisions. Do not simply copy M5 statuses into P3
   interpretation results. Keep D-2 and publication holds after interoperability.

No external-peer input is accepted in this adapter. Missing, duplicated, changed
or injected peer context in a projected DTO fails exact rederivation. A new
external relation registry requires a successor contract, source binding and tests.

## Functional evidence and explicit gaps

The adapter tests reuse source-comparative real inputs from #308's M5 tests:
FD-01 Tử/Phủ at Dần (disputed Sát exclusion), FD-02 empty Mệnh, FD-03 Tả/Hữu at
Mùi (undefined bright set), FD-04 Thái Âm at Quan Lộc/Hợi, FD-05 Tử Vi outside
both anchors, and FD-06 all four stars in both enumerated zones. Tuần and Triệt
real controls retain their source-specific handling; no marker exclusion is
invented for FD-02. Raw chart facts and source-passage SHA-256 are checked separately
from the evaluator results. These engine casts are not certified natal goldens.

FD-05's new real witness is negative; a reachable positive-geometry fixture is
not established here. Existing M5 synthetic controls retain its unresolved
brightness/qualifier and exclusion cases. Missing-star/palace partial charts stay
synthetic; the adapter refuses caller partial charts instead of manufacturing
canonical facts. All-seven status mapping tests are synthetic vocabulary controls,
not real natal witnesses for currently unobserved EXCLUDED/CONTESTED outcomes.

One initial test incorrectly assumed a Tử-Vi-host chart supplied all FD-05
supporting-star conditions. It was replaced with the existing D20 source-proven
negative and a literal raw-host check (Tử Vi at branch 3, neither Mệnh 2 nor Quan
Lộc 6). No evaluator expectation or source rule was changed to conceal the gap.

### Real-chart witness follow-up

`backend/test/m5P3RealWitnesses.test.mjs` adds real ENGINE_CAST coverage without
changing any definition, evaluator or source rule. Candidates were selected only by
raw `tuviInfo.boxes` placement and independent branch arithmetic against each
definition's literal source condition; every expected status is a literal from the
source text plus those raw facts. Each pinned chart re-checks its raw facts.

- 13 pinned witnesses: FD-01 Thân branch, and Dần/Thân with Triệt on Mệnh
  (UNRESOLVED, source disagreement, no marker operand); FD-02 empty Mệnh with Tuần
  and with Tuần+Triệt (APPLIES, no invented marker exclusion) plus a major-star
  negative; FD-03 Sửu branch (UNRESOLVED, undefined bright set); FD-04 Mệnh/Hợi and
  Quan Lộc/Hợi with Tuần (UNRESOLVED, blocked marker qualifier); FD-05 three
  near-misses with Tử Vi tọa thủ on an anchor (Phụ-Bật hợp chiếu present but six-star
  set incomplete, at Mệnh and at Quan Lộc; six stars present under
  tam_phuong_tu_chinh but no Phụ-Bật hợp chiếu) — all DOES_NOT_APPLY; FD-06 APPLIES.
- A chart-by-chart raw-oracle comparison over the fixed 1,152-chart cohort agrees
  with the adapter for all seven registered definitions (8,064 outcomes, literal
  histogram pinned). No disagreement between the raw oracle and the evaluator was
  found.
- Adapter fail-closed coverage: caller-supplied partial charts, boxes inside the
  input, missing input fields, and coherently rehashed charts with a star, the Quan
  Lộc palace or the Mệnh identity removed are refused (`valid: false`, no handle)
  instead of manufacturing facts.

Outcomes that remain without a real witness, with search size:

- FD-05 positive geometry (Tử Vi on Mệnh or Quan Lộc with Phụ-Bật hợp chiếu and the
  full six-star set under at least one zone alternative, which would be UNRESOLVED
  because "sáng sủa" has no source brightness table): **0 of 1,152** cohort charts,
  **0 of 10,368** (1984–1995 × 12 months × days 1/5/10/15/20/25 × 12 even hours)
  and **0 of 241,920** (1984–2043, a full 60-year cycle × 12 months × solar days
  1–28 × 12 even hours, gender 1). Not established as reachable on real charts.
- EXCLUDED and CONTESTED: structurally unreachable for the registered V1 data, not
  merely unobserved. The only exclusion is FD-01's `undefined_set` "vô Sát" leaf
  (never MATCH); the only relation joins FD-01 (two disagreeing readings, never
  positive) and FD-P58 (unsourced peer, never positive). APPLIES_UNDER_CONVENTION
  needs an approved convention; both conventions are UNAPPROVED. Observed counts on
  the cohort: 0 each. These remain synthetic-only.
- FD-03: **0 of 1,152** cohort matches; all 141 matches in the 10,368-chart scan
  are at hour 20, outside the cohort, so its real witnesses are outside the cohort.
- FD-04 without Tuần on the anchor: all 14 cohort matches carry Tuần; the
  Tuần-free control remains the existing #308 witness outside the cohort.
- FD-06 convention-split (tam_phuong_tu_chinh only) UNRESOLVED: 0 of 1,152.
- Missing-star or missing-palace identity on a real chart: unreachable through the
  adapter, which only accepts recast committed inputs; these stay synthetic.

## Resource bounds, isolation and delivery

Input snapshots reject proxies, accessors, cycles, prototype-pollution keys,
sparse arrays, non-finite values and excess nodes/depth/keys/strings. Evidence
limits: 65,536 nodes, depth 24, 128 keys/container, 8,192 characters/string or key,
2 MiB total serialized UTF-8. Committed input has tighter 128-node/4 KiB limits.
Aggregate byte accounting stops incrementally before serializing an untrusted
container. The adapter retains no chart cache; source/chart/evaluation capabilities
use WeakMaps and are reclaimable when callers release them.
The 2 MiB ceiling bounds serialized data, not total heap use: descriptor-safe
snapshot traversal also allocates bounded node/key containers before byte counting.

The independent review found M5P3-R01 (MEDIUM): checking bytes after full stringify
could transiently allocate about 135 MiB for a rejected repeated-string payload.
Incremental escaped-string/UTF-8 accounting fixes that path, and a regression
requires rejection with zero container-serialization calls. Review verification
and final test commands/SHAs are recorded in the PR.
The reviewer independently measured the same rejection at 9.10 ms and 7.85 MiB
heap growth after the fix, versus 429.56 ms / 134.78 MiB before. These are one
adversarial micro-observation, not a representative cohort performance guarantee.

PR1 contains this inert adapter, schema, functional tests and handoff. PR2 builds
on PR1 with security mutations, import isolation and bounded M5/P3 benchmarks.
The second PR is explicitly dependent; it does not consume unmerged Claude work.
Test registrations are added serially by this engineering session. No new HTTP
smoke is added: #305's unchanged privacy/HTTP tests remain the existing boundary.

No browser E2E or redundant full backend suite: Codex 1 owns consolidated
validation. Run focused M5/P3/P4/import regressions and the benchmark, source/ledger
and documentation checks locally. Hosted CI NOT_RUN / PENDING_QUOTA; no dispatch.

The inherited three Wave2 reconciliation frozen-hash failures still exist on
this baseline; Claude owns their correction. Do not rewrite those pins or alter
research validators here. D-2, source qualifiers/sets, unapproved conventions,
cross-wave relation authority and separate release governance remain prerequisites
to future interpretation integration. P4 method NONE and all public release
artifacts remain unchanged.
