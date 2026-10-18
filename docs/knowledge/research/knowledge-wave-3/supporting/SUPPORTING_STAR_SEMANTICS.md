# Supporting-star semantics matrix

Data: [SUPPORTING_STAR_SEMANTICS.json](SUPPORTING_STAR_SEMANTICS.json). This is a research matrix, not an index. It does not build a 168-cell supporting-star index, and it does not add records to `KNOWLEDGE_RECORD_INDEX.json`.

**Witnesses.** W1 is the Ming print (NAJ 子060-0001). Its readings come from the wave-2 AI transcriptions and are **not human-verified**. WS1, WS2, WS3 and W2 belong to one Qing 全書 family, so they are not independent of each other. T1 is the separate Vietnamese Tân Biên profile, V1 is a dependent translation, H1 is the Hàm Số excerpt, and IZM is the modern iztro documentation and code. RT is the runtime, used for comparison only. Outcome statements are text claims, not facts about people.

**Witness scope.**
- Each placement entry carries a `witnessScope`:
  - `QUANSHU_MING_AND_QING` when the Ming print (AI) and the Qing family both state the rule;
  - `QING_WS2_ONLY` when only the Qing Wikisource 卷二 states it (one digital witness);
  - `MING_W1_AI_ONLY`;
  - `MING_NOT_TRANSCRIBED` when the Ming verse exists but was not read.
- Each relation carries a `witnessBasis`. `MING_W1_AI_ONLY` means every cited source is an AI reading of the Ming print.
- "全書" without qualification is used only where both editions support a claim.

**Checks.** Every excerpt in the JSON was checked by script against the cited line of its witness file, ignoring whitespace, and none failed. Every `DERIVED` statement is arithmetic from placement rules, not a source claim.

## 1. What is new compared with wave 2

1. **There is a 全書 placement chapter for supporting stars, and wave 2 did not apply it.** Its scope differs by star:
   - **Ming and Qing both (W1 K, AI; WS2):** 天空/地劫, 火鈴 start branches, 截路空亡, 旬中空亡, the 羊陀 rule, and the 天傷/天使 verse.
   - **Qing WS2 only:** 昌曲, 輔弼, 魁鉞, 天馬, the 祿存 stem list (the Ming text has one example, 癸), the fixed 天傷 = 奴僕 sentence, the 博士 ring, 天刑/天姚, 龍池/鳳閣, 台輔/封誥, 長生, 紅鸞/天喜. The Ming verses at frames 75 and 78 are untranscribed (HW3-B-01, HW3-B-03). The flowing-year stars (喪門 group, 斗君, 天德/月德) and the natal 解神 are Qing WS2 + Ming frame 79, read by Agent C (AI; `temporal/w1_juan3_f79_C.txt`).
   - Wave-2 statements that no 全書 rule exists for 天空/地劫, 火鈴, 昌曲, 魁鉞 and 旬空 are superseded (dossier §2 tables; collation §空; inventory §4). For 昌曲 and 魁鉞 the replacement evidence is Qing-only. The wave-2 files are not edited.
   - The natal placements checked give the runtime position, with these exceptions:
     - WS2 L52 prints the 丙丁 魁鉞 pair as 亥/戌 (see item 7);
     - the 長生 direction (WS2 男順女逆);
     - the unordered 辛 魁鉞 pair;
     - the flowing-year keyed stars (PROFILE_COMPATIBILITY).
2. **In the 全書 (Ming and Qing), 天空 is the hour-placed star, which the runtime calls Địa Không.**
   - The placement verse 天空地劫訣 places 天空 by birth hour from 亥, counting backward, with worked examples (W1 K:60–63, AI; WS2 L86–90).
   - The iztro doc gives the same verse but names the star 地空.
   - The W2 卷二 entry is headed 地空 but uses 天空 inside it.
   - No 全書 witness read places a year-based 天空.
   - So in the 全書 profile, 天空 = runtime Địa Không, not runtime Thiên Không (Thái Tuế + 1). This answers the identity half of wave-2 H-S3 at clause level, pending HW3-B-02. It does not map bare 空 or 空亡.
3. **Source attestation for runtime placements documented only against T1:**
   - 火星 start for 亥卯未 = 酉: Ming and Qing (W1 K:50; WS2 L74). The T1 text layer has 寅.
   - Triệt and Tuần: Ming and Qing (W1 K:71–76; WS2 L164–171).
   - 天魁/天鉞 for 庚 = 丑/未: **Qing WS2 L52 only**, plus the iztro doc. T1 is the outlier there.
4. **Same-work contradiction for 劫空夾命.** The 卷五 example 「命亥, 劫子, 空亥」 (H:18; WS3:620) contradicts the same book's placement example, under which 劫 at 子 puts 空 at 戌 (WS2 L90; K:62–63).
5. **Geometry tied to the placement rules (DERIVED):**
   - 左右同宮 only at 丑 (month 10) and 未 (month 4). The rule is from Qing WS2 L46 and equals T1 and the runtime. The Ming note (AI) matches only if its uncertain 十[?] is month 10 (HW3-B-05); the Qing note is garbled.
   - 左右夾命 only around 丑 (months 9, 11) and 未 (months 3, 5).
   - 魁鉞夾 only for 命 at 辰 (壬癸) or 戌 (丙丁), under the T1/iztro/runtime table and the Ming note F:30 (AI). Under WS2 as printed, only 辰.
   - 傷使夾 always flanks 遷移.
   - 劫空 can be opposite each other only on the 寅申 axis.
6. **Clause-level evidence against a blanket 空亡 alias.** One Ming note names 空亡 and then 地劫天空 separately (G:17, AI).
7. **WS2 L52 is probably corrupt for 丙丁.** It prints 猪狗 (亥/戌), an adjacent pair, where T1, the iztro doc and the runtime give 亥/酉, and where the Ming note F:30 presupposes a flank at 戌. It is recorded as printed and not emended (HW3-B-01).


## 2. Overview

| Record | Runtime name | Depth | Placement statements | Relation definitions | Placement rule differs from runtime in |
| --- | --- | --- | ---: | ---: | --- |
| 左輔 Tả Phụ | Tả Phù | full | 4 | 6 | none of the profiles cited |
| 右弼 Hữu Bật | Hữu Bật | full | 3 | 1 | none of the profiles cited |
| 文昌 Văn Xương | Văn Xương | full | 3 | 3 | none of the profiles cited |
| 文曲 Văn Khúc | Văn Khúc | full | 2 | 0 | none of the profiles cited |
| 天魁 Thiên Khôi | Thiên Khôi | full | 5 | 4 | differs in QING_QUANSHU, T1_TANBIEN |
| 天鉞 Thiên Việt | Thiên Việt | brief | 1 | 0 | none of the profiles cited |
| 祿存 Lộc Tồn | Lộc Tồn | full | 2 | 5 | none of the profiles cited |
| 天馬 Thiên Mã | Thiên Mã | full | 2 | 6 | none of the profiles cited |
| 擎羊 Kình Dương | Kình Dương | full | 2 | 2 | none of the profiles cited |
| 陀羅 Đà La | Đà La | full | 2 | 1 | none of the profiles cited |
| 火星 Hỏa Tinh | Hỏa Tinh | full | 5 | 3 | differs in T1_TANBIEN, IZTRO_MODERN |
| 鈴星 Linh Tinh | Linh Tinh | brief | 1 | 0 | none of the profiles cited |
| 地劫 Địa Kiếp | Địa Kiếp | full | 3 | 5 | none of the profiles cited |
| 天空 (全書) = 地空 (W2 heading, iztro, T1) Địa Không (runtime position) | Địa Không | full | 4 | 3 | none of the profiles cited |
| 天空 (T1/iztro year star) Thiên Không | Thiên Không | full | 3 | 2 | none of the profiles cited |
| 化祿 Hóa Lộc | Hóa Lộc | full | 1 | 2 | none of the profiles cited |
| 化權 Hóa Quyền | Hóa Quyền | brief | 1 | 1 | none of the profiles cited |
| 化科 Hóa Khoa | Hóa Khoa | brief | 1 | 2 | none of the profiles cited |
| 化忌 Hóa Kỵ | Hóa Kỵ | full | 1 | 2 | none of the profiles cited |
| 截路空亡 Triệt (Triệt Lộ Không Vong) | isTriet marker | full | 4 | 3 | none of the profiles cited |
| 旬中空亡 / 旬空 Tuần (Tuần Trung Không Vong) | isTuan marker; catalog "Tuần Không" | full | 3 | 1 | none of the profiles cited |
| 空亡 (class word) Không Vong (class) | — | operand | 0 | 4 | — |
| 天刑 Thiên Hình | Thiên Hình | brief | 1 | 2 | none of the profiles cited |
| 大耗 Đại Hao | Đại Hao | brief | 1 | 0 | none of the profiles cited |
| 小耗 Tiểu Hao | Tiểu Hao | brief | 1 | 0 | none of the profiles cited |
| 天傷 Thiên Thương | Thiên Thương | brief | 2 | 1 | none of the profiles cited |
| 天使 Thiên Sứ | Thiên Sứ | brief | 1 | 0 | none of the profiles cited |
| 龍池 Long Trì | Long Trì | brief | 1 | 0 | none of the profiles cited |
| 鳳閣 Phượng Các | Phượng Các | brief | 1 | 0 | none of the profiles cited |
| 華蓋 Hoa Cái | Hoa Cái | brief | 2 | 0 | none of the profiles cited |
| 劫殺 Kiếp Sát | Kiếp Sát | brief | 1 | 0 | none of the profiles cited |

## 3. Records

### 左輔 — Tả Phụ (`zuofu`)

**Aliases and collisions**

- 輔弼 (pair, element/rank line) — W1 w1_juan3_K.txt:141 (AI) 「輔弼二星屬土南北斗善佐帝令星」
- 左右 (pair short form in 卷五 headings and verses) — W1 w1_tongyuan_E.txt:168 (AI) 「左右夾命為貴格」; WS3:580 「左右夹命为贵格」
- Tả Phù = runtime spelling; Tả Phụ = T1 spelling (alias handled by PR #86 H-05, not repeated) — RT engine/tuviRules.mjs:158 「addGood(taPhu, "Tả Phù")」; T1 L336 (p.11) 「Tả Phụ: Bắt đầu từ cung Thìn」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | birth month: 辰 = month 1, count forward | same | WS2 L46 「左辅正月起于辰，顺逢生月是贵方」 |  |
| T1_TANBIEN | T1_TANBIEN | Thìn = tháng Giêng, thuận | same | T1 L336 (p.11) 「Bắt đầu từ cung Thìn kể là tháng Giêng, đếm theo chiều thuận」 |  |
| IZTRO_MODERN | IZTRO_MODERN | 辰上順正 | same | IZM fortune/modern-minor/review-context.txt:2502 「辰上順正尋左輔」 |  |
| MING_W1_AI | MING_NOT_TRANSCRIBED | verse located at 冊1 frame 75 but not transcribed | unknown | W1 w1_juan3_K.txt:14 (AI) 「安左輔右弼」 | HW3-B-01 |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 夾 (flank of 命) | 左輔 and 右弼 in the two palaces adjacent to 命; worked example 命丑, 左子, 右寅 | ATTESTED_EXAMPLE | INCLUDES_MING_W1_AI | DEFINED | W1 w1_tongyuan_E.txt:168 (AI) 「如安命在丑左輔在子右弼在寅宮九月十一月生者是也」; WS3:580 「四七十一月生者是也」 | DERIVED (from WS2 L46, Qing only; = T1 = runtime): 左+右 ≡ 辰+戌, so a flank exists only around 丑 (months 9, 11) or 未 (months 3, 5). The Ming month list fits; the Qing list fits only month 11. Wave 2 recorded the month-list variant; the 未 case is new here. |
| 同宮 | 左輔 and 右弼 in one palace | ATTESTED_EXAMPLE | INCLUDES_MING_W1_AI | DEFINED | W1 w1_tongyuan_E.txt:170 (AI) 「左右同宮披緋衣紫〔辰戌安命正月七月生者丑安命十[?]月生者未安命四月生者」; WS3:582 「辰戌宫安命，正月七月生者，丑宫安命。四月生者卯亥宫安命」 | DERIVED (from WS2 L46, Qing only; = T1 = runtime): 同宮 only at 丑 (month 10) and 未 (month 4). The Ming note (AI) reads 丑 十[?]月, 未 四月: it matches if the uncertain [?] adds nothing, i.e. month 10 (it could also hide 十一/十二; HW3-B-05). the Qing note joins 丑 to 四月 and loses 未/十月. The note's 辰戌 正月七月 cases are opposite-palace (照) cases, not 同宮. Agent A: combo_36. |
| 拱 / 夾 紫微 (輔弼拱主) | 紫微 in 命, 輔弼 in aspect; the note says flanking counts too | ATTESTED_GLOSS | MING_W1_AI_ONLY | DEFINED | W1 w1_dingju_C.txt:37 (AI) 「輔弼拱主〔紫微守命二星來拱是也夾之亦然〕」 |  |
| 同守 with 紫微 (君臣慶會) | 紫微 and 左右 together in 命 | ATTESTED_GLOSS | MING_W1_AI_ONLY | DEFINED | W1 w1_dingju_C.txt:37 (AI) 「君臣慶會〔紫微左右同守命是也」 |  |
| 單守 (alone in 命/身 without major star) | 左右 single in 命 with no major star: 離宗庶出; rescued if 三方 has 紫府相 | ATTESTED_GLOSS | MING_W1_AI_ONLY | DEFINED | W1 w1_tongyuan_E.txt:172 (AI) 「左右單守照命宮離宗庶出〔身命無正曜是也」 |  |
| 夾拱 財官 | 左右 flanking or aspecting 財帛/官祿 | ATTESTED_RULE | MING_W1_AI_ONLY | PARTIAL | W1 w1_tongyuan_E.txt:175 (AI) 「左右財宮兼夾拱衣祿豐盈」 | W1 prints 財宮; whether 官 is meant is not glossed. |

- **Host palace:** 命/身 (守); 遷移 counts as strong, 三方 weaker (E:169 note 在命宮遷移是也三方次之).
- **Brightness / strength:** No brightness table in any witness read (W1C, WQC, WS3, W2, T1, V1). No runtime mark. See BRIGHTNESS_PROVENANCE.
- **Modifier semantics:** Qing Q&A: 帝極主宰之星, blessings in every palace when in 身命 (WS1:381 「左辅帝极主宰之星，守身命诸宫降福」); T1: amplifier in both directions (good with good stars, worse with bad stars) (T1 L1253 (p.39) 「Gặp nhiều sao tốt đẹp: làm cho tốt đẹp thêm.」)
- **Adverse conditions:** 火忌冲破: wealth/rank does not last (WS1:381 「火忌冲破，虽富贵不久」); 左右 with 廉貞 and 擎羊: punishment, robbery (W1 w1_tongyuan_E.txt:173 (AI) 「左右貞羊遭刑盜」)
- **Exclusions:** 輔弼夾帝 cancels the 桃花犯主 (紫微 + 貪狼) verdict (W1 w1_dingju_C.txt:100 (AI) 「得輔弼夾帝貪狼受制則不拘此論」)
- **Major-star interactions:** 紫微 (拱主, 慶會, 夾帝); 紫府 (WS3:303 紫府得辅弼同垣); 貪狼 via 紫微 (C:100)
- **School variation:** Tứ Hóa host for 壬 化科: T1/iztro/runtime 左輔; Ming and Qing 全書 read 府 (天府). See TU_HOA_VARIANT_MATRIX.; Name spelling Tả Phù/Tả Phụ (PR #86 handled).
- **Unresolved:** Ming placement verse (frame 75) not transcribed (HW3-B-01).; 左右夾命 month list W1 九月十一月 vs WS3 四七十一月 (wave-2 inventory note).; 左右同宮 month list W1 vs WS3 (HW3-B-05).
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/SUPPORTING_STAR_INVENTORY.md §2 row 左輔, §4

### 右弼 — Hữu Bật (`youbi`)

**Aliases and collisions**

- 弼 alone in the 戊 四化 verse = 右弼 (左 is 輔) — W1 w1_juan3_K.txt:53 (AI) 「戊貪月弼機為主」; WS2 L80 「戊贪月弼机为主」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | birth month: 戌 = month 1, count backward | same | WS2 L46 「右弼正月宫寻戌」 | WS2 prints 逆至正月 where 生月 is expected; the explanatory note (same line) confirms 戌 then 酉 for month 2. |
| T1_TANBIEN | T1_TANBIEN | Tuất = tháng Giêng, nghịch | same | T1 L338 (p.11) 「Hữu Bật: Bắt đầu từ cung Tuất kể là tháng Giêng, đếm theo chiều nghịch」 |  |
| IZTRO_MODERN | IZTRO_MODERN | 戌上逆正 | same | IZM fortune/modern-minor/review-context.txt:2502 「戌上逆正右弼當」 |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 同宮 with 天相 (右弼天相) | 右弼 with 天相: blessing in all palaces except 丑未亥; 卯酉 weak | ATTESTED_GLOSS | MING_W1_AI_ONLY | DEFINED | W1 w1_tongyuan_E.txt:179 (AI) 「右弼天相福來臨〔諸宮降福丑未亥三官[?]不貴」 | Pair relations (夾, 同宮, 拱主, 單守) are recorded under 左輔. |

- **Host palace:** as 左輔; W2 prose prefers the four tombs.
- **Brightness / strength:** No table anywhere. W2 prose only: 居四墓尤佳 (W2:428).
- **Modifier semantics:** W2 prose position preference (W2:428 「居四墓尤佳」)
- **Adverse conditions:** 羊陀火忌冲破 → 下局 (WS1:385 「羊陀火忌冲破，下局断之」)
- **Major-star interactions:** 紫府 (WS1:385 紫府吉星同垣); 天相 (右弼天相)
- **School variation:** 戊 化科 host in every profile (no variant).
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/SUPPORTING_STAR_INVENTORY.md §2 row 右弼

### 文昌 — Văn Xương (`wenchang`)

**Aliases and collisions**

- 昌 / 昌曲 (pair) — WS3:424 「昌曲夹命最为奇」
- 文星 / Văn tinh is a set word (Xương, Khúc, Khôi, Việt in T1), not this star alone; runtime "Văn Tinh" is the T1 Lưu Niên Văn Tinh — T1 L1292 (p.41) 「Gặp Xương, Khúc, Khôi, Việt: kết hợp thành một bộ Văn tinh.」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | birth hour: 戌 = 子 hour, count backward | same | WS2 L38 「子时戌上起文昌，逆到生时是贵乡」 |  |
| T1_TANBIEN | T1_TANBIEN | Tuất = giờ Tý, nghịch | same | T1 L341 (p.11) 「Văn Xương: Bắt đầu từ cung Tuất kể là giờ Tý, đếm theo chiều nghịch」 |  |
| IZTRO_MODERN | IZTRO_MODERN | 戌上逆時 | same | IZM fortune/modern-minor/review-context.txt:2503 「戌上逆時覓文昌」 |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 夾 (昌曲夾命) | Xương and Khúc in the two palaces next to 命; example 命丑, 昌寅, 曲子 | ATTESTED_EXAMPLE | INCLUDES_MING_W1_AI | DEFINED | W1 w1_tongyuan_D.txt:166 (AI) 「昌曲夾命最為奇〔假若命在丑宮文昌在寅文曲在子是也」; WS3:424 「假若命在丑宫，文昌在寅，文曲在子是也」 | DERIVED: possible only for 命 丑/未 (wave-2 dossier §2); now grounded in the Qing placement verse (WS2 L38; the Ming verse at frame 75 is untranscribed) as well as T1. |
| 同宮 at 丑未 by 卯酉 hour | Xương and Khúc together at 丑/未, born 卯 or 酉 hour | ATTESTED_RULE | NO_MING | DEFINED | WS3:425 「昌曲临于丑未时逢卯酉」 | The verse itself encodes the hour placement (wave-2 dossier). |
| 巳亥 臨 | one of 昌曲 at 巳/亥 (they cannot be together or opposite there) | ATTESTED_RULE | NO_MING | PARTIAL | WS3:431 「昌曲廉贞于巳亥遭刑不善且虚夸」 | Which star stands at 巳/亥 is not stated (DERIVED impossibility of both). |

- **Host palace:** 命/身, 官祿 (W2 定文官 verse: 官祿之中喜有之).
- **Brightness / strength:** Contradictory across witnesses; runtime row untraced. See BRIGHTNESS_PROVENANCE (文昌).
- **Modifier semantics:** 文魁之宿, 司科甲 (W1 w1_juan3_K.txt:137 (AI) 「文昌屬金南北斗司科甲乃文魁之宿」)
- **Adverse conditions:** Xương in an unfavourable palace in a 限 with 羊陀火鈴忌 (W2:401 「限遇文昌不得地，更有羊陀火鈴忌」); T1: with sát tinh, Kỵ, Riêu (T1 L1243 (p.39) 「Gặp sát tinh, Kỵ, Riêu: dâm đãng, giảm thọ.」)
- **Major-star interactions:** 太陽/天梁/祿存 (陽梁昌祿, combo_08; wave-2 delta); 廉貞 at 巳亥 (WS3:431)
- **School variation:** Host of 丙 化科 and 辛 化忌 in every profile.; Nam/Bắc Đẩu labels differ between T1 and 全書 for 文曲 (wave-2 inventory).
- **Unresolved:** Runtime brightness row (H at 丑巳未, also 寅) matches no witness; see BRIGHTNESS_PROVENANCE.
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/SUPPORTING_STAR_DOSSIERS.md §文昌/文曲

### 文曲 — Văn Khúc (`wenqu`)

**Aliases and collisions**

- 二曲 = 文曲 + 武曲, not a doubled 文曲 — WS3:418 「二曲庙垣逢左右」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | birth hour: 辰 = 子 hour, count forward | same | WS2 L38 「文曲数从辰上起，顺到生时是本乡」 |  |
| IZTRO_MODERN | IZTRO_MODERN | 辰上順時 | same | IZM fortune/modern-minor/review-context.txt:2503 「辰上順時文曲位」 |  |

- **Host palace:** as 文昌 (pair relations are recorded under 文昌).
- **Brightness / strength:** Contradictory; runtime row untraced. See BRIGHTNESS_PROVENANCE (文曲).
- **Modifier semantics:** 主科甲星 (W1 w1_juan3_K.txt:140 (AI) 「文曲屬水北斗主科甲星」)
- **Major-star interactions:** 太陰 (combo_46 曲陰); 武曲 (二曲)
- **School variation:** Host of 己 化忌 and 辛 化科 in every profile; W1 己 glyph is 己/巳-ambiguous (row identity not affected).
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/SUPPORTING_STAR_DOSSIERS.md §文昌/文曲

### 天魁 — Thiên Khôi (`tiankui`)

**Aliases and collisions**

- 魁鉞 = 天乙貴人 (pair epithet) — W2:449 「魁鉞火，即天乙貴人」
- T1: Thiên Ất quý nhân — T1 L1247 (p.39) 「Còn được gọi là Thiên Ất qúy nhân.」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | birth-year stem, pair verse AS PRINTED: 甲戊庚 牛羊 丑未; 乙己 鼠猴 子申; 六辛 虎馬 寅午; 壬癸 兔蛇 卯巳; 丙丁 猪狗 亥戌. The verse names the pair of branches, not which branch is 魁. | differs for 丙丁 (printed 亥/戌; runtime 亥/酉); same pairs for the other stems; star-level assignment not stated | WS2 L52 「甲戊庚牛羊，乙己鼠猴乡，六辛逢虎马，壬癸免蛇藏，丙丁猪狗位」 | Recorded as printed. 狗 = 戌, so 丙丁 = 亥/戌, an adjacent pair. Probable Qing copy error (狗 for 雞 = 酉): the Ming 骨髓賦 note F:30 (AI) presupposes a 魁鉞 flank at 戌 for 丙丁, which requires 亥/酉, and T1 (L357), the iztro doc (IZM 2510) and the runtime all give 亥/酉. Not emended. WS2 also prints 免 for 兔. For four pairs the first-named animal matches the runtime 魁; for 辛 it does not, so verse order is not a star assignment. |
| T1_TANBIEN | T1_TANBIEN | Canh, Tân: Khôi Ngọ, Việt Dần; Bính, Đinh: Hợi, Dậu | differs for 庚 | T1 L356 (p.11) 「Canh, Tân Ngọ Dần」; T1 L357 (p.11) 「Bính, Đinh Hợi Dậu」 | T1 differs from the Qing WS2 verse, the iztro doc and the runtime for 庚; for 丙丁 it agrees with the runtime against WS2 as printed. |
| IZTRO_MODERN | IZTRO_MODERN | 甲戊庚 丑未 … 辛 午寅 … 丙丁 亥酉 | same | IZM fortune/modern-minor/review-context.txt:2506–2508 「甲戊庚之年丑未」; IZM fortune/modern-minor/review-context.txt:2510 「丙丁之年亥酉」 |  |
| RUNTIME | RUNTIME | khoiMap: 庚 → 丑, 辛 → 午 | n/a | RT engine/tuviRules.mjs:166 「addGood(khoiMap[canYearIndex], "Thiên Khôi")」 | NEW (Qing only): the runtime 庚 = 丑/未 choice, documented in docs/tuvi/TU_VI_SCHOOL_VARIANTS.md as lacking a unified source, is the reading of the one Qing witness WS2 L52 (and of the iztro doc); T1 is the variant. The Ming verse is untranscribed (HW3-B-01). |
| MING_W1_AI | MING_NOT_TRANSCRIBED | verse at 冊1 frame 75 not transcribed; W1-F commentary presupposes 丙丁 and 壬癸 at 辰戌 flanks | unknown | W1 w1_gusui_F.txt:30 (AI) 「假如丙丁壬癸生人在辰戌安命魁鉞加夾」 | HW3-B-01 |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 夾 (魁鉞夾命) | 魁 and 鉞 in the two palaces next to 命; example 命辰, 魁卯, 鉞巳 | ATTESTED_EXAMPLE | INCLUDES_MING_W1_AI | DEFINED | W1 w1_tongyuan_E.txt:159 (AI) 「魁鉞夾命為奇格〔如命安在辰宮魁在卯鉞在巳宮是也〕」; WS3:570 「如命安在辰宫，魁在卯，钺在巳宫是也」 | DERIVED: under the T1, iztro and runtime tables a flank exists only for 命 辰 (壬癸) or 戌 (丙丁); the Ming 骨髓賦 note (F:30, AI: 丙丁壬癸 … 辰戌) states these two cases. Under WS2 L52 as printed (丙丁 亥/戌) the 戌 case is impossible and only 辰 (壬癸) remains — one more sign that WS2 L52 is corrupt at 丙丁. |
| 坐貴向貴 (迭相坐拱) | one of 魁鉞 in 命, the other aspecting it | ATTESTED_GLOSS | INCLUDES_MING_W1_AI | PARTIAL | W1 w1_dingju_C.txt:39 (AI) 「坐貴向貴〔謂魁鉞在命迭相坐拱是也〕」; WS1:396 「若魁临命，钺守身，更迭相守」 | DERIVED (runtime table): an aspect pair exists for 甲戊庚 (丑未 opposite), 乙己 (子申 trine) and 辛 (寅午 trine); never for 丙丁 or 壬癸, whose pairs are flank pairs (under WS2 as printed 丙丁 is an adjacent pair, still no aspect). Under T1, 庚 is a trine pair instead of opposite. WS1 adds a 命/身 split reading. |
| 同行 | meaning not defined; 魁 and 鉞 never share a palace under any table read | ATTESTED_RULE | MING_W1_AI_ONLY | UNDEFINED | W1 w1_dingju_C.txt:106 (AI) 「魁鉞同行位居台輔」 | 同行 ≠ 同宮 (DERIVED impossibility). |
| 重逢 + 殺 | 魁鉞 doubled with 殺; 殺 glossed here as 羊鈴空劫 | ATTESTED_GLOSS | MING_W1_AI_ONLY | DEFINED | W1 w1_tongyuan_E.txt:162 (AI) 「魁鉞重逢殺湊痼疾烟霞〔殺乃羊鈴空劫〕」 | 重逢 (natal + 流?) not glossed; Agent C. |

- **Host palace:** 命/身 best, 三方 next (E:160 note 在命身最妙三方次之).
- **Brightness / strength:** No table in any witness; no runtime mark.
- **Modifier semantics:** 吉星 but not 正曜 (W1 w1_juan3_K.txt:142–143 (AI) 「亦是吉星但不入正曜」); 化科 likes 魁鉞 (W1 w1_juan3_K.txt:152 (AI) 「化科屬水喜會魁鉞」)
- **Adverse conditions:** T1: with Hỏa, Linh, Hình (T1 L1249 (p.39) 「Gặp Hỏa, Linh, Hình: gây tai họa khủng khiếp.」)
- **Major-star interactions:** 紫微 (W1-G:58 note 左右魁鉞); 武曲 (WS3:446 武曲魁钺居庙旺)
- **School variation:** 庚 placement (Qing WS2/iztro/runtime 丑未 vs T1 寅午; Ming unread).; 丙丁 placement (WS2 as printed 亥戌 vs T1/iztro/runtime 亥酉).
- **Unresolved:** Which of 寅/午 is 魁 for 辛 in the 全書 (verse unordered).; 丙丁 pair: WS2 L52 as printed 亥/戌 vs every other table 亥/酉 (HW3-B-01).; Ming 卷三 placement (HW3-B-01).
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/CODEX_ENGINEERING_HANDOFF.md H-S7

### 天鉞 — Thiên Việt (`tianyue`)

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| RUNTIME | RUNTIME | vietMap: 庚 → 未, 辛 → 寅 | n/a | RT engine/tuviRules.mjs:166 「addGood(vietMap[canYearIndex], "Thiên Việt")」 | Placement evidence as for 天魁. |

- **Host palace:** as 天魁.
- **Brightness / strength:** none anywhere.
- **School variation:** as 天魁

### 祿存 — Lộc Tồn (`lucun`)

**Aliases and collisions**

- 祿 alone = 祿存 or 化祿; one note widens 祿 explicitly — W1 w1_tongyuan_E.txt:195 (AI) 「祿存亦是祿」
- Song Lộc = Lộc Tồn + Hóa Lộc (V1 gloss; wave-2 inventory)

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY (Ming agrees on part: same (one stem only)) | year stem: 甲寅 乙卯 丙戊巳 丁己午 庚申 辛酉 壬亥 癸子 | same | WS2 L64 「甲生禄存在寅宫，乙生在卯丙戊巳，丁己禄存停午方，庚禄居申辛禄酉，壬禄在亥癸禄子。」 |  |
| MING_W1_AI | QUANSHU_MING_AND_QING | worked example 癸祿在子 only (the stem list itself is on frame 76R, not transcribed) | same (one stem only) | W1 w1_juan3_K.txt:46 (AI) 「祿前安擎羊祿後安陀羅假如癸祿」 |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 羊陀夾 (structural) | 擎羊 = 祿前, 陀羅 = 祿後, so 祿存 is always flanked by 羊陀 | ATTESTED_RULE | INCLUDES_MING_W1_AI | DEFINED | W1 w1_juan3_K.txt:46 (AI) 「祿前安擎羊祿後安陀羅」; WS2 L70 「前安擎羊禄后安陀罗」 |  |
| 夾敗 exception | 羊陀夾 is 夾敗, but not when 祿存 sits in 命 廟旺 with 吉星 | ATTESTED_RULE | MING_W1_AI_ONLY | DEFINED | W1 w1_shisi_A.txt:31–32 (AI) 「惟祿存在命庙旺兼有吉星而羊陀夾者亦吉」 | Because of the structural flank, every 羊陀夾命 chart has 祿存 in 命 (PR #86 checked combo_58). The exception therefore governs the whole class. |
| 祿馬交馳 (Ming/Qing: 同宮) | 祿存 and 天馬 in one palace | ATTESTED_GLOSS | INCLUDES_MING_W1_AI | DEFINED | W1 w1_dingju_C.txt:86 (AI) 「假如甲祿在寅而申子辰馬亦在寅遇此得地謂之祿馬交馳」; WS1:419 「如与禄存同宫，谓之禄马交驰，又曰折鞭马」 | T1 gives 交馳 to the opposite case and calls 同宮 Chiết Tiễn Mã (see 天馬). DERIVED: 祿存 and 天馬 meet (同宮 or 對) only on the 寅申 axis, in 甲 or 庚 years. |
| 雙祿 重逢 / 守命 | 祿存 + 化祿 together | SECTION_CONTEXT | INCLUDES_MING_W1_AI | PARTIAL | W1 w1_tongyuan_E.txt:184 (AI) 「雙祿重逢終身富貴」; WS3:594 「双禄重返终身富贵」 | Song Lộc gloss is V1; the 全書 lines sit in the 祿存 section without a gloss. |
| 沖破 | 祿 meets 沖破 | SECTION_CONTEXT | MING_W1_AI_ONLY | PARTIAL | W1 w1_tongyuan_E.txt:185 (AI) 「祿逢冲破吉也成凶」 | In 卷五 this line stands under the heading 祿存, which favours 祿存 for this occurrence; the 太微賦 occurrence stays unmapped (wave-2 TU_HOA F4). |

- **Host palace:** 財帛/田宅 (積玉堆金), 遷移 at 子午.
- **Brightness / strength:** 全書 generic statement 十二宮中皆入廟 (formally includes 4 impossible branches); W1C grades differ; runtime all M. See BRIGHTNESS_PROVENANCE.
- **Modifier semantics:** in 財宅 (W1 w1_tongyuan_E.txt:181 (AI) 「祿存守於財宅積玉堆金」)
- **Adverse conditions:** 空劫火鈴 沖照 → 下局 (W2:436 「怕空劫火鈴沖照則為下局」)
- **Exclusions:** 夾敗 exception above
- **Major-star interactions:** 紫府/日月/武曲 (W2:436); 天機 + 空劫 (W2 verse)
- **School variation:** T1 交馳 = xung chiếu; 全書 = 同宮.
- **Unresolved:** Whether 祿 in the 太微賦 line is 祿存 or 化祿.
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/SUPPORTING_STAR_DOSSIERS.md §祿存

### 天馬 — Thiên Mã (`tianma`)

**Aliases and collisions**

- 驛馬 when in 身命 — WS1:419 「如身命临之谓之驿马」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | year-branch triad: 寅午戌→申, 申子辰→寅, 巳酉丑→亥, 亥卯未→巳 | same | WS2 L58 「寅午戍人马居申，申子辰人马居寅，巳酉丑人马居亥，亥卯未人马居巳。」 | WS2 prints 戍 for 戌. |
| IZTRO_MODERN | IZTRO_MODERN | same verse | same | IZM fortune/modern-minor/review-context.txt:2518 「寅午戍年馬在申」 |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 與祿存同宮 | see 祿存: 全書 祿馬交驰 / 折鞭馬; T1 Chiết Tiễn Mã | ATTESTED_GLOSS | NO_MING | DEFINED | WS1:419 「又曰折鞭马」; T1 L1345 (p.42) 「Lộc Tồn đồng cung (Chiết Tiễn Mã」 |  |
| 與祿存對 (T1 Lộc Mã giao trì) | 祿存 opposite 天馬 | ATTESTED_GLOSS | NO_MING | DEFINED | T1 L1347 (p.42) 「Lộc Tồn xung chiếu (Lộc, Mã giao trì」 |  |
| named 同宮 compounds (扶轝/負尸/戰/雌雄/折足) | 紫府, 刑殺, 火星, 日月 同宮; 遇陀羅 | ATTESTED_GLOSS | NO_MING | DEFINED | WS1:419 「遇陀罗谓之折足马」 | T1 renames and widens several (Đà đồng cung hay xung chiếu = Chiết Túc Mã). |
| 遇空亡 (Ming: 截路空亡 正/傍) | 空亡 for 天馬 = 截路空亡 by year stem; 甲: 正 at 申, 傍空 at 酉 | ATTESTED_GLOSS | INCLUDES_MING_W1_AI | DEFINED | W1 w1_dingju_C.txt:76 (AI) 「假如甲生人正截路空亡在申傍空在酉」; W2:516 「極忌截路空亡」 | T1 instead reads Tuần/Triệt án ngữ (Tử Mã, T1 L1360). WS1:419 逢空亡 is unglossed. |
| 四生 妻宮 | 天馬 at 寅申巳亥 in 夫妻 (命 at a tomb branch) | ATTESTED_RULE | INCLUDES_MING_W1_AI | DEFINED | W1 w1_tongyuan_E.txt:192 (AI) 「天馬四生妻宮富貴還當封贈」; WS2 L60 「不然禄马交驰亦吉」 |  |
| 居絕死 / 居亥 | Qing: 居絕死 = 死馬; T1: tọa thủ tại Hợi = Cùng Đồ Mã | ATTESTED_GLOSS | NO_MING | PARTIAL | WS1:419 「居绝死谓之死马」; T1 L1358 (p.42) 「Tuyệt đồng cung hay tọa thủ tại Hợi (Cùng Đồ Mã」 | This T1 sentence is the only text basis for the runtime 亥 = H mark. |

- **Host palace:** 身命 (驛馬); 夫妻 (四生).
- **Brightness / strength:** W1C 寅 廟 only; T1 đắc Tỵ Dần; runtime adds 申 Đ (unsourced) and 亥 H (T1 prose only).
- **Modifier semantics:** 最喜會祿存 (W2:516 「最喜會祿存」)
- **Adverse conditions:** 殺羊火 + 截路空亡 → 勞苦 (W1 w1_tongyuan_E.txt:191 (AI) 「祿馬最喜交馳〔忌見殺羊火截路空亡主勞苦〕」)
- **Major-star interactions:** 紫府 (扶轝馬 / Phù Du Mã); 日月 (雌雄馬); 天梁 (W1-F note 天梁失陷而天馬同宮)
- **School variation:** 交馳 geometry (同宮 vs đối).; 空亡 identity for 天馬 (截路 vs Tuần/Triệt).
- **Unresolved:** WS1 逢空亡 unglossed.
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/SUPPORTING_STAR_DOSSIERS.md §天馬

### 擎羊 — Kình Dương (`qingyang`)

**Aliases and collisions**

- 化氣曰刑 — WS1:448 「羊化气曰刑」; W1 w1_juan3_K.txt:145 (AI) 「擎羊屬金北斗浮星化刑」
- 刑 = 擎羊 in 紫微居午無刑忌 (clause gloss) — WS3:299 「刑乃擎羊也」
- 羊刄 (Ming note) — W1 w1_shisi_B.txt:14 (AI) 「安命在午有羊刄」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QUANSHU_MING_AND_QING | 祿存 + 1 | same | WS2 L70 「前安擎羊禄后安陀罗」 |  |
| MING_W1_AI | QUANSHU_MING_AND_QING | 祿前 (祿存 + 1), with the 癸 example | same | W1 w1_juan3_K.txt:46 (AI) 「祿前安擎羊祿後安陀羅」 |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 羊陀夾 (夾敗) | one of the three 夾敗 pairs | ATTESTED_RULE | MING_W1_AI_ONLY | DEFINED | W1 w1_shisi_A.txt:30 (AI) 「論夾敗格者有三有劫空夾命有火鈴夾命有羊陀夾命」; W1 w1_tongyuan_H.txt:27 (AI) 「三夾是劫空火鈴羊陀是也」 | Structurally always around 祿存; see 祿存 exception. |
| 對守 酉 for 庚 (迭并) | 擎羊 at 酉 (庚 year) met again by 流羊 | ATTESTED_RULE | NO_MING | PARTIAL | WS3:546 「擎羊对守在酉宫岁迭羊陀庚命凶」 | Temporal component → Agent C. |

- **Host palace:** favourable at the four tombs; adverse 卯酉.
- **Brightness / strength:** Ming vs Qing hard conflict at 子/酉; W1V lists impossible branches (wave-2). No runtime mark.
- **Modifier semantics:** birth-year condition, not palace (WS1:440 「北方生人为福，四墓生人不忌」)
- **Adverse conditions:** 卯酉 (WS1:440 「居卯酉作祸兴殃」)
- **Exclusions:** 四墓生人不忌 (birth-year exclusion) (WS1:440 「四墓生人不忌」)
- **Major-star interactions:** 紫微 (無刑忌, WS3:299); 廉貞 (刑囚夾印, two glosses; wave-2); 巨門/火星 (combo_27)
- **School variation:** T1 groups Kình–Đà under one đắc list (辰戌丑未).
- **Unresolved:** 刑 in 刑囚夾印: 擎羊 flank vs 天刑 同臨 (wave-2 H-S2; Agent A).
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/SUPPORTING_STAR_DOSSIERS.md §擎羊/陀羅

### 陀羅 — Đà La (`tuoluo`)

**Aliases and collisions**

- 化氣曰忌 — collides with 化忌 — WS1:448 「陀化气曰忌」; W1 w1_juan3_K.txt:146 (AI) 「陀羅屬金北斗助星化忌」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QUANSHU_MING_AND_QING | 祿存 − 1 | same | WS2 L70 「前安擎羊禄后安陀罗」 |  |
| MING_W1_AI | QUANSHU_MING_AND_QING | 祿後 (祿存 − 1) | same | W1 w1_juan3_K.txt:46 (AI) 「祿後安陀羅」 |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 遇天馬 (折足馬) | 陀羅 with 天馬 | ATTESTED_GLOSS | NO_MING | DEFINED | WS1:419 「遇陀罗谓之折足马」 |  |

- **Host palace:** favourable for tomb-branch births.
- **Brightness / strength:** see wave-2 matrix; no runtime mark.
- **Modifier semantics:** birth-year condition (WS1:444 「辰戌丑未生人为福」)
- **Major-star interactions:** 貪狼 (風流綵杖, combo_29; Agent A)
- **Unresolved:** 忌 = 陀羅 or 化忌 per clause (wave-2 collation 忌).
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/OPERAND_TERMINOLOGY_COLLATION.md §忌

### 火星 — Hỏa Tinh (`huoxing`)

**Aliases and collisions**

- 火 alone can be a 納音 element, not the star (wave-2 inventory)

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| MING_W1_AI | QUANSHU_MING_AND_QING | start (= 子 hour) by year-branch triad: 寅午戌 丑, 申子辰 寅, 巳酉丑 卯, 亥卯未 酉; direction not stated | same (start) | W1 w1_juan3_K.txt:49–50 (AI) 「寅午戌人丑卯方　申子辰人寅戌場」; W1 w1_juan3_K.txt:50 (AI) 「亥卯未人酉戌房」 |  |
| QING_QUANSHU | QUANSHU_MING_AND_QING | same verse; direction not stated | same (start) | WS2 L74 「寅午戌人丑卯方，申子辰人寅戌扬，巳酉丑人卯戌位，亥卯未人酉戌房。」 |  |
| T1_TANBIEN | T1_TANBIEN | same starts except 亥卯未 printed 寅 (text layer); direction: dương nam/âm nữ Hỏa thuận, Linh nghịch; reversed otherwise | differs (亥卯未 start) | T1 L329 (p.11) 「Hợi, Mão, Mùi Dần Tuất」; T1 L312–313 (p.10) 「Hỏa Tinh: Bắt đầu từ một cung đã định trước, kể là giờ Tý, đếm theo chiều thuận」 | NEW: the runtime 亥卯未 = 酉 start, which wave 2 compared only with T1, is the Ming and Qing 全書 reading. T1 p.11 image check is HW-09. |
| IZTRO_MODERN | IZTRO_MODERN | same starts; worked example counts both 火 and 鈴 forward | same (start); direction differs | IZM fortune/modern-minor/review-context.txt:2527 「火星在寅宮起子時，鈴星在戌宮起子時，順數至卯時」 | Matches the "luôn đếm thuận" variant already listed in docs/tuvi/TU_VI_SCHOOL_VARIANTS.md. |
| RUNTIME | RUNTIME | starts = 全書; direction = T1 (isThuan) | n/a | RT engine/tuviRules.mjs:175 「let ht = fixChi(hoaStart + hour - 1), lt = fixChi(linhStart - hour + 1);」 |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 夾 (火鈴夾命, 敗局) | Hỏa and Linh flank 命; example 命寅, 火丑, 鈴卯 | ATTESTED_EXAMPLE | INCLUDES_MING_W1_AI | DEFINED | W1 w1_tongyuan_E.txt:151 (AI) 「火鈴夾命為敗局〔如命安寅宮火星在丑鈴星在卯」; WS3:560 「如命安寅申，火星在丑，铃星在卯」 | DERIVED: the example is the 子-hour case of 寅午戌人丑卯方 under the 全書 verse, independent of direction. 申 cannot be flanked by 丑/卯. |
| 同度 with 貪狼 (火貪) | 火星 with 貪狼 廟旺 in one palace | ATTESTED_RULE | NO_MING | DEFINED | W2:479 「惟貪狼廟旺同度」 | combo_13 (Agent A). |
| member of 四殺 (clause gloss) | 四殺 = 羊陀火鈴 in 卷五 notes | ATTESTED_GLOSS | NO_MING | DEFINED | WS3:302 「四杀羊陀火铃也」 |  |

- **Host palace:** —
- **Brightness / strength:** Palace tables vs W2 birth-year triads (wave-2 §B). No runtime mark.
- **Modifier semantics:** birth-year triads (W2:480 「寅午戌人宜，申子辰人陷災吝困頓」)
- **Major-star interactions:** 貪狼; 七殺 (WS1:343 遇火鈴則長其殺威)
- **School variation:** direction rule (T1/runtime vs iztro doc vs 全書 silent); 亥卯未 start (T1 text vs others)
- **Unresolved:** 全書 direction rule not stated anywhere read.
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/SUPPORTING_STAR_DOSSIERS.md §火星/鈴星

### 鈴星 — Linh Tinh (`lingxing`)

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | start 卯 for 寅午戌, else 戌 (same verse as 火星) | same (start) | WS2 L74 「寅午戌人丑卯方」 |  |

- **Host palace:** —
- **Brightness / strength:** W1V 鈴星 table departs from the triad pattern (wave-2). No runtime mark.
- **Modifier semantics:** birth-year triad (W2:485 「宜寅午戌人權貴」)
- **Major-star interactions:** 貪狼 (combo_14)
- **School variation:** as 火星

### 地劫 — Địa Kiếp (`dijie`)

**Aliases and collisions**

- 劫 / 劫空 / 空劫 (pair) — WS1:491 「问天空地劫所主若何」
- 劫殺之神 (epithet) — collides with the separate star 劫殺 / Kiếp Sát — W2:499 「地劫火，乃劫殺之神」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| MING_W1_AI | QUANSHU_MING_AND_QING | from 亥 = 子 hour, forward | same | W1 w1_juan3_K.txt:61 (AI) 「亥上起子順安劫」 |  |
| QING_QUANSHU | QUANSHU_MING_AND_QING | same, with worked examples | same | WS2 L88 「亥上起子顺安劫」; WS2 L90 「若丑时生者劫顺在子宫，空逆在戌宫」 |  |
| T1_TANBIEN | T1_TANBIEN | Hợi = giờ Tý, thuận | same | T1 L306–307 (p.10) 「Bắt đầu từ cung Hợi, kể là giờ Tý, đếm theo chiều thuận đến giờ sinh」 |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 劫空同宮 | 劫 and 空 in one palace: only 亥 (子 hour) and 巳 (午 hour) | ATTESTED_EXAMPLE | INCLUDES_MING_W1_AI | DEFINED | WS2 L90 「如子时生者劫空俱在亥宫」; W1 w1_juan3_K.txt:62 (AI) 「如子時生者劫空俱在亥宮」 |  |
| 劫空夾命 (敗局) | 劫 and 空 flank 命; example 命亥, 劫子, 空亥 (sic) | ATTESTED_EXAMPLE | INCLUDES_MING_W1_AI | PARTIAL | W1 w1_tongyuan_H.txt:18 (AI) 「劫空夾命為敗局〔如安命在亥宮劫在子宮空在亥宮」; WS3:620 「劫在子宫，空在亥宫是也」 | NEW: the same work's placement example (WS2 L90; W1 K:62–63) puts 空 at 戌 whenever 劫 is at 子, so the 卷五 example contradicts the 卷二/卷三 verse of the same book; wave 2 had this only as arithmetic against T1. Flank possible only for 命 亥/巳. |
| 生逢空 / 半天折翅 (Ming note = 劫空 both in 命) | Ming notes read the verse as 劫空 together in 命 (亥 for 子 hour, 巳 for 午 hour) | ATTESTED_GLOSS | MING_W1_AI_ONLY | DEFINED | W1 w1_gusui_G.txt:40 (AI) 「如命在亥子時生人命在巳午時生人是也」; W1 w1_shisi_B.txt:15 (AI) 「劫空俱在命」 | The G note's two cases are exactly the two 同宮 cases of the placement verse. WS1:576 reads 生逢天空; WS3:622 reads 生处劫空. Agent A: combo_31. |
| 三夾 member | 劫空 is one of the three 夾敗 pairs | ATTESTED_RULE | MING_W1_AI_ONLY | DEFINED | W1 w1_tongyuan_H.txt:27 (AI) 「三夾是劫空火鈴羊陀是也」 |  |
| 卯酉 劫空臨 (限) | "卯酉" undefined: palaces or hours | ATTESTED_RULE | NO_MING | UNDEFINED | W2:513 「極居卯酉劫空臨」 | DERIVED: under the hour rule 劫 and 空 are never both at 卯/酉; at 卯/酉 hours they stand on the 寅申 axis. The clause cannot be computed until 卯酉 is read. |

- **Host palace:** 命/身, 財帛/福德 (生來貧賤劫空臨財福之鄉).
- **Brightness / strength:** No 全書 table (卷五 劫空 heading has none). T1 đắc Dần Thân Tỵ Hợi for both. No runtime mark.
- **Adverse conditions:** 劫空 in 財福 (W1 w1_gusui_F.txt:58 (AI) 「生來貧賤劫空臨財福之鄉」)
- **Exclusions:** 四殺 does not include 劫空 in the 卷五 notes (they are named beside it) (WS3:302 「紫微卯酉劫空四杀多为脱俗之僧」)
- **Major-star interactions:** 紫微 卯酉 (僧道); 天機/天梁
- **School variation:** T1 Lục Sát includes Không/Kiếp; 全書 四殺 does not.
- **Unresolved:** 劫殺 referents (B4D06).
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/SUPPORTING_STAR_DOSSIERS.md §地空/天空 and 地劫

### 天空 (全書) = 地空 (W2 heading, iztro, T1) — Địa Không (runtime position) (`tiankong_hour`)

**Identity.** NEW, clause-level: the 全書 placement verse 天空地劫訣 (W1 K:60–63, AI; WS2 L86–90) places 天空 by birth hour from 亥, counting backward, with worked examples. That is exactly the runtime/T1 Địa Không position (tuviRules.mjs:163; T1 L308–309), and the iztro doc gives the same verse with the name 地空 (IZM 2504). No 全書 witness read places a separate 地空 or a year-based 天空. So, in the 全書 profile, 天空 = the hour star = runtime Địa Không, and is NOT runtime Thiên Không (Thái Tuế + 1). This supersedes the wave-2 statement "No 全書-family witness here gives a placement rule for 天空, 地劫 or 地空" (OPERAND_TERMINOLOGY_COLLATION.md §空; dossier §2), which was written before WS2 and the W1 卷三 transcription were read. It does not settle what every bare 空 or 空亡 means.

**Aliases and collisions**

- 地空 (W2 卷二 entry heading) with 天空 inside the same entry — W2:505 「地空」; W2:506 「限到天空而喪國」; W2:511 「天空入限破田莊」
- 地空亡 (iztro doc, same verse) — IZM fortune/modern-minor/review-context.txt:2504 「亥上子時順安劫，逆回便是地空亡。」
- 劫空 / 空劫 / 空 (short) — W1 w1_juan3_K.txt:62 (AI) 「劫空俱在亥宮」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| MING_W1_AI | QUANSHU_MING_AND_QING | from 亥 = 子 hour, backward | same as runtime Địa Không | W1 w1_juan3_K.txt:61 (AI) 「逆回便是天空鄉」; W1 w1_juan3_K.txt:62–63 (AI) 「若丑時生者劫順在子宮空逆在戌宮」 |  |
| QING_QUANSHU | QUANSHU_MING_AND_QING | same | same as runtime Địa Không | WS2 L88 「逆向便是天空乡」; WS2 L90 「空逆在戌宫」 | WS2 逆向 vs W1 逆回: wording variant, same rule. |
| T1_TANBIEN | T1_TANBIEN | Địa Không: Hợi = giờ Tý, nghịch | same | T1 L308–309 (p.10) 「Bắt đầu từ cung Hợi, kể là giờ Tý, đếm theo chiều nghịch」 |  |
| RUNTIME | RUNTIME | diaKhong = fixChi(12 - hour + 1) | n/a | RT engine/tuviRules.mjs:163 「let diaKhong = fixChi(12 - hour + 1)」 |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 限至天空 (both limits) | both 大限 and 小限 reach 天空 | ATTESTED_GLOSS | MING_W1_AI_ONLY | DEFINED | W1 w1_gusui_G.txt:44 (AI) 「大小二限俱逢天空是也」 | Temporal reading → Agent C. |
| 單值天空 in VCD 命 | 命 without a major star, 天空 alone, plus 殺/化忌 in 三合 | ATTESTED_GLOSS | MING_W1_AI_ONLY | DEFINED | W1 w1_gusui_G.txt:78 (AI) 「如命宮不見正星單值天空坐守」 | Adverse; relevant to combo_63 (Agent A). |
| 畏忌 (for 化科) beside 截路/旬空 | 天空 named as a third item beside 截路空亡 and 旬空 | ATTESTED_RULE | NO_MING | PARTIAL | W2:536 「但嫌截路空亡、旬空、亦畏忌天空」 | Within the 全書 only the hour star carries the name 天空, so the hour star is the likely referent (inference). |

- **Host palace:** 命 (adverse; 命坐地空定出家 W2:509).
- **Brightness / strength:** none in 全書; T1 Địa Không đắc Dần Thân Tỵ Hợi; no runtime mark.
- **Modifier semantics:** element 火 (paired with 地劫) (W1 w1_juan3_K.txt:148 (AI) 「天空地劫屬火」)
- **Adverse conditions:** 命坐地空 (W2:509 「命坐地空定出家」)
- **Major-star interactions:** 文昌/天相 rescue in the W2 verse
- **School variation:** Name: 全書 天空 vs W2/iztro/T1 地空 for the same placement.
- **Unresolved:** Whether V1 p.16 (全書 has Thiên Không + Địa Kiếp, lacks Địa Không) meant the hour star; if it meant the year star, the 全書 verse contradicts it.; W1 K:61 天空 needs a human check (HW3-B-02).
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/OPERAND_TERMINOLOGY_COLLATION.md §空 (superseded on the placement point); docs/knowledge/research/knowledge-wave-2/CODEX_ENGINEERING_HANDOFF.md H-S3

### 天空 (T1/iztro year star) — Thiên Không (`tiankong_year`)

**Identity.** A different star from the 全書 天空: placed by the birth-year branch + 1. Attested in T1 and the iztro doc; not in any 全書 witness read.

**Aliases and collisions**

- V1: also called Không Vong — V1 L2348 (p.54) 「Sao Thiên Không con có một tên khác là Không Vong.」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| T1_TANBIEN | T1_TANBIEN | Thái Tuế + 1 | same | T1 L525 (p.16) 「An Thiên Không ở cung đằng trước cung đã an Thái Tuế.」 |  |
| IZTRO_MODERN | IZTRO_MODERN | year branch + 1 | same | IZM fortune/modern-minor/review-context.txt:2572 「生年支順數的前一位就是。」 |  |
| RUNTIME | RUNTIME | thaiTuePos + 1 | n/a | RT engine/tuviRules.mjs:226 「addBad(fixChi(thaiTuePos + 1), "Thiên Không")」 | DERIVED: always in the same palace as the runtime Thiếu Dương (ring index 1). |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| Tam Không (T1) | Mệnh VCD with Tuần/Triệt án ngữ and Thiên Không + Địa Không hội hợp | ATTESTED_GLOSS | NO_MING | DEFINED | T1 L4445–4446 (p.119) 「Cung Mệnh vô Chính diệu, có Tuần, Triệt án ngữ và Thiên, Địa Không hội」; T1 L1761–1762 (p.53) 「Mệnh vô Chính diệu rất cần có Tuần, Triệt án ngữ và Thiên Không」 | Both stars are named; formulaV1 counts only Thiên Không (wave-2 combo_63 discrepancy, not new). |
| đồng cung with Đào / Hồng | Thiên Không with Đào Hoa or Hồng Loan in Mệnh | ATTESTED_RULE | NO_MING | DEFINED | T1 L1271 (p.40) 「Cung Mệnh có Không, Đào tọa thủ đồng cung」 |  |

- **Host palace:** Mệnh (T1).
- **Brightness / strength:** none (T1 §3.22 has no grade).
- **Adverse conditions:** Hóa Lộc meeting Kiếp, Không, Thiên Không (T1 L1280 (p.40) 「Gặp Kiếp, Không, Thiên Không hay Hao」)
- **School variation:** Absent from the Qing placement chapter (WS2 L5–219) and from the W1 卷三 sections transcribed.
- **Unresolved:** Origin of the year-based 天空 before T1/iztro: not found.

### 化祿 — Hóa Lộc (`hualu`)

**Aliases and collisions**

- 祿 alone (ambiguous with 祿存) — W1 w1_tongyuan_E.txt:195 (AI) 「科權祿合富貴雙全」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| ALL | see TU_HOA_VARIANT_MATRIX | attaches to the palace of the stem-listed host star; table in TU_HOA_VARIANT_MATRIX | same mechanism | W1 w1_juan3_K.txt:58 (AI) 「如甲生人廉貞化祿破軍化權武曲化科太陽化忌是也」; T1 L448–449 (p.14) 「Sinh năm Đinh Mão an Hóa Lộc ở cung đã an Thái Âm」 |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 科權祿夾 (夾貴) | 化科, 化權, 化祿 flank 命; example 命子, 祿亥, 權丑 | ATTESTED_EXAMPLE | MING_W1_AI_ONLY | DEFINED | W1 w1_tongyuan_H.txt:11 (AI) 「科權祿夾為貴格〔如命安在子宮祿在亥權在丑宮為夾」 |  |
| 喜見祿存 | Hóa Lộc likes meeting 祿存 (relation word 見 not defined further; 雙祿 lines under 祿存) | ATTESTED_RULE | MING_W1_AI_ONLY | PARTIAL | W1 w1_juan3_K.txt:149 (AI) 「化祿屬土喜見祿存」 |  |

- **Host palace:** 身命 and 官祿 best (WS1:423).
- **Brightness / strength:** No 全書 table; chart phrases only; runtime row untraced. See BRIGHTNESS_PROVENANCE.
- **Modifier semantics:** 福德之神 (W2:521 「化祿星土，為福德之神」)
- **Adverse conditions:** 化祿 useless at 子午申酉 (W1 w1_gusui_F.txt:70 (AI) 「子午申酉宮雖化祿無用」); 化祿 not to be stored in a tomb branch (WS1:593 「化禄还为好，休向墓中藏。」)
- **Major-star interactions:** 太陽 (活祿子午位遷移); 天同 (化祿為善 is a 化氣 word, not the stem Hóa; wave-2 lexical warning)
- **School variation:** Element: 全書 土; T1 Mộc đới Thổ (wave-2 TU_HOA E1).
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/TU_HOA_RESEARCH.md §E

### 化權 — Hóa Quyền (`huaquan`)

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| ALL | see TU_HOA_VARIANT_MATRIX | stem table | see TU_HOA_VARIANT_MATRIX (辛 T1 variant) |  |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 會 巨門/武曲 | Hóa Quyền likes meeting 巨門 or 武曲 | ATTESTED_RULE | MING_W1_AI_ONLY | PARTIAL | W1 w1_juan3_K.txt:149 (AI) 「化權屬木喜會巨門武曲」 |  |

- **Host palace:** 身命.
- **Brightness / strength:** none in 全書; runtime row untraced.
- **Major-star interactions:** 巨門; 武曲
- **School variation:** T1 辛 = Thiên Lương (text layer; HW-09).

### 化科 — Hóa Khoa (`huake`)

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| ALL | see TU_HOA_VARIANT_MATRIX | stem table | see TU_HOA_VARIANT_MATRIX (壬, 庚) |  |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 會 魁鉞 | Hóa Khoa likes 魁鉞 | ATTESTED_RULE | MING_W1_AI_ONLY | PARTIAL | W1 w1_juan3_K.txt:152 (AI) 「化科屬水喜會魁鉞」 |  |
| 嫌 截路/旬空/天空 | Hóa Khoa dislikes three kinds of 空 | ATTESTED_RULE | NO_MING | DEFINED | W2:536 「但嫌截路空亡、旬空、亦畏忌天空」 |  |

- **Host palace:** 身命.
- **Brightness / strength:** none in 全書; runtime row untraced.
- **School variation:** 壬 化科 = 天府 (全書) vs 左輔 (T1/iztro/RT); 庚 化科 = 天同 (W1 only).

### 化忌 — Hóa Kỵ (`huaji`)

**Aliases and collisions**

- 計都星 — W1 w1_juan3_K.txt:152 (AI) 「化忌屬水即計都星」
- 忌 alone = 化忌 or 陀羅 化氣 (clause-dependent) — WS1:448 「陀化气曰忌」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| ALL | see TU_HOA_VARIANT_MATRIX | stem table | see TU_HOA_VARIANT_MATRIX (庚 W1 天相) |  |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 夾敗 with 化忌 in 命 | 命 has 化忌 and is flanked by one of the three 敗 pairs | ATTESTED_RULE | MING_W1_AI_ONLY | DEFINED | W1 w1_shisi_A.txt:31 (AI) 「命嫌化忌又兼此三夾者為之夾敗」 |  |
| 同宮 with 權祿 + 羊火鈴空 | 忌 sharing a palace with 權/祿 plus 殺 | ATTESTED_RULE | NO_MING | PARTIAL | W2:546 「權祿與忌同宮又兼羊火鈴空作事進退」 |  |

- **Host palace:** —
- **Brightness / strength:** Conflicting witnesses; runtime all-H row conflicts with T1, V1 and the 全書 chart (卯 得地). See BRIGHTNESS_PROVENANCE.
- **Adverse conditions:** 日月 in a fallen palace with 化忌 (W2:546 「若日月陷地化忌，主大兇」)
- **Exclusions:** exceptions: 太陽 寅–午, 太陰 酉–子, 天同 戌 for 丁, 巨門 辰 for 辛, 廉貞 亥, 水命人 (W2:546 「若太陽在寅卯辰巳午化忌，太陰在酉戌亥子化忌為福論」); 忌星入廟反為佳 (W2:552 「忌星入廟反為佳」)
- **Major-star interactions:** 太陽/太陰 (exceptions); 巨門; 廉貞
- **School variation:** T1 đắc at the four tombs; V1 miếu Tý Hợi.
- **Unresolved:** 天同 戌 化忌 for 丁 and 巨門 辰 化忌 for 辛 are not computable from any stem table (wave-2 TU_HOA F6/F7).
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/TU_HOA_RESEARCH.md §E2

### 截路空亡 — Triệt (Triệt Lộ Không Vong) (`jielu`)

**Aliases and collisions**

- 截空 (WS3:7) — same referent not glossed — WS3:7 「天空截空最紧」
- 傍空 = the second branch of the pair (Ming note) — W1 w1_dingju_C.txt:76 (AI) 「傍空在酉」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| MING_W1_AI | QUANSHU_MING_AND_QING | year stem pairs: 甲己 申酉, 乙庚 午未, 丙辛 辰巳, 丁壬 寅卯, 戊癸 子丑 | same | W1 w1_juan3_K.txt:72–73 (AI) 「甲[己/巳]申酉宮　乙庚午未宮」 |  |
| QING_QUANSHU | QUANSHU_MING_AND_QING | same | same | WS2 L166 「甲己申酉宫，乙庚午未宫，丙辛辰巳宫，丁壬寅卯宫，戊癸子丑宫。」 |  |
| T1_TANBIEN | T1_TANBIEN | same pairs, placed between the two palaces | same | T1 L550 (p.17) 「Giáp Kỷ Thân - Dậu Đinh Nhâm Dần - Mão」 |  |
| RUNTIME | RUNTIME | trietMap marks both palaces equally | n/a | RT engine/tuviRules.mjs:263 「const trietMap = { 0: [9, 10]」 | NEW: the runtime Triệt table is attested as the 全書 截路空亡 verse; wave 2 had matched it only by placement against a commentary example. |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 正 / 傍 split | for 甲: 正截路空亡 at 申, 傍空 at 酉 | ATTESTED_GLOSS | MING_W1_AI_ONLY | PARTIAL | W1 w1_dingju_C.txt:76 (AI) 「假如甲生人正截路空亡在申傍空在酉」 | Only the 甲 case is given; for other stems the 正 member is not stated (the verse order would give 午 for 乙庚 and 辰 for 丙辛, but that is inference). |
| 天馬/祿 meeting 截路空亡 | adverse for 祿馬 | ATTESTED_RULE | NO_MING | DEFINED | WS3:601 「忌见杀羊火截路空亡」 |  |
| T1 án ngữ | Triệt "guards" both palaces of the pair; brightness reversal for 太陽 etc. | ATTESTED_RULE | NO_MING | DEFINED | T1 L1098 (p.35) 「Miếu, vượng địa gặp Tuần, Triệt án ngữ bị che lấp ánh sáng」 |  |

- **Host palace:** both palaces of the pair (runtime, T1).
- **Brightness / strength:** n/a
- **Major-star interactions:** 太陽/太陰 (T1 reversal rule)
- **School variation:** 正/傍 distinction (W1) vs equal marking (T1/runtime); wave-2 H-S4.
- **Unresolved:** Whether 截空 (WS3:7) = 截路空亡.
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/CODEX_ENGINEERING_HANDOFF.md H-S4

### 旬中空亡 / 旬空 — Tuần (Tuần Trung Không Vong) (`xunkong`)

**Aliases and collisions**

- 旬空 — WS3:7 「旬空次之」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| MING_W1_AI | QUANSHU_MING_AND_QING | by the decade (旬) of the year pillar: 甲子旬 戌亥 … 甲寅旬 子丑 | same | W1 w1_juan3_K.txt:75 (AI) 「甲子旬中空戌亥　甲戌旬中空申酉」 |  |
| QING_QUANSHU | QUANSHU_MING_AND_QING | same | same | WS2 L170 「甲子旬中空戌亥，甲寅旬中空子丑」 |  |
| RUNTIME | RUNTIME | two palaces before the decade start | n/a | RT engine/tuviRules.mjs:261 「boxes[fixChi(chiStartGiap - 1)].isTuan = true」 | NEW: the wave-2 gap "no 全書 placement text for 旬空" is closed by K:74–76 and WS2 L168–171. |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| rank among 空 | 旬空 second to 天空 and 截空 for 祿馬 | ATTESTED_RULE | NO_MING | DEFINED | WS3:7 「看身安命禄马不落空亡天空截空最紧，旬空次之。」 |  |

- **Host palace:** both palaces of the pair.
- **Brightness / strength:** n/a

### 空亡 (class word) — Không Vong (class) (`kongwang_class`)

**Identity.** Not a star. Per-clause mapping only.

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| class of 天空 / 截空 / 旬空 | WS3:7 lists three kinds under 空亡 | ATTESTED_RULE | NO_MING | DEFINED | WS3:7 「不落空亡天空截空最紧」 | That 天空 here is the hour star is an inference (the only placed 天空 in the 全書); no gloss. |
| 空亡 ≠ 地劫天空 in G:17 | the same note names 空亡 (of 祿馬) and then 地劫天空 separately | ATTESTED_GLOSS | MING_W1_AI_ONLY | DEFINED | W1 w1_gusui_G.txt:17 (AI) 「如祿馬臨敗絕空亡之地而太歲流年復會地劫天空」 | NEW clause-level evidence against a blanket 空亡 = 天空/地空 alias. |
| 馬遇空亡 = 截路空亡 | see 天馬 | ATTESTED_GLOSS | MING_W1_AI_ONLY | DEFINED | W1 w1_dingju_C.txt:76 (AI) 「正截路空亡在申」 |  |
| 命坐空亡 (生不逢時) | 命 sits in 空亡 and meets 廉貞; referent unglossed | ATTESTED_RULE | MING_W1_AI_ONLY | UNDEFINED | W1 w1_dingju_C.txt:52 (AI) 「生不逢時〔命坐空亡逢廉貞是也〕」 |  |

- **Host palace:** —
- **Brightness / strength:** —
- **Modifier semantics:** 五行 空: 金空則鳴, 火空則發 (elemental, not a star) (W1 w1_dingju_C.txt:88 (AI) 「金空則鳴火空則發」)
- **School variation:** V1 glosses 空亡 as Thiên Không + Tuần + Triệt (wave-2 collation).
- **Unresolved:** 命坐空亡 referent.
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/OPERAND_TERMINOLOGY_COLLATION.md §空亡

### 天刑 — Thiên Hình (`tianxing`)

**Aliases and collisions**

- 刑 (clause-dependent; 刑囚夾印 gloss uses 天刑) — WS1:835 「天刑廉贞同临身命主武勇之人」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | month: 酉 = month 1, forward | same | WS2 L109 「天刑星从酉上起正月顺至本生月便安之」 |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 同臨 with 廉貞 (刑囚夾印, 定貴局 gloss) | 天刑 and 廉貞 together in 身命 | ATTESTED_GLOSS | NO_MING | DEFINED | WS1:835 「刑囚夹印 天刑廉贞同临身命」 | The same print has an incompatible 羊貞夾 gloss (wave-2). Agent A: combo_48. |
| 太陽 遇天刑 | 太陽 with 天刑 → military | ATTESTED_RULE | NO_MING | PARTIAL | WS1:276 「遇天刑為武」 |  |

- **Host palace:** 身命.
- **Brightness / strength:** T1 đắc Dần Thân Mão Dậu; no 全書 table; no runtime mark.
- **Major-star interactions:** 廉貞; 太陽

### 大耗 — Đại Hao (`dahao`)

**Aliases and collisions**

- 天耗 in the WS2 博士 ring verse, at the 大耗 slot — WS2 L100 「天耗伏兵至宫府」

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | 博士 ring from 祿存, 10th; 陽男陰女 forward | same | WS2 L102 「阳男阴女顺推轮，阴男阳女逆流行」 |  |

- **Host palace:** —
- **Brightness / strength:** T1 đắc Dần Thân Mão Dậu (both Hao); no 全書 table.
- **Modifier semantics:** 退祖 (W1 w1_juan3_K.txt:155 (AI) 「大小耗屬火小耗錢財大耗退祖」)
- **Unresolved:** 耗 in combo_56 (B4D05).
- **Wave-2 reference:** docs/knowledge/research/knowledge-wave-2/OPERAND_TERMINOLOGY_COLLATION.md §耗

### 小耗 — Tiểu Hao (`xiaohao`)

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | 博士 ring, 4th | same | WS2 L100 「小耗将军及奏书」 |  |

- **Host palace:** —
- **Brightness / strength:** as 大耗

### 天傷 — Thiên Thương (`tianshang`)

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY (Ming agrees on part: same (verse only)) | always in 奴僕 | same | WS2 L96 「天伤安在奴仆宫，天使安在疾厄宫」 |  |
| MING_W1_AI | QUANSHU_MING_AND_QING | verse 命前六位是天傷 (the 奴僕 sentence continues on frame 77 L, not transcribed) | same (verse only) | W1 w1_juan3_K.txt:65 (AI) 「命前六位是天傷　命後六位天使當」 |  |

**Relationship operators**

| Relation | Definition | Basis | Witness basis | Clarity | Source | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 傷使夾 (of 身 or 歲限) | the palace between 天傷 and 天使 is 夾地; example 傷子, 使寅, 歲限丑 | ATTESTED_EXAMPLE | NO_MING | DEFINED | WS2 L96 「身与岁限夹在伤使中间，谓之加夹地」; WS3:107 「如天伤在子，天使在寅，岁限在丑宫，乃并夹也」 | DERIVED: 奴僕 = 命+5 and 疾厄 = 命+7 (branches), so they always flank 遷移 (命+6). Natally the 夾地 is always 遷移; a 限 entering 遷移 is 夾. Agent C. |

- **Host palace:** 奴僕 (fixed).
- **Brightness / strength:** —
- **School variation:** Âm nam/dương nữ swap is a variant in docs/tuvi/TU_VI_SCHOOL_VARIANTS.md; WS2 states no swap.

### 天使 — Thiên Sứ (`tianshi`)

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | always in 疾厄 | same | WS2 L96 「天使安在疾厄宫」 |  |

- **Host palace:** 疾厄 (fixed).
- **Brightness / strength:** —

### 龍池 — Long Trì (`longchi`)

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | year branch: 辰 = 子, forward | same | WS2 L120 「龙池子顺辰」 |  |

- **Host palace:** —
- **Brightness / strength:** —
- **School variation:** Used only in formulaV1 QUAN_THAN_AUX (combo_59).
- **Unresolved:** No 全書 meaning text read.

### 鳳閣 — Phượng Các (`fengge`)

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| QING_QUANSHU | QING_WS2_ONLY | year branch: 戌 = 子, backward | same | WS2 L120 「凤阁子戌逆」 |  |

- **Host palace:** —
- **Brightness / strength:** —

### 華蓋 — Hoa Cái (`huagai`)

**Identity.** Not placed in the Qing placement chapter (WS2 L5–219) nor in the W1 卷三 sections transcribed. 兩重華蓋 is a formation, not this star (wave-2).

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| IZTRO_MODERN | IZTRO_MODERN | year-branch triad: 申子辰 辰, 巳酉丑 丑, 寅午戌 戌, 亥卯未 未 | same | IZM fortune/modern-minor/review-context.txt:2595 「子辰申年在辰，丑巳酉年在丑」 |  |
| RUNTIME | RUNTIME | same | n/a | RT engine/tuviRules.mjs:208 「addGood(hoaCai, "Hoa Cái")」 |  |

- **Host palace:** —
- **Brightness / strength:** —
- **Unresolved:** combo_51 operand has no 全書 star.

### 劫殺 — Kiếp Sát (`jiesha`)

**Identity.** Keep apart from 地劫 (whose W2 epithet is 劫殺之神). Runtime/T1 natal star; the iztro doc has 劫煞 only as a flowing-year (將前) spirit.

**Placement inputs**

| Profile | Witness scope | Rule | vs runtime | Source | Note |
| --- | --- | --- | --- | --- | --- |
| RUNTIME | RUNTIME | year-branch triad: 寅午戌 亥, 申子辰 巳, 巳酉丑 寅, 亥卯未 申 | n/a | RT engine/tuviRules.mjs:244 「addBad(kiepSat, "Kiếp Sát")」 |  |

- **Host palace:** —
- **Brightness / strength:** —
- **Modifier semantics:** T1: like Địa Kiếp, "Địa Kiếp thứ hai" (T1 L1495 (p.46) 「gọi là Địa Kiếp thứ hai.」)
- **Unresolved:** WS1 擎羊逢劫殺 / 运限逢劫杀 referents (B4D06).
