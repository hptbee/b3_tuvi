# Frontend V5 — interactive chart explorer

Base: `433fdfc3bde0aa304e8a19a6470a2c75488d436a` (`origin/main`).
Branch: `codex/frontend-v5-chart-explorer`, isolated `b3_tuvi-integ` worktree.
Independent of Calendar Evidence PR #162; frontend files only.

## Discovery and feature gaps

- Already delivered: native palace/star details, relation outlines, formation
  highlights, modern time focus, traditional chart and mobile single-palace view.
  Preserve these instead of rebuilding them.
- P0 gap: relation names are passive text and the detail dialog has no palace
  navigation. Add explicit public-data relation links and previous/next/pick
  navigation, preserving anchor, focus and Escape behavior.
- P1 gap: no mapped-star search or category discovery. Add a compact collapsible
  finder with accent-insensitive Vietnamese search, source category filters,
  physical palace labels and bounded initial results.
- P1 gap: selected-star formations and direct formation-anchor navigation are
  missing. Match actual public placements and offer independent context filtering.
- P1 gap: palace/star, reading position and dialog transitions live in separate
  local states. Consolidate their transitions in a small pure reducer; keep
  independent formation/time highlights separate and explicitly owned.

## Focused implementation and validation plan

Read V4 report, chartModel, workspace/chart/detail/formation components, public API
contract and B3 implementation, React, accessibility and verification guidance.
Use mapped public chart/analysis/formation data exclusively. No relations or
calendar/star placements are derived. No interpretation descriptions are added.

Agent A owns star finder and interactive details; Agent B owns reducer, formation
selector and panel; lead integrates chart/workspace state, dialog behavior,
browser tests, bounded render-count regressions and delivery. Exclusive file
ownership and independent cross-review protect integration boundaries.

Use unit/component checks for search/matching/reducer transitions; browser checks
for native dialog focus, keyboard navigation and viewport layout. Preserve all 74
existing browser scenarios and memoization checks. Run suites sequentially with
bounded workers to avoid known local resource contention, without changing
assertions, timeouts or coverage floors.

## Delivered interaction model

`TuViChart` owns one chart-identity-scoped reducer for selected palace, selected
star instance, reading position and dialog visibility. Selecting a star selects
its exact physical palace and opens details. Previous/next/pick and public-data
relation links update that same selection. Closing details preserves selection;
clearing selection also clears its star and relation markers, retaining reading
position. A new chart cannot reuse the previous chart's selection.

Formation and time highlights remain independently owned by the workspace. A
read-only chart selection projection feeds contextual formation filtering; it is
not another authoritative selection. Formation-anchor commands select/open the
existing physical palace and retain the formation highlight. Time focus changes
reading position without erasing the palace selection or formation highlight;
manual navigation clears only the time focus, preserving the previous V3 action.
Clearing search, group/palace filters, contextual filtering or formation highlight
does not clear unrelated state. No state library was added.
The explicit “Bỏ chọn sao” action removes only the selected star, preserving its
palace, dialog, reading position and independent time/formation highlights.

## Visible improvements

- Collapsible Vietnamese star search accepts accented or unaccented names and
  filters only existing mapped categories. Unknown categories stay explicit.
  Each result identifies its physical palace and available brightness/Tứ Hóa
  facts, with no invented description. Search starts with at most 24 result nodes;
  explicit pagination focuses the first newly revealed result.
- Palace details now offer previous/next/pick navigation, relation destination
  buttons and star selection. Relation types retain their existing outline/text
  markers; Mệnh/Thân receive explicit badges as well as existing emphasis.
- Details filter formations to the selected star's actual placement when a star
  is selected. The formation panel can opt into current-palace/star filtering,
  combine it with existing group/palace filters, and clear each independently.
  Both detail/panel actions support highlighting and formation-anchor navigation.
- Native dialog focus containment includes the new controls; related-palace
  navigation announces the new heading. Escape restores the search/anchor trigger
  or the current visible palace after navigation. All new controls have 44px
  targets and wrap on mobile; traditional chart geometry stays unchanged.

## Verification and performance evidence

The inherited browser baseline passes **74/74**. Expanded full browser regression
passes **76/76**, with new workflows added to existing suites rather than new
suite files. Tests exercise native keyboard selection/relation navigation, Escape
and Tab containment, contextual formation filters, anchors, independent clears,
mobile time focus, print/export and withheld-content isolation.

Layout and keyboard checks run at 320/375/390/768; existing desktop and reduced
motion checks remain. Local screenshots in ignored `.b3/autodev/frontend-v5/`
include star search and navigated palace details. Browser tests cover real layout
and native focus risks; component/reducer fixtures are synthetic engineering
regressions, not domain or historical-calendar evidence.

Full frontend coverage, ESLint and production build pass with unchanged coverage
floors: **556/556 tests in 26 files**, 98.55% line/statement coverage, 93.64%
branch coverage and 94.61% function coverage. Hosted CI state is supplied in the
delivery response.
Commands: `npm run test:ci -- --maxWorkers=2 --minWorkers=1`, `npm run lint`,
`npm run build`, `npm run test:e2e -- --workers=2`; documentation links and
`git diff --check` also pass. Suites run sequentially to bound local contention.

Reproducible render-count regressions show:

- Ten unrelated parent updates: **0 palace renders** (existing baseline).
- Single-palace selection without relations: **1 palace render** (existing).
- Star-search typing: **0 palace renders**.
- Two-palace formation highlight/clear: **2 affected palace renders** each;
  repeating the same formation props produces **0**.

Search indexes are derived once per mapped chart and initial result DOM is
bounded. Existing memoized per-palace display hints and stable event callbacks
are preserved. No timing or throughput improvement is claimed.

## Independent review and fixes

Agent review found three confirmed issues, all fixed and regression-covered:

1. Mobile time focus attempted native focus before the reducer made its target
   palace visible. Separate state dispatch and post-commit DOM focus; the existing
   native focus assertion passes at all requested widths.
2. Formation highlighting could fall back to a matching name despite conflicting
   known star IDs. The shared selector now matches IDs and physical placement,
   and the chart highlights exact mapped instance keys. A synthetic conflicting
   ID/name fixture confirms that no wrong star receives a highlight.
3. Clearing a selected star initially reused the navigation callback, which also
   cleared time focus. A dedicated `clear_star` transition and projection-only
   handler preserve all unrelated fields, including a combined time-focus state.

Other review fixes retain readable relation separators and move pagination focus
when its final button disappears. Fresh read-only reviews report no remaining
confirmed correctness, security, performance or implementation-residue defects.
Independent focused evidence includes 69 owned reducer/formation tests and a
final 56-test integration/reducer/render-count review after all three fixes.

## Dependencies and recommended V6 work

- No dependency on PR #162 or new calendar/domain data. Missing public relations
  retain existing unavailable/loading/error states; the frontend derives no rules.
- Source category/brightness data can be missing in legacy charts and remains
  unknown; no client classification fallback is invented.
- Physical screen-reader/touch devices and non-Chromium browsers remain outside
  current validation. Validate those next; do not treat these checks as full WCAG
  certification.
- Consider user-tested keyboard shortcuts or saved exploration state only after
  measuring a need. No birth data, queries or selections are persisted by V5.
- Additional interpretations, calendar evidence or numbered viewing-year
  features require approved public contracts before use.

One focused Draft PR targets `main`; final URL/commit and CI are supplied at
delivery. No backend, research, public API contract or release-gate file changed.
No merge or deployment was performed.
