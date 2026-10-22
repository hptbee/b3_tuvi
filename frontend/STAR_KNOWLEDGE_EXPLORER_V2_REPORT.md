# Star Knowledge Explorer V2

## Base, discovery and acceptance plan

Main base: `aaee266b7e5448c3a30a6e5c38e9b104ab628926`. PR
[#167](https://github.com/hptbee/b3_tuvi/pull/167) is merged. Work uses the new
managed `star-knowledge-explorer-v2/b3_tuvi-integ` worktree and
`codex/star-knowledge-explorer-v2` branch; the previous checkout is unchanged.
Read V1 implementation/report, public routing/contracts, mapped chart, finder,
palace/continuous reading, vocabulary, release adapter and project testing policy.
Apply B3 implementation, React, accessibility, verification and independent review
procedures. No copy of canonical skills enters this repository.

Gaps and acceptance:

1. Extend the existing finder with a main-star directory, sharing Vietnamese
   query/filter state. List only actual canonical main stars/positions from the
   current mapped chart; distinguish complete versus partial coverage. No global
   catalog or invented structural records.
2. Give directory entries a direct action into the existing knowledge panel.
   Keep the normal position-navigation action and accurate per-position facts.
   Filter/browse changes must preserve chart state. Knowledge actions must preserve
   independent formation/time markers and the current viewing mode.
3. Reuse the existing chart reducer for knowledge visibility. Keep a single
   selected palace/star and one detail component, with no parallel chart engine.
   Retain standalone panel reuse, Escape containment and focus restoration.
4. Add useful return-to-top/return-to-palace controls for available long content;
   preserve Vietnamese paragraphs and the general/personal distinction. Do not
   invent structured sections or source/edition fields absent a real contract.
5. Validate the entire proposed client→normalizer→panel boundary with isolated
   released/withheld/unsupported/not-found/invalid/identity/network fixtures. Keep
   production fetching disabled until a genuine public contract is merged.
6. Test unit/integration state first, then exceptional browser focus/layout/print
   checks, full frontend checks/regressions, independent review and fixes. Deliver
   one focused Draft PR targeting main; no merge or deployment.

Agent A owns StarExplorer component/style/tests. Agent B owns two new contract and
long-content test files. Lead owns shared reducer/chart/detail integration, panel
reading controls, integration/browser/render checks, report and delivery.

## API and calendar discovery

No suitable public Star Knowledge endpoint exists in the inspected main tree.
backend/src/app.js still denies every /api/meanings route with 403. The V1 proposed
schema remains a proposal, not backend authorization; no transport is enabled.
The existing V1 adapter and identity map are reused, not recreated. Repository PR
search returned no open PR at discovery; no unmerged Claude branch was consumed.

Calendar V4 limits (1960–2199), DATE_OUT_OF_SUPPORTED_RANGE and a new public calendar
metadata block are not part of the inspected merged contract. Existing date limits
and API error mapping remain unchanged. Recheck main before delivery; integrate
only merged documented changes, otherwise record these as a later dependency.
No backend, docs/knowledge, research or approval files belong to this sprint.

## Implemented experience

The existing finder now offers Tất cả sao and Danh mục chính tinh modes, sharing
one Vietnamese query/category filter and pagination. The directory derives its
entries exclusively from the current mapped chart and the existing canonical
14-star identity map. It reports distinct identities out of 14 separately from
physical placements; partial/malformed charts never acquire invented rows.
Unknown/conflicting stable IDs cannot become accepted stars through a name match.
Legacy names can resolve only when the mapped chart has no ID. Query is retained
on directory entry; incompatible category selection clears. Browsing/filtering
never writes chart selection, formation or time state. The directory is **chart
scoped**, not a standalone global knowledge catalog.

Each entry retains the existing position action and mapped brightness/category,
element and Tứ Hóa facts. A separate Xem ý nghĩa sao action opens the existing
panel in place: native palace details for traditional/focused views, inline for
continuous reading. Canonical identity and actual palace placement are retained;
the direct knowledge path does not call the time-clear callback or clear formation
highlights. Ordinary explicit palace navigation keeps its established behavior.
Meaning visibility is one boolean in the existing chart reducer, alongside the
single selected palace/star. Clear-star/clear-selection/close/new-chart transitions
reset it; independent time-focus transitions preserve it. Standalone disclosure
consumers retain local visibility without owning a second chart selection.

The panel remains structural facts plus an honest withheld state in production.
Withheld is not a retryable technical failure. General and personalized knowledge
remain separate; personalized interpretation stays unavailable. For future released
long content, bottom Về đầu thông tin sao and Trở lại cung đang xem controls
return focus or close the panel without forcing a long scroll back to the header.
Paragraphs and heading hierarchy are preserved. No optional educational sections,
source/edition metadata or invented paragraph contents were added to the runtime.

## API and contract evidence

Production fetching is still disabled, with the V1 adapter unchanged. The exact
backend dependency remains the reviewed public endpoint and release/identity/scope
contract described in STAR_MEANING_UI_V1_REPORT.md. The proposed
b3.public-star-knowledge/1 schema is not an established API or a release grant.

Two new test files add 12 isolated integration fixtures/tests. The actual injected
transport→normalizer→panel path covers released general text, withheld text carrying
poisoned content, unsupported, missing record, invalid publication metadata, wrong
identity and network failure. All 14 default identities make zero production
requests and remain withheld. Synthetic source/claim/debug fields never reach the
panel. Long-content tests cover 24,000 total characters, 4,000 per paragraph and
24 paragraphs, paragraph/heading/list semantics, ignored unsupported sections and
keyboard return controls. These fixtures are test-only and are not domain/source
or publication evidence. Backend/runtime knowledge files are never imported.

## Review, responsive and performance evidence

Agent B independently reviewed Agent A and lead runtime changes and reran five
suites (64 tests); Agent A reviewed lead integration plus B fixtures and reran
four suites (35 tests). Both passed and found no confirmed HIGH/MEDIUM defect.
Controlled/standalone disclosure handling and focus after native showModal are
INTENTIONAL COMPLEXITY: they protect existing standalone usage and browser focus
ordering. Neither reviewer found confirmed implementation residue to remove.
The lead fixed the identified focus-order risk before review: direct opening must
focus the knowledge heading after native showModal, rather than letting dialog
initial focus override the child's earlier focus effect.

The focused native Chromium case passed across 320/375/390/768/1280px. It checks
14/14 real chart identities, browse-without-selection, accented-name search,
direct heading focus, modal versus inline mode, 44px controls, zero page overflow,
axe scans (including contrast), Escape layering and two-level focus restoration.
Local ignored evidence: .b3/autodev/star-knowledge-explorer-v2/directory-WIDTH.png
and knowledge-WIDTH.png for those five widths. Lead visually inspected directory
390px and panel 768px screenshots. Real screen readers/devices and non-Chromium
engines remain unverified. Long released prose is synthetic component evidence;
there is no live released-record API to certify.

Render checks retain the existing bounds: unrelated parent updates 0, search
editing 0, simple selection 1, two-palace formation 2; directory browsing/querying
adds 0 palace renders, direct knowledge for the simple selected-palace fixture
renders 1, closing it renders 0. This measures PalaceBox renders, not elapsed time
or Core Web Vitals. The chart and its calculation model are reused.

## Remaining dependencies and next sprint

A public-safe API with approved Vietnamese general text is the remaining content
integration dependency. The proposed adapter contract must be reconciled with its
actual documented schema before wiring transport; no private/internal fallback or
releasePermission inference is allowed. Calendar V4 limits/error/public metadata
remain a later integration dependency unless merged and documented before final
sync. Classical Đại Hạn and backend/domain work remain Claude-owned.

Next frontend sprint: wire a genuinely released API with live contract fixtures,
then verify real assistive technology and broader browser engines. Add source or
structured educational sections only if a future public contract explicitly
permits them; avoid turning generic knowledge into personal predictions.


## Completed validation

- Full frontend unit/component run: **676/676 PASS**, 33 files, 0 failures;
  JSON reporter confirms success. Coverage: **98.65% lines/statements, 93.84%
  branches**. Coverage thresholds and assertions were not lowered.
- Focused implementation run: 51 tests across six suites passed. Independent
  reviews reran their separate scopes as described above.
- ESLint and production build passed. Fixture/private sentinel scan of built
  JavaScript returned no matches. Documentation link validation and its own
  regression script passed; Git whitespace validation passed.
- Commands: npm run test:ci -- --maxWorkers=2 --minWorkers=1;
  npm run lint; npm run build; node scripts/check-doc-links.mjs;
  node scripts/check-doc-links.test.mjs; git diff --check.
- Focused Chromium direct-directory case passed at five widths. Full existing
  browser regression is recorded at delivery below. Browser checks use the
  ignored .b3/playwright.explorer.config.js within frontend with isolated servers
  5001/5174 and API_RATE_LIMIT=100000; default-port reproduction is the standard
  npm run test:e2e -- --workers=2 on clean ports.

The initial test command was accidentally issued at repository root and could not
use the locked frontend runner; it did not test this implementation. It was
corrected to frontend's installed Vitest 2.1.9, with all focused/full results above
from the intended workspace and runner. No package manifests or lockfiles changed.

Final pre-delivery fetch still resolves main to
`aaee266b7e5448c3a30a6e5c38e9b104ab628926`; safe merge is already up to date.
There is still no merged Star Knowledge endpoint or Calendar V4 public contract to
integrate. Their content/range/metadata dependencies remain explicitly deferred.
All changes are frontend-only, and the previous worktree is unchanged.

## Final browser and review outcome

Full Chromium browser regression: **81/81 PASS**, two workers, 1.6 minutes,
including all previous 80 cases. Executed command:
npm run test:e2e -- --config=.b3/playwright.explorer.config.js --workers=2.
Existing enlarged-text, reduced-motion, print, privacy, temporal, formation and
native keyboard checks continue to pass. No broad new browser suite was added;
one focused case extends the existing suite for direct directory navigation.

Independent review outcome for this defined frontend scope: **PASS**. No confirmed
HIGH/MEDIUM finding remains open. API/domain/physical-AT limitations above are not
upgraded to verified behavior. No backend/domain approval or public interpretation
release is implied by coverage or test results. The old worktree is confirmed clean.
One Draft PR targets main. Hosted CI is checked separately: repository policy skips
Draft validation until ready_for_review, so skipped jobs are NOT RUN, not PASS.

## Delivery

Draft PR [#168](https://github.com/hptbee/b3_tuvi/pull/168) targets main.
Implementation commit: `fd21a8c221c839af20c004259b1a486b4a739e12`.
The final documentation commit records delivery. Hosted
[CI run 713](https://github.com/hptbee/b3_tuvi/actions/runs/39825318252) for the
implementation commit completed SKIPPED under the Draft policy; no hosted PASS is
claimed. The working tree is clean after push. No merge or deployment performed.
