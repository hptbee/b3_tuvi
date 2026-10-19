# Conditional interpretation specs (Agent A, Wave 3.1)

Data: [CONDITIONAL_INTERPRETATION_SPECS.json](CONDITIONAL_INTERPRETATION_SPECS.json).

Every spec is a **PROPOSAL** scoped to named profiles. None authorizes a runtime change (RUNTIME_CHANGE_AUTHORIZED = NO, PUBLIC_RELEASE_ALLOWED = NO). No clause is marked *inert* after CP2: a clause whose referent is unresolved is *held* and waits for the listed review. No clause comes from a generic star description.

Profiles: QUANSHU_QING (Qing family where W2 and WS3 do not differ), QUANSHU_QING_W2 (W2 tables), QUANSHU_QING_WS3 (卷三 tables), QUANSHU_MING_W1_AI (Ming print, AI), ALL_QUANSHU (both editions), QUANSHU_TONGYUAN_VERSE (論諸星同位垣 verse layer: Ming 卷五 / Qing 卷三), QUANSHU_QING_PALACE (W2 palace text), QUANSHU_QING_QA (諸星問答), T1. "X+T1" means both say the same.

ENGINEERING_READY:  (0 of 26). The rule is in the JSON meta.

## CIS-A-01 - 七殺 Mệnh: the 陷地 verse and the 朝斗 branch (menh:that_sat)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING_W2 | 七殺 sits in Mệnh at a 陷 branch | W2:358 殺居陷地: grade rows give no 陷 (W2:350-355; WS3:511 无陷); candidate referents 閑宮 辰亥 (W2:58), 辰 (W2:349) - hold | held | W2:358, 58, 349; WS3:511 |
| QUANSHU_MING_W1_AI | same | 卷五 row 無陷 (AI); no Ming 閑 list read - hold | held | W1 E:97 |
| T1 | 七殺 in Mệnh at 卯/酉/辰/戌 (T1 hãm) | Sát hãm địa adverse reading (T1 p.95) | - | T1 L3492 |
| ALL | 七殺 sits in Mệnh at 寅/申/子/午 | 朝斗 favourable verse | + | W2:357; W1 E:98 (AI); T1 L3530 |
| QUANSHU_QING_W2 | 七殺 in Mệnh at 辰/戌 + 吉星 | 財官格 (but W2:58 lists 辰 as 閑宮 and W2:349 calls 辰 陷地) | held | W2:352, 58, 349 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent; relation scope of 會 for 魁鉞左右文昌 (W2:357).

Exclusions: Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-10.

## CIS-A-02 - 破軍 Mệnh: 陷 set and the 子午 無殺 branch (menh:pha_quan)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 破軍 in Mệnh at 卯/酉 (陷) + 殺 | 破祖離宗 (W2:378) | - | W2:370, 378; WS3:528 |
| QUANSHU_QING | 破軍 in Mệnh at 寅/申 | 得地, 財官格 for 甲庚丁己 | + | W2:373 |
| QUANSHU_MING_W1_AI | 破軍 in Mệnh at 寅/申 | 卷五 row reads 陷 (AI) - hold until HW31-A-01 | held | W1 E:116 |
| T1 | 破軍 in Mệnh at 卯酉寅申巳亥 | Phá hãm địa readings (T1 p.98-99) | - | T1 L3633 |
| ALL | 破軍 in Mệnh at 子/午, no 殺 | 三公 verse (stem 甲癸 favoured, 丙戊 adverse) | + | W2:367; W1 E:119 (AI); WS3:530 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent; 殺 operand (HW31-A-08).

Exclusions: Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-01.

## CIS-A-03 - 武曲 Mệnh: a 陷地 clause with no 全書 referent (menh:vu_khuc)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING_W2 | 武曲 in Mệnh at a 陷/閑 branch | W2:183 陷地 巧藝: grade rows give no 陷 (WS3:437; W2:187); candidate referent 閑宮 申 (W2:60; WS1:590 武曲闲宫多手艺) - hold | held | W2:183, 60; WS1:590 |
| T1 | 武曲 in Mệnh at 巳/亥 (T1 hãm; always with 破軍) | Vũ hãm địa / Vũ Phá readings (T1 p.66) | - | T1 L2259, L2312 |
| QUANSHU_QING | 武曲 + 廉貞破軍羊忌空劫 沖破 | 破家敗祖 (W2:183), keyed on modifiers, not on grade | - | W2:183 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent; relation scope of 沖破.

Exclusions: Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-07, HW31-A-10.

## CIS-A-04 - 貪狼 Mệnh: 子午卯酉 as a branch clause (menh:tham_lang)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING_WS3 | 貪狼 sits in Mệnh at 子/午/卯/酉 AND the birth-year triad matches (申子辰 → 子, 寅午戌 → 午, 亥卯未 → 卯, 巳酉丑 → 酉) | 鼠竊 verse, keyed on branch + birth-year triad (grade at 子午 is 旺) | - | WS3:458 note; W2:273 |
| QUANSHU_MING_W1_AI | same, with the same triad note | same verse (AI) | - | W1 E:32 |
| QUANSHU_QING | 貪狼 會 旺宮 (太微賦; no branch or triad stated) | 終身鼠竊 | - | WS1:50; W1 G:223 (AI) |
| T1 | same | verse quoted; T1 also grades these branches hãm | - | T1 L2954 |
| ALL | 貪狼 in Mệnh at 辰戌丑未 (四墓) + 火星/鈴星 拱會 | 四墓 favourable verse | + | W2:280; WS3:455; W1 E:29 (AI) |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent; whether the triad note is a gate or an illustration (unread).

Exclusions: Do not derive the 子午 verdict from brightness in the 全書 profile. Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=no, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO.

## CIS-A-05 - 巨門 Mệnh: 石中隱玉 and the 辰戌 辛 exception (menh:cu_mon)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| ALL | 巨門 sits in Mệnh at 子/午 + 科權祿 會 | 石中隱玉 favourable | + | W2:292; W1 E:77 (AI); WS3:495; T1 L3277 |
| QUANSHU_QING_W2 | 巨門 in Mệnh at 辰/戌, year stem 癸 or 辛 | 主貴 | + | W2:298 |
| QUANSHU_QING_W2 | 巨門 in Mệnh at 辰/戌, year stem 丁 | 困 | - | W2:298 |
| T1 | 巨門 in Mệnh at Thìn/Tuất, year stem Tân (Quý in L3171) | hóa cát despite hãm | + | T1 L3171, L3173 |
| QUANSHU_QING_WS3 | 巨門 at a WS3 陷 branch (辰戌) + 四殺 (羊陀火鈴) | 陷而凶 | - | WS3:506, 490 |
| QUANSHU_QING_W2 | 巨門 + 四殺 at a 陷 branch | W2 grades no 巨門 branch 陷 (lowest 丑未 不得地, W2:294-299) - hold | held | W2:294-299 |
| QUANSHU_MING_W1_AI | same | Ming row (E:72) has no 巨門 陷 - hold | held | W1 E:72, E:90 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent; 四殺 roster (wave-3 PROFILE_COMPATIBILITY knob 25); 會 scope for 科權祿.

Exclusions: Key the 辰戌 exception on branch + stem, not on the disputed grade. Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=no, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO.

## CIS-A-06 - 太陽 Mệnh: 陷 set, day/night and 日落未申 (menh:thai_duong)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 太陽 in Mệnh at 子/亥/戌/丑 (W2 branch lines) | W2:164 陷地 adverse even with 化權祿 | - | W2:164-170 |
| QUANSHU_QING | any branch, night birth | W2:164 夜生陷 - second condition; combination with branch grade unspecified | held | W2:164 |
| T1 | 太陽 at 申酉戌亥子 (hãm) | Nhật hãm địa readings | - | T1 L2402 |
| ALL | 太陽 in Mệnh at 未/申 | 先勤後懶 | - | W1 D:114 (AI); WS3:379; T1 L2467 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent; day/night rule (W2:164) and its precedence over the branch grade.

Exclusions: Do not use T1 L2463 (太陰居子 verse under Thái Dương) as a Thái Dương rule. Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-07.

## CIS-A-07 - 太陰 Mệnh: 寅 grade and the 亥/子 verses (menh:thai_am)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| ALL | 太陰 sits in Mệnh at 亥 | 月朗天門 favourable | + | W1 D:125 (AI); T1 L2854 |
| ALL | 太陰 sits in Mệnh at 子, year stem 丙/丁 | 富貴忠良 (Ming note: 夜生人合局) | + | W1 D:121 (AI); WS3:386; T1 L2865 |
| QUANSHU_QING | 太陰 at 寅 (always with 天機) | grade disputed inside W2 (255 入廟 vs 262 不豐隆) - hold | held | W2:255, 262; WS3:384 |
| QUANSHU_QING | 太陰 at 卯/辰/巳 (陷) + 化吉 | 反以兇論 | - | W2:254, 256 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent.

Exclusions: Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-11.

## CIS-A-08 - 廉貞 Mệnh: 申未 無殺 and 卯酉 加殺 (menh:liem_trinh)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| ALL | 廉貞 sits in Mệnh at 申/未, no 殺 | 雄宿朝元: 富貴聲揚 (加殺 → 平常) | + | W1 E:53 (AI); WS3:476; T1 L2088 |
| ALL | 廉貞 sits in Mệnh at 卯/酉 + 殺 | 公胥無面官人 (or 巧藝) | - | W1 E:54 (AI); T1 L2098 |
| QUANSHU_QING | 廉貞 at 巳/亥 | 陷宮: 棄祖孤單 … | - | W2:219 |

Knobs: 殺 operand identity (HW31-A-08); combo_20 branch identity (wave 3).

Exclusions: Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-08.

## CIS-A-09 - 天同 Mệnh: the 戌 + 丁 exception (menh:thien_dong)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 天同 in Mệnh at 戌, year stem 丁 | 為反背 … 反為佳 (卷三); 化吉主大貴 (骨髓賦) | + | WS3:360; WS1:597; W1 G:128 (AI) |
| QUANSHU_MING_W1_AI | same, wording 化忌 | hold: 丁 gives 天同 化權 in every table read, so the 化忌 wording has no 丁 year-stem referent (天同 化忌 can come from 庚 or from decadal/annual stems) | held | W1 D:90; TU_HOA_VARIANT_MATRIX.md:52-55 |
| QUANSHU_QING | 天同 in Mệnh at 巳/亥/酉, year 丙, with 天梁左右 嘉會 | 財官雙美 | + | W2:201 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent; Tứ Hóa table (Agent B).

Exclusions: Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-02.

## CIS-A-10 - 天相 Mệnh: 廉貞 + 擎羊 夾 or 来 (menh:thien_tuong)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_MING_W1_AI | 廉貞 and 擎羊 in the two palaces flanking a 天相 Mệnh | 多招刑杖 (AI reading 夾) | - | W1 D:64 |
| QUANSHU_QING | 廉貞 and 擎羊 meet (来) a 天相 Mệnh | 多招刑杖 | - | WS3:337 |
| QUANSHU_QING | 天相 Mệnh + 紫府左右昌曲日月 嘉會 | 財官雙美 | + | W2:312 |

Knobs: relation 夾 vs 来 (HW31-A-03).

Exclusions: combo_48 decisions stay in the wave-3 formation track. Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-03.

## CIS-A-11 - 太陽 Quan Lộc (quan_loc:thai_duong)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 太陽 in 官祿, 入廟, no 羊陀火鈴 | 文武為良 | + | W2:740 |
| QUANSHU_QING | 太陽 in 官祿 + 文昌 會/同 | 皇殿朝班 | + | WS1:47; WS3:378 |
| QUANSHU_MING_W1_AI | same, or + 文曲 | same (note 文曲同亦然) | + | W1 D:112, H:80, G:219 |
| T1 | by branch / co-host (p.159-160) | hold: Tý listed twice, Tỵ missing | held | T1 L5973, L5976 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent; relation of 羊陀火鈴 (同宮 vs 會).

Exclusions: Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-05, HW31-A-06.

## CIS-A-12 - 廉貞 Quan Lộc (quan_loc:liem_trinh)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 廉貞 in 官祿, 入廟 | 武職權貴不耐久 | + | W2:744; WS1:290 |
| ALL_QUANSHU | 廉貞 in 官祿 + 擎羊 + 殺 | 枷杻難逃 | - | W1 E:67, H:83 (AI); WS3:487 |
| ALL_QUANSHU | 廉貞 in 官祿 + 刑殺 同 | 枷杻難逃 | - | WS1:53; W1 G:226 (AI) |
| QUANSHU_QING | 廉貞 in 官祿 + 大耗 會 | 枷杻囚徒 | - | WS1:166 |
| QUANSHU_QING | 廉貞 + 貪狼 同 in 官祿 | 鬧中權貴 | + | W2:744 |
| T1 | Liêm + Tham đồng cung in Quan Lộc | small post; hình ngục | - | T1 L5937 |

Knobs: operands 殺 / 刑 / 大耗 (HW31-A-08); relation 同 / 居 / 會.

Exclusions: Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-08.

## CIS-A-13 - 七殺 Quan Lộc (quan_loc:that_sat)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 七殺 in 官祿 at a 廟旺 branch (incl. 辰戌) | 武職崢嶸; 不宜文人 | + | W2:753; WS3:511 |
| T1 | Sát at Dần Thân / Tý Ngọ | civil or military office | + | T1 L6106, L6109 |
| T1 | Sát at Thìn Tuất (hãm) | military, not lasting, danger | - | T1 L6114 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent.

Exclusions: Do not apply combo_11 七殺朝斗 when 七殺 is in 官祿 or 遷移 (W1 G:88 note, AI). Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=no, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO.

## CIS-A-14 - 貪狼 Quan Lộc (quan_loc:tham_lang)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 貪狼 in 官祿, 入廟 + 火鈴 遇 | 武職掌大權 | + | W2:747 |
| QUANSHU_QING | 貪狼 + 紫微 同 in 官祿 | 文武之職權貴非小 | + | W2:747 |
| T1 | Tham + Tử đồng cung | bình thường; tai họa if prominent | - | T1 L6048 |
| QUANSHU_QING | 貪狼 in 官祿 at 巳/亥 (陷) | 貪汙之官 | - | W2:747 |
| T1 | Tham at Tý Ngọ | tham quan ô lại | - | T1 L6046 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent; 破耗 operand for E:124 (HW31-A-08).

Exclusions: Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-08.

## CIS-A-15 - 武曲 Quan Lộc (quan_loc:vu_khuc)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 武曲 in 官祿, 入廟 + 昌曲左右 同宮 | 武職崢嶸 | + | W2:741 |
| QUANSHU_QING | 武曲 + 貪狼 同 in 官祿 | 貪汙之官 | - | W2:741 |
| T1 | Vũ + Tham đồng cung | wealth in commerce; short-lived title | + | T1 L5968 |
| QUANSHU_QING_W2 | 武曲 in 官祿 陷宮 | hold: no 陷 in the grade rows (WS3:437); candidate 閑宮 申 (W2:60) | held | W2:742, 60 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent.

Exclusions: Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-10.

## CIS-A-16 - 破軍 Quan Lộc (quan_loc:pha_quan)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 破軍 in 官祿, 廟旺 | 武職軒勝 | + | W2:754 |
| QUANSHU_QING | 破軍 in 官祿 + 羊陀火鈴 | 平常 | 0 | W2:754 |
| ALL_QUANSHU | 破耗 + 羊鈴 in 官祿 | 到處乞求 | - | IZ3:465; WS3:535; W1 E:124 (AI) |
| T1 | Phá at Dần Thân (hãm) | công danh trắc trở | - | T1 L6131 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent; 耗 operand (HW31-A-08).

Exclusions: Do not stack W2:754 平常 and 卷五 乞求 for the same configuration until the operand is fixed. Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-01, HW31-A-08.

## CIS-A-17 - 武曲 Tài Bạch: co-host table (tai_bach:vu_khuc)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING+T1 | 武曲 + 破軍 同 in 財帛 | 東來西去先無後有 / trước không sau có | mixed | W2:638; T1 L7096 |
| QUANSHU_QING+T1 | 武曲 + 天相 同 | 財帛豐盈 / của cải chồng chất | + | W2:638; T1 L7093 |
| QUANSHU_QING+T1 | 武曲 + 七殺 同 | 白手生財 / tay trắng lập nghiệp | + | W2:639; T1 L7094 |
| QUANSHU_QING+T1 | 武曲 + 貪狼 同 | wealth after about 30 | + | W2:639; T1 L7092 |
| ALL_QUANSHU | 武曲 in 財帛 + 空亡 | 極怕 / 忌 空亡 | - | W2:639; W1 E:17 (AI); IZ3:562 |

Knobs: 空亡 identity per clause (Agent B; wave-3 PROFILE_COMPATIBILITY knobs 9-12); relation of 羊陀火鈴.

Exclusions: Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW-dependency Agent B: 空亡 identity.

## CIS-A-18 - 太陰 Tài Bạch (tai_bach:thai_am)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 太陰 in 財帛, 入廟 / 陷宮 | 富足倉箱 / 成敗不聚 | mixed | W2:644 |
| QUANSHU_QING | 太陰 + 天機 同 (寅 or 申) | 白手生財成家 | + | W2:644 |
| T1 | Cơ + Nguyệt at Dần | unstable, slow | - | T1 L7132 |
| T1 | Cơ + Nguyệt at Thân | self-made, comfortable | + | T1 L7131 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent.

Exclusions: Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-11.

## CIS-A-19 - 太陽 Tài Bạch (tai_bach:thai_duong)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 太陽 in 財帛, 入廟 / 陷宮 | 豐足 / 勞碌不遂 | mixed | W2:637 |
| QUANSHU_QING | 太陽 + 巨門 同 | 早年成敗中未充盈 (palace text) | - | W2:637 |
| QUANSHU_QING_QA | 太陽 in 財帛 at 旺地 + 會吉 | 不怕巨門纏 (Q&A layer) | + | WS1:266 |
| T1 | Nhật from Dần to Ngọ / from Thân to Tý | rich / hard | mixed | T1 L7099, L7100 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent; layer precedence: palace text vs 諸星問答.

Exclusions: Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=no, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO.

## CIS-A-20 - 貪狼 Tài Bạch (tai_bach:tham_lang)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 貪狼 in 財帛, 廟旺 (incl. 子午 旺) / 陷 (巳亥) | 橫發 / 貧窮 | mixed | W2:645 |
| T1 | Tham at Tý Ngọ | wasteful, poor | - | T1 L7137 |
| QUANSHU_QING | 貪狼 + 紫微 同 | 現成, later more | + | W2:645 |
| T1 | Tham + Tử đồng cung | inherited, later decline | - | T1 L7139 |
| QUANSHU_QING | 貪狼 in 財帛 + 火星 見 | 30 years of ups and downs, then 橫發 | mixed | W2:645 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent.

Exclusions: Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=no, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO.

## CIS-A-21 - 天同 Phúc Đức (phuc_duc:thien_dong)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 天同 in 福德 (no branch condition) | 快樂有福有壽 | + | W2:796 |
| QUANSHU_QING+T1 | 天同 + 巨門 同 / + 天梁 同 | 多憂少喜 / 清閑快樂 | mixed | W2:796; T1 L4959, L4962 |
| T1 | Đồng at Dậu, Tỵ Hợi; Đồng + Nguyệt at Ngọ | giảm thọ | - | T1 L4951, L4957, L4966 |

Knobs: kin (họ hàng) reading is a T1 profile feature.

Exclusions: Do not merge the W2 unconditional reading with T1 kin statements (the legacy text does this). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-02.

## CIS-A-22 - 七殺 Phúc Đức (phuc_duc:that_sat)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING | 七殺 in 福德, 入廟 | 享福 | + | W2:803 |
| QUANSHU_QING_W2 | 七殺 in 福德, 陷地 + 羊陀火鈴 | hold: no 陷 in the grade rows; candidate 閑宮 辰亥 (W2:58) | held | W2:803, 58; WS3:511 |
| T1 | Sát at Thìn Tuất | bạc phúc | - | T1 L5126 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent.

Exclusions: EXCLUDED: the female 單居福德 clause (W2:804; W1 E:113, H:71; IZ3:99). It is recorded as historical text and never enters a predicate or a rendered meaning. Never evaluate a 全書 text clause with T1 grades (or the reverse), and never merge the W2 and WS3 tables, unless a rule is approved (HW31-A-10). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-10.

## CIS-A-23 - 七殺 Thiên Di: two 全書 layers (thien_di:that_sat)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING_PALACE | 七殺 + 廉貞 同 in 遷移 | 在外生財 | + | W2:700 |
| QUANSHU_QING_PALACE | 七殺 in 遷移 + 羊陀火鈴空劫 | 不寧 / 流蕩天涯 | - | W2:700 |
| QUANSHU_QING_PALACE | 廉貞 in 遷移 + 羊陀 + 三方兇殺 | 死於外道 | - | W2:693 |
| QUANSHU_TONGYUAN_VERSE | 廉貞 + 破 + 殺 會 遷移 | 死於外道 | - | IZ3:419; W1 E:66, H:76 (AI) |
| QUANSHU_QING_QA | 七殺 會 囚耗 in 遷移 | 死於道路 | - | WS1:342 |
| T1 | Sát + Liêm đồng cung in Thiên Di | road accidents | - | T1 L6658 |

Knobs: layer precedence (HW31-A-09); scope of 會 (三方 or not).

Exclusions: No default layer is chosen here. Do not apply combo_11 in 遷移 (W1 G:88 note, AI). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-09.

## CIS-A-24 - 廉貞 Thiên Di: modifiers for the fatal branch (thien_di:liem_trinh)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING_PALACE | 廉貞 in 遷移 + 羊陀 + 三方 兇殺 | 死於外道 | - | W2:693 |
| QUANSHU_TONGYUAN_VERSE | 廉貞 + 破 + 殺 會 遷移 | 死於外道 | - | IZ3:419; W1 E:66 (AI) |
| QUANSHU_QING_PALACE | 廉貞 + 七殺 同 in 遷移 (no 羊陀) | 在外廣招財 | + | W2:693 |
| T1 | Liêm + Sát / Liêm + Tham đồng cung | adverse | - | T1 L6521, L6524 |

Knobs: layer precedence (HW31-A-09).

Exclusions: No default layer is chosen here. Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=yes, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO. Blockers: HW31-A-09.

## CIS-A-25 - 廉貞 Phu Thê: co-host table (phu_the:liem_trinh)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING+T1 | 廉貞 single (T1: Dần Thân) | three marriages | - | W2:583; T1 L7713 |
| QUANSHU_QING+T1 | 廉貞 + 貪狼 同 / + 七殺 同 | 克 / 刑 | - | W2:583; T1 L7722, L7725 |
| QUANSHU_QING+T1 | 廉貞 + 天府 同 | 諧老, strong temperaments | + | W2:583; T1 L7715 |
| QUANSHU_QING | + 羊陀火鈴 (加) | 生離 | - | W2:583 |

Knobs: relation of 加 (同宮 vs 會) - open.

Exclusions: Implement as the QUANSHU_QING_W2 profile only; T1 rows are probably derived and add no independent weight. Do not import 天相化廉貞之惡 (W2:219, 312) as a Phu Thê rule; T1 reads Tướng đồng cung adversely (T1 L7718). Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=no, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO.

## CIS-A-26 - 貪狼 Phu Thê (phu_the:tham_lang)

| Profile | When | Claim | Polarity | Source |
| --- | --- | --- | --- | --- |
| QUANSHU_QING_W2 | 貪狼 in 夫妻 at a 廟 branch (辰戌丑未: WS3:453; W2:277-278) | 入廟宜遲娶 | 0 | W2:586 |
| T1 | Tham single at Thìn Tuất, Dần Thân or Tý Ngọ | marry late (not keyed to brightness) | 0 | T1 L7825, L7828, L7830 |
| QUANSHU_QING+T1 | 貪狼 + 廉貞 同 | 克 | - | W2:586; T1 L7834 |
| QUANSHU_QING | 貪狼 + 紫微 同 | spouse older (年長) | 0 | W2:586 |
| T1 | Tham + Tử đồng cung | late marriage | 0 | T1 L7831 |

Knobs: brightnessProfile: QUANSHU_QING_W2 (W2 branch lines) | QUANSHU_QING_WS3 (卷三 row; differs from W2 at e.g. 巨門 辰戌, 太陰 寅, 太陽 陷 set) | QUANSHU_MING_W1_AI (卷五 row, AI) | T1 (§3 = runtime starStatus); plus the W2 落閑 list (W2:56-60) as a candidate 陷/閑 referent.

Exclusions: T1 rows are probably derived from a 全書 text; they are not independent corroboration. Text claims stay historical; no personalised outcome, health, gender or moral statement is rendered from them.

Status: HUMAN_REVIEW_REQUIRED=no, ENGINEERING_READY=no, RUNTIME_CHANGE_AUTHORIZED=NO, PUBLIC_RELEASE_ALLOWED=NO.

