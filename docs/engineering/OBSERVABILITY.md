# Observability and log privacy (E-05)

Scope: what the backend writes to stdout/stderr, what it never writes, and how to check this. Related: [PUBLIC_API_SECURITY.md](PUBLIC_API_SECURITY.md), [PC_003_API_PRIVACY_HARDENING.md](PC_003_API_PRIVACY_HARDENING.md). Regression tests: `backend/test/logPrivacy.integration.test.mjs` (new), plus `apiPrivacy.integration`, `publicApiSecurity.integration`, `safeErrorLog` and `numerologyRateLimit` tests.

## 1. What is logged

All output is `console.*` to stdout/stderr; there is no logging library, no file sink and no structured/JSON format.

| Event | Source | Line | Notes |
| --- | --- | --- | --- |
| Every request that passes the rate limiters and body parser | `app.js` via `http/requestLog.js` | `<METHOD> <route template>`, e.g. `POST /api/charts/generate` | Template from a fixed allowlist, else `/api/*` (any other `/api` path) or `*` (outside `/api`). Method outside the allowlist becomes `OTHER`. Path parameters, query string, headers and body are never read into the line. |
| Rate-limited request (429) | `http/numerologyRateLimit.js` | same `<METHOD> <route template>` line | Logged instead of the normal request line because the limiter runs before it. No client key, IP or token. |
| Parser failures (malformed JSON, 413, bad charset/encoding) | `http/apiErrors.js` | nothing for known parser types; the request line is also absent because parsing runs before the logger | These are visible to clients only as the 400/413/415 envelope. |
| Unexpected error in the shared handler | `http/apiErrors.js` | `API request failed` (constant) | Error object is never inspected. Already-sent responses are closed with a sanitised error (`API response failed`). |
| Route exception (chart, combination, interpretation) | `http/safeErrorLog.js` | `<scope> Error Request failed` where scope is from a fixed allowlist, else `API request failed` | Error message and stack are discarded. |
| Numerology exception | `routes/numerologyRoutes.js` | `Numerology calculation failed` (constant) | |
| Startup | `server.js`, `db/sqlite.js`, `config/db.js` | `Tuvi Backend Server running on port <n>`; `SQLite ready at <absolute path>`; on failure `SQLite init error: <error.message>` then exit | See section 5. |

CLI scripts under `backend/src/scripts/` print counts and progress for operators; they are not part of the server and handle no request data.

## 2. What is never logged

Birth day/month/year/hour, gender, name, full request bodies, query strings, path parameters (including meaning names and numeric values), `Authorization` and other headers, `x-request-id`, client IP or rate-limit keys, claim ids and source locators, error messages and stacks from request handling.

## 3. Error envelope (what clients see)

Errors are JSON with `Cache-Control: no-store` under `/api`. Two shapes exist (see `apiErrors.js`, `numerologyRoutes.js`): `{ error, code }` for general routes and `{ ok:false, error:{ code, message, fields } }` for numerology. 500s are generic Vietnamese messages; 400 chart validation returns fixed validation messages in `details` (no echoed values). The tests assert responses carry no stack frames (`at ... (`), file paths, `node_modules`, `/src/`, `claimId`, source locators, `.sqlite` or the request values.

## 4. Request id and rate-limit logging

`x-request-id` is echoed in the response only when it is a string of at most 80 characters; longer values are dropped (not truncated). The value is not logged and not validated for charset (Node rejects header-breaking characters; the echo is a response header only). It is set after the rate limiter and body parser, so 429 and parser-error responses do not echo it.

Rate limiting is process-local and emits only the route template (section 1). Capacity and header behaviour: [PC_007_RATE_LIMIT_HARDENING.md](PC_007_RATE_LIMIT_HARDENING.md).

## 5. Known limits and open items

- **Non-API paths (open, low severity):** a request outside `/api` reaches the Express default 404, which returns HTML `Cannot GET /<path>` (path echoed, query not) without `Cache-Control`. Not a log leak. Pinned as a `todo` LEAK test in `logPrivacy.integration.test.mjs`; the fix belongs in `app.js` (a terminal JSON 404).
- **SQLite path:** `SQLite ready at <absolute path>` prints a server filesystem path once at startup. It is operator configuration, not request data, but it reveals host layout to anyone who can read the log. If the log sink is broader than operators, drop the path or print the basename. The test pins the line shape. `SQLite init error: <message>` may also contain the path; startup-only and fatal.
- The 413 and parser branches log nothing, so oversized or malformed traffic is invisible operationally except via client status codes. Add counters only with no body content.

## 6. How to verify in a deployment

1. Send a request with distinctive values (for example name `LOGCHECK_X`, birth 17/11/1987 hour 21, query `?q=LOGCHECK_Q`) to each public route, including a malformed body and an oversized body.
2. Search the platform log for `LOGCHECK`, `1987`, `birthDate`, `q=`. Expect zero hits; expect only lines of the form in section 1.
3. Trigger a 429 (exceed the limit) and confirm only a template line.
4. Confirm the response of an error carries no HTML or stack, and an oversized `x-request-id` is not echoed.
5. Confirm any reverse proxy or platform access log is configured to drop query strings and bodies: this repository cannot control it.

## 7. Not verified

- No real log sink, retention or access control was reviewed; no deployed environment (staging or production) was exercised. The checks above run in-process against `createApp` on loopback with captured console.* output (the only logging path; a static test guards against direct process.stdout/stderr writes in backend/src).
- Reverse-proxy, load-balancer, CDN, browser, and frontend logging or analytics are out of scope.
- Node/Express internal diagnostics outside these code paths (for example `NODE_DEBUG`, `DEBUG`, uncaught-exception output at process level) are not exercised.
