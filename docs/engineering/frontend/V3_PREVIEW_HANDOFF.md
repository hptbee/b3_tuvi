# V3 internal interpretation preview: frontend handoff

The existing chart inspector now hosts the panel beside the unchanged public StarQuickView **only in an explicitly selected loopback development workflow**. Sprint C2 adds an explicit optional local evaluator transport, described below. Ordinary development remains unconnected. No query/storage toggle, public endpoint or research asset is supplied.

## Authorized local workflow

From `frontend`, run `npm run dev -- --mode internal-preview --host 127.0.0.1`. The Vite configuration defines `__V3_LOCAL_PREVIEW__` only for `serve` in that mode, never for `build` or static preview. This command-selected constant removes the entire lazy preview/provider import graph from production, even when building with `--mode internal-preview` or an inherited development NODE_ENV. The server rejects external binds and requires a loopback socket, local Host, and local Origin where provided. Normal development blocks direct preview/provider source requests, including `/@fs` and raw imports. Do not place a reverse proxy or externally accessible forwarding tunnel in front of this local workflow.

Select a normalized main star through the existing chart or inspector. Without a configured provider it shows “Chưa có kết nối xem trước nội bộ.” Public contextual readings and optional general star knowledge still behave normally. Ordinary development and production have no panel. Nothing here changes release authorization.

For an authorized local transport, create ignored `frontend/.v3-preview/provider.js` exporting a default function. It must use an independently authorized backend/service and preserve its authentication; a client-side build gate is never permission to call hidden research endpoints. Do not embed credentials, source packets or synthetic interpretation outcomes in application code. Restart the local Vite workflow after adding/removing this file. The optional file is imported only by the local inspector graph, and is never shipped by production builds. The explicit `context.provider` injection exists for controlled component hosts and tests; it has no public window/query/storage registration surface.

## Provider boundary

```js
export default async function provider({ selection, committed, signal }) {
  // selection: {chartId, starId, palaceId}
  // committed: {chart: committed chart response, input: committed birth input}
  // Respect signal; return a validated v3-preview/1 envelope (documented below).
  // Implement transport only after server authorization and DTO reconciliation.
}
```

The C2 local provider implements this function interface through the authenticated loopback service below; it is not a production endpoint. The local backend casts and validates the birth input itself; client chart boxes are not authoritative evaluation operands. Opaque client chartId is a correlation token, not an authentication credential or server chart ID. The provider must map the returned identity faithfully, never replace a mismatched response's identity merely to make validation pass. The C2 mapper uses the actual prepared V3 batch results and the strict presentation adapter with the documented peer-status reconciliation. It preserves individual statuses, explicit relations, source attribution and release restrictions.

## Committed revision and selection lifecycle

App continues to pass `current.chart` and `current.input` through TuViWorkspace. The draft form is not part of the preview context. TuViChart remains the sole selection owner; the preview receives its selected star and palace without a second reducer/state manager.

`committedRevision.js` uses a memory-only WeakMap keyed by the committed response object and compares its full serialized chart/input payload, including calculation metadata and conventions. A new response object or a changed committed payload creates a random UUID. The token is stable while switching stars, palaces or reopening the inspector for the same unchanged committed chart. It is not derived from birth data, logged or persisted; a reload/HMR may create new tokens. Full payload comparison does not establish which convention is approved.

The local wrapper resolves existing 14 main-star catalog identities and the existing function-palace mapper. Legacy stars without normalized identity do not receive guessed research identity. The panel preserves chart facts separately from interpretation and keeps applicability, disputes, unresolved, NOT_EVALUABLE and excluded outcomes distinct.

`useV3PreviewResource` owns a single selection-scoped asynchronous resource. It immediately hides the old result when chartId, starId, palaceId or provider changes; aborts obsolete/unmounted requests; ignores responses even if their provider ignores cancellation; and times out after 8 seconds. Provider rejection/timeout shows evaluation failure without private diagnostics. Missing provider is unavailable, not loading or fabricated empty success. Loading is selection-bound. Responses pass the strict adapter before retention; unknown fields are discarded, malformed identities fail closed. There is no result cache or birth-data persistence.

## Provisional presentation DTO

The response contract remains the merged `v3-preview/1` interface unchanged. C2 maps actual V3 results to it; no DTO or unit status represents a publication permission.

`adaptV3Preview(response, selection)` in `frontend/src/tuvi/v3Preview.js` accepts:

```js
{
  schemaVersion: 'v3-preview/1',
  selection: { chartId, starId, palaceId },
  state: 'ready', // or unavailable | evaluation_failure | withheld
  units: [{
    id, status, text, polarity,
    conditions: [], exclusions: [], conventions: [], cautions: [], reasons: [],
    relatedUnitIds: [], relationLabel,
    sources: [{ id, label, citation, locator, evidence: [] }]
  }]
}
```

Status is exactly APPLIES, APPLIES_UNDER_CONVENTION, CONTESTED, UNRESOLVED, DOES_NOT_APPLY, EXCLUDED or NOT_EVALUABLE. Polarity is favourable, unfavourable, mixed or neutral. All clauses are complete plain-text strings: frontend never evaluates or paraphrases conditions. NOT_EVALUABLE means required chart input is absent (§7), or an explicitly disclosed missing-encoding diagnostic. It has its own section and never becomes an evaluated UNRESOLVED unit; Rule E still treats a missing peer as unknown. Reasons are required for not-evaluable, unresolved, excluded and non-applicable outcomes; conventions are required for convention-dependent outcomes. Contested units require a reciprocal live counterpart in the envelope. That counterpart can remain UNRESOLVED, or be a NOT_EVALUABLE missing-encoding diagnostic carrying `MISSING_ENCODING_OR_BATCH_MEMBER`; it is never promoted to CONTESTED merely for presentation. An ordinary missing-input or excluded/inapplicable peer cannot justify this relation. `relationLabel` describes relationships supplied by the evaluator when references exist; do not infer precedence or a winner. IDs must be unique and references must resolve in this selection-scoped envelope. Include all disputed counterparts in the response. Missing encodings use explicit administrative diagnostics with no invented source statement or predicate. Cross-star units may appear here only when the backend explicitly includes them in this selection.

`locator` and `evidence` are optional plain-text source/node inspection fields. Empty sources or evidence are disclosed as missing; the UI invents none. No field means historical authenticity, rights clearance or expert approval. Do not place unauthorized packet text in these fields. React text rendering is used throughout; no HTML insertion or clickable arbitrary source URLs.

Non-ready states require empty units. Invalid shapes, unknown statuses, wrong selection identities and broken references discard all units. The adapter derives `empty` and `unresolved` states while preserving individual applicability statuses. Unknown extra fields are never forwarded. The adapter copies the documented fields to avoid later caller mutation.

## Validation

From `frontend` run:

```sh
npm test -- --maxWorkers=2 --minWorkers=1
npm run lint
npm run build
node --test scripts/v3-preview-security.mjs
```

Tests exercise the actual App/Workspace committed-vs-draft boundary and the chart inspector's existing selection for all14 identities; star/palace/committed-chart/convention changes; cancellation, stale and mismatched results; timeout and failure; honest unavailable state; full synthetic source clauses/disputes; and existing public StarQuickView regressions. Synthetic fixtures are test-only UI examples, not domain oracles or real evaluator responses. The security runner starts real Vite servers to test local request restrictions and verifies complete module-graph exclusion in two production builds. It deliberately runs builds after dev-server initialization to catch inherited development NODE_ENV mistakes. No browser E2E run or real evaluator parity is claimed; these changes are covered by component and HTTP/build checks.

## Response budgets

The adapter rejects oversized data without truncating clauses: at most 64 units per selected star/palace, 8 sources per unit, 24 items per array, 128 characters per ID, 8,000 characters per interpretation and 2,000 per other text field. An incremental conservative JSON UTF-8 budget caps the entire parsed response at 256 KiB, including ignored fields, with 10,000 nodes and depth 12. Future transport must additionally bound raw bytes before JSON parsing; this adapter protects the parsed-response/render boundary only.

## C2 real local evaluator transport

Install both backend and frontend locked dependencies. From `frontend/`, explicitly
start the authorized local workflow:

```sh
B3_V3_EVALUATOR=1 npm run dev -- --mode internal-preview --host 127.0.0.1
```

This server-only environment option enables the real provider and proxy only for
the existing loopback development mode. It is not a client authorization toggle.
An ignored custom provider still takes precedence when present; remove it to use
the real built-in transport. Normal development remains honestly unavailable.
Every build, including internal-preview mode with the option set, removes the
inspector/provider graph. Never expose this workflow through a tunnel or proxy.

Vite starts a separate loopback HTTP listener and a bounded evaluator worker.
A random256-bit bearer is retained only in the Node closure. The browser calls
`/__internal/v3-preview` with a same-origin POST and required custom header; the
Node proxy adds the bearer. The backend separately checks socket, exact Host,
bearer, method/content type, and rejects browser Origin headers. Neither service
is mounted on the public backend app. Bearers, source packets and results are not
written to assets, logs, SQLite or browser storage.

The provider hashes the committed normalized chart using canonical SHA-256 with
name removed and submits only five birth-input fields, selection, chart digest
and calculation profile. The server independently validates and recasts the
birth input, recomputes the digest and verifies the requested main star actually
occupies the selected function palace. Client boxes are never operands. The
opaque chartId is echoed as correlation only, never accepted as authorization or
proof of placements. A changed input, digest, school/profile or forged selection
fails closed. Existing abort/revision logic prevents stale presentation and no
chart/result cache is added.

The worker preloads only pinned research encodings, not chart facts. It allows
one request at a time,256MiB old-generation heap and4MiB stack; initialization
has a separate30-second bound. Raw requests are capped at8KiB with a2-second
body deadline; evaluation is capped at5seconds (worker terminates on timeout),
proxy fetch at6seconds and the existing panel at8seconds. Responses are capped
at256KiB before parsing and again at mapping/render boundaries. Bounds reject
without silently truncating source statements. If a worker fails, restart the
explicit local workflow; it does not return fabricated fallback readings.

The DTO retains source clauses/glosses or the exact existing SPECS summary. Where
a SPECS record has no summary, it shows its recorded primary evidence anchors;
no meaning is generated. Conditions/exclusions are lossless structural AST JSON
inspection strings split only for the existing text-field budget. Masked unknowns,
source blockers and uncomputable experiments stay disclosed. No medical,
mortality or fertility certainty is inferred from source wording.

Additional non-browser verification:

```sh
node --test scripts/v3-real-transport.mjs
```

This exercises the actual browser provider function through a real Vite proxy and
authenticated evaluator. The Ref001 inspector component test separately renders
real HTTP evaluator responses for the five requested selections; it has no
synthetic applicability fixture. Existing component cancellation/stale-selection
checks and production graph/security checks remain in place.
