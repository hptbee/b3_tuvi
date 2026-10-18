# Interpretation method comparison

What the retrieved sources explicitly say about method dimensions: main vs supporting stars, brightness, Tứ Hóa, 三方四正, exclusions, strengthening/weakening clauses, reconciliation, natal vs hạn, and precedence. No numeric scoring or invented precedence.

W1 = Ming print NAJ 子060-0001 (AI transcriptions in [w1-transcriptions/](w1-transcriptions/), not human-verified). WS1/WS3/IZ3/W2 and Wikisource 卷二 rev 1963110 are Qing 全書 transcriptions of one family. T1 is a separate Vietnamese profile, V1 a dependent translation, H1 a relay of T1. Outcome statements are historical text claims.

**Coordinator check.** Two W1/Qing method variants were confirmed against the transcriptions: 骨髓賦 先明格局次看**惡星** (W1 冊1 frame 39 L) vs 次看**眾星** (WS1), and 譚星要論 第一看**命主** (W1 冊2 frame 29 L) vs 第一看**命宮** (WS3). Three compressed quotations were corrected to source wording during verification.


Scope: what the retrieved texts **say outright** about how to weigh a chart. This file adds no scoring and no precedence the texts do not state. Where a witness is silent, it says so. It builds on `docs/knowledge/research/full-knowledge-audit/INTERPRETATION_METHOD_AUDIT.md` (FKA-MET-001 vocabulary; the mismatch kind "source exclusion or qualifier not modelled"). It does not repeat that audit, and it does not touch claims or runtime.

## 0. Witnesses used and how they relate

| Tag | What | Family | Locator form |
|---|---|---|---|
| W1-I | Ming print NAJ 子060-0001, 卷之五 (譚星要論, 論人命入格, 論格星數高下, 論人性格何如, 論男女命同異, 論命先貧後富, 論大限十年禍福, 論二限太歲, 論行限分南北斗, 論流年太歲, 論七殺重逢). Single-pass AI transcription `w1-transcriptions/w1_juan5a_I.txt` | Ming Quanshu | 冊2 frame + column |
| W1-F/G | Same print, 卷之二 骨髓賦註解 (`docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt`, frames 39L–45; `w1-transcriptions/w1_gusui_G.txt`, frames 46–52) | Ming Quanshu | 冊1 frame + column |
| W1-C | Same print, 卷之二 太微賦註解 (`w1-transcriptions/w1_dingju_C.txt`, frames 55–56) | Ming Quanshu | 冊1 frame + column |
| WS1 | Wikisource Qing 全書 卷一: 太微賦, 斗數準繩, 斗數發微論, 重補斗數彀率, 斗數骨髓賦 | Qing Quanshu (same work as W1, later recension) | file line |
| WS3 | Wikisource 卷三: 谈星要论 … 论行限 (the same texts W1 prints in 卷之五) | Qing Quanshu | file line |
| T1 | Tân Biên (`T1 text layer`) — Vietnamese authored profile | separate | PDF page |
| V1 | Vũ Tài Lục (`V1 text layer`) — Vietnamese translation + commentary | dependent on Quanshu for quoted lines; own commentary otherwise | PDF page |

W1 and WS1/WS3 are **one family** (Ming print vs Qing recension). Where they differ, that is a reading variant, not a second witness. V1's Vietnamese renderings of Quanshu lines are **not** independent of W1/WS. V1's own commentary, and T1, are separate voices. Every W1 reading is a single-pass AI transcription that no human has verified.

### 0.1 W1 vs WS3 variants that change method meaning (卷五 / 卷三 text)

| Passage | W1 (Ming) | WS3 (Qing) | Effect |
|---|---|---|---|
| 譚星要論, first step (W1 29L c3–4; WS3 l.8) | 第一看命主吉凶 | 第一看命宫吉凶 | W1: the **Mệnh chủ** (命主) star. WS3: the Mệnh **palace** |
| 八座 condition (29L c7; WS3 l.12) | 俱在廟旺聚吉化吉 | 俱在成照聚吉化吉 | W1 makes brightness explicit; WS3 "成照" is unclear |
| Middle-grade rescue (30R c6; WS3 l.21) | 加羊火化忌 | 加羊陀化忌 | Different malefic pair |
| 論人命入格, fourth case (30L c4; WS3 l.35) | 入廟不加吉中等 | 入庙不加吉，平等 | 中等 vs 平等 |
| 論格星數高下 (30L c10; WS3 l.47) | 陰陽純一為中格 | 阴阳纯驳为中格 | Opposite sense (pure vs mixed) |
| Same, first rank (31R c1–2; WS3 l.53) | 為第一人臣 | 为第一，位至极品之贵 | W1 lacks 位至極品 |
| 論人性格何如 (31L c1–4) | present | **absent** from WS3 l.5–76 | ONLY-IN-W1 |
| 女命 (32R c3–4; WS3 l.79) | 要敗絕空亡為吉…諸吉廟旺不佳 | 要败绝空亡为凶…诸吉庙旺则佳 | **Opposite verdicts** on both clauses |
| 女命, last clause (32R c6; WS3 l.79) | 以官祿遷移七宮為陷 | 宫禄迁移七杀为陷 | 七宮 vs 七殺 |
| 骨髓賦 opening (W1-F 39L c4; WS1 l.533) | 先明格局次看**惡**星 | 先明格局，次看**众**星 | See §8. V1 p.141 follows the W1 reading |
| 太微賦 (W1-C 56R c5; WS1 l.28) | 諸星凶逢**吉**也凶 | 諸星凶，逢**凶**也凶 | See §7 |

These variants are flagged, not resolved. Structural oddness is never grounds to emend (INTERPRETATION_METHOD_AUDIT §4 rule 4).

---

## 1. Main vs supporting stars (正曜 / chính tinh vs others)

**W1/Qing family**
- W1-I 29L c10 to 30R c1: 「若命宮無正曜者財官二宮有吉星拱照富貴全美」 (WS3 l.15 same). States: with no main star in Mệnh, auspicious stars in Tài and Quan "拱照" can still give full wealth and rank (also: "or born of a secondary wife"). Scope: Mệnh only. Counter-statement: W1-F 39L c9 / WS1 l.537 「命無正曜殀折孤貧」, flat negative with no rescue clause.
- W1-I 30R c2–3: 「如命官有正曜吉星廟旺化吉三方又有吉宿會合上上之命」. Next: 「如無正曜吉星三方有吉上次之命」. States: a main star in Mệnh ranks one step above its absence, other things being equal. This is the only explicit ranking of 正曜 presence found.
- WS1 斗數準繩 l.121: 「身命得星為要，限度遇吉為榮」. States that Mệnh/Thân need stars. It does not split main from supporting stars.
- Neither W1 nor WS defines 正曜 by list in these passages. That 正曜 = the 14 stars is an inference.

**T1**
- p.31 §1.6: "Chính diệu thủ Mệnh (các sao thuộc Tử Vi tinh hệ và Thiên Phủ tinh hệ)". This is an explicit definition (ONLY-IN-T1 among these passages).
- p.32: "Mệnh vô Chính diệu, cần phải xem đến Chính diệu xung chiếu và trung tinh bàng tinh tọa thủ, hội hợp". Three tiers (chính / trung / bàng) are named; the text gives no rule for weighing them.
- p.53: "Mệnh vô Chính diệu rất cần có Tuần, Triệt án ngữ và Thiên Không Địa Không hội hợp". Rescue for a Mệnh with no main star comes from Tuần/Triệt and the Không stars, otherwise from bright main stars hội chiếu. This DIFFERS from W1-I's rescue (吉星 in 財官).
- p.250–251: in hạn, "Mệnh vô Chính diệu cần gặp Sát, Phá, Liêm, Tham … nhập Hạn hơn là Tử, Phủ…". A precedence by star group (ONLY-IN-T1).

**V1** (own commentary, p.18)
- "Nếu như bản phương không có chính tinh tức không có chủ thì phải mượn sao ở cung xung chiếu làm chủ". States: main stars are the "chủ" (host); stars in tam hợp/xung chiếu are "khách" (guests); with no main star, borrow the opposite palace as host. Counter/limit: if the opposite palace is also empty, "chỉ lấy sao khách mà luận". The borrowing rule is ONLY-IN-V1 among these witnesses. T1 p.32 also points to "Chính diệu xung chiếu" but does not call it a host.

## 2. Brightness (廟旺 / 陷) as a modifier

**W1/Qing**
- WS1 太微賦 l.13: 「入廟為奇，失度為虛」. Basic polarity.
- WS1 發微論 l.132: 「吉星入垣則為吉，凶星失地則為凶」. Brightness confirms a star's nature; the line is silent on a good star fallen or a bad star in its own palace.
- WS1 太微賦 例 l.24: 「星臨廟旺，再觀生剋之機」. Brightness is read **first**, then 生剋. Explicit sequence.
- WS1 彀率 l.155: 「重在看星得垣受制，方可論人禍福窮通」.
- W1-I 30L c3–5 (論人命入格): 入格 + 廟旺 + 吉 = 上上. 不入廟 + 加吉 = 上次. 不入廟不加吉 = 平常. 入廟不加吉 = 中等. 「若居陷地又加殺化忌為下格之命不以入格而論也」. States: 陷 + 殺 + 忌 **cancels** the formation. Scope: 入格 charts. Ordering of brightness against 吉: the text ranks 入廟不加吉 (中等) above 不入廟不加吉 (平常). The relative order of 中等 and 上次 is left to the reader (no inference made).
- W1-F 41L c7: 「太陽在戌化科太陰在卯雖爲化吉科權祿亦不爲美也」. Brightness overrides an auspicious transformation (see §3).
- W1-I 36L c1: 七殺重逢 「入廟災晦減輕」. Brightness lessens harm but does not remove it.
- W1-I 34R c4 (大限): 「宮分星纏全吉廟旺得地無擎羊陀羅火鈴空刼者主十年安靜」. Brightness is applied to the hạn palace.

**T1**
- p.32–33 §2.1–2.5: five grades (Miếu, Vượng, Đắc, Bình hòa, Hãm). §2.10 "Sao sáng sủa tốt đẹp" = "Sao có đặc tính tốt, hay sao đã được an tại … miếu địa, vượng địa, đắc địa". T1 **merges** a star's intrinsic quality and its brightness into one label. That matters for any reading of T1's frequent "gặp nhiều sao sáng sủa tốt đẹp". DIFFERS from V1 (below), which keeps the two apart.
- p.35 (§3.5 Thái Dương): "Miếu, vượng địa gặp Tuần, Triệt án ngữ bị che lấp ánh sáng … Hãm địa gặp Tuần, Triệt án ngữ để tăng thêm vẻ sáng sủa". Tuần/Triệt **invert** brightness. ONLY-IN-T1 (see §4).
- p.35 (§3.4 entry before Thái Dương): "Miếu, vượng, đắc địa gặp Sát tinh: không đáng lo ngại". Brightness shields against malefics.

**V1** (p.18, own commentary)
- "Sao tốt làm miếu địa mới là thực cát, thực cát thì không hung dù gặp hung cũng chẳng sợ". With the converse: "Sao xấu ở miếu địa là hư hung … còn có thể biến hung thành cát". A four-way 虛/實 grid: good/bad nature × miếu/hãm. ONLY-IN-V1 as an explicit grid. It is close in spirit to W1-F's "陷 overrides 化吉", but the grid itself is V1's.
- V1 p.20 quotes the Quanshu line 「吉星入垣則為吉…」 in Vietnamese (dependent on WS1 l.132).

## 3. Tứ Hóa as a modifier

**W1/Qing**
- W1-I 29L c4: first step 「命主吉凶廟旺化吉化忌生尅」. 化吉 and 化忌 sit in the first-look list next to brightness, with no ordering among them.
- W1-I 30R c5–7: 「命星陷背加羊火化忌却得十干祿元來相守化吉亦為中等之命」. Here **化吉/祿** lifts a fallen, afflicted Mệnh to middle grade. Explicit rescue.
- W1-I 30L c6: 「又入格不化吉而化凶只以本命吉凶多寡而斷之」. If a formation carries 化凶 rather than 化吉, the formation is set aside and the reader counts natal 吉/凶. This is the explicit reconciliation rule for this case (see §7).
- W1-F 41L c7–9: 「科星陷於空劫羊陀之中」 → 苗而不秀. 「化祿陷于劫空…雖化祿無用」. A Hóa star placed with 空劫 or fallen loses effect.
- W1-F 40L c3: 「命化忌遇天空地劫羊陀等殺夾身命者…定主孤寒下格」. 化忌 combined with 夾 by malefics leads to a low grade.
- W1-F 42R c3: 紫府同宮 「甲生人化吉[挺/越]美」. 化吉 as strengthener.
- WS1 發微論 l.133: 「科權陷於凶鄉功名蹭蹬」.

**T1**
- p.32 §1.10: "Vị trí của Tứ Hóa trên 12 cung: Có được việc không? (Hóa Quyền ở cung Quan, Hóa Lộc ở cung Tài…)". A palace-fit test for each Hóa. ONLY-IN-T1 as a stated check.
- p.40 §3.24 Hóa Quyền: "Gặp nhiều sao tốt đẹp: làm cho tốt đẹp thêm. Gặp nhiều sao xấu xa: làm cho xấu xa thêm". Quyền amplifies whatever surrounds it.
- p.41 §3.25 Hóa Khoa: "Gặp sát tinh: vô hại". DIFFERS from W1-F 41L (科星陷於空劫羊陀 → 苗而不秀).
- p.41 §3.26 Hóa Kỵ: has its own đắc địa (Thìn, Tuất, Sửu, Mùi). It turns favourable with Nhật/Nguyệt at Sửu/Mùi and with Liêm/Tham at Tỵ/Hợi. Kỵ is treated as a star with brightness, not only as a modifier. NOT-ADDRESSED in the W1/Qing passages read.
- p.40 §3.23 Hóa Lộc: "Gặp Kiếp, Không, Thiên Không hay Hao: hao tán, suy bại". AGREES with W1-F 41L (化祿陷于劫空…無用).

**V1** — no general method statement on Tứ Hóa found in the passages read; p.17 lists the four by name (l.695). V1 p.19 Bát pháp uses "Khoa Quyền Lộc Quý" as the "tứ cát" in its thành/phá test (see §6).

## 4. 三方四正 / tam phương tứ chính: what counts

**W1/Qing**
- W1-F 39L c8–10 / WS1 l.536: 「第一先看福德再三細考遷移分對宮之體用定三合之源流」. Names 對宮 and 三合 as two separate relations: 對宮 for 體用, 三合 for 源流. No palace in it is 夾 or 六合.
- WS1 發微論 l.130–131: 「四正吉星定為貴，三方殺拱少為奇。對照兮詳凶詳吉，合照兮觀賤觀榮」. 對照 (opposite) and 合照 (trine) are named separately.
- W1-I 30L c10 to 31R c1: 「三方四正皆吉星為上格吉凶相半守照為中格純是惡殺為下格」. The compound term, with 守 (in palace) + 照 (projecting).
- W1-I 29L c5: 「三看遷移財帛官祿三方星辰刑沖尅破」. For Mệnh, "三方" here is listed as **Thiên Di + Tài + Quan**, so 對宮 is included under 三方 in this sentence. Inference: usage of 三方 is loose across passages.
- WS1 彀率 l.158: 「日月會不如合照」. 合照 is preferred to 會 for Nhật/Nguyệt. The sense of 會 here is unclear (no gloss).
- 夾 is treated as a separate relation: W1-F 40R c6–40L c5 / WS1 l.540–542 (夾貴夾祿 … 夾羊夾陀為乞丐). The 夾 gloss is limited by exceptions: 「羊陀空劫不並臨及三方遇權祿者亦不在夾敗論」 (40L c4–5). So 三方 can **override** a 夾 verdict. Explicit.
- 六合 (nhị hợp): NOT-ADDRESSED in any W1/Qing method passage read.

**T1**
- p.20 §9.4: "Muốn xem cung số, phải xem cả hai cung tam hợp chiếu của nó, cùng với một cung xung chiếu và một cung nhị hợp". T1 **adds nhị hợp (六合)**. ONLY-IN-T1. The worked example on the same page ("Xem cung Sửu … cung Tý (xung chiếu), cung Dậu, cung Mùi (tam hợp chiếu) và cung Tý (nhị hợp)") does not fit the standard opposite (Sửu–Mùi) or trine (Tỵ–Dậu). It is flagged as a print/extraction error, not emended.
- Giáp is used throughout (p.59 "giáp Tử, giáp Phủ"; p.112 "giáp Kình, giáp Đà"). T1 gives no general definition of it in the method chapter.
- T1 p.112 adds a precondition the Chinese line lacks: "Giáp Dương, giáp Đà vi khất điếu — Cung Mệnh xấu xa, tại giáp Kình, giáp Đà". DIFFERS from W1-F 40L's exception list.

**V1** (p.17–18, own commentary)
- Defines Bản phương / Hợp phương (tam hợp) / Lân phương (adjacent). "Triều" = good star projecting from tam hợp; "Xung" = bad star in the same position. Chiếu = opposite palace. Giáp = good stars in both adjacent palaces.
- p.17: "Về câu «Chính không bằng Chiếu, Chiếu không bằng Giáp» không thể áp dụng cho bất cứ sao nào". V1 quotes a precedence saying and **limits** it: Nhật/Nguyệt need Chiếu, Tả/Hữu need Giáp. The saying is NOT found in the W1/Qing passages read.
- p.18 Thập dụ: ten outcomes (bản phương, xung chiếu, tam hợp, lân phương each good or bad; all four good or bad). V1 counts lân phương (giáp) in the set of four. DIFFERS from WS1 l.536, which names only 對宮 and 三合.

## 5. Adverse exclusions (加殺 / 無殺 / 忌)

**W1/Qing.** Gloss formulae recur across the 骨髓賦註解. Each is scoped to the formation it glosses. None is stated as a general rule.
- 「依此斷如加殺不是」: W1-F 41L c5 (府相朝垣), 42R c1, c5, c7; 43R c3. The formation fails if 殺 is added.
- 「加殺劫空不合此格」: 43R c5. The adverse set is widened to 空劫.
- 「卯宮安命無殺次之加羊陀劫空不是」: 43R c7. Three grades in one gloss: base, 無殺 = 次之, 加殺 = 不是.
- 「無殺加平常之人」: 43R c10. Here 加 is unclear (maybe "加 [殺]"); flagged.
- 「殺謂四殺也」: W1-F 44L c5, gloss on 廉貞殺不加. This is the **only in-text definition of 殺 found**: 擎羊, 陀羅, 火星, 鈴星 (四殺). Scope: this verse. Applying it to every 加殺 is an inference.
- 「加殺平常」: 44L c5. A softer result than 不是 (the formation weakens rather than fails).
- 「加殺化忌」, 「加殺忌」, 「加殺劫空忌不…」: W1-F 44R; W1-G 47R–50L passim. 忌 is often listed alongside 殺 as a separate item.
- W1-I 30L c5: 「若居陷地又加殺化忌為下格之命不以入格而論也」. 陷 + 殺 + 忌 together cancel 入格 (above).
- W1-I 34R c4: 大限 「無擎羊陀羅火鈴空刼者主十年安靜」. The adverse set for hạn is 六殺 (羊陀火鈴空劫) plus 忌 (34R c5).
- Counter-statements that limit exclusions: W1-C 56R c3–4 「七殺破軍專依羊鈴之虐」 / gloss 「又會羊鈴守照有制反可」. For 殺破, the malefics can be **favourable**. W1-I 36L c2–4: 「七殺逢吉曜衆亦轉凶化吉不可一槩論凶」.

**T1**
- p.53: "Cung Mệnh có nhiều sao sáng sủa tốt đẹp hội hợp gặp nhiều Sát tinh hay Bại tinh xâm phạm, tuy cũng được hưởng phú qúy, nhưng thăng giáng thất thường". Malefics degrade the outcome; they do not cancel it.
- T1 names the Lục Sát (p.32 §1.11: "Kình, Đà, Hỏa, Linh, Không, Kiếp") and a separate class of Bại tinh (p.41 §3.27–3.29: Hao, Tang, Hổ, Khốc, Hư). The Bại tinh class is ONLY-IN-T1.
- p.250: "Sát tinh hay Bại tinh thường phủ tá cho Sát, Phá, Liêm, Tham". Malefics as **helpers** of the Sát–Phá–Liêm–Tham group. Compare W1-C 56R (七殺破軍專依羊鈴). This partly AGREES, but T1 extends it to Liêm/Tham and to Bại tinh.

**V1**
- p.19 Bát pháp: Thành/Phá — a star in bản phương meets, from tam hợp and xung chiếu, "tứ hung Hỏa Linh Dương Đà" → phá cách. Both tứ cát and tứ hung → "trong thành có phá". Neither → "chưa thành nhưng không bị phá, chờ xem hạn". V1's adverse set here is the **four** 殺 (Hỏa, Linh, Dương, Đà). That AGREES with W1-F 44L 「殺謂四殺也」. The Bát pháp scheme itself is ONLY-IN-V1 (not attributed to Toàn Thư in the text).
- p.117–118 quotes 女命骨髓賦 「三方四正嫌逢殺」 (V1 "Tam phương tứ chính hiềm phùng sát"). This depends on the Qing line WS1 l.635.

## 6. Strengthening / weakening clauses

**W1/Qing** (all in glosses, each scoped to its verse)
- Strengthening: 「或遇吉限尤美」 (W1-F 42R c1). 「三方吉化拱照尤美」 (43R c7). 「更三方吉拱」 (43R c5). 「更遇本宮吉多身命無敗」 (W1-F 43L, 府相朝垣). 「守照命宮更加吉曜亦富」 (W1-G 50R). 「更得化吉富貴」 (W1-G 51L). 「要有魁鉞左右祿權科主大富貴如無此吉星亦平常」 (W1-F 42R c7): a required companion set, with 平常 if it is missing.
- Weakening: 「加殺平常」 (44L c5); 「更遇惡限尤凶」 (W1-G 46R c4); 「縱吉多平常之論加殺最凶」 (W1-F 45L c5). Here even 吉多 does not lift this pairing, which is a counter to simple counting.
- Rescue clauses: 「若逢敗地[專]看扶持之曜大有奇功」 / gloss 「命在敗絕地…祿存化祿扶持反美」 (W1-C 55L c8–9). 「擎羊陀羅七殺逢紫微天相祿存三合拱照可解」 (W1-I 36L c3–4). 「若見殺星倒限最凶，福蔭臨之庶幾可解」 (WS1 準繩 l.117). 「蔭福臨不怕凶沖」 (WS1 彀率 l.158).

**T1**
- Uses "sáng sủa tốt đẹp" (good stars) vs "mờ ám xấu xa" (bad stars) "hội hợp" as the general strengthening/weakening device in almost every star entry. "Cứu giải" is the stated rescue concept (p.52 tuyệt địa: "rất cần phải có Chính diệu sáng sủa tốt đẹp tọa thủ hay Khoa, Quyền, Lộc hội hợp để cứu giải").
- p.52–53 adds a five-element test (Mệnh palace / chính diệu / bản mệnh sinh–khắc: "thuận lý, độ số gia tăng" vs "nghịch lý, độ số giảm thiểu"). The Chinese texts only point to 生剋制化 (W1-I 31L c4 「又看金木水火土生尅制化推詳」; WS1 準繩 l.119) without T1's ordered chain. The ordered chain is ONLY-IN-T1.

**V1**
- p.18 Cường nhược: "Nếu chủ mạnh thì khách theo chủ, nếu chủ yếu thì khách kéo chủ đi. Cát cường cát thắng, hung cường hung thắng". Strength decides which side wins. It does not say how strength is measured. ONLY-IN-V1.
- p.19 Cứu khí: bản phương with hung in the xung and tam hợp palaces is rescued by "Lộc Quí Quyền Khoa" and abandoned with "Hỏa Linh Dương Đà".

## 7. Reconciling contradictory passages (counting, 命好身好限好)

**Counting 吉 vs 凶**
- WS1 太微賦 l.28: 「諸星吉，逢凶也吉。諸星凶，逢凶也凶」. W1-C 56R c5: 「諸星吉逢凶也吉諸星凶逢吉也凶」. W1 gloss 56R c6: 「假如三方身命但吉多凶少則凶多吉少則凶仍看吉凶星得垣失陷與夫生尅制化以定禍福」. The transcriber records the second 凶 in 吉多凶少則凶 as printed (sense expects 吉). The gloss is explicit that counting over 三方+身命 is **not final**: the reader must still check 得垣/失陷 and 生剋制化.
- WS1 彀率 l.153: 「諸星吉多逢凶也吉，諸星惡多逢吉也凶」. The Qing 彀率 adds 多 and so makes the count explicit. No W1 counterpart of 彀率 was retrieved.
- W1-I 30L c6: when a formation carries 化凶, 「只以本命吉凶多寡而斷之」. Counting is the **fallback** when a formation is spoiled.
- W1-I 31R c1–10 (論格星數高下): two axes, 星 (upper/middle/lower) × 數 (upper/middle/lower), give nine named ranks. Rank 7 (星下數上) is explained 「以星雖凶而又入格合局故也」: formation compensates for bad stars. This is the text's own ranking. It is reported as given. Converting it to numbers is out of scope.
- Counter: W1-F 45L c5 「縱吉多平常之論」. For that pairing, many 吉 still give only 平常.
- T1 p.248: for hạn, "trong số những sao hội hợp nếu quá nửa tốt đẹp được coi ở hạn tốt". A **majority** rule, scoped to the hạn palace. ONLY-IN-T1 as an explicit threshold. No Chinese passage read gives "over half".

**命好身好限好**
- W1-F 40R c2–5 / WS1 l.539: 「命好身好限好到老榮昌」 / 「命衰身衰限衰終身乞丐」. The verse states only the two pure cases. The W1 gloss defines "好" as 長生帝旺之鄉 + 吉星廟旺 + 限 相生吉地. The mixed cases are NOT-ADDRESSED in the verse.
- T1 p.249–250 fills the mixed cases: "Mệnh tốt không bằng Thân tốt, Thân tốt không bằng hạn tốt". Mệnh governs youth, Thân later life. "Mệnh, Thân mờ ám, nhưng hạn rực rỡ cũng vẫn phát đạt". But "Mệnh, Thân thật rực rỡ, nhưng chẳng may gặp Hạn suy kém cũng đỡ lo ngại". ONLY-IN-T1.
- T1 p.53: Mệnh good / Thân bad → good youth, poor later life; the reverse → the reverse. AGREES with T1 p.249. No Chinese passage read assigns Mệnh to youth and Thân to later life.
- V1 p.64: quotes the verse, then "Mệnh là Thể mà Thân là dụng … Có thể mà vô dụng thì phát sớm tàn sớm". Mệnh/Thân as 體/用. DIFFERS from 骨髓賦, where 體用 belongs to **對宮** (「分對宮之體用」), not to Mệnh/Thân. V1 p.94: "Mệnh xấu nhưng nếu được một vận hay có thể trở nên oanh liệt mặc dầu chóng tàn". This partly AGREES with T1 p.250 on hạn rescuing a weak Mệnh, but V1 adds "chóng tàn".

## 8. Natal vs hạn precedence

- W1-I 33L c4–8 (論命先貧後富): a fall from a rich birth 「此等之命非命也却是限步逢凶大小二限及太歲相冲照又加凶殺守臨」. Reversals are attributed to **hạn**, not natal. The reverse case (34R c1–2): 「後因限步相扶星辰逢吉曜廟旺」.
- W1-F 39L c5–6 / WS1 l.534: 「或在惡限積百萬之金銀或在旺鄉遭連年之困苦」. Hạn quality and outcome need not align; natal 格局 is read first (the 骨髓賦 opening).
- WS1 準繩 l.121: 「身命得星為要，限度遇吉為榮」. Both are stated; neither is ranked.
- WS1 發微論 l.135: 「行限逢乎弱地未必為災，立命會在強宮必能降福」. A strong Mệnh outweighs a weak hạn. This is the clearest W1/Qing statement of natal precedence.
- W1-I 35R c6–9 (論二限太歲): read 大限, 小限 and 太歲 each alone, then in pairs, then 太歲 against the 限 and against 羊陀七殺. A stated **order of reading**, not a weighting. 「歲限俱凶則凶」.
- W1-I 35R c3–4: 「若歲限臨無吉星命中無故其年難過必死」. A hạn without 吉 is fatal only if the natal chart is also without support. Natal acts as a buffer (with 命中無故 read as "nothing in the natal chart to rescue"; that reading is an inference).
- W1-I 35L c6–8: 「凡太歲看三方對照星辰吉凶…太歲在命宮行者禍福尤緊」. 太歲 also uses 三方/對照, and is weightiest when it falls in the Mệnh.
- T1 p.249: "Mệnh, Thân tốt cũng không bằng Hạn tốt". Hạn ranks **above** natal. This DIFFERS from WS1 發微論 l.135. But T1 p.250 also says a strong Mệnh/Thân "có thể giải trừ khá nhiều sự chẳng lành" in a bad hạn. T1 p.249 "trước hết là cung Phúc Đức sau đến Mệnh, Thân": in hạn reading, Phúc Đức is looked at first.
- T1 p.249 §2.1: a good đại hạn absorbs a bad tiểu hạn; in a bad đại hạn, a good tiểu hạn is reduced. A hierarchy between hạn levels. ONLY-IN-T1 as stated (W1-I gives only the pairwise reading order).
- T1 p.251: "Mệnh rất mờ ám xấu xa, nhưng nếu cung nhập Hạn lại là cung Mệnh, cũng không đáng lo ngại (ngoại trừ … Không, Kiếp thủ Mệnh)". ONLY-IN-T1.
- V1 p.94: "Nói nhất mệnh nhị vận không có nghĩa là mệnh tốt rồi khỏi cần hạn nữa". Mệnh first, vận second, with vận necessary. V1 comments on a proverb and does not set a rule.
- 南北斗 timing: W1-I 35L c3–4 gives 北斗 → first five years / first half-year, 南斗 → last. T1 p.254 AGREES and adds "Trường hợp gặp Tuần, Triệt án ngữ, phải nhận định như Bắc Đẩu tinh" (ONLY-IN-T1).

## 9. Precedence among conditional branches (what to look at first)

The W1/Qing texts give **several different first-look sequences**, each in its own passage. They are listed side by side, not merged.

| Passage | Sequence as stated |
|---|---|
| 骨髓賦 opening (W1-F 39L c4; WS1 l.533) | 先明格局 → 次看惡星 (W1) / 眾星 (WS1) |
| 骨髓賦 (W1-F 39L c8–9; WS1 l.536) | 第一先看福德 → 再三細考遷移 → 對宮體用, 三合源流 |
| 譚星要論 (W1-I 29L c3–6; WS3 l.7–11) | Thân/Mệnh 祿馬 not in 空亡 (天空, 截空 most serious, 旬空 next) → 第一 命主 (W1) / 命宮 (WS3) → 次 身主 → 三 遷移財帛官祿 三方 → 四 福德 |
| 論男女命同異, male (W1-I 31L c6–8) | 身命 → 財帛官祿遷移 → 福德 → 田宅妻妾疾厄 → 父母妻子 |
| 論男女命同異, female (W1-I 32R c1–6) | 身命 → 福德 → 夫君 → 子媳財帛田宅; 正強 = 子媳夫君福德, 次強 = 田宅財帛 |
| 太微賦 例 (WS1 l.24) | 廟旺 → 生剋 |
| 論二限太歲 (W1-I 35R) | each 限 alone → pairs → 太歲 冲 |

- The 骨髓賦 (福德 first) and 譚星要論 (命主/命宮 first, 福德 fourth) **differ**. No passage reconciles them. Inference only: 骨髓賦 is stating a general principle; 譚星要論 a procedure.
- 譚星要論 also gives an explicit internal ranking of 空亡 kinds: 「天空截空最緊旬空次之」 (W1-I 29L c3). This is the only Chinese statement found on Tuần (旬空) vs Triệt (截空) weight. V1 p.57 says: "Tuần và Triệt trong Tử Vi đẩu số toàn thư không thấy có một lời giải đoán hay phú đoán nào cả". So V1 overlooks or discounts this line; the Quanshu does rank them, briefly.
- The W1 「次看惡星」 reading has a Vietnamese echo. V1 p.141 quotes Toàn Thư as "trước hết phải biết rõ cách cục rồi xem ác tính". This matches the Ming 惡星, not the Qing 眾星. That is consistent with V1 using a text of the Ming wording at this point (inference). It is not independent evidence.
- T1 p.31–32 §1.1–1.12, before reading the 12 palaces: thuận/nghịch lý of year–month–day–hour → tương sinh/khắc → hợp/phá → Bản Mệnh vs Cục → year vs Mệnh palace → Chính tinh Mệnh → Mệnh vs Thân → Phúc Đức → chính tinh of all palaces → Tứ Hóa → Lục Sát → vận hạn. A numbered list. T1 does not say whether the numbering is a precedence.
- T1 p.249: in hạn reading, "trước hết là cung Phúc Đức sau đến Mệnh, Thân". Phúc Đức first. This AGREES in direction with 骨髓賦 第一先看福德, but T1 scopes it to hạn.
- V1 p.18–19: Tứ yếu (cát hung → hư thực → chủ khách → cường nhược); "Xét vị trí xong rồi, điểm quan trọng thứ hai là … những sao bạn đi cặp với sao chủ" (p.20). Position first, then companions. V1 p.64: cường cung for men are Tài, Quan, Thiên Di after Thân/Mệnh; for women Phu, Phúc Đức, Tử Tức. This depends on 論男女命同異.

---

## 10. Comparison table

W1/Q = W1 + WS1/WS3 taken as one family (variants noted in §0.1). Labels: AGREE, DIFFER, ONLY-IN-X, NOT-ADDRESSED.

| Dimension | W1/Q | T1 | V1 (own commentary unless "quote") | Verdict |
|---|---|---|---|---|
| Definition of 正曜 / chính tinh | not listed in these passages | Tử Vi + Thiên Phủ groups (p.31) | used, not defined | ONLY-IN-T1 (definition) |
| Mệnh vô chính diệu | 夭折孤貧 (骨髓) vs 財官二宮有吉星拱照富貴 (W1-I 29L c10) (譚星) | needs Tuần/Triệt + Không, or bright chính diệu hội chiếu (p.53) | borrow xung chiếu as chủ (p.18) | DIFFER (three different rescue routes; W1/Q internally split) |
| Brightness polarity | 入廟為奇 失度為虛; 吉星入垣… | five grades; "sáng sủa" merges nature + position | thực/hư cát–hung grid | AGREE on polarity; DIFFER on the label (T1 merges, V1 separates) |
| Brightness vs formation | 陷 + 殺 + 忌 cancels 入格 | not stated as a formation rule | not stated | ONLY-IN-W1/Q |
| Brightness vs Hóa | 陷 化科 → 不為美; 化祿陷劫空 → 無用 | Khoa "gặp sát tinh vô hại"; Lộc gặp Không Kiếp → hao tán | not addressed | DIFFER on Khoa; AGREE on Lộc |
| Tứ Hóa palace fit | not stated | Quyền→Quan, Lộc→Tài "được việc" (p.32) | not addressed | ONLY-IN-T1 |
| Hóa Kỵ's own brightness | not addressed in passages read | đắc địa Tứ Mộ; good with Nhật/Nguyệt Sửu Mùi (p.41) | not addressed | ONLY-IN-T1 |
| 化吉 rescues a fallen Mệnh | explicit (中等之命, 30R) | Khoa/Quyền/Lộc cứu giải tuyệt địa (p.52) | Cứu khí via Lộc Quyền Khoa (p.19) | AGREE (direction) |
| 三方四正 membership | 對宮 + 三合; 三方 sometimes = 遷移財官 | tam hợp + xung chiếu + **nhị hợp** (p.20) | bản/hợp/xung + **lân phương** (p.18) | DIFFER (T1 adds 六合; V1 adds 夾/lân) |
| 夾 as a separate relation | yes, with exceptions overridden by 三方 | yes, adds "Mệnh xấu xa" precondition (p.112) | defined; Giáp > Chiếu > Chính saying, limited | AGREE that 夾 exists; DIFFER on its conditions |
| Definition of 殺 in 加殺 | 四殺 (one gloss, 44L) | Lục Sát + separate Bại tinh | tứ hung Hỏa Linh Dương Đà | AGREE on the four as the core; T1 widens |
| 加殺 effect | 不是 / 平常 / 最凶, graded per verse | degrades ("thăng giáng thất thường"), not cancels | phá cách / "trong thành có phá" | DIFFER in strength; W1/Q is verse-specific |
| Malefics helping 殺破 | 七殺破軍專依羊鈴 (有制反可) | Sát/Bại tinh phủ tá Sát Phá Liêm Tham | not addressed | AGREE in part (T1 broader) |
| Counting 吉/凶 | 諸星吉逢凶也吉…; gloss: count, then 得垣失陷 + 生剋 | "quá nửa tốt đẹp" for hạn | not stated | DIFFER (W1/Q counting not final; T1 majority threshold) |
| 命好身好限好 mixed cases | not addressed | Mệnh < Thân < Hạn; Mệnh = youth, Thân = later | Mệnh = 體, Thân = 用 | ONLY-IN-T1 / ONLY-IN-V1 (each fills the gap differently) |
| 體用 | 對宮之體用 | not addressed | Mệnh/Thân | DIFFER |
| Natal vs hạn | 立命會在強宮必能降福 (WS1:135); reversals blamed on 限 | Hạn tốt above Mệnh/Thân tốt (p.249) | mệnh first, vận needed (p.94) | DIFFER (W1/Q leans natal; T1 leans hạn) |
| Hạn levels | read 大限, 小限, 太歲 alone then together | đại hạn absorbs tiểu hạn (p.249) | not addressed | ONLY-IN-T1 (hierarchy) |
| 南北斗 timing in hạn | 北斗 first half, 南斗 second | AGREE + Tuần/Triệt → like Bắc Đẩu | listed as chapter title only | AGREE (T1 adds) |
| Tuần/Triệt | 天空截空最緊旬空次之 (譚星) | inverts brightness; rescues vô chính diệu | says Toàn Thư gives no ruling (p.57) | DIFFER (V1's claim conflicts with 譚星要論) |
| First look | 格局→惡/眾星; 福德→遷移; or 命主/命宮→身主→三方→福德 | 12-step pre-reading list; hạn: Phúc Đức → Mệnh, Thân | Tứ yếu sequence; position → companions | DIFFER (and W1/Q internally split) |
| 生剋制化 | named as a check (31L, 準繩, 太微賦) | ordered sinh–khắc chain (p.52–53, p.248) | Tinh Viên luận noted, without a procedure | AGREE it matters; ONLY-IN-T1 (procedure) |
| Numeric scoring | none | none (only "quá nửa") | none | NOT-ADDRESSED: no witness gives scores |

## 11. Notes for downstream use

1. Most W1/Q exclusion clauses (加殺不是, 無殺次之) are **gloss-scoped** to a single formation. Modelling them as one global "加殺 cancels" rule would go beyond the text. This bears on the INTERPRETATION_METHOD_AUDIT kind "source exclusion or qualifier not modelled".
2. The 星 × 數 nine-rank table (論格星數高下) is the only ordinal ranking in the sources. It is categorical, and the text does not say how to place a chart on either axis. That 數 means 五行/局 harmony is an inference.
3. Before any W1-only reading (命主 vs 命宮, 惡星 vs 眾星, 女命 為吉/為凶) is used, it needs human verification against the NAJ images. The W1 女命 clause and the WS3 女命 clause give opposite verdicts.
4. Not consulted for this file: DZ (a different work), W2, IZ3, W1-J (卷五 continuation). Any of these may hold further method statements.
