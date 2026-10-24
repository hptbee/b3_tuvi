# Frontend UX Simplification V1

Validation date: 2026-10-24. Base: `393a9bc02f7824264e3e43c48491fffb04f79dfa` (latest fetched `origin/main`). Branch: `codex/frontend-ux-simplification`. Scope: frontend presentation and regression coverage.

## Before/after plan and implementation

The previous default displayed three viewing modes, a separate palace overview, structural palace navigation, formation tools and time comparisons. Birth and palace details also placed lengthy conventions and metadata ahead of the primary action.

The default now leads from birth input to chart, palace, star and the existing meaning action. Desktop retains the full traditional chart. Mobile retains the existing focused palace layout, with its direct previous/next controls and palace selector visible. Existing alternative layouts remain available under the collapsed **Cách xem lá số** control; no new navigation model or interaction reducer was introduced. The optional overview stays with these layouts rather than adding a second default navigation interface.

- Birth inputs and validation are unchanged. Calendar/hour conventions remain available in contextual help; supported dates remain visible.
- Palace main/supporting stars and the existing meaning disclosure remain primary. Traditional branch, decade labels, month and structural tags remain under **Thông tin cung**.
- **Tìm sao** opens a simple name search. **Lọc sao** reveals the retained category/directory filters. Active category remains visible in the result count.
- **Khám phá thêm** groups formation exploration, time positions and technical evidence, initially collapsed. Existing analysis/matcher owners stay mounted and continue supplying chart relations, placements and highlights. Opening the section does not create another fetch owner.
- Workspace presentation suppresses the duplicate structural twelve-palace list. Standalone `StructuredAnalysis` retains its default behavior. Source data, brightness, relations and comparison tools remain operational.
- Shorter Vietnamese guidance does not substitute content for withheld meanings or palace interpretations. Public knowledge transport, identity validation and publication gates are unchanged. Synthetic released paragraphs occur only in test fixtures.

## Print and JSON preservation

`ChartActions` remains the first direct child of `.chart-view`, with the original **In lá số** and **Tải JSON** labels, classes, visibility and callbacks. Neither action enters a disclosure or dialog. No surrounding action-container geometry rules changed.

A baseline byte comparison passed for all twelve protected files: `ChartActions.jsx`, `ChartPrintSummary.jsx`, `chartExport.js`, the five print-bearing stylesheets (`ChartPrint.css`, `ChartReading.css`, `Chart.css`, `App.css`, `TuViExperience.css`), and the four original print/export regression files. New styling is exclusively inside `@media screen`. The new advanced wrapper reuses the existing print-hidden `evidence-panel` class so its summary does not enter printed content.

Existing print/export assertions are retained. Additional checks assert action ancestry/order, original handlers and the exact committed chart payload. Browser checks cover keyboard print activation, twelve-palace print restoration, A4 PDF/continuous reading, dense stars, calendar uncertainty and chart-only JSON exports. This is source and behavioral regression evidence, not a pixel-for-pixel PDF comparison across printer drivers.

## Validation

- Frontend CI suite: **797 tests passed across 40 files**, with coverage thresholds enforced. Coverage: statements/lines **98.92%**, branches **94.33%**, functions **95.83%**. No thresholds were changed.
- Frontend lint and production build: **passed**. Production JavaScript: 416.14 kB (130.98 kB gzip), as reported by Vite.
- Render-cost regressions: **0** palace renders for ten unrelated parent updates; **1** palace render for selecting a palace; **0** palace renders across meaning open / async response / close. All nine render-cost tests passed.
- Axe/main-route, shell keyboard, withheld/private/malformed knowledge, adapter/transport and committed calendar-input regression tests passed within the full suite.
- Chromium: **45 distinct scenarios passed**, covering 320/375/390/768/1280/1440px where applicable, native focus/Escape, enlarged text, meaning disclosure across retained layouts, formations, annual/minor/major positions, committed birth inputs, A4 PDF and JSON download. The expanded run passed 42/45; the three test issues (two calendar-help selectors and a new viewport-initialization check) were corrected, and the final targeted run passed all 10 landing/UX scenarios. No runtime changes followed the passing unit/build validation. A prior chart test was also updated to click the actual palace button rather than the noninteractive cell body.
- Visual inspection: default desktop (1280px) and mobile (390px) screenshots confirmed recognizable chart layout, direct mobile navigation, collapsed optional controls and visible print/export actions. Local captures are retained under `.b3/autodev/frontend-ux-simplification/` (ignored).
- Documentation link scan: **969 Markdown files passed**; link-checker regression assertions passed. `git diff --check` passed.

Reproduce from the repository root:

```sh
npm --prefix frontend ci
npm --prefix backend ci
npm --prefix frontend run test:ci -- --maxWorkers=1 --minWorkers=1
npm --prefix frontend run lint
npm --prefix frontend run build
cd frontend
npx playwright test --config playwright.ux.config.js --workers=1
```

The browser configuration inherits the isolated Star Knowledge setup and starts the actual mounted backend and Vite on dedicated ports. Released-meaning scenarios use isolated synthetic responses. Browser coverage is justified by native dialog/details Tab order, Escape and focus restoration, responsive bounds and print/PDF/download behavior; unit/component coverage remains the primary layer. Existing tests explicitly open optional controls where required; no global auto-opening test hook was introduced.

## Independent review and fixes

The parent implemented the UX changes. One independent reviewer authored four focused safety regressions and reviewed the complete runtime and test diff against the owner constraints. A second implementation delegate was attempted but unavailable; it made no changes. Maximum concurrent delegates remained two.

Confirmed MEDIUM **UX-R1**: the new native metadata summary was focusable but absent from the dialog's manual Tab-trap candidate list. Tab from that summary was incorrectly redirected to the close button. The trap now includes summaries and excludes descendants of closed details. A component regression verifies no forced redirect; a Chromium regression verifies summary → first star keyboard navigation. Both levels are required because jsdom does not model native dialog/details Tab order completely.

The final independent review found no remaining confirmed HIGH/MEDIUM findings. It checked feature retention, information preservation, publication isolation, meaning discovery, mobile navigation, focus restoration, render cost and print/export sources/ancestry. The reviewer independently ran 30 focused tests; the parent owns full-suite completion evidence.

## Boundaries and handoff

No backend API/calculation, research packet, release ledger, contextual rule engine, public content, dependency or interaction reducer changed. Existing future supporting-star identity/client boundaries are preserved. No merge, deployment or publication activation is included.

Hosted CI is not claimed by local validation: repository CI intentionally skips Draft PR jobs until ready for review. Browser evidence is Chromium on Windows; Safari/Firefox, physical devices and printer-driver output were not tested. Advanced tools still fetch behind the collapsed section by design because the chart consumes their data; this sprint does not claim network-work reduction.
