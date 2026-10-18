# Witness dependency matrix and evidence classification

## Witness families

| Witness | Kind | Depends on | Independent of W1? |
| --- | --- | --- | --- |
| **W1-NAJ** (内閣文庫 子060-0001, NAJ IIIF) | Ming print, institutional digitization | — | — |
| **W1-IA** (archive.org 20260506_20260506_1217; Batch 6 `quanshu-naikaku-ia-20260506-1217`) | Derivative re-upload of the **same** digitization | W1-NAJ | **No** (same copy, same capture) |
| **W2** (iztro pin `2f00e2ab0c80`; Wikisource 卷二 1963110; iztro `ancientBook-qa.html`) | Later recension, digital transcription | Unidentified later Chinese edition(s) | Yes as a *text*, but same work |
| **V1** Vũ Tài Lục | Vietnamese translation | Taiwan 竹林 printing (unread) | Yes, but downstream and not a Chinese witness |
| **V2** Đan Long | Vietnamese text | V1 (six sampled passages verbatim) | Not for the sampled passages |
| **T1** Tân Biên | Vietnamese authored system | Selective, uncited Quanshu items | Separate profile |
| **H1** Hàm Số excerpt | Vietnamese authored excerpt | T1 for the checked Thiên Cơ items | Downstream of T1 |

## Readers of W1 (all AI; none human)

| Pass | Route | Blind? | Coverage |
| --- | --- | --- | --- |
| R-B6 (Codex, Batch 6) | W1-IA | yes (no W1 report existed) | S90, S135, S140, S145, S147 |
| R-C78 (Claude, PR #78) | W1-NAJ | no (it was the first report) | C01–C06, X1 |
| R-BL1 (blind subagent, PR #81) | W1-NAJ | yes | 12 glyph questions |
| R-BL2 (blind subagent, this run) | W1-IA | yes | C01–C06, S1, S2, X1, reciprocal 巨門 entry, folios ([record](blind-reading-archive-route.json)) |

## Classification of evidence for the disputes

Category labels used below:
- **IND-VERIFIED** — independently verified.
- **RETAINED-ARTIFACT** — verified from an existing retained artifact.
- **READ-NOT-INDEPENDENT** — directly read now, but not independently confirmed.
- **DEPENDENT** — downstream or dependent witness.
- **PARTIAL** — partial comparison.
- **STRUCT-CONTRADICTED** — structurally contradicted under the standard placement profile.
- **UNRESOLVED** — still unresolved.

| Dispute | Evidence item | Class | Note |
| --- | --- | --- | --- |
| **B19D20** Đồng/Quan | W1: 太陰同加權祿吉美**天梁**同權貴太陰同陷宮胥**吏**論 | READ-NOT-INDEPENDENT | R-C78, R-BL1 and R-BL2 agree on 梁 and 吏. 太/大 and 胥 are uncertain in all passes. Image re-acquired with identical hash. AI-only. |
| | W2: 太陽昌曲科 … 天姿 … 胥更 | RETAINED-ARTIFACT | pinned |
| | W2's 太陽 as a 同 or 三方四正 star of 天同 | STRUCT-CONTRADICTED | proven 12/12 |
| | V1 p.79 "cùng Thiên Lương quyền quí" | DEPENDENT | supports 天梁 only |
| | Meaning of 加, the repeated 太陰同, the reach of 陷宮 | UNRESOLVED | |
| **B19D19** Đồng 庚 | W1 prose 若在亥地庚生人; Q&A 不宜六庚生人居酉地 | READ-NOT-INDEPENDENT | 亥: all passes. 酉: R-C78 and R-BL1 (uncropped NAJ R04, medium-high); R-BL2 gives 巳 as an alternative because the archive.org leaf is cropped. Folios 15/16 and 23/24 consecutive. 卷 label glyph disputed between readers. |
| | W1 Q&A 喜壬乙 (no 丙); prose list no 火; verb 使/便 | READ-NOT-INDEPENDENT | R-BL1 read 便; R-BL2 read 使. Unresolved. |
| | W1 prose 與天梁左右〔星魁?〕會 against W2 嘉會; 丙 faint | READ-NOT-INDEPENDENT | **New possible variant** flagged by R-BL2 only. Needs a human re-read. |
| | T1 p.62 Tỵ/Hợi + Đinh, Canh rule | PARTIAL | separate profile |
| | V1 p.28 (Nhâm, Ất; 酉 clause omitted) | DEPENDENT | |
| | Whether prose and Q&A are one rule | UNRESOLVED | |
| **B4D09** Cơ/Quan | W1 為良不見 | RETAINED-ARTIFACT (Batch 6 S147) + READ-NOT-INDEPENDENT | count once |
| | V1 p.78 positive polarity | DEPENDENT | |
| | Archetype polarity | UNRESOLVED | |
| **Phủ/Phu Thê** (KRB19-PT-PHU; no disposition ID) | W1 遲娶免刑紫微同 / 諧老 | READ-NOT-INDEPENDENT | All three Claude-side passes agree. Folio 4a visible; continuation is in the left column. |
| | V1 p.82 (entry mislabelled "Thái Dương") | DEPENDENT | compatible with either reading |
| | T1 p.208/210 mirrored | PARTIAL | cannot choose |
| **Tham/Điền** (KRB14-DT-THAM) | W1 …但恐火焚屋宅 | READ-NOT-INDEPENDENT | R-C78 and R-BL2 agree; folios 21/22 |
| | V1 p.89 keeps the caution | DEPENDENT | |
| | T1 omits it (Tham + Hỏa/Linh) | PARTIAL | |
| **V2179 / B5D13, B4D10** | H1 "Cự Lương đồng cung" (Tật, Phúc); "Cự Nguyệt ở Thân" (Điền) | RETAINED-ARTIFACT (web excerpt; section text re-verified) | |
| | Same-palace reading of those H1 items | STRUCT-CONTRADICTED | proven 12/12 |
| | T1 p.183 "Lương đồng cung" under Thiên Cơ (H1's named source) | PARTIAL | likely origin |
| | Printed Hàm Số wording | UNRESOLVED | not seen |
| **B8D17** Tử–Phá/Phúc adverse list | W1 …破軍同勞心費力不安加羊陀**火**鈴空劫福薄 (six names, with 火) against W2 line 790 加羊陀鈴空劫福薄 (no 火) | READ-NOT-INDEPENDENT | R-C78 (PR #81 X1 note) and R-BL2 n152. Bears on the disposition's "five-name list omits 火". UNRESOLVED. |
| **Tử/Phúc cohost** (record-level, KRB8-PD-ZIWEI) | W1 …福薄天府同享福終身 | READ-NOT-INDEPENDENT | R-C78 and R-BL2 agree |
| | W2 and V1 天機同 | RETAINED-ARTIFACT / DEPENDENT | |
| | 天機同 as a 同 or 三方四正 relation of 紫微 | STRUCT-CONTRADICTED | proven |
| | Duplicate 天府 (府相同 earlier in the entry) | UNRESOLVED | counter-consideration |
| **Tử/Phu Thê** (KRB6-PT-ZIWEI) | W2 天相同年少 | RETAINED-ARTIFACT | |
| | V1 "Thiên Đồng vợ trẻ" | DEPENDENT; STRUCT-CONTRADICTED | slip or base variant, undetermined |
| | W1 for this clause | not read | |

**No item reaches IND-VERIFIED.** Every W1 reading comes from AI passes over one physical copy and one digitization. Agreement among the passes is consistency, not authentication.

New items this run:
- R-BL2 reads two repetition marks (〻〻) in 天梁妻 … 天同〻〻氣, where earlier passes read one. Either way there is no 和.
- R-BL2 flags 左右〔星魁?〕會 in the 天同 prose, against W2 嘉會.

Both need a human re-read and are not integrated as variants.
