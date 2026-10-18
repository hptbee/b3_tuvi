# Classical formation source map

Checkpoint 1 of knowledge-wave-2. Baseline `origin/main` `dee49e0`.

This map lists which classical chapters that define formations (格局) are accessible, by actual heading, folio and frame, and which of them were read in this wave.

## 1. Witnesses and their independence

| ID | Witness | Identity | Family | Independent of |
| --- | --- | --- | --- | --- |
| **W1** | Ming print 《新鍥希夷陳先生紫微斗數全書》, 內閣文庫 子060-0001 | NAJ IIIF, 冊1 128 frames, 冊2 136 frames. The archive.org item `20260506_20260506_1217` (Batch 6) is **the same physical copy**: one witness. | Ming print | the Qing transcriptions below as a *text*. AI reads are not a second witness. |
| WS1 | Wikisource 《紫微斗數全書》/卷一 | rev 7913704, wikitext sha256 `9beb8038…818a` | Qing 全書 transcription | — |
| WS3 | Wikisource …/卷三 | rev 2268626, sha256 `ed327a68…b03b` | Qing 全書 transcription | — |
| IZ3 | iztro 卷三 (`juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt`) | pin `2f00e2ab0c80`, sha256 `bc1a8d8f…e35b` | Qing 全書 transcription | **not** independent of WS3 (same chapter) |
| W2 | iztro/Wikisource 卷二 (`derived-juan2.txt`) | pin `2f00e2ab0c80`; Wikisource rev 1963110 | Qing 全書 transcription | — |
| DZ | Wikisource 《紫微斗數》 (萬曆續道藏 DZ1485) | rev 8061095, sha256 `2dab1f90…8cef` | a **different work** with a different star roster | the 全書 as a work |
| T1 | Tân Biên (Thái Thứ Lang) | `tan-bien-retypeset-277-cover-1956` | separate Vietnamese authored profile | — |
| V1 | Vũ Tài Lục PDF (sha256 `38ca2325…`) | PROVISIONAL | translation **dependent** on the 全書 | never an independent Chinese witness |

The Qing transcriptions and W1 descend from one textual tradition. Where they agree, that is agreement of one tradition across two transmissions (a Ming print and a Qing-derived transcription). It is not two independent authors.

## 2. W1 table of contents and chapter structure

The 目錄 is on 冊1 frames 2 left to 5 right. It was read by AI, single pass.

| Ming 卷 | Content (as printed) | 冊 / frames | Modern Wikisource/iztro equivalent |
| --- | --- | --- | --- |
| 卷之一 | 太微賦, 形性賦, 星垣論, 斗數準繩, (續形性賦: in the 目錄, no body heading found), 斗數發微論, 重補斗數彀率, 增補太微賦, 諸星問答論 | 冊1 5–38 | 卷一 first half |
| 卷之二 | 斗數骨髓賦註解, 女命骨髓賦註解, 太微賦註解, 補遺骨髓賦註解, **定富貴貧賤一十四等訣**, 定富貴貧賤十等論, 十二宮諸星得地合格訣 / 失陷破格訣, 十二宮諸星得地富貴論 / 失陷貧賤論, 定富局, 定貴局, 定貧賤局, 定雜局 | 冊1 39–73R | 卷一 second half (partly) |
| 卷之三 | placement rules (安身命例 … 安大限訣, 安小限訣, 安流祿流羊流陀訣, 十二宮廟旺落陷圖 …) | 冊1 73L– | 卷二 opening and separate tables |
| 卷之四 | 論兄弟訣 … 論父母訣 (palace-by-star) | 冊2 1–28 | 卷二 palaces |
| 卷之五 | 譚星要論, 論人命入格, 論格星數高下 … 論大限十年禍福何如, 論二限太歲吉凶, 論行限分南北斗, 論流年太歲逢吉凶星殺 … 論諸星同位垣各司所宜分別富貴貧賤夭壽 | 冊2 29–64R (五卷終) | 卷三 |
| 卷之六 / 卷之七 | 古今富貴貧賤夭壽命圖; 附批命活套 | (not read) | — |

**Correction to PR #83.** FKA-SRC-004 said the Quanshu chapters outside juan 2 were "not in the corpus". In fact, Batch 1 had read selected passages of Wikisource 卷一/卷二/卷三 (rev 7913704 / 1963110 / 2268626; knowledge-first-batch-1/ACQUISITION.md). Sprint 9 had used the Wikisource 「全覽」 page (oldid 850734) as a lead source (`B3_TUVI_SOURCE_DISCOVERY_39.json`, `B3_S9_ADJUDICATION_EVIDENCE_21.json`). IZ3 was already in the repository. What was missing was a systematic, located reading for all 63 formations and any printed-witness check. That is this checkpoint.

## 3. Formation-defining sections, located and read

All W1 readings are **AI visual transcriptions from images, not human-verified**. In this print 己 and 巳 are often indistinguishable. The transcriptions are in [w1-transcriptions/](w1-transcriptions/).

| Section (W1 heading) | W1 location (margin leaf) | Read in this wave | Qing transcription |
| --- | --- | --- | --- |
| 太微賦 | 冊1 5L–7L (卷之一 1–3) | one read (G) | WS1 太微賦 |
| ○斗數骨髓賦註解 | 冊1 39L–52L (卷之二 1–14) | one read (F 39–45, G 46–52) | WS1 斗數骨髓賦: verse only; the **註解 commentary is absent from WS1** |
| ○太微賦註解 | 冊1 55R–56 (卷之二 ≈16b–17) | one read (C) | absent from WS1 as a commented section |
| ○定富貴貧賤一十四等訣 | 冊1 61R–67R (卷之二 22b–28) | **two independent blind reads (A, B); 95.3 % character agreement** | WS1 has only its second half, appended inside 女命骨髓賦 from 對面朝斗格 on. **As 一十四等訣 entries, 論夾貴格, 論夾敗格, 日月並明格, 日照雷門, 月朗天門, 紫府加會格, 府相朝垣格, 仰面朝斗格, 甲第登庸格 and 暗祿格 are not in WS1** (some of these names occur elsewhere in WS1/WS3). |
| ○定富貴貧賤十等論 … 失陷貧賤論 | 冊1 67L–71R | 71R one read (C) | WS1 |
| ○定富局, 定貴局, 定貧賤局, 定雜局 | 冊1 71L–73R (卷之二 33–34b) | one read (C) | WS1; wording near-identical, small variants (e.g. 入財官亦然 / 入財亦然) |
| ○論諸星同位垣各司所宜分別富貴貧賤夭壽 | 冊2 45R–64R (卷之五 16b–) | one read (D, E, H) | WS3 / IZ3 論諸星同垣… |

Sections not read in this wave:
- 諸星問答論 (冊1 13–38), which governs combo_46;
- 女命骨髓賦註解 (52L–55R) and most of 補遺骨髓賦註解 (60R–61R; only its last 7 columns on 61R were read, as part of the 一十四等訣 frames);
- 定富貴貧賤十等論 to 失陷富貴論 except 71R;
- 卷之三 tables;
- 卷之五 temporal sections (read in Checkpoint 3);
- 卷之六–七.

## 4. Blind-read collation (一十四等訣)

| Measure | Value |
| --- | --- |
| Characters compared (13 pages) | 2,049 |
| Agreement | 1,952 (95.3 %) |
| Differences that are glyph forms only (庙/廟, 冲/沖, 机/機, 恋/戀) | most |
| Substantive disagreements | 嫌/嫵 (命嫌化忌; context favours 嫌), 壞/懷, 周勃/周勅 (historical name favours 勃), 看/有, 曜/睢 |
| Formation-defining sentences | **identical in both reads**: 夾貴格, 夾敗格 (with its 祿存 exception), 日月並明格, 日照雷門, 月朗天門, 府相朝垣格, 仰面朝斗格, 甲第登庸格, 暗祿格, 對面朝斗格, 文星朝命格, 石中隱玉格, 火貴格 |

Agreement of two AI reads is still AI evidence. It raises confidence in the transcription, not in the original wording, and it is not human verification.

## 5. W1 compared with the Qing transcription (selected variants)

Each variant pairs a W1 reading (AI, one read unless noted) with the Qing transcription. Neither text is "corrected" here.

| Locus | W1 | Qing (WS1/WS3) | Bearing |
| --- | --- | --- | --- |
| 卷五 天同 (冊2 48R) | 同[貪/會]羊陀居午位丙戊鎮禦邊疆為馬頭**帶劍** | 天同貪羊陀居午位丙戌…為馬頭**帶箭** | combo_41. T1 p.64 renders the same verse "Đồng, Nguyệt, Dương cư Ngọ vị, Bính, Mậu" (月 for 貪; stems 丙戊). |
| 太微賦 (冊1 6L) | 馬頭**帶箭**鎮衛邊疆 | WS1 L34 馬頭**帶劍** | combo_41: in W1, 箭 appears in 太微賦 and 太微賦註解, 劍 in 定貴局 and 卷五 |
| 卷五 祿存 (冊2 60R) | 雙祿**重逢**終身富貴 | WS3:594 雙祿**重返** | combo_17: 重逢 is in the printed witness |
| 卷五 破軍 (冊2 57L) | …丙**戊**人主困 | 丙**戌**生人主困 | combo_40: W1 supports the stem pair 丙戊 rather than a 丙戌 year. (T1 p.111's "Tuổi Bính Tuất" belongs to the separate 擎羊/馬頭帶劍 passage, combo_41.) |
| 卷五 巨門 (冊2 55L) | …丙戊主**困** | …丙戊主**男** | combo_15 grade note |
| 卷五 天梁 table (冊2 47R) | 廟子寅辰午 旺丑[?]未 地戌卯 陷申巳亥 | 廟子午寅卯辰戌 旺丑未 地酉 陷申巳亥 | brightness (CP3); both have 申 陷 |
| 卷五 天機 (冊2 48L) | 天機巳宮**酉宮**逢 | 天機巳宮酉逢 | combo_47 |
| 卷五 左右 (冊2 59L) | 左右同宮披**緋**衣紫; different birth-month list | 披**羅**衣紫 | combo_36 |
| 骨髓賦 (冊1 45L) | 同行貪武威**壓**邊夷 | 貪武同行威**鎮**邊夷 | combo_12 |
| 骨髓賦 (冊1 45R) | 文星暗拱賈誼[允/尤]**美**登科 | 賈誼**允矣**登科 | combo_37: 美 vs 矣 |
| 卷五 劫空 (冊2 61R) | 空在**亥**宮 (flank example) | 空在亥宮 | the anomaly is in the Ming print too |
| 卷五 巨門 (冊2 56R) | 巨火擎羊**防[?]**逢惡**限** | 巨火擎羊**陀**逢惡**曜** | combo_27 |

## 6. Daozang 《紫微斗數》

DZ uses a different star roster. In DZ, 天乙 and 壽星 are separate stars (天貴, 天壽), and 太陰 is an alias of 紅鸞 (DZ:2212 月照天門格).

DZ contributes only:
- 月照天門格 for combo_09;
- 坐雷門格, which belongs to a different star.

It cannot be used to confirm 全書 formation identities.

## 7. Remaining access blockers

- **Human paleography of W1.** Every W1 reading is AI. The priority loci are §5 above and the 一十四等訣 disagreements.
- **W1 sections not yet read:** 諸星問答論 (combo_46), 女命/補遺骨髓賦註解, 卷之六 命圖.
- **A second printed edition** (e.g. another Ming or early Qing print) has not been located. Without one, W1-only readings such as 甲第登庸格 rest on a single printed witness.
