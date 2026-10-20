# Release quality matrix (roadmap E-04)

Status: **local evidence only; hosted-CI and staging columns are not yet evidence.** This matrix lists each release gate, how to run it, where it runs, what evidence exists today and what it does not cover. It follows the [test policy](TEST_STRATEGY.md): unit and component tests first, browser E2E only for browser-only risk ([E2E matrix](E2E_TEST_MATRIX.md)). Roadmap context: [E-04](../../planning/TUVI_ACTIVE_ROADMAP.md) and [chart-only release readiness](../../planning/CHART_ONLY_RELEASE_READINESS.md). A green matrix does not grant formula approval, source review, interpretation release or rights clearance.

"Matrix green on staging" (the E-04 exit criterion) is **not met**: no staging environment exists yet. Rows marked `staging-only` cannot be evidenced until one does.

## Gate matrix

| Gate | Command | Runs | Current evidence (2026-10-20, this branch, local) | Not covered |
| --- | --- | --- | --- | --- |
| Backend P0/P1 unit + integration | `cd backend && npm run test:ci` | local, hosted CI (`backend` job, ubuntu + windows) | Hosted CI job exists. Local result for this branch is recorded in the PR description. | Source/expert verification of domain rules (fixtures are regression/comparative, see TEST_STRATEGY); production data; load. |
| Frontend lint | `cd frontend && npm run lint` | local, hosted CI (`frontend` job) | Passes (0 errors). | Style beyond ESLint rules. |
| Frontend component tests | `cd frontend && npm run test:ci` | local, hosted CI (`frontend` job) | 16 files, 399 passed, 0 skipped (the a11y findings below are pinned, not skipped). | Real layout, real browser behaviour. |
| Frontend build | `cd frontend && npm run build` | local, hosted CI (`frontend` job) | Passes. | That the built bundle serves correctly behind the production proxy (see smoke row). |
| Accessibility (axe-core, jsdom) | `cd frontend && npx vitest run src/a11y.axe.test.jsx` (also part of `test:ci`) | local, hosted CI | `axe-core@4.10.2` over `/`, `/la-so` (empty form), `/la-so` with a real chart rendered, `/luan-giai`, `/lien-he`: **0 violations**. `/than-so-hoc`, `/kien-thuc`, `/tai-lieu`: **3 known findings, pinned** (below). | Colour contrast, target size, scroll-region focusability, reflow/zoom and screen-reader behaviour (jsdom has no layout; those rules are disabled with reasons in the test). Open modal dialog and chart star popups are not axe-scanned. Needs a manual or browser audit on staging. |
| Keyboard | `cd frontend && npx vitest run src/keyboard.shell.test.jsx src/pcAcceptance.test.jsx src/components` | local, hosted CI | Header Tab order (skip link, brand, four section links, CTA); skip link target; Enter submits the birth form; Enter on invalid date focuses the alert and sends no request. Existing: skip link + nav from a guidance page (`pcAcceptance`), chart skip link (`ChartScroll`), disclosure Enter/Space (`CachCucPanel`), palace/star controls (`PalaceBox`), dialog focus/cancel (`TuViChart`). Real-browser: `e2e/chart.spec.js` print control by keyboard. | Real focus containment and Escape in a native modal (jsdom lacks `showModal`; stubbed); browser-specific Tab behaviour. |
| Mobile | `cd frontend && npm run test:e2e -- landing.spec.js tuvi-responsive.spec.js` | local, hosted CI only when the browser scope selects it (`e2e` job) | No new E2E added. Existing: `landing.spec.js` (landing at 390/1440; guidance pages fit 320/390/1440), `tuvi-responsive.spec.js` (phone/tablet/desktop chart fit, focused mode, dense data). | Real devices, iOS Safari, landscape, text zoom. The browser job is skipped (reported "NOT RUN - not a browser PASS") on unrelated changes. |
| Print | `cd frontend && npx vitest run src/print.css.test.js`; browser: `e2e/chart.spec.js` print keyboard test, `e2e/tuvi-responsive.spec.js` print test | local, hosted CI (unit); browser as above | The shipped `@media print` rules hide `.site-nav`, `.app-footer`, `.skip-link`, results heading, flow nav, input column, chart actions, Cách cục / evidence panels and the chart skip link, and keep and expand `.chart-view` / `.chart-scroll`. Parsed from the real CSS files. | Actual paper/PDF output, page breaks, browser print dialogs, printer margins. A CSS-parse test cannot prove a rule wins the cascade in a browser; the E2E print tests cover that for the chart page only. |
| Production build smoke | `deploy/smoke.mjs` and a CI image job, **provided by the E-03 PR** | hosted CI (after E-03 merges); staging | Not evidenced here. | Everything until E-03 lands. |
| Research CI | `node --test scripts/research/...` and the validators in the `research` CI job | local, hosted CI (`research` job, every push/PR) | Hosted CI job exists; run locally per `scripts/research/README.md`. | Not a content-quality or source-authenticity judgement. |
| Documentation links | `npm run docs:links:test` and `npm run docs:links` (root) | local, hosted CI (`docs` job, ubuntu + windows) | `node scripts/check-doc-links.mjs` passes on this branch. | External URLs (not fetched). |
| Browser E2E (exceptional) | `cd frontend && npm run test:e2e` | local; hosted CI when scope selection or a manual dispatch requests it | Specs exist; run only for browser-only risk. | Not a universal gate. |

## Accessibility findings (axe-core, jsdom)

Components and CSS were not edited by this work; each finding is owned by the UI owner. The matching tests in `frontend/src/a11y.axe.test.jsx` are pinned: each asserts the route's violation rule-id set equals exactly the known finding, so any new violation on those routes still fails CI. When a finding is fixed, tighten its expectation to `[]`.

| Id | Rule (impact) | Route | Element | Detail |
| --- | --- | --- | --- | --- |
| A11Y-1 | `landmark-unique` (moderate) | `/than-so-hoc` | `section#tinh-chi-so` | It and its nested `section.form-container` both use `aria-labelledby="num-form-heading"`, giving two regions the same accessible name. |
| A11Y-2 | `landmark-complementary-is-top-level` (moderate) | `/kien-thuc` | `aside.guide-note[aria-label="Dữ liệu riêng tư"]` | Complementary landmark nested inside `<main>`. Use a non-landmark element (for example `div`/`section` without a landmark role) or move it out of `main`. |
| A11Y-3 | `landmark-complementary-is-top-level` (moderate) | `/tai-lieu` | `aside.guide-note[aria-label="Trạng thái kiểm chứng"]` | Same as A11Y-2. |

Rules disabled in the test, with reasons (see comments there): `color-contrast`, `target-size`, `css-orientation-lock`, `scrollable-region-focusable` need real layout; `region` is meaningless because only the rendered app subtree (not a whole document) is scanned.

## Staging regression checklist (manual; **staging does not exist yet**)

Do not mark any step done until a real staging environment exists and the step was executed on it. Record date, build SHA and tester next to each result.

1. Deploy the build from a green `main` commit. Run the E-03 smoke (`deploy/smoke.mjs`) against the staging URL and record the output.
2. Landing `/`: loads, fonts render, the "Lập lá số" call to action reaches `/la-so`.
3. Chart: submit a known birth input (use a fixture from [TEST_FIXTURES](../TEST_FIXTURES.md)), confirm the 12 palaces and the lunar header match the fixture; try a leap-month date and a Tý-hour (23:00) input.
4. Validation: an invalid date (31/2) shows the alert and sends no request; a shared link with a bad query shows the error state.
5. Star and palace detail dialogs: open by mouse and keyboard, Escape closes and focus returns, the reference-only labelling is visible.
6. Print preview of a chart page in Chrome and Firefox: navigation, footer and actions hidden, chart fits one page.
7. Mobile: real phone or device emulation at 320 and 390 wide: no horizontal page scroll, chart usable in focused mode.
8. `/than-so-hoc`, `/kien-thuc`, `/tai-lieu`, `/luan-giai`, `/lien-he`: render and links work.
9. Accessibility: keyboard-only pass of steps 2-5, a screen-reader spot check (NVDA or VoiceOver), colour-contrast audit (axe or Lighthouse in a real browser), 200% text zoom.
10. Privacy: confirm logs and the network panel contain no birth data beyond the chart request body (feeds E-05).
11. Rate limits: confirm the E-01 limits respond with the documented status and that normal use is not throttled.
12. Rollback: redeploy the previous image and re-run step 1.

## Maintaining this matrix

Update the evidence column from actual command output, not from CI badges. If a gate fails, is not run or lacks evidence, record it as INCOMPLETE rather than PASS. Hosted statuses and branch protection need actual GitHub evidence.
