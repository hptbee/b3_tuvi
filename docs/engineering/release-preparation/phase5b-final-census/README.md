# Phase 5B Final Engineering Verification & Census

- **Schema:** `b3.phase5b-final-census/1`
- **Machine-readable census:** [phase5b-final-census.v1.json](phase5b-final-census.v1.json)
- **Base `origin/main` SHA:** `ed133c7df43ff848b26796511cb1325f362fd775`
- **Parallel Carbon session isolation:** `0` file overlaps with open PR `#1100` (`anti1/phase5c-domain-editorial-remediation`, 29 files).

## Workstream Branches (`anti1/p5b-*`)

| Workstream | Branch | Commit SHA | Independent Review |
|---|---|---|---|
| WS1: Test debt closure | `anti1/p5b-test-debt-closure` | `41e6a3fb54ec5e165aad64d2df74d6b8a8d98f80` | `PASS` (0 code defects) |
| WS2: Formation engine correctness | `anti1/p5b-formation-engine-correctness` | `c20ad4c86bb7b5fb6fc30204695d2fca5de4cad6` | `NO_BLOCKING_FINDINGS` |
| WS3: 9-dimension formation lifecycle | `anti1/p5b-formation-lifecycle` | `4af7e4d7732a7d104d824c50f96b41460b9649c0` | `NO_BLOCKING_FINDINGS` |
| WS4: EXP-4 supporting knowledge | `anti1/p5b-exp4-supporting` | `c5e96e9d189ec76cafb626e23610926b5ebcf285` | `NO_BLOCKING_FINDINGS` |
| WS5: Synthesis, temporal, D5, frontend | `anti1/p5b-synthesis-temporal-frontend` | `498d784e07a4d7572af6f93a660426e91906e526` | `NO_BLOCKING_FINDINGS` |
| WS6: Integration, perf, E2E & census | `anti1/p5b-e2e-perf-and-census` | Merges WS1..WS5 (`a7954501`) + WS6 fixes | Pending final WS6 review |

## Test Census Summary

- **Backend (`node backend/scripts/runTests.mjs`, `TEST_JOBS=2`):**
  - Baseline (`ed133c7d`): `505 / 545` PASS (`38` non-deferred failures, `2` Docker-deferred).
  - After WS1: `543 / 545` PASS (`0` non-deferred failures, `2` Docker-deferred).
  - Integrated WS6: **`548 / 550` PASS** (`0` non-deferred failures; only `test/starRuntimePackaging.test.mjs` and `test/v3PublicGateway.test.mjs` remain failing as `Docker DEFERRED`).
- **Frontend:** `103 / 103` files (`1,933 / 1,933` tests PASS), `npm run lint` PASS, `npm run build` PASS (`982ms`).
- **CLI & governance gates:** `verify:local:test` (`34/34` PASS), `buildV3Release --check` PASS, `check-star-ledger --all` PASS, `report-supporting-campaign.test.mjs` PASS, `build-chinhtinh-coverage --check` PASS, `docs:links` PASS, `git diff --check` PASS.
- **Wave 12 / 24 / 25 sync digests:** Wave 12 `a1dbb10d942dd2d61c8ff14d83890c774f7acf37697edc14c6ac3bb662727b82` (`cohortAuditDigest`: `94a171f869c9365f4cb3d8d8041e9e55b89c450c18705186f779b7c1998a3670`), Wave 24 integration `540d366e12bf351a9c91fbf688d830f21a8215d93725986ca5e2ebe0795ce6e4`, Wave 25 readiness `c1f0c10b752eab4e58140e602447585f4b857235bf405da044a9d26b9b44f35e`.

## Performance & Local Non-Docker E2E

- `test/phase5bPerformanceAndCacheIsolation.test.mjs` (`5/5` PASS): `coldMs: 2411`, `warmBootMs: 678`, `warmMs: 8`, `repeated20ChartsMs: 243`, `heapDeltaMiB: 15.38`, `concurrentJobs: 12`.
- `test/v3ChartReadingsParityAndPerf.test.mjs` (`4/4` PASS): `bootMs: 0`, `firstChartMs: 2323`, `secondChartMs: 241`, `warmChartMs: 7`, `menhMs: 3`, `palaceMs: 2`.
- **HTTP E2E (`http://127.0.0.1:3105`):** 9 real-chart scenarios returned HTTP `200` (`genMs: 2..28`, `v3Ms: 19..118`, `4,429..21,529 B`), `/api/meanings/test` returned `403`, P3 `03/01/2005` served `2` peer formations, `2117` returned `not_evaluable`, malformed requests returned `400`, cross-chart isolation matched bit-for-bit.
- **Browser E2E:** Antigravity `browser` subagent returned `BLOCKED / WEBVIEW_NOT_OPEN_IN_HUB_WINDOW`; fallback verification ran Playwright Chromium (`1.55.0`) against built `vite preview` (`http://127.0.0.1:5175`) + local backend (`http://127.0.0.1:3105`), passing desktop (`1440x900`) & mobile (`390x844`) responsive checks, 12 palaces, `Phá Quân` star modal with collapsed general knowledge, 11-layer `ElevenLayerReadingHub`, Mệnh VCD (`15/01/1990`), and invalid month alert with `0` console/page/4xx/5xx errors.

## Sub-Packet Links

- [Phase 5B Test Debt Census](../phase5b-test-debt-closure/README.md)
- [Phase 5B Formation Remediation](../phase5b-formation-remediation/README.md)
- [EXP-4 Editorial Review Packet](../supporting-toan-thu-explicit-exp4-context-1/exp4-review-packet.v1.json)
