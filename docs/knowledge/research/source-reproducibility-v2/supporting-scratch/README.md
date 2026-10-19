# Supporting scratch audit (Agent E, HWSR-09)

Research verification only. This directory inventories every scratch-dependent quotation, cell set and locator claim in the frozen Wave 3 supporting packet (`docs/knowledge/research/knowledge-wave-3/supporting/`). Its README:17 already discloses that the packet's evidence paths include Qing WS1/WS2/WS3 and the T1/V1/H1 text copies in the session scratch area. Nothing in the packet, the projection adapters or `backend/` was changed.

A text match here means only that the text can be reproduced. It is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. No row is `SOURCE_VERIFIED`.

## Files

| File | Content |
| --- | --- |
| [SUPPORTING_SCRATCH_ROWS.json](SUPPORTING_SCRATCH_ROWS.json) | 274 rows, one per line under `rows`. Header: scope, state vocabulary, normalisation, character-pair classes, scratch sources with their sha256, the repo copies and the cross-edition repo witnesses with their sha256, exclusions, and the stored `counts` |
| [counts.mjs](counts.mjs) | Read-only recount. It recomputes `counts` from the rows. It re-walks the frozen packet and checks that every scratch source object has a row with the same quote or cell hash. It re-hashes the repo copies, re-finds each recorded EXACT/SCRIPT_VARIANT match at its repo line, and checks that no T1/V1/H1 run of 16 or more characters occurs in this directory. With `B3_SCRATCH=<scratch root>` it also re-hashes the scratch sources and re-finds each excerpt on its cited scratch lines. It exits 1 on any disagreement |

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
| QUOTE | 167 | 5 | 29 | 1 | 132 |
| CELL_SET | 51 | 1 | 6 | 0 | 44 |
| PROSE_LOCATOR | 48 | 0 | 11 | 1 | 36 |
| MD_ONLY_LOCATOR | 8 | 0 | 0 | 0 | 8 |
| **Total** | **274** | **6** | **46** | **2** | **220** |

| Witness (scratch file) | Rows | EXACT | SCRIPT_VARIANT | MATERIAL | MISSING | Repo copy used |
| --- | --- | --- | --- | --- | --- | --- |
| WS2 (Qing 卷二, incl. WQC charts) | 96 | 0 | 3 | 0 | 93 | WS2 annual-stars zh-hant excerpt (no revision pin) |
| WS3 (Qing 卷三) | 40 | 2 | 37 | 1 | 0 | IZ3 `derived-juan3.txt` |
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

Among the WS2 rows, 22 carry `QING_WS2_ONLY` scope.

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

So the identity split stays as Wave 3 stated it. Its Qing half can now be reproduced from the repo only through W2 and IZ3. **Next:** retain a bounded public-domain excerpt of WS2 L86–90 under a re-observed oldid (Agent D), plus HW3-B-02 and HW3-B-09.

### 2. Placement sources (WS2 L36–219)

83 rows cite lines inside the chapter. Of these, 80 are MISSING_SOURCE and 3 are SCRIPT_VARIANT (L141, L153 and L217). The 3 match only the unpinned zh-hant excerpt `fortune/ziwei-quanshu-juan2-annual-stars.txt`.

Line by line, the chapter has 90 lines of at least 6 core characters:

| Lines | Count | Where they reproduce |
| --- | --- | --- |
| Same-family repo copy | 17 | 5 in the annual-stars excerpt; 3 in the limits excerpt; 9 are WS2 L197–215 (安命金鎖鐵蛇關 and 定十二宮弱強), carried by W2 L50–60 |
| Textual difference | 1 | WS2 L199 月上起时 vs W2 日上起時 |
| No copy | 72 | — |

Every star-placement verse (昌曲, 輔弼, 魁鉞, 天馬, 祿存, 羊陀, 火鈴, 四化, 天空地劫, 傷使, the 博士 ring and later) is among the 72 lines with no repo copy.

**Ming cross-edition text** exists for 44 of the 83 rows: `w1_juan3_K.txt` 26, Wave 3.1 `w1_frames_75_76R_B.txt` 12, `temporal/w1_juan3_f79_C.txt` 4. The comparison recovers the Wave 3.1 differences automatically:

- 丙丁 猪狗 vs 猪鷄;
- 六辛 虎马 vs 馬虎;
- 逆至正月 vs 生月;
- WS2 寅午**戍** (a Qing typo for 戌);
- WS2 壬癸**免**蛇 (a Qing typo for 兔);
- 居亥 vs 在亥.

**The scope labels are stale.** The 22 `QING_WS2_ONLY` rows were written before Wave 3.1 transcribed frames 75–76R. These rows include 昌曲, 輔弼, 天馬, 祿存 and knobs 0, 1, 2 and 4. They now have Ming AI text in the repo. The packet is frozen, so the labels stay as written. **Next:** the Lead or Agent F should record this.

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

**IZ3, W2, the iztro Q&A and the zh-hant WS2 excerpts are one digital family with WS1/WS2/WS3.** Shared slips show this:

- WS3:546 歲迭羊陀 vs IZ3 歲叠羊陀: here the Ming E:136 (AI) agrees with WS3, so IZ3 is the outlier;
- the V1 finding EC-02 (幅德).

The 46 SCRIPT_VARIANT and 6 EXACT rows are reproducibility, not corroboration.

**The T1 rows** split by type:

| Type | Rows |
| --- | --- |
| Quotations | 54 |
| Cell sets | 21 |
| Prose locators | 7 |
| Markdown locators | 2 |

H1 relays T1 for the 14 majors.

**V1 is a dependent translation.** It agrees with T1 or the Qing family through its source, not independently.

## Other findings

1. **T1 is not wholly absent from the repo.** Two rows quote T1 L1347 (Lộc Mã giao trì, p.42):
   - `SEM:$.stars[7].relations[1].sources[0]`;
   - `PRF:$.knobs[22].sources[1]`.

   They are EXACT against the canonical retained span `docs/knowledge/passages/loc-ma-giao-tri/span.txt`, line 1. The span is registered in `combination-passages.json` (claim-loc-ma-giao-tri, pdfPage 42, PDF sha256 941b1045…).

   The V1 registry says T1 has no in-repo copies. That is true of the book, but not of this one span. **Agents B/C should know.**
2. **The frozen packet itself contains copyrighted text.** All 55 of its T1/V1 excerpts are longer than 15 characters. The V2 rule (no T1 passage over 15 characters) did not exist when the packet was frozen.
   - This directory withholds all of them. Labels that repeat them are replaced by a hash.
   - **The Lead must decide** whether the frozen packet needs a redaction proposal.
3. **Textual differences between scratch and repo copies:**
   - WS3:546 迭 vs IZ3 叠;
   - WS1:385 希夷先生**答**曰 vs iztro 希夷先生曰 (frame wording only).

   Both are MATERIAL_TEXT_DIFFERENCE and HUMAN_REVIEW_REQUIRED.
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
- **Pair classes (`pairClasses`) are AI judgements.** 戍>戌, 免>兔, 迭>叠 and 狗>鷄 are classed TEXTUAL. The scripts treat over-conversions (丑>醜, 斗>鬥, 咸>鹹) and variant forms as SCRIPT.
- **Prose coverage.** Prose claims without a line or page locator (for example "T1 寅/午") are not separate rows. Neither are Markdown mentions whose line a JSON row already cites. Brightness `comparison` summaries (39) are derived from the cell sets and excluded. Source objects for repo witnesses are out of scope: W1 110, IZM 43, W2 26, RT 25, W1V 5, W1C 8, W1F_TEXT 1.
- **Nothing was re-acquired.** No network request was made, and the T1 PDF was not re-downloaded. The scratch area may disappear. If it does, every MISSING_SOURCE row depends on re-acquisition: Wikisource oldids (Agent D) for WS1/WS2, or the owner's permission to re-download the PDF for T1.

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
| build.mjs | `f9ef2c358e11307fe49879b6b95f920a39bfc0d2125786836bccd495df4c02df` |
| lib.mjs | `060566ca3f42cba741f30250411534b9f1db5f315dedab5968e304660a371fab` |
| grid.mjs | `3ad0276c61663285d3512c761146789d70ae4c68a789edcfee7f302f358d4bd5` |
| cells.mjs | `6c65bcb157c12cfd3a86dace999a4a1d380cd7650ba8109d6ab4d212ec2b34ad` |
| pairs.json (also embedded as `pairClasses`) | `8520f48dbc1e4f11f8e729990d4b800295369e335e2a962c00758cb92688b37c` |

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
| WS2 | `dl/ws2.txt` | `1e255c6a…31cb72` (= registry) |
| WS3 | `w2src/ws1/紫微斗數全書_卷三.txt` | `ed327a68…f389b03b` (= registry) |
| T1 | `sv2/t1/tb_pypdf_regenerated.txt` | `7f1b3195…f1c024` (= registry; = `vn/tb/tb_pypdf.txt`) |
| V1 | `vn/vtl/vtl.u.txt` | `afb95d13…3855512d52` (container `vn/vtl/vtl.pdf` `38ca2325…122641b`) |
| H1 | `vn/hs.nfc.txt` | `52c2ebd1…0ca0ff` (container `vn/hs.html` `341752de…e78a85`) |

**Outputs.**

- `SUPPORTING_SCRATCH_ROWS.json`: 274 rows, LF, UTF-8.
- `counts.mjs`.
- This README.

The output hashes change with any edit and are recomputed by the Lead at commit.
