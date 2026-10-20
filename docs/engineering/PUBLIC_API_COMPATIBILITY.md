# Secured public API: reader compatibility and deployment contract

## Scope and baseline

Base: `c9189161747a2c197485f2873df32086fd38e9ed`, including merged PR #120 (`10afdd0`). This follow-up reuses its secured public DTO and universal meaning denial. It does not release interpretations, change grants, deploy, or edit the active roadmap. Claude owns release/container infrastructure, roadmap, observability and accessibility infrastructure.

Implementation plan: adapt the existing two consumers; test withholding, private-field rejection, errors, retries and stale responses; validate deployment quota configuration; run the B3 independent full-diff review/fix loop; deliver a draft PR. No new browser suite or provider integration.

## UI and API compatibility

- Meaning dialogs recognize only **403 + `INTERPRETATION_WITHHELD`** as deliberate withholding. The state explains that chart and placement exploration remain available; it has no retry loop or mock interpretation. Close/cancel and focus restoration retain the existing dialog implementation. Other errors remain retryable and do not display server messages.
- The structured reader describes withheld interpretation independently of internal applicability. It displays stars, relations and existing structural formation identities. It no longer renders claim IDs, reasons, source locators or cross-claim links, or interprets empty public arrays as evidence that no internal claim applies.
- The shared production response validator rejects nonempty private claim/evidence collections and non-null interpretation prose. Unknown private root fields are not consumed by the reader. This is defensive compatibility validation, not client-side authorization: the server boundary remains authoritative.
- Error messages are locally owned. A valid bounded integer `Retry-After` (1–3,600 seconds) is presented as an advisory delay; malformed/unsupported hints use a generic message. Retry is explicit, never automatic; server quotas remain authoritative. Raw backend error strings, structured error objects and private identifiers are not rendered.
- Existing request cancellation and sequence guards apply equally to withheld, quota and success responses. No fallback calls to V1 meanings or private claim catalogs are introduced. No `/ask` frontend consumer exists; the existing server route remains projected and is covered by the public API regression suite.

## Quota configuration hardening

PR #120's process-local storage, socket identity, memory cap and counter behavior are unchanged. Public startup configuration now fails closed on malformed values rather than silently selecting a fallback quota:

| Setting | Default | Accepted explicit values |
| --- | --- | --- |
| `API_RATE_LIMIT` | 120 | Decimal positive integer, 1–1,000,000 |
| `API_RATE_WINDOW_MS` | 60,000 | Decimal positive integer, 1–86,400,000 (24 hours) |

Unset means default; empty strings, whitespace, exponent/fraction notation, zero, negatives and out-of-range values are startup errors. Errors name the setting without echoing its value. The upper bounds prevent accidental effectively unbounded settings and unsafe reset arithmetic. Operators must remove blank template values or provide supported explicit numbers. Test-only app constructor settings remain trusted embedding seams, not request parameters. Numerology runtime configuration is unchanged.

## Provider-independent deployment contract for Claude

This document defines requirements; it does not assert that deployment infrastructure exists or satisfies them.

1. **Trusted ingress:** the origin must accept traffic only from the trusted ingress/network boundary. The ingress removes or overwrites client-supplied forwarding and proxy-token headers. Public backend identity continues to use the actual socket address and ignores forwarding headers even if a caller attempts to opt into proxy trust. Do not enable Express proxy trust as a substitute for a verified ingress design.
2. **Two distinct budgets:** enforce real per-client abuse limits at the trusted ingress, including expensive chart/analysis requests, and retain application admission as a conservative aggregate budget per socket address. Clients behind a proxy/NAT share that application budget; tune capacity using measured traffic. Public and numerology quotas remain separate.
3. **Replicas/restarts:** maps are independent per app instance/process and reset on restart. For N replicas there is no reliable shared quota. Enforce a shared edge quota or implement an actual atomic shared counter in a separately scoped change. Sticky sessions do not establish shared-counter correctness. Never label this implementation distributed enforcement.
4. **Health/readiness:** public `/api/health` currently shares the non-numerology quota. Do not use a throttled public request as the sole readiness/liveness signal under load. Claude's release work must choose a protected probe strategy or explicitly budget/protect probe traffic. No new unlimited probe route or client-header bypass is added here.
5. **Resource bounds:** retain the 256-KB JSON limit and set ingress body, connection, request-duration and concurrency bounds. At 4,096 live keys, the current application limiter fails closed for new identities without evicting active budgets. Counters update synchronously within one Node event loop only. Expired keys are removed lazily on subsequent requests; idle memory may retain expired addresses, without logging/persistence.
6. **429 propagation:** preserve `Retry-After`, `RateLimit-*`, JSON and `no-store`; avoid caching denials or converting them into HTML. Preflight is exempt and cannot execute expensive handlers. Test forwarding spoofing and cross-route budget sharing against the actual deployed boundary.
7. **Admission failure:** malformed quota settings must fail startup/readiness rather than disable throttling. Do not add a fail-open shared-store fallback without an explicit deployment decision. Verify origin isolation, replica behavior, proxy aggregation and probe behavior on staging before any release decision.

No paid dependency, Redis service, new authentication/role model, hosting choice or provisioning is introduced. Owner release authorization and interpretation/source/rights gates remain unchanged.

## Review and evidence

Review scope: MEDIUM full PR, two areas (reader/API compatibility and quota configuration); no partition. Canonical B3 review-loop: independent reviewer, confirmed-finding validation, isolated fixer if needed, affected revalidation and fresh review. Limits: at most five full-PR iterations and twelve reviewer passes. A dedicated performance reviewer is not routed: no counter/request-loop algorithm, large collection, database query or animation changed; the general reviewer covers bounded render/startup work.

Validation results and review findings are recorded after execution; no tests, staging checks or independent reviewers are assumed. Integration notes above are release requirements, not deployed evidence.

### Review log

- Iteration 1: one confirmed MEDIUM/high-confidence finding, R001 — retry completion did not recognize `withheld`, leaving focus on the removed retry control. Independent reviewer also identified the terminal-status test query race.
- Isolated fixer: handled `withheld` as terminal, restored stable heading focus and added a deferred error → retry → withheld regression. Default-timeout targeted test run: 2 passed, 212 unselected tests skipped. These skips are selection, not claimed coverage.
- Iteration 2: fresh independent full-diff review, no new confirmed findings or redundancy. R001 closure supported by the fix and executed regression. Both reviewers independently exercised quota configuration; the first also probed the real public DTO/client validator and private-field rejection. Full-suite outcomes remain separately required before the orchestrator's final quality gate.
- Integration verification exposed six stale PC-008 expectations on baseline main (reproduced: 6 passed, 6 failed). The isolated fixer preserved every legacy lookup assertion in a private router harness and added ten production-boundary probes for malformed/repeated/encoded requests. Updated acceptance file: 13 passed, no failures or skips.
- Iteration 3: independent review confirmed those lookup assertions, production 403 boundary, temporary SQLite isolation and file scope; no blockers. This changes test wiring only, never public route availability.

Shared integration point: `backend/src/app.js` changes only its quota-config import and startup option initialization. Claude should preserve that initialization when integrating release/probe work. No health route, CORS, authentication, logging or container behavior is changed. `NUMEROLOGY_*` configuration retains its existing compatibility semantics; the new fail-fast rule applies specifically to `API_RATE_*`. Trusted ingress enforcement must cover both route families.

## Changed-file scope

- Frontend: `StructuredAnalysis.jsx` and its component tests; `TuViChart.jsx` and its component tests; `structuredAnalysisContract.js`; new `utils/publicApiFailure.js` and its tests.
- Backend: `src/app.js`; new `src/http/publicRateConfig.js` and its unit test; `test/publicApiSecurity.integration.test.mjs`; `test/pcAcceptance.test.mjs`; unit registration in `scripts/runTests.mjs`.
- Documentation: this contract, its link/configuration correction in `PUBLIC_API_SECURITY.md`, and synthetic-test classification in `TEST_FIXTURES.md`.

No research, planning, formula, calendar, deployment, release, global CSS, accessibility-infrastructure or observability files are changed.

## Executed verification

Commands use Node 22 from the repository root unless a directory is stated.

| Check | Command | Actual result |
| --- | --- | --- |
| Relevant backend units | `node --test backend/test/publicRateConfig.test.mjs backend/test/publicAnalysis.test.mjs backend/test/numerologyRateStorage.test.mjs` | 25 passed, no failures/skips |
| Focused API/configuration/classification | `node --test backend/test/publicRateConfig.test.mjs backend/test/publicApiSecurity.integration.test.mjs backend/test/fixtureClasses.test.mjs` | 3 file-level tests passed |
| Full backend integration | `npm run test:integration --prefix backend` | All 29 registered files passed after the PC-008 harness correction |
| Frontend lint/build | `npm run lint --prefix frontend`; `npm run build --prefix frontend` | Passed, including rerun after R001 |
| Initial default frontend coverage | `npm run test:ci --prefix frontend -- --maxWorkers=1 --minWorkers=1` | 389 passed, 8 failed: seven timing failures plus a guidance focus assertion after a timed-out test; not a passing CI run |
| Slow-runner frontend coverage | `npm run test:ci --prefix frontend -- --config /workspace/scratch/pc-vitest.config.mjs` | All 397 tests / 14 files passed; statement/line coverage 98.19%, branches 92.48% |
| Final default frontend coverage, no concurrent validation jobs | `npm run test:ci --prefix frontend -- --maxWorkers=1 --minWorkers=1` | 391 passed, 6 failed, no skips; all failures are five-second timeouts in unchanged `NumerologyPage.test.jsx`. All changed frontend tests and guidance tests passed. Not a passing full CI run |
| Base-anchored research | `RESEARCH_CI_BASE=c9189161747a2c197485f2873df32086fd38e9ed node scripts/research/validate-research.mjs` | Passed: 2,164 frozen files, 187 records, 182 comparisons, zero problems or policy changes |
| Frozen manifest | `node scripts/research/freeze-research.mjs --check` | Passed: no additions, no changed existing files |
| Documentation | `npm run docs:links:test`; `npm run docs:links` | Passed; 817 Markdown files scanned |
| Whitespace/protected scope | `git diff --check`; protected-path diff against base | Clean; no protected changes |

The full backend unit/coverage CI and browser E2E were not run: this change uses targeted backend units plus the complete integration suite. No historical research packet validator was selected by the base-anchored gate because no research packet changed; the core frozen/source checks did run. Hosted CI and staging/deployment behavior are not verified locally.

The external slow-runner config imports the unchanged repository Vitest configuration, retains all assertions and tests, sets one worker and a 60-second test timeout, and appends a setup file calling Testing Library's `configure({ asyncUtilTimeout: 5000 })`. Only its report directory moves outside the checkout. Neither this config nor relaxed timing settings are committed or applied to repository CI. The earlier default run overlapped some backend validation. The final default-timeout run had no other validation job active; the slow-runner result alone is not a default-CI PASS.

The six final default failures cover numerology cycle date/focus, committed export/retry, stale cycle inputs, oversized import and delayed import rejection/resolve. One test ran for over 40 seconds before reporting the five-second timeout. The same tests passed in the complete slow-runner run; this is not proof that normal hosted CI will pass. Numerology implementation/tests and repository timeout settings are unchanged. Default-run log: `/workspace/scratch/api-compat-frontend-ci-final.log`; slow-runner log: `/workspace/scratch/api-compat-frontend-slow-ci.log`.

Orchestrator outcome: independent review completed with no outstanding confirmed findings; the clean-CI quality gate remains **INCOMPLETE**, not PASS, because the normal full frontend command failed locally. Next verification is the unchanged default frontend command on the normal CI runner, investigating any persistent failures before merge. No release/deployment readiness is inferred from the targeted or slow-runner checks.
