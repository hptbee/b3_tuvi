# Self-critique (Agent A, Wave 3.1)

## 1. Checks run, and fixes made

| # | Check | Result | Action |
| --- | --- | --- | --- |
| 1 | The Lead's input `scratchpad/w31/lead/under_compared_cells.txt` | It has 126 lines, all reading `undefined:undefined` | Re-derived the 126 cells from `KNOWLEDGE_RECORD_INDEX.json` `cells[]`: every one is CONTEXT_MAPPED. `counts.mjs` re-derives them and checks that every investigated cell is in the set (problems = []). |
| 2 | Legacy source path | `backend/src/scripts/migrate.js` was refactored in this checkout during the wave. It now only calls `src/db/legacyMeaningSeed.js`, and the texts are in `backend/src/data/meanings/legacy-stars.v1.json` (provenance: extracted from migrate.js blob c7d7f37). My first build cited migrate.js line numbers that no longer exist. | Every legacy quote is now located in the JSON by exact match, under the right star and key. For a LEGACY_DEFAULT_ONLY cell the build also checks that the star has no key for that palace. |
| 3 | Every exact quote (28 governing, 196 evidence rows after CP4, 28 legacy; 252 rows, 240 unique) | Each one is matched as a substring of the cited line, after NFC normalization. Chinese ≤ 40 characters and Vietnamese ≤ 25 words are enforced. All pass. One T1 quote keeps a Cyrillic "Т" (L5126 "Тhìn") because the text layer prints it. | — |
| 4 | Citation for 刑 = 擎羊 | I had cited PROFILE_COMPATIBILITY.md by an approximate line | Changed to W1 D:18 note (AI) and wave-3 `supporting/README.md:73`. |
| 5 | Consistency of the cell and spec labels | ENGINEERING_READY agrees between each cell and its spec. Every specId resolves. RUNTIME/PUBLIC are NO everywhere. SOURCE_VERIFIED is false everywhere. | — |
| 6 | Generic-to-palace transfer | 天相化廉貞之惡 (W2:219, 312) is generic prose. T1 reads Liêm + Tướng in Phu Thê adversely. | Kept out of CIS-A-25 as an explicit exclusion. |
| 7 | Health and gender claims | tat_ach:that_sat and the 七殺單居福德 女人 clause | No spec for Tật Ách. The female clause is excluded from CIS-A-22. Both are recorded as historical text only. |

## 2. CP2: response to the independent critique (scratchpad/w31/critique_A.md)

All findings were accepted except one partial rejection (M5, CIS-A-25). The changes were applied to the scratch builders, and the packet was rebuilt with every quote re-verified.

| Finding | Response |
| --- | --- |
| B1 陷 clauses "inert" | **Accepted.** Rows added: W2:58 (七殺 辰亥 閑宮), W2:60 (武曲 申 閑宮), W2:349 (辰…陷地), WS1:342 (陷弱之宮), IZ3:99 (宮祿遷移七殺為陷), WS1:590 (武曲闲宫多手艺), T1 L2309 (nhàn cung). Every "inert" clause is now "held". The 辰 contradiction inside W2 is recorded. CIS-A-01 and CIS-A-03 are no longer ENGINEERING_READY. HW31-A-10 now asks for the referent, and CX31-A-01 is revised. |
| M1 W2:693 fatal branch | **Accepted.** Rows W2:693 and W2:700 (adverse with 羊陀火鈴空劫) added to thien_di:that_sat. The claim is restated as "the layers differ in required modifiers". WS3:515 is now CONTEXT, because only its note is 遷移-specific. |
| M2 no_boc:tham_lang | **Accepted.** WS1:311 added. The cell is reclassified CONDITIONAL (same family only, independentCorroboration = false). GENERIC_ONLY = 0. |
| M3 CIS-A-05 | **Accepted.** The W2 and WS3 tables are now separate profiles everywhere (knob text). The 陷而凶 clause applies only to the WS3 profile and is held for W2 and Ming. ENGINEERING_READY = no. |
| M4 CIS-A-04 triad | **Accepted.** The birth-year triad condition is added (WS3:458 note; E:32 note). The 太微賦 旺宮 clause is split out. ENGINEERING_READY = no until the note's scope is read. |
| M5 independence | **Accepted for the cells.** All 4 AGREE cells carry independentCorroboration = false, and T1 co-host prose that matches W2 is described as probably derived. WS1:352 is now VARIANT. CIS-A-26 is not ready (see m5). **Partly rejected for CIS-A-25:** the contract defines ENGINEERING_READY as "specified precisely enough to implement *if* authorized", which is a specification test, not a corroboration test. CIS-A-25 is now scoped to the W2 profile only and states that T1 adds no weight. (Superseded in CP4: set to not ready because of the open 加 knob.) |
| m1 天同 化忌 | **Accepted.** The claim is narrowed to "no 丁 year-stem referent"; 庚 and decadal/annual stems, and T1 L2225-2227, are noted. |
| m2 WS1:285, K:124 | **Accepted.** Now CONTEXT. |
| m3 rule breaks | **Accepted.** tai_bach:thai_am is now CONDITIONAL (brightness-driven). menh:vu_khuc is not ready (HW31-A-07 is listed as a blocker). |
| m4 貪汙 vs commerce | **Accepted.** These are different axes: VARIANT row, and the cell is CONDITIONAL. |
| m5 CIS-A-26 | **Accepted.** The 全書 廟 set is 辰戌丑未. T1 late-marriage advice is listed at Thìn Tuất, Dần Thân and Tý Ngọ, not keyed to 入廟. Not ready. |
| m6 祿位 | **Accepted.** WS1:50 is now CONTEXT, with the 祿位 = 官祿 reading marked as inference. |
| NIT 卷五 label | **Accepted.** The profile is renamed QUANSHU_TONGYUAN_VERSE (Ming 卷五 / Qing 卷三), and the texts say 同位垣 verse. |
| NIT CIS-A-04 Ming | **Accepted.** E:29 added. |
| NIT CIS-A-05 polarity | **Accepted.** 丁 → 困 is now a separate clause. |
| NIT T1:5976 | **Accepted.** Now VARIANT (a defect inside T1). |

## 2b. CP4 audit fixes

- The leftover "inert" wording in quan_loc:vu_khuc and phuc_duc:that_sat now reads "held".
- W2:546 (天同在戌化忌，丁生人遇吉) is added to menh:thien_dong. The Qing family carries both the 化忌 and the 為反背 readings.
- CIS-A-25 is set to ENGINEERING_READY = no. Its 加 knob is open, so under the contract's own definition it is not ready, and the CP2 partial rejection is withdrawn. 0 specs are ready.
- CIS-A-17 and its cell are now HUMAN_REVIEW_REQUIRED, because they wait on the 空亡 identity.
- The README now discloses which sources exist only in the session scratch area (111 rows).
- Quote count: the 239 unique quotes of the audit, plus the W2:546 row, make 240.

## 3. Weak points that remain

- **AI-only Ming.** 48 of the 196 evidence rows are AI-only W1. Where a verdict leans on them (the 破軍/天同 grade rows, 夾/来, the 卷五 tail) it is marked HUMAN_REVIEW_REQUIRED.
- **AGREE without independence.** No AGREE cell has independent corroboration: Ming and Qing are two editions of one work, and the T1 rows that match W2 look derived.
- **CONDITIONAL against CONFLICT is a rule, not a fact.** A brightness-driven flip is CONDITIONAL. A text claim of opposite polarity on the same axis is CONFLICT. CP2 applied this consistently (tai_bach:thai_am, quan_loc:vu_khuc).
- **"The Qing copies stop at 財福"** is true for WS3 (it ends with `</onlyinclude>`, so the Wikisource page may be transcluded) and for IZ3. Both are one family. This does not prove that no Qing print has the tail.
- **RESEARCH_COMPLETE = 28** means that each cell has an evidence-backed answer or an explicit unresolved state. It does not mean that the cell is settled.
- **T1 text layer.** HW31-A-06 and HW31-A-07 may be pypdf artefacts rather than printing errors. They need the page images.
- **Coverage.** 28 of 126 cells. Ming 卷四 palace frames remain untranscribed, so most non-Mệnh cells have no Ming witness at all.

## 4. Structural derivation used in the interpretations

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
