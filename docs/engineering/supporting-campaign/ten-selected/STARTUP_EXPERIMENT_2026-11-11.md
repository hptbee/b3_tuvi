# Rejected wave-preparation deferral experiment

Date: 2026-11-11 (Asia/Saigon). Baseline feature commit: `de5ac454cf6feebeb443418a4ed4f374681f7c81`. Environment: local Linux, Node v22.23.4, lock-equal dependencies. No hosted CI, image, deployment or full-suite PASS is claimed.

## Outcome

The candidate moved the existing complete wave registry preparation from executor construction to first wave selection. Exact source pins, full peer closure, calendar/Rule E evaluation and domain-capability handling stayed unchanged. Each executor cached either the prepared registry or a permanent failure. Palace preparation remained eager.

**REJECTED and reverted.** The candidate reduced fixture readiness cost but transferred wave preparation into the first chart-readings request. That request exceeded the existing eight-second client deadline. No production, test-runner, deadline, source, release, ledger or fixture fingerprint change from this experiment is retained.

## Observed evidence

| Check | Result and limit |
| --- | --- |
| Source lifetime tests | 3/3 PASS: existing palace and Quan Lộc lifetime tests plus temporary wave deletion-before-construction, corruption-before-first-use, failed-cache repair and successful-cache deletion controls. A later test-only strengthening was not rerun before the whole candidate was rejected and removed. |
| Wave calendar and Rule E controls | 2/2 PASS: non-COMPUTED certainty refused and the female contradictory peer contests the existing 04a clause. |
| Real canonical host observer, unchanged 30-second readiness bound | Baseline timed out at 30.02 seconds; candidate ready at 17.09 seconds, reporting 106 authorized records. These single samples overlapped a focused backend job and are not quiet measurements or a startup SLA. |
| RealV3 presentation component/HTTP file | 2/2 PASS with unchanged readiness and request deadlines. |
| ChartReadings component/HTTP file | **144/145 PASS, 1 FAIL**. The first workspace chart-reading case failed after 8.523 seconds and displayed the retry state instead of the expected released-reading navigation. Subsequent already-warm real-chart cases passed. |
| Combined focused frontend invocation | **FAIL**, exit 1; one passed file and one failed file, 146 passed tests and one failed test, no skipped tests. |

The candidate received an independent static engineering/security review before the final HTTP result; no confirmed HIGH/MEDIUM issue was identified in the source-validation and cache changes. That review did not establish latency safety. The actual request regression overrides the passing static/lifetime checks.

## Commands and local evidence

Use Node v22.23.4 on `PATH`. The experiment commands were:

```sh
node --test backend/test/v3WaveRegistryLifetime.test.mjs backend/test/v3PalaceRegistryLifetime.test.mjs
node --test --test-name-pattern='^(the wave executor refuses|the female contradicting peer)' backend/test/v3WaveRelease.integration.test.mjs
# From frontend/:
npx vitest run src/components/RealV3PublicPresentation.integration.test.jsx src/components/ChartReadings.http.integration.test.jsx --maxWorkers=1 --minWorkers=1 --passWithNoTests=false --reporter=default --reporter=json --outputFile=/tmp/ten-startup-front.json
```

The temporary wave lifetime test and candidate runner entry were removed with the rejected implementation; the first command describes the executed experiment, not a current tracked test target. Local evidence is retained in `/tmp/ten-startup-lifetime.log`, `/tmp/ten-startup-wave-focused.log`, `/tmp/ten-host-before.log`, `/tmp/ten-host-after.log`, `/tmp/ten-startup-front.log` and `/tmp/ten-startup-front.json`, with corresponding test exit files. These are session-local artifacts, not portable committed evidence or authenticated source records.

## Next engineering task

Profile and reduce repeated source preparation/defensive copying while retaining the same source validation and complete peer closure before execution. Do not merely defer the complete cost into the first public request, increase deadlines or suppress the failed workspace check. Validate both cold readiness and cold first-request behavior before accepting another optimization. The prior full frontend acceptance failure remains unresolved; focused controls above do not make it PASS. Packaging remains separately owner-deferred.
