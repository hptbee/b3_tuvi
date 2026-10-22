# Frontend V3 — time experience and interaction polish

Baseline: `314d334634828dd8a605a53ec26ca5315a26a16e` (`origin/main`).
Branch: `codex/frontend-v3-time-interactions` in the existing isolated
`b3_tuvi-integ` worktree. Scope: frontend implementation, tests, and this report.

## Discovery and focused plan

Read the public API contract V1, frontend API handoff, chart integration guide,
current controls, formation mapping, vocabulary, error mapping and test strategy.
Followed canonical B3 implementation, React component, accessibility, verification
and independent review guidance. Two agents maximum: A owned safe HTTP errors,
time controls and vocabulary; B owned CSS, browser validation and independent
review. Parent owned cross-panel state, formation interactions, integration and
delivery. Files were assigned exclusively.

Prioritized user-facing gaps found on the baseline:

1. P0: chart already has a local G3 fix after PR #157, but it duplicates the
   shared mapper; formation requests discard HTTP status and non-JSON analysis
   failures bypass status mapping. Consolidate safe messages and test realistic
   nested errors, validation, throttling, HTML failures and recovery.
2. P1: modern time positions exist but controls lack explicit clear and a direct
   chart-focus action. Connect only validated, applied server positions; separate
   draft state, supported software conventions and withheld interpretation.
3. P1: formation discovery has only a palace filter. Add category filtering,
   combined counts, filter reset, filtered-empty wording and clearing even when
   the highlighted card is filtered out.
4. P1: known source profile IDs lack friendly names. Centralize the two known
   labels; keep unknown identifiers in collapsed technical details.
5. P2: existing mode/clear actions have 28–40px targets; verify 44px controls,
   filter wrapping and time-focus keyboard transitions at narrow widths while
   preserving the traditional desktop chart.

## Delivered behavior

- Chart, structural analysis and formation requests share local Vietnamese HTTP
  failure messages: 400 invalid input, 429 throttling with bounded retry hints,
  5xx temporary failure, and network failure. Arbitrary response prose, nested
  objects and HTML are not rendered as error messages. Malformed successful
  formation data remains an error, distinct from a valid empty array.
- Đại hạn and Tiểu hạn have explicit clear actions and applied/draft feedback.
  The show action focuses and marks the server-mapped palace and displays the
  supplied age/period/branch context. Clearing the chart highlight restores focus
  to the time heading.
  Draft edits, request changes and manual focused-chart navigation invalidate
  active time selection. Birth/body ownership prevents stale cross-panel state.
- Formation filters combine category and participating palace; counts and reset
  expose their effect. A separate selected-formation banner remains available
  when its card is filtered away. Stars, physical palaces and neutral release
  wording remain sourced from existing mapped public fields.
- Known `tan-bien` and `modern-108s` identifiers have friendly names. Technical
  identifiers remain unchanged internally. Unknown profiles have generic wording
  and their raw identifier appears only inside the technical expander.
- Touch actions use the existing 44px target token. Filters/actions wrap on
  phones; time focus has a text label as well as an outline. Print excludes
  transient time selection. The existing native dialog and chart geometry remain.
- Existing memo boundaries and derived maps remain. The render-count regression
  suite passes; no timing improvement is claimed.

## Validation and independent review

- Unchanged browser baseline: **60/60 passed**.
- Frontend `npm run test:ci`: **462/462 passed**, 22 files; statement/line coverage
  98.42%, branch 92.85%, function 93.44%. Coverage floors are unchanged.
- Full frontend ESLint and Vite production build passed.
- Expanded browser suite: **70/70 passed** after the final visual follow-up
  (26.1 seconds). Existing suites were extended,
  with no new suite files or removed baseline scenarios.
- Browser tests cover safe 400/429/HTML500 failures and recovery, formation filter
  reset/hidden-highlight clearing, applied time focus/clear and keyboard focus.
  Layout/touch checks include 320/375/390/768; existing wider desktop, dense-star,
  native dialog, print and download regressions remain.
- Screenshots under ignored `.b3/autodev/frontend-v3/` were visually inspected.
  Parent identified reading-guide text painted within 0.078px of the clipping
  edge at 320px. Added 8px inline padding and a text-range clearance assertion;
  responsive 3/3 and the full suite passed, and the refreshed screenshot is clear.
- Reviewers found three test defects: HTTP400 wording mismatch, an incorrect
  button name making an absence assertion vacuous, and a synthetic Mệnh statement
  inconsistent with its returned time palace. All were corrected without changing
  validators. Additional integration assertions cover request and manual-navigation
  invalidation. No confirmed runtime issue remained in the reviewed parent JSX.
  A fresh independent review found no additional defects; 56 component tests
  and two render-count tests passed (zero palace renders for ten unrelated parent
  updates; one palace render for single-palace selection without relations).
- No backend modules, routes, calculations, source approval records or public
  interpretation release gates changed. No withheld prose was activated.

## Remaining backlog and backend handoffs

- G1: differences between `/analyze.formulaEvaluations` and `/combinations/match`
  need backend source/engineering-state decisions; frontend does not equate them.
- G2: brightness conventions remain source-scoped; no frontend reconciliation.
- G3: unified safe status handling delivered. A precise cross-origin countdown
  requires the API to expose `Retry-After`; generic waiting guidance is safe when
  the header is unavailable. No backend CORS change is included.
- G4: stable machine-readable error codes across envelopes remain a backend task;
  locally owned HTTP-status wording is the current safe fallback.
- G5: matching can return a valid empty result for malformed charts/unknown source
  profiles. Frontend cannot reliably distinguish that server response from a true
  empty match; backend validation/error semantics are required.
- G6: unknown question topics falling back to Mệnh remain a backend dependency.
- G7: research paths were already removed upstream; no new UI work required.
- G8: duplicated raw/normalized chart payload remains an API optimization task.
- Future frontend work: test assistive technology on physical devices, verify
  touch behavior beyond Chromium emulation, and consume additive public fields
  only after their contracts merge. Current checks are not a blanket WCAG claim.
- No fabricated Lưu Niên/annual predictions or classical formulas were added.
  No merge or deployment was performed.

## Delivery

One Draft PR targets `main`. Its URL, final commit and observed hosted CI state
are supplied in the delivery response; local checks above are distinct from
hosted CI and unobserved jobs are not represented as passing.
