# V3 internal interpretation preview: frontend handoff

This is an independently testable presentation boundary, not a released interpretation feature. Agent A's evaluator and its final DTO are not connected. No endpoint, authentication mechanism, chart state manager, or public UI toggle is added. No research packet is imported. The normal StarQuickView is unchanged.

## Entry and selection

`frontend/src/preview/V3InterpretationPanel.jsx` takes `{enabled, selection, star, palace, resource}`. It renders only when Vite's compile-time `import.meta.env.DEV` is true and `enabled === true`. It is deliberately not imported by the application entry graph. There is no URL parameter or storage setting. Production also suppresses rendering when imported by a future caller. Preview content is hidden in print. The component has no transport, logging or persistence.

A future authenticated local-only host must bind selection to the **committed** chart instance, not the draft birth form. `selection = {chartId, starId, palaceId}` uses an opaque chart revision token (not birth data), one of the existing 14 main star IDs, and an existing function-palace ID. Changing committed chart inputs or conventions must create a new chartId. Pass the existing selected star and palace models, including palace `functionLabel` or `cungName`, physical `branchName`, and `stars`. Identity uses starId and exact catalog name; function palace resolution reuses the existing mapper. No second selection manager is needed.

Resource is `{state:'loading', selection}` or `{state:'response', response}`. Missing resource means unavailable. Every rerender revalidates the response against the current selection; old content disappears immediately when the chart, star or function palace changes. Loading is selection-bound too. A future async host must abort obsolete requests and bind each result to its requested token. The current tests exercise caller-supplied token isolation, not an actual application committed/draft integration or real backend response.

## Provisional presentation DTO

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

## Integration gate

Before connecting Agent A's DTO, compare its schema, conditions/exclusions, relationship semantics, source evidence and publication axes against this provisional view model. Replace the adapter mapping without changing domain results. Do not silently reinterpret withheld or unknown results as ready. Authentication and authorization must be enforced by the future server transport, in addition to the development gate. No credentials or auth bypass belong here.

Only then mount the panel next to the existing inspector using committed chart selection. Exercise an actual evaluator response before claiming real V3 results. Re-run existing public release-safety and selection regression tests. If main changes concurrently, integrate in a clean commit; never overwrite Agent A's files. Backend, research, manifests, ledgers and shared roadmap/handoff files are outside this PR.

## Validation scope

Synthetic test fixtures cover Thiên Phủ/Mệnh, Tử Vi + Phá Quân/Phu Thê, Vũ Khúc + Thất Sát/Thiên Di, and Liêm Trinh + Tham Lang/Phúc Đức. They are authored UI examples, not domain oracles or Reference Chart 001 outcomes. All 14 identities are tested. Component tests cover loading/error/empty/withheld, status separation, complete positive/negative text, stale selections, explicit opt-in, production rendering disabled, missing evidence and native disclosure focus/activation. CSS uses a fluid single-column reading flow, wrapping text and auto-fitting facts; no motion is introduced. No real viewport or screen-reader/browser run is claimed; no browser-only change warranted E2E.

Run from `frontend`: `npm test -- --maxWorkers=2 --minWorkers=1`, `npm run lint`, `npm run build`. Inspect production output for preview headings and the synthetic sentinel `SYNTHETIC: thuận lợi`; neither belongs in the public build. Fixtures live only in test imports. Software validation grants no domain approval or public publication permission.

## Response budgets

The adapter rejects oversized data without truncating clauses: at most 64 units per selected star/palace, 8 sources per unit, 24 items per array, 128 characters per ID, 8,000 characters per interpretation and 2,000 per other text field. An incremental conservative JSON UTF-8 budget caps the entire parsed response at 256 KiB, including ignored fields, with 10,000 nodes and depth 12. Future transport must additionally bound raw bytes before JSON parsing; this adapter protects the parsed-response/render boundary only.
