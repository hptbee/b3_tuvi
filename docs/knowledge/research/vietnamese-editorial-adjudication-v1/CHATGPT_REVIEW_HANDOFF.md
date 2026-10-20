# Final ChatGPT review handoff

This file is self-contained: it should be understandable without reading the worker files.

## 1. Commit and PR

| Item | Value |
| --- | --- |
| Branch | `claude/vietnamese-editorial-adjudication-v1` |
| Last commit before the Lead documents were written | `8614e31` |
| Final head SHA and PR URL | In the PR description |

This file is frozen inside the final commit, so it cannot contain that commit's own SHA. The compare link is: https://github.com/hptbee/b3_tuvi/compare/main...claude/vietnamese-editorial-adjudication-v1?expand=1

## 2. Baseline and changed files

**Baseline:** `origin/main` = `5188410` when the work started, which includes PRs #103 to #106.

Before the freeze, `origin/main` at `c32cac1` was merged in. It added PRs #107 to #109, Codex's PC-003 and PC-007 work. The merge was clean, and every test and check was re-run on the merged tree (see [VALIDATION.md](VALIDATION.md)).

**Changed:**
- The new packet `docs/knowledge/research/vietnamese-editorial-adjudication-v1/`, research only.
- `scripts/research/frozen-research-manifest.json`, append-only freeze entries.
- `backend/src/knowledge/editorial/vnEditorialRecommendation.js`, new, internal only, not imported by production code.
- `backend/test/vnEditorialRecommendation.test.mjs`, new.
- `backend/scripts/runTests.mjs`, one line.
- `docs/engineering/TEST_FIXTURES.md`, test classification.
- `docs/tuvi/TU_VI_SCHOOL_VARIANTS.md`, a note on which profile keys are wired.

**Untouched:**
- Codex areas: `backend/src/http/`, `backend/src/app.js`, the rate limiter, the API privacy and rate-limit tests.
- All tables and formulas, the time engine, the Sprint 3B contract, release policy and `RECORD_GRANTS`.

## 3. Top 10 domain decisions

1. **Keep `vn-tam-hop-default`** as the only calculating profile. Alternative schools are opt-in or research-only.
2. **Tứ Hóa:** keep the runtime table as `P-VN-EDITORIAL`, a labelled synthesis of T1 Tân Biên except 辛權 = 太陽. P-QING-QUANSHU, P-T1-TEXT-LAYER and P-MING-AI-READ stay separate profiles.
3. **Brightness:** M/V/Đ/B/H stays the only scale. 陷 and 閑宮 are source-labelled metadata. 閑宮-keyed operands stay blocked, and Q-BR-01.A is unresolved.
4. **R10:** position P, meaning the per-attribute class plus a non-gating entry flag. It is provisional and rewrites no status.
5. **Terminology:** canonical Vietnamese terms and conditional phrasing. Tiểu hạn and Lưu niên are distinct.
6. **Calendar:**
   - Tết is the natal boundary.
   - The Tý hour keeps the solar date. This is labelled as an engine convention pairing two witnesses, and it is unresolved.
   - The day-15 leap-month split is provisional.
   - A tuổi mụ helper, if ever built, requires `view.date`.
7. **TXV-03 天空:** use the frozen `tiankong_hour` record's runtimeName. No alias is added to `dia_khong`. An executable link would be a separate PR.
8. **Variants TXV-09, 11 and 25:** keep the engine (全書) readings as Vietnamese editorial choices. T1's divergent prints are recorded.
9. **Pilots:**
   - tuhoa_nham: a candidate spec exists but cannot be evaluated (no WS2 edition, no source-scoped operand).
   - NC-01: scope S-B, provisional.
   - Both keep c7 and c9 NOT_MET.
10. **Rights:** cite by id, locator and hash. Independent paraphrase is prepare-only. H1 is locator-only, and the V1 project wording is blocked.

## 4. Selected Vietnamese editorial recommendation

Keep the current engine and data as the Vietnamese default. Label the places where it is an editorial synthesis rather than a single source. Measured effect on users: **0 chart changes, 0 formula changes**.

## 5. Evidence references

- Decisions per backlog row: [DECISION_MATRIX.json](DECISION_MATRIX.json).
- Historical-reading index: [SOURCE_VARIANT_RESOLUTIONS.json](SOURCE_VARIANT_RESOLUTIONS.json).
- Locators and hashes: in each worker's `DECISIONS.json` and README receipt.
- Key witnesses:
  - Qing Wikisource 卷二 rev 1963110 (committed `qing-excerpts/`);
  - Ming NAJ transcriptions, which are AI-only;
  - the T1 2014 PDF (sha256 `941b1045…`), cited by locator only;
  - iztro.

## 6. Strongest counterarguments

- **辛權 = 太陽** goes against the only Vietnamese table witness. T1 2014 prints 天梁.
- **壬科 = 左輔** goes against both 全書 editions.
- **The Tý-hour default** pairs readings from two witnesses that no source states together.
- **Day-15 leap month:** no witness supports it.
- **The Vietnamese conventions** in general rest largely on T1 and web practice, not on one attested source table.

## 7. Existing behaviour affected

None in this PR. Characterization tests pin:
- the current combo_15 grade, which is **not** a transcription of 卷一 L663 and must not be cited as such;
- the profile-key wiring.

## 8. Tests and CI

- Backend `npm run test:ci` passes, and the coverage floor holds.
- Packet validator and tests, research CI, the freeze check and doc links: see [VALIDATION.md](VALIDATION.md).
- Hosted CI results are in the PR description. None was claimed before it completed.

## 9. Security and integrity review

Four independent Opus 5.5 reviewers (V1–V4) found 0 BLOCKER and 11 MAJOR, all fixed. The bounded follow-up found 2 more MAJOR in the Lead integration, also fixed.

**Caveat:** the reviewers are the same model family as the workers, so their agreement is not independent historical corroboration or expert certification.
- The leak scan found no protected prose.
- No frozen file was modified; only append-only freeze entries were added.
- No AI result is labelled as human review.
- No release gate was bypassed.

## 10. Unresolved risks

- Every Ming reading is AI-only. T1 was checked only in the 2014 file.
- The meaning of 閑宮, Lưu Hà, the leap-month day 15, the Tý-hour pair, the source of the combo_15 grade, and 6 textual variants stay unresolved.
- All agents are one model family, so their agreement is not corroboration.
- T1, V1 and H1 rights holders are UNKNOWN.

## 11. Changes recommended after independent review

These are separate PRs; see [INTERNAL_IMPLEMENTATION_PLAN.md](INTERNAL_IMPLEMENTATION_PLAN.md):
1. Reject Tuần/Triệt marker ids in the Sprint 3B contract (SP-01).
2. Relabel the brightness-table comment (SP-06).
3. Add the append-only re-pin addendum (SP-09).
4. Get the owner's decision on the combo_15 reading, then re-specify the grade (SP-02).
5. Make the policy decisions for the source-scoped Tứ Hóa operand, the NC-01 operands and the 天空 binding (SP-03, SP-04, SP-05).
6. Make the front-end terminology consistent (SP-07).
7. Rights notices and crop replacement (SP-10).
