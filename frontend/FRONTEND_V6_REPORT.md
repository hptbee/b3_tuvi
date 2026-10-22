# Frontend V6 — reading, print and accessibility

Final latest-main base: `0d622cf87ca5b6a47ab8cd61893fd8ff208d9b7d`.
Original sprint base: `7554456bcbb2b3812cf7baaac8952ac051f2ea31`.
At discovery, V5 PR [#163](https://github.com/hptbee/b3_tuvi/pull/163) was open;
we reused its exact locally verified head `d32ba42` through integration base
`d0b7072673e5352c5ffd5ef5211ca13bf006be7b`. It merged externally during delivery.
The final branch safely merged latest main at `e83aa9a`; that merge made **no tree
changes** from the fully tested V6 feature commit `ee010c8`. The PR now contains
only V6 changes against main and has no outstanding V5 dependency.

## Prioritized gaps and plan

Read the V5 report, current chart/workspace, mapped models, detail dialog, search,
formation/time controls, design tokens and public API boundary. Follow B3 React,
accessibility, implementation and independent review guidance, product test policy
and PDF rendering/inspection guidance for read-only print QA.

1. P0: existing traditional and focused views still need a dialog for continuous
   structural reading. Add an optional continuous mode using the existing mapped
   chart, reducer, overview, navigation and PalaceDetails. Mount one chart only;
   preserve selected palace/star and independent highlights across layout changes.
2. P0: existing A4 CSS is a starting point, but dense cells can exceed a page and
   print currently has no complete structural appendix or explicit privacy audit.
   Reuse the traditional grid and add only whitelisted public structural text.
   Keep a complete, legible fallback for dense stars rather than clipping them.
3. P1: verify semantic reading order, explicit active context, native focus,
   contrast, keyboard/touch and reduced motion. Distinguish automated/layout
   evidence from physical assistive-technology verification.
4. P2: distinguish missing chart/formation/time data, valid empty results and
   failures in both reading and print. Print committed chart data, never draft
   form state, search/diagnostic metadata or withheld interpretation prose.

Agent A owns print presentation and dense-cell behavior. Agent B owns automated
accessibility, browser/PDF QA and render regressions. Lead owns reading integration,
status propagation, report and delivery. Files are assigned exclusively.

Unit/component tests protect state, mapping and whitelisting; browser tests cover
native printing, A4 geometry/pagination, keyboard focus and 320/375/390/768 layout.
Render-count checks preserve V5's measured boundaries. No frontend astrology,
calendar algorithm, API, external PDF service or persistence is introduced.

## Reading and state behavior

The optional **Đọc liên tục** view places the existing overview, active palace,
star facts, API relations, structural formations and available time positions in
one reading flow. Previous/next/pick and relationship links use the existing chart
reducer. One grid remains mounted and becomes visible for traditional viewing or
printing. One PalaceDetails instance is mounted, inline or modal. Entry and palace
navigation focus the inline heading; selected stars and independent formation/time
markers survive view changes. Manual palace navigation retains its established
clear-time behavior. Time markers do not silently replace the selected palace.

Formation callbacks now carry loading/ready/error; a failed request cannot become
an empty-match claim in reading or print. Results belong to the exact chart object
and committed birth snapshot. Empty/partial charts explain missing data and do not
invent palaces; missing time positions carry no inferred calculation or prose.

## Print presentation and privacy

The normal user-activated browser print action offers A4/save-PDF guidance. The
same traditional board prints with fixed four-row A4 geometry, followed by a
complete static star inventory and whitelisted structural formation names and
verified placements. Dense board cells retain main stars where feasible and point
to the appendix. Density is a typesetting estimate, not a domain classification.
The appendix retains full star text, brightness, Tứ Hóa, Mệnh/Thân, Tuần/Triệt;
CenterInfo retains committed birth data and the existing UTC+7 convention label.

No navigation, search, reading panel, time-selection controls, debug IDs, source
locators, experimental metadata, withheld prose or unsent form edits print. No
PDF service, new sharing URL, logging or storage was introduced. Poisoned metadata
and a separate draft-name sentinel are checked in component and browser tests.

## Accessibility, responsive evidence and performance

Native keyboard entry and palace navigation focus a visible heading. Structural
sections have unique labels; selected stars/relationships have text and semantic
state. Browser checks cover 320, 375, 390 and 768 CSS pixels, visible controls of at
least 44px, no document overflow, reduced-motion behavior and Chromium axe checks
including color contrast. The new heading has spacing around its focus outline.
This is automated browser/jsdom evidence: NVDA/VoiceOver, physical touch devices,
additional browser engines and physical printers have **not** been verified.

Render regressions retain 0 palace renders for ten unrelated parent updates, 1
for a simple palace selection, 0 for search typing and 2 for a two-palace formation
change. Continuous-mode entry renders at most 1 palace; exit renders 0. DOM
identity checks prove the same chart and twelve palace nodes persist. These are
render-count measurements, not a timing or Core Web Vitals benchmark.

## Validation and independent review

- Full frontend component/unit coverage run: **574/574 tests, 28 files**;
  **98.59% lines/statements, 93.82% branches**. Existing coverage policy unchanged.
- ESLint, production build, documentation links (935 Markdown files) and diff
  whitespace checks pass. After adding explicit callback-status assertions,
  CachCucPanel's 32 tests also pass again.
- Independent Agent A read-only review of lead-owned reading/state/focus/status
  changes found no confirmed HIGH/MEDIUM issue; 81 focused tests passed. Its
  callback-status assertion gap was closed with loading/ready/error assertions.
- Agent B owns browser/PDF/accessibility evidence and reviews Agent A's print
  implementation independently; final results appear below.

The first browser attempt reused a server from another checkout and was
**inconclusive** (65/76). It is not a valid baseline or a V6 regression finding.
Isolated verification uses this checkout on ports 5001/5174, VITE_API_BASE_URL and
API_RATE_LIMIT=100000. A pre-existing timezone test's hardcoded 5173 URL was fixed
to use Playwright's baseURL fixture so it follows the configured test server.
The standard suite remains runnable with npm run test:e2e on clean default ports.

## Remaining backlog and V7 recommendation

Prioritize actual NVDA/VoiceOver sessions, Firefox/WebKit print samples and printer
scale/page-header combinations. Offer an explicitly chosen compact appendix only
if usability feedback justifies it; never omit stars silently. Profile interaction
latency on physical low-end phones before claiming speed gains. Integrate future
public temporal fields only after their backend contracts and release approval are
merged; no dependency on unmerged calendar/classical Đại Hạn work is introduced.


## Final browser, print and review evidence

Final isolated Chromium suite: **78/78 PASS**, two workers, approximately 1.1 min.
The executed command used the temporary config name playwright.v6.local.js; it was
then moved to the ignored frontend/.b3/playwright.v6.config.js. Equivalent local
rerun: npm run test:e2e -- --config=.b3/playwright.v6.config.js --workers=2.
Default-port reproduction remains npm run test:e2e -- --workers=2.

Both standard and synthetic dense PDFs contain **6 A4 pages**, 594.96 × 841.92 pt.
Agent B visually inspected all 12 rendered page images. No observed overlap or
clipping; pdfplumber found all glyph bounds within their pages. pypdf retained all
32 distinct synthetic auxiliary labels, the committed name, and none of the five
private/draft sentinels. The board occupies page 1 and the complete readable star
and formation appendix continues across the remaining pages. This is Chromium
browser-PDF evidence, not a physical-printer compatibility guarantee.

Local ignored evidence folder: .b3/autodev/frontend-v6/:
- continuous-reading-320/375/390/768.png: complete inline reading sections.
- reading-overview-320/375/390/768.png: viewport controls and reading mode entry.
- standard-a4.pdf and standard-page-1 through standard-page-6.png.
- dense-private-safe-a4.pdf and dense-page-1 through dense-page-6.png.
- print-inventory.png: complete dense inventory.

Agent B independently reviewed print/runtime integration and found no confirmed
HIGH/MEDIUM defect: explicit field whitelisting, stable-identity placement guards,
ready versus unavailable states, one mounted grid/detail and modal body-lock scope
remain sound. Agent A reviewed lead-owned implementation independently. Parent
review outcome: **PASS for this defined frontend scope and automated/browser
checks**, with physical AT/device/printer and cross-engine checks explicitly
remaining unverified. No confirmed HIGH/MEDIUM findings remain open.

Final latest-main integration: fetched and merged
0d622cf87ca5b6a47ab8cd61893fd8ff208d9b7d after #163 merged. The merge changed
no files; the full validation therefore applies to the same runtime/test tree.
All V6 changes and inherited V5 changes are confined to frontend/. No backend,
interpretation approval, domain calculation or release activation was changed.

## Delivery

Draft PR [#165](https://github.com/hptbee/b3_tuvi/pull/165) targets main.
Feature commit: `ee010c8872116587336d8231b47408f9e97d2131`.
Latest-main merge: `e83aa9a26b21c469aac4ef92ac83b5461616743c`.
The final documentation-only commit records these delivery facts. Hosted CI is
reported separately from completed local checks; queued runs are not a PASS.
No merge or deployment was performed by this sprint.
