# Numerology release readiness — current gate and historical evidence

> **Local pre-release QA — 2026-11-22:** At merge `b76be8dd1980f1a48bad68db5136a81226877819`, `node --test backend/test/numerology*.test.mjs` passed 35 and skipped the opt-in proxy test; frontend Numerology plus product acceptance passed 127, scoped ESLint and the production build passed. On candidate `77c1238cab99149988cd1c76c665f21d699c4a57`, the full 25-test Numerology browser suite passed separately in Firefox, Chromium and WebKit on isolated local servers. WebKit initially could not launch for missing libraries; its successful rerun used privately extracted libraries and `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1`. Automated axe checks and keyboard/print emulation do not replace the [manual assistive-technology checklist](ACCESSIBILITY_MANUAL_CHECKLIST.md). The [local proxy test](LOCAL_PROXY_TEST.md) passed with real Nginx and two backend processes using a test-specific fixed retry response; the [local rollback rehearsal](LOCAL_REHEARSAL.md) passed with a createApp wrapper and Vite preview. Neither validates the deployed proxy or hosted staging. A representative strict legacy meanings consumer rejects the additive Pinnacle metadata; see [API compatibility](API_CONTRACT.md). Source/rights/expert verification, manual AT, live staging, production rollback and release-owner approval remain open; `PRODUCTION_READY=false`.

> **Hardening acceptance — 2026-11-21:** At clean merge `6634a996cf4d91aaa2175d8eb4231ed3e38241fa`, Numerology backend tests passed 35, frontend plus acceptance tests passed 125, scoped ESLint and frontend build passed, and the full Numerology Playwright suite passed 25/25 with system Chromium and isolated local servers. This includes automated WCAG 2.0/2.1 A/AA tagged checks, mobile widths, keyboard, import/export, consent and print emulation; it is not a manual accessibility or cross-browser audit. PR #860 enforces the recorded catalog and stage-byte digests and the source-manifest integrity pin; PR #861 adds compatibility-preserving pinnacle reachability metadata. Catalog `1.2.1`, profile `1.2.0`, and withholding remain unchanged. A separate baseline Node import probe measured Numerology module import at 19 ms and subsequent app imports at 17.03 s under concurrent load. This is not proof of the previous request timeout's cause. Staging, proxy topology, rollback, source/rights/expert verification and release approval remain open; `PRODUCTION_READY=false`.

> **Master 33 latency investigation — 2026-11-21:** On baseline `496a5c4c379ab39559d4506ef0748a0f0687658d`, an isolated system-Chromium probe measured navigation 784 ms, submit-to-request 61 ms, request-to-response 32 ms, and response-to-visible result 123 ms for 29/03/1990; the complete one-test invocation took 16.7 s including server/browser startup. A control request rendered in 141 ms after submit. A separate local Node 24/Linux probe using the subsequently extended `numerologyPerfProbe.mjs` measured 30 Master 33 pure calculations at p50 0.34 ms / p95 1.10 ms, and loopback HTTP including body at p50 6.27 ms / p95 37.44 ms; the control measured 0.30/0.57 ms pure and 6.64/8.47 ms HTTP. Module imports took 12.17 s and DB initialization plus listen 16.6 ms in that run; imports are measured inside an already-started Node process, not OS-to-ready or deployed startup. HTTP followed warmed pure calculations. These local samples do not reproduce the earlier pending request, isolate its cause, or establish an SLO. The probe validates the expected values and provides repeatable component timings without a fragile wall-clock assertion.

> **Local acceptance — 2026-11-21:** At clean commit `09e3e45a1cdb9679a61cde9bf40580cfabfd2939`, the Numerology backend suite passed 35 tests; Numerology frontend plus product acceptance passed 124; scoped ESLint and the frontend build passed. The complete Numerology Playwright suite passed 25/25 with system Chromium and isolated local servers, including 320/390px, keyboard, A4 print emulation, import/export, request recovery, and automated axe WCAG 2.0/2.1 A/AA tagged checks. The previously timed-out Master 33 case passed in 13.5 seconds; the underlying delay was not diagnosed. This does not establish cross-browser, manual screen-reader, live staging, proxy quota, rollback or release approval. The repository-wide frontend lint previously failed in the unrelated `ChartReadings.http.integration.test.jsx:32` (`no-empty`); it was not changed here.

> **Content update — 2026-11-21:** Catalog `1.2.1` corrects reviewed applicability and calculation-language defects without changing profile `1.2.0`. One inspector screened all 154 identities; two independent reviewers checked the changed copy only. See [disposition](reviews/CONTENT_1_2_DISPOSITION_2026_11_21.md) and [review](reviews/CONTENT_1_2_1_REVIEW.md). Source certification, expert verification, staging, rollback and release approval remain open.

> **Campaign update — 2026-11-21:** PRs #823–825, #833–835 and #839–842 improved response validation, synchronization, Unicode export/import, regression coverage, source disclosures, report navigation, bridge labels and name-sharing consent. The Numerology backend suite passed 34 tests at `074060c0`; the frontend suite passed 100 Numerology tests and a focused name-sharing print test passed in system Chromium on the #842 branch. An earlier system-Chromium run passed 23 browser tests while the integration checkout changed branches, so it is not an exact-SHA release check. These local checks do not establish staging or production readiness. `FORMULA_SOURCE_VERIFIED=false`, `RELEASE_GATES_PASSED=false`, `PRODUCTION_READY=false`.

> **Rebaseline:** 2026-10-14; `main ed31ad1cae7b2411029cccbe8c87da533a996800` after merged PR #24.
> **Latest CI:** [38438302551](https://github.com/hptbee/b3_tuvi/actions/runs/38438302551) — backend/frontend/e2e all **PASS**.
> **Gate:** `V1_FEATURE_COMPLETE` for scope; `PRODUCTION_READY=false`; `RELEASE_GATES_PASSED=false`.
> **Version:** `pythagorean-vn-v1` `1.2.0`; catalog `1.2.0`; Challenge 0 and 33 interpretations withheld.

## Live release blockers at current main

1. **Staging not executed:** deployed frontend/backend/API, direct `/than-so-hoc` refresh, SPA rewrite, catalog/profile presence, mobile/print and API smoke remain unverified.
2. **Shared rate limiting not deployed:** the in-process 120/60s window is per process/socket key. Reverse-proxy enforcement, forwarded client address and multiple-instance behavior require live validation.
3. **Rollback not rehearsed:** revert build/backend/proxy configuration and capture evidence. Documentation alone is not a drill.
4. **Release approval outstanding:** owner sign-off, scope/content limitations, agreed browser support, production monitoring and runbook are not confirmed.
5. **Source verification independent:** book/edition and expert verification remain false. This does not turn code CI red or justify changing profile 1.2.0.

The remaining tables and local probe measurements below are **historical evidence from the earlier stacked hardening branch**, not proof of staging/production at `ed31ad1`. Current task IDs: [master roadmap §15/§18](../planning/ROADMAP_NUMEROLOGY_A_TO_Z.md) `NUM-R001–005`.

---

## Historical evidence — 2026-10-13

Local evidence for the earlier stacked branches ending at `cursor/numerology-release-hardening-2318`. Not a production approval.

## Completion dimensions

| Dimension | Status | Evidence |
|---|---|---|
| `CALCULATION_FEATURE_COMPLETE` | Met for the published calculator | Profile `pythagorean-vn-v1` `1.2.0` still calculates the seven metrics, birth grid, personal cycles, and four pinnacle/challenge periods. |
| `FORMULA_PROFILE_CONSISTENT` | Met | No calculation file changed in the content, feature, or hardening commits. Existing fixtures still pass. |
| `FORMULA_SOURCE_VERIFIED` | Not met | Web pages read in the audit stay `source_read`. `editionVerificationStatus` and `expertVerificationStatus` stay unverified. |
| `CONTENT_REVIEWED` | Met for catalog `1.1.0`, then for the added `1.2.0` stage copy | `1.1.0` had two editorial passes. `1.2.0` adds pinnacle-stage and challenge 1–8 readings after two further passes in `reviews/CONTENT_1_2_REVIEW.md`. Challenge 0 and number 33 stay withheld. Neither pass is expert or book verification. |
| `V1_FEATURE_COMPLETE` | Met for the named V1 interactions | Export, import-with-recalculate, and A4 print are implemented and covered by unit and Playwright tests. |
| `RELEASE_GATES_PASSED` | Not met | Local commands below passed. GitHub Actions for this branch is recorded only after the push. Staging was not executed. No release owner has approved. |
| `PRODUCTION_READY` | Not met | The in-process limiter does not coordinate multiple instances. Live staging, rollback rehearsal, and release approval are absent. |

## Rate limit

`GET /api/numerology/profiles`, `GET /api/numerology/meanings/:metricId/:value`, and `POST /api/numerology/calculate` share one fixed window. The default is 120 requests per 60 seconds per key. `OPTIONS` is not counted. A rejection is HTTP 429, `Cache-Control: no-store`, `Retry-After`, and `{ ok:false, error:{ code:"RATE_LIMITED", message, fields:[] } }`. The key is never the name or birth date.

Default key: the socket address. `X-Forwarded-For` is ignored, so a client cannot create a new bucket by changing that header. Behind one proxy this also means every visitor shares the proxy's socket bucket. That fails closed.

To use a forwarded address, set `NUMEROLOGY_TRUST_PROXY=1` and `NUMEROLOGY_PROXY_TOKEN` to a secret only the proxy knows. The proxy must send that secret in `X-Numerology-Proxy-Token` and must append the observed client address. The app uses the rightmost hop. A missing or wrong token keeps the socket key. Do not expose the Node port directly while trust is enabled.

Each Node process has its own map. Two or more instances need the same budget at the reverse proxy. An example for one proxy in front of the app:

```nginx
limit_req_zone $binary_remote_addr zone=numerology:10m rate=120r/m;
server {
  location /api/numerology/ {
    limit_req zone=numerology nodelay;
    limit_req_status 429;
    proxy_hide_header Cache-Control;
    add_header Cache-Control "no-store" always;
    proxy_set_header X-Numerology-Proxy-Token $numerology_proxy_token;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_pass http://numerology_app;
  }
  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

`$numerology_proxy_token` must be defined in the proxy, not taken from the client. This example was not applied to a live server. Proxy-generated 429 responses do not automatically have the application's JSON error envelope or `Retry-After`; configure and verify those separately if the deployment requires them.

For an operator-selected environment, `node backend/scripts/numerologySmoke.mjs https://example.test` sends three low-volume synthetic requests to check the active profile, a known calculation, invalid-date handling and `no-store`. It does not validate SPA routing, cross-origin access, the shared proxy quota, real traffic topology or rollback. Run it only against an environment intended for such checks and record the target revision and results; a local pass is not a staging pass.

## Chart request ordering

`frontend/e2e/chart.spec.js` scenario `a slow chart cannot replace the latest chart after navigation` had failed with `1 giờ 00 phút` where the test expected `10 giờ 00 phút`. Hour 1 is `DEFAULT_INPUT`, not the delayed hour-8 response. Leaving `/la-so` clears the query, and the shared form discards an edit that was stored against the previous query. The test could select hour 10 on the chart form before the landing form had committed, then submit the default.

The test now waits until the URL is `/` and the combobox shows hour 1, then selects hour 10 and checks that value before submit. The URL can change before React commits the home form, so waiting only for `/` still raced: pull-request run `38430111858` received `1` after `selectOption('10')`. The displayed-hour assertion is unchanged. Local result after that wait: this scenario passed 10/10 with two workers.

## Performance and privacy probe

Command: `node scripts/numerologyPerfProbe.mjs` from `backend/`.

Environment: Node `v22.14.0`, Linux x64, one process, loopback, no proxy. Measured 2026-10-13.

| Case | Result |
|---|---|
| 30 sequential calculations, `15/6/1990`, `Nguyễn Văn An` | min 1.30 ms, p50 1.54 ms, p95 3.38 ms, max 44.00 ms |
| 20 concurrent calculations | wall 42.79 ms, 20 responses with status 200 |
| JSON body about 300 KB | 413 in 2.40 ms |
| Name `漢` | 400 in 1.28 ms |
| Name of 100 `A` characters | 200 in 1.88 ms |
| Day 31 in February 1990 | 400 in 1.08 ms |
| `Cache-Control` on the first success | `no-store` |
| Heap used | 11,562,496 bytes before, 16,506,936 bytes after |
| RSS | 70,729,728 bytes before, 96,919,552 bytes after |

These numbers are one local run. They are not a production SLO. The existing API test still checks that request logs omit the name and birth year.

## Metadata

`frontend/index.html` uses `lang="vi"`. The numerology view sets the document title to `Thần số học · Chiêm nghiệm`. `/la-so` sets `noindex, nofollow` because that URL contains birth fields. Other routes in this app set `index, follow`. A canonical link is added only when `VITE_SITE_ORIGIN` is an `https` origin with no path; the canonical path does not include the query string. No origin is configured in this repository, so the local build has no canonical link. `frontend/public/robots.txt` disallows `/la-so`.

## Local commands on this branch

- `npm run test:ci --prefix backend`: passed. Coverage floor held at 82.81% lines and 87.59% branches. `backend/src/numerology` remained 100% lines and 98.46% branches. `backend/src/http/numerologyRateLimit.js` was 100% lines and 97.67% branches on that run.
- `npm run test:ci --prefix frontend`: 54 passed. `frontend/src/numerology` was 100% lines and 93.43% branches.
- `npm run lint --prefix frontend`: passed.
- `npm run build --prefix frontend`: passed. `dist/robots.txt` contains `Disallow: /la-so`.
- `npm run test:e2e --prefix frontend`: 34 passed.
- Chart navigation scenario repeated with `--repeat-each=10`: 10 passed.

GitHub Actions run `38395357768` on `cursor/numerology-release-hardening-2318` completed with `backend`, `frontend`, and `e2e` successful. The pull-request run `38395391186` also completed with those three jobs successful. Earlier branches still contain the unsynchronized chart test: audit run `38386327026` and content push run `38391879426` failed `e2e` on `chart.spec.js` expecting `10 giờ 00 phút` and receiving `1 giờ 00 phút`. Their other recorded runs passed, which matches the race rather than a calculation change.

## Staging checklist

Live staging was not executed. No deployment credentials or staging host were available in this session. Nothing was deployed.

| Check | Local substitute | Live staging |
|---|---|---|
| Frontend build | `npm run build --prefix frontend` passed | Not executed |
| Backend startup | API and Playwright servers started | Not executed |
| API base URL | Playwright uses the Vite dev server and `127.0.0.1:5000` | Set the deployed frontend to the deployed API origin. Not executed |
| `/than-so-hoc` open and refresh | Playwright navigation and the existing reload assertion | Not executed on a static host. The host must use `try_files` or an equivalent SPA fallback |
| Profiles, calculate, meanings | Backend API tests | Not executed |
| Meaning eligibility | Content tests publish catalog 1.2.0 stage readings, withhold 33, and withhold challenge 0 | Not executed |
| Export, import, print | Unit tests and the numerology Playwright print/import test | Not executed |
| Mobile 320 and 390 | Playwright | Not executed |
| `Cache-Control: no-store` | API test and the probe | Not executed |
| Rate limit 429 and reset | `numerologyRateLimit.test.mjs` | Proxy limit not executed |
| Error handling | API negatives and the chart error spec | Not executed |
| Rollback | Not rehearsed | Redeploy the previous build artifact and the previous backend revision. Numerology stores no birth history, so rollback does not migrate user data |

## Rollback

Do not delete SQLite to roll back Numerology. The calculator does not write birth data. Roll back by deploying the previous frontend build and backend revision. Unset `NUMEROLOGY_TRUST_PROXY` if the proxy token was not installed. The in-process limiter disappears with the process; the proxy limit, if added, is removed by reverting the proxy configuration.
