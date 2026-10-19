# PC-003: API privacy and cache hardening

Baseline: `5188410b1af5b4c06e0a02fff8102d8a23c76ac7`, including PRs #104–#106. This is backend operational hardening, not a domain/release approval.

## Verified gap matrix

| Area | Classification | Baseline evidence / action |
| --- | --- | --- |
| API personal success/error cache policy | ALREADY_SATISFIED | `numerologyNoStore` mounts before CORS, limiter and parser; chart, analysis, Q&A, numerology, parser failures, 404 and 429 retain `no-store`. No cache policy change. |
| Shared parser/charset/encoding/URI/unknown-route JSON | ALREADY_SATISFIED | Existing shared handler and API 404 middleware preserve safe JSON; legacy parser response bodies remain unchanged. |
| Route exception logging | VERIFIED_DEFECT | `safeErrorFields(new Error('SYNTHETIC_PRIVATE_NAME /private/source.js 1990-06-15'))` returned that full text. Truncation was not a privacy boundary. Now emit fixed fields and allowlisted operation labels without inspecting exceptions. |
| Dynamic and unknown request paths | VERIFIED_DEFECT | `GET /api/meanings/star/SYNTHETIC_PRIVATE_NAME` was logged verbatim. Now map paths to fixed route templates or `/api/*` / `*`; never emit captured values. Apply the same helper to the limiter's 429 log, without changing its algorithm. |
| Errors after headers are sent | VERIFIED_DEFECT | Replaying the baseline handler with a partially written HTTP response confirmed that Express's default logger received private error text. Forward a fresh constant error with a constant stack instead; Express still terminates the incomplete response. |
| Numerology malformed URI | VERIFIED_DEFECT | `/api/numerology/meanings/%E0%A4%A/4` returned 500 `CALCULATION_FAILED`. Now 400 `INVALID_PATH` with the existing numerology envelope. |
| Environment, cache and privacy matrix | MISSING_TEST | Added real HTTP cases in development and production, plus a shared-handler partial-response fixture and exact 429 compatibility assertion. |
| Client request IDs | ALREADY_SATISFIED | Existing <=80-character correlation header is reflected for compatibility, but never included in logs; it is caller data, not a trusted identity. |
| Proxy/platform access logs, bootstrap/CLI diagnostics, transport-invalid HTTP | OUT_OF_SCOPE | Application helpers cannot sanitize proxy/Node transport logs; deployment must separately avoid request bodies, credentials and identifying paths. No production proxy or CLI policy changed. |

## Middleware and compatibility

Current order remains: API `no-store` → CORS/preflight → numerology limiter → JSON parser (256 KiB) → safe request logging/correlation header → routers and health → numerology/API JSON 404 → numerology error handler → shared API error handler → Express final handler.

No new middleware or public endpoint is introduced. Static operational route names remain visible; dynamic star/palace/metric values, unknown URL segments, query strings, request IDs, authorization values and request bodies do not enter these logs. A newly added route is logged as a fixed unknown-route marker until explicitly allowlisted. Matching regexes select constants; they do not redact and re-emit user text. Exception names/messages/stacks are not read by `safeErrorFields`.

Legacy non-numerology invalid-JSON/oversize bodies and numerology `{ ok: false, error: { code, message, fields } }` responses remain compatible. The deliberate correction is numerology's malformed-path status/code. CORS preflight still returns 204. Already-started responses cannot be replaced with JSON: the connection is terminated through Express using sanitized error metadata. Normal unexpected errors stay sanitized 500 JSON. Health, Meaning V1/V2 and application calculation payloads are unchanged.

## Verification and review

[Privacy integration tests](../../backend/test/apiPrivacy.integration.test.mjs) use temporary SQLite, synthetic private values and real HTTP requests. They cover successful/invalid chart, analysis and Q&A; numerology calculation; malformed/oversize JSON; charset/encoding errors; malformed paths; unknown routes/methods; health; correlation headers; preflight; unexpected errors; dynamic-path logs; 429; and already-sent responses. Both environment modes run the main matrix. Row counts stay unchanged. No user SQLite is opened.

[Safe-log regressions](../../backend/test/safeErrorLog.test.mjs) include hostile error getters, arbitrary scopes, query/dynamic/unknown paths and unsupported methods. [Shared error tests](../../backend/test/apiErrors.test.mjs) retain parser contracts and verify sanitized forwarding. Existing HTTP/numerology response assertions remain unchanged; the limiter integration log assertion now expects a constant route template.

Validation commands: new focused tests; `npm run test:unit`, `npm run test:integration`, `npm run test:ci` in `backend`; applicable research integrity checks; `npm run docs:links:test`, `npm run docs:links`; `git diff --check`. Exact executed results and the independent security review outcome are recorded in the PR validation report. An unrun or failed check is not a PASS.

No formulas, placement/calendar logic, Fortune Time Context, conditional interpretation engine, research packets/manifests, approvals, source profiles, release policy, database schema, frontend or production data are changed. Public interpretation remains withheld. PC-007 implementation starts only after this task's test/review/fix/commit gate.

## Completed validation checkpoint

All following checks completed with Node 22.23.3: 14 new HTTP tests (0 failures/skips); focused safe-log/shared-error/HTTP/numerology/limiter regressions; 73 full unit files; 26 full integration files; and backend CI across all 99 registered files plus the existing syntax check. Coverage floor passed at 95.25% lines and 90.90% branches. Research validation against the baseline found 0 problems/policy changes across 2,038 frozen files, 187 records and 182 comparisons. Frozen check found 0 additions/changes. Documentation test/check passed (747 Markdown files). `git diff --check` passed. No browser tests ran.

One independent security/code review executed 4 focused test files and all 14 new HTTP cases, with no confirmed blockers. A nonblocking missing V2 palace log template was added with a unit regression and reverified. An initial root Node 24 integrity process was superseded by completed Node 22 checks; its incomplete execution is not counted as PASS.
