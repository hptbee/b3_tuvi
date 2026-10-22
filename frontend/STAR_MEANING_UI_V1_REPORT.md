# Star Meaning UI V1

## Discovery and acceptance plan

Base: `a18e9d6ac7e0d4d1dacdd8a5e683ceb6c2756c7f`, latest origin/main at discovery.
V6 PR [#165](https://github.com/hptbee/b3_tuvi/pull/165) is merged; no stacked
dependency. Work uses the isolated b3_tuvi-integ checkout and
`codex/star-meaning-ui-v1` branch.

Existing V5/V6 provide mapped public stars, search, a single interaction reducer,
palace details, continuous reading, structural formation matching and private-safe
printing. Reuse them. Current backend/src/app.js registers chart, combination,
interpretation and numerology APIs; every /api/meanings path is denied with 403.
PUBLIC_API_CONTRACT_V1 documents that restriction. No public star-knowledge route
or Star Knowledge Library handoff exists in the inspected main tree. Legacy V2
meaning schemas are internal compatibility contracts, not a publication grant.

Implementation and acceptance:

1. Add one contextual **Xem ý nghĩa sao** action for the selected star inside
   palace details, reached from grid, existing search or continuous reading.
   Do not add intrusive buttons to dense cells or duplicate search.
2. Reuse the existing native modal in traditional/focused views; show an inline
   section in continuous reading. Opening/closing the knowledge section must not
   dispatch chart selection, clear formation/time context or rerender palaces.
   Focus moves to its heading and returns to its action; Escape closes the
   section before the containing dialog.
3. Keep structural facts visible for every star. Only the 14 canonical major-star
   identities enter the proposed knowledge adapter; auxiliary/unknown stars show
   unsupported. Missing facts remain missing, not calculated or invented.
4. Production knowledge fetching stays disabled with no endpoint or content
   catalog. Implement a validated **proposed** boundary with test-only injected
   transport. Only explicit public/released/general matching records may render
   original paragraphs as text. Missing/forged metadata fails closed.
5. Distinguish loading, available, withheld, not found, unsupported, error and
   network failure. Retry errors; ignore aborted/stale responses. Cache only
   validated released records in memory within the current detail view.
6. Component and adapter tests cover release gates, errors, retries, stale data,
   all entry paths and preserved state. Browser checks are justified by native
   focus/Escape/Tab, nested content scrolling, print isolation and viewport layout
   at 320/375/390/768/desktop. Run full existing frontend checks and regressions.
7. Independent cross-review challenges release assumptions, focus, state and
   performance. Fix confirmed high/medium defects; one Draft PR to main, no merge
   or deployment. Backend, research and approval files remain untouched.

Agent A owns StarMeaningPanel component/style/tests. Agent B owns the validated
adapter and contract tests. Lead owns disclosure/hook integration, chart regression
and browser checks, report, cross-review and delivery. File ownership is exclusive.

## Delivered interaction and publication behavior

A selected star exposes one contextual “Xem ý nghĩa sao {name}” action above the
star list. Grid-star selection and existing search both enter palace details;
continuous reading uses the same action inline. No extra search or tiny cell icon
was added. The expandable section sits inside the existing native palace dialog,
never a second modal, and shows identity, placement, mapped structural properties,
exact-placement formation names, general knowledge state and an explicit
personalized-unavailable section. Missing fields stay explicitly missing.

Opening/closing is local presentation state in StarMeaningDisclosure. It does not
invoke chart selection, clear time/formation state or rerender any PalaceBox.
Changing star or chart closes the old section. Heading focus, Escape consumed
before native dialog cancellation, and two-level focus restoration are covered.
A hook aborts pending loads and ignores stale A→B→A completions, even with an
injected transport that ignores cancellation. No birth/chart input is passed to
the knowledge client. Cache lifetime is the current detail view, in memory only;
only validated released records can enter its bounded 14-identity cache.

**Production knowledge transport is disabled.** createStarKnowledgeClient() has no
endpoint. The 14 main identities show WITHHELD; auxiliary/unknown/conflicting IDs
show UNSUPPORTED. No production fixtures, mock descriptions, model-generated
text, environment/query release overrides, local JSON, private lookup or blocked
meanings request exists. All other states and released paragraph presentation
are exercised through isolated synthetic component/adapter fixtures only.

## Proposed API handoff for Claude

This is a **proposal**, not the current backend contract or release permission.
Do not enable fetching until the backend establishes a public endpoint, approved
content and matching contract. No route name is assumed. The frontend adapter
accepts this proposed minimal envelope:

```json
{
  "schema": "b3.public-star-knowledge/1",
  "starId": "tu_vi",
  "displayName": "Tử Vi",
  "scope": "general",
  "publication": { "state": "released", "audience": "public" },
  "content": { "paragraphs": ["Approved original Vietnamese paragraph from the server."] },
  "contentVersion": "optional-public-version"
}
```

The paragraph above documents shape, not production content. Stable IDs are
`tu_vi`, `thien_co`, `thai_duong`, `vu_khuc`, `thien_dong`, `liem_trinh`,
`thien_phu`, `thai_am`, `tham_lang`, `cu_mon`, `thien_tuong`, `thien_luong`,
`that_sat`, `pha_quan`. These labels are public identity mappings, not a meanings
catalog. Known mismatched IDs cannot fall back to names; legacy names are used
only when the mapped chart has no stable ID.

- Require exact requested identity/display name, schema, scope=general and
  explicit publication.state=released plus audience=public. Missing flags,
  internal releasePermission/claim eligibility and personalized scope never grant
  publication. Nonreleased states discard any unexpected accompanying content.
- Recognized nonreleased publication states: withheld, not_found, unsupported.
  HTTP 403 maps to WITHHELD, 404 to NOT_FOUND; other non-OK responses to ERROR.
  Error bodies are never rendered/read for content. TypeError transport failures
  map to NETWORK_FAILURE; malformed successful JSON maps to ERROR.
- GET requests contain only the stable star identifier. No chart/birth query,
  cookies, storage or persistence. Endpoint injection is a reviewed code boundary,
  not a production flag. /api/meanings variants and redirects are rejected.
- Successful content is text-only: 1–24 nonblank paragraphs, ≤4,000 characters
  each, ≤24,000 total; optional version ≤80 characters. HTML/control characters
  fail validation. A 64KiB response limit and 8-second abort bound apply.
- Chart structural metadata remains authoritative from the existing mapped chart.
  Do not send private source locators, claims, approval records, review notes,
  semantic/calendar profiles or personalized interpretations in this public DTO.
- Claude should confirm the actual endpoint, identifier namespace, Vietnamese
  content guarantees, release enum/fields, version policy and predictable error
  codes. Adapt validators/tests to that real contract before explicitly wiring
  the client in a later reviewed frontend change. Do not repurpose legacy routes.

The normalized UI record keeps only starId, displayName, general scope, an explicit
public marker, copied immutable paragraphs and optional content version. React
renders paragraphs as text; dangerouslySetInnerHTML is not used. The display guard
also rejects malformed/mismatched normalized AVAILABLE records. Personalized
interpretation remains unavailable regardless of general publication.

## Accessibility, responsive evidence and review findings

Agent A implemented the panel and independently reviewed adapter/hook/integration.
Agent B implemented the adapter and independently reviewed UI/integration. Both
read the canonical B3 reviewer role and reviewed the current implementation rather
than merely checking a past issue list. Lead owns the final scope decision.

- R1, confirmed MEDIUM: retry removed the focused error button during loading.
  Fixed by focusing the persistent panel heading before retry; a controlled
  error→loading regression passes and independent fresh review closed it.
- R2, confirmed enlarged-text overflow: 200% root text at 320px exposed an existing
  nonshrinking brand and a 9rem minimum in palace detail facts. Small wrap/minimum
  CSS fixes now pass the same full-document overflow check. No assertions or
  coverage floors were weakened.
- Redirect rejection hardens the future injected transport; production already
  makes no knowledge requests. Stale A→B→A results now have a direct component
  regression in addition to adapter cancellation tests.
- Native browser tests verify the single existing modal, heading focus, Tab
  containment, Escape closing the section first, both focus-restoration levels,
  scrolling at enlarged text, and no meanings/knowledge request in default mode.
- Responsive reading at 320/375/390/768/1280px has no document overflow; panel
  controls are at least 44px. Chromium axe scans of the panel include contrast.
  Print emulation hides the new panel and retains the structural print appendix.

Local ignored screenshots: `.b3/autodev/star-meaning-ui-v1/meaning-320.png`,
`meaning-375.png`, `meaning-390.png`, `meaning-768.png`, `meaning-1280.png`.
Lead visually inspected the 390px screenshot; browser geometry/axe checks cover
all five sizes. Physical assistive technology, actual phones and non-Chromium
engines were not tested. AVAILABLE prose uses synthetic component evidence,
not a live released-record endpoint or a claim of domain correctness.

## Performance and validation

Full frontend unit/component validation passed across 31 files (656 tests), with
98.64% line/statement and 93.71% branch coverage. Existing thresholds unchanged.
Focused adapter/panel/integration/render suites passed 87 tests after fixes;
independent reviewers reran their defined scopes and the stale-response regression.

Render-count regressions retain parent updates=0, simple selection=1, search=0,
two-palace formation changes=2, continuous-mode entry≤1 and exit=0. Meaning
open/close adds **0 palace renders**, preserving the same single chart. These are
render-count checks, not latency or Core Web Vitals measurements.

Executed: npm run test:ci -- --maxWorkers=2 --minWorkers=1; npm run lint;
npm run build; node scripts/check-doc-links.mjs (936 Markdown files); git diff
--check. All passed. Test fixture prose/sentinels are absent from the production
JavaScript bundle. Browser results and delivery are recorded below.

## Remaining blockers and V2 recommendations

UI V1 is functional with the explicitly permitted unavailable-state fallback.
Publishing actual general knowledge remains blocked on Claude's public API and
approved content/release contract; no frontend action grants that approval.
Personalized meanings remain unavailable. Prioritize real NVDA/VoiceOver and
physical-mobile sessions, then additional browser engines and live released-record
contract tests when a suitable endpoint exists. Wire only the real reviewed API;
keep structural facts and closed publication states available independently.


## Final browser validation and delivery status

Full existing plus new Chromium regression: **80/80 PASS**, two workers, 1.2 min.
Command: npm run test:e2e -- --config=.b3/playwright.v6.config.js --workers=2.
The ignored local config uses isolated servers from this checkout on ports
5001/5174 and API_RATE_LIMIT=100000 to avoid unrelated running checkouts.
Standard reproduction on clean default ports: npm run test:e2e -- --workers=2.
The two added browser cases cover browser-specific native modal focus/Escape,
scrolling, enlarged-text/viewport geometry, axe and print-media isolation. Adapter
and release behavior are primarily protected below browser level.

Independent engineering/accessibility/release-safety reviews found no remaining
confirmed HIGH/MEDIUM issue after fixes and fresh review. Parent outcome: PASS for
the implemented UI foundation, disabled publication transport and tested scope;
actual public content integration and physical AT remain explicitly unverified.
Backend, docs/knowledge, API/release implementation and domain approvals were not
modified. One Draft PR targets main; no merge or deployment is authorized here.

Hosted CI policy now skips every job on Draft PRs until ready_for_review (PR #166).
Local checks above are completed evidence; skipped or absent hosted checks are
NOT RUN, not a CI PASS. Delivery URL and commit are supplied with the PR.

## Delivery

Draft PR [#167](https://github.com/hptbee/b3_tuvi/pull/167) targets main.
Implementation commit: `93f76319d6acbc18dd11f9c038135036e6bd7b95`.
The final documentation-only commit records these delivery facts.
Hosted [CI run 708](https://github.com/hptbee/b3_tuvi/actions/runs/39821084397)
for the implementation commit completed **SKIPPED**, as expected for a Draft PR;
this is not a hosted CI PASS. The worktree is frontend-only and no merge or
deployment was performed.
