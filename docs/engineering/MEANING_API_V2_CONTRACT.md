# Meaning API V2 — Sprint 3A frozen implementation contract

> Public deployment restriction: [Public API security boundary](PUBLIC_API_SECURITY.md) denies all Tử Vi `/api/meanings/*` routes with 403 `INTERPRETATION_WITHHELD`. The lookup and response schemas below remain internal compatibility contracts; they are not permission to publish legacy content.

Baseline: `3ff5e4e` (PR #91/#92/#94 and typography/print work merged). This contract is frozen before backend/frontend delegation. Lead owns integration/documentation; Agent A owns backend implementation/tests/runner registration and test classification; Agent B owns the existing frontend meaning dialog, its scoped styles, response validator and component tests. Neither edits the other's files. Research packets, projections, release policy, seed data, formulas and numerology are excluded.

## Transport

- `GET /api/meanings/v2/star/:name?palace=...`: one star envelope below. `palace` is optional. A valid request without legacy content returns HTTP 200 `UNAVAILABLE`, not fabricated fallback prose.
- `GET /api/meanings/v2/palace/:name`: `{ items: [PalaceItem], meta: { responseSchema: "b3.meaning-response/2", requestedPalace: string } }`. A palace item is `{ title: string, text: string|null, meta: MeaningMeta }`; each requested palace/Thân overlay gets one item. Palace reference is not a star-in-palace interpretation.
- V1 `/api/meanings/star/:name` and `/api/meanings/palace/:name` remain behavior-compatible. The existing compatibility oracle and fixtures are not edited.
- HTTP 400: `{ error: string, code: "INVALID_NAME"|"INVALID_PALACE"|"INVALID_QUERY" }`; HTTP 500: `{ error: "Không thể tra cứu nội dung lúc này.", code: "MEANING_LOOKUP_FAILED" }`. Fixed bounded errors never echo raw names, SQL or stack traces. Existing shared malformed-URI handler remains authoritative (`INVALID_PATH`). Loading/error/retry are transport states, distinct from HTTP200 `UNAVAILABLE`.
- No-store responses. No request data persistence, new database schema, research imports or public research consumer.

## Star envelope

```json
{
  "text": "Unchanged existing legacy entry, without a generated palace prefix",
  "meta": {
    "responseSchema": "b3.meaning-response/2",
    "kind": "GENERAL_STAR_MEANING",
    "entryScope": "star_general",
    "requestedPalace": "TÀI BẠCH",
    "resolvedPalace": "Tài Bạch",
    "palaceSpecific": false,
    "verificationStatus": "legacy_unverified",
    "releaseChannel": "legacy_public_reference",
    "contentSchema": "b3.legacy-star-meanings/1",
    "contentVersion": 1,
    "contentOrigin": "legacy_application_seed",
    "expertVerified": false,
    "sourceReview": "not_executed"
  }
}
```

`MeaningMeta` has exactly the fields above. `responseSchema` identifies this new response contract; `contentSchema` and `contentVersion` come from validated versioned legacy content, never an assumed V2 content version. `requestedPalace` is the caller's NFC/trimmed/whitespace-normalized label (casing retained), or `null` for absent star query. `resolvedPalace` is the catalog canonical primary palace (including Thân for standalone overlay), or `null` when no palace requested.

| kind | entryScope | palaceSpecific | text |
| --- | --- | --- | --- |
| `PALACE_SPECIFIC_MEANING` | `star_in_palace` | true | Existing explicit star/palace entry only |
| `GENERAL_STAR_MEANING` | `star_general` | false | Existing default/basic meaning unchanged; **never** prepend `Tại cung X:` |
| `PALACE_REFERENCE_MEANING` | `palace_reference` | false | Existing palace core meaning; not personal interpretation |
| `UNAVAILABLE` | null | false | null |

For `UNAVAILABLE`, `verificationStatus`, `releaseChannel`, `contentSchema`, `contentVersion`, `contentOrigin`, `expertVerified`, `sourceReview` are all `null`: no metadata is assigned to a nonexistent entry. `requestedPalace`/`resolvedPalace` still describe valid request context. Known palace titles are catalog/legacy labels, not generated interpretation text.

For available data, metadata is read from the validated legacy file header. Versioned content may be attributed only when the selected SQLite entry exactly equals the matching versioned entry (same star/palace/scope). Unversioned/custom or stale DB text that cannot be tied to that entry is `UNAVAILABLE` in V2; V1 still serves it under its existing behavior. This prevents inventing content-version provenance. No DB write or reseed is performed by lookup.

## Normalization and validation

V2 names: NFC, trim and collapse whitespace; Unicode letters/marks/spaces only, plus one terminal recognized star brightness suffix `(M|V|Đ|B|H)` (case-insensitive) where applicable. Bound names/labels at 120 characters; reject control characters, lone surrogates, punctuation/path/markup syntax and unsupported parentheses. Resolve star aliases/canonical case via the existing star catalog; unknown syntactically valid star names are `UNAVAILABLE`. Do not remove Vietnamese diacritics or infer an ambiguous name.

Palace input: one catalog palace/Thân, or one function palace followed by `/ Thân`; case/NFC/whitespace variants accepted. Reject unknown palaces, duplicate/extra/reversed components and non-string/repeated query values. Star endpoint accepts only optional `palace` query; palace endpoint accepts no query keys. Unknown valid star names are not validation failures. Reuse catalog identity and shared legacy selection logic; do not apply stricter V2 normalization to V1.

## Reading states

Frontend consumes V2 for both star and palace lookup using contract-matching mocks. Validate envelope bounds and metadata combinations before rendering; malformed/mismatched/unexpected-verification responses are errors, never badges of approval. Do not fall back to V1 after a V2 error.

- General star: `Ý nghĩa chung của sao`; explain that selected chart palace is context only and no palace-specific entry exists. Do not frame text with `Tại cung ...`.
- Palace-specific: `Ý nghĩa sao tại cung [canonical palace]`, only for explicit `PALACE_SPECIFIC_MEANING`.
- Palace reference: `Thông tin tham khảo về cung`; retain combined function/Thân ordering and labels.
- Unavailable: concise empty state, no invented interpretation. Existing loading, retry, abort/race guards, native dialog keyboard/Escape/focus return and body scroll lock stay in place.
- Available legacy verification: `Nội dung tham khảo — chưa được xác minh nguồn độc lập`; never show a verified badge or research-derived replacement wording. Explain this is reference text, not a personalized prediction. Selected chart context remains distinguishable from supported content scope.

Reuse merged typography, spacing and color tokens and the existing dialog. No chart/global redesign, duplicate modal or new animation dependency.

## Verification and delivery

Backend unit/API tests cover general/specific/unavailable, all seeded major-star/palace pairs, exact text/header provenance, V1 compatibility, malformed/query/Unicode/alias/duplicate inputs and no research leakage. Frontend tests cover scope labels, unavailable/malformed responses, loading/retry/race/close-reopen/focus and combined palace details. Lead tests real HTTP→dialog integration and bounded mobile/keyboard rendering, reviews each side and integration, fixes confirmed issues, and records actual checks below. No formal Source Review or release change is part of this task.

## Sprint 3A implementation and integration receipts

Implemented against the frozen contract above, with independent backend/frontend ownership. V1 selection was extracted into a shared read-only helper; V1 formatting and its compatibility oracle remain unchanged. V2 maps catalog identity and verifies the selected SQLite text **and scope** against the matching versioned legacy entry before attaching its existing header metadata. Unsupported/custom/stale entries receive the V2 unavailable state without touching stored text.

The dialog retains the merged typography and uses the same modal implementation. Selected chart context is labeled separately from content scope. No V1 fallback occurs after an error. The current client deliberately accepts only the known legacy content schema/version 1 and unverified metadata; future schema/content transitions require an explicit reader update, not inferred approval.

### Executed checks

| Check | Actual outcome |
| --- | --- |
| Backend Node 22 `npm run test:ci` | PASS, unit/integration suites and coverage floors; 94.74% lines / 90.14% branches |
| Untouched `meaningRouteCompat.integration.test.mjs` | PASS, 2,079 responses compared with the existing V1 oracle |
| New V2 unit and HTTP tests | PASS: 228 seeded star/palace pairs plus palace references, Unicode/case/alias/brightness inputs, invalid queries, missing/custom/stale/malformed DB data, bounded failures and no lookup writes/reseeds |
| Frontend Node 22 `npm run test:ci` | PASS, 361 tests / 12 files; 30 focused meaning-dialog cases |
| Frontend lint / production build | PASS |
| Existing two Playwright meaning-dialog tests, adapted to V2 | PASS: actual native focus trap/Escape/return, retry, long mobile content and malformed response recovery |
| Lead real HTTP→frontend integration | PASS: general/specific/unavailable, combined palace/Thân, NFD Vietnamese input accepted by real API and client validator, close/reopen and mobile bounds at 320/390/768px |
| Live primary-star scope recount | 168 pairs: 29 `PALACE_SPECIFIC_MEANING`, 139 `GENERAL_STAR_MEANING`; no generated palace prefix in general responses |
| Research validator / frozen snapshot check | PASS, 1,857 frozen files, 187 records, 182 comparisons, zero problems and zero frozen additions/changes |
| Documentation tests/links and `git diff --check` | PASS |

Browser execution used installed Chromium 154 through a temporary config outside the repository, with isolated UI/API ports and a temporary seeded SQLite test database. No production data or tracked seed/schema file changed. Browser checks target native modal integration and viewport rendering; no large new E2E suite or dependency was added. The standard frontend suite includes unchanged numerology regressions, which passed; no numerology file was edited. Hosted Actions status has not been read.

### Focused reviews and fix

- Backend/security independent review: no confirmed findings. Verified strict validation, parameterized queries, exact scope/text provenance, unavailable null metadata, no-store errors, V1 compatibility and research/DB-write isolation. Reviewer executed the new V2 unit/HTTP tests and unchanged V1 oracle successfully.
- Frontend/accessibility independent review: no scope-label, metadata, cancellation or keyboard/mobile blockers. **FA-R1** identified old V1 routes/payloads in the existing browser mocks. Lead updated those mocks to the frozen V2 contract and reran both tests successfully. Reviewer also executed 30 component tests and checked real general/specific content and a 320px native modal.
- Lead integration review: inspected both sides against the frozen contract and actual responses, confirmed full requested label versus per-item resolved palace for combined requests, tested real NFD data with the client validator, and reviewed before/after screenshots. No remaining confirmed integration blocker. No source authenticity or historical correctness is claimed by this engineering review.

### Before/after

The reproducible UI sample is 15 June 1990, hour 8, gender 1, no name; these are engineering examples, not expert-verified charts.

- [Before: general text framed as palace-specific](quality/assets/meaning-v2/before-general-desktop.png)
- [After: explicitly general star reference](quality/assets/meaning-v2/after-general-desktop.png)
- [After: explicit palace entry](quality/assets/meaning-v2/after-specific-desktop.png)
- [After: mobile reading layout](quality/assets/meaning-v2/after-general-mobile.png)

### Limitations and preserved boundaries

This task changes scope presentation, not the reliability of legacy statements. Legacy wording remains unverified and may describe historical personal outcomes; no research replacement text, AI support classification, Source Review result or verified badge is published. General reference data is still general even when shown from a chart. Unversioned DB overrides are deliberately unavailable in V2 until versioned provenance can be established; V1 remains compatible.

No screen-reader software, axe audit, Safari/Firefox or physical-device session was run. Browser validation is bounded, not full WCAG certification. Research Wave 2/3/3.1, projections, release policy, source profiles, claims, formulas, placements, brightness/Tứ Hóa, SQLite schema/seed text and numerology are unchanged. No Sprint 3B work, merge or deployment is included.
