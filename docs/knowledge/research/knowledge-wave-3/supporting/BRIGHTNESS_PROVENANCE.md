# Brightness provenance (source-scoped)

Data: [BRIGHTNESS_PROVENANCE.json](BRIGHTNESS_PROVENANCE.json). Counts can be re-run with [counts.mjs](counts.mjs).

This file covers where the runtime brightness marks come from. It does not choose a default table, and it does not propose values. The cross-witness matrix of the 14 major stars is wave-2 [BRIGHTNESS_SOURCE_MATRIX.md](../../knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.md), and it is not repeated here.

**Polarity rule.** A hard conflict is runtime + (M, V, Đ) against witness − (the 陷 family, hãm, 忌星凶), or the reverse. 不得地, 利益/利, lợi (V1), 平和, bình hòa and B never count as a hard conflict. The WS1 verse word 嫌 is not a grade and is not compared. Text claims such as 無用 or bất tắc are counted separately. Conflict cells are split three ways: hard conflict with a 全書 or T1 grade; text claim only; V1/H1 only. This crosswalk is a tool for finding cells. It does not claim that two grade words mean the same thing.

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

| Row | Verdict | Hard vs 全書/T1 grade | Text claim only | V1/H1 only | Impossible-branch marks |
| --- | --- | --- | --- | --- | --- |
| Văn Xương | UNSOURCED_CONFLICTING | 丑寅巳午未戌 | — | — | — |
| Văn Khúc | UNSOURCED_CONFLICTING | 丑寅辰巳戌亥 | — | — | — |
| Thiên Mã | PARTIAL_T1 | — | — | — | — |
| Lộc Tồn | GENERIC_STATEMENT | — | — | — | 丑辰未戌 |
| Hóa Kỵ | UNSOURCED_CONFLICTING | 丑卯辰未戌 | — | 子寅申酉亥 | — |
| Hóa Lộc | UNSOURCED_CONFLICTING | — | 子申戌 | 辰午酉 | — |
| Hóa Quyền | UNSOURCED_CONFLICTING | — | — | 丑寅未申酉 | — |
| Hóa Khoa | UNSOURCED_PARTIAL | — | — | — | — |

Totals: **17** runtime cells in hard conflict with a 全書 or T1 grade; **3** in conflict only with a text claim (無用); **13** in conflict only with V1 or H1 (Vietnamese verse or web profiles); plus 4 Lộc Tồn marks at impossible branches. The Hóa Lộc/Quyền/Khoa cells were not itemized in wave 2; the Xương/Khúc and Kỵ conflicts with T1 were (H-B2, H-S5).

## Answers to the brief

- **Văn Xương / Văn Khúc.** The runtime H marks at 丑 and 巳 contradict every witness that grades those branches: 廟 in W1V, W1C, WQC, WS3 and W2; đắc in T1; miếu in V1. They are not an extraction artefact of T1 that we could find. No rotation or reflection of any witness row reproduces the runtime row (diagnostic in SELF_CRITIQUE.md).
- **Hóa Kỵ.** The runtime gives hãm in all 12 palaces. T1 §3.26 (L1297) gives đắc at Thìn, Tuất, Sửu and Mùi. In the 祿權科忌 chart, 卯 reads 忌星得地: the Qing WQC prints the branch label, and the Ming W1C has the same phrase at the same ring position (it prints no branch labels, so the Ming branch rests on ring position). The runtime agrees only at 巳/午 (忌星凶). W2:552 「忌星入廟反為佳」 assumes that 化忌 can be 入廟, which an all-hãm table cannot express. The cells 子寅申酉亥 conflict only with V1.
- **Thiên Mã.** 寅/巳 Đ = T1. 亥 H matches only the T1 sentence "tọa thủ tại Hợi (Cùng Đồ Mã)" (L1358). 申 Đ: no source found in the witnesses read.
- **Lộc Tồn.** All-M follows the generic 「十二宮中皆入廟」 statement (W1V, WS3, V1). The Ming chart W1C grades 寅/巳/亥 as 得地.

## 3. The eight supporting rows, cell by cell

### 文昌 Văn Xương — **UNSOURCED_CONFLICTING**

Matches no witness. H at 丑 and 巳 contradicts every witness that grades them (all 全書 tables 廟; T1 đắc; V1 miếu). Wave 2 reported the T1 conflicts; the conflict with the 全書 tables is listed here per cell. 卯 is no longer counted: its only negative basis was the WS1 verse word 嫌, which is not a grade.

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
| WS1 | 2 | 辰 | 巳 | — |
| T1 | 6 | 辰戌亥 | 丑巳未 | — |
| V1 | 6 | 寅酉 | 丑巳午戌 | — |

Runtime cells in conflict with at least one witness: **丑寅巳午未戌**.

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

All-H row: hard conflicts with T1 (đắc 辰戌丑未) and with the 祿權科忌 chart at 卯 (忌星得地: WQC with printed branch label; W1C the same phrase at the same ring position, no labels printed). The cells 子寅申酉亥 conflict only with V1 (a Vietnamese phú nôm). Only 巳/午 (忌星凶) agree.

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

NEW cell-level audit. No grade-word conflict with a 全書 or T1 witness (the chart agrees at 申 科禄得地). Text-claim conflicts: 子 申 (W1-F 無用) and 戌 (墓 rule). V1/H1-only conflicts: 辰 午 酉. No witness matches the row.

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

NEW: all conflicts are V1/H1-only (V1 寅; H1 丑 未 申 酉). The 全書 chart gives Quyền only 不得地 (子 申 酉), which never makes a hard conflict.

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

## 5. 太陽/太陰 反背 lists (for Agent A, combo_30)

Agent A (combo_30 日月藏輝 / 反背): which witnesses give which 反背 list, how each relates to the brightness tables and to T1/runtime hãm cells.

日月藏輝 is defined as 反背 plus 巨暗: W1 w1_dingju_C.txt:53 (AI) 「日月藏輝〔日月反背又逢巨暗是也〕」; WS1:855 「日月藏辉 日月反背又逢巨暗是也。」.

| List | Section | 太陽 | 太陰 | Sources | Qing counterpart |
|---|---|---|---|---|---|
| L1 | 骨髓賦註解 (W1 冊1 frame 51 R c1) | 申酉戌亥子 | 寅卯辰巳午 | W1 w1_gusui_G.txt:137 (AI) 「太陽在申酉戌亥子太陰在寅卯辰巳午則日月無輝」; W1 w1_gusui_G.txt:134 (AI) 「日月最嫌反背乃為失輝」 | Qing WS1:600 has the verse only, no note |
| L2 | 太微賦註解 (W1 冊1 frame 55 L c2) | 酉戌亥子丑 | 卯辰巳午未 | W1 w1_dingju_C.txt:83 (AI) 「假如日在酉戌亥子丑月在卯辰巳午未皆為反背」 | Qing WS1:25 has the verse only, no note; rider: adds 上弦/下弦 for 月, and 生時 (day/night) when 日月同垣 |
| L3 | 卷五 論諸星同位垣 (W1 冊2 frame 50 R c8; Qing WS3:402) | 戌亥子 | 辰巳午 | W1 w1_tongyuan_D.txt:138 (AI) 「若反背日戌月辰日亥月巳日子月」; WS3:402 「若反背日戌月辰，子月午」 | WS3 prints 日戌月辰，子月午: the middle pair 日亥月巳 and one 日 are missing (probable eye-skip in the Qing copy; inference) |

**Each list against each grade table.** EQUALS_NEGATIVE_SET means the list is exactly the table's 陷/hãm branches. EQUALS_NON_POSITIVE_SET means it is exactly the 陷 + 平/不得地 branches. CONFLICT means the list includes a branch the table grades +.

| Table | L1 太陽 | L1 太陰 | L2 太陽 | L2 太陰 | L3 太陽 | L3 太陰 |
|---|---|---|---|---|---|---|
| W1V | PARTIAL | EQUALS_NEGATIVE_SET | PARTIAL | PARTIAL | PARTIAL | PARTIAL |
| W1C | CONFLICT (list includes + branches 申) | PARTIAL | EQUALS_NON_POSITIVE_SET | CONFLICT (list includes + branches 未) | PARTIAL | PARTIAL |
| WQC | CONFLICT (list includes + branches 申) | CONFLICT (list includes + branches 寅) | EQUALS_NON_POSITIVE_SET | PARTIAL | PARTIAL | PARTIAL |
| WS3 | PARTIAL | CONFLICT (list includes + branches 寅) | PARTIAL | PARTIAL | PARTIAL | PARTIAL |
| W2 | CONFLICT (list includes + branches 申) | CONFLICT (list includes + branches 寅) | EQUALS_NON_POSITIVE_SET | PARTIAL | PARTIAL | PARTIAL |
| WS1 | PARTIAL | PARTIAL | PARTIAL | EQUALS_NEGATIVE_SET | EQUALS_NEGATIVE_SET | PARTIAL |
| T1 | EQUALS_NEGATIVE_SET | EQUALS_NEGATIVE_SET | CONFLICT (list includes + branches 丑) | CONFLICT (list includes + branches 未) | PARTIAL | PARTIAL |
| V1 | PARTIAL | EQUALS_NEGATIVE_SET | PARTIAL | PARTIAL | EQUALS_NEGATIVE_SET | PARTIAL |
| RT | EQUALS_NEGATIVE_SET | EQUALS_NEGATIVE_SET | CONFLICT (list includes + branches 丑) | CONFLICT (list includes + branches 未) | PARTIAL | PARTIAL |

DERIVED from the ring rule (runtime tuviRules.mjs:121–131; = T1; = the Qing 安南北斗諸星訣 WS2 L33–34): the branch numbers of 太陽 and 太陰 always add up to 寅 (mod 12). So the 12 possible (日, 月) placements are 日酉月巳, 日戌月辰, 日亥月卯, 日子月寅, 日丑月丑, 日寅月子, 日卯月亥, 日辰月戌, 日巳月酉, 日午月申, 日未月未, 日申月午.

| List | both luminaries fallen | only one fallen |
|---|---|---|
| L1 | 日酉月巳 日戌月辰 日亥月卯 日子月寅 日申月午 | — |
| L2 | 日酉月巳 日戌月辰 日亥月卯 | 日子月寅 日丑月丑 日未月未 日申月午 |
| L3 | 日戌月辰 | 日酉月巳 日亥月卯 日子月寅 日申月午 |

**Findings**

- L1 (骨髓賦 note) equals the T1 hãm sets exactly for both luminaries (太陽 hãm 申酉戌亥子; 太陰 hãm 寅卯辰巳午), and so the runtime hãm cells. It also equals the W1V (Ming 卷五 verse table) 太陰 陷 set. It does NOT fit the 廟旺 charts: W1C and WQC grade 太陽 申 得地.
- L2 (太微賦 note): for 太陽 it equals the set of non-positive grades (平和/不得地/落陷/陷) in both 廟旺 charts W1C and WQC and in W2 (太陽 酉 平和, 戌 丑 不得地, 亥 子 落陷). For 太陰 it equals the WS1 Q&A 陷地 list (卯辰巳午未) and the WQC 落陷 + 不得地 branches (WQC also has 申 利益, outside the list); the Ming chart W1C differs (寅 落陷, 未 得地). It does not fit T1/runtime: T1 grades 太陽 丑 and 太陰 未 đắc and gives 日申 and 月寅 hãm, which L2 omits.
- L3 (卷五 note) gives the three branches common to L1 and L2; its 太陽 set 戌亥子 equals the WS1 太陽 失輝 set. As joint positions only 日戌月辰 is possible; 日亥月巳 and 日子月午 cannot occur (derived), so L3 lists per-luminary branches, not joint placements.
- Under L1, the two luminaries are always fallen together or not at all (5 of the 12 placements are both-fallen, none is one-fallen). Under L2, 3 placements are both-fallen and 4 are one-fallen. So L1 behaves as a chart-wide condition and L2 does not (derived).
- Neither list is a palace table of its own; each matches one existing grade layer (L1 → T1/runtime, W1V 太陰; L2 → WQC chart, WS1 太陰). Both lists are Ming notes (AI) in different sections of the same print, so the conflict is internal to W1. The Qing text has the verses without either note.

**Disposition.** OPEN — not settled by research. The governing list for combo_30 depends on which clause B3 cites (骨髓賦 vs 太微賦 note). HW3-B-12 asks for a human read of both notes and a domain decision. Research recommends that a combo_30 predicate name its list and profile explicitly.
