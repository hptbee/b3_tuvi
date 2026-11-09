# Sprint F2 — public V3 release gateway

Depends on [F1 identity/governance](INTERPRETATION_F_V3_GOVERNANCE.md), commit
`db207cd`. Endpoint: `POST /api/released-interpretations/v3`.

Request: `{input: {day, month, year, hour, gender, name?}, selection: {starId,
palaceId}}`. Input is bounded to 8 KiB and validated by the existing chart input
validator. No chart boxes, technical unit identity, approval flag or profile
binding is accepted. The response never echoes birth information.

The server reads a deploy snapshot of canonical family inputs and evaluates it
with the same policy/3 evaluator used by the builder and tests. It verifies the
entire artifact against the current derivation, including exact identity,
editorial digest, source definition, independent registered review, scope and
cautions. A forged released artifact cannot grant permission. Missing source,
ledger, report or reviewer data fails closed. Deploy regenerated governance data
and restart the service after a later authorized decision, as with existing
release runtimes. There is no frontend allowlist or hardcoded release-state count.

Only after permission exists does the server recast the validated natal input.
It verifies selected function palace and star occupancy, then uses the existing
P2 compiler, prepared /3 handles and V3 batch/Rule E. The pilot and its two directly
declared peers are prepared once from pinned source data. Their original unit
identities are reused; there is no P3 executable copy and no private preview or
P4/P5 synthesis import. Only source preparation is reusable; birth inputs, charts
and results are not cached or logged.

## Public contract

`b3.v3-public-interpretations/2` has exactly `schema`, `availability`, `selection`,
`interpretations`, and `undetermined` (boolean). Availability is `none_released`, `no_applicable`,
`not_evaluable` or `released`. Empty states carry no interpretation metadata;
`undetermined` may be true only alongside released interpretations if another
authorized candidate remains unresolved. This does not expose private content.
A released item carries canonical public star/palace/cohost identities, source
polarity, paragraphs, complete Vietnamese conditions/exclusions/cautions,
source explanation and attribution, relation/source disclosure, actual
`applicability` and the canonical public provenance note. Response cap: 64 KiB.

It carries no private unit/token/digest, source file path, reviewer/model, rights,
research packet, other batch unit or unreleased peer text. The source-bound
SCOPE-1 relation notice is covered by the exact approved content digest and does
not quote the unpublished opening clause or choose a scope winner.

Only convention-free APPLIES is presented. CONTESTED, UNRESOLVED and
convention-dependent (APPLIES_UNDER_CONVENTION) results remain unavailable until an
explicit source-faithful, independently approved typed disclosure is implemented.
They are never promoted to APPLIES or filled with peer text. DOES_NOT_APPLY/EXCLUDED
yield no applicable content; missing/unknown execution is undetermined.

### Served under an owner-adopted decision (amendment, 2026-11-05 UTC)

**Owner decision.** On 2026-11-05 (UTC) the Owner chose, between a typed disclosure (a new
public schema) and plain `APPLIES` with the dependency disclosed in reviewed prose,
the latter ("Plain APPLIES + prose"). It is the only exception to the rule above.
CONTESTED and UNRESOLVED results, and convention-dependent results of any record
without a declaration, are unchanged.

A record is presented as `APPLIES` on a chart only when all of these hold:

1. **Declared and reviewed.** Its editorial cohort uses schema
   `b3.v3-wave-editorial-candidates/2`, and its candidate carries `servedUnder`:
   - `decisions`: the exact owner decision keys;
   - `adoptionRecordSha256`: the pinned adoption record.

   The declaration is part of `editorialDefinition`, so it is bound into
   `contentDigest` and shown to the registered editorial reviewer.
   - The source unit must be `READY_PENDING_DECISION`.
   - Each of its blockers must map to exactly the declared decisions
     (`V3_DECISION_FOR_BLOCKER`, `v3Inputs.js`).
   - The adoption record must be pinned in `adoptionPins.json` and cited by the cohort.
2. **Released.** The record passes every policy/3 gate at that exact digest, as any
   other record.
3. **Active.** The decision is active from the accepted base pinned in code
   (`V3_DOMAIN_AUTHORITY_BASE`, `v3Runtime.js`). The capability is loaded once, through
   `makeTrustedBase`. Missing Git, a shallow or rewritten history, a base that is not an
   ancestor of `origin/main` or `HEAD`, or any record or pin problem leaves it absent.
   Declared records are then never served; nothing else changes. A simulated capability
   is refused.
4. **Lifted exactly.** On that chart, the record is evaluated with the cross-wave peer
   context under the owner capability (`evaluateP2CrossWaveCells` with `capability`).
   The result must meet all of these:
   - it is `APPLIES_UNDER_CONVENTION`;
   - it is lifted (`domainContracts.lifted`) in owner mode;
   - it has no flags or reasons;
   - its decisions equal the declaration;
   - no decisive convention is left (`conventions` is empty).

Any other result of a declared record is undetermined, unless it is a
convention-free `DOES_NOT_APPLY` or `EXCLUDED`. The public schema
(`b3.v3-public-interpretations/2`) and the frontend adapter are unchanged. The
dependency is disclosed only in the record's own reviewed Vietnamese text: the
condition says when the reading is given, and the caution says why.

Undeclared records are evaluated exactly as before. They never use the owner
capability.

**Without the capability.** If the owner capability cannot be loaded, declared
records are removed from the authorized set before any request. Every selection then
behaves exactly as it would without them: no spurious `not_evaluable`.

**With the capability.** On a co-hosted chart a declared record is UNRESOLVED. Its
selection is then `not_evaluable`, as for any released record that cannot be
determined.

**Scope of that statement.** The sentence above describes the D-8a solo-host decision
(`D8A-SOLO`) only. A record declared under D-8 (`MDC-D8/1#D8-REG`) is served where the
cross-wave evaluation is lifted by exactly D8-REG. Thiên Cơ 03a (`M3:menh:thien_co:03a`)
is the first such record, and it applies only where Thiên Lương shares Mệnh. It is
served only once `V3_DOMAIN_AUTHORITY_BASE` is an accepted main commit that carries the
D-8 adoption record (`docs/planning/adoption/M3-D8.adoption.json`). Until then the
pinned capability carries `D8A-SOLO` only, so the record is released in the artifact
but is never served: its positive result is undetermined, never `APPLIES`.

**Reachability.** Through `crossWave.js`, the server can now reach
`domainContractBatch.js` and its D-1 and D-3 hooks. Those hooks are built only for
active decisions, and the published capability carries only `MDC-D8A/1#D8A-SOLO`.
Exact pins are in:
- `domainContractsTrust.test.mjs`, the production-reachability test;
- `contextualResolver.test.mjs`, the V3 closure;
- `brightnessProfiles.test.mjs`, which allows the profiles module only through
  `d1Brightness.js`.

**Packaging/runtime checkpoint (2026-11-07, `main` `0c562209`; not a public contract change).** #433 fixed five missing D-8a editorial cohort JSON files in the image and reported a strict-TLS Docker build and 95/95 actual-image smoke/privacy checks at its tested SHA. The old statement that all recent editorial cohorts were missing from image inputs is obsolete. #430 D-8 S1/S2 adoption is merged, but the runtime authority base is still `b2fe16ff` (D-8a only), leaving #431 Thiên Cơ × Mệnh 03a artifact RELEASED / unserved until separately reviewed trusted-base activation. **Update (`chinhtinh/domain-prerequisites`):** the base advances to `57eee207` (merge of #430), activating D8-REG; Thiên Cơ × Mệnh 03a is served (44 → 45 Git-capable runtime-authorized records). Git-less images intentionally fail closed for decision-dependent readings (#433 tested 34 such image-authorized V3 records vs 44 in current trusted Git-capable runtime). Neither #433 packaging checks nor #430 adoption prove production deployment or integrated current-main PASS; routine Docker/deployment remains owner-deferred.

**Version 2 (`b3.v3-public-interpretations/2`, 2026-11-01).** Version 1 carried at
most one item and failed closed when several released records matched one
selection. Several released Phá Quân × Mệnh records share one cell, so version 2
adds exactly one key, `undetermined` (boolean):

- Every released record of the selected star and function palace is evaluated on the
  server-cast chart (calendar COMPUTED and star occupancy checked first, as before).
- Each record with a convention-free APPLIES is served, in release-artifact order.
- `undetermined` is `true` only with `released`, when at least one other released
  record of the selection could not be determined on this chart. The UI then shows one
  neutral sentence; no count, identity or reason is disclosed.
- No APPLIES item: `not_evaluable` if any record is undetermined, else `no_applicable`.

The chart envelope is `b3.v3-public-chart-readings/2`; its readings are /2 items.
Version 1 is no longer served or accepted.

**Wave-unit execution (reviewed decision, 2026-11-01).** Wave-unit records (`P2M3:*`)
are executed from the pinned Wave 1 sources (same file hashes as the private Wave 1
registry) with their full relation closure, through `evaluateP2CrossWaveCells`. This
is the one sanctioned public caller of the cross-wave evaluator: it runs only for
records the policy/3 runtime has already authorized, only after a COMPUTED calendar,
and the runtime passes that certainty through. A closure id that is neither a Wave 1
unit nor an external guard fails startup. `backend/test/v3WaveRelease.integration.test.mjs`
proves row equality with the full Wave 1 + Wave 2 cross-registry evaluation on every
witness cast of the released units. The cross-wave evaluator itself still grants no
publication authority.

Released records require registered exact-digest editorial review, canonical policy/3 release and any active runtime domain authority. The old seven-of-ten Phá Quân cohort example was a historical snapshot: the current V3 artifact has **45/59 RELEASED, 14 WITHHELD**, but only **44** are runtime-authorized on the accepted D-8a-only base; six formerly released Mệnh units were subsequently withheld by OD-PP-1. Synthetic positive
HTTP cases use isolated registered-review fixtures; real-release cases are pinned in
`v3WaveRelease.integration.test.mjs`. General Tử Vi and all legacy contextual release
states are unaffected. The authenticated local preview remains a different,
unmounted public route; no URL/query/client toggle enables it.

## Deployment and verification

The backend image template now explicitly copies the canonical JSON/text inputs,
release records/reports and the two shared builder modules needed to validate a
future release. It copies no executable research builder module or `.b3` bundle.
These are server-only files, never frontend assets or static backend routes.
Missing image inputs fail closed rather than falling back to general knowledge.
The frontend production isolation check remains mandatory.

`node --test backend/test/v3PublicGateway.test.mjs` exercises actual HTTP, real
server casting, the pinned compiler/Rule E, source-defined positive/negative
controls, selected-palace isolation and missing/stale/forged publication paths.
These tests establish no source authentication, rights clearance, empirical
astrological validity or real publication approval.
