# Frontend Calendar V4 integration

## Discovery, base and plan

Base main: `d13d6394297ba6e7d5ea2f5e49b651f65b2bb835`.
PR [#164](https://github.com/hptbee/b3_tuvi/pull/164) is merged; its documented
Calendar V4 public contract is available. New isolated managed worktree
`frontend-calendar-v4/b3_tuvi-integ`, branch `codex/frontend-calendar-v4`.
The previous worktrees remain unchanged. Read current public contract §11,
birth/chart/analyze/ask routing, frontend validation, committed-result flow,
workspace, reading, print and shared error handling. Follow B3 implementation,
React, accessibility, verification, independent review and product test policy.

Acceptance plan:
1. Align Gregorian input to 1960-01-01..2199-12-31 inclusive, with civil date parts,
   Gregorian leap rules, no Date/lunar conversion, explicit hour/gender confirmation
   and Gregorian-only link behavior retained.
2. Map only HTTP 400 + DATE_OUT_OF_SUPPORTED_RANGE to a safe local Vietnamese range
   message. Preserve all unrelated error paths. /ask has no frontend consumer;
   protect its documented E5 envelope through the shared mapper, not a fake UI.
3. Whitelist the actual calendar.convention/certainty/reason enum combination.
   Display product UTC+7 semantics without claiming historical universality;
   uncertainty is visible and the chart remains usable. Missing/unknown metadata
   cannot relabel a legacy converter or gain COMPUTED certainty.
4. Feed the same committed chart.calendar to birth summary, center chart and the
   persistent workspace notice, visible in traditional, focused and continuous
   reading. Full notice prints with the chart; center uses a compact notice.
   Draft inputs/independent analyze responses cannot replace chart metadata.
5. Unit/integration tests first, focused native form/print/timezone/metadata browser
   checks and existing regressions, independent cross-review, fixes and revalidation.
   One Draft PR to main; no merge, deploy, backend edits or internal Đại Hạn UI.

Agent A owns birth validation/form/shared error handling and their focused tests.
Agent B owns calendar mapping/notice/center presentation and focused tests. Lead
owns App/workspace/chart integration, flow/analyze/print/browser regressions,
performance checks, report and delivery. File ownership is exclusive.

## Contract and ownership boundaries

The merged contract supplies calendar = {convention: b3-vietnamese-utc7/v1,
certainty: COMPUTED or BOUNDARY_UNCERTAIN, reason: null or one of
NEW_MOON_NEAR_LOCAL_MIDNIGHT / PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT}.
COMPUTED requires null reason; uncertainty has a known reason. The product uses
UTC+7 throughout its supported range; that choice is not a claim that every
historical Vietnamese region used UTC+7. No client correction or conversion is
introduced. Calendar V4 supersedes the legacy input bound and old convention notes.

Classical Đại Hạn V1 is internal/opt-in and has no public frontend contract. No
extension UI or computation is added. Later integration requires a reviewed public
DTO, explicit activation/release scope and frontend contract fixtures. Existing
public modern time controls, star knowledge release gates and rendering remain.

## Implementation behavior

The form and pure numeric validation now accept only Gregorian 1960-01-01 through
2199-12-31, with the matching input minimum and locally-owned range guidance.
Gregorian leap rules remain arithmetic validation only; no lunar conversion,
Date serialization, timezone normalization or historical calendar toggle is added.
Date-only/incomplete links still require explicit hour/gender confirmation.
Numerology's separate date contract is untouched.

The shared failure adapter requires HTTP 400 **and** the exact top-level
DATE_OUT_OF_SUPPORTED_RANGE code. Chart and analyze use that adapter. The actual
/ask HTTP400 E5 envelope is directly tested through the same mapper, without
inventing an ask frontend. Other malformed input, 403 withholding, 404 temporary
failure, 429 retry and network behavior retain their existing messages. Raw server
error/details are not displayed.

The metadata adapter accepts only the merged convention and valid certainty/reason
pairs, returning fixed application-owned strings. Unrecognized/missing blocks stay
unverified and preserve the server's lunar value. Product convention labels never
mark an older converter UTC+7; the separate clock-input row is labeled Giờ nhập.
COMPUTED describes calculation under the product choice, not historical authority.
BOUNDARY_UNCERTAIN has a full visible note and a compact center note; it does not
invalidate the chart, hide public overlays or apply a client correction.

App birth summary, workspace notice, reading and center all receive the exact
committed chart.calendar. Draft edits and independently fetched analyze metadata
cannot overwrite it. A new successful chart submission updates all displays
consistently. Print includes the full note above the original board and compact
center metadata; no raw locators/private keys or unsent form values print.

## Validation and review evidence

Full frontend unit/component run: **721/721 PASS across 36 files**; coverage
**98.67% lines/statements, 93.96% branches**. No thresholds/assertions weakened.
Focused input/error tests: 57 passed. Metadata/model/center tests: 43 passed.
Flow/integration tests: 33 passed. Post-review shared-error/render regression run:
24 passed, including exact /ask E5 and metadata-only updates causing **0 palace
renders** while preserving palace DOM identity. Existing memoization, star finder,
knowledge, relation and time interactions remain covered.

ESLint, production build, doc links and doc-link regression script pass. Git diff
whitespace validation passes. Commands: npm run test:ci -- --maxWorkers=2
--minWorkers=1; npm run lint; npm run build; node scripts/check-doc-links.mjs;
node scripts/check-doc-links.test.mjs; git diff --check. Unit fixtures are explicitly
synthetic presentation/contract checks, not independent astronomical truth.

Agent A independently reviewed metadata/presentation/committed integration;
Agent B reviewed input/errors and root flows and reran 90 tests. No confirmed
HIGH/MEDIUM finding remains. A confirmed orphan calendar-note CSS declaration was
removed, then freshly reviewed. Legacy link confirmation is intentional
compatibility behavior, not redundant state. Architecture and light performance
review found no new fetch/effect/cache or source-data copying.

One browser case extends the existing responsive suite, justified by native
print-media/PDF and committed-state behavior. It uses the **actual merged backend**
1967-07-07 response, checks its exact uncertainty block, then adds private sentinel
keys to verify the frontend whitelist. Reading mode and birth summary retain the
uncertainty after draft year/name edits. Full browser results follow at delivery.

Local ignored evidence: .b3/autodev/frontend-calendar-v4/:
- uncertainty-reading-390.png;
- uncertain-calendar-a4.pdf;
- calendar-page-1.png through calendar-page-5.png.

The PDF has **5 A4 pages**, 594.96 × 841.92 pt. All five page images were visually
inspected: full uncertainty note and complete twelve-palace board fit page one;
appendix pages remain readable with no observed overlap/clipping. pdfplumber glyph
bounds stay inside paper. Extracted text retains the committed synthetic name and
UTC+7 note; private/draft markers are absent. PDF extraction inserts spaces into
some Vietnamese words, so phrase rendering was checked visually and in the browser
DOM rather than treating exact extracted spacing as layout evidence. This does not
certify physical printers or assistive technology, which remain untested.

## Final scope and remaining dependencies

PR #164 is merged and this frontend integrates its real public calendar contract;
there is no provisional backend claim. Latest main is safely rechecked before
submission. Classical Đại Hạn remains internal/opt-in with no public DTO, so no
fake UI or client computation is introduced. Later integration requires a merged
public contract and separate review. All changes are frontend-only, with no domain,
research, approval or deployment changes. Previous worktrees remain untouched.

## Browser completion and delivery

Full Chromium regression: **82/82 PASS**, two workers, 1.2 minutes, including the
existing timezone/date-parts, focus, enlarged-text, star-directory/meaning,
formation/time, privacy and A4 cases. Command:
npm run test:e2e -- --config=.b3/playwright.calendar.config.js --workers=2.
The ignored local config uses this worktree's isolated servers on 5001/5174 and
API_RATE_LIMIT=100000. Standard reproduction on clean default ports remains
npm run test:e2e -- --workers=2.

Final latest-main fetch/merge remains d13d6394297ba6e7d5ea2f5e49b651f65b2bb835
and reports already up to date. Parent outcome: PASS for this calendar frontend
scope and executed checks, with physical AT/printers explicitly unverified.
One Draft PR targets main. Hosted Draft jobs are intentionally skipped by repo
policy; local validation is not presented as hosted CI. No merge or deployment.

## Delivery

Draft PR [#171](https://github.com/hptbee/b3_tuvi/pull/171) targets main.
Implementation commit: `8434f77a74c70a23874e2057cdf505eb809b19e3`.
The final documentation-only commit records delivery facts.
Hosted [CI run 726](https://github.com/hptbee/b3_tuvi/actions/runs/39831109557)
for the implementation commit completed SKIPPED under the Draft policy, not PASS.
Working tree is clean after push. No merge or deployment was performed.
