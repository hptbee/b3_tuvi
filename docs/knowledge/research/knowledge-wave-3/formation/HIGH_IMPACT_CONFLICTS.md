# High-impact formation conflicts

Track A, knowledge wave 3. These are research findings, not runtime authorizations. Every W1 (Ming print) reading below is an **AI transcription and has not been human-verified**. WS1/WS3/IZ3/W2 are copies from one Qing family and count as one witness. Quotes are kept to the words needed, each with a locator. Qing quotes are given as in IZ3 (traditional characters) where IZ3 has the line; WS1/WS3 are in simplified characters, and the form difference is not a variant. "W1 X:n" is line n of `knowledge-wave-2/w1-transcriptions/w1_*_X.txt`. "W1 X fNN R col c" is the frame locator recorded in wave-2 `FORMATION_EVIDENCE_DELTA.json`.

Structural claims use the standard placement model: Tử Vi system z, z−1, z−3, z−4, z−5, z−8; Thiên Phủ = 4 − z (Tý = 0); Lộc Tồn by stem; Kình = Lộc Tồn + 1; Đà = Lộc Tồn − 1. PR #86 checked the same model independently against the engine. `counts.mjs` reproduces every invariant cited here. The independent Track A critic reproduced the two unsatisfiable defaults with an engine sweep of 259,200 charts (0 matches). That script is outside the repository; counts.mjs is the reproducible check. Agent B's PROFILE_COMPATIBILITY.json records the placements used here as equal to the runtime, with these witness scopes: Kình/Đà = Lộc Tồn ±1 in Ming and Qing; the 天馬 triad, the 祿存 stem list and Tả/Hữu by month QING_WS2_ONLY (knobs 「天馬, 祿存, 擎羊/陀羅 placement」 and 「左輔/右弼 placement (month)」); the hour-placed 空/劫 in Ming (AI) and Qing. Results that depend on Thiên Mã or the 祿存 stem list (combo_17, combo_19, combo_41) therefore rest on the Qing WS2 table for those operands.

## 1. combo_17 Song Lộc Triều Viên: the title and the predicate denote different patterns

| Layer | What it says | Locator |
| --- | --- | --- |
| Qing | 雙祿守命 (both Lộc guard Mệnh) | WS3:596 = IZ3:514 |
| Ming | 雙祿守命呂后專權; 雙祿重逢 (Qing reads 重返) | W1 E:184, E:186 |
| Ming verse + commentary | verse 呂后專權兩重天祿天馬 (G:47); commentary 〔祿存又逢化祿及天馬同守命宮是也〕 (G:50) | W1 G:47, G:50 |
| Ming commentary, distinct verse | 合祿拱祿: 祿存與化祿在財官二宮合命, or 命坐祿 with the other Lộc in 遷移 | W1 G:93–94 |
| Qing adverse sibling | 兩重華蓋 = 祿存化祿坐命遇空劫 | WS1:859 |
| T1 | both Lộc in Mệnh | T1 p.107 (per wave 2) |
| Modern span (Sprint 9C) | 命宮無祿星坐守, one Lộc in Quan Lộc and one in Tài Bạch | `sprint-9c/passages/song-loc-trieu-vien.txt` |
| formulaV1 | VARIANT, MODERN_VARIANT, profile modern-108s: `splitPalaces { absentAt: menh, oneEach: [tai_bach, quan_loc] }` | read-only |

**Adjudication.** This is a profile difference, not a defect in the modern profile. formulaV1 encodes the modern 雙祿朝垣 convention faithfully. That convention matches the first clause of the Ming 合祿拱祿 commentary, with one condition added ("no Lộc in Mệnh"); the commentary's second clause (Mệnh plus Thiên Di) is modelled nowhere. Every witness that states a palace for 雙祿/兩重 (WS3:596 守命; W1 E:186; W1 G:50; T1 p.107) puts both Lộc *in* Mệnh. 雙祿重逢 (W1 E:184; WS3:594) names no palace. The open question is what the Vietnamese title should denote (HW3-A-01).

**Structural facts.** Hóa Lộc and Lộc Tồn can share a palace for every year stem. With Thiên Mã added, as in the Ming 兩重天祿天馬, only two cases are possible: Mệnh Dần (Giáp; Tý/Thìn/Thân years) or Mệnh Thân (Canh; Dần/Ngọ/Tuất years). Because the runtime split puts no Lộc in Mệnh, 兩重華蓋 can never occur alongside it. That phá cách matters only for an in-Mệnh profile (PS-A-14).

**Unverified:** the 兩重天祿天馬 and 合祿拱祿 commentaries are single AI reads. Treating 重返 as a slip for 重逢 now has a printed witness (W1 E:184, AI).

## 2. combo_20 Hùng Tú Triều Viên: 雄宿朝元 at Thân/Mùi, and a polarity conflict at Mùi

- Source line: 廉貞申未宮無殺 … 〔雄宿朝元格加殺平常〕 (W1 E:53, AI). WS3:476 = IZ3:409 agree. T1 p.61 has Thân/Mùi with vô Sát.
- A **parallel** 骨髓賦 verse, 廉貞殺不加聲名遠播 (W1 F:139, AI), has its own commentary (F:140): 殺謂四殺也, with a Mão seat and a 未申 clause. It is not the 雄宿朝元 line; using its 四殺 gloss for E:53 is an inference, and its Mão seat is not added to the 雄宿朝元 spec.
- Modern span: 廉貞星坐命在寅位或申位，對宮貪狼星 (Sprint 9C, 108s/213). This is where the catalog's Dần/Thân comes from.
- Runtime: the catalog has Liêm at Mệnh Dần/Thân. formulaV1 is DISABLED with NAME_MISMATCH. Its sourceRef name 雄宿朝**垣** is the modern 108s/213 page title (`sprint-9c-url-verification.json:163`); the 全書 reads 朝**元**. Both names are attested, in different layers.

**Structural facts** (counts.mjs):
1. Liêm Trinh at Mùi always shares the palace with Thất Sát. The 雄宿朝元 Mùi seat is therefore exactly the 七殺廉貞同位 configuration that WS1:44 calls 路上埋屍 (combo_50). Thất Sát is not one of the 四殺, so 無殺 does not exclude it. The conflict is E:53 / WS3:476 (雄宿朝元, favourable) against WS1:44 / WS3:515 (路上埋屍, adverse): it lies inside the sources, not between the sources and B3 (HW3-A-02). The commentary example at W1 F:42 (貞居未殺居午) is structurally impossible, because Liêm at Mùi puts Sát at Mùi too, so it is not placement evidence for either side.
2. At Dần or Thân, Liêm sits alone with Tham Lang opposite. This is also the top-grade 府相朝垣 configuration: Mệnh Dần/Thân with Phủ and Tướng in the trine (WS3:329 note). It is likewise one of the two Dần/Thân configurations of 紫府朝垣. That may explain why a modern reading chose Dần/Thân; this is an interpretation.

**Adjudication.** The classical spec is possible: PS-A-17 (Thân/Mùi, no 殺, profile QUANSHU/T1). The modern Dần/Thân spec is a separate profile. The two agree only at Thân. DISABLED stays the right state until a profile is chosen.

## 3. combo_38 Nhật Nguyệt Đồng Lâm: defined as the opposite palace, both orientations

- W1 F:91 (AI): 假如命安丑宮日月在未命安未宮日月在丑謂之同臨 … 訣云日月同臨論對宮丙辛人遇福興隆.
- WS3:397 has only Mệnh Sửu with the luminaries at Mùi. T1 §19.2.14 clause 2 is the Mệnh Mùi mirror. If the single AI read of W1 F:91 is confirmed, both orientations are attested and that conflict dissolves.
- Adverse sibling: 日月命身居丑未三方无吉反为凶 (WS3:398; IZ3:338 writes 丑末, a variant). W1 F f44 R also says luminaries *in* Mệnh at Sửu/Mùi are not auspicious without 化吉. V1 p.76 (a dependent translation) concurs.

**Adjudication.** The formulaV1 default (`dongLamOpposite` at Mệnh Sửu/Mùi) matches the Ming definition for the Mệnh clauses. Its Quan Lộc clauses are T1-only, so the default as a whole is classed SOURCE_VARIANT. The catalog text and the non-default 108s variant score the same-palace-in-Mệnh case as favourable. WS3:398 and W1 F f44 R call that case adverse without 化吉 (V1, dependent, concurs), so a modern profile carries a classical title with the opposite polarity.

**Correction to wave 2.** Wave 2 (combo_38, 2nd observation) says the default lacks the WS3:398 "三方無吉" condition. That condition belongs to the same-palace case and does not attach to the opposite-palace default. 丙辛 is a grade (遇福興隆), not a recognition condition. Whether it should become a condition is HW3-A-03.

**Structural fact.** T1 clause 1 (Nhật Tý + Nguyệt Hợi) can never occur, because the Sun and Moon branch indices always sum to 2 (mod 12).

## 4. combo_41 Kình Dương Nhập Miếu / 馬頭帶劍 / 馬頭帶箭

There are seven loci, and the Ming print contradicts itself:

| Locus | Text (short) | Polarity / definition |
| --- | --- | --- |
| 太微賦 W1 G:210 | 馬頭帶**箭**鎮衛邊疆 | favourable; the Qing WS1:34 reads 帶劍; the 太微賦註解 heading C:108 reads 鎮**御** |
| 太微賦註解 W1 C:108–109 | 午宮安命遇有天同貪狼擎羊丙[戊/戌]人逢之化吉 … 以為美論 | Ngọ: Đồng/Tham + Kình, Bính/Mậu, 化吉, favourable |
| 定貴局 W1 C:39 (= WS1:830) | 馬頭帶劍〔謂馬有刄是也不是居午格〕 | "Mã with 刃", explicitly not the Ngọ pattern |
| 骨髓賦 W1 G:79–80 | 馬頭帶劍非夭折則主刑傷 / 〔擎羊在午守命 …〕 | Kình at Ngọ, adverse |
| 卷五 W1 D:88 | 同[貪/會]羊陀居午位丙戊 … 為馬頭帶劍富且貴 | Ngọ, favourable, named 帶劍 |
| 卷五 W1 E:132 | 擎羊子午卯酉 … 〔午凶 … 馬頭帶劍吉多勿論〕 | Kình at Ngọ; many 吉 = not adverse |
| Qing WS3:358 = IZ3:303 | 天同貪羊陀居午位丙戌 〔為馬頭帶箭〕 | Ngọ, favourable |

**Structural facts** (counts.mjs). These narrow the readings but do not settle them:
1. Kình Dương never falls at Dần, Thân, Tỵ or Hợi, and Thiên Mã falls only there. So 馬有刄 (C:39 / WS1:830) cannot mean Thiên Mã and Kình Dương in the same palace: there are 0 stem-year cases. W1 E:133 (擎羊逢力士: 甲 命卯, 丙 命午, 庚 命酉, 壬 命子) uses the same Kình = Lộc Tồn + 1 rule. Candidate readings for HW3-A-04: Mã and Kình in another relation (for example trine: Mã Dần with Kình Ngọ is reachable), 馬 meaning the 午 branch (which the gloss itself denies), or textual corruption.
2. Kình is at Ngọ only in Bính or Mậu years, so for the Ngọ pattern the reading 丙**戊** (stems) follows from the placement. 丙戌 read as a year is not required.
3. Đà La never falls at Ngọ. The 陀 in 天同貪羊陀居午位 (WS3:358; W1 D:88) cannot be sitting at Ngọ; at most it is aspecting.

**Adjudication.** formulaV1 (tomb branches, `notASynonymOf: Mã Đầu Đới Tiễn`) correctly keeps 擎羊入廟 separate (PS-A-32). The catalog name and formula still mix three patterns. 遇吉 is part of the 定貴局 definition of 羊刃入廟 (WS1:843); whether it is definitional or a grade is open. The Ngọ pattern of the 太微賦註解 can be specified as PS-A-33, but only as a separately named, PARTIAL formation.

## 5. combo_48 Hình Tù Giáp Ấn: two formations under one name; the default can never fire

- 定貴局 (WS1:835 = W1 C:42): 刑囚夾印〔天刑廉貞同臨身命主武勇之人〕. Same palace, 刑 = 天刑, noble.
- 太微賦註解 (W1 C:110–111): 〔假如身命有天相却被羊貞夾之 … 招官非受刑杖〕. A flank, 刑 = 擎羊, adverse.
- T1 §19.2.18: Ấn tọa thủ, Hình (= Kình) and Liêm giáp. formulaV1's default profile (tan-bien) encodes this anchor flank. Its own limitation text reports that a 10,800-chart sample found no flank.

**Structural proof.** Liêm Trinh is never adjacent to Thiên Tướng (0 of 12 Tử Vi positions, counts.mjs). Thiên Tướng's neighbours are always Cự Môn and Thiên Lương. The formulaV1 default is therefore **unsatisfiable** on every valid chart, whatever 刑 refers to. Reading (b) 羊貞夾 is impossible as a literal flank under standard placement. The reachable forms are (a) 天刑 + 廉貞 in the same palace (PS-A-35) and the 108s same-palace form (Liêm + Tướng + Kình at Tý/Ngọ). HW3-A-05 asks how the 太微賦註解 gloss should be read.

## 6. combo_49 Cự Phùng Tứ Sát: the 四殺 operand

- Verse: 巨門四殺陷而凶 (WS3:506; W1 E:90). It has no note.
- Gloss: 〔四殺羊陀火鈴也〕 with 劫空 named beside it (W1 D:23, AI). A second gloss on 廉貞四殺 (wave-2 collation, w1_tongyuan_E:64) WS3:302 (四杀羊陀火铃也) and WS1:247 (四殺（羊陀火鈴）) agree. T1 p.89 has Kình, Đà, Hỏa, Linh; Agent B reports T1's rosters elsewhere are inconsistent (p.62/89 vs p.59; `supporting/PROFILE_COMPATIBILITY.json` knob 「四殺 roster」). formulaV1's SAT grade constant has 7 members, another roster again.
- formulaV1 default (sprint9c-span, from tuvisonkhiem): Cự in Mệnh + (Kình|Đà) + (Hỏa|Linh) + (Không|Kiếp) in the tam phương tứ chính.

**Adjudication.** The formulaV1 default follows a single modern Vietnamese span. The 全書 (Ming AI and Qing) has exactly 羊陀火鈴 with 劫空 outside the set, and T1 p.89 lists the same four. The runtime label SOURCE_SCOPED hides that. Three questions stay open: whether the predicate needs all four or any of them; whether the relation is same palace or tam phương; and whether 陷 qualifies Cự (W1 G f46 R supports that; interpretation) or the outcome. PS-A-36 gives the relation and quantifier candidates (tam phương all, tam phương any, same palace any; same palace all is impossible). The operand set is Agent B's to fix (HW3-A-06).

## 7. combo_53 Cát Xứ Tàng Hung: a consequence clause, not a formation

- 祿逢沖破吉處藏凶 (WS1:22; W1 G:201). Qing 卷三 has 吉也成凶 instead (WS3:595).
- W1 C:75 (AI): 〔假如身命官逢祿存或三合有祿却被忌來沖破反為凶兆 …〕. This defines the rule: a Lộc in Mệnh or the trine, broken by 忌.

**Adjudication.** 吉處藏凶 is the outcome clause of combo_25's rule, not a separate formation. A related saying is not a distinct formation. The catalog condition (bright majors + Triệt/Địa Kiếp) has no basis, and DISABLED is the right state. The rule itself is specified once, as PS-A-20 under combo_25. If C:75 is confirmed (HW3-A-07), combo_25's DISABLED reason ("alias of 破 unresolved") lapses, because 沖破 is then a verb with 忌 as its subject.

## 8. combo_30 Nhật Nguyệt Tàng Huy: the default predicate is unsatisfiable (new)

formulaV1's default, profile sprint9c-span, requires Thái Dương and Cự Môn together in Mệnh at Hợi/Tý/Sửu, or Thái Âm and Cự Môn together in Mệnh at Tỵ/Ngọ/Mùi. Sun and Cự share a palace only at Dần/Thân. Thái Âm and Cự Môn are always two palaces apart, so they are never together, never opposite and never in trine. Neither alternative can fire: 0/144 cells (counts.mjs), and 0 matches in the critic's 259,200-chart engine sweep. Neither wave 2 nor PR #86 reported this. The span text itself is garbled (同宮或同宮可見巨門). Even under the likely reading 同宮或對宮, only Sun Hợi + Cự Tỵ becomes reachable; the Moon alternative stays impossible. The Qing definition (WS1:855: both luminaries 反背 plus 巨暗) gives a different and only partly defined predicate (PS-A-24). The 反背 branch lists conflict inside W1 (G f51 R vs C f55 L).

## 9. combo_58 Kình Đà Giáp Mệnh: fires on every Lộc Tồn Mệnh

PR #86 verified that the flank-only predicate is equivalent to "Lộc Tồn in Mệnh". No witness treats every such chart as 夾敗. W1 F f40 L makes 命化忌 the trigger and exempts 祿在生旺. W1 一十四等訣 also makes 化忌 the trigger (A:31 命嫌化忌又兼此三夾者為之夾敗) and exempts 祿存在命廟旺兼有吉星 (A:31–32). T1 p.112 requires a dark (xấu xa) Mệnh. PS-A-40 lists the three qualifier candidates. Choosing among them is a policy decision.
