# Star Knowledge API Integration V1

## Discovery and acceptance

Base main: `d1671d07ea1fea6253b4156198bba84d5f42eaf2` (PR #171).
Isolated worktree: `/workspace/work/star-knowledge-api-integration`, branch
`codex/star-knowledge-api-integration`. Existing worktrees were left unchanged.

Read the existing [UI report](STAR_MEANING_UI_V1_REPORT.md),
[Explorer report](STAR_KNOWLEDGE_EXPLORER_V2_REPORT.md),
[library proposal](../docs/tuvi/STAR_KNOWLEDGE_LIBRARY.md),
[public contract](../docs/engineering/PUBLIC_API_CONTRACT_V1.md), current
adapter/hook/panel, API base and chart request patterns, backend route mounts and
read model (read-only), and the project testing policy.

Fetched main, enumerated remote branches and fetched PR head refs. GitHub's
connected PR search reported no open PRs. The active Claude branch
`claude/star-knowledge-v2` at `5f6d41a8b5f4597344d87131520e4a0e4b8281bf`
contains only `docs/planning/STAR_KNOWLEDGE_V2_PLAN.md` beyond its main base.
Its proposed runtime artifact/routes are not implemented in that inspected tree.
CLI GitHub API calls returned Forbidden; connected GitHub tools supplied PR
metadata instead. Git fetch/push use the existing configured remote.

**API availability: unavailable.** Main mounts no public star routes. Real local
HTTP checks against unmodified `createApp()` confirmed both `GET /api/stars` and
`GET /api/stars/tu_vi` return 404 with `code: NOT_FOUND` and `Cache-Control:
no-store`. The documented public route inventory agrees. No legacy meanings
route was called. Production transport therefore remains disabled; this is the
brief's fallback preparation, not completed production API connectivity.

Acceptance criteria:

1. Retain the existing UI, identity map and endpoint-agnostic client. Default
   configuration makes zero requests for all 14 canonical stars.
2. Display descriptive content only after schema, canonical identity/name,
   general scope, explicit public audience, released state and content validation.
   Discard withheld prose before it can enter normalized state or DOM.
3. Distinguish invalid responses, network failures, server failures, throttling
   and closed states, with meaningful retry and Vietnamese messages.
4. Deduplicate concurrent requests, cancel consumers independently, bound network
   lifetime and released in-memory cache, and prevent stale UI/cache writes.
5. Validate optional proposed facts, show explicit disputes, preserve chart
   structural facts, selection, keyboard context and render-count guarantees.
6. Run frontend, browser, publication/privacy and documentation checks, obtain
   independent reviews and fix confirmed HIGH/MEDIUM issues. Deliver a Draft PR;
   do not merge or deploy.

## Contract and behavior

There is no actual public backend contract to adopt yet. `b3.public-star-knowledge/1`
is the existing read-model proposal. Unlike the previous adapter, every envelope
now needs `publication.audience: public`, including closed states. Released records
still require `scope: general`, matching canonical ID/name, valid paragraphs and
optional version. The validator returns presentation fields only. Unknown/private
metadata never enters the normalized record. Withheld content is discarded before
validating paragraphs/facts and cannot be cached as released.

Optional `content.facts` follows the existing read-model proposal: element
`valuesVi`, dipper `value`, transformation `termVi`, governs `palaceIds/otherVi`,
and explicit boolean `disputed` flags. Known attributes are validated and mapped
to immutable presentation rows. Proposed themes are validated but not displayed;
unknown/private fields are stripped. These rules must be reconciled with Claude's
final documented contract before activation. They are not new publication grants
or frontend interpretations. No draft knowledge is bundled.

Status mapping:

| Condition | Adapter status | Retry |
| --- | --- | --- |
| Valid released public general record | `available` | No |
| Valid closed state or HTTP 403 | `withheld` | No |
| Valid absent state or HTTP 404 | `not_found` | No |
| Unsupported canonical identity/state | `unsupported` | No |
| Pending request | `loading` (hook) | No |
| Fetch failure or eight-second timeout | `network_failure` | Yes |
| HTTP 5xx | `server_error` | Yes |
| HTTP 429 | `rate_limited` | Yes, after waiting |
| Invalid schema/permissions/content or other HTTP failure | `invalid_response` | No |

Non-success HTTP bodies are never read or displayed. Requests remain GET with
only a canonical star identifier, omitted credentials, no-store caching and
redirect rejection. No birth data, cookies, persistence, environment/query release
switch or private API is added. Endpoint injection remains a reviewed code
boundary; no production URL is invented. Future wiring should reuse
`frontend/src/apiBase.js` once a real public endpoint is verified.

The view-local cache has at most 14 released entries. Concurrent consumers share
one request per ID; cancelling one does not cancel the others. The last consumer
aborts the transport and removes it from the pending map, so rapid reselection
can start a fresh request. Timeout settles even if an injected transport ignores
abort. Clear invalidates prior pending cache writes. No withheld/error response
is cached. No unbounded cross-chart or sensitive global store is introduced.

The existing disclosure/panel renders the states and optional public facts.
Structural chart attributes remain available independently. The knowledge Ngũ hành row is omitted when the chart already supplies that
attribute, while explicit knowledge disputes remain visible. Facts are not synthesized from missing data.
Request context includes client, identity, visibility and retry generation, so
A→B→A, closing/reopening and client changes cannot display a previous context's
completed content while a replacement request loads. Existing chart state/store,
modal, search and reading model are reused.

## Validation and independent review

Validation results are recorded after final checks below. Synthetic released
fixtures test engineering permission/rendering boundaries only; they are not
historical claims, source verification, human review or production release grants.
Publication assertions inspect normalized objects and DOM text, not CSS hiding.

Browser scope uses the existing meaning-dialog suite for native focus/Escape,
reading layout at 320/375/390/768/1280px, 200% text, reduced motion, axe and print
isolation. No new broad browser suite is added. Request monitoring also rejects
accidental `/api/stars` requests in disabled production mode.

## Claude handoff and production activation

1. Merge a real public API and document exact routes, HTTP envelopes, canonical
   identities, schema, publication metadata, optional facts/enums and versioning.
2. Reconcile this proposal validator and fixtures with that final contract; keep
   strict public/released/general checks. Confirm runtime artifact and backend
   enforcement independently. Do not import internal read models into the bundle.
3. Add a small reviewed endpoint wiring change using the existing API base;
   keep the client scoped to the detail view. Never add a meanings/private fallback.
4. Run actual HTTP compatibility checks for all 14 withheld records and malformed/
   unknown IDs. Use isolated synthetic released fixtures for rendering; do not
   alter real review ledgers, reviewers or publication grants for tests.
5. Re-run frontend checks, relevant focus/layout/print regressions and release
   leakage tests. Real released-content compatibility requires an authorized
   public record; absent that, report it as unverified.

No backend, knowledge packet, research, release grant, domain rule or calendar
algorithm was changed. Physical assistive technology, actual mobile devices and
non-Chromium engines remain unverified. Hosted Draft CI may be skipped by project
policy; local success must not be described as hosted CI success.


## Review findings and fixes

Agent A implemented transport/validation and independently reviewed UI, hook,
lead integration/performance tests, browser assertions and this report. Agent B
implemented UI/hook and independently reviewed transport/validation, including a
fresh pass after fixes. Both read the canonical B3 reviewer instructions and
reviewed the current implementation, including simplification and performance.
The lead owns the outcome for this frontend-only preparation scope.

- R1, confirmed MEDIUM: malformed JSON fact values could be coerced as enum keys,
  or throw during eager lookup/join before rejection. Fixed with strict string
  types and validation before lookup/formatting. Regressions include arrays and
  JSON objects with `toString: null` in dipper, palace and element values.
- R2, confirmed MEDIUM: suppressing a repeated structural element row also
  suppressed its authorized dispute notice. The value remains chart-supplied;
  a separately named notice now preserves that uncertainty. Component regression
  verifies one structural value and a visible dispute notice.
- R3, LOW: an injected malformed normalized fact key could throw in the panel's
  final guard. Added a string-type guard and two component regressions. Real
  adapter output always uses fixed string keys; this strengthens the final boundary.
- Removed the obsolete generic error status and duplicate audience condition.
  Independent consumer cancellation and request-context state are intentional
  complexity: they protect shared requests and completed A→B→A/reopen/client changes.

The first full-suite run overlapped adapter fixes and failed the newly added
malformed-fact regression (780 passed, one failed). It is not reported as a pass.
A clean full run after the fixes is recorded below. Initial sandbox-only loopback
and GitHub CLI connectivity failures were resolved using network-capable execution
and the connected GitHub metadata tools; they did not validate implementation.

## Final validation

- Full frontend unit/component suite: **785/785 PASS**, 38 files, after final
  runtime/test fixes. `npm run test:ci -- --maxWorkers=2 --minWorkers=1`.
  Coverage: 98.74% lines/statements, 94.33% branches, 95.03% functions.
  No coverage configuration or thresholds changed.
- `npm run lint` and `npm run build`: PASS after final runtime fixes.
  Production JavaScript sentinel scan found none of the synthetic/private test
  strings or fixture endpoint names used by the integration tests.
- Relevant existing Chromium suite: **7/7 PASS**. Ran
  `npm run test:e2e -- --config=../work/playwright.integration.config.js meaning-dialog.spec.js --workers=2`.
  The untracked local config uses system `/usr/bin/chromium`, isolated ports
  5013/5183, existing API-base configuration and test-only rate-limit settings.
  Standard reproduction with Playwright-managed Chromium on clean default ports:
  `npm run test:e2e -- meaning-dialog.spec.js --workers=2`.
  No other browser suite was run; no live released API was available to test.
  Lead visually inspected the 390px screenshot; automated geometry/axe/keyboard
  checks cover all five specified widths, 200% text, reduced motion and print.
- `npm run docs:links:test`, `npm run docs:links` and `git diff --check`: PASS.
  Documentation scan covered 945 Markdown files before delivery-only additions.
- Render-count regression: 9 tests PASS within the full suite. Existing bounds
  remain parent updates 0, selection 1, finder editing 0, formation changes 2,
  reading entry at most 1, reading exit 0, directory browsing 0. The new synthetic
  asynchronous released response test measures **0 palace renders** for open,
  loading completion and close, preserving the same chart and 12 palace nodes.
  These are component counts, not latency/Core Web Vitals measurements.
- Independent reviews closed the confirmed findings above. No confirmed HIGH or
  MEDIUM finding remains open in the defined frontend scope.

Final main/API recheck still found main `d1671d0` and Claude V2 `5f6d41a` unchanged;
connected GitHub open-PR search remained empty before creating this draft.
Outcome: PASS for disabled-by-default integration preparation and tested frontend
behavior. **INCOMPLETE for actual production API connectivity**, blocked on the
unimplemented public route and final contract. No content is publicly released by
this change. No merge or deployment was performed.

## Delivery

Draft PR [#172](https://github.com/hptbee/b3_tuvi/pull/172) targets main.
Implementation commit: `344bd893ba733fff4e216bbae0668fd65eb28958`.
GitHub confirmed draft/open/unmerged and mergeable at delivery inspection.
Hosted [CI run 730](https://github.com/hptbee/b3_tuvi/actions/runs/39916148097)
was QUEUED at inspection; no hosted PASS is claimed. The frontend report records
all remaining API/Claude dependencies and activation steps above. No merge or
deployment occurred.
