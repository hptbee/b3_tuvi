# Public API security boundary

## Scope and decision

This backend change implements the owner's requested exposure restrictions. It does not authorize a chart-only deployment (OD-CHART), release interpretations, add authentication, or change source decisions. Baseline: `669a4fb` (PR #115). Claude owns the active roadmap and calculation/research work; roadmap reconciliation is an integration requirement, not a concurrent edit in this PR.

## Public routes and consumers

| Surface | Consumer | Contract |
| --- | --- | --- |
| `POST /api/charts/generate` | Chart page | Existing chart output; stateless calculation unchanged |
| `GET /api/combinations`, `POST /api/combinations/match` | Structural chart display | Existing structural DTO; no interpretation release |
| `POST /api/interpretations/analyze` | StructuredAnalysis | Server-generated chart structure, neutral public availability, no internal claim linkage |
| `POST /api/interpretations/ask` | Structured question client | Answers computed only from public-projected analysis; no withheld source or claim metadata |
| `/api/meanings/*` (V1 and V2, any method/path) | Existing chart meaning dialog | **403** `{error, code: "INTERPRETATION_WITHHELD"}`; no lookup or database access |
| `/api/test-direct` | No application consumer found | **404**; removed in all environments, no request-controlled development bypass |
| `/api/numerology/*` | Numerology page | Existing contracts and dedicated limiter unchanged |
| `GET /api/health` | Health probe | Existing health response; shares non-numerology budget |

Closing meanings is an intentional compatibility change at the public deployment boundary. V1/V2 lookup logic and versioned seed data remain unchanged; their compatibility tests run an isolated router harness, not the production application. There is no public opt-in parameter, header, environment flag, pretend role, or bearer token to bypass withholding. The existing dialog may show its retry/error state until separately owned UI work supplies an explicit unavailable message. No unpublished research or legacy text is reclassified as released.

## Withheld linkage

Previously `analyzeChartRequest` returned internal pipeline statements with `claimIds`, `claimApplicability`, source locators, supporting/contradictory evidence and claim-dependent availability. Removing `internalProse` did not protect these associations. `/ask` also queried that internal response.

`publicAnalysis` constructs an explicit allowlist DTO at the HTTP boundary. Claim/evidence lists are empty regardless of internal applicability. Availability and limitations are constant, and whole-chart topics are recomputed from public statements. Unknown root and statement fields are omitted by default. No internal source locator or claim-linked preview object is serialized. Questions consume the projected DTO, so source questions return an empty reference list. Internal analysis, claim applicability tests, source grants and the 14 claims remain unchanged. There are currently no authorized public interpretation claims; this patch deliberately does not invent a released-claim example or automatically publish any future grant.

Structural star placements and formation identities remain public under their existing contracts. These are not claim IDs or evidence of interpretation approval. The time placement DTO retains its existing explicit source/profile and blocked interpretation metadata; it is not a public claim consumer. The patch does not attempt to make a publicly available source repository confidential.

Existing safe loggers emit fixed route/operation labels, never bodies, questions, claim objects or exception details. Error responses stay bounded; malformed bodies still use shared privacy-safe parsing errors. No analysis/preview is persisted. Existing `no-store` applies to successful, denied, malformed and rate-limited API responses.

## Rate limits and deployment

- Non-numerology `/api` requests share **120 requests / 60 seconds / socket address**, before body parsing and expensive handlers. Configure positive integer `API_RATE_LIMIT` and `API_RATE_WINDOW_MS`; the follow-up [configuration contract](PUBLIC_API_COMPATIBILITY.md) rejects malformed explicit settings at startup (unset settings retain defaults).
- Numerology retains `NUMEROLOGY_*` configuration and its existing dedicated budget. It is not charged twice.
- Reuse the existing bounded fixed-window limiter: maximum 4,096 live keys, expired-key cleanup, no active-budget eviction, fail-closed admission at capacity, monotonic clock handling. Synchronous counter updates are atomic only within one Node process.
- Non-numerology identity uses the socket address **only**. `X-Forwarded-For`, Express proxy configuration and numerology proxy tokens cannot create alternative public API identities. A reverse proxy therefore shares its socket budget across clients; this is intentionally conservative.
- 429 uses the existing `{ok:false,error:{code:"RATE_LIMITED",message,fields:[]}}` envelope with `RateLimit-*`, `Retry-After` and `no-store`. CORS preflight is cheap and exempt; it cannot execute a protected handler.
- Addresses remain only in bounded process memory. Expired keys are removed lazily on subsequent requests (or at process exit), so an idle process may retain expired keys; they are not added to logs or persisted.
- **Not distributed:** replicas/restarts have independent/new budgets. Production must enforce a shared limit at a trusted ingress (overwrite untrusted forwarded headers, prevent origin bypass, bound concurrent/body/time costs), or separately implement a real atomic shared store. No reliable multi-instance quota or flood-resilience claim is made here. Health probes must account for this budget; no attacker-controlled health bypass exists.

The `createApp({publicRateLimit})` constructor seam is for deterministic clock/capacity tests and trusted embedding. No request value controls it. There is no deployment, shared-store or identity-provider integration in this PR.

## Verification and review

Unit tests exercise fail-closed serialization, future private fields, invariant public availability and input immutability. Real HTTP tests exercise actual engine analysis, all seven questions, preview/role/header injection, V1/V2 meanings denial, debug route removal, ordinary chart generation, shared budgets, parallel requests, forwarding spoof attempts, reset boundaries and response headers. Existing internal claim fixture assertions remain, with additional checks that the same HTTP responses contain no claim associations. Legacy router compatibility oracles remain intact. High-volume source-comparative HTTP replays use an explicit larger test-app budget (1,000 requests); their original fixture assertions remain, while dedicated quota tests use a small controlled budget. Production defaults are not raised.

Use backend `npm run test:ci`, the research integrity harness and frozen-file checks, documentation links and `git diff --check`. No frontend or browser change is required. A dedicated focused self-review checks bypasses, output contracts, parsing order, concurrency limits and release boundaries; no separate reviewer execution is claimed.

### Focused security review findings

- **API3, confirmed / high confidence — fixed:** internal claim fields were serialized by `/analyze`; `/ask` queried the same private object. The explicit DTO and public-input questions remove the association and make availability independent of claim outcomes. For the real birth input `15 June 1990, 08:00, gender 1`, the internal response contains 16 claim occurrences, 16 applicability rows and 16 references across 13 statements; the projected response retains 13 statements and contains zero of each. These are engineering observations, not domain goldens.
- **API5/API9, confirmed / high confidence — fixed:** legacy meaning routes and the diagnostic endpoint were mounted without an authorization boundary. Meanings now deny uniformly and the diagnostic route is unmounted, including in development. No authentication/role system is inferred.
- **API4, confirmed / high confidence — partially mitigated:** public chart/interpretation routes lacked admission limits. Shared bounded process-local admission now runs before parsing. Trusted multi-instance ingress enforcement, origin isolation and deployment capacity remain operational requirements, not completed work.
- **Compatibility:** public legacy meaning access intentionally changes to 403. Internal lookup semantics, versioned content, ordinary chart responses, placements and registered internal applicability assertions remain. The production client schema accepts the chart-only analysis response. Frontend wording/retry behavior is a separate ownership dependency.
- **Complexity/residue:** the reused limiter retains its numerology name to avoid changing numerology contracts. The unmounted meaning router remains intentionally for compatibility and a future explicitly authorized release; no obsolete public opt-in or fake authorization path was added. No dependencies, duplicated counter implementation or calculation changes.
- **Review limits:** one dedicated self-review of this diff and exercised routes; no independent reviewer/model or deployment-level penetration test was invoked. Authentication, sessions and SSRF are not newly introduced surfaces here.

The existing numerology HTTP limiter regression now uses the Node test runner's deterministic wall clock: exact 60-second and 59-second Retry-After values plus expiry/reset are asserted without depending on how long calculation takes on the runner. Runtime numerology behavior is unchanged.

## Recorded verification

Executed on Node 22.23.3 against baseline `669a4fb78866ef625332214b0472671e6efc4912`:

| Check | Actual result |
| --- | --- |
| `cd backend && npm run test:ci` | PASS: 76 unit files, 28 integration files, syntax check; coverage floors hold at 95.28% lines / 90.95% branches |
| Focused public serializer/security and isolated legacy V1/V2 tests | PASS: 4 file-level tests; V2 includes 228 seeded star/palace pairs |
| Focused modern stem/mutagen HTTP replay | PASS: both files, original source-comparative expectations retained |
| Existing limiter HTTP regression | PASS: deterministic 60/59-second hints, reset, forwarding resistance, safe logs and separate chart access |
| `RESEARCH_CI_BASE=<baseline-full-SHA> node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs` | PASS: 63 tests, zero failures/skips |
| `RESEARCH_CI_BASE=<baseline-full-SHA> node scripts/research/validate-research.mjs` | PASS: base-anchored checks, 2,164 frozen files, zero problems/policy changes; no historical packet validators selected for this backend-only change |
| `node scripts/research/freeze-research.mjs --check` | PASS: zero additions or changed existing files |
| `npm run docs:links:test`, `npm run docs:links`, `git diff --check` | PASS |

Earlier CI attempts correctly failed on missing fixture classification, bulk replay admission limits, and the wall-clock-sensitive existing retry assertion. All were corrected without weakening validators, reducing fixture coverage, changing runtime quotas or suppressing failures. The final complete backend CI command exited zero. Frontend/browser tests were not run: no frontend behavior was edited, and real backend integration tests exercise the existing production client schema validator. Hosted GitHub CI is not established by these local results.

## Backend hardening (non-API 404, response headers, bounds)

Tests: `backend/test/backendHardening.test.mjs` (plus the formerly `todo` case in `logPrivacy.integration.test.mjs`).

- **Non-API paths.** Static hosting is nginx's job (`DEPLOYMENT.md`: SPA, `/healthz`, `/assets/`; the backend only receives `/api/*`), so the backend ends with a terminal JSON 404 for every method and path that no route claimed: `{"error":"Endpoint không tồn tại.","code":"NOT_FOUND"}`, the same envelope as the `/api` 404. It never echoes the method, path or query, replacing Express's `text/html` "Cannot GET /<path>". Malformed percent-encoding on non-API paths is never decoded, so it gets the same 404.
- **Body parsing is scoped to `/api`.** Previously `express.json` ran on every path, so a non-API POST (not covered by the API rate limiter) would be buffered and parsed (400/413). Non-API requests now never reach a parser. `/api` parser errors are unchanged.
- **Response headers on every backend response** (including 400/404/413/415/429 and CORS preflights), set in `backend/src/http/hardening.js` with no new dependency: `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `Cross-Origin-Resource-Policy: same-site` (affects only no-cors embedding, not CORS reads such as the Vite dev origin on another port), and `Cache-Control: no-store` (now also outside `/api`). `cors()` is unchanged: any origin, no credentials. Responses produced by Node itself before Express runs (431 for over 16 kB of headers, 400 for malformed request lines) carry no body and none of these headers; they echo nothing.
- **Bounds reviewed.** Body: 256 kB (413 JSON). Headers and URL: Node's 16 kB cap (431, empty body), which also bounds query-parameter storms. Chart numeric fields reject non-integers, huge digit strings, infinities and exponent forms; `name` is capped at 100 characters; oversized `questionId`/`topic`/`viewYearBranch` values are not echoed. No concrete gap required a new limit.
- **Internal-only activation.** No header, query, body field, nested option or prototype-pollution payload changes `analyze`, `ask` or `charts/generate` output (byte-identical to the plain request). Nothing under `src/` outside `knowledge/semantics/` imports a semantic-engine module, no server route/http file mentions shadow/provisional/diagnostics, and the set of files that read `process.env` is pinned, so the environment cannot become a new gate unnoticed. Public JSON contains no semantic-engine keys or values.
- **Known, accepted reflection.** `POST /api/numerology/calculate` returns an unknown *field name* in the field-level error (`fields[].path`) to the sender, as JSON with `nosniff`. It is part of the existing numerology error contract and is not logged.
