# Star Knowledge V3 — real public HTTP activation

Base: `f85426b8b2779198a2da44fa2ac3ef1fdd4dac5c`; branch `codex/star-knowledge-v3`.

The default detail-view client now uses `${API_BASE}/api/stars/${id}` as specified by the [mounted V2 contract](../../../tuvi/STAR_KNOWLEDGE_V2.md). Existing schema, identity, scope, publication, paragraphs and facts validation is unchanged. Credentials remain omitted, requests contain no birth/chart data, and only server-authorized public records can become available. Every current record remains withheld; there is no local meaning fallback or backend change.

## Validation and reproduction

From `frontend/`:

- `npm run lint` and `npm run build`.
- `npm run test:ci -- --maxWorkers=1 --minWorkers=1` (complete coverage suite).
- `npx playwright test --config playwright.star-knowledge.config.js --workers=1`: 7 passed. Dedicated ports 5093/5193 and disabled server reuse ensure this checkout is exercised. Browser-only risks: native dialog/Escape focus restoration, mobile layout, zoom, print exclusion and accessibility. The directory case waits for an actual HTTP 200 withheld detail response.
- Focused hook plus HTTP tests: 12 passed. Run the separate HTTP suite with `npx vitest run --config vitest.http.config.js` after `npm ci` in backend and frontend. It is separate from frontend-only unit CI because that job installs no backend dependencies. Mounted Express app over TCP verifies the index and all 14 withheld detail records, no descriptive content, real 404 and shared-limiter 429. An isolated synthetic HTTP server tests 5xx, malformed JSON/schema, cancellation, subscriber deduplication and retry. Existing isolated released fixtures continue testing presentation/validation; no publication grant is written.

From `backend/`: `node test/starRoutes.integration.test.mjs`, `node test/starReleaseRuntime.test.mjs`, `node test/starLibrary.test.mjs`, `node test/starLibraryV2.test.mjs`, `node test/starRuntimePackaging.test.mjs` and `node scripts/buildStarRelease.mjs --check` passed. The artifact reports 0 released / 14 withheld.

Initial checks exposed obsolete test assumptions: component tests prohibited default-client requests, and a browser case prohibited canonical star endpoints. These now require the public detail request while retaining legacy-endpoint bans and unsupported-identity no-request behavior. The first browser run reused an older backend on port 5000 and returned 404; the dedicated configuration prevents that environmental false result. No assertion, timeout or coverage floor was weakened.

The real-HTTP suite is an explicit local integration command; existing frontend-only CI does not execute it automatically. The focused browser suite independently exercises mounted HTTP routes. No workflow or backend dependency changes were introduced.

## Independent review

An independent reviewer examined the complete runtime/test/config diff, release/privacy/resource boundaries, plain-text rendering, selection/focus behavior and implementation residue. Fresh review after fixes found no confirmed HIGH/MEDIUM issue. The stale browser prohibition was fixed and the complete 7-case browser suite passed. No application hot-path work beyond endpoint selection was introduced; existing rendering boundaries remain protected by component regressions.

No backend implementation, `docs/knowledge/releases`, frozen packet, reviewer, ledger, release permission or source hash was edited. Production bundles import no synthetic fixture or private knowledge packet. Hosted CI is not inferred from local Windows results; the requested Draft PR skips jobs until ready. No merge or deployment.

Final full frontend coverage run: 38/38 files and 786/786 tests passed. Lint, production build, all 7 dedicated browser cases, all 7 separate real-HTTP cases, focused component/hook checks, backend contract checks, documentation checks and diff checks passed on Windows. The extra HTTP suite remains an explicit command; Draft hosted CI and Linux are not certified by these local receipts.
