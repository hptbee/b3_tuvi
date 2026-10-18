# Cross-domain conflict register (Lead)

Machine-readable source: [CROSS_DOMAIN_CONFLICT_REGISTER.json](CROSS_DOMAIN_CONFLICT_REGISTER.json); this file is generated from it.

No track position overwrites another. An unresolved disagreement stays unresolved. AGREED means the tracks agree on the source reading; it is not expert verification.

Basis:

- A: formation/README.md cross-domain table at 9c3200a;
- B: supporting/README.md final positions at 45e8659;
- C: temporal/ at a18c982 (phase 2 plus Checkpoint 4 fixes).

Witness tags:

- Q: Qing transcription family (WS*, with IZ3 and W2 as copies);
- M-AI: Ming W1 read by AI only;
- T1: Tân Biên;
- V1: dependent translation.

## Counts

**21 items, 0 disagreements between tracks.**

| State | Items |
| --- | ---: |
| AGREED_SOURCE_PROFILE_CONFLICT | 1 |
| AGREED_PENDING_HUMAN | 2 |
| AGREED_AI_ONLY | 1 |
| AGREED | 1 |
| AGREED_PROFILE_CONFLICT | 1 |
| QUALIFIED_SINGLE_WITNESS | 1 |
| OPEN_HUMAN | 4 |
| OPEN | 4 |
| QUALIFIED_OPEN | 1 |
| AGREED_CORRECTION_TO_WAVE2 | 1 |
| QUALIFIED_PROFILE_CONFLICT | 1 |
| AGREED_UNSUPPORTED | 1 |
| QUALIFIED_PROFILE_DEPENDENT | 1 |
| BLOCKED | 1 |

## Items

| ID | Topic | Formations | Agent A | Agent B | Agent C | Witnesses | State | Next |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| X-01 | 四殺 roster | 49; exclusions of 01, 11, 19, 20, 34, 40, 43, 54 | AGREE_WITH_B (roster); generic 殺 in 無殺 clauses STILL_DEPENDENT | AGREED for the 卷五 notes; QUALIFIED elsewhere (T1 inconsistent; formulaV1 SAT has 7 members; PROFILE_COMPATIBILITY knob "四殺 roster") | — | Q WS3:302, WS1:247; M-AI D:23; T1 p.59 vs p.62/89 | AGREED_SOURCE_PROFILE_CONFLICT | Codex: formulaV1 SAT roster vs 羊陀火鈴; generic 殺 stays open |
| X-02 | 天空 identity | 23, 31, 57, 63; 兩重華蓋 (17) | AGREE_WITH_B, conditional on HW3-B-02 | AGREED (placement): 全書 天空 = hour star = runtime Địa Không; Thiên Không (Thái Tuế + 1) is T1/iztro only (Ming half pending HW3-B-02) | The combo_57 pack uses the hour-star reading. It quotes WS2 l.88 as printed (逆向) and keeps 逆回 as the W1 AI variant; criterion 3 stays NOT_MET | Q WS2 L86–90; M-AI K:60–63; W2:505–511; IZM 2504; runtime tuviRules.mjs:163, :226 (critic-B checked) | AGREED_PENDING_HUMAN | HW3-B-02 (Ming reading); HW3-B-09 (mapping policy) |
| X-03 | 半天折翅 = 劫空 both in 命 | 31 | AGREE_WITH_B | recorded (dijie; HW3-B-08) | — | M-AI G:40 and shisi A/B:15 (two AI reads of one passage; not independent) | AGREED_AI_ONLY | HW3-B-08 |
| X-04 | 劫空夾命 geometry | 57 | AGREE_WITH_B (counts.mjs: flank only for Mệnh 亥/巳) | flank only for Mệnh 亥/巳; the 卷五 example contradicts the book placement example | — | Q + M-AI; algebra checked by both critics | AGREED |  |
| X-05 | 祿馬交馳 relation | 19 | AGREE_WITH_B | QUALIFIED: same palace in the 全書, opposite palace in T1 | — | Q WS1:419; M-AI C:86; T1 p.42 | AGREED_PROFILE_CONFLICT | profile decision |
| X-06 | Khôi/Việt for 庚 | 35, 59 | AGREE_WITH_B, recorded as QING_WS2_ONLY | QUALIFIED (Qing only): 丑/未 = WS2 = iztro = runtime; T1 寅/午; Ming frames unread | — | WS2 L52; IZM 2506; T1 L356 | QUALIFIED_SINGLE_WITNESS | HW3-B-01 (Ming frame 75) |
| X-07 | Khôi/Việt for 丙丁; 魁鉞 flank | 35 (related); 夾貴 | STILL_DEPENDENT; Track A states no 魁鉞-flank result | QUALIFIED: WS2 as printed 亥/戌 (probable Qing copy error) vs Ming F:30 (AI), T1, iztro, runtime 亥/酉. Flank at 辰 (壬癸) or 戌 (丙丁) under 亥/酉; only 辰 under WS2 as printed | not used in any pack | WS2 L52; F:30 (AI); T1 L357; IZM 2510 | OPEN_HUMAN | HW3-B-01 |
| X-08 | 左右同宮 | 36 | AGREE_WITH_B | QUALIFIED: only 丑 (month 10) / 未 (month 4) under the month rule; the 辰戌 note cases are opposite-palace; Ming note matches if 十[?] is 十; Qing note garbled | — | M-AI E:170; Q WS3:582, WS2 L46; T1 | AGREED_PENDING_HUMAN | HW3-B-05 |
| X-09 | Hỏa/Linh counting direction | 13, 14 | STILL_DEPENDENT | OPEN: no 全書 witness states the direction; starts AGREED (Ming + Qing) | — | WS2 L74; K:49–50 (AI); T1; runtime tuviRules.mjs:171 | OPEN |  |
| X-10 | 截路空亡 / 旬空; 正 vs 傍 Triệt; 空亡 per clause | 19, 26, 45 | AGREE_WITH_B (placements); STILL_DEPENDENT (正/傍; 空亡 in combo_45) | QUALIFIED: map per clause only; 命坐空亡 OPEN | — | Q WS2; M-AI C:76, C f55 R, G:17; WS3:7 | QUALIFIED_OPEN |  |
| X-11 | 刑 / 忌 / 祿 per clause; 刑囚夾印 | 22, 29, 48 | STILL_DEPENDENT; one record per clause | QUALIFIED: per-clause mapping; 刑囚夾印 has two glosses (OPEN) | — | Q WS3:299, WS1:835; M-AI 太微賦註解 | OPEN |  |
| X-12 | Tứ Hóa 庚 / 壬 | 15, 16, 18, 33, 43, 44; SR-C-03 | STILL_DEPENDENT (HW-01) | 庚 OPEN (Ming 日武同相, AI only, vs Qing/T1/iztro/runtime 日武陰同); 壬 QUALIFIED (both 全書 editions 天府化科; T1/iztro/runtime 左輔) | SR-C-03 壬 0/5/2/3 BLOCKED; 庚 0/2/5/3 | K:54 (AI); WS2 L76–84; tuHoaMap.json | OPEN_HUMAN | HW-01 |
| X-13 | Luminary 反背 lists | 30 (default unsatisfiable regardless) | STILL_DEPENDENT | OPEN: L1 (骨髓賦 note) = T1/runtime hãm; L2 (太微賦 note) = Qing chart 太陽 + WS1 太陰; as joint placements L3 allows only 日戌月辰 | — | M-AI G f51 R, C f55 L; WQC; WS1 | OPEN_HUMAN | HW3-B-12 |
| X-14 | Brightness: Cự Môn 陷, Thiên Cơ | 47, 49 | STILL_DEPENDENT | source-scoped grades only; no default table | — | W1C (AI), WQC, T1, runtime | OPEN | no default table (by mandate) |
| X-15 | 耗 identity (文耗) | 56 | STILL_DEPENDENT | dahao / xiaohao records | — | Q; M-AI | OPEN |  |
| X-16 | Wave-2 "no 全書 placement rule" claims | all | AGREE_WITH_B; no Track A entry relied on them | correction recorded here; Ming support covers only 天空/地劫, 火鈴 starts, 旬空/截路 (AI); 昌曲, 輔弼, 魁鉞, 天馬, 長生 are Qing-only | — | WS2 L36–219; W1-K (AI) | AGREED_CORRECTION_TO_WAVE2 | wave 2 stays immutable; the correction lives in this packet |
| X-17 | Keying of the 喪門 group, 斗君 and 天德/月德 | temporal | — | The 全書 keys 喪門/白虎/吊客/官符 and 斗君 to the flowing-year 太歲 (PROFILE_COMPATIBILITY knobs "喪門/白虎/吊客/官符" and "斗君"). T1 §8.35 and the runtime count Đẩu Quân from the natal Thái Tuế palace (tuviRules.mjs:224). 天德/月德 were decided separately (2026-10-14) | W1 frame 79 (AI) matches the Qing wording for 斗君, 喪門, 天德/月德 and 解神. 喪門 direction forward is an interpretive hypothesis (TC-29, IH); the count of one or two palaces is OPEN (HW3-C-04) | WS2 l.141–149; W1 frame 79 (AI, temporal/w1_juan3_f79_C.txt); T1 §8.35 (p.16, text layer L520–523) and §10.4 (L702 ff., lưu nguyệt hạn, a separate rule); runtime tuviRules.mjs:224, :237–238; timeEngine.js:37–38; thienDuc.js:43–49 | QUALIFIED_PROFILE_CONFLICT | Three 斗君 profiles: 全書 流年太歲 palace; T1 §8.35 natal Thái Tuế (= runtime); T1 §10.4 lưu nguyệt from the tiểu hạn palace (not a 斗君 rule). 天德/月德 are already placed both natally (tuviRules.mjs:237–238; 月德 from Tỵ) and by the viewed year (thienDuc.js; 月德 from Tý). HW3-C-02, HW3-C-04 |
| X-18 | Decadal / annual Tứ Hóa | temporal | — | iztro only; 流祿/流羊/流陀 is a 祿存 transform, not 四化 | AGREED: no witness states decadal or annual 四化 (unsupported-claims list) | all witnesses read; A, B and C agree | AGREED_UNSUPPORTED |  |
| X-19 | Day/night birth boundary for 合局 conditions | 09, 10, 61, 38 | STILL_DEPENDENT on C | — | No witness defines day/night hours (TC-51). 六陽時/六陰時 is a 陰陽 split that puts 子 among the 陽 hours; the 子時 rule fixes the date boundary; T1 uses ban ngày/đêm without hours | Agent C phase 2 | OPEN_HUMAN | HW3-C-11; combo_09, 10, 61 and the 日月同垣 qualifier of combo_38 cannot be evaluated from the sources read |
| X-20 | Evaluation of limit-scoped patterns (限至 / 二限; 命歲) | 21, 24, 25, 27 | STILL_DEPENDENT on C | — | The test is the natal stars of the palace the limit pointer occupies (TI-32, NATAL §5). combo_21: 大限 or 小限 reaching the 辰/戌 meeting palace (natal Mệnh there also counts; W1 AI). combo_27: Ming 惡殺 (limit clause) vs Qing 惡曜 (star condition, no limit). combo_25: the 限步 reaching the natal 祿 palace. combo_24: Ming adds 二限 to 命歲; Qing 命歲 only. The pointer itself is profile-dependent: the 全書 gives no start age, so no calendar year can be assigned under the 全書 alone | Agent C phase 2 | QUALIFIED_PROFILE_DEPENDENT | HW3-C-03 (đại hạn reading), HW3-C-10 (year boundary) |
| X-21 | Source Review dependence on single AI-read W1 commentary | PS-A-03, 04, 13, 15, 18, 20, 21, 26, 27, 33, 34; SR-C-03..05 | these specs cannot enter Source Review before human checks | — | All 19 candidates BLOCKED. No criterion is MET anywhere; criteria 7 and 9 are NOT_MET for every candidate. No score is raised in wave 3: the one Phase-2 raise (combo_57 criterion 3) was reverted after the audit, because WS2 l.88 reads 逆向 and the 回 reading is W1 AI only (HW3-B-02). | — | BLOCKED | human checks (HW-01, HW3-A/B/C), formal review decisions, criteria 7 and 9 |
