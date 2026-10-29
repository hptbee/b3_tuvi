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

`b3.v3-public-interpretations/1` has exactly `schema`, `availability`, `selection`
and `interpretations`. Availability is `none_released`, `no_applicable`,
`not_evaluable` or `released`. Empty states carry no interpretation metadata.
A released item carries canonical public star/palace/cohost identities, source
polarity, paragraphs, complete Vietnamese conditions/exclusions/cautions,
source explanation and attribution, relation/source disclosure, actual
`applicability` and the canonical public provenance note. Response cap: 64 KiB.

It carries no private unit/token/digest, source file path, reviewer/model, rights,
research packet, other batch unit or unreleased peer text. The source-bound
SCOPE-1 relation notice is covered by the exact approved content digest and does
not quote the unpublished opening clause or choose a scope winner.

Version 1 registers only the pilot's convention-free APPLIES presentation.
CONTESTED and convention-dependent results remain unavailable until an explicit
source-faithful, independently approved typed disclosure is implemented. They are
never promoted to APPLIES or filled with peer text. DOES_NOT_APPLY/EXCLUDED yield
no applicable content; missing/unknown execution yields not_evaluable.
Version 1 carries at most one item per selection: if more than one released
record matches the selected star and function palace, the gateway fails closed
with the ordinary empty not_evaluable response (no item, count or identity is
disclosed). Serving several items requires a new, explicitly versioned contract.

The canonical candidate remains WITHHELD / AI_NO_DECISION. The real default
endpoint returns none_released. Positive HTTP cases use synthetic isolated
registered-review fixtures only. General Tử Vi and all legacy contextual release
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
