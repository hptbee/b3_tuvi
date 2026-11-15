# M6 synthesis and M7 temporal evaluation in the private preview

**Status:** private local preview only. There is no public route, no `app.js` change and no publication. Branch `integration/m6-m7-private-preview` is stacked on #605 (`m6/synthesis-pipeline`) and #608 (`m7/temporal-evaluation`).

**Contracts consumed:**

- [M6 released synthesis](M6_RELEASED_SYNTHESIS.md), `b3.private-released-synthesis/1`;
- [M7 temporal evaluation](INTERPRETATION_M7_TEMPORAL_EVALUATION.md), `b3.temporal-evaluation/1`;
- the existing [private preview boundary](INTERPRETATION_E_PRIVATE_PREVIEW.md).

## 1. Backend: worker dispatch

| Selection kind | Worker | Envelope | Limits |
| --- | --- | --- | --- |
| `temporal-evaluation` | Shared preview worker (`preview/worker.js`, wired by #608) | `v3-temporal-evaluation-preview/1` | Existing: 30 s startup, 5 s per request, 64 KiB DTO |
| `released-synthesis` | **Dedicated** `preview/synthesisWorker.js` | `v3-released-synthesis-preview/1` (`preview/releasedSynthesis.js`) | 120 s warm-up, 5 s per request, 224 KiB DTO, transport cap 256 KiB |

### Why the synthesis has its own worker

Loading the default V3 release runtime and building its executor is synchronous. The M6 author measured about 17 s for the load and 7 s for the executor build. Run inside the shared worker, that work would block every other preview kind past the transport's 5 s timer, and that timer terminates the shared worker.

So `transport.js` supervises a separate synthesis worker. It is **opt-in**: `startLocalPreview(root, { synthesis: true })` is passed only by the explicit Vite evaluator workflow (`frontend/localV3Transport.js`). Every other caller, including the existing preview tests, never starts it and gets `RELEASED_SYNTHESIS_UNAVAILABLE` for synthesis requests. Under the supervisor:

- the shared worker's 30 s startup budget and 5 s request limit are unchanged;
- the synthesis worker is started **only after the server listens**. If the shared worker or `server.listen` fails, the shared worker is terminated and no synthesis worker exists, so no startup failure path can leave a worker keeping the dev process alive;
- the synthesis worker loads the runtime, then **builds the executor explicitly**. It casts fixed engineering warm-up inputs (the 15th of each month of 2000, 00:00 and 12:00; discarded, never returned) until one hosts a runtime-authorized star × palace selection, and interprets that selection once. It then runs one synthesis to warm the supporting-star, formation and structure paths. The first real request therefore does not pay the ~7 s executor build. If no warm-up chart hosts an authorized selection, the ready message reports `executorWarm: false` and the first request may exceed 5 s;
- it then reports ready, under its own `SYNTHESIS_STARTUP_TIMEOUT_MS` (120 s) budget.

### Bounded recovery (fail closed)

The worker is lost after any of these:

- a startup failure or startup timeout;
- an unexpected exit or error;
- a request that exceeds 5 s.

A lost worker is terminated. The supervisor replaces it **at most once** (`SYNTHESIS_MAX_RESTARTS = 1`) and reports `RELEASED_SYNTHESIS_WARMING` while the replacement starts. After the cap, synthesis stays `RELEASED_SYNTHESIS_UNAVAILABLE`, and **the internal preview workflow must be restarted**. Events from a replaced worker never change the current state.

### Single cast identity

The request digest is checked against `castLocalChart` (the preview cast). `buildReleasedSynthesis` recasts through `normalizedChartCastOf` (the V3 runtime's cast). The envelope builder casts with `normalizedChartCastOf` too, using the same parsed input, and requires both digests to equal the committed digest. Any divergence fails closed (`RELEASED_SYNTHESIS_CAST_DIVERGENCE`, sent to the browser only as a generic refusal).

### Honest status codes

A request returns one of these JSON error bodies; it never waits silently:

| HTTP status | Body | Meaning |
| --- | --- | --- |
| 503 | `RELEASED_SYNTHESIS_WARMING` | The synthesis worker is still warming up |
| 503 | `RELEASED_SYNTHESIS_UNAVAILABLE` | The warm-up failed, the worker exited, or the preview is closing |
| 504 | `RELEASED_SYNTHESIS_TIMEOUT` | The 5 s budget was exceeded; the synthesis worker is terminated and replaced at most once (see bounded recovery) |

### Unchanged boundary

Routing happens inside the existing request handler, after these existing checks:

- loopback connection, bearer token, Host and Origin checks;
- the 8 KiB body limit, 2 s body timer and single-flight `busy` guard.

### Request binding

`createReleasedSynthesisPreview` takes the same committed `{ input, chartDigest, profile }` as the other kinds. It requires:

- exactly `{ kind: 'released-synthesis', chartId }` as the selection;
- the `LOCAL_PROFILE` profile;
- a digest that matches a fresh `castLocalChart` of the input.

It then calls `buildReleasedSynthesis(input)`. The envelope carries `natal: { chartId, revision }` (the committed digest), so the frontend adapter can bind the response to the committed chart. The adapter checks this digest and the school, the same way the temporal adapter checks `natal.revision`. The synthesis reads only runtime-authorized records (`interpretIdentified`), so no WITHHELD record can reach the envelope. Neither the envelope nor the synthesis retains birth input.

The synthesis worker's heap limit is 1024 MB. That figure is an assumption: memory use was **not measured** in this change, because the worktree has no installed dependencies.

## 2. Frontend: private presentation

All new files are under `frontend/src/preview/`, which ordinary dev serves as 403 and production builds exclude:

- `privateSynthesisPreview.js`
- `InternalReleasedSynthesisInspector.jsx`
- `InternalTemporalEvaluationInspector.jsx`
- `PrivateSynthesis.css`

They mount inside `InternalV3ChartInspector`, so they appear only in `internal-preview` mode with `B3_V3_EVALUATOR=1` (or an injected `context.synthesisProvider` / `context.temporalEvaluationProvider`). Both are **on-demand**: nothing is requested until the user presses the button. This avoids colliding with the P5 chart request on the single-flight transport.

### Shared client behaviour

- `fetchPrivatePreview` uses the same request builder (`createPreviewRequest`) and the same same-origin loopback path, with a 256 KiB bounded read.
- It maps the transport's error bodies to natural Vietnamese messages.
- `usePrivatePreviewRequest` discards the old result whenever the selection, chart, input or provider changes.
- Results and drafts live in component memory only: **no storage, no persistence of birth data.**

### M6 adapter (`adaptReleasedSynthesisPreview`)

The adapter requires:

- `audience: PRIVATE_INTERNAL` and `publication: 'WITHHELD'` on the DTO, on every dossier and on the whole chart;
- `method: NONE` and `interpretation: null`;
- 12 palaces, with every group present;
- every evidence item to be a `RELEASED_UNIT` with `APPLIES` (item and content) and paragraphs;
- general-knowledge references to be `scope: general`, `contextual: false` and `COLLAPSED_OPTIONAL`.

A refused synthesis (`ok: false`) shows its code as a natural-language status.

### M6 presentation

Each of the 12 palace dossiers is a `<details>` element. Mệnh is open by default. A dossier contains:

- **"Sao chính tinh tọa thủ"** (`majorStarHosted`, a neutral structural label and never a ranking) and **"Phụ tinh có luận giải tại cung"**. Each released record is rendered through the existing public `ReleasedV3Readings` component, plus a unit citation (unit id, content digest, source polarity, pair peer, `servedUnder` decisions).
- **"Luận điểm khác chiều"**, which keeps both sides and states that it is neither a contradiction nor netting.
- **"Phụ thuộc quyết định"**, **"Phần chưa xác định"** and **"Phụ thuộc thời hạn"**. The last is always empty today, with "Chưa có luận giải thời hạn được phát hành."
- **Gap markers.** The fixed `textVi` is copied verbatim.
- **Structural facts.** These are shown collapsed and labelled as not readings.
- **A collapsed "Kiến thức chung về sao" section.** It lists star names only, with the existing `generalOnly` notice. It never substitutes for a contextual reading.

The whole-chart section shows:

- Mệnh, and Thân as an overlay;
- calculated facts, labelled "chưa có luận giải được phát hành";
- Mệnh–Tài–Quan–Phúc navigation;
- cross-palace references and domain status (`UNKNOWN_NO_CAPABILITY` is shown as undetermined).

### M7 adapter and presentation

The adapter requires all of the following:

- the chart digest is bound to the committed chart;
- `interpretation: null`, `UNAVAILABLE` and `WITHHELD`;
- `method: NONE`, `polarityNetting: NOT_PERFORMED` and `scoring: NONE`;
- `prose.items` is empty;
- **no `RESOLVED*` value without an OWNER_ADOPTED convention** (`temporalAdoptionViolation`, after the #608 review fixes at 3e1f44ef). The whole response is rejected if:
  - the convention register marks as OWNER_ADOPTED anything outside the frontend allowlist `OWNER_ADOPTED_TEMPORAL_CONVENTIONS`, which today is only the calendar and timezone conventions (OD-CAL-01). A future adoption needs a reviewed change here too;
  - a candidate's `profileAdoption` disagrees with the register;
  - a layer is RESOLVED without an adopted candidate at its `resolvedBranch`;
  - a transformation or annual star is `RESOLVED*` without an adopted convention;
  - an overlay pointer is RESOLVED without OWNER_ADOPTED;
  - a signal is RESOLVED while its `provenance` (or, for `MUTAGEN_STACKING`, its Tứ Hóa pointers) is not entirely RESOLVED and OWNER_ADOPTED; a RESOLVED signal with no provenance is also rejected.

The form asks for a viewing date (the user picks it; none is chosen for them) and an explicit age convention:

- `lunar_year_difference_plus_one`, labelled as a provisional convention;
- or a self-entered nominal age.

The year boundary is fixed to Tết, under the B3 UTC+7 calendar.

The presentation shows:

- **Layers.** Each layer has a resolution badge (UNRESOLVED is marked explicitly). Its candidates appear side by side with the profile label, school, adoption state, calculated branch, natal palace link and reason codes, plus a profile-agreement note.
- **Đại Vận Tứ Hóa (modern) and annual Tứ Hóa (UNRESOLVED).** School-table variance is listed for attribution only.
- **Annual stars.** Thiên Đức and Nguyệt Đức are now UNRESOLVED placement candidates (D-7, reviewer disagreement on direction) and carry an UNRESOLVED badge.
- **Overlay pointers and signals with their `resolution` badge and per-source `provenance`.**
- **Overlays.** They are marked as geometry, not occupancy.
- **Signals, with their dispositions.**
- **Per-target gap notices.** Each says "Chưa có luận giải thời hạn được phát hành."
- **The convention register.**

No text is composed from structural fields, and no event date is stated.

## 3. Production exclusion

`frontend/scripts/v3-preview-security.mjs` is extended. No existing exclusion was removed or weakened. Production chunks must not contain any of:

- `v3-temporal-evaluation-preview/1`
- `b3.temporal-evaluation/1`
- `b3.temporal-evaluation-request/1`
- `v3-released-synthesis-preview/1`
- `b3.private-released-synthesis/1`
- the new panel headings
- `RELEASED_SYNTHESIS_WARMING`

Ordinary dev must return 403 for:

- the four new `src/preview` files;
- the M7 and M6 backend modules: `temporalEvaluation.js`, `preview/temporalEvaluation.js`, `preview/releasedSynthesis.js`, `preview/synthesisWorker.js`, `preview/transport.js` and `backend/src/interpretation/releasedSynthesis.js`.

## 4. Not done / limits

- **Not run:** the security script, the vitest suites and a frontend build. This follows the owner-directed development mode, and the worktree has no installed dependencies.
- **Checks that were run:**
  - `node --check` on the changed backend modules and the security script;
  - an esbuild transform-only syntax check of the new JSX.
- **Not measured:** warm-up time and heap of the synthesis worker. The 120 s and 1024 MB figures are conservative assumptions.
- **Synthesis recovery:** the synthesis worker is restarted at most once. After that, the preview workflow must be restarted.
- **Tests authored, NOT_RUN:**
  - `backend/test/privateSynthesisPreview.test.mjs` (registered in `unitTests`) covers the supervisor, orphan-free startup, opt-in, honest codes, digest binding and cast divergence;
  - `frontend/src/preview/privateSynthesisPreview.test.js` covers adapter rejection of non-WITHHELD DTOs, chart binding and RESOLVED* without adoption.
  - There are still no rendering tests for the two panels.
- **Not in scope:** public synthesis or temporal sections. A public synthesis needs D-4 adoption, a versioned public contract and per-claim review (M6 §5). Public temporal readings need D-7 and released temporal clauses.
