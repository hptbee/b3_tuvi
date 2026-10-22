# Calendar-aware birth input and chart UX V4

Exact base: `54e159a12a0d7a3320784700cd1c58f5547c177e` (`origin/main`).
Branch: `codex/frontend-v4-calendar-input`, existing isolated `b3_tuvi-integ` worktree.

## Discovery and implementation plan

Reviewed the current form, API calls, metadata, time controls, frontend V3 report,
public contract V1, API handoff and implementation. Read backend input validation
and chart route only to establish the public boundary; backend files remain owned
by Claude. Followed B3 implementation, React, accessibility, verification and
independent review guidance plus the product test policy.

The unchanged browser baseline passes **70/70**. Actual gaps, ordered by priority:

1. P0: frontend validation admits 1–30 January 1200, before the API converter's
   earliest supported date (31 January). Correct range checks and required input
   errors while preserving date parts and invalid values for correction.
2. P0: Gregorian-only input is implied rather than explained. Expose supported
   mode, UTC+7 convention and lack of lunar/leap-month input; reject explicit
   unsupported calendar intent in links rather than silently calculating it as
   Gregorian. No enabled mode switch or leap checkbox without API support.
3. P0: URL number coercion accepts empty/alternate numeric syntax and incomplete
   shared links silently use hour/sex defaults. Parse strictly and require explicit
   confirmation of missing required fields before a request.
4. P1: provide clear/reset behavior, field-specific validation and keyboard
   correction, retaining committed chart versus draft separation after failures.
5. P1: chart metadata can print `undefined` when fields are missing. Show neutral
   missing states and identify submitted Gregorian versus server-converted lunar
   dates, leap-month output and timezone. No inferred certainty from the year.
6. P1: the viewing control is a branch, not a selected numerical year. Explain
   immediate application and provide clearing; invalidate it for a new birth.
7. Verify real keyboard focus and touch/layout at 320/375/390/768 plus desktop;
   preserve existing traditional chart and V3 performance boundaries.

Agent A owns form/App/input helpers and form styles. Agent B owns center metadata,
time controls and their styles. Parent owns browser tests, integration, report and
delivery. Agents cross-review each other's exclusive files after implementation.

## Public API dependencies and scope

- `/api/charts/generate` accepts Gregorian integer date parts, hour 0–23 and
  `gender` 1/-1 only. Supported conversion range is 31/01/1200–31/12/2199.
- There is no approved lunar-input or inverse-conversion endpoint. A future
  additive contract must define calendar mode, lunar leap-month identity,
  validation errors and resolved Gregorian date before an enabled switch is safe.
- There is no public-safe historical uncertainty/provenance status. Range
  acceptance and a computed chart cannot establish historical calendar certainty.
  A future contract needs an explicit supported-convention/status/reason model;
  frontend does not inspect internal research or classify years itself.
- A 400 response has no reliable calendar-specific machine code. Locally known
  missing/invalid/out-of-range inputs are distinguished; other 400s retain safe
  local validation wording rather than inventing an uncertainty classification.
- The time API exposes `viewYearBranch`, not a numerical viewing year; nominal
  age remains explicitly caller-supplied. No automatic age or annual Thái Tuế.

## Verification and review

Delivered form extraction with shared strict input parsing/validation, explicit
Gregorian mode and range, unsupported lunar/leap guidance, six-field date-part
serialization, missing-input confirmation, clear action and accessible error
focus. Failed requests preserve unsent edits; clearing a draft preserves the
committed chart until a new valid submission. Submitted summaries say dương lịch.

Metadata keeps original date/hour values and identifies the fixed UTC+7 convention.
Missing fields, including an absent or malformed lunar leap flag, stay neutral.
Viewing-branch controls clarify immediate application versus an actual numbered
viewing year, offer keyboard clearing, and reset when the birth input changes.
Age/profile controls and withheld interpretation boundaries remain unchanged.

Browser extensions are justified by actual keyboard-focus, timezone-context and
viewport risks. Tests cover explicit lunar links and removal of calendar flags
only after Gregorian confirmation, incomplete links, failed requests/retries in
Pacific/Honolulu and Pacific/Kiritimati, clear/validation focus, 44px controls at
320/375/390/768/1440 and nested guidance within the editable result summary.
Gregorian validation and serialization expectations are synthetic engineering
regressions, not independent historical calendar oracles.

Independent cross-review found and resolved:

- Missing or string-valued `isLeapMonth` was treated as false in new metadata
  presentation. A boolean guard and four regression cases now preserve unknown
  status; true/false outputs are retained. Independent focused check: 12/12.
- New nested calendar help inherited outer birth-summary styles and made a
  broad browser selector ambiguous. Direct-child CSS and test selectors preserve
  both controls; existing keyboard assertions remain.
- Default-value guidance now says values are displayed, making clear that an
  incomplete link does not start calculation. Phone hour/sex controls stack so
  their missing-value labels are readable.

Fresh independent review found no remaining confirmed correctness, security,
performance or simplification defect. The existing render-count checks retain
zero palace renders for ten unrelated parent updates and one render for a single
palace selection without relations. No timing improvement is claimed.

An initial concurrent default-worker browser/coverage attempt hit resource
timeouts; those attempts are failures, not PASS. Final checks run sequentially
with bounded workers and unchanged assertions, timeouts and coverage floors.
Final counts, hosted CI status and Draft PR are supplied in the delivery response.
The final component command `npm run test:ci -- --maxWorkers=2 --minWorkers=1`
passes **513/513 tests in 23 files**: line/statement coverage 98.47%, branch
93.17%, function 93.90%. Existing coverage floors are unchanged. Full ESLint,
production build and the repository documentation-link checker pass.
The final full browser command `npm run test:e2e -- --workers=2` passes
**74/74** (46.2 seconds), retaining all 70 baseline scenarios and adding four
focused cases in existing suites. No new browser suite or E2E configuration was
introduced. Both agents completed fresh read-only review without further findings.
Local screenshots are under ignored `.b3/autodev/frontend-v4/`. Visual review and
automated keyboard checks do not establish complete physical-device or screen
reader conformance.

## Next frontend priorities

Validate physical-device assistive technology and additional browsers; consume
calendar-mode, historical-status or numbered-viewing-year fields only after
approved public contracts are merged. Do not add client astronomy as a workaround.

No backend, research, calendar algorithm, API, interpretation activation, merge
or deployment is included.
