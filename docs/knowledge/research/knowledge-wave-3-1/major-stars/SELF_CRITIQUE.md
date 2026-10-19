# Self-critique (Agent A, Wave 3.1)

## 1. Checks run, and fixes made

| # | Check | Result | Action |
| --- | --- | --- | --- |
| 1 | The Lead's input `scratchpad/w31/lead/under_compared_cells.txt` | It has 126 lines, all reading `undefined:undefined` | Re-derived the 126 cells from `KNOWLEDGE_RECORD_INDEX.json` `cells[]`: every one is CONTEXT_MAPPED. `counts.mjs` re-derives them and checks that every investigated cell is in the set (problems = []). |
| 2 | Legacy source path | `backend/src/scripts/migrate.js` was refactored in this checkout during the wave. It now only calls `src/db/legacyMeaningSeed.js`, and the texts are in `backend/src/data/meanings/legacy-stars.v1.json` (provenance: extracted from migrate.js blob c7d7f37). My first build cited migrate.js line numbers that no longer exist. | Every legacy quote is now located in the JSON by exact match, under the right star and key. For a LEGACY_DEFAULT_ONLY cell the build also checks that the star has no key for that palace. |
| 3 | Every exact quote (28 governing, 184 evidence rows, 28 legacy) | Each one is matched as a substring of the cited line, after NFC normalization. Chinese ≤ 40 characters and Vietnamese ≤ 25 words are enforced. All pass. One T1 quote keeps a Cyrillic "Т" (L5126 "Тhìn") because the text layer prints it. | — |
| 4 | Citation for 刑 = 擎羊 | I had cited PROFILE_COMPATIBILITY.md by an approximate line | Changed to W1 D:18 note (AI) and wave-3 `supporting/README.md:73`. |
| 5 | Consistency of the cell and spec labels | ENGINEERING_READY agrees between each cell and its spec. Every specId resolves. RUNTIME/PUBLIC are NO everywhere. SOURCE_VERIFIED is false everywhere. | — |
| 6 | Generic-to-palace transfer | 天相化廉貞之惡 (W2:219, 312) is generic prose. T1 reads Liêm + Tướng in Phu Thê adversely. | Kept out of CIS-A-25 as an explicit exclusion. |
| 7 | Health and gender claims | tat_ach:that_sat and the 七殺單居福德 女人 clause | No spec for Tật Ách. The female clause is excluded from CIS-A-22. Both are recorded as historical text only. |

## 2. Weak points that remain

- **AI-only Ming.** 48 of the 184 evidence rows are AI-only W1. Where a verdict leans on them (the 破軍/天同 grade rows, 夾/来, the 卷五 tail) it is marked HUMAN_REVIEW_REQUIRED.
- **AGREE with a dependent witness.** menh:liem_trinh is AGREE on the Ming (AI) and Qing copies. T1 there only quotes the same verses (T1_QUOTED_VERSE), so it adds no independent weight. The four AGREE cells rest on two families at most. The phu_the and tai_bach:vu_khuc agreements use T1-authored prose and are the strongest.
- **CONDITIONAL against CONFLICT is a rule, not a fact.** A brightness-driven flip is CONDITIONAL. A text claim of opposite polarity is CONFLICT. tai_bach:thai_am is CONFLICT only because T1 splits 機陰 at 寅/申 while W2 gives one reading. A reader who requires an explicit branch on both sides would call it CONDITIONAL.
- **"The Qing copies stop at 財福"** is true for WS3 (it ends with `</onlyinclude>`, so the Wikisource page may be transcluded) and for IZ3. Both are one family. This does not prove that no Qing print has the tail.
- **RESEARCH_COMPLETE = 28** means that each cell has an evidence-backed answer or an explicit unresolved state. It does not mean that the cell is settled.
- **T1 text layer.** HW31-A-06 and HW31-A-07 may be pypdf artefacts rather than printing errors. They need the page images.
- **Coverage.** 28 of 126 cells. Ming 卷四 palace frames remain untranscribed, so most non-Mệnh cells have no Ming witness at all.

## 3. Structural derivation used in the interpretations

This uses the standard placement with 子 = 0 and z = 紫微 branch: 天機 z−1, 太陽 z−3, 武曲 z−4, 天同 z−5, 廉貞 z+4; 天府 f = 4−z; 太陰 f+1, 貪狼 f+2, 巨門 f+3, 天相 f+4, 天梁 f+5, 七殺 f+6, 破軍 f+10.

A scratch script enumerated all 12 values of z. It confirms the following:

- 七殺, 破軍 and 貪狼 are always 4 branches apart, so they always form one 三合.
- 廉殺 同宮 occurs only at 丑/未.
- 太陰 at 寅 always has 天機.
- 太陽 at 申 always has 巨門.
- 貪狼 at 巳/亥 always has 廉貞.
- 武曲 at 巳/亥 always has 破軍.
- 七殺 at 卯/酉 always has 武曲.

This is researcher inference. The runtime engine was not run.
