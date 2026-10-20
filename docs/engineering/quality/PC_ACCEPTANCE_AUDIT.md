# PC acceptance audit: PC-001, PC-005, PC-006, PC-008

Audited 2026-10-20 against `main @ 669a4fb` (Windows 11, Node 22, `core.autocrlf=true`). The acceptance criteria come from [AUTODEV_MASTER_PLAN_V2.md §30](../../planning/AUTODEV_MASTER_PLAN_V2.md). The status being checked is [TUVI_ACTIVE_ROADMAP.md §6](../../planning/TUVI_ACTIVE_ROADMAP.md). Test selection follows the [testing policy](TEST_STRATEGY.md): backend and component tests only. No Playwright E2E was added or run.

The tests are new and independent of the PR tests:

- `backend/test/pcAcceptance.test.mjs` (node:test), registered as an integration test in `backend/scripts/runTests.mjs` and in `docs/engineering/TEST_FIXTURES.md`.
- `frontend/src/pcAcceptance.test.jsx` (Vitest + Testing Library). Its API fixtures come from the real backend calculator (`backend/src/numerology/calculate.js`), not from hand-written JSON.

A FAIL found by the audit was first recorded as a `todo` test. In this PR, both defects are fixed, and the todo tests are now real regression tests (§Resolution).

## Resolution in this PR (Lead)

The verdicts below the summary table describe `main @ 669a4fb`, before the fixes. This PR changes them as follows.

| PC | After this PR | What changed | Evidence (local; hosted CI is reported in the PR) |
| --- | --- | --- | --- |
| PC-001 | **PASS** | G1 fixed. `.gitattributes` now applies `docs/knowledge/research/** text=auto eol=lf`. The later `-text` lines still keep the 5 reviewed CRLF files verbatim (`git check-attr` shows `text: unset` for them). `git ls-files --eol` shows that every other research file is stored as LF, so no file is renormalised. | The G1 scope test passes (12/12 in `pcAcceptance.test.mjs`). The previously failing `validate-research.test.mjs` "real base-anchored CLI rejects manifest-blessed …" now passes in this Windows `core.autocrlf=true` checkout. |
| PC-005 | **PASS** | none | unchanged |
| PC-006 | **PASS** | D1 fixed: the footer links `/lien-he` ("Góp ý cho dự án", `App.jsx`). Mobile is now evidenced, and the build has been run. | The D1 test passes. The existing `frontend/e2e/landing.spec.js` (7/7, local Chromium) checks all four guide pages, `/lien-he` included, for no horizontal overflow at 320 and 390 px. `npm run lint`, `npm run test:ci` (383/383) and `npm run build` pass. Hosted CI runs browser E2E only when browser scope is selected. |
| PC-008 | **PASS** | none | unchanged |

**After PR #120 (2026-10-20).** The public app now answers every `/api/meanings/*` route with 403 `INTERPRETATION_WITHHELD`. The PC-008 tests therefore run the unchanged lookup router in an isolated harness, as `meaningRouteCompat.integration.test.mjs` does. A further test pins the public 403 boundary. PC-008 remains an engineering PASS for the lookup routes; those routes are not publicly reachable.

**Existing Windows clones.** The attribute affects new checkouts only. A clone made before this change keeps its CRLF research files, and `git status` still shows clean. To pick up LF bytes, re-checkout once, from a clean tree: `git rm --cached -r -q . && git reset --hard`.

**Limits.** These are engineering acceptance results. They are not source, expert or product-owner acceptance. PC-005's minor point is not fixed: the unavailable bridge text (`NumerologyAdvanced.jsx:179`) is generic.

## Verdict summary

| PC | Verdict | Decisive evidence |
| --- | --- | --- |
| PC-001 | **FAIL** on the scope objective. The written replay criterion passes. | On a forced CRLF clone, all 24 stored decisions keep their digests and replay through the real comparator. But 392 files in 9 LF-enforcing research packets get CR bytes, because no `eol=lf` rule covers them. The research CI job runs on ubuntu only. |
| PC-005 | **PASS** | With real calculator output for six names that have no vowels or no consonants, every name metric is either a number or "Chưa tính được" plus the reason. No `null`, `undefined` or `NaN` text appears. |
| PC-006 | **FAIL** (one criterion). Mobile is **INSUFFICIENT_EVIDENCE**. | The guidance, source links, calculator entry points and keyboard paths work. The issue-tracker page `/lien-he` has no in-app link, so it is unreachable by navigation. |
| PC-008 | **PASS** | Repeated `palace` gives 400 `{error, code:'INVALID_PALACE'}`. Literal percent names are echoed exactly. `%41` is not double-decoded. Aliases resolve. The user SQLite file is unchanged. |

> **Historical.** All sections from here to the end record the audit as run on `main @ 669a4fb`, before the G1 and D1 fixes. The "not fixed here", todo and pre-registration results below describe that state. The current results are in §Resolution.

## PC-001: LF knowledge bytes and Windows CI

Implementation: PR #39 (`4b6811e`) added `.gitattributes:2` (`docs/knowledge/**/*.txt text eol=lf`) and the ubuntu/windows matrix (`.github/workflows/ci.yml:22` docs, `:59` backend). Later commits added more packet rules.

How it was probed: the tests clone HEAD with `--shared --no-checkout` and force `core.autocrlf=true` and `core.eol=crlf`. They check out `.gitattributes` first, then `docs/knowledge`.

| # | Criterion | Test (`backend/test/pcAcceptance.test.mjs`) | Verdict |
| --- | --- | --- | --- |
| 1a | Control: the probe checkout really converts LF to CRLF | `PC-001 control …` (l.52) | PASS. `DECISION_REVALIDATION.md` gets CRLF. |
| 1b | Stored decision spans and prompts keep LF bytes and their recorded `sourceDigest` on a CRLF checkout | `PC-001: every stored decision span …` (l.59) | PASS. 24 of 24 match, byte-identical to the Git blob. |
| 1c | The original decisions replay through `verifyDecisionBinding`, and comparator semantics are unchanged | `PC-001: original stored decisions replay …` (l.76) | PASS. As a negative control, a CRLF-mutated span is rejected for `AI_ACCEPTED` decisions. The PR did not touch `backend/src`. |
| 2 | Full backend CI passes | Local `npm run test:ci` on Windows with CRLF | PASS locally (exit 0, coverage floor holds). Hosted ubuntu and windows runs could not be read: `gh` is not authenticated. |
| 3 | Document links pass | `node scripts/check-doc-links.mjs` | PASS for tracked files. The one current break is in an untracked file being written concurrently. |
| 4 | Scope: "preserve exact LF knowledge text on all checkouts" | `PC-001 scope: LF-enforcing research packets …` (l.128, **todo**) | **FAIL**. See the gap below. |

Gap G1 (current state, not fixed here). Nine packets have validators that reject any CR byte, for example `docs/knowledge/research/citation-readiness-v1/validate-citation-readiness.mjs:33` and `human-review-preparation-v1/validate-human-review-preparation.mjs:46`. These packets have no `eol=lf` attribute. On a `core.autocrlf=true` checkout, 392 of their files contain CR bytes. This is why `scripts/research/validate-research.test.mjs:347` ("real base-anchored CLI rejects …") fails locally with `FAIL CR line ending: …`. The research CI job is `runs-on: ubuntu-latest` only (`ci.yml:37`), so hosted CI never sees the failure.

The packets were added after PC-001 merged: for example, `citation-readiness-v1` arrived on 2026-10-19 and PC-001 merged on 2026-10-14. So PC-001 met its written replay criterion when it merged. However, it did not make LF preservation durable for all knowledge text, and Windows research checks are not covered.

The decision on the question raised: this is a PC-001 scope gap. It is not a stored-decision replay defect. Two fixes are possible, and neither is applied here:

- add an LF rule for `docs/knowledge/research/**` (excluding the paths explicitly marked `-text`), or
- run the research job on windows-latest.

## PC-005: explicit availability of name metrics

Implementation: PR #46 (`a7d435f`). The files are `frontend/src/numerology/metricAvailability.js`, `NumerologyPage.jsx:32,230`, and `NumerologyAdvanced.jsx:179,187`.

The probe uses the real backend `calculateNumerology` as the fetch responder, with these names:

- no vowels: `LY`, `BCD`, `Y Ý`, `MRS`
- no consonants: `AE`, `Ê Ô`

It checks the reason text by topic ("nguyên âm" or "phụ âm"). It does not reuse the UI's own message table.

| # | Criterion | Test (`frontend/src/pcAcceptance.test.jsx`) | Verdict |
| --- | --- | --- | --- |
| 1 | Overview cards show the value or "Chưa tính được" plus the reason, never blank | `PC-005 … name %s (%s) via the real calculator` (l.37, 6 cases) | PASS |
| 2 | Each metric section explains the reason and has no number `status` output | same | PASS |
| 3 | The relationship sections name the missing metric with its reason. Every bullet is non-empty, and the unavailable bridge says "cần đủ hai số" | same | PASS |
| 4 | No `null`, `undefined` or `NaN` anywhere on the rendered report | same | PASS |
| 5 | API-fixture UI tests pass | same, plus the existing `NumerologyPage.test.jsx` | PASS |

Note: the unavailable bridge text (`NumerologyAdvanced.jsx:179`) is generic: "Cầu này cần đủ hai số đã tính." It does not name which bridge or why. The availability is explicit, which meets the criterion, but it is less specific than the metric cards.

## PC-006: guidance destinations

Implementation: PR #45 (`683cf79`). The files are `frontend/src/pages/Pages.jsx` and `Pages.css`, with routes at `frontend/src/App.jsx:196`.

| # | Criterion | Test (`frontend/src/pcAcceptance.test.jsx`) | Verdict |
| --- | --- | --- | --- |
| 1 | The four destinations render usable guidance inside the real `App` shell, with one h1 and substantive cards, and none falls back to the "not found" page | `%s renders usable guidance …` (l.99) | PASS |
| 2 | Every internal link on these pages is reached with Tab and activated with Enter, and lands on a real route. `/la-so` and `/than-so-hoc` open working forms | `every internal link … (keyboard)` (l.110) | PASS |
| 3 | A calculator entry point from guidance computes a real report | `a numerology calculator entry point …` (l.140) | PASS |
| 4 | Source links are real https links that open safely. The hosts are HKO and World Numerology. A manual `curl -L` check on 2026-10-20 returned HTTP 200 for all 5 sources and for the issues page | `external source and feedback links …` (l.153) | PASS |
| 5 | Feedback goes to the repository issue tracker, which matches `git remote get-url origin` = `hptbee/b3_tuvi`. No `mailto:` link or email text appears | same | PASS |
| 6 | The source and status wording matches the actual evidence: profile `pythagorean-vn-v1 1.2.0`, Y is a consonant, `all-date-digits`, 33 and challenge 0 withheld, readings are `original_editorial` | `guidance wording matches …` (l.214) | PASS for numerology statements. The Tử Vi statement "no approved public prose" was not machine-checked. |
| 7a | Keyboard: the skip link and header nav are reachable, and Enter navigates | `the skip link and header navigation …` (l.176) | PASS |
| 7b | Navigation reaches every destination | `… reachable by in-app navigation from the home page` (l.204) passes for `/kien-thuc`, `/tai-lieu`, `/luan-giai`. `it.todo` (l.212) covers `/lien-he` | **FAIL** for `/lien-he` |
| 7c | Mobile navigation and layout | none (jsdom has no layout) | **INSUFFICIENT_EVIDENCE**. `Pages.css` and `App.css:147-162` have narrow-width rules, and the existing `frontend/e2e/landing.spec.js` checks 320/390 px overflow. This audit did not run it. |
| 8 | Build passes | not run in this audit | INSUFFICIENT_EVIDENCE |

Defect D1: `/lien-he` is routed (`App.jsx:196`), but `frontend/src` has no link to it. The header nav (`App.jsx:184-189`) lists Tử Vi, Thần Số Học, Kiến thức and Tài liệu only, and no footer, landing or guide page links to it. The page has been orphaned since the landing redesign (`cd17cc2`), and PR #45 did not add an entry.

To reproduce: `grep -rn "lien-he" frontend/src --include=*.jsx` returns only the route and tests.

## PC-008: meaning query and route-parameter decoding

Implementation: PR #44 (`b7a9679`). In `backend/src/routes/meaningRoutes.js`, line 51 adds the scalar `palace` check, and lines 54 and 84 use `req.params.name` without a second `decodeURIComponent`. The v2 check is `meaningV2.js` `validateMeaningQuery`.

The harness uses the `httpApi.test.mjs` pattern: `SQLITE_PATH` points to a temp file, seeded rows, and a real `listen(0)`.

| # | Criterion | Test (`backend/test/pcAcceptance.test.mjs`) | Verdict |
| --- | --- | --- | --- |
| 1 | Repeated `palace` values on the legacy star route return 400 JSON, exactly `{error, code:'INVALID_PALACE'}`, with no stack. Six variants were tried, including empty, triple and unknown-star | `repeated palace query on the legacy star route …` (l.180) | PASS |
| 1b | The same on the v2 star route, with `no-store` | l.200 | PASS |
| 1c | Bracket keys (`palace[]`) do not crash | l.207 | PASS. The default simple query parser treats them as different keys. |
| 2 | Literal names `%`, `100%`, `%E0%A4`, `%%`, `%zz`, `50%25`, `%C3` work on the star, palace, star-with-palace-query and v2 routes. None throws, and each name is echoed exactly | l.215 | PASS |
| 2b | Single decoding: `Sao %41` resolves to its own row, not `Sao A` | l.238 | PASS |
| 2c | Raw malformed escapes in the path give a sanitized 4xx JSON response | l.249 | PASS |
| 3 | Vietnamese names and aliases resolve: `Mệnh`, `MỆNH`, `mệnh / Thân`, `Tử Vi (M)`, `PHỤ MẪU`, `phụ mẫu`, the dual palace, and the v2 alias | l.258 | PASS |
| 4 | No user SQLite writes: the DB path is the temp file, the horoscope count is unchanged, and the `backend/data/tuvi.sqlite{,-wal}` size and mtime are unchanged | l.281 | PASS |

## Commands and results

| Command | Result |
| --- | --- |
| `cd backend && node --test test/pcAcceptance.test.mjs` | 12 tests: 11 pass, 0 fail, 1 todo (the G1 failure, reported as todo) |
| `cd frontend && npx vitest run src/pcAcceptance.test.jsx` | 17 tests: 16 pass, 1 todo (D1) |
| `cd frontend && npx eslint src/pcAcceptance.test.jsx` | clean |
| `node scripts/check-doc-links.mjs` | This audit doc adds no broken links. The run reports 1 broken link in `docs/planning/OD_CHART_DECISION_RECORD.md`, an untracked file another worker is writing at the same time. |
| `cd backend && npm run test:ci` (with `pcAcceptance.test.mjs` set aside) | exit 0; coverage floor holds (lines 95.29, branches 90.97) |
| `cd backend && npm run test:ci` (with the file present) | exit 1. `fixtureClasses.test.mjs:9` requires every test file to be listed once in `docs/engineering/TEST_FIXTURES.md`. Registration in that file and in `runTests.mjs` is left to the Lead. |
