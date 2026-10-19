# Supporting scratch audit (Agent E, HWSR-09)

Research verification only. This directory inventories every scratch-dependent quotation, cell set and locator claim in the frozen Wave 3 supporting packet (`docs/knowledge/research/knowledge-wave-3/supporting/`). Its README:17 already discloses that the packet's evidence paths include Qing WS1/WS2/WS3 and the T1/V1/H1 text copies in the session scratch area. Nothing in the packet, the projection adapters or `backend/` was changed.

**Reference axis.** Every row carries `referenceAxis: REPO_COPY`: its state is measured against repository copies. MISSING_SOURCE means "no repo copy", not "no source". 166 of the 167 excerpts are present on their cited lines in the session scratch, and the 167th is in its cited grid cell.

A text match here means only that the text can be reproduced. It is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. No row is `SOURCE_VERIFIED`.

## Files

| File | Content |
| --- | --- |
| [SUPPORTING_SCRATCH_ROWS.json](SUPPORTING_SCRATCH_ROWS.json) | 274 rows, one per line under `rows`. Header: scope, state vocabulary, normalisation, character-pair classes, scratch sources with their sha256, the repo copies and the cross-edition repo witnesses with their sha256, exclusions, and the stored `counts` |
| [counts.mjs](counts.mjs) | Read-only recount. It recomputes `counts` from the rows. It re-walks the frozen packet and checks that every scratch source object has a row with the same quote or cell hash. It re-hashes the repo copies. It re-finds the recorded repo match for 31 of the 52 EXACT/SCRIPT_VARIANT rows, namely the quotations of 6 or more core characters; it does not re-derive the 7 cell sets, 11 prose locators or 3 short quotations, whose targets are scratch lines. It also checks that no T1/V1/H1 run of 16 or more characters occurs in this directory. With `B3_SCRATCH=<scratch root>` it also re-hashes the scratch sources and re-finds each excerpt on its cited scratch lines. It exits 1 on any disagreement |

## What a row records

- **Row ID.**
  - `SEM|BRI|TUH|PRF|COV:<JSON path>` for a source object.
  - The same path with `#<locator>` appended for a locator written in a note, rule or consequence string.
  - `<file>.md:L<n>#<locator>` for a Markdown locator that no JSON row cites.
- **Identity.** The star (`id`, zh, vi, runtime name), and the relation, placement profile, Tứ Hóa stem, knob or brightness row.
- **Source.** The witness, its family and its source registry ID. The edition and sha256 are in the header under `sources`.
- **Locator.** The cited locator and the parsed line ranges and pages.
- **Scratch dependency.** The path, file sha256, whether it matches the V1 registry, whether the excerpt was found on the cited lines, the cited-lines sha256, and the PDF page for T1/V1. Cell sets also get a re-check against the scratch text.
- **Quote hash.** sha256 of the NFC excerpt, with its length. T1, V1 and H1 text is withheld: only the hash and length are kept, and a cell set keeps only its hash.
- **Repo reproducibility.**
  - The state, with the repo `path` and `lines`, and the differing character pairs and their classes.
  - `crossEditionRepoWitness`: the Ming print as transcribed by AI in the repo. It is a different edition, never a copy, and never changes the state.
  - `relayedInRepoResearchFiles`: other repo files that carry the same literal string. These are relays, not sources.
- **School or profile relevance.** The profile, plus the parent object's `witnessScope`, `witnessBasis` and `runtimeMatch`.
- **Witness independence.** The sibling witnesses and families cited for the same claim, and a scope note.
- **Known conflicts** (tagged) and the **next action**.

## Counts (from counts.mjs)

The packet has 218 source objects that depend on scratch (167 quotations and 51 cell sets). All 218 are anchored by hash. There are 274 rows in all:

| Kind | Rows | EXACT | SCRIPT_VARIANT | MATERIAL_TEXT_DIFFERENCE | MISSING_SOURCE |
| --- | --- | --- | --- | --- | --- |
| QUOTE | 167 | 5 | 29 | 0 | 132 |
| CELL_SET | 51 | 1 | 6 | 0 | 44 |
| PROSE_LOCATOR | 48 | 0 | 11 | 1 | 36 |
| MD_ONLY_LOCATOR | 8 | 0 | 0 | 0 | 8 |
| **Total** | **274** | **6** | **46** | **1** | **220** |

One further QUOTE row (WS3:546) is `HUMAN_REVIEW_REQUIRED`. Its only non-script pair, 迭>叠, is a `DISPUTED_PAIR` by the Lead's ruling (see Other findings 3).

| Witness (scratch file) | Rows | EXACT | SCRIPT_VARIANT | MATERIAL | MISSING | Repo copy used |
| --- | --- | --- | --- | --- | --- | --- |
| WS2 (Qing 卷二, incl. WQC charts) | 96 | 0 | 3 | 0 | 93 | WS2 annual-stars zh-hant excerpt (no revision pin) |
| WS3 (Qing 卷三) | 40 | 2 | 37 | 0 (+1 HUMAN_REVIEW_REQUIRED) | 0 | IZ3 `derived-juan3.txt` |
| WS1 (Qing 卷一) | 40 | 2 | 6 | 1 | 31 | iztro Q&A excerpts |
| T1 (Tân Biên) | 84 | 2 | 0 | 0 | 82 | canonical span `passages/loc-ma-giao-tri/span.txt` |
| V1 (Vũ Tài Lục) | 12 | 0 | 0 | 0 | 12 | none (copyright) |
| H1 (Hàm Số) | 2 | 0 | 0 | 0 | 2 | none (copyright) |

**By file:**

| File | Rows |
| --- | --- |
| SUPPORTING_STAR_SEMANTICS | 133 |
| BRIGHTNESS_PROVENANCE | 63 |
| PROFILE_COMPATIBILITY | 33 |
| TU_HOA_VARIANT_MATRIX | 27 |
| coverage example | 10 |
| Markdown | 8 |

**Scratch checks.**

- All six scratch sources exist.
- WS1, WS2, WS3 and T1 match their V1 registry sha256. The T1 copy is the CP0-regenerated text layer, byte-identical to `vn/tb/tb_pypdf.txt`.
- The V1 and H1 text layers have no registry entry. Their containers are recorded in the repo: the V1 PDF `38ca2325…` and the H1 HTML `341752de…`.
- **Quotations:** 166 of 167 are found on their cited lines. The remaining one (`忌星得地`) is found in its cited grid cell, WS2 L502–506, read as vertical columns. None is missing.
- **Page markers:** where T1/V1 give a page, the pypdf marker agrees in all 71 cases.
- **Page-only locators:** 7 cite a page with no line.

**Cell re-checks against the scratch text:**

| Result | Cell sets |
| --- | --- |
| Re-derived, match | 9 |
| Branch/grade tokens found | 22 |
| Chinese grade terms found | 9 |
| Grid-cell text present | 4 |
| Found, but out of order (phú verse) | 2 |
| Not all found | 5 (see "Residual cell differences") |

The 9 re-derived sets are the five WQC sets rebuilt from the WS2 十二宮廟旺 table and the four T1/V1 反背 sets. The 4 grid-cell sets come from the WS2 禄权科忌图.

**Same family vs independent.** Of the 167 quotations:

- 97 have only one family in their own source list;
- 23 cite the Ming print (AI) and the Qing family, which are two editions of one work and not independent readings;
- 27 sit beside a different profile (T1, iztro or runtime), which is not corroboration of one text.

22 rows carry the exact scope `QING_WS2_ONLY` (20 WS2, 2 T1); see finding 2.

**Cross-edition Ming text in the repo.** 71 rows have one: 8 EXACT, 45 SCRIPT_VARIANT and 18 MATERIAL_TEXT_DIFFERENCE. All of it is AI-read.

## Findings on the requested points

### 1. 天空 vs 地空 (`tiankong_hour` vs `tiankong_year`)

30 rows are tagged TIANKONG_IDENTITY:

| Witness | Rows | State |
| --- | --- | --- |
| WS2 | 11 | MISSING_SOURCE |
| WS1 | 2 | MISSING_SOURCE |
| T1 | 9 | MISSING_SOURCE |
| V1 | 2 | MISSING_SOURCE |
| WS3 | 6 | SCRIPT_VARIANT via IZ3 |

**The hour-star rows (`tiankong_hour`).**

- The Qing placement verse 天空地劫訣 (WS2 L86–90) has **no Qing copy in the repo**.
- In the repo, the 全書 claim "天空 = the hour star" therefore rests on:
  - the Ming 卷三 AI transcription (`w1_juan3_K.txt:60–63`; WS2 L88 vs K:61 differ only by 逆向/逆回, which is recorded as MATERIAL);
  - the W2 卷二 entry (地空 heading with 天空 inside, W2:505–511);
  - the modern iztro verse (IZM 2504).
- The T1 hour-star placement (L308–309) is hash only.

**The year-star rows (`tiankong_year`).**

- The T1 placement rule (L525) and every T1 relation (L1271, L1280, L1761–1762, L4445–4446) are MISSING_SOURCE.
- The V1 alias row (L2348) is MISSING_SOURCE.
- The V1 p.16 claim ("全書 has Thiên Không + Địa Kiếp") is a page-only locator.

So the identity split stays as Wave 3 stated it. Its Qing half can now be reproduced from the repo only through W2 and IZ3. **Next:** retain a bounded public-domain excerpt of WS2 L86–90 under oldid 1963110, which Agent D has re-observed byte-identical; plus HW3-B-02 and HW3-B-09.

### 2. Placement sources (WS2 L36–219)

83 rows cite lines inside the chapter. Of these, 80 are MISSING_SOURCE and 3 are SCRIPT_VARIANT (L141, L153 and L217). The 3 match only the unpinned zh-hant excerpt `fortune/ziwei-quanshu-juan2-annual-stars.txt`.

Line by line, the chapter has 90 lines of at least 6 core characters:

| Lines | Count | Where they reproduce |
| --- | --- | --- |
| Same-family repo copy | 17 | 5 in the annual-stars excerpt; 3 in the limits excerpt; 9 are WS2 L197–215 (安命金鎖鐵蛇關 and 定十二宮弱強), carried by W2 L50–60 |
| Textual difference | 1 | WS2 L199 月上起时 vs W2 日上起時 |
| No copy | 72 | — |

Every star-placement verse (昌曲, 輔弼, 魁鉞, 天馬, 祿存, 羊陀, 火鈴, 四化, 天空地劫, 傷使, the 博士 ring and later) is among the 72 lines with no same-family repo copy. The iztro doc `fortune/modern-minor/review-context.txt` (IZM) carries zh-hant renderings of WS2 L74 (火鈴) and L155 (解神). This audit does not count IZM as a copy: it is a modern doc page, not a pinned 全書 transcription. The rows affected are `SEM:$.stars[11]` (L74), `PRF:$.knobs[6]` and `PRF:$.knobs[16]`.

**Ming cross-edition text** exists for 44 of the 83 rows: `w1_juan3_K.txt` 27, Wave 3.1 `w1_frames_75_76R_B.txt` 13, `temporal/w1_juan3_f79_C.txt` 4. The comparison recovers the Wave 3.1 differences automatically:

- 丙丁 猪狗 vs 猪鷄;
- 六辛 虎马 vs 馬虎;
- 逆至正月 vs 生月;
- WS2 寅午**戍** (a Qing typo for 戌);
- WS2 壬癸**免**蛇 (a Qing typo for 兔);
- 居亥 vs 在亥.

**Scope labels after Wave 3.1.** 22 rows carry the exact scope `QING_WS2_ONLY`: 20 WS2 rows and 2 T1 rows. Two more carry a qualified form, "QING_WS2_ONLY (Ming agrees on part …)", and are not counted below: 祿存 `SEM:$.stars[6]` (frames 75–76R, MATERIAL) and 天傷 `SEM:$.stars[25]` (none). **11 of the 22 now have Ming AI text in the repo, 9 of them via frames 75–76R.** The packet is frozen, so the labels stay as written; the Lead or Agent F should record the change.

| Row | Locator | Ming cross-edition |
| --- | --- | --- |
| SEM:$.stars[0].placement[0].sources[0] 左輔 | WS2 L46 | frames 75–76R:26 MATERIAL |
| SEM:$.stars[1].placement[0].sources[0] 右弼 | WS2 L46 | frames 75–76R:26 SCRIPT_VARIANT |
| SEM:$.stars[2].placement[0].sources[0] 文昌 | WS2 L38 | frames 75–76R:17 SCRIPT_VARIANT |
| SEM:$.stars[4].placement[0].sources[0] 天魁 | WS2 L52 | frames 75–76R:32–33 MATERIAL |
| SEM:$.stars[7].placement[0].sources[0] 天馬 | WS2 L58 | frames 75–76R:38–39 MATERIAL |
| PRF:$.knobs[0].sources[0] | WS2 L38 | frames 75–76R:17 SCRIPT_VARIANT |
| PRF:$.knobs[1].sources[0] | WS2 L46 | frames 75–76R:26 SCRIPT_VARIANT |
| PRF:$.knobs[2].sources[0] | WS2 L52 | frames 75–76R:32 EXACT |
| PRF:$.knobs[4].sources[0] | WS2 L52 | frames 75–76R:32 MATERIAL |
| SEM:$.stars[11].placement[0].sources[0] 鈴星 (火鈴) | WS2 L74 | w1_juan3_K.txt:49 EXACT (predates Wave 3.1) |
| SEM:$.stars[26].placement[0].sources[0] 天使 | WS2 L96 | w1_juan3_K.txt:67 SCRIPT_VARIANT (predates Wave 3.1) |
| SEM:$.stars[3].placement[0].sources[0] 文曲 | WS2 L38 | none |
| SEM:$.stars[22].placement[0].sources[0] 天刑 | WS2 L109 | none |
| SEM:$.stars[23].placement[0].sources[0] 大耗 | WS2 L102 | none |
| SEM:$.stars[24].placement[0].sources[0] 小耗 | WS2 L100 | none |
| SEM:$.stars[27].placement[0].sources[0] 龍池 | WS2 L120 | none |
| SEM:$.stars[28].placement[0].sources[0] 鳳閣 | WS2 L120 | none |
| PRF:$.knobs[2].sources[1] | T1 L356 | none (T1 row) |
| PRF:$.knobs[13].sources[0] 長生 ring | WS2 L130 | none |
| PRF:$.knobs[13].sources[1] | T1 L296 | none (T1 row) |
| PRF:$.knobs[14].sources[0] 博士 ring | WS2 L102 | none |
| PRF:$.knobs[15].sources[0] 台輔/封誥 | WS2 L128 | none |

### 3. Brightness conflicts

20 rows carry BRIGHTNESS_CONFLICT tags. None of their scratch cell sets is in a repo copy, except the two WS3 lines, which reproduce via IZ3:

- the WQC 十二宮 chart and 禄权科忌图 (WS2 L489–565);
- WS1 L360–371;
- T1, V1 and H1.

From scratch, every WQC cell set the packet uses is reproduced exactly from the WS2 table or grid. That covers 文昌, 文曲 and 祿存, the 化 rows, and the 太陽/太陰 sets.

The packet's 太陰 `nonPositive` set counts 利益 as non-positive (申). Its prose list in the L2 finding names only 平和/不得地/落陷.

The 14-major runtime = T1 claim (14 rows, T1 L1027–1214): the branch and grade tokens were found for all 14 stars. They stay hash-only (MISSING_SOURCE).

### 4. Tứ Hóa 庚, 辛, 壬

| Stem | Qing (WS2) | T1 | Ming cross-edition (K:54) |
| --- | --- | --- | --- |
| 庚 | WS2 L80: MISSING_SOURCE | L444: MISSING_SOURCE | No alignment, because K:54 has the conflicting 日武同相 (HW-01) |
| 辛 | WS2 L80: MISSING_SOURCE | L445: MISSING_SOURCE | SCRIPT_VARIANT |
| 壬 | WS2 L82: MISSING_SOURCE | L446: MISSING_SOURCE | EXACT |

- **庚:** the weak indirect WS1:286 flag is SCRIPT_VARIANT via the iztro Q&A.
- **辛:** in the repo, the Qing and Ming agreement on 太陽權 rests on the Ming AI reading alone.
- **壬:** the repo holds the Ming 府 reading (AI). The Qing 府 reading is in scratch only.

The 四化訣 verse (WS2 L76–84) has no repo copy, which matches the V1 registry note.

### 5. Same-family vs independent witnesses

**IZ3, W2, the iztro Q&A and the zh-hant WS2 excerpts are one digital family with WS1/WS2/WS3.** The V1 finding EC-02 (幅德, a slip that WS3 and IZ3 share) shows this.

The 46 SCRIPT_VARIANT and 6 EXACT rows are reproducibility, not corroboration.

**The T1 rows** split by type:

| Type | Rows |
| --- | --- |
| Quotations | 54 |
| Cell sets | 21 |
| Prose locators | 5 |
| Markdown locators | 4 |

H1 relays T1 for the 14 majors.

**V1 is a dependent translation.** It agrees with T1 or the Qing family through its source, not independently.

## Other findings

1. **T1 is not wholly absent from the repo.** Two rows quote T1 L1347 (Lộc Mã giao trì, p.42):
   - `SEM:$.stars[7].relations[1].sources[0]`;
   - `PRF:$.knobs[22].sources[1]`.

   They are EXACT against the canonical retained span `docs/knowledge/passages/loc-ma-giao-tri/span.txt`, line 1. The span is registered in `combination-passages.json` (claim-loc-ma-giao-tri, pdfPage 42, PDF sha256 941b1045…).

   The V1 registry says T1 has no in-repo copies. That is true of the book. The repo does hold 24 canonical T1 spans (all listed in `repoCopies`), and only this one matches any row here. **Agents B/C should know.**
2. **The frozen packet itself contains copyrighted text.** This is a finding for an owner decision. No frozen file was edited.
   - The packet JSON has 55 T1/V1 `excerpt` occurrences, 48 of them distinct. All 55 exceed 15 NFC code points; 50 still do once spaces and punctuation are removed.
   - The packet's Markdown relays the same text: 61 hits of a 16-character excerpt prefix across 4 files (BRIGHTNESS_PROVENANCE.md, PROFILE_COMPATIBILITY.md, SUPPORTING_STAR_SEMANTICS.md, TU_HOA_VARIANT_MATRIX.md).
   - Wave 2 also relays T1/V1 text: `knowledge-wave-2/SUPPORTING_STAR_INVENTORY.json` (11 distinct excerpts) and `OPERAND_TERMINOLOGY_COLLATION.json` / `.md` (3 each).
   - The V2 rule (no T1 passage over 15 characters) did not exist when the packet was frozen. This directory withholds all of the text, and labels that repeat it are replaced by a hash.
3. **Differences between scratch and repo copies:**
   - WS3:546 歲迭羊陀 vs IZ3 歲叠羊陀. 迭 ("alternate") and 叠 ("pile up") are different words, and Agent D treats the pair as script. By the Lead's ruling the pair is `DISPUTED_PAIR`: it is classed neither SCRIPT nor MATERIAL, and the row's state is HUMAN_REVIEW_REQUIRED. The Ming E:136 (AI) reads 迭 like WS3.
   - WS1:385 希夷先生**答**曰 vs iztro 希夷先生曰 (frame wording only): MATERIAL_TEXT_DIFFERENCE, HUMAN_REVIEW_REQUIRED.
4. **Residual cell differences**, each explained in the row's `auditNote`:
   - T1 L1358 and V1 L2128–2129: the cited range is one line short (the values sit on L1359 and L2130);
   - H1 prints "Hàm Địa", which the packet reads as hãm;
   - V1 L2093 has no grade word, so "tốt (verse)" is a gloss;
   - in the WS1_TEXT row, 無用 comes from the Ming note W1-G, not from WS1 L593.
5. **76 rows have the same literal string in other repo research files.** These are mostly wave-2 relays. They are not sources.

## Limits

- **States come from an automatic alignment.** The method:
  - NFC, with punctuation and wiki markup removed;
  - semi-global edit alignment;
  - a match needs an edit cost of 20% of the target or less;
  - targets under 6 characters fall back to the cited scratch line.

  A different threshold could move a borderline row between MATERIAL and MISSING. The full-line target fallback finds only same-line text.
- **Pair classes (`pairClasses`) are AI judgements.** 戍>戌, 免>兔 and 狗>鷄 are classed TEXTUAL; 迭>叠 is DISPUTED_PAIR. The scripts treat over-conversions (丑>醜, 斗>鬥, 咸>鹹) and variant forms as SCRIPT.
- **Prose coverage.** Prose claims without a line or page locator (for example "T1 寅/午") are not separate rows. Neither are Markdown mentions whose line a JSON row already cites. Brightness `comparison` summaries (39) are derived from the cell sets and excluded. Source objects for repo witnesses are out of scope: W1 110, IZM 43, W2 26, RT 25, W1V 5, W1C 8, W1F_TEXT 1.
- **Nothing was re-acquired.** No network request was made, and the T1 PDF was not re-downloaded. The scratch area may disappear. If it does, every MISSING_SOURCE row depends on re-acquisition: for WS1/WS2, the Wikisource oldids 7913704 and 1963110, which Agent D has now re-observed byte-identical (`../wikisource-revisions/`); for T1, the owner's permission to re-download the PDF.

## Evidence receipt

**Commands.** No git command was run. Builder scripts stay in `<scratch>/sv2/E/` and are not committed:

```
node <scratch>/sv2/E/build.mjs --pairs        # collects candidate character pairs for manual classification
node <scratch>/sv2/E/build.mjs                # writes SUPPORTING_SCRATCH_ROWS.json
node docs/knowledge/research/source-reproducibility-v2/supporting-scratch/counts.mjs                    # exit 0, problems []
B3_SCRATCH=<scratch> node docs/knowledge/research/source-reproducibility-v2/supporting-scratch/counts.mjs  # exit 0, 166 excerpts re-found
sha256sum <inputs>
```

**Builder sha256.**

| File | sha256 |
| --- | --- |
| build.mjs | `e48eb0c8a3e46fccaa9aec32769101a469f8346fa442604bc0a5c226046e95ee` |
| lib.mjs | `060566ca3f42cba741f30250411534b9f1db5f315dedab5968e304660a371fab` |
| grid.mjs | `3ad0276c61663285d3512c761146789d70ae4c68a789edcfee7f302f358d4bd5` |
| cells.mjs | `6c65bcb157c12cfd3a86dace999a4a1d380cd7650ba8109d6ab4d212ec2b34ad` |
| pairs.json (also embedded as `pairClasses`) | `94aa8edf41672bfd93261386376194c4f03e9421aea777b20360d4b38fd387a4` |

**Frozen inputs.** Read-only; under `docs/knowledge/research/`.

| File | sha256 |
| --- | --- |
| knowledge-wave-3/supporting/SUPPORTING_STAR_SEMANTICS.json | `d0c298175f3a5e6fd41acba8eb11d588b3fca90bee3464875bb44c4bbf8c9ebd` |
| knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.json | `4212d5df49abe26b5afd3b3a64890f62b5f08c6add88eaa91ccbcb0be867d094` |
| knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json | `e2732d56241176e51bafcfb7bdedb422c1ccb7178d3fe91a6ae142eb6169e225` |
| knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.json | `7bdccc7480953b5e22c3f4c0f6ba6f6dab8732efb1a15cd4e8c5b290d22a6d7a` |
| knowledge-wave-3/supporting/coverage-model.example.json | `983e577aa272cadd2aa5a22f8f9bc68a5302b18f6a64a44e9ae6fd5798fc1605` |
| knowledge-wave-3/supporting/README.md | `67e623fcdc326be787e7df2ee29e20a54c7e8b6bd2d61cb2265e802b97cc373f` |
| knowledge-wave-3/supporting/SUPPORTING_STAR_SEMANTICS.md | `cd801e852134ea392e57045adf946b572e4b8f1383b441245614d6b650a59526` |
| knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.md | `e71401a88421790f45c968d3615f7a9042cf874e32f22b365635979045afe29b` |
| knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.md | `a8a9921f4dbfdac09fb6acabd02b08a8e19a38ac0b19bdd3d19eea0480b92c51` |
| knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md | `51f07c4470efc0224a8013a4c4d7f16ec2b5e39efba4a7c206528ed77115b12e` |
| knowledge-wave-3/supporting/HUMAN_REVIEW_REQUESTS.md | `c52e24e67c555a9478e0934a64e3fe7a955fe3720c288ba877377d19bbd13160` |
| knowledge-wave-3/supporting/CODEX_PROPOSALS.md | `ff1e0b96b7a2446acc0d6c4b7f2370521d98da065c43eed1ea2fd357046d5c74` |
| source-reproducibility-v1/SOURCE_REFERENCE_REGISTRY.json | `bacf26d893ffe361d43102cb4fc3482f53870bbd29a524899cc492285942d658` |

The repo copies and cross-edition witnesses are listed with their sha256 in the JSON header (`repoCopies`, `crossEditionRepoWitnesses`). `counts.mjs` re-hashes them.

**Scratch inputs.** Paths are relative to `<scratch>`:

| Source | Path | sha256 |
| --- | --- | --- |
| WS1 | `w2src/ws1/紫微斗數全書_卷一.txt` | `9beb8038…594818a` (= registry) |
| WS2 | `dl/ws2.txt` | `1e255c6ae99e6f89ae124ab342554ef1347fc8e68fb8908cba7290d1a38cbb72` (= registry) |
| WS3 | `w2src/ws1/紫微斗數全書_卷三.txt` | `ed327a68…f389b03b` (= registry) |
| T1 | `sv2/t1/tb_pypdf_regenerated.txt` | `7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024` (= registry; = `vn/tb/tb_pypdf.txt`) |
| V1 | `vn/vtl/vtl.u.txt` | `afb95d13…3855512d52` (container `vn/vtl/vtl.pdf` `38ca2325…122641b`) |
| H1 | `vn/hs.nfc.txt` | `52c2ebd1…0ca0ff` (container `vn/hs.html` `341752de…e78a85`) |

**Outputs.**

- `SUPPORTING_SCRATCH_ROWS.json`: 274 rows, LF, UTF-8.
- `counts.mjs`.
- This README.

The output hashes change with any edit and are recomputed by the Lead at commit.
