# Phase 5B Final Engineering Verification & Census

- **Schema:** `b3.phase5b-final-census/1`
- **Machine-readable census:** [phase5b-final-census.v1.json](phase5b-final-census.v1.json)
- **Base `origin/main` SHA:** `ed133c7df43ff848b26796511cb1325f362fd775`
- **Phase 5B + 5C integration:** PR `#1106` (`anti1/p5b-e2e-perf-and-census`, `ede74e84`) merged into sole integration target PR `#1100` (`anti1/phase5c-domain-editorial-remediation`) with `MDC-SCOPE006-FORM/2` (`30` contracts / `71` decision keys in `contracts.js`, `15` Category-B / `14` Category-C) and all `F01`–`F08` + `SEC-01` hardening integrated.

## Workstream Branches (`anti1/p5b-*`)

| Workstream | Branch | Commit SHA | Independent Review |
|---|---|---|---|
| WS1: Test debt closure | `anti1/p5b-test-debt-closure` | `41e6a3fb54ec5e165aad64d2df74d6b8a8d98f80` | `PASS` (0 code defects) |
| WS2: Formation engine correctness | `anti1/p5b-formation-engine-correctness` | `c20ad4c86bb7b5fb6fc30204695d2fca5de4cad6` | `NO_BLOCKING_FINDINGS` |
| WS3: 9-dimension formation lifecycle | `anti1/p5b-formation-lifecycle` | `4af7e4d7732a7d104d824c50f96b41460b9649c0` | `NO_BLOCKING_FINDINGS` |
| WS4: EXP-4 supporting knowledge | `anti1/p5b-exp4-supporting` | `c5e96e9d189ec76cafb626e23610926b5ebcf285` | `NO_BLOCKING_FINDINGS` |
| WS5: Synthesis, temporal, D5, frontend | `anti1/p5b-synthesis-temporal-frontend` | `498d784e07a4d7572af6f93a660426e91906e526` | `NO_BLOCKING_FINDINGS` |
| WS6 + F03–F05 Remediation: Integration, perf, E2E & census | `anti1/p5b-e2e-perf-and-census` | Merges WS1..WS5 (`a7954501`) + WS6 + F03/F04/F05 + `trust-roots` fix | Independent review & verification |

## Test Census Summary

- **Backend (`node backend/scripts/runTests.mjs`, `TEST_JOBS=2`):**
  - Baseline (`ed133c7d`): `505 / 545` PASS (`38` non-deferred failures, `2` Docker-deferred).
  - After WS1: `543 / 545` PASS (`0` non-deferred failures, `2` Docker-deferred).
  - Integrated WS6 + F04 (`test/ownerWave5DecisionPackage.test.mjs` registered) + Phase 5B/5C merge: **`549 / 551` PASS** (`0` non-deferred failures; only `test/starRuntimePackaging.test.mjs` and `test/v3PublicGateway.test.mjs` remain failing as `Docker DEFERRED`).
- **Frontend:** `103 / 103` files (`1,933 / 1,933` tests PASS), `npm run lint` PASS, `npm run build` PASS.
- **CLI & governance gates:** `verify:local:test` PASS, `scripts/trust/trust-roots.test.mjs` PASS, `buildV3Release --check` PASS, `check-star-ledger --all` PASS, `report-supporting-campaign.test.mjs` PASS, `build-chinhtinh-coverage --check` PASS, `phase5a-authority-and-neon-handoff/verify.mjs --check` PASS, `phase5b-formation-remediation/verify.mjs --check` PASS, `phase5c-domain-editorial-and-lifecycle/verify.mjs --check` PASS, `wave25-test-completeness/verify.mjs --check` & `--check-live` PASS (`551` registered = `428` unit + `123` integration, `13` serial), `docs:links` PASS, `git diff --check` PASS.
- **Live Authority Baseline (`RUNTIME_AUTHORIZED`):** Scope-005 active (`V1_BASE` `57eee207...` + `V2_BASE` `fd6c5e1a...`, `54` active keys = `52` V2 + `2` V1 across `24` V2 + `2` V1 active contracts); proposed `MDC-SCOPE006-FORM/1`, canonical proposed `MDC-SCOPE006-FORM/2` (`30` contracts / `71` decision keys in `contracts.js`, `W3-W1-COMBO_57/58`), `D4-SUMMARY-V1`, `D5-MENH-STRUCT-V1`, and `D7-ASSESS-V1` stay closed/`INERT`.
- **Wave 12 / 24 / 25 sync digests:** Wave 12 `c871a9d2e6bac38c583a911dc7f2fb8e25db7cfa9093aa24125d738072229b1d` (`cohortAuditDigest`: `7595bf46593f8900a9ade8836949b6f2ec4b320b4cdaef6c15a39b0be22509b1`), Wave 24 integration `540d366e12bf351a9c91fbf688d830f21a8215d93725986ca5e2ebe0795ce6e4`, Wave 25 readiness `b2b294ea57c4ad2afb8786e85e885240e1c17e3d53dd3e7ece53aa59d09b4fa9`.

## Performance & Local Non-Docker E2E

- `test/phase5bPerformanceAndCacheIsolation.test.mjs` (`5/5` PASS): `coldMs: 2564`, `warmBootMs: 726`, `warmMs: 9`, `repeated20ChartsMs: 266`, `heapDeltaMiB: 18.01`, `concurrentJobs: 12`.
- `test/v3ChartReadingsParityAndPerf.test.mjs` (`4/4` PASS): `bootMs: 0`, `firstChartMs: 2355`, `secondChartMs: 240`, `warmChartMs: 9`, `menhMs: 3`, `palaceMs: 2`.
- **HTTP E2E (`http://localhost:5000`):** 9 real-chart scenarios (normal `1990-06-15`, `POS-2` `1973-02-15`, Mệnh VCD `1990-01-15`, `POS-1` `1962-09-15`, `1984` UTC+7/8, leap `1990-06-25`, late Tý `hour: 23`, `2000-08-18`, `1968-04-27`) returned HTTP `200` (`genMs: 2..24`, `v3Ms: 14..123`, `2,072..38,387 B`), `/api/meanings/test` returned `403`, P3 `1973-02-15` served `2` peer formations, `2117-02-01` & `1967-07-07` returned `not_evaluable`, malformed requests returned `400`, cross-chart isolation matched bit-for-bit.
- **Browser E2E:** Verified via Playwright Chromium against built `vite preview` (`http://127.0.0.1:5176`) + local backend (`http://localhost:5000`), passing desktop (`1440x900`) & mobile (`390x844`) responsive checks across 4 real charts (12 palaces each, HTTP `200`), `Phá Quân` star modal with collapsed general knowledge, 11-layer `ElevenLayerReadingHub` (`14` tabs), Mệnh VCD (`15/01/1990`), and invalid month alert with `0` console/page/4xx/5xx errors and clean port teardown.

## Sub-Packet Links

- [Phase 5B Test Debt Census](../phase5b-test-debt-closure/README.md)
- [Phase 5B Formation Remediation](../phase5b-formation-remediation/README.md)
- [EXP-4 Editorial Review Packet](../supporting-toan-thu-explicit-exp4-context-1/exp4-review-packet.v1.json)
