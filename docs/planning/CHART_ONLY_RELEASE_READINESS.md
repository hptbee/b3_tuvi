# Chart-only release readiness

> **2026-10-29 note.** Several facts below are stale against `main` `26a84933`: the Dockerfile, the a11y scanner, the input range and the 404 echo. See [CURRENT_STATUS §3](CURRENT_STATUS.md#3-known-stale-documents) for the corrections. The rest of this assessment is kept as written. OD-CHART is still pending.

First measured on 2026-10-20 against `main @ 669a4fb`. Reconciled against `main @ c918916` (#114–#120 merged). "Draft PR" means work is on a review branch and not on `main`. This is a readiness assessment, not a release decision. Starting the track needs the owner decision [OD-CHART](OD_CHART_DECISION_RECORD.md) (roadmap R-B0). An AI agent cannot make that decision.

**Scope of "chart-only".** Chart calculation and structural formation matching, with no interpretation prose, no fortune readings and no AI narration ([roadmap §11](TUVI_ACTIVE_ROADMAP.md)).

## 1. Gate status

| Gate | Owner of the work | Status | Evidence |
| --- | --- | --- | --- |
| OD-CHART | Project owner | **Not decided** | [decision record](OD_CHART_DECISION_RECORD.md): `OWNER_DECISION_PENDING` |
| E-01: rate limits on `/api/charts` and `/api/interpretations`; remove `/api/test-direct`; threat review | Codex (security) | **Engineering partial (#120)** | A shared process-local limit (120/60 s per socket) covers non-numerology `/api`. `/api/test-direct` is removed. Open: a trusted-ingress or shared limit in front of production, and an independent threat review. Codex's self-review is in `PUBLIC_API_SECURITY.md`. |
| E-02: exposed route list | Codex, then owner | **Engineering done (#120); owner agreement open** | Meanings V1/V2 return 403 `INTERPRETATION_WITHHELD`. `/analyze` and `/ask` are allowlist-projected, with no claim ids or locators. The frontend meaning dialog (`TuViChart.jsx:43-44`) still calls the closed route; its UI handling is Codex's. |
| E-03: deploy, staging, rollback | unassigned | **Not started** | No Dockerfile, deploy job, hosting configuration or staging environment exists in the repository. `ci.yml` has no deploy step. **Draft PR #123** (not on `main`) adds container images, a staging template, a smoke test and a CI image job. The exit criterion (staging exists; rollback rehearsed) stays unmet. |
| E-04: release matrix (P0/P1 rerun; e2e, a11y, print) | unassigned | **Partial** | CI matrix: docs and backend on ubuntu and windows; frontend; research. Browser E2E runs only when browser scope is selected or a manual dispatch asks for it (`.github/scripts/browser-test-scope.mjs`). There is a print keyboard test (`frontend/e2e/chart.spec.js:49`). No automated accessibility scanner (axe or similar) is in the repository. There is no staging environment to run the matrix against. **Draft PR #124** adds axe, keyboard and print component gates and `RELEASE_QUALITY_MATRIX.md`. 3 axe findings are pinned for the UI owners. |
| E-05: no birth data in logs | unassigned | **Partial** | Request logs emit only the method and a constant route template, never the URL, query or body (`backend/src/http/requestLog.js:3-25`). Errors go through `safeErrorLog.js`. No production log sink exists, and no log review has been recorded. **Draft PR #125** adds a log/error privacy regression over all public routes and `OBSERVABILITY.md`. No deployed log sink has been verified. |
| E-08: engine and calendar conventions | Lead | **Engineering done (#116)** | [ENGINE_CALENDAR_CONVENTIONS.md](../tuvi/ENGINE_CALENDAR_CONVENTIONS.md) and 6 tests. Known limitations L1–L4 recorded. This is not owner acceptance of the conventions. |
| PC-001/005/006/008 acceptance | Lead | **Engineering PASS (#118)** | [PC_ACCEPTANCE_AUDIT.md](../engineering/quality/PC_ACCEPTANCE_AUDIT.md). After #120, the PC-008 tests need #121 (main CI red until it merges). This is not product-owner acceptance. |
| E-07: brightness comment (hygiene) | unassigned | Not started | `tuviRules.mjs:28` |

## 2. Non-security gaps the owner should know about

1. **No expert-verified golden charts.** Calculation tests use independent tables and provisional historical fixtures ([GOLDEN_TEST_REFERENCE.md](../tuvi/GOLDEN_TEST_REFERENCE.md)). A chart-only release would publish engine conventions, not verified readings of a school.
2. **Supported date range.** The input gate accepts 1200–2199, but the `lunar.js` header names a data base of 1800–2199 (E-08 L3). The owner should choose the range (OD-CHART sub-decision 3).
3. **Range edge.** 1–30 January 1200 passes the input gate but fails conversion (E-08 L2). Users get a different 400 message; nothing crashes.
4. **Formation display.** `/api/combinations` is structural-only (`interpretationReleased: false`, catalog prose withheld). The combo_15 grade is a labelled B3 editorial convention (A1, merged in #117). A grade is not an interpretation.
5. **Repository hygiene before deploy.** Loose debug scripts are tracked at the repository root: `checkMinor.js`, `check_db.mjs`, `debug_chart.mjs`, `test.js` and `test_user_chart.mjs`. They are not served, but a deploy should exclude them.
6. **Interpretation stays off.** No claim is released (`RECORD_GRANTS` is empty, and all 14 claims are `withheld`). See [INTERPRETATION_READINESS.md](../engineering/quality/INTERPRETATION_READINESS.md). The chart-only gate does not need any of this.

## 2a. Remaining security limitations (from #120 and later review; not gaps fixed here)

- **The rate limit is process-local.** Replicas and restarts get independent budgets. Behind a reverse proxy, all clients share the proxy's socket budget. Production needs a trusted-ingress limit (overwriting forwarded headers, preventing origin bypass, bounding body, time and concurrency) or a real shared store ([PUBLIC_API_SECURITY.md](../engineering/PUBLIC_API_SECURITY.md)).
- **No authentication and open CORS.** The `cors()` default remains. This is acceptable only for a stateless, anonymous chart service, and the owner should confirm it.
- **Non-`/api` 404 echo.** Any non-`/api` path falls through to Express's default HTML 404, which echoes the path (found by the E-05 review). It is not logged. The proposed fix belongs to Codex: a terminal JSON 404 with no echo. In a container layout where a static server fronts the backend, the backend never receives these paths.
- **Threat review.** Only Codex's self-review is recorded. No independent review or penetration test has been done.

## 3. Feasibility

Engineering-wise the chart-only track is **feasible** once OD-CHART is decided. The calculation, matching, CI and logging basis exists. The decisive gaps are:
- E-03 (nothing exists yet for deploy, staging or rollback);
- E-01 and E-02 (Codex's security and route work);
- the owner's sub-decisions in the OD-CHART record.

None of these needs research, Source Review or rights clearance.

**Recommended order once the owner says yes:**
1. E-02 route list;
2. E-01 limits and removing the debug endpoint;
3. E-03 staging;
4. E-04 matrix on staging, adding an accessibility scan;
5. E-05 log review.

E-08 and the PC audit can merge independently of the decision.
