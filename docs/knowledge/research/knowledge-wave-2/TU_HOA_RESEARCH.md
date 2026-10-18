# Tứ Hóa research

Year-stem Tứ Hóa evidence matrix, with interpretation rules and school separation. Stem table data: [TU_HOA_STEM_TABLE.json](TU_HOA_STEM_TABLE.json).

W1 = Ming print NAJ 子060-0001 (AI transcriptions in [w1-transcriptions/](w1-transcriptions/), not human-verified). WS1/WS3/IZ3/W2 and Wikisource 卷二 rev 1963110 are Qing 全書 transcriptions of one family. T1 is a separate Vietnamese profile, V1 a dependent translation, H1 a relay of T1. Outcome statements are historical text claims.

**Coordinator check.** The W1 verse 安祿權科忌四星變化訣 (冊1 frame 76 L) was re-read from the image by the coordinator. It reads 庚日武同相為首 and 壬梁紫府武宿是, and the other eight stems read as in the standard table. The transcriber, the analysis agent and the coordinator re-read it consistently, but these are same-model AI readings, not independent confirmations, and it is still not human verification. The Qing 全書 (Wikisource 卷二 rev 1963110, l.76–82) reads 庚日武陰同 and 壬梁紫府武. So **庚 武同相 is Ming-only**; the Qing 全書 agrees with T1, iztro and the runtime. **壬 天府化科 is the 全書 reading in both Ming and Qing**, while 左輔化科 is found only in T1, iztro and the runtime. These are profile differences to record, not corrections.


Status: research evidence only. Nothing here approves a table, formula or interpretation. The repo was not modified. The stem table is also in the companion JSON. Revision 2 adds the Qing witness WS2.

Witness families as in CLASSICAL_FORMATION_SOURCE_MAP.md. **WS2** = Wikisource 《紫微斗數全書》卷二 rev 1963110 (simplified characters). It belongs to the Qing 全書 family, the same family as WS1, WS3 and W2, so it is **not independent of them**. **AI** marks a reading from a W1 AI transcription (not human-verified). Star-name expansions of one-character abbreviations are marked *inference* unless the same source glosses them.

## 0. Witness coverage

| Witness | Stem→star table? | 化 meanings | Locator |
|---|---|---|---|
| W1 訣 (Ming) | **Yes** (verse, 10 stems) | element and "likes" lines; Q&A not in 卷三 | 冊1 f76L c7–10, f77R c1–3 (`w1-transcriptions/w1_juan3_K.txt` L51–58) |
| W1 chart | No: palace-quality chart for 科權祿忌 | yes (palace quality) | 冊1 f88R (AI-K; branch labels not printed) |
| **WS2 訣 (Qing)** | **Yes** (verse, 10 stems) | — | WS2 L76 heading, L78–82 verse, L84 worked example |
| **WS2 chart (Qing)** | No: 禄权科忌图, palace quality | yes (palace quality) | WS2 L489–513; **branch labels printed** in every cell |
| W1 卷二/卷五 | No | many conditional 化 rules | w1_gusui_F/G, w1_shisi_A, w1_tongyuan_D/E, w1_dingju_C (`w1-transcriptions/`) |
| WS1 / WS3 / IZ3 (Qing) | **No** | WS1 Q&A 421–437; WS3 科權祿 605–616 | — (卷一 and 卷三 do not contain the 訣; WS2 卷二 does) |
| W2 (iztro 卷二 text) | **No** | 化祿/權/科/忌 essays 520–552; element lines 94–97 | — (W2 is the palace/star text of 卷二; it lacks the placement 訣 that WS2 L1–566 carries) |
| T1 | **Yes** §8.23 | §3.23–3.26, §4.2.23, hạn §3.2.25–28 | p.13–14, 40–41, 117–118, 261 |
| V1 | No | Q&A + Vietnamese verses | p.48–50, 75, 105, 128 |
| HS excerpt | No | per-Hóa meaning and placement | Hàm Số excerpt, HÓA LỘC/QUYỀN/KHOA/KỴ sections |
| DZ | **No 四化 system** | — | only the step labels 八書化曜 (l.12), 化曜吉凶 (l.46) |
| iztro (modern) | Yes | — | doc page `fortune/modern-minor/review-context.txt:2527–2536`; code `fortune/modern-decadal-mutagen/source-span.txt:35–87` |
| Runtime | Yes | — | `backend/src/data/tuHoaMap.json` |

**AI-reading count for W1.** The W1 verse rests on one transcription, K. The analysis agent re-read it (a visual check of the f76L crop), and so did the coordinator. All three are AI readings by the same model family, so they are not independent confirmations. They are best described as "re-read, consistent; still AI-only". No human has verified f76L.

**Qing column.** WS2 (Qing) supplies the Qing column below. W1 (Ming) and WS2 (Qing) are two editions of the 全書; T1, iztro and the runtime are later profiles.

## A. Natal Tứ Hóa: year stem → (祿, 權, 科, 忌)

Order evidence: W1 f77R c2 "如甲生人廉貞化祿破軍化權武曲化科太陽化忌是也" (AI). T1 p.13: "an Tứ Hóa theo thứ tự: Lộc, Quyền, Khoa, Kỵ". WS2 L84 has the same worked example: "如甲生人廉贞化禄、破军化权、武曲化科、太阳化忌是也". Heading gloss:
- W1 〔論生年干挨次而化〕 (f76L c7, AI).
- WS2 L76 "论生年干 挟火而化".

Both editions key the table to the **birth-year stem** (论生年干), so it is **calculation**. The second half of the gloss is a **witness variant**: W1 挨次而化 ("transform in order") vs WS2 挟火而化. WS2's 挟火 is not explained in the file, and whether it is a copying error is not decided here.

| Stem | W1 訣 raw (Ming, AI) | WS2 訣 raw (Qing) | Expanded (*inference*) | T1 §8.23 p.14 | iztro doc / code | Runtime tuHoaMap | Status |
|---|---|---|---|---|---|---|---|
| 甲 | 甲廉破武陽為伴 | 甲廉破武阳为伴 | 廉貞 破軍 武曲 太陽 | Liêm, Phá, Vũ, Thái Dương | 廉破武陽 | same | agree (both prints gloss this row: W1 f77R c2, WS2 L84) |
| 乙 | 乙機梁紫月交侵 | 乙机梁紫月交侵 | 天機 天梁 紫微 太陰 | Cơ, Lương, Tử Vi, Thái Âm | 機梁紫陰 | same | agree |
| 丙 | 丙同機昌廉貞位 | 丙同机昌廉贞位 | 天同 天機 文昌 廉貞 | Đồng, Cơ, Xương, Liêm | 同機昌廉 | same | agree |
| 丁 | 丁月同機巨門尋 | 丁月同机巨门寻 | 太陰 天同 天機 巨門 | Thái Âm, Đồng, Cơ, Cự | 陰同機巨 | same | agree (T1 worked example Đinh Mão) |
| 戊 | 戊貪月弼機為主 | 戊贪月弼机为主 | 貪狼 太陰 右弼 天機 | Tham, Thái Âm, Hữu Bật, Cơ | 貪陰右機 | same | agree. No 戊 variant in any file read. W1 and WS2 both write 弼 without 左/右. |
| 己 | [己/巳]武貪梁曲最平 | 己武贪梁曲最平 | 武曲 貪狼 天梁 文曲 | Vũ, Tham, Lương, Văn Khúc | 武貪梁曲 | same | agree (W1 glyph 己/巳 ambiguous; WS2 prints 己) |
| **庚** | **庚日武同相為首** | **庚日武阴同为首** | W1: 太陽 武曲 **天同 天相**; WS2: 太陽 武曲 **太陰 天同** | Thái Dương, Vũ, **Thái Âm, Thiên Đồng** | 陽武陰同 | same as T1 | **W1 (Ming) alone**: 科 and 忌 differ. WS2 (Qing) = T1 = iztro = runtime |
| **辛** | 辛巨陽曲昌至臨 | 辛巨阳曲昌至临 | 巨門 太陽 文曲 文昌 | Cự, **Thiên Lương**, Văn Khúc, Văn Xương | 巨陽曲昌 | Cự, Thái Dương, Khúc, Xương | **T1 alone** on 權 |
| **壬** | **壬梁紫府武宿是** | **壬梁紫府武宿是** | 天梁 紫微 **天府** 武曲 | Lương, Tử Vi, **Tả Phụ**, Vũ | 梁紫左武 | same as T1 | **W1 = WS2** (天府化科) vs **T1 = iztro = runtime** (左輔化科) |
| 癸 | 癸破巨陰貪狼停 | 癸破巨阴贪狼停 | 破軍 巨門 太陰 貪狼 | Phá, Cự, Thái Âm, Tham | 破巨陰貪 | same | agree |

WS2 locators: 甲–丁 L78; 戊–辛 L80; 壬 癸 L82.

Disagreements, recorded without resolving them:

- **D1 庚 — Ming only.**
  - W1 (Ming, AI) has 庚日武同相: 天同化科 and **天相化忌**.
  - WS2 (Qing) L80 has "庚日武阴同为首": 太陰化科 and 天同化忌. This matches T1, iztro and the runtime.
  - The W1 reading is therefore a Ming-edition reading not shared by the Qing edition. Two explanations remain possible: a genuine Ming variant, or a transcription error that the AI re-reads did not catch. Only human verification of f76L c10 can tell them apart.
  - Indirect evidence pulls both ways. WS1:286 (天同 Q&A) says "不宜六庚生人居酉地". Read against 天同化忌 under 庚 this fits, but 庚 also puts 擎羊 at 酉 (祿存 at 申). So it does not decide between the tables (*inference*).
- **D2 壬 — Ming and Qing agree against the later profiles.** W1 (Ming, AI) and WS2 (Qing) L82 both read 壬梁紫府武宿是, i.e. 天府化科. 左輔化科 appears only in T1, iztro and the runtime. No 全書 edition read here has 左輔 for 壬.
- **D3 辛 (T1 only).** The T1 text layer has Thiên Lương for Quyền in both PDF text extractions (pypdf extraction l.445; a second, scrambled extraction l.627–638 lists Thiên Lương twice in the Quyền column and Thái Dương only twice in the whole table). Every other witness has 太陽. W1-G f50L c7 (AI) "如辛生人則巨門化祿" confirms only 祿. Likely a T1 typo, but the page image was not checked.
- **D4 iztro self-description.** The iztro doc labels its table "以上為南派四化" and says "四化各派有所不同" (review-context.txt:2535–2536). That is a modern claim; no read witness names a 南派/北派 table.
- **Corroborated rows (AI commentary):**
  - 甲: W1-F f40R c9 "廉貞[化?]祿居亥破軍化權居丑".
  - 庚 祿: 太陽化祿 in 午 at WS3:611 and W1-shisi_A f61R c3. Tying this to 庚 is an *inference*: only 庚 gives 太陽化祿 in every table.
  - 辛 祿=巨門: W1-G f50L c7.

### Rule A1 (calculation)
- **Subject:** natal 化祿/權/科/忌.
- **Inputs:** birth-year stem.
- **Target:** the palace already holding the listed star. T1 p.14: "an Hóa Lộc ở cung đã an Thái Âm".
- **Profile:** 全書 Ming 訣 (W1) / 全書 Qing 訣 (WS2) / T1 / iztro / runtime, with table variants D1–D3. The W1 and WS2 rows differ only at 庚; WS2 and T1/iztro/runtime differ only at 壬 (and T1 alone at 辛).
- **Contradictions:** D1–D3.

## B. Other stem-derived transformations (not natal)

| ID | Rule | Inputs | Source | Profile | Status |
|---|---|---|---|---|---|
| B1 | Decadal (大限) 四化: the 大限 palace stem, from 五虎遁 on the birth-year stem, drives `getMutagensByHeavenlyStem` | 大限 palace stem | iztro `FunctionalAstrolabe._getHoroscopeBySolarDate` (source-analysis.md §2–3) | **modern iztro convention** | Already handled in docs/knowledge/research/fortune/modern-decadal-mutagen (decision status `ACCEPTED_SOURCE_SCOPED_PROJECTION`); cited, not repeated. **No classical or Vietnamese witness read here states a 大限 stem 四化.** |
| B2 | 流祿/流羊/流陀 by the flowing-year stem | 流年 stem | W1 f82R c4–8 安流祿流羊流陀訣 (AI); WS3:124 論羊陀迭并; T1 §4.3 p.268 | 全書 / T1 | Stem-derived but a **祿存 transform, not 四化**. Kept separate. |
| B3 | 流昌/流曲 | 流年 | WS1 卷一 TOC 1.8.17 "問流年昌曲若何" | 全書 | Not 四化; noted only. |

## C. Time-dependent (流年) 四化

- No classical witness read (W1, WS1, WS3, IZ3, W2) and no Vietnamese witness (T1, V1, HS excerpt) states a 流年-stem 四化. The 全書 reads the **natal** 化 through limits instead:
  - WS1:423 "小限逢之主進財入仕之喜。大限十年吉慶無疑"
  - WS1:435 "二限太歲交臨，斷然蹭蹬"
  - T1 §3.2.25–28 p.261 (Hóa in Hạn)
- WS3:151ff (W1-J 冊2 f37–44, AI) "子年太歲并小限到子宮入廟化吉" uses 化吉 for an outcome qualified by birth stem (e.g. "癸庚己生人發福"). It is **not** a 流年 四化 table.
- iztro computes yearly, age, monthly and daily mutagens (source-span.txt:1552–1589). This is a **modern convention only**.
- Runtime: `time/timeEngine.js` reports `tu_hoa_han: blocked`, `research.tu_hoa_han: 'BLOCKED_SOURCE'`. That is consistent with this finding.

## D. Flying transformations (飛星 / 宮干四化 / 自化)

**None of the read witnesses supports flying transformations or 宮干四化.**
- The term 飛星 does appear, with unrelated meanings:
  - W1 卷三 "安喪門白虎吊客官符四飛星訣" (f79, AI) is a set of four annual spirits.
  - DZ:186 "照膽經四言十八飛星直指序" is the DZ eighteen-star system.
- Neither describes stem-of-palace 化 projection.
- No 飛化, 自化 or 宮干 rule was found (grep over WS1, WS3, W1 transcriptions, W2, DZ).
- Any Phi Tinh rule must therefore come from a separately identified school source. Nothing here supports one.

## E. Interpretation of each 化

### E1. The 全書 Q&A (interpretation, profile 全書)

| ID | Star | Text (WS1 卷一; W2 same family adds lines) | Conditions |
|---|---|---|---|
| E1-L | 化祿 | WS1:423 "禄为福德之神。守身命官禄之位，科权相逢必作大臣之职"; "恶曜来临并羊陀火忌冲照，亦不为害" | Strongest in 身命 or 官祿 meeting 科/權; women "吉凑作命妇…杀凑平常" |
| E1-Q | 化權 | WS1:427 "权星掌判生杀之神。守身命科禄相逢出将入相"; "如逢羊陀耗使劫空，听谗贻累，官灾贬谪" | W2:528 adds "会巨门武曲必专大事" |
| E1-K | 化科 | WS1:431 "科星上界应试，主掌文墨之星"; "虽四杀冲破，亦为富贵" | W2:536 adds "最喜逢魁钺" and "但嫌截路空亡、旬空、亦畏忌天空" |
| E1-J | 化忌 | WS1:435 "忌为多管之神。守身命一生不顺"; WS1:437 "与忌同宫又兼四杀共处，即发财亦不佳" | W2:546 exceptions, see E2 (same passage WS2 L1285–1291) |

Elements and affinities: W1 f83L c10–f84R c1 (AI) "化祿屬土喜見祿存　化權屬木喜會巨門武曲", "化科屬水喜會魁鉞　化忌屬水即計都星". W2:94–97 matches.

Vietnamese element labels differ:

| Hóa | 全書 (W1, W2) | T1 p.40–41 | V1 p.128 | HS |
|---|---|---|---|---|
| Lộc | 土 | Mộc đới Thổ | Thổ | Mộc |
| Quyền | 木 | Mộc đới Thủy | Mộc | Thủy |
| Khoa | 水 | Mộc đới Thủy | Thủy | Thủy |
| Kỵ | 水 | Thủy | Thủy | Thủy |

**Lexical warning (not the stem 化 stars):**
- 陀羅 "化氣曰忌": WS1:448; W1 f83L c7 "陀羅屬金北斗助星化忌".
- 太陽 "後化貴化祿": WS1:266.
- 太陰 "化祿與日為配": WS1:307.
- 天同 "化祿為善": WS1:286.
- 化吉 / 化凶 as generic outcome words: WS3:8–39.

These are 化氣 or outcome words and must not be mapped to the 化祿/化忌 stars. The TERMINOLOGY_STANDARD (docs/knowledge/research/full-knowledge-audit/TERMINOLOGY_STANDARD.md:39) already flags that "Kỵ" can mean Hóa Kỵ or Đà La.

### E2. Palace and brightness conditions on the 化 themselves

| ID | Rule | Source | Kind / profile |
|---|---|---|---|
| E2-1 | 化忌 good-exceptions: 太陽 寅卯辰巳午 化忌 and 太陰 酉戌亥子 化忌 "為福論"; "若日月陷地化忌，主大兇"; 廉貞 亥 化忌; 水命人 not harmed | W2:546 (WS2 L1290 has the simplified form 主大凶) | interpretation, 全書 (iztro-hosted text) |
| E2-2 | "忌星入廟反為佳，縱有官災亦不傷" | W2:552; V1 p.49 quotes it | interpretation |
| E2-3 | 化祿 useless in 子午申酉 | W1-F f41L c9 (AI) "子／午申酉宮雖化祿無用亦主孤貧" | interpretation, 全書 commentary |
| E2-4 | 化祿 useless in 辰戌丑未 (墓) | WS1:593 / W1-G f50R c2 "化祿還為好休向墓中藏"; c3 commentary "辰／戌丑未四宮雖化吉無用" (AI); T1 p.118 Phú giải agrees | interpretation |
| E2-5 | Hóa Kỵ đắc địa Thìn Tuất Sửu Mùi; with Nhật Nguyệt at Sửu Mùi it makes them "thêm rực rỡ" | T1 §3.26 p.41; HS Hóa Kỵ §4a | T1 / HS profile |
| E2-6 | Hóa Kỵ miếu Tý Hợi; vượng Dần Mão Dậu Thân | V1 p.49–50 (labelled as Vietnamese tradition: "tiền nhân Việt") | V1 / Vietnamese folk-verse profile |
| E2-7 | Lộc good at Tý Ngọ Mão Dậu; Quyền miếu Dần Mão Tị Hợi; Khoa Hợi Dần Thân Tị | V1 p.48 phú nôm. V1 also says the 全書 does not state 化 brightness. | V1 profile |
| E2-8 | Lộc vượng Thìn Tuất Sửu Mùi Dần Mão, hãm Tý Ngọ Thân Dậu; Quyền đắc tứ mộ, hãm Tý Ngọ Thân Dậu Hợi; Khoa has no hãm | HS (excerpt) | HS profile |
| E2-9 | 祿權科忌 chart, two editions. **W1** f88R (Ming, AI-K): no branch labels printed; K assigned branches by ring position. **WS2** 禄权科忌图 L489–513 (Qing): branch labels printed in every cell. Cell phrases (WS2 wording): 申 "科禄得地。权忌不得地。"; 子 "禄权不得地。忌星不凶。"; 卯 "忌星得地"; 巳/午 "忌星凶"; 辰/未 "忌无用"; 戌 "忌星重重"; 亥/寅 "忌星不宜"; 丑 "忌星不忌" | W1 冊1 f88R; WS2 L489–513 | interpretation/brightness, 全書 (Ming and Qing) |

**E2-9 cell-by-cell check of K's ring assignment against WS2's labels.** WS2 reads each cell vertically, right column first.

| branch | K (W1, AI; branch by ring position) | WS2 (labelled) | result |
|---|---|---|---|
| 巳 | 科祿福慢　忌星凶 | 科禄福慢。忌星凶。 | same |
| 午 | 科星得地　祿不得地　忌星凶 | 科星得地，禄不得地。忌星凶。 | same |
| 未 | 科權福慢　怕殺為禍　忌無用 | 科权福慢，怕杀为祸。忌无用。 | same |
| 申 | 科祿得地　權忌不得地 | 科禄得地。权忌不得地。 | same |
| 酉 | 科祿不得地　權忌不得地 | 权忌不得地。权忌不得地。 | **variant**: first phrase K 科祿不得地 vs WS2 权忌不得地 (WS2 repeats its phrase) |
| 戌 | 科權福祿厚怕殺沖　忌星重 | 科权福禄厚怕杀冲。忌星重重。 | variant: WS2 adds a second 重 |
| 亥 | 忌星不宜 | 忌星不宜。 | same (one column in both) |
| 子 | 祿權不得地　忌星不凶 | 禄权不得地。忌星不凶。 | same |
| 丑 | 科權福祿　[際?]木怕殺　忌星不忌 | 科权福禄紧不怕杀。忌星不忌。 | **K misread**: K's uncertain "[際?]木" stands where WS2 has 紧不 (WS2: 科权福禄紧不怕杀); the K reading is not used further |
| 寅 | 科權福祿慢有殺破財　忌星不宜 | 科权福禄慢，有杀破财。忌星不宜。 | same |
| 卯 | 科權喜怕殺湊合　忌星得地 | 科权喜怕杀凑合。忌星得地。 | same |
| 辰 | 科祿福重　沖殺為[災/灾]　忌無用 | 科禄福重，冲杀为灾，忌无用。 | same (WS2 灾) |

Result: at every one of the 12 ring positions, K's cell matches the WS2 cell with the same position (apart from the variants listed). So **K's branch assignment is confirmed at all 12 cells**. The 化 phrases at 卯 (忌星得地), 子 (忌星不凶) and the rest are therefore tied to their branches by a labelled witness, not by inference. Remaining differences: 丑 (K misread), 酉 (first phrase), 戌 (重 vs 重重). WS2 is a Qing digital transcription; the 酉/戌 differences may be Ming–Qing variants or K errors (undecided).

Contradictions:
- E2-3 and E2-4 (全書) against E2-7 and E2-8.
- E2-4 (墓 useless for 祿) against HS 祿 vượng at Thìn Tuất Sửu Mùi.
- E2-5 against E2-6 against E2-9 for 化忌.
- These are kept as separate profiles.

### E3. Interaction rules with palaces and major stars (interpretation)

| ID | Rule (quote) | Source | Profile | Note |
|---|---|---|---|---|
| F1 | "科權祿合富貴雙全" | WS3:607 | 全書 | |
| F2 | "權祿重逢財官雙美" / "權祿重逢殺湊虛譽之隆" | WS3:609, 612 | 全書 | killer stars reverse it |
| F3 | "科名陷於凶神苗而不秀"; note "如日戌，月卯，化科陷地，或又加羊陀劫空" | WS3:613; W1-F f41L c6–7 (AI) "太陽在戌化科太陰／在卯" | 全書 | **Contradiction:** no stem table read (W1, WS2, T1, iztro, runtime) ever assigns 化科 to 太陽, so 太陽在戌化科 is not computable. 太陰化科 occurs (W1/WS2/T1 癸; WS2/T1/iztro 庚). V1 p.153 renders it as Nhật Tuất / Nguyệt Mão with Hóa Khoa. |
| F4 | "禄逢冲破，吉处藏凶" | WS1:22; W1-G 冊1 f6R c4 (太微賦, AI) | 全書 太微賦 | **Lexical:** 祿 could be 祿存 or 化祿. V1 p.48 applies it to Lộc Tồn ("Lộc phùng xung phá…"). Keep unmapped. |
| F5 | "太陽化忌是非日有目還傷" | WS3:381; W1-D f49R c7 (AI) | 全書 | 化忌 with 日. T1 p.118 / HS: "Kỵ gặp Nhật, Nguyệt…" eye illness. |
| F6 | 天同戌: WS1:597 (骨髓賦) "天同戌宮為反背，丁人化吉主大貴"; WS3:360 "天同戌宮為反背丁人命遇反為佳"; **W1-D f48R c8 (AI) "天同戌宮化忌丁人命遇反為佳"**; W2:546 "天同在戌化忌，丁生人遇吉"; T1 p.64 "Thiên Đồng Tuất cung Hóa Kỵ, Đinh nhân…"; V1 p.28 | multiple | 全書 / T1 / V1 | **Witness variant:** Ming 卷五 reads 化忌 where Qing WS3 reads 為反背. **Calculation conflict:** every table gives 丁 天同化權 and 丁 化忌 = 巨門. 天同 and 巨門 share a palace only at 丑/未 (*inference*), so Hóa Kỵ cannot be in 戌 with 天同 for a 丁 native. T1's "gặp Kỵ đồng cung" reading is therefore not computable under T1's own table. |
| F7 | 巨門辰: WS1:598 "巨门辰戌为陷地，辛人化吉禄峥嵘"; WS3:502 / W1-E f56R c4 (AI) "巨門辰宮化忌辛人命遇反為奇"; W2:546; T1 p.90; V1 p.34 | multiple | 全書 / T1 / V1 | 骨髓賦 says 化吉; 同位垣 says 化忌. Every table gives 辛 巨門化祿 (W1-G f50L c7 commentary: "辛生人則巨門化祿在辰"). 化忌 under 辛 is 文昌, which can share 辰 (*inference*); T1 reads it as "Cự, Kỵ tọa thủ đồng cung". |
| F8 | "巨機酉上化吉者縱有財官也不終", "加化忌尤凶" | WS3:501; W1-E f56R c2–3 (AI); W1-G f50L c8–9 | 全書 | |
| F9 | 夾: "科權祿夾命" = 夾貴; "命嫌化忌又兼此三夾者為之夾敗" | W1-shisi_A f61R c10, f61L c7 (AI); WS3:631 | 全書 | flanking geometry |
| F10 | 甲第登庸格 "科星在命權星或祿來朝"; 科權祿主格 verse; 仰面朝斗 "照處還須科祿迎" | W1-shisi_A f63R c2–6, f63L c4–6 (AI); WS3:610 "科命權朝登庸甲第" | 全書 一十四等訣 | |
| F11 | 暗祿 / 明祿暗祿: "祿存逢祿主三合照命"; 甲 亥 化祿 + 寅 祿存 合 | W1-shisi_A f63R c7 (AI); W1-G f50R c7 (AI); V1 p.153 renders it with Hóa **Khoa** (科明祿暗) | 全書 / V1 | 化祿 vs 化科 wording differs between W1-G and V1 |
| F12 | 兩重華蓋 "祿存化祿坐命遇空刼" | W1-C 冊1 f72L c10 (AI); WS1:859 | 全書 | |
| F13 | 化祿子午 遷移 "夫子文章冠世" | WS3:611; W1-shisi_A f61R c2–3 (AI) | 全書 | example of 夾貴: "命安在子宮，祿在亥宮，權在丑宮" |
| F14 | 權祿 in 奴僕 "縱然官貴也奔波"; 權祿 in 財福 "處世榮華" | WS3:615–616; W1-F f41R c8–9 (AI) | 全書 | |
| F15 | 化忌 with 巨門 + 太歲官符 → 官非 | W1-G f52R c5–8 (AI); WS1:609–610 | 全書 骨髓賦 | |
| F16 | 化忌 thresholds in 定格 (陷 + 殺 + 化忌 → 下格) | WS3:21–37; W1-I 冊2 f29L+ (AI) | 全書 論人命入格 | generic modifier |
| F17 | T1 Hóa Kỵ with Liêm Tham at Tỵ Hợi "chế được tánh hung"; Hóa Kỵ with Cự "tai họa khủng khiếp" | T1 §3.26 p.41 | T1 | contrasts with W2:546 "廉貞在亥化忌" as an exception |

## F. Runtime discrepancies (observations for Codex; no code proposed)

1. **Table profile.** `tuHoaMap.json` equals the iztro default table exactly (庚 陽武陰同, 壬 梁紫左武, 戊 貪陰右機). It also equals T1 §8.23 except 辛 Quyền. It equals the Qing 訣 (WS2) except 壬 科 (runtime 左輔, WS2 天府). It differs from the Ming 訣 (W1, AI) at 庚 (科/忌) and 壬 (科). The runtime has no profile or variant switch.
2. **Thiên Tướng hóa Kỵ.** `formulaV1.mjs:522–537` (Hình Kỵ Giáp Ấn) says "the registered tứ hóa table never assigns Hóa Kỵ to Thiên Tướng". The Ming 訣 (W1, AI) does, for 庚 (庚日武同相). The Qing 訣 (WS2 L80 庚日武阴同) does not. So the only candidate witness for a 天相化忌 variant is the Ming reading, and it needs human verification of f76L c10 first.
3. **Application.** `engine/tuviRules.mjs:249–257` adds Hóa names to every palace containing the listed source star. Hóa Kỵ goes to `addBad`, the others to `addGood`. `normalizeChart.js:72–89` links each Hóa instance to its source star (`same_palace` or `unresolved`). The stem is the lunar-year `canYearIndex`. The year-boundary convention was not examined here.
4. **Brightness of Hóa.** `starStatus.json`:
   - Hóa Kỵ is **H in all 12 palaces**. This contradicts T1 §3.26 (đắc at Thìn, Tuất, Sửu, Mùi), V1 (miếu Tý Hợi), W1 f88R / WS2 L489–513 (忌星得地 at 卯, 忌星不凶 at 子; branch labels printed in WS2) and W2:552 ("忌星入廟反為佳").
   - Hóa Lộc is M at 子, 寅, 申, 戌 and V at 亥, but H at 辰, 巳, 午, 酉. This conflicts with W1-F (子午申酉 化祿無用), with HS (Lộc hãm Tý Ngọ Thân Dậu; vượng at the four tombs and Dần Mão) and with W1 f88R / WS2 禄权科忌图 (子 禄权不得地; 辰 科禄福重).
   - None of the four Hóa rows matches any witness table (consistent with CP2 handoff H-S5).
5. **Temporal.** `timeEngine.js` blocks `tu_hoa_han`. The modern decadal mutagen lives only in `time/modernMajor.js:70–89` under `MODERN_MAJOR_MUTAGEN_PROFILE`. This is consistent with §B and §C: no classical witness supports either.
6. **Not modelled** (observation only): any 化 brightness exceptions (E2), the 化氣 lexical uses (E1 warning), and the 丁 天同 / 辛 巨門 化忌 claims (F6, F7) that are not computable from the table.

## G. Open items

- Human verification of W1 f76L c10 (庚日武同相) and c10 末 (壬梁紫府武). For 庚 the Qing WS2 reads 日武阴同, so the Ming reading is the only witness for 天同化科/天相化忌. For 壬 both editions agree on 府.
- What WS2's heading gloss 挟火而化 means (vs W1 挨次而化), and whether either is a copying error.
- 祿權科忌 chart: the branch assignment is **closed** (confirmed by WS2's labels, §E2-9). Still open: the 酉 first phrase (K 科祿不得地 vs WS2 权忌不得地) and 戌 重/重重, which need the Ming image read by a human.
- A render of the T1 p.14 image to settle D3.
- An edition independent of the Qing Wikisource family (another Ming or early Qing print) to test the W1 庚 reading.
