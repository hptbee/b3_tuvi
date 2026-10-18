# Temporal matrix (Track C)

Machine-readable twin: [TEMPORAL_MATRIX.json](TEMPORAL_MATRIX.json). Built from wave-2 rows C1–C40 and I1–I25 (reused as `wave2Row`), the in-repo Qing copy IZ3 (`docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt`), and one new Ming transcription made in this wave ([w1_juan3_f79_C.txt](w1_juan3_f79_C.txt), AI-only).

Totals: 49 calculation rows, 29 interpretation rows, 14 unsupported claims.

## Counts

| Kind | By profile | By attestation |
|---|---|---|
| calculation | MING_QUANSHU 9; QING_QUANSHU 9; MING_QUANSHU+QING_QUANSHU 9; T1 13; V1 2; IZTRO 4; B3_RUNTIME 3 | HR_MING_AI 17; HR_QING 8; SMC_T1 12; SMC_V1 1; SW 7; IH 1; UN 3 |
| interpretation | MING_QUANSHU+QING_QUANSHU 16; QING_QUANSHU 7; T1 6 | HR_MING_AI 15; IH 1; HR_QING 7; SMC_T1 6 |

Attestation codes: **HR_MING_AI** historical rule in the Ming print, AI reading only (not human-verified); **HR_QING** historical rule in the Qing transcription family (unauthenticated digital text); **SMC_T1** Tân Biên profile; **SMC_V1** Vũ Tài Lục (dependent); **SW** software (iztro / B3 runtime); **IH** interpretive hypothesis or arithmetic derived from sourced rules; **UN** no source found.

## Calculation (where a pointer lands)

| ID | wave2 | Topic | Profile | Att. | Locator | Excerpt | Rule / note | Depends |
|---|---|---|---|---|---|---|---|---|
| TC-01 | C1 | dai_han_anchor | MING_QUANSHU | HR_MING_AI | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt L77-79 (冊1 f80R c8-10) | 陽男陰女從命前一宮起是父母宮／陰男陽女從命後一宮起是兄弟宮 | First đại hạn palace: 陽男陰女 = palace one step forward of Mệnh (父母); 陰男陽女 = one step back (兄弟). *Does not say:* direction after the first palace; start age; years per palace; stem or branch basis of 陰陽. | — |
| TC-02 | C2 | dai_han_anchor_direction | QING_QUANSHU | HR_QING | docs/knowledge/research/fortune/ziwei-quanshu-juan2-limits.txt L6-7 (= WS2 l.173-175) | 陽男陰女從命前一宮起順行 是父母宮。陰男陽女從命後一宮起逆行 是兄弟宮 | As TC-01, plus 順行 (陽男陰女) and 逆行 (陰男陽女). *Does not say:* start age; years per palace; stem or branch basis of 陰陽. | — |
| TC-03 | C3 | dai_han_span | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L125, L145-147; W1-I 34R c3, 35L c1-4 | 論大限十年禍福何如／北鬥諸星吉兇，大限斷上五年應 | A đại hạn spans ten years (implied by the heading and by the 上五年/下五年 split). *Does not say:* start age; which palace holds which ten years. | — |
| TC-04 | C4 | dai_han_anchor | T1 | SMC_T1 | T1 p.20 §10.1 (method 1) | (paraphrase) write the Cục number at Mệnh; dương nam/âm nữ forward, âm nam/dương nữ backward; +10 per palace | First decade at Mệnh starting at age = Cục number; T1 calls this the more accurate, commonly used method. *Does not say:* a classical source for this method. | — |
| TC-05 | C5 | dai_han_anchor | T1 | SMC_T1 | T1 p.21 §10.1 (method 2) | (paraphrase) do not write the Cục number at Mệnh; âm nam/dương nữ write it at Huynh Đệ; example Thổ ngũ cục: 5 at Huynh Đệ, 15 at Phu Thê | First decade at the adjacent palace, starting at age = Cục number. T1 reads the adjacent-palace rule as first-decade placement, not as a direction marker. *Does not say:* the dương nam palace is not named explicitly in the method-2 sentence (only the âm nam example is given). | — |
| TC-06 | — | yin_yang_basis | T1 | SMC_T1 | T1 p.6 §3.1-3.2 (Phân âm dương) | (paraphrase) âm/dương may be set by the year stem or by the year branch; examples Giáp Tý, Đinh Mão, Mậu Thìn, Kỷ Tỵ | T1 gives both bases. In a valid sexagenary year pillar stem parity always equals branch parity, so the two bases never disagree (IH-arithmetic). *Does not say:* which calendar boundary fixes the year (lunar new year vs 立春). | — |
| TC-07 | C6 | dai_han_anchor | V1 | SMC_V1 | V1 p.96 | (paraphrase) one school starts the đại hạn at Mệnh; the adjacent-palace rule is attributed to La Hồng Tiên; V1 cannot decide | Records the dispute without a decision. Dependent translation; not an independent witness. *Does not say:* a decision. | — |
| TC-08 | C7 | dai_han_full | IZTRO | SW | docs/knowledge/research/fortune/modern-decadal/decision.json algorithmSpec; source-analysis.md L30-32 | firstPalace natal_menh; startingAge cuc_number; direction gender × birth-year branch parity; 12 × 10 years | Accepted internal modern projection (AI_ACCEPTED, publicRelease false). Not a 全書 rule. *Does not say:* childhood placement. | — |
| TC-09 | C8 | dai_han_label | B3_RUNTIME | SW | backend/src/engine/tuviRules.mjs L102, L110-111; backend/src/time/timeEngine.js L24-29 | daiHan = cucId + i*10 from Mệnh; direction from year-stem parity | Natal label only; timeEngine marks it natal_label_is_not_a_reviewed_fortune_formula. *Does not say:* fortune approval. | — |
| TC-10 | C9 | tieu_han_anchor_direction | MING_QUANSHU | HR_MING_AI | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt L83-85 (冊1 f80L c1-3) | 〔不論陰陽男俱順數／不論陰陽女俱逆數〕寅午戌人起辰宮　申子辰人起戌宮　巳酉丑人起未宮　亥卯未人起丑宮 | Start palace by birth-year branch triad; male forward, female backward regardless of 陰陽. *Does not say:* age on the start palace; step per year (implied, IH). | — |
| TC-11 | C10 | tieu_han_anchor_direction | QING_QUANSHU | HR_QING | docs/knowledge/research/fortune/ziwei-quanshu-juan2-limits.txt L9-10 (= WS2 l.177-179) | 寅午戌人起辰宮，申子辰人自戌宮，巳酉醜人起未宮，亥卯未人起丑宮 | Same as TC-10 (variant 自/起). *Does not say:* age on the start palace. | — |
| TC-12 | C11 | tieu_han_anchor_direction | T1 | SMC_T1 | T1 p.22-23 §10.3 | (paraphrase) label the start palace with the birth-year branch, then label palaces in branch order (male forward, female backward) | Year-branch labelling; equivalent to age 1 at the start palace under nominal age (IH). | — |
| TC-13 | C12 | tieu_han_full | IZTRO | SW | docs/knowledge/research/fortune/modern-minor/README.md; backend/src/time/modernMinor.js L19-26 | four triad anchors, age 1 at anchor, male forward, female reverse, ages 1-120 | Accepted internal modern projection. Agrees with TC-10/11 on anchors and direction. | — |
| TC-14 | C13 | tong_han | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt L86-88 (f80L c4-6); WS2 l.181-183 | 一命二財三疾厄　四妻五福六官祿　餘年一派順流行　十五命宮看端的 | Childhood ages 1-6 mapped to six named palaces. *Does not say:* meaning of 餘年…順流行 and 十五命宮; handover to the adult limits. | — |
| TC-15 | C14 | tong_han | T1 | SMC_T1 | T1 p.239 §21.3 | (paraphrase) table to age 12; from 13 use the adult limits | Conflicts with the 十五命宮 clue. | — |
| TC-16 | C15 | tong_han | IZTRO | SW | fortune/modern-decadal/source-analysis.md item 6 | six-age childhood fallback | Excluded from B3 approval. | — |
| TC-17 | C16 | truc_la_tam_han | MING_QUANSHU | HR_MING_AI | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt L96-99 (f81L c1-4) | 只把三方四正七殺破軍佳作竹羅三限 | Opaque; do not use. *Does not say:* a usable method. | — |
| TC-18 | C17 | thai_tue_palace | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L149; W1-I 35L c6-8 | 太歲在命宮行者禍福尤緊。如命在子宮太歲到子 | The 太歲 palace is the palace of the current year branch (shown by example). *Does not say:* a separate lưu-niên Mệnh rotation. | — |
| TC-19 | C18 | thai_tue_vs_tieu_han | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L176 ff.; W1-J 38R c10 ff. | 子年太歲並小限到子宮入廟化吉 | 太歲 and 小限 are separate pointers that can coincide. | — |
| TC-20 | C19 | thai_tue_palace | T1 | SMC_T1 | T1 p.268 §4.1 | (paraphrase) Lưu Thái Tuế sits in the palace named by the year branch | Agrees with TC-18. | — |
| TC-21 | C20 | luu_nien | B3_RUNTIME | SW | backend/src/time/timeEngine.js L33, L44 | luu_nien: blocked; research BLOCKED_SOURCE | Blocked. | — |
| TC-22 | C21 | luu_loc_duong_da | MING_QUANSHU | HR_MING_AI | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt L106-110 (f82R c4-8) | 論流年太歲假如[己/巳]丑年流祿在午流羊在未流陀在[己/巳] | Worked example only: 己丑 year → 流祿 午, 流羊 未, 流陀 巳; the 甲子-born subject shows the current-year stem drives it (IH from one example). *Does not say:* a ten-stem table. | — |
| TC-23 | C22 | luu_loc_duong_da | QING_QUANSHU | HR_QING | docs/knowledge/research/fortune/ziwei-quanshu-juan2-annual-stars.txt L9-10 (= WS2 l.217-219) | 假如己丑流年流祿在午、流羊在未、流陀在巳 | Same example, truncated (no 七殺重逢 tail). B3 decision: example, not a rule (juan2-annual-star-review.json). *Does not say:* a ten-stem table. | — |
| TC-24 | C23 | luu_loc_duong_da | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L155; W1-I 36R c6-8 | 流年亦庚祿居申，流羊在酉，流陀在未 | Second example (庚). Birth stem = year stem here, so it cannot show which stem drives the rule. | — |
| TC-25 | C24 | loc_duong_da_offset | MING_QUANSHU | HR_MING_AI | W1-K 76L c2-3 (natal rule) | 祿前安擎羊祿後安陀羅假如癸祿在子丑宮安擎羊亥宮安陀羅 | Natal offset ±1, with 前 = branch-forward shown by the 癸 example. *Does not say:* that 流 stars reuse it (IH from TC-22/24). | — |
| TC-26 | C25 | luu_loc_duong_da | T1 | SMC_T1 | T1 p.268-269 §4.3 | (paraphrase) full ten-stem table keyed to the year examined; Lưu Kình one palace in front, Lưu Đà one behind | Complete table; agrees with both 全書 examples. | — |
| TC-27 | C26 | tang_mon_group | MING_QUANSHU | HR_MING_AI | docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt 79R c3-7 | 流年太歲前二位是喪門後二位是吊客喪門對照安白虎 | Ming attestation (AI) of the 四飛星 rule; wording equals WS2. *Does not say:* whether 二位 counts inclusively. | — |
| TC-28 | C26 | tang_mon_group | QING_QUANSHU | HR_QING | docs/knowledge/research/fortune/ziwei-quanshu-juan2-annual-stars.txt L5-7 (= WS2 l.141-143) | 流年太歲前二位是喪門，後二位是弔客 | As TC-27. *Does not say:* offset counting convention. | — |
| TC-29 | — | qian_direction_gloss | MING_QUANSHU+QING_QUANSHU | IH | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt L64-66 (f77R c8-10); WS2 l.92-96; W1-K 76L c2-3; docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt L77-79 | 順數命前六位是天傷逆數命後六宮是天使 | Inside 卷三, 前 always means branch-forward (順數命前; 祿前擎羊 子→丑; 命前一宮 = 父母). So 喪門 lies forward of 太歲. The count is not uniform: 命前六位 = 奴僕 (+5, inclusive) but 命前一宮 = 父母 (+1, exclusive). 前二位 could be +1 (inclusive, as 命前六位) or +2 (exclusive, as 命前一宮). The word used does not decide it: W1 writes 逆數命後六宮 (inclusive, 疾厄 = −5) while 命後一宮 is exclusive, so neither 位 nor 宮 carries a fixed convention. T1 uses +2. *Does not say:* which count applies to 喪門. | — |
| TC-30 | C27 | tang_mon_group | T1 | SMC_T1 | T1 p.268 §4.1; natal ring p.9 §8.3 | (paraphrase) Lưu Tang Môn two palaces after Thái Tuế in the forward direction; example Mùi → Dậu, Bạch Hổ Mão | +2 forward (exclusive), consistent with T1 natal Thái Tuế ring (Tang Môn +2, Bạch Hổ +8, Điếu Khách +10). *Does not say:* lưu Điếu Khách, lưu Quan Phù. | — |
| TC-31 | C28 | phi_thien_tam_sat | MING_QUANSHU | HR_MING_AI | docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt 79L c7-10; docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt L70 | 寅午戌年飛入亥卯未宮　申子辰年飛入巳酉丑宮 | Ming attestation (AI) of the annual three-killer triads; equals WS2 l.157-162. *Does not say:* which of the three palaces each killer occupies. | — |
| TC-32 | C28 | phi_thien_tam_sat | QING_QUANSHU | HR_QING | WS2 l.157-162 | 寅午戍年飛入亥卯未宮 | Target triad only. Absent from T1; V1 p.59 says Vietnamese practice does not use it. *Does not say:* single-palace placement. | — |
| TC-33 | C29 | luu_khoc_hu_ma | T1 | SMC_T1 | T1 p.268-269 §4.2, §4.4 | (paraphrase) Khốc/Hư counted from Ngọ as year Tý; Mã by year-branch triad | T1 only. *Does not say:* a 全書 source. | — |
| TC-34 | C30 | luu_xuong_khuc | QING_QUANSHU | UN | WS1 l.369-371 | 命逢流年昌曲 | Mentioned, never placed. *Does not say:* a placement rule. | — |
| TC-35 | C31 | thai_vi_phu_variant | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | W1-G l.224; WS1 l.57 | 羊鈴/羊陀憑太歲以引行 | Doctrinal phrase with a 鈴/陀 variant, not a placement rule. | — |
| TC-36 | C32 | dau_quan | MING_QUANSHU | HR_MING_AI | docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt 79R c8-10, 79L c1-2 | 於流年太歲宮起正月逆至本生月又從本生月起子順數至本生時安斗君 | Ming attestation (AI): 斗君 = start 正月 at the flowing-year 太歲 palace, count back to the birth month, then count forward from 子 to the birth hour. Closes wave-2 gap "W1 frame 79 not transcribed" for this rule. *Does not say:* the palaces of months after 正月 (forward per 斗君過度 is IH). | — |
| TC-37 | C32 | dau_quan | QING_QUANSHU | HR_QING | WS2 l.145-149 | 于流年太岁宫起正月逆至本生月，又从本生月起子顺数至本生时安斗君 | As TC-36; verse 大岁宫中 (W1 太歲宮中). | — |
| TC-38 | C33 | dau_quan_use | QING_QUANSHU | HR_QING | WS2 l.1317-1318 | 斗君，正月初一日管事 … 依月限斷之 | 斗君 governs from the first day of 正月 and is read month by month. | — |
| TC-39 | C34 | dau_quan | T1 | SMC_T1 | T1 p.23 §10.4 | (paraphrase) three methods, all starting at the lưu niên tiểu hạn palace; method 1 = back to birth month, forward to birth hour | T1 method 1 has the same counting as TC-36 but a different anchor (tiểu hạn palace, not 太歲 palace). T1 asks readers to test all three. | — |
| TC-40 | C35 | luu_nhat_thoi | T1 | SMC_T1 | T1 p.23-24 §10.5-10.6 | (paraphrase) day 1 at the month palace, forward; hour Tý at the day palace, forward | T1 only. | — |
| TC-41 | C36 | luu_dai_han | T1 | SMC_T1 | T1 p.21-22 §10.2 | (paraphrase) yearly path inside a decade via the opposite palace, then step by step | T1 only; not in 全書 or iztro. | — |
| TC-42 | — | thien_duc_nguyet_duc_giai_than | MING_QUANSHU | HR_MING_AI | docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt 79L c3-6 | 天德星從酉上起子順數至流年太歲上是也 | Ming attestation (AI) of the rules B3 already places from WS2 (thien-duc / nguyet-duc BRANCH_PLACEMENT_ONLY). 解神 is keyed to the birth-year 太歲, not the flowing year. *Does not say:* interpretation. | — |
| TC-43 | — | thien_duc_nguyet_duc_giai_than | QING_QUANSHU | HR_QING | docs/knowledge/research/fortune/ziwei-quanshu-juan2-annual-stars.txt L12-13 (= WS2 l.151-155) | 天德星從酉上起子，順數至流年太歲上是也 | Basis of the existing B3 decisions. Wave 2 recorded 天德 as not attested in WS1/WS3/W2/DZ; WS2 has it. | — |
| TC-44 | — | thien_thuong_thien_su | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt L64-67 (f77R c8-10); WS2 l.92-96 | 命前六位是天傷　命後六位天使當 | 天傷 at 奴僕 (Mệnh +5 branch-forward), 天使 at 疾厄 (Mệnh −5). Natal-fixed; used by the 夾 rule TI-04. | — |
| TC-45 | C37 | tu_hoa_basis | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt L51 (f76L c7); WS2 l.76 | 〔論生年干挨次而化〕 | 四化 keyed by birth stem only. *Does not say:* any year- or decade-stem 四化. | — |
| TC-46 | C38 | luu_tu_hoa | T1 | UN | T1 p.267 §4 | (paraphrase) moving stars: Thái Tuế, Tang Môn, Bạch Hổ, Khốc, Hư, Lộc Tồn, Kình, Đà, Mã | No lưu Hóa in T1. | — |
| TC-47 | C39 | decade_stem_mutagen | IZTRO | SW | fortune/modern-decadal-stem, modern-decadal-mutagen, modern-minor-stem; backend/src/time/modernMajor.js L35-89 | decade stem by 五虎遁; decade mutagen; minor stem | Software only; no historical basis found. | — |
| TC-48 | C40 | luu_tu_hoa | V1 | UN | V1 (whole) | — | Nothing on lưu Hóa. | — |
| TC-49 | — | tu_hoa_han | B3_RUNTIME | SW | backend/src/time/timeEngine.js L35, L46 | tu_hoa_han: blocked | Blocked; consistent with TC-45/46/48. | — |

## Interpretation (what a placement means)

| ID | wave2 | Topic | Profile | Att. | Locator | Excerpt | Rule / note | Depends |
|---|---|---|---|---|---|---|---|---|
| TI-01 | I1 | dai_han_quality | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L126-128; W1-I 34R c4-7 | 如宮分星纏全吉廟旺得地，無擎羊陀羅火鈴空劫者，主十年安靜 | Đại hạn palace read from its natal stars, their brightness and the 六殺+忌 set; death/官災 needs 大限 + 流年惡殺 + 小限凶殺 together. *Does not say:* weights; brightness scale. | B |
| TI-02 | I2 | dai_han_branch_class | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L130-131; W1-I 34R c8-34L c2 | 凡行至寅申巳亥子午宮，遇紫微天府…主人財興旺 | Branch class paired with star class; branches alone do not decide. | B |
| TI-03 | I3 | han_flank_exclusion | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L133-134; W1-I 34L c3-7 | 如天傷在子，天使在寅，歲限在丑宮，乃並夾也 | Danger when 歲限 is flanked by 天傷/天使, 劫空, 羊陀. | B |
| TI-04 | — | han_flank_geometry | MING_QUANSHU+QING_QUANSHU | IH | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L134 with TC-44 | 天傷在子，天使在寅，歲限在丑 | Derived: 天傷 = Mệnh+5 and 天使 = Mệnh−5 are two branches apart and flank Mệnh+6, i.e. the 遷移 palace. The 傷使夾 condition therefore holds exactly when the 歲限 palace is the natal 遷移 palace. The source example fits (Mệnh 未: 天傷 子, 天使 寅, 歲限 丑 = 遷移). Arithmetic from sourced positions; not a stated rule. | — |
| TI-05 | I4 | natal_rescue | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L135; W1-I 34L c7-8 | 若逃得過須看壽星，紫微天同天梁貪狼坐命可解 | A natal Mệnh star rescues a temporal 夾 danger (natal → temporal only). | A |
| TI-06 | I5 | five_layer | QING_QUANSHU | HR_QING | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L136 | 加湊大小歲月日時五者參詳吉兇推斷 | Five layers combined; no order, no weights. | — |
| TI-07 | I6 | thai_tue_killers | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L137; W1-I 34L c9-35R c4 | 太歲行至奏書將軍直符天使天傷羊陀火鈴空劫忌星，逢一二位 | 太歲 meeting one or two of the listed stars = loss and illness. 奏書/將軍/直符 here = 飛天三殺 (TC-31; IH). | B |
| TI-08 | I7 | han_reading_order | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L141-143; W1-I 35R c6-10 | 須詳大限獨守吉兇何如，小限獨守吉兇何如，太歲獨守吉兇何如 | Each layer alone, then pairs, then 太歲 against the limits and against 羊陀七殺. Order of reading, not a hierarchy. | — |
| TI-09 | I8 | han_hierarchy | T1 | SMC_T1 | T1 p.249 §2.1 | (paraphrase) a good decade absorbs a bad year | T1-only hierarchy đại > tiểu. | — |
| TI-10 | I9 | natal_precedence | QING_QUANSHU | HR_QING | WS1 l.135 | 行限逢乎弱地未必為災，立命會在強宮必能降福 | Natal strength moderates the hạn. | B |
| TI-11 | I10 | natal_taboo_gate | QING_QUANSHU | HR_QING | WS3 l.633 | 必太歲二限有凶，又且本生人所忌方凶 | Harm needs a temporal 凶 plus a native-specific taboo (see TI-15). | — |
| TI-12 | I11 | moral_override | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L151-153 | 陰騭延壽生百福，雖然倒限不遭傷 | Moral claim; cannot be modelled. Excluded. | — |
| TI-13 | I12 | yang_da_die_bing | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L155; W1-I 36R c5-8 | 是命在卯宮原有酉宮擎羊沖合，流年又遇流羊流陀，謂之羊陀叠並 | Natal 擎羊 opposite Mệnh + annual 流羊/流陀 = 羊陀疊並. Needs the lưu Lộc rule (example-level, TC-22..26). | B |
| TI-14 | I13 | that_sat_trung_phung | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L157-159; W1-I 36R c10-36L c4 | 如命中三合原有七殺守照，而流年又遇流羊流陀沖照 | Natal 七殺 in the Mệnh triad + 流羊/流陀 冲照. Mitigation: 入廟; 七殺逢吉曜眾; rescue: 紫微天相祿存三合拱照. W1 defines it with 謂之; WS3 punctuation blurs it. | A,B |
| TI-15 | I14 | birth_branch_taboo | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L162-171; W1-I 36L c7-W1-J 38R c2 | 人生子命忌寅申 假如子年生人切忌寅申歲限 | Birth-year branch × 歲限 branch taboo list; some lines add star conditions (火鈴, 羊陀, 七殺). Variants: 未 酉亥 (W1, T1) vs 酉戌 (WS3); closing 陀 (W1) vs 蛇 (WS3). | B |
| TI-16 | I15 | birth_branch_taboo | T1 | SMC_T1 | T1 p.253 §2.3 | (paraphrase) table Tuổi / Năm Hạn / Năm Xung | Same family as TI-15; agrees with W1 on 未. | — |
| TI-17 | I16 | element_trigram | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L173-174; W1-J 38R c3-7 | 金人遇坎命須傷，木命落離有禍殃 | Element vs trigram palace; element basis undefined. | — |
| TI-18 | I17 | element_trigram | T1 | SMC_T1 | T1 p.249 §2.3 | (paraphrase) Kim Mệnh: hạn at Tý = Khảm | T1 glosses trigrams as branches. | — |
| TI-19 | I18 | year_branch_table | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L175-244; W1-J 38R c8-45R c4 | 子年太歲並小限到子宮入廟化吉 | Per-branch year table; at least three polarity reversals between W1 and WS3. Unreliable without a second Ming witness. 化吉 is not Tứ Hóa. | B |
| TI-20 | I19 | per_star_ru_xian | QING_QUANSHU | HR_QING | W2 l.143-346 | 紫微垣內吉星臨，二限相逢福祿興 | Per-star 入限訣; W1 frames 89L-115 untranscribed. | A,B |
| TI-21 | I20 | natal_hoa_in_han | QING_QUANSHU | HR_QING | WS1 l.423, l.435; WS2 l.1287 | 小限逢之一年不足，大限相遇十年悔吝 | Natal 化忌 met in a hạn; not an annual Hóa. | B |
| TI-22 | I21 | dau_quan_monthly | QING_QUANSHU | HR_QING | WS2 l.1317-1658 (斗君過度 lines) | 斗君遇吉其月發財 | Palace-specific monthly readings. | B |
| TI-23 | I22 | nam_bac_dau_timing | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L145-147; W1-I 35L c1-4 | 陽男陰女南鬥為福。陰男陽女北鬥為福。北鬥諸星吉兇，大限斷上五年應 | Polarity and half-period timing by 南/北斗 membership. Star membership differs between 全書 and T1. | B |
| TI-24 | I23 | t1_element_chain | T1 | SMC_T1 | T1 p.248 §1.1-1.2 | (paraphrase) hạn palace → major star → Bản Mệnh element chain | T1 only. | — |
| TI-25 | I24 | t1_star_notes | T1 | SMC_T1 | T1 p.254 ff. | (paraphrase) per-star hạn notes using natal Hóa | T1 only. | B |
| TI-26 | I25 | death_timing | T1 | SMC_T1 | T1 p.269-270 §5.1 | (paraphrase) death year/month procedure | Must not be used. | — |
| TI-27 | — | thien_thuong_su_ru_xian | QING_QUANSHU | HR_QING | WS2 l.1218-1226 | 天傷水，乃虛耗之神，守臨二限遇太歲 | 天傷 in the limit with 太歲: needs many 吉 stars; without a main star and with 羊火巨機 → 官災 etc. | B |
| TI-28 | — | thai_tue_in_menh | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt L149 | 太歲在命宮行者禍福尤緊…又癸生人逢吉則吉逢兇則兇 | Year branch = Mệnh branch intensifies the year; a birth-stem qualifier follows. | B |
| TI-29 | — | hong_loan_age_band | MING_QUANSHU+QING_QUANSHU | HR_MING_AI | docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt 79R c1-2; WS2 l.137 | 三十年前為吉曜　五十年後不相宜 | Age-banded reading of a natal supporting star (紅鸞/天喜 verse end). Supporting-star domain; recorded for B. | B |

## Unsupported claims (no attributable source)

| ID | Claim | Why |
|---|---|---|
| U-01 | Lưu (annual) Tứ Hóa by year stem | No witness read (全書 Ming/Qing, DZ, T1, V1, H1). iztro only. |
| U-02 | Decade-stem Tứ Hóa / decade stem / minor stem | iztro software only (TC-47). |
| U-03 | 飛星 / 宮干四化 / 自化 (Phi Tinh) | No witness; 飛星 in W1 卷三 means the four annual spirits (TC-27). |
| U-04 | A 全書 start age for đại hạn | Not stated in any 全書 witness; Cục start comes from T1 and iztro. |
| U-05 | An explicit 全書 years-per-palace sentence | Only implied (TC-03). |
| U-06 | 全書 direction of months after 正月 (斗君) | Not stated; forward is IH from 斗君過度. |
| U-07 | 全書 exact 喪門 offset (+1 or +2) | Direction forward (TC-29); count (+1 or +2) open inside the 全書. |
| U-08 | 全書 ten-stem 流祿 table | Two examples only; T1 has the table. |
| U-09 | 流昌/流曲 placement | Mentioned, never placed (TC-34). |
| U-10 | Lưu đại hạn, lưu nhật, lưu thời in 全書 | T1 only. |
| U-11 | A 全書 hierarchy đại > tiểu > nguyệt | T1 only (TI-09); 全書 gives a reading order only. |
| U-12 | Handover age from 童限 to adult limits | 十五命宮 unexplained; T1 says 13. |
| U-13 | 天德/月德/解神 interpretation | Placement only; interpretation blocked. |
| U-14 | Numeric weights for natal vs temporal | No source gives weights. |

T1 and V1 entries are paraphrased with page locators; wave 2 holds the short quotations. Chinese excerpts are from the 全書 (public-domain text) and are kept to the governing clause.
