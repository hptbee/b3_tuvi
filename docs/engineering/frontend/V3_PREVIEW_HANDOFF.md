# V3 internal interpretation preview: frontend handoff

The existing chart inspector now hosts the panel beside the unchanged public StarQuickView **only in an explicitly selected loopback development workflow**. Agent A's evaluator, final DTO and authenticated transport remain unconnected. No endpoint, auth bypass, research payload, synthetic runtime result, query toggle or storage setting is supplied.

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

No real transport implementation is supplied. This is a function interface, not a proposed production endpoint. A future backend must cast/validate the birth input itself; client chart boxes are not authoritative evaluation operands. Opaque client chartId is a correlation token, not an authentication credential or server chart ID. The provider must map the returned identity faithfully, never replace a mismatched response's identity merely to make validation pass. No adapter for Agent A's unfinished DTO is claimed. When its DTO arrives, compare schema, applicability statuses, source/node fields, relationships and release restrictions, then create a separate mapping/integration PR if needed.

## Committed revision and selection lifecycle

App continues to pass `current.chart` and `current.input` through TuViWorkspace. The draft form is not part of the preview context. TuViChart remains the sole selection owner; the preview receives its selected star and palace without a second reducer/state manager.

`committedRevision.js` uses a memory-only WeakMap keyed by the committed response object and compares its full serialized chart/input payload, including calculation metadata and conventions. A new response object or a changed committed payload creates a random UUID. The token is stable while switching stars, palaces or reopening the inspector for the same unchanged committed chart. It is not derived from birth data, logged or persisted; a reload/HMR may create new tokens. Full payload comparison does not establish which convention is approved.

The local wrapper resolves existing 14 main-star catalog identities and the existing function-palace mapper. Legacy stars without normalized identity do not receive guessed research identity. The panel preserves chart facts separately from interpretation and keeps applicability, disputes, unresolved, NOT_EVALUABLE and excluded outcomes distinct.

`useV3PreviewResource` owns a single selection-scoped asynchronous resource. It immediately hides the old result when chartId, starId, palaceId or provider changes; aborts obsolete/unmounted requests; ignores responses even if their provider ignores cancellation; and times out after 8 seconds. Provider rejection/timeout shows evaluation failure without private diagnostics. Missing provider is unavailable, not loading or fabricated empty success. Loading is selection-bound. Responses pass the strict adapter before retention; unknown fields are discarded, malformed identities fail closed. There is no result cache or birth-data persistence.

## Provisional presentation DTO

The response contract remains the merged `v3-preview/1` interface unchanged. The new boundary is the injectable provider request above; differences from Agent A's final DTO cannot yet be verified.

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

Status is exactly APPLIES, APPLIES_UNDER_CONVENTION, CONTESTED, UNRESOLVED, DOES_NOT_APPLY, EXCLUDED or NOT_EVALUABLE. Polarity is favourable, unfavourable, mixed or neutral. All clauses are complete plain-text strings: frontend never evaluates or paraphrases conditions. NOT_EVALUABLE means a required chart input is absent (§7); it has its own section and never becomes UNRESOLVED. Reasons are required for not-evaluable, unresolved, excluded and non-applicable outcomes; conventions are required for convention-dependent outcomes. Contested peers must have reciprocal references in the envelope. `relationLabel` describes relationships supplied by the evaluator when references exist; do not infer precedence or a winner. IDs must be unique and references must resolve in this selection-scoped envelope. Include all disputed counterparts in the response. Cross-star units may appear here only when the backend explicitly includes them in this selection.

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
