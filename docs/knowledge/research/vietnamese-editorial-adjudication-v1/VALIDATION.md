# Validation

The Lead ran these checks on Windows 11 with Node 22.23.2, from the repository root, on branch `claude/vietnamese-editorial-adjudication-v1`.

**Baseline.**
- Work started from `origin/main` = `5188410`.
- `origin/main` = `c32cac1` (PRs #107–#109, Codex's PC-003/PC-007) was merged in cleanly before the freeze.
- Every result below is from the merged tree.

**Order and limits.**
- This file was written **before** the final freeze, because frozen files are never edited.
- The research regression suites ran on a local trial freeze. That tree was identical to the final one except for this file and its manifest hashes, and the trial was reset before anything was pushed.
- The results of the simulated push and pull-request events, and of hosted CI, are in the pull request description.

**What a pass means.** A pass shows structural, provenance, status, licensing and regression integrity. It is not human or expert verification, not a MET Source Review gate, and not release.

## Results

| Check | Command | Result |
| --- | --- | --- |
| Packet validator, copyright guards on | `B3_T1_TEXT=… B3_V1_TEXT=… node docs/knowledge/research/vietnamese-editorial-adjudication-v1/validate-vn-editorial-adjudication.mjs` (external T1/V1 text layers, not committed) | PASSED (T1, V1) |
| Packet validator, guards off | the same command without the variables | PASSED |
| Validator tests | `node --test …/validate-vn-editorial-adjudication.test.mjs` | 7 pass, 0 fail |
| Integration files | `node …/build-integration.mjs --check` | reproduce |
| Worker self-checks | `node …/<worker>/counts.mjs` for the 11 workers that have one | all exit 0. Backend-dependent checks ran strictly (hashes match). |
| Backend suite | `cd backend && npm run test:ci` | exit 0. Coverage floor holds at lines 95.29, branches 90.99. `vnEditorialRecommendation.js`: 100% lines, 95.65% branches. |
| Editorial tests | `node backend/test/vnEditorialRecommendation.test.mjs` | pass |
| Research CI, base-anchored | `RESEARCH_CI_BASE=$(git rev-parse origin/main) node scripts/research/validate-research.mjs` | PASSED, problems 0. New packet validated. |
| Citation-remediation planner tests | `node --test scripts/research/citation-remediation/planner.test.mjs …/plan.integration.test.mjs` | 22 tests, 21 pass, 1 skipped, 0 fail |
| Doc links | `node scripts/check-doc-links.mjs` | PASSED (822 markdown files) |
| Whitespace | `git diff --check <merge-base> HEAD` | clean |
| Freeze, before the final freeze | `node scripts/research/freeze-research.mjs --check` | wouldAdd 96, changedExisting 0 |

### Research regression suites (local trial freeze)

Command: `node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs`

| Checkout | Result |
| --- | --- |
| LF, emulating hosted Linux (`core.autocrlf=false` via `GIT_CONFIG_*`) | **63 / 63 pass** |
| Windows default (`core.autocrlf=true`) | 62 / 63. Test 49 ("real base-anchored CLI rejects manifest-blessed in-place evidence…") fails. |

**Why test 49 fails on Windows.** Its temporary clone is checked out with CRLF line endings.
- Every packet validator then reports `CR line ending`: knowledge-wave-3, wave-3.1, source-reproducibility v1–v3, citation-readiness-v1, human-review-preparation-v1 and this packet.
- The local-only wave-2 check also reports a missing validator.

The same test passes with LF line endings. This is a Windows checkout artefact, not packet content.

## Scope

**Changed outside the packet:**
- `backend/src/knowledge/editorial/vnEditorialRecommendation.js` (new)
- `backend/test/vnEditorialRecommendation.test.mjs` (new)
- `backend/scripts/runTests.mjs` (one line)
- `docs/engineering/TEST_FIXTURES.md`
- `docs/tuvi/TU_VI_SCHOOL_VARIANTS.md`
- `scripts/research/frozen-research-manifest.json` (append-only, at the freeze)

**Not changed:**
- Codex areas: `backend/src/http/`, `app.js`, the rate limiter, the API tests.
- Tables and formulas, the time engine, the Sprint 3B contract, release policy and `RECORD_GRANTS`.
- Any existing frozen file. The V4 check found 446 of 446 match, apart from 2 pre-existing authorized overrides.

## Reviews

- **First round:** V1–V4 found 0 BLOCKER and 11 MAJOR, all fixed (see [reviews/](reviews/V1_CLASSICAL_TEXTUAL.md)).
- **Bounded follow-up (V4):** confirmed all 11 MAJORs fixed and spot-checked 20 minors (17 fixed, 3 partial and since fixed). It found 2 new MAJORs in the Lead integration:
  - **F01:** the copyright guard failed on its own packet.
  - **F02:** the baseline was stale after the merge.

  It also found 7 minors (F03–F09). All were fixed and re-run here:
  - **F01:** the allow-list was extended to names and terms, A6 reworded one phrase, and the guards-on run now passes.
  - **F02:** the post-merge baseline and re-runs are recorded here and in the handoff.
  - **F03:** the A8 rulings are included, and their states aligned.
  - **F04:** stale receipt hashes are noted, and A7's CONTRACT hash is corrected.
  - **F05:** the claim check now works per clause, and Han runs are elided from the generated indexes and checked.
  - **F06:** unverifiable actual effort is labelled UNKNOWN.
  - **F07:** the popularity wording is removed.
  - **F08:** the variants doc now states the 全書 readings.
  - **F09:** the same-family caveat is added.
- **Receipts that predate later edits.** Several worker README receipts record inputs that a later fix or the Lead's edit to `docs/tuvi/TU_VI_SCHOOL_VARIANTS.md` changed. Where that happened, each receipt says "read before the fix round" and gives the current hash.

## Not claimed

- **Hosted CI:** it had not run when this file was written.
- **H1:** H1 has no text layer, so H1 leakage was checked only indirectly.
- **Qing coverage:** Qing leakage checks cover only the WS1–WS3 wikitexts.
- **Verification:** no Ming reading and no T1 printing other than the 2014 file was verified by a human.
