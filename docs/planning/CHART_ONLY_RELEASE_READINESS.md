# Chart-only release readiness

Measured on 2026-10-20 against `main @ 669a4fb`. Items marked "pending PR" are on review branches that are not yet merged. This is a readiness assessment, not a release decision. Starting the track needs the owner decision [OD-CHART](OD_CHART_DECISION_RECORD.md) (roadmap R-B0). An AI agent cannot make that decision.

**Scope of "chart-only".** Chart calculation and structural formation matching, with no interpretation prose, no fortune readings and no AI narration ([roadmap §11](TUVI_ACTIVE_ROADMAP.md)).

## 1. Gate status

| Gate | Owner of the work | Status | Evidence |
| --- | --- | --- | --- |
| OD-CHART | Project owner | **Not decided** | [decision record](OD_CHART_DECISION_RECORD.md): `OWNER_DECISION_PENDING` |
| E-01: rate limits on `/api/charts` and `/api/interpretations`; remove `/api/test-direct`; threat review | Codex (security) | Not started on `main` | `app.js:18` limits `/api/numerology` only; `app.js:37` serves `/api/test-direct` |
| E-02: exposed route list | Codex, then owner | Not decided | `/api/meanings/*`: v1 routes unlabelled (`meaningRoutes.js:49,82`). `/analyze` returns withheld claim ids and locators. The frontend calls `/analyze` (`StructuredAnalysis.jsx:182`) and `/meanings/v2` (`TuViChart.jsx:43-44`), so the route decision also changes the UI. |
| E-03: deploy, staging, rollback | unassigned | **Not started** | No Dockerfile, deploy job, hosting configuration or staging environment exists in the repository. `ci.yml` has no deploy step. |
| E-04: release matrix (P0/P1 rerun; e2e, a11y, print) | unassigned | **Partial** | CI matrix: docs and backend on ubuntu and windows; frontend; research. Browser E2E runs only when browser scope is selected or a manual dispatch asks for it (`.github/scripts/browser-test-scope.mjs`). There is a print keyboard test (`frontend/e2e/chart.spec.js:49`). No automated accessibility scanner (axe or similar) is in the repository. There is no staging environment to run the matrix against. |
| E-05: no birth data in logs | unassigned | **Partial** | Request logs emit only the method and a constant route template, never the URL, query or body (`backend/src/http/requestLog.js:3-25`). Errors go through `safeErrorLog.js`. No production log sink exists, and no log review has been recorded. |
| E-08: engine and calendar conventions | Lead | **Pending PR** | `claude/e08-calendar-conventions`: `docs/tuvi/ENGINE_CALENDAR_CONVENTIONS.md` and 6 tests. Known limitations L1–L4 recorded. |
| PC-001/005/006/008 acceptance | Lead | **Pending PR**: engineering PASS | `claude/pc-acceptance-audit`: `docs/engineering/quality/PC_ACCEPTANCE_AUDIT.md`. G1 (research LF on CRLF checkouts) and D1 (unlinked feedback page) are fixed there. |
| E-07: brightness comment (hygiene) | unassigned | Not started | `tuviRules.mjs:28` |

## 2. Non-security gaps the owner should know about

1. **No expert-verified golden charts.** Calculation tests use independent tables and provisional historical fixtures ([GOLDEN_TEST_REFERENCE.md](../tuvi/GOLDEN_TEST_REFERENCE.md)). A chart-only release would publish engine conventions, not verified readings of a school.
2. **Supported date range.** The input gate accepts 1200–2199, but the `lunar.js` header names a data base of 1800–2199 (E-08 L3). The owner should choose the range (OD-CHART sub-decision 3).
3. **Range edge.** 1–30 January 1200 passes the input gate but fails conversion (E-08 L2). Users get a different 400 message; nothing crashes.
4. **Formation display.** `/api/combinations` is structural-only (`interpretationReleased: false`, catalog prose withheld). The combo_15 grade is a labelled B3 editorial convention (A1, pending PR `claude/combo15-a1-grade-label`). A grade is not an interpretation.
5. **Repository hygiene before deploy.** Loose debug scripts are tracked at the repository root: `checkMinor.js`, `check_db.mjs`, `debug_chart.mjs`, `test.js` and `test_user_chart.mjs`. They are not served, but a deploy should exclude them.
6. **Interpretation stays off.** No claim is released (`RECORD_GRANTS` is empty, and all 14 claims are `withheld`). See [INTERPRETATION_READINESS.md](../engineering/quality/INTERPRETATION_READINESS.md). The chart-only gate does not need any of this.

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
