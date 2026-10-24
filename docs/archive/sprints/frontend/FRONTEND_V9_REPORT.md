# Frontend V9 — star knowledge and palace reading hierarchy

Base: `54aed42e079d3cc01ec1e0328ecb1dfb612fba34` (merged #175). Branch: `codex/frontend-v9`; isolated worktree. No backend, knowledge, release ledger, frozen evidence or source hash changes.

## Discovery and implementation

Read current PalaceDetails, disclosure/panel, API adapter/hook, vocabulary, interaction reducer, continuous-reading/print code and tests; reviewed V5/V6 and subsequent Star Meaning, Explorer, API integration and V3 reports (the intervening frontend work is named by those feature reports, not invented V7/V8 documents). Followed B3 implementation, unit-first testing and independent review guidance.

Previously the palace-wide heading “Lời luận” always showed a long withholding warning and the star disclosure preceded its selection list. Now structural attributes are followed by “Sao trong cung”, a concise supported-main-star selection hint and the existing selected-star knowledge action. Relationships, formations and temporal positions follow; “Luận giải cung” ends with “Luận giải tổng hợp cho cung này chưa được phát hành.” No personalized interpretation is fabricated.

StarMeaningPanel now distinguishes withheld general knowledge (“Ý nghĩa tổng quan của sao này chưa được phát hành.”), absent public records and unsupported stars. Personal interpretation has its own concise unavailable state. Approved general paragraphs/facts, dispute flags, loading/errors and retry behavior remain unchanged. Reuses the existing view-local client, caching, AbortController and chart reducer: no new modal, global state, duplicated chart or backend logic.

## Files changed

Runtime: `frontend/src/components/PalaceDetails.jsx`, `StarMeaningPanel.jsx`.
Regressions: `PalaceDetails.test.jsx`, `PalaceKnowledgeSafety.test.jsx`, `StarMeaning.integration.test.jsx`, `StarMeaningPanel.test.jsx`, `TuViChart.test.jsx`, `renderCost.test.jsx` under components, and `frontend/src/tuvi/starKnowledge.contractFixtures.test.js`. Browser copy assertions: `frontend/e2e/meaning-dialog.spec.js`. Navigation: `frontend/README.md`. This archived report contains the scope and evidence.

## Validation and review

New PalaceDetails regressions cover no initial selection, supported selection/discoverability, section order and auxiliary unsupported behavior. New PalaceKnowledgeSafety regressions use the real normalizer/client with isolated synthetic transport: authorized general text appears only in its general section, never palace interpretation; withheld, absent publication and internal publication do not release text. Escape restores the action and preserves the selected star. Existing integration tests retain formation/time selection, cache/retry and failure isolation.

Render-cost suite preserves zero palace rerenders on knowledge open, async load and close. Print still uses committed-chart structural data through ChartPrintSummary; interactive detail panels/general descriptions remain excluded rather than adding knowledge to the print appendix. No print contract or CSS changed.

Focused Chromium command: `npx playwright test --config playwright.star-knowledge.config.js --workers=1` from frontend: **7/7 passed**, actual mounted API withholding, keyboard focus/Escape/restoration, mobile touch targets, 320/375/390/768/1280 widths, enlarged text, automated axe checks and print exclusion. Dedicated servers avoid stale backend reuse. Inspected the generated 390px knowledge-panel screenshot: headings, concise states and visible focus fit without clipping. This is representative visual inspection, not exhaustive assistive-technology certification.

Independent reviewer examined the complete runtime diff for release isolation, general/personal semantics, selection/focus, print, performance and residue; no confirmed HIGH/MEDIUM finding. Initial focused/full tests caught stale assertions for shortened personal-unavailable and missing-public-record copy. Updated exact expected text without weakening safety assertions; reran panel/safety (38 passed), contract fixtures (9 passed) and render-cost regressions.

Lint, production build and documentation checker/regressions passed. The separate real-HTTP suite (`npx vitest run --config vitest.http.config.js`) passed all 7 tests, including actual mounted index/all 14 withheld detail records. Full coverage run (`npm run test:ci -- --maxWorkers=1 --minWorkers=1`): **793/793 tests across 39 files passed**, with no floor or assertion weakened. Hosted Draft CI/Linux is not inferred from local Windows runs. No merge or deployment.

## Dependencies and next work

All 14 current star records remain backend-withheld. A future authorized backend release can appear through the unchanged validator; personalized palace interpretation needs a genuine separately authorized API. No release permission is implied by UI work. Next frontend work should follow actual human-release readiness and feedback on this existing disclosure, not add a second content catalog or prediction flow.
