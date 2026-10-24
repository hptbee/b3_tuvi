# Tử Vi complete exploration redesign

Initial baseline: `9b3a250039818baa3a27ee384a737686f4f207c4`. Branch: `codex/tuvi-complete-ux-redesign`. Scope: frontend product/interaction changes only. PR182 merged during implementation; rebased cleanly onto latest main `dad25505241b972c4d78d80c841c7731ebd2b56f` before final validation. No backend, research, release or calculation changes in this PR.

## Audit and implementation plan (before component edits)

The primary problem is that star and palace clicks both enter a modal palace browser. Knowledge then requires another disclosure inside the modal, mixing chart facts, relationships, formation matches and repeated unavailable messages. The existing public client already supports main and supporting libraries and must remain authoritative.

| Journey / priority | User intention and current friction | Proposed solution / component impact | Acceptance |
|---|---|---|---|
| Birth entry / P1 | Generate a chart; optional name and calendar explanations precede required fields. | Put required date/hour/gender first, optional name after; contextual calendar help stays available. BirthForm plus screen styling. | Existing date limits, defaults, validation, query/privacy semantics unchanged. |
| Generate/load/edit / P1 | See committed chart with clear progress and retry. Existing request ownership is sound. | Retain App request lifecycle; shorter result guidance and calmer result hierarchy. | Draft editing never replaces submitted chart; stale results stay rejected. |
| Chart readability / P1 | Inspect real placements without losing the traditional board. | Retain twelve-palace/grid model, enhance type, spacing, selected states and scoped surfaces. | No placements, names, brightness, Tứ Hóa or boundary markers lost. |
| Mobile navigation / P0 | Read at normal size. Current focused layout works, mode concepts are secondary. | Preserve visible palace selector/arrows; full chart and continuous reading remain optional, with differentiated use. | All twelve palaces reachable at360/390/430px; intentional chart scrolling only. |
| Star click / P0 | Understand one star. Current click opens a large palace modal. | Direct compact StarQuickView in one persistent nonmodal ChartInspector. | Main/supporting/unsupported stars need one action; no palace list/empty sections in quick view. |
| Palace click / P0 | See this palace's stars. Current modal competes with knowledge. | Separate PalaceOverview in the same inspector; star row replaces its content. | One inspector, no nested modal; relation/formation/time tools still reachable. |
| Star knowledge / P0 | Read what is publicly available. Long repeated states and content overload. | Reuse validated hook/client. Short exact released paragraph plus optional complete detailed content; concise distinct states. | No invented summary, withheld leak, stale content or missing adverse/conditional detail. |
| Relations / P1 | Navigate related palaces when wanted. Always visible technical blocks distract. | Optional relationship section in palace overview; selection remains reducer-owned. | API relations and navigation remain correct; focus returns sensibly. |
| Formations / P1 | Explore a structural match, not mistake it for interpretation. | Existing advanced exploration remains; palace relevant matches under one optional section. | Existing filters, highlighting, anchor navigation and retry preserved. |
| Advanced tools / P1 | Reach time positions and evidence without reading them first. | Keep one collapsed workspace exploration group; avoid adding more disclosure layers around core actions. | Owners remain mounted, overlay/analysis data still feeds chart, no duplicate requests. |
| Reading / P1 | Read a palace continuously without a grid. | Retain optional inline palace reading; star clicks still use the same quick inspector. | No competing knowledge selection or second dialog. |
| Failure / withheld / P0 | Understand whether to wait, retry or stop. Existing panels repeat unavailable messages. | Quick view uses one state message; retry only temporary failures; palace interpretation one concise message. | Loading, available, withheld, unsupported and temporary error distinguishable. |
| Print/export / P0 | Save complete committed chart. Existing output is already specialized. | Keep ChartActions/print summary/export schema and baseline print CSS; hide inspectors from print. | Existing A4/dense appendix/JSON regressions retained; no inspector or withheld content prints. |
| Accessibility / P0 | Inspect then keep exploring with keyboard, touch or screen reader. Modal traps prevent direct background selection. | Nonmodal labelled inspector, focus heading/restore trigger, Escape/back close, no hidden-tab trap;44px controls. | Native browser focus/back and200% text/viewport checks; reduced motion respected. |

## Phases

1. Separate star quick content and existing full authorized content rendering; add component tests using synthetic released fixtures only.
2. Replace modal ownership with one reducer-driven nonmodal inspector; separate palace and star content; align search and inline reading.
3. Refine form/result/chart surfaces with screen-only styles; keep print/export sources and backend adapters unchanged.
4. Run focused then full frontend tests/lint/build, existing justified browser regressions plus small redesign-specific cases. Inspect actual desktop/mobile/search/palace/loading/error/released/dense/print screenshots.
5. Independent UX/product and engineering reviews; fix confirmed HIGH/MEDIUM findings, rerun relevant checks, create PR main without merge/deployment.

## Implementation and receipts

Implemented 2026-10-24. Chart selection remains in the existing reducer. A single portal inspector avoids the chart container's clipping/containing-block rules. It uses a desktop side panel with reserved chart space, and a compact mobile sheet with one content scroll area. Direct chart selection keeps the selected instance above the sheet. The chart stays operable; no modal body lock or Tab trap remains.

| Action | Before | After |
|---|---|---|
| Select a star | Opens a palace modal containing the star list | Opens Star Quick View immediately |
| Read its meaning | A second disclosure inside palace details | Exact authorized first paragraph, or one state message; complete detail optional |
| Select a palace | Same large modal used by star clicks | Separate overview; star row replaces its content in the same inspector |
| Find a star | Directory has two equivalent actions per result | One action, exact chart instance and shared selection owner |
| Explore formations | Technical content competes with core palace reading | Optional relevant matches; existing workspace filters/highlights/anchors retained |
| Use mobile | Modal obscures the chart and traps interaction | Nonmodal compact sheet; selected star visible above it, Escape/Back and focus return |
| Enter birth data | Optional name and calendar help precede required inputs | Date/hour/gender first; optional name and contextual help lower; reset focuses date |

### Components and ownership

- New `ChartInspector.jsx` / CSS: portal, responsive frame, selection-heading focus, scroll reset, Escape, Back session lifecycle and print exclusion. History entries preserve existing router state and URL, add only a random token, and serialize close/reopen traversal. Closed entries from route navigation are skipped on Back.
- New `StarQuickView.jsx` / CSS: immediate existing public-client request, structural location/brightness/element/Tứ Hóa, concise distinct states, retry, complete released reading and optional matched formations.
- `starKnowledgePresentation.js` extracts the existing final publication/identity/shape guards. `StarMeaningPanel.jsx` shares the complete text-only released renderer, including supporting sections, negative themes, conditions and disputes. No production fixture or drafted meaning was added.
- `TuViChart.jsx`, `PalaceBox.jsx`, `PalaceDetails.jsx`, `StarExplorer.jsx`: one reducer-driven selection; palace versus star content; stable chart-instance focus fallback; optional relationships and one search action. The nested disclosure is no longer reachable from product palace views. Existing legacy standalone renderer/disclosure regressions remain as compatibility and release-boundary fixtures.
- `BirthForm.jsx`, `App.jsx` and scoped styles: required-first form order and direct guidance. ChartActions, chart export, print summary, calculations and public API adapters are unchanged.

### Verification receipts

Final checks ran after rebasing onto `dad2550`:

- `cd frontend && npm run test:ci -- --maxWorkers=2 --minWorkers=1`: **933/933 tests, 44 files**. V8 coverage: **98.41% statements/lines, 94.30% branches, 95.03% functions**. No coverage configuration or floors changed.
- `cd frontend && npm run lint`: PASS. `npm run build`: PASS; JS 425.65 kB / 133.60 kB gzip, CSS 99.13 kB / 18.45 kB gzip. These are build sizes, not measured load-time claims.
- `cd frontend && npx playwright test --config=playwright.ux.config.js --workers=2`: **47/47 PASS**, actual backend on 5093 and frontend on 5193, servers from this checkout. Justification: native browser focus/history/portal geometry, six target widths (360/390/430/768/1280/1440), 200% text, reduced motion, paint-dependent axe, A4/PDF and download behavior. Existing 320px and other responsive regressions also remain.
- `cd backend && node --test test/starRoutes.integration.test.mjs test/supportingStarRoutes.integration.test.mjs`: **12/12 PASS** against mounted routes. Real main-star index and all 14 detail records are WITHHELD with no content; supporting routes retain their own release/identity boundary. Released cases are isolated synthetic fixtures only.
- Root `npm run docs:links:test` and `npm run docs:links`: PASS (991 Markdown files scanned before this report's final update; checked again at delivery).
- Render-count regressions: zero palace renders for search edits and knowledge loading/success/close; one selected palace render without relation changes. These are counted React renders, not timing or Core Web Vitals measurements.
- Initial exploratory runs failed on replaced interaction expectations and concurrent resource timeouts. Expectations were updated to the intended direct flow; all domain, release, focus and render assertions retained. Final worker-bounded runs passed without raising timeouts or weakening assertions.

### Independent review and fixes

Two agents were used. Agent A implemented the quick-view/shared rendering unit and later independently reviewed parent-authored inspector/chart integration. Agent B adapted the chart tests and independently reviewed runtime/UX, excluding its own authored tests. The final fresh review covered architecture, correctness, security/publication, request isolation, performance, simplification, maintainability and visual UX; it found no remaining actionable HIGH/MEDIUM issues. Agent B independently ran 47 tests across five relevant files, all passing.

| Finding | Evidence and correction | Final state |
|---|---|---|
| ENG-R1 / MEDIUM: inherited inspector scroll | Actual component probe retained scrollTop 300 on another selection. Selection effect now resets it to 0; keyed palace overviews reset disclosures. Added regression; independent probe verified. | CLOSED |
| ENG-R2 / MEDIUM: time update steals return focus | Chart integration showed closing refocused an independent time palace. Consume each time-focus update once; original star focus preserved. | CLOSED |
| UX-R1 / MEDIUM: undersized category select | Screenshot showed ~22px select outside old CSS selector. Restored scoped 44px rule; browser checks its actual bounds at six widths. | CLOSED |
| ENG-R3 / MEDIUM: stale inspector history entries | Compiled React/JSDOM reproduced rapid close/reopen and app-route Back defects. Serialized history traversal and skip closed sessions; independent probes and real browser regression pass. | CLOSED |
| A11Y-R1 / MEDIUM: duplicate portal landmarks | Browser axe reported header/footer landmarks in the portal. Presentation roles retain heading/buttons without duplicate page landmarks; six-width axe checks pass. | CLOSED |
| UX-R2 / LOW: collapsed relationships look inert | Added native open-state +/− indicators; independently rechecked. | CLOSED |

No new public route, claim/source metadata, HTML rendering, release grant, birth-input persistence or frontend interpretation logic was added. Public meaning remains controlled exclusively by backend publication data. Legacy screen modal CSS and duplicate directory action were retired; full chart, focused view, continuous reading, search filters, formation tools, uncertainty notices, print and export remain available.

### Visual evidence and limits

Screenshots are local, ignored evidence under `.b3/autodev/tuvi-complete-ux-redesign/`: birth desktop/mobile, chart at six widths, quick view at six widths, direct-chart mobile selection, palace overview, synthetic released detail, loading, temporary error and print. Actual images were inspected, including the final mobile selected-star geometry. Existing responsive tests also produced dense print evidence under `.b3/autodev/frontend-v6/` and Calendar V4 evidence under `.b3/autodev/frontend-calendar-v4/`. These screenshots/PDFs are not committed research or release artifacts.

Remaining limits: Chromium automation only; no physical touch device, Safari/Firefox or live screen reader exercise. Long first paragraphs (>420 characters) receive a complete-detail action instead of a cropped preview, preserving qualifiers. All production records remain withheld, so released readability is demonstrated with explicitly synthetic fixtures. No hosted-CI success is inferred from local results; Draft PR jobs are skipped by repository policy until ready or manually dispatched. No merge or deployment authorized by this change.
