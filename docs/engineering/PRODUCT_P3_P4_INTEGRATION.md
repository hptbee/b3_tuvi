# Product P3/P4 integration — 2026-11-01

Baseline: `45f2d5578abfad6a8b29b4168b8212ea96e161c0`. Production implementation: `85714a5a682083eb303eb59c6e162250abfb92a4`; test portability fix: `ab067056e219154965cdc51052dddb8cd87ca5f5`. Branch: `codex/product-p3-p4`; [Draft PR #342](https://github.com/hptbee/b3_tuvi/pull/342). This is **partial product delivery**, not completed formation, synthesis or temporal interpretation. At this baseline, all four V3 candidates remain withheld. No source/editorial record, research packet, review report, release ledger, artifact, domain decision, formula or signing policy is changed.

## What works

**P3:** a chart-wide reading panel groups applicable released P2 readings by function palace, preserving complete paragraphs, polarity, cohost alternatives, conditions, exclusions, cautions, disagreements and source disclosure. Star inspectors share the same chart resource, with no extra individual-star request. This collection is explicitly **not** palace or whole-chart synthesis. Formation and synthesis conclusions stay unavailable: structural applicability alone has no publication authority, and no applicable accepted D-2/D-4/D-5/released synthesis contract exists.

**P4:** users can compare released natal readings at the function palace selected by an existing calculated Đại hạn/Tiểu hạn pointer. Existing `b3.time-overlay/2`, explicit profile/nominal-age controls, calendar checks and chart highlighting are reused. The panel states that these are **birth-chart readings, not temporal predictions**. A changed/cleared/draft/uncertain period removes stale context. Temporal prose remains withheld; no period arithmetic or classical meaning is invented.

The actual published-content count is **7/10** V3 records (Vũ Khúc/Thiên Di and six Phá Quân/Mệnh, 2026-11-01). Synthetic approvals prove the path in isolated tests; they are not actual reviews or release grants. The P3/P4 interpretation DoDs are unmet where real source/release authority is absent.

## Public contract

`POST /api/released-interpretations/v3/chart` accepts exactly:

```json
{"input":{"day":10,"month":3,"year":1993,"hour":12,"gender":1}}
```

It refuses client charts, names, selection overrides, profiles and approval flags. Shared rate limiting, no-store/security headers, JSON errors and sanitized request logging apply. The current zero-release path avoids unnecessary evaluation.

Response `b3.v3-public-chart-readings/2` (was `/1`; bumped with the selection DTO on 2026-11-01) has `availability` (`none_released`, `no_applicable`, `not_evaluable`, `released`) and twelve canonical function-palace groups. Each `readings` item is an existing `b3.v3-public-interpretations/2` selection DTO. Released content and empty UNKNOWN selections remain separate, including mixed outcomes on one chart. No private candidate cardinality, reason, packet, AST, evaluator trace or claim/source identifier is disclosed. Formation/synthesis sections carry only `{availability:'withheld',interpretation:null,method:'NONE'}`.

The consumer selects actual server-cast major-star placements and calls the existing server-owned P2 release interpreter. It does not create an evaluator, release permission or frontend allowlist. Whole output is capped at 256 KiB; content is never truncated to fit. The React client validates every selection using the existing strict P2 presentation validator. Its chart-scoped memory resource deduplicates Strict Mode, aborts on replacement/unmount, and has an eight-second deadline and explicit retry. It retains the five-field request key in memory for deduplication/staleness checks; it does not persist birth inputs or put them in URLs.

## Engine/contract reuse

- Existing public P2 runtime/executor: unchanged source/editorial/publication gates; production consumes only this authorized contract.
- Existing formationsV3/M5 adapter: real FD-02 positive/negative casts verify that a source-bound structural match remains private.
- Existing M6 Successor V2/Unified Evidence V2: reused directly in a bounded cross-boundary test. Positive private evidence is not public permission. These graphs stay outside the public import graph; exposing them would neither authorize prose nor serve this product need.
- Existing M7/T01: source-bound readiness and lunar-year boundary checks are reused; execution remains `DENIED`, release `WITHHELD`.
- Existing temporal API, profile validators, `mapAnalysis`, chart selection and source links: reused for the period pointer and explicit natal context.

New production code is limited to a public chart consumer/route, strict client/resource, a presentation component and prop plumbing. There is no Unified V3 or new private framework.

## Validation and review

`backend/test/productChartReadings.test.mjs` exercises actual mounted HTTP, synthetic release fixtures, real source-comparative eligible/missing-cohost/uncertain charts, twelve-palace accounting, mixed RELEASED/UNKNOWN, malformed input and private-evidence isolation. FD-02 uses the existing empty-Mệnh condition on valid 15 May 1984 noon / 15 January 1984 midnight casts (gender 1). The pinned modern-decadal witness (15 January 1980 midnight, gender 1) has ages 2–11 at Mệnh and 12–21 at Huynh Đệ; the 9/10 February 2024 T01 transition retains the lunar-year boundary. These are engineering/source-comparative controls, not expert natal goldens.

React tests cover complete adverse content and cautions, palace/period switching, UNKNOWN versus empty/error/loading, stale-request isolation, cancellation, bounded body/deadline, HTTP failures, retry, keyboard focus and Strict Mode. A real HTTP-to-React test uses the existing isolated fixture host and actual chart/release/analysis/contextual routes; it proves the new panel and inspector share one request and period selection never promotes natal text into temporal claims. Native layout and existing CSS are reused; no browser-only behavior requires a new E2E test.

One independent read-only reviewer identified three MEDIUM defects, all fixed with regressions: lost per-selection UNKNOWN when another star released; uncertainty presented as ordinary emptiness in the inspector; and temporal loading/error presented as no released content. Fresh review found no remaining confirmed HIGH/MEDIUM issue or proven redundant implementation. This is code review, not editorial approval or source authentication.

Frontend: **68 files / 1,168 tests PASS** with coverage (`npm run test:ci -- --maxWorkers=2 --minWorkers=1`). Lint and production build pass. Production bundle checks find no tested fixture/private-framework markers. Documentation checker self-tests and links pass (1,337 Markdown files). Backend product integration: **6/6 PASS**, including actual mounted HTTP and private-to-public separation. Final full backend: **283 registered files PASS**, exit **0**, including isolated timing-sensitive tests and the unchanged coverage-floor check. Coverage: **96.07% lines/statements, 97.99% functions, 91.05% branches**. Production code is unchanged after `85714a5a`; the subsequent portability commit changes only a test and this report. No hosted Actions, Owner keys/signatures or OA-0/OA-1 work is requested.

Commands from the repository root (backend run: `TEST_JOBS=4`, optional execution-report export unset, run-scoped Git-global config as described below):

```sh
node --test backend/test/productChartReadings.test.mjs
npm run test:ci --prefix backend
npm run test:ci --prefix frontend -- --maxWorkers=2 --minWorkers=1
npm run lint --prefix frontend
npm run build --prefix frontend
node scripts/check-doc-links.test.mjs
node scripts/check-doc-links.mjs
git diff --check
```

An initial backend run stopped because a synthetic temporary Git repository inherited the machine's signing default. Its focused regression passes with a run-scoped Git-global config that includes the existing config then disables **default** commit signing. Repository-local fixture settings retain normal precedence; actual global/product Git settings and authority records are unchanged. The frontend's initial failures were addressed with scoped transport mocks and exact new request counts; a guidance traversal timeout passes at bounded two-worker test concurrency, without raising any assertion/timeout or changing coverage floors.

The full backend integration run also identified the old single-consumer publication-isolation assertion. Its allowlist now names exactly the original route and the new chart consumer, and additionally checks that the new chart route reaches the same governed runtime. Existing private-import graph checks and mutation-bypass controls are preserved. The focused isolation suite passes; this is an explicit authorized product boundary change, not permission for arbitrary evaluator imports.

A later full-backend attempt reached 269 files before an existing immutable-reader test hit Windows `EPERM` creating an OS symlink. Its fixture now uses the existing `run-at-base.test.mjs` pattern: construct an actual Git `120000` symlink blob/index entry without OS privileges. The test additionally asserts that exact tree mode and retains the original immutable-reader rejection. The focused test passes; no authority code, decision record, assertion or system privilege was relaxed. This is a test-only cross-platform fix for the observed local gate, not an M1/governance workstream.

## Claude handoff / next product-visible delivery

1. Genuine P0/P1/P2 release artifacts: applicable readings will appear in the palace collection, inspector and explicitly natal period context through the existing interpreter, without frontend permission changes. The existing server release runtime is a load-time snapshot; normal runtime reload/deployment is required, not a new artifact watcher or automatic publication mechanism.
2. Formation interpretation: accepted D-2 scope, source-complete formation clauses, relevant validated/released P2 dependencies and real release records.
3. Palace/whole-chart synthesis: accepted D-4 method and source-supported, reviewed/released synthesis content with traceability. D-5 borrowing remains inactive absent its own accepted scope; no numeric netting is introduced.
4. Temporal interpretation: adopted executable source/calculation profiles and legitimately released temporal clauses. T01 readiness is not authorization. No natal text may be relabeled as a period outcome.

The current public release contract serves individual star-in-palace units only. Public formation/synthesis/temporal release and execution contracts still require follow-up engineering against genuinely supported records; this slice does not pretend that changing a decision status alone would publish those scopes. Those are remaining P3/P4 implementation gaps as well as content/authority dependencies.

The immediate next visible improvement is Claude's first genuine released P2 unit appearing in these views. Formation/synthesis/temporal prose is a separate remaining delivery, not a result claimed by this PR.
