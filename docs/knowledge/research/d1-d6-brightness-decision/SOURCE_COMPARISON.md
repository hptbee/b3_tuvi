# Source comparison: classical sources and schools

Research only; nothing adopted. Every count below is computed from `brightness-matrix.json`, and `validate.mjs` re-derives that file from committed repository files. The texts are AI transcriptions or text layers. No page image was read for this package, no edition is authenticated and no rights are cleared.

## 1. Witnesses

| Tag | What | Family | File:line in the repo | Kind of read | Vocabulary (own labels) |
|---|---|---|---|---|---|
| **TB** | Tân Biên §3.1–3.14, per-star grade lists, pp.33–38 | Vietnamese, modern authored book | Private text, not in the repo: `tanbien.txt` lines 1886–2188, file sha256 `c25672c6…b4e7114b`. Per-cell line, page, § and line sha256 are in `brightness-matrix.json`. The codes are copied in `backend/src/data/starStatus.json:2-15` (equal on 168/168 cells) | Text layer of a retypeset PDF. No page image checked (HW-09) | the five Tân Biên grade names, written as codes M V Đ B H |
| **WQC** | 全書 十二宮廟旺 chart | Qing (Wikisource zh rev 1963110, simplified) | `docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt:112-160` | Hand re-typed excerpt; re-parsed by `parseWqc` | 庙 旺 得地 利益 平和 不得地 落陷 |
| **W1C** | 全書 卷三 十二宮廟旺 chart, NAJ 子060-0001 冊1 f88L–89R | Ming | `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt:187-201` | Single-pass AI image transcription; re-parsed by `parseW1c` | same 7 labels |
| **J2** | 全書 卷二 per-star Mệnh seat rows, plus the 落閑 list | Qing family (iztro.com Juan2 transcription, edition `iztro-juan2-2f00e2ab0c80`) | `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:128-374` and `:56-60`. Registered table: `backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json` | AI-read into the wave-2 matrix | 入廟 廟 旺地 旺宮 旺 得地 利益 利 和平 不得地 陷地 陷 |
| **IZ3** | 全書 論諸星同位垣 per-star lists (iztro 卷三) | Qing family | `docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt:248-459` (frozen as WS3) | Modern web text | 廟 旺 地 利 平 陷, plus 無陷 / 無失陷 notices |
| **W1V** | Same section, Ming 卷五 冊2 f45–56 | Ming | `w1_tongyuan_D.txt` lines 17, 52, 63, 71, 86, 96, 109, 120, 182; `w1_tongyuan_E.txt` lines 28, 52, 72, 97, 116 | Single-pass AI transcription | same as IZ3 |
| iztro (dependent) | iztro `STARS_INFO` default brightness, v2.6.2, pin `2f00e2ab`, MIT | Modern software | `docs/knowledge/research/fortune/modern-decadal-mutagen/raw/src/data/stars.ts:13-78`. The array starts at 寅 (`:7`) | Code | `miao wang de li ping bu xian`; the gloss is inferred from the key names |

**Read but not graded:**
- The Ming tail of the 落閑 list, `w1_juan3_K.txt:103-105`. The head, on f81L, is not transcribed.
- Ming 骨髓賦 `w1_gusui_G.txt:128-131`.
- WS1 `docs/knowledge/research/knowledge-first-batch-10/qa-am-excerpt.txt:5`.
- The frozen dependent Vietnamese records V1 (Vũ Tài Lục, a translation of a 全書 edition) and H1 (Hàm Số, a relay of TB). Both are in `knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json`, witness list at `:55-61`.

**Dependence.** Agreement inside one family is one witness, not several (`docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md:88`):
- WQC, J2 and IZ3 are one Qing family.
- W1C and W1V are two sections of one Ming print.
- iztro copies WQC.

## 2. Coverage per witness (explicit cells of 168)

"Explicit" means one certain status is printed. NOT_STATED cells, uncertain glyphs, duplicate or ambiguous cells and inferred cells are not explicit.

| Witness | Explicit | Not explicit, and why |
|---|---:|---|
| TB | 168 | — |
| WQC | 144 | The 24 太陽/太陰 cells are inferred (INF-WQC-01, `backend/src/data/brightness-profiles/wqc-qing-ws2.v1.json`). The chart prints 日/月 tokens, which are identified by elimination |
| W1C | 160 | 8 cells: 天機未, 巨門巳, 七殺子, 七殺未 and 破軍申 are missing; 破軍未 is printed twice; 太陽亥 is ambiguous `[日/月]`; 太陰亥 is ambiguous through the same glyph |
| J2 | 159 | 9 UNRESOLVED in the W2 profile: 紫微 子卯酉, 天府 子午, 破軍 巳亥 (unmarked in source); 天梁 巳 (閑 only); 天梁 亥 (not listed) |
| IZ3 | 126 | Partial lists. 紫微, 天府 and 七殺 print 無陷, and 武曲 prints 無失陷, without a grade (recorded as `listNote`) |
| W1V | 129 | Partial lists. Uncertain glyphs: 天梁丑 `[丑?]` under 廟 (also printed under 旺), 武曲辰 `[辰?]`, 貪狼丑 `[丑?]` |

**Is brightness keyed on star and branch alone?** Every grade table in all six witnesses is keyed on star and branch only. No witness defines or orders its grades. The day/night and stem lines are listed in [DISPUTE_REGISTER.md](DISPUTE_REGISTER.md): DR-T18 covers 太陽 J2:164, and DR-T21 covers the stem clauses J2:147 and J2:164.

## 3. Schools: evidence gaps

| School | Brightness table in the repo? | Evidence (file:line) |
|---|---|---|
| Trung Châu 中州派 | **No** | `docs/knowledge/sources.json:130-145` (`trung-chau-wang-tingzhi`): a secondary description with no table. `docs/knowledge/schools.json:13-16` says `role: research, calculationApplied: false`. The iztro `zhongzhou` option is a placement switch; `getBrightness` never reads it (`fortune/modern-decadal-mutagen/raw/src/utils/index.ts:73-83`). Acquisition failed: `supporting-campaign/WAVE1_RESEARCH_2026-11-13.md:17` and `knowledge-first-batch-1/ACQUISITION.md:32` |
| Bắc Phái 北派 / 飛星 | **No** | `knowledge-wave-2/TU_HOA_RESEARCH.md:68` and `:107`; `schools.json:19-23`; `knowledge-first-batch-1/ACQUISITION.md:33` (book lead not opened) |
| Nam Phái 南派 / 三合 | **No** (for brightness) | The only 南派 label in the repo names iztro's **四化** table (`fortune/modern-minor/review-context.txt:2535`). iztro's brightness table carries no school label. Calling it Nam Phái would be an unsupported inference |
| Vietnamese tradition | **Yes**: TB | The `vn-tam-hop-default` tag (`sources.json:45`) is the repo's label, not a statement in the book. Which table TB drew on is unknown (`knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.md:1164`, `:1203`, open item E3) |
| Modern software (iztro) | Yes, but a copy | It equals WQC label for label on all 168 cells after the abbreviation fold. The validator recomputes this from `stars.ts`. It is the Qing chart, not an independent tradition, and it adds no corroboration |

**Consequence.** The only between-tradition contrast the repo can evidence is the Vietnamese TB table against the Chinese 全書 family (Ming and Qing prints, with the iztro copy). It is a contrast between sources, not between named Chinese schools. A statement that "school X grades star Y as Z" would be unsupported for any named Chinese school.

## 4. Agreements and disagreements

Pairwise comparison over cells where both witnesses are explicit. "Same label" applies to Chinese pairs only, after the profile fold and the abbreviation fold; 廟 and 旺 stay distinct. "Same class" uses the detection classes, which only detect contradictions and are not a grade mapping. "Hard" means + against −.

| Pair | Compared | Same label | Same class | Hard |
|---|---:|---:|---:|---:|
| TB ~ WQC | 144 | n/a (scales differ) | 91 | 14 |
| TB ~ W1C | 160 | n/a | 99 | 13 |
| TB ~ J2 | 159 | n/a | 101 | 17 |
| TB ~ IZ3 | 126 | n/a | 100 | 12 |
| TB ~ W1V | 129 | n/a | 102 | 10 |
| WQC ~ W1C (Qing chart vs Ming chart) | 138 | 125 | 129 | 0 |
| WQC ~ J2 (Qing chart vs Qing rows) | 135 | 129 | 132 | 0 |
| WQC ~ IZ3 | 111 | 110 | 110 | 0 |
| WQC ~ W1V | 110 | 92 | 97 | 2 |
| W1C ~ J2 | 151 | 132 | 141 | 1 |
| W1C ~ IZ3 | 120 | 108 | 112 | 1 |
| W1C ~ W1V (Ming chart vs Ming lists) | 121 | 103 | 109 | 1 |
| J2 ~ IZ3 | 119 | 109 | 115 | 0 |
| J2 ~ W1V | 123 | 100 | 110 | 3 |
| IZ3 ~ W1V (Qing vs Ming lists) | 115 | 104 | 111 | 1 |

**Counting the 24 inferred WQC cells as well** (the convention of the earlier packets):
- TB ~ WQC: 168 compared, 107 same class, **16 hard**.
- WQC ~ W1C: 160 compared, 145 same label, 1 hard (太陰寅).
- WQC ~ J2: 159 compared, 146 same label, 0 hard.

These reproduce the frozen counts: `BRIGHTNESS_PROFILES.md:83-96` and `v3-d1-d6-brightness-authority/README.md:53-57`.

**Per-cell summary** (`brightness-matrix.json` `counts`). LABEL_AGREEMENT needs Tân Biên to print the same grade word as the Chinese witnesses (its Sino-Vietnamese reading: Miếu 廟, Vượng 旺, Đắc 得, Bình 平, Hãm 陷). Where the Chinese witnesses agree but Tân Biên prints another rung (e.g. Đắc against 廟, 12 cells; Vượng against 廟, 9), the cell is POLARITY_AGREEMENT_LABEL_DIFFERS: agreement in detection class only, never label agreement.

| Class | Cells |
|---|---:|
| LABEL_AGREEMENT | 50 |
| POLARITY_AGREEMENT_LABEL_DIFFERS | 39 |
| VARIANT | 60 |
| HARD_CONFLICT | 17 |
| INSUFFICIENT_EVIDENCE | 2 |

- **Hard pairs.** 19 cells have at least one hard pair.
  - All 19 involve TB (SCHOOL kind).
  - 3 also split Ming against Qing (EDITION): 太陰寅, 破軍寅, 破軍申.
  - 1 also splits the Ming print internally (INTRA_MING): 破軍寅, where the W1C chart and the W1V list disagree.
- **Insufficient evidence.** 貪狼卯 and 巨門丑 are INSUFFICIENT_EVIDENCE: the hard pair rests on one AI-read Ming cell alone (W1C and W1V respectively).
- **Inside the Qing family.** No polarity reversal anywhere.
- **Ming against Qing.** One polarity reversal, 太陰寅: the Ming W1C and W1V give 陷, the Qing J2 and IZ3 favourable grades, and WQC 旺 (inferred).
- **TB against the 全書.** TB reverses every 全書 witness that prints a grade in **12** cells: 天機丑寅未, 太陽申, 貪狼子午, 天梁申酉, 七殺卯辰酉戌.
  - At 七殺辰, W1V gives no grade, but its list states 無陷 (`w1_tongyuan_E.txt:97`).
  - An uncommitted research input counted 11 here; recomputed from the matrix it is 12 (DR-E07).

The full cell list, with witnesses and types, is in [DISPUTE_REGISTER.md](DISPUTE_REGISTER.md).

## 5. Explicit text vs modern tables vs interpretation

- **Explicit classical text:** WQC, W1C, J2, IZ3 and W1V, as transcribed. Each is a different layer:
  - WQC and W1C are charts;
  - J2 is seat rows;
  - IZ3 and W1V are verse lists.
- **Modern compiled tables:**
  - **TB.** A compiled table with no per-grade citation. Its provenance is open, and its page images are unchecked (HW-09).
  - **iztro.** A copy of WQC.
  - **`starStatus.json`.** A copy of TB. Its comment says so at `backend/src/engine/tuviRules.mjs:28`.
- **B3 constructs, not sources:**
  - the detection classes;
  - the W2 fold INF-W2-FOLD-01;
  - DN-COMBINED;
  - BR-CONTEST agreement-only;
  - the classification rule of this package.
