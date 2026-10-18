# Brightness provenance (source-scoped)

Data: [BRIGHTNESS_PROVENANCE.json](BRIGHTNESS_PROVENANCE.json). Counts can be re-run with [counts.mjs](counts.mjs).

This file covers where the runtime brightness marks come from. It does not choose a default table, and it does not propose values. The cross-witness matrix of the 14 major stars is wave-2 [BRIGHTNESS_SOURCE_MATRIX.md](../../knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.md), and it is not repeated here.

**Polarity rule.** A hard conflict is runtime + (M, V, Đ) against witness − (the 陷 family, hãm, 忌星凶), or the reverse. 不得地, 利益, 平和, bình hòa and B never count as a hard conflict. Text claims such as 無用 or bất tắc are counted separately. This crosswalk is a tool for finding cells. It does not claim that two grade words mean the same thing.

## 1. The 14 major stars: runtime = T1 §3, 168 of 168 cells

The T1 §3 lines (Tân Biên p.33–39, pypdf text layer L1027–1214) were re-parsed independently of the wave-2 script: Miếu/Vượng/Đắc/Hãm địa, plus Bình hòa for Tử Vi and Thiên Phủ.

- T1 lists every branch for every star, so no cell had to be filled by assumption.
- `starStatus.json` equals T1 in all 168 cells. This confirms wave 2.
- The comparison is against the same T1 text layer, so a T1 extraction error would be shared. The page-image checks remain HW-09.

## 2. The provenance label is wrong in two ways

`backend/src/engine/tuviRules.mjs:28` says the table is the 14-star table "theo Tử Vi Đẩu Số Toàn Thư".

1. **Source.** The table is T1. It is not a Chinese 全書 table: WQC vs T1 shows 16 hard polarity conflicts, which the runtime inherits (wave-2 §A.4). It is also not V1, Vũ Tài Lục, whose Vietnamese title is also "Tử Vi Đẩu Số Toàn Thư". Comparing the runtime with V1 gives 140 single-label cells, 82 identical, 58 with a different label and 3 hard conflicts (天機 丑/未, 貪狼 午).
2. **Scope.** `starStatus.json` has 22 rows, not 14. The other eight rows (Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn and the four Hóa) have no single source. §3 audits them cell by cell. The marks also appear in the chart output (`getStarStatus` is applied in addGood/addBad, tuviRules.mjs:114–116).

Wave-2 H-B1 already proposed the relabel. What is new here is the scope point and the V1 reading of the title. See CODEX_PROPOSALS CP-B1.

### Summary of the eight rows

| Row | Verdict | Runtime cells in conflict | New in wave 3 |
| --- | --- | --- | --- |
| Văn Xương | UNSOURCED_CONFLICTING | 丑寅卯巳午未戌 | conflicts with every 全書 table (丑巳 廟 everywhere), not only with T1 |
| Văn Khúc | UNSOURCED_CONFLICTING | 丑寅辰巳戌亥 | same |
| Thiên Mã | PARTIAL_T1 | — (申 Đ has no source; 亥 H rests on T1 prose only) | confirms wave 2 |
| Lộc Tồn | GENERIC_STATEMENT | — (4 marks at impossible branches 丑辰未戌) | confirms wave 2 |
| Hóa Kỵ | UNSOURCED_CONFLICTING | 子丑寅卯辰未申酉戌亥 | adds V1 cells and the 全書 chart 卯 cell |
| Hóa Lộc | UNSOURCED_CONFLICTING | 子辰午申酉戌 | **new** cell-level audit |
| Hóa Quyền | UNSOURCED_CONFLICTING | 丑寅未申酉 | **new** |
| Hóa Khoa | UNSOURCED_PARTIAL | — | **new**: no grade conflict, but no witness has a 12-cell table |

In total, 34 runtime cells across the eight rows conflict with at least one witness, and 4 more are marked at impossible branches. Of the 34, the Hóa Lộc/Quyền/Khoa cells (11) and the per-cell 全書 conflicts for Xương/Khúc were not itemized in wave 2. The T1 conflicts were (H-B2, H-S5).

## Answers to the brief

- **Văn Xương / Văn Khúc.** The runtime H marks at 丑 and 巳 contradict every witness that grades those branches: 廟 in W1V, W1C, WQC, WS3 and W2; đắc in T1; miếu in V1. They are not an extraction artefact of T1 that we could find. No rotation or reflection of any witness row reproduces the runtime row (diagnostic in SELF_CRITIQUE.md).
- **Hóa Kỵ.** The runtime gives hãm in all 12 palaces. T1 §3.26 (L1297) gives đắc at Thìn, Tuất, Sửu and Mùi, and the 全書 chart gives 卯 忌星得地 in both editions. The runtime agrees only at 巳/午 (忌星凶). W2:552 「忌星入廟反為佳」 assumes that 化忌 can be 入廟, which an all-hãm table cannot express.
- **Thiên Mã.** 寅/巳 Đ = T1. 亥 H matches only the T1 sentence "tọa thủ tại Hợi (Cùng Đồ Mã)" (L1358). 申 Đ: no source found in the witnesses read.
- **Lộc Tồn.** All-M follows the generic 「十二宮中皆入廟」 statement (W1V, WS3, V1). The Ming chart W1C grades 寅/巳/亥 as 得地.

## 3. The eight supporting rows, cell by cell

### 文昌 Văn Xương — **UNSOURCED_CONFLICTING**

Matches no witness. H at 丑 and 巳 contradicts every witness that grades them (all 全書 tables 廟; T1 đắc; V1 miếu). Wave 2 reported the T1 conflicts; the conflict with the 全書 tables is listed here per cell.

| witness | 子 | 丑 | 寅 | 卯 | 辰 | 巳 | 午 | 未 | 申 | 酉 | 戌 | 亥 | source |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **RT** | Đ | H | H | Đ | Đ | H | Đ | H | Đ | Đ | Đ | Đ | backend/src/data/starStatus.json |
| W1V | 地 | 廟 | 失陷 |  | 地 | 廟 | 失陷 |  | 地 | 廟 | 失陷 |  | W1-卷五 D L154 |
| W1C | 得地 | 廟 | 落陷 | 旺 | 得地 | 廟 | 落陷 | 利益 | 得地 | 廟 | 落陷 | 利益 | W1-卷三圖 w1-transcriptions/w1_juan3_K.txt L187–192 (冊1 f88L 子–巳) + L196–201 (f89R 午–亥) |
| WQC | 得地 | 廟 | 落陷 | 利益 | 得地 | 廟 | 落陷 | 利益 | 得地 | 廟 | 落陷 | 利益 | WS2 L517–565 (十二宮廟旺 chart; each branch row printed, e.g. 子 = L519–521) |
| WS3 | 地 | 廟 | 陷 |  | 地 | 廟 | 陷 |  | 地 | 廟 | 陷 |  | WS3 L409 = IZ3 L349 |
| W2 | 得地 | 入廟 | 得地 | 利益 | 得地 | 入廟 | 得地 | 利益 | 得地 | 入廟 | 得地 | 利益 | W2 L389; W2 L390; W2 L391; W2 L392 |
| WS1 |  |  |  | 嫌 | 旺地 | 旺地;得地 | 利 |  |  | 嫌;得地 |  |  | WS1 L360; WS1 L371 |
| T1 |  | đắc |  |  | đắc | đắc |  | đắc |  |  | đắc | đắc | T1 L1241 (p.39) |
| V1 | lợi | miếu | hãm | lợi | lợi | miếu | hãm | lợi | lợi | miếu | hãm | lợi | V1 L1790–1791 (p.41) |

| witness | compared | agree | hard conflict | text-claim conflict |
|---|---:|---|---|---|
| W1V | 9 | 子寅辰申酉 | 丑巳午戌 | — |
| W1C | 10 | 子寅卯辰申酉 | 丑巳午戌 | — |
| WQC | 9 | 子寅辰申酉 | 丑巳午戌 | — |
| WS3 | 9 | 子寅辰申酉 | 丑巳午戌 | — |
| W2 | 9 | 子辰午申酉戌 | 丑寅巳 | — |
| WS1 | 3 | 辰 | 卯巳 | — |
| T1 | 6 | 辰戌亥 | 丑巳未 | — |
| V1 | 12 | 子寅卯辰申酉亥 | 丑巳午未戌 | — |

Runtime cells in conflict with at least one witness: **丑寅卯巳午未戌**.

### 文曲 Văn Khúc — **UNSOURCED_CONFLICTING**

Matches no witness; H at 丑 辰 巳 亥 against 廟/得地/旺 in the 全書 tables and đắc in T1.

| witness | 子 | 丑 | 寅 | 卯 | 辰 | 巳 | 午 | 未 | 申 | 酉 | 戌 | 亥 | source |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **RT** | Đ | H | Đ | Đ | H | H | H | Đ | Đ | Đ | Đ | H | backend/src/data/starStatus.json |
| W1V | 廟 | 廟 |  | 旺 | 廟 | 廟 | 陷 | 旺 |  | 廟 | 陷 | 旺 | W1-卷五 D L161 |
| W1C | 廟 | 廟 | 平和 | 利益 | 得地 | 廟 | 落陷 | 旺 | 得地 | 廟 | 落陷 | 旺 | W1-卷三圖 w1-transcriptions/w1_juan3_K.txt L187–192 (冊1 f88L 子–巳) + L196–201 (f89R 午–亥) |
| WQC | 得地 | 廟 | 平和 | 旺 | 得地 | 廟 | 落陷 | 旺 | 得地 | 廟 | 落陷 | 旺 | WS2 L517–565 (十二宮廟旺 chart; each branch row printed, e.g. 子 = L519–521) |
| WS3 | 地 | 廟 | 陷 |  | 地 | 廟 | 陷 |  | 地 | 廟 | 陷 |  | WS3 L416 = IZ3 L355 |
| W2 | 得地 | 入廟 | 和平 | 旺地 | 得地 | 入廟 | 陷地 | 旺地 | 得地 | 入廟 | 陷地 | 旺地 | W2 L404; W2 L405; W2 L406; W2 L407 |
| WS1 |  |  |  | 旺地 |  | 得地 | 陷宮 | 旺地 |  | 得地 | 陷宮 | 旺地 | WS1 L367; WS1 L367; WS1 L371 |
| T1 |  | đắc |  |  | đắc | đắc |  | đắc |  |  | đắc | đắc | T1 L1241 (p.39) |
| V1 | miếu | miếu |  | vượng | miếu | miếu | hãm | vượng |  | miếu | hãm | vượng | V1 L1858–1859 (p.43) |

| witness | compared | agree | hard conflict | text-claim conflict |
|---|---:|---|---|---|
| W1V | 10 | 子卯午未酉 | 丑辰巳戌亥 | — |
| W1C | 10 | 子午未申酉 | 丑辰巳戌亥 | — |
| WQC | 11 | 子卯午未申酉 | 丑辰巳戌亥 | — |
| WS3 | 9 | 子午申酉 | 丑寅辰巳戌 | — |
| W2 | 11 | 子卯午未申酉 | 丑辰巳戌亥 | — |
| WS1 | 7 | 卯午未酉 | 巳戌亥 | — |
| T1 | 6 | 未戌 | 丑辰巳亥 | — |
| V1 | 10 | 子卯午未酉 | 丑辰巳戌亥 | — |

Runtime cells in conflict with at least one witness: **丑寅辰巳戌亥**.

### 天馬 Thiên Mã — **PARTIAL_T1**

寅/巳 Đ = T1 đắc; 亥 H has only a T1 prose basis (Cùng Đồ Mã); 申 Đ has no source found.

| witness | 子 | 丑 | 寅 | 卯 | 辰 | 巳 | 午 | 未 | 申 | 酉 | 戌 | 亥 | source |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **RT** |  |  | Đ |  |  | Đ |  |  | Đ |  |  | H | backend/src/data/starStatus.json |
| W1C |  |  | 廟 |  |  |  |  |  |  |  |  |  | W1-卷三圖 w1-transcriptions/w1_juan3_K.txt L187–192 (冊1 f88L 子–巳) + L196–201 (f89R 午–亥) |
| T1 |  |  | đắc |  |  | đắc |  |  |  |  |  |  | T1 L1335 (p.42) |
| T1_TEXT |  |  |  |  |  |  |  |  |  |  |  | bất tắc (text) | T1 L1358 (p.42) |

| witness | compared | agree | hard conflict | text-claim conflict |
|---|---:|---|---|---|
| W1C | 1 | 寅 | — | — |
| T1 | 2 | 寅巳 | — | — |
| T1_TEXT | 1 | 亥 | — | — |

Runtime cells in conflict with at least one witness: **none**.

### 祿存 Lộc Tồn — **GENERIC_STATEMENT**

All-M row = the 全書 statement 十二宮中皆入廟 (W1V, WS3) and V1; it also marks the 4 branches where 祿存 cannot stand. W1C grades 寅巳亥 得地, not 廟.

| witness | 子 | 丑 | 寅 | 卯 | 辰 | 巳 | 午 | 未 | 申 | 酉 | 戌 | 亥 | source |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **RT** | M | M | M | M | M | M | M | M | M | M | M | M | backend/src/data/starStatus.json |
| W1V | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | W1-卷五 E L180 |
| W1C | 廟 |  | 廟(祿)/得地 | 廟 |  | 得地 | 廟 |  |  |  |  | 得地 | W1-卷三圖 w1-transcriptions/w1_juan3_K.txt L187–192 (冊1 f88L 子–巳) + L196–201 (f89R 午–亥) |
| WQC | 廟 |  | 廟 | 廟 |  | 廟 | 廟 |  | 廟 | 廟 |  | 廟 | WS2 L517–565 (十二宮廟旺 chart; each branch row printed, e.g. 子 = L519–521) |
| WS3 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | 入廟 | WS3 L589 = IZ3 L508 |
| V1 | miếu | miếu | miếu | miếu | miếu | miếu | miếu | miếu | miếu | miếu | miếu | miếu | V1 L2026 (p.47) |

| witness | compared | agree | hard conflict | text-claim conflict |
|---|---:|---|---|---|
| W1V | 12 | 子丑寅卯辰巳午未申酉戌亥 | — | — |
| W1C | 6 | 子寅卯巳午亥 | — | — |
| WQC | 8 | 子寅卯巳午申酉亥 | — | — |
| WS3 | 12 | 子丑寅卯辰巳午未申酉戌亥 | — | — |
| V1 | 12 | 子丑寅卯辰巳午未申酉戌亥 | — | — |

Runtime cells in conflict with at least one witness: **none**; runtime marks at structurally impossible branches: **丑辰未戌**.

### 化忌 Hóa Kỵ — **UNSOURCED_CONFLICTING**

All-H row conflicts with T1 (đắc 辰戌丑未), V1 (miếu 子亥, vượng 寅卯申酉) and the 全書 chart (卯 忌星得地). Only 巳/午 (忌星凶) agree.

| witness | 子 | 丑 | 寅 | 卯 | 辰 | 巳 | 午 | 未 | 申 | 酉 | 戌 | 亥 | source |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **RT** | H | H | H | H | H | H | H | H | H | H | H | H | backend/src/data/starStatus.json |
| W1C | 忌星不凶 | 忌星不忌 | 忌星不宜 | 忌星得地 | 忌無用 | 忌星凶 | 忌星凶 | 忌無用 | 權忌不得地 | 權忌不得地 | 忌星重 | 忌星不宜 | W1-卷三 祿權科忌圖 w1-transcriptions/w1_juan3_K.txt L170–181 |
| WQC | 忌星不凶 | 忌星不忌 | 忌星不宜 | 忌星得地 | 忌无用 | 忌星凶 | 忌星凶 | 忌无用 | 权忌不得地 | 权忌不得地 | 忌星重重 | 忌星不宜 | WS2 L489–513 禄权科忌图 (vertical cells; 巳午未申 L490–494, 辰/酉 L496–500, 卯/戌 L502–506, 寅丑子亥 L508–512) |
| T1 |  | đắc |  |  | đắc |  |  | đắc |  |  | đắc |  | T1 L1297 (p.41) |
| V1 | miếu |  | vượng | vượng |  |  |  |  | vượng | vượng |  | miếu | V1 L2128–2129 (p.49) |

| witness | compared | agree | hard conflict | text-claim conflict |
|---|---:|---|---|---|
| W1C | 3 | 巳午 | 卯 | — |
| WQC | 3 | 巳午 | 卯 | — |
| T1 | 4 | — | 丑辰未戌 | — |
| V1 | 6 | — | 子寅卯申酉亥 | — |

Runtime cells in conflict with at least one witness: **子丑寅卯辰未申酉戌亥**.

### 化祿 Hóa Lộc — **UNSOURCED_CONFLICTING**

NEW cell-level audit: conflicts with W1-F (子午申酉 無用) at 子 and 申, with the 墓 rule at 戌, with V1 at 午 and 酉, with H1 at 子 申 辰. No witness matches the row.

| witness | 子 | 丑 | 寅 | 卯 | 辰 | 巳 | 午 | 未 | 申 | 酉 | 戌 | 亥 | source |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **RT** | M | B | M | B | H | H | H | B | M | H | M | V | backend/src/data/starStatus.json |
| W1F_TEXT | 無用 (text) |  |  |  |  |  | 無用 (text) |  | 無用 (text) | 無用 (text) |  |  | W1 w1_gusui_F.txt:70 (AI) |
| WS1_TEXT |  | 無用 (text) |  |  | 無用 (text) |  |  | 無用 (text) |  |  | 無用 (text) |  | WS1:593; W1-G f50R c3 note 辰戌丑未 (wave-2 TU_HOA E2-4) |
| WQC | 不得地 |  |  |  |  |  | 不得地 |  | 得地 |  |  |  | WS2 L489–513 (禄权科忌图, branch labels printed): 申 科禄得地, 午 禄不得地, 子 禄权不得地 |
| V1 | tốt tươi |  |  | tốt tươi |  |  | tốt tươi |  |  | tốt tươi |  |  | V1 L2087 (p.48) (phú nôm, not the 全書; V1 L2084 says the 全書 gives no 化 grades) |
| H1 | hãm | vượng | vượng | vượng | vượng |  | hãm | vượng | hãm | hãm | vượng |  | H1 hs.nfc.txt:6676–6678 |

| witness | compared | agree | hard conflict | text-claim conflict |
|---|---:|---|---|---|
| W1F_TEXT | 4 | 午酉 | — | 子申 |
| WS1_TEXT | 4 | 辰 | — | 戌 |
| WQC | 1 | 申 | — | — |
| V1 | 4 | 子 | 午酉 | — |
| H1 | 10 | 寅午酉戌 | 子辰申 | — |

Runtime cells in conflict with at least one witness: **子辰午申酉戌**.

### 化權 Hóa Quyền — **UNSOURCED_CONFLICTING**

NEW: conflicts with V1 at 寅 and H1 at 丑 未 申 酉.

| witness | 子 | 丑 | 寅 | 卯 | 辰 | 巳 | 午 | 未 | 申 | 酉 | 戌 | 亥 | source |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **RT** | H | H | H | M | M | M | H | H | M | M | V | B | backend/src/data/starStatus.json |
| WQC | 不得地 |  |  |  |  |  |  |  | 不得地 | 不得地 |  |  | WS2 L489–513 (禄权科忌图, branch labels printed): 子 禄权不得地, 申/酉 权忌不得地 |
| V1 |  |  | miếu | miếu |  | miếu |  |  |  |  |  | miếu | V1 L2090 (p.48) (phú nôm) |
| H1 | hãm | đắc |  |  | đắc |  | hãm | đắc | hãm | hãm | đắc | hãm | H1 hs.nfc.txt:6852–6860 ("có sách ghi nhận", unattributed) |

| witness | compared | agree | hard conflict | text-claim conflict |
|---|---:|---|---|---|
| WQC | 0 | — | — | — |
| V1 | 4 | 卯巳 | 寅 | — |
| H1 | 9 | 子辰午戌 | 丑未申酉 | — |

Runtime cells in conflict with at least one witness: **丑寅未申酉**.

### 化科 Hóa Khoa — **UNSOURCED_PARTIAL**

NEW: agrees with the 全書 chart at 午 (科星得地); no grade-word conflict, but 申 (科禄得地 in the chart, tốt in V1) is runtime B. No witness gives a 12-cell 化科 table.

| witness | 子 | 丑 | 寅 | 卯 | 辰 | 巳 | 午 | 未 | 申 | 酉 | 戌 | 亥 | source |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **RT** | V | B | M | M | V | V | M | Đ | B | V | V | B | backend/src/data/starStatus.json |
| WQC |  |  |  |  |  |  | 得地 |  | 得地 |  |  |  | WS2 L489–513 (禄权科忌图, branch labels printed): 午 科星得地, 申 科禄得地 |
| W1C |  |  |  |  |  |  |  |  |  | 不得地 |  |  | W1 w1_juan3_K.txt:171 (AI) (酉; WS2 prints 权忌不得地 here) |
| V1 |  |  | tốt (verse) |  |  | tốt (verse) |  |  | tốt (verse) |  |  | tốt (verse) | V1 L2093 (p.48) (phú nôm) |

| witness | compared | agree | hard conflict | text-claim conflict |
|---|---:|---|---|---|
| WQC | 2 | 午 | — | — |
| W1C | 0 | — | — | — |
| V1 | 4 | 寅巳 | — | — |

Runtime cells in conflict with at least one witness: **none**.

## 4. Graded by some witness, no runtime mark

| Star | Witnesses | Locator |
| --- | --- | --- |
| Kình Dương / Đà La | 全書 tables (W1V, W1C, WQC, WS3, W2) and T1 (đắc 辰戌丑未) | wave-2 BRIGHTNESS_SOURCE_MATRIX.md §擎羊, §陀羅 |
| Hỏa Tinh / Linh Tinh | 全書 tables and T1 (đắc Dần Mão Thìn Tỵ Ngọ) | wave-2 §火星, §鈴星 |
| Địa Không / Địa Kiếp | T1 only | T1 L1266 (p.40) 「Đắc địa: Dần, Thân, Tỵ, Hợi」 |
| Đại Hao / Tiểu Hao | T1 only | T1 L1314 (p.41) 「Đắc địa: Dần, Thân, Mão, Dậu」 |
| Tang Môn / Bạch Hổ | T1 only | T1 L1317 (p.41) 「Đắc địa: Dần, Thân, Mão, Dậu」 |
| Thiên Khốc / Thiên Hư | T1 only | T1 L1330 (p.42) 「Đắc địa: Tý, Ngọ, Mão, Dậu, Sửu, Mùi」 |
| Thiên Hình | T1 only | T1 L1362 (p.42) 「Đắc địa: Dần, Thân, Mão, Dậu」 |
| Thiên Riêu | T1 only | T1 L1377 (p.43) 「Đắc địa: Dần, Mão, Dậu, Tuất」 |

Stars graded by some witness but carrying no runtime mark (observation only; no proposal to add marks).
