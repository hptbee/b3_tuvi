# Operand terminology collation

Source-scoped collation of ambiguous operand terms (Checkpoint 2). Full data: [OPERAND_TERMINOLOGY_COLLATION.json](OPERAND_TERMINOLOGY_COLLATION.json).

**Rule.** A term is resolved only inside the witness and clause that gloss it. A generic word (殺, 空, 耗, 會) is not mapped to a runtime star ID without a gloss in the same source. Dispositions B4D05 and B4D06 stay open; observations are listed per term.

Cross-witness findings:
- W1 (Ming print, single-pass AI) shares the inline glosses of WS3/IZ3 卷五: 刑乃擎羊也, 四殺羊陀火鈴也 (x2), 凶殺即羊陀劫空, 殺乃羊鈴空劫. Witness variants and transcription caveats still need human verification; the agreement is one family.
- The same print glosses 刑囚夾印 two incompatible ways (羊貞夾 vs 天刑廉貞同臨).
- V1 p.16 claims 全書 lacks 地空 and 劫殺/Kiếp Sát. W2 (iztro) has a 地空 entry but quotes 天空 inside it.

## 吉星

Variants: 吉星, 吉曜, 善星, 迪吉星, 六夾 (as a 吉 group), Cát tinh, Tứ Cát

| Witness | Locator | Excerpt | Reading |
| --- | --- | --- | --- |
| W2 | derived-juan2.txt:85 (modern 提示 block) | 魁鉞天馬亦是吉星俱不入正曜 | Names 魁鉞天馬 as 吉星 outside the 18 正曜; layer is the modern tip block (KRB3-TERM-LAYERS), so not a classical roster. |
| WS1 | 卷一:409 (祿存 歌) | 此为迪吉星，亦可登仕路 | Calls 祿存 a 吉星; a predicate on one star, not a roster. |
| WS3 | 卷三:107 (論大限十年禍福) | 遇紫微天府天同太阳太阴昌曲禄存禄主吉星 | A list followed by 吉星; reading the list as apposition of 吉星 is INFERENCE (could also be list + further 吉星). |
| W1 | w1_tongyuan_H.txt:27 (= WS3:631) | 六夾是紫府左右昌曲魁鉞科權祿日月是也 | A roster of the six favourable flanks (六夾吉), not a definition of 吉星 as such. |
| DZ | 紫微斗數.txt:320-322 | 九吉星入廟例 紫、文、紅、貴、福、綠、印、壽、庫 | DZ's nine 吉星 belong to DZ's own star roster (天貴, 天印, 天壽, 天庫...). Not transferable to 全書. |
| V1 | p.16 (vtl.u.txt:697-698) | Tứ Cát (bốn sao tốt) là Lộc, Quí (gồm Khôi Việt), Quyền, Khoa. | V1 commentary names a Tứ Cát group; Lộc unresolved between Lộc Tồn and Hóa Lộc. |

Usage samples: 4 (generic 2, ambiguous 2).

**Conflicts**
- No two witnesses give the same roster: W2 tip block names 魁鉞天馬; WS3:107 lists 紫府同日月昌曲祿存祿主; W1/WS3 六夾 lists 紫府左右昌曲魁鉞科權祿日月; V1 Tứ Cát lists Lộc/Quý/Quyền/Khoa; DZ nine 吉星 are a different roster.

**Can conclude**
- Each witness uses 吉星/吉曜 as a generic class word; none of the 全書-family texts defines it once for the whole work.
- Particular clauses sometimes name their 吉 stars (e.g. 六夾), and only those clauses have a source-given operand.

**Cannot conclude**
- A universal 吉星 roster for 全書 (WS1/WS3/W2/W1) or for T1/V1.
- That the W2 提示 statement or DZ's 九吉星 define 全書 usage.

**Runtime mappings (observations)**
- formulaV1.mjs QUAN_THAN_AUX (line 11) → Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt, Long Trì, Phượng Các: No same-source gloss defines 吉星 with this set; Long Trì/Phượng Các do not appear in any 全書 吉 roster found.
- combinations.json (e.g. lines 1392, 1411: cát tinh trợ lực / hội chiếu) → free text, no star IDs: n/a (descriptive text)

**Dispositions:** B4D05: confirms the carried basis. The closest 全書-family rosters (WS3:107 list, 六夾) are tied to one clause each. No edition-bound glossary was found. Observation only.

## 四殺

Variants: 四殺, 四杀, 四煞 (DZ), 殺星, 惡殺, 凶殺, 殺, Tứ Sát, Lục Sát, sát tinh

| Witness | Locator | Excerpt | Reading |
| --- | --- | --- | --- |
| W1 | w1_tongyuan_D.txt:23 (= WS3:302, IZ3) | 紫微卯酉劫空四殺多為脫俗之僧〔四殺羊陀火鈴也〕 | Interlinear commentary: 四殺 = 擎羊, 陀羅, 火星, 鈴星. 劫空 is named next to 四殺, so it is outside the four. |
| W1 | w1_tongyuan_E.txt:64 (= WS3:484) | 廉貞四殺遭刑戮〔同羊陀火鈴是也 | The same four, glossed a second time in the same section. |
| WS1 | 卷一:247 (天機 Q&A) | 如遇四殺（羊陀火鈴）、劫空機梁沖破 | Parenthetical in the digital witness; its layer (original note or editor) is unverified. 劫空 is again listed separately. |
| W1 | w1_tongyuan_D.txt:170 (= WS3:428 凶杀即羊陀空劫) | 昌曲陷宮凶殺破虛譽之隆〔凶殺即羊陀劫空〕 | 凶殺 = 羊陀 + 劫空 in this clause. This roster differs from 四殺. |
| W1 | w1_tongyuan_E.txt:162 (= WS3:573) | 魁鉞重逢殺湊痼疾烟霞〔殺乃羊鈴空劫〕 | Bare 殺 = 羊, 鈴, 空, 劫 in this clause (no 陀/火). |
| V1 | p.16 (vtl.u.txt:699) | Tứ hung hay tứ sát (bốn sao hung) là Hoả, Linh, Dương, Đà. | Agrees with the W1/WS3 commentary. |
| V1 | p.65 (vtl.u.txt:2811) | Kiếp Không (nhị sát) | Kiếp/Không as a separate pair of sát. |
| T1 | p.62 (tb:2111-2112) | Liêm Trinh, Tứ Sát ... gặp Kình, Đà, Hỏa, Linh hội hợp | Tứ Sát = Kình Đà Hỏa Linh. |
| T1 | p.89 (tb:3255-3256) | Cự Môn, Tứ Sát hãm nhi hung / Cung Mệnh có Cự tọa thủ, gặp Kình, Đà, Hỏa, Linh | Tứ Sát = Kình Đà Hỏa Linh. |
| T1 | p.59 (tb:2000-2002) | nhược phùng Tứ Sát ... Nếu gặp Kình, Đà, Không, Kiếp hội hợp | In this line Tứ Sát is rendered as Kình Đà Không Kiếp. This contradicts p.62 and p.89 in the same book. |
| T1 | p.10 §8.6 (tb:299) | Bộ sao Lục sát (Kình Dương, Đa La, Địa Kiếp, Địa Không, Hỏa Tinh, Linh Tinh) | T1's own six-sát grouping includes Địa Không/Địa Kiếp. |

Usage samples: 5 (generic 3, ambiguous 2).

**Conflicts**
- T1 internal: Tứ Sát = Kình Đà Không Kiếp (p.59) vs Kình Đà Hỏa Linh (p.62, p.89).
- Within the W1/WS3 卷五 commentary, the 殺-group nouns have different rosters: 四殺 = 羊陀火鈴; 凶殺 = 羊陀劫空; 殺 = 羊鈴空劫.
- The runtime Cự Phùng Tứ Sát uses three groups including Không/Kiếp. The same-section 全書 commentary glosses 四殺 as 羊陀火鈴, and T1 p.89 renders this exact line as Kình Đà Hỏa Linh.

**Can conclude**
- In the 全書 卷五 / 論諸星同垣 commentary family (W1 = WS3/IZ3), 四殺 is glossed twice as 羊陀火鈴, and 劫空 is listed beside it, not inside it.
- V1 p.16 and T1 p.62/p.89 agree with that roster.

**Cannot conclude**
- That every 四殺 elsewhere in the work (e.g. W2 palace text, 骨髓賦) uses the same roster. The W2:580 wording (有此四殺 after a six-name list) is compatible with either reading (INFERENCE).
- Any roster for bare 殺 / 殺星 / 惡殺 / 凶殺 outside the clause that glosses it.
- Anything about 全書 from DZ 四煞.

**Runtime mappings (observations)**
- formulaV1.mjs SAT (line 10), used in grade 'absent' for thach_trung_an_ngoc and van_tinh_cung_menh → Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp, Hóa Kỵ: No witness gives this seven-member set. W1/WS3 glosses keep 四殺 (4) apart from 劫空 and 化忌.
- formulaV1.mjs cu_phung_tu_sat (lines 1054-1070), source = sprint-9c passage → (Kình\|Đà) AND (Linh\|Hỏa) AND (Không\|Kiếp): Contradicted for 巨門四殺 by the same-section gloss 四殺羊陀火鈴 (WS3:302/W1D:18) and by T1 p.89. Supported only by the T1 p.59 style of reading, which comes from a different line.
- rulesV2.json cu_phung_tu_sat (line 449) → Kình Dương, Đà La, Hỏa Tinh, Linh Tinh in tam phương: Roster matches W1/WS3 gloss and T1 p.89 (relation 'tam_phuong' is not in the gloss).

**Dispositions:** B4D05: new observation. The Ming print W1 itself carries the inline gloss 四殺羊陀火鈴也, twice. This was previously seen only in the iztro/Wikisource family, and W1 shares that commentary family, so it is not independent. It is still edition-bound evidence for the 卷五 clauses only. It does not supply a roster for 四殺 in W2 palace text (e.g. 四殺648). The disposition stays open.

## 空

Variants: 天空, 地空, 旬空, 截空, 截路空亡, 傍空, 命空/限空, 劫空/空劫, Thiên Không, Địa Không, Tuần, Triệt, Tam Không, Nhị Không

| Witness | Locator | Excerpt | Reading |
| --- | --- | --- | --- |
| WS3 | 卷三:7 (談星要論; = IZ3:49) | 看身安命禄马不落空亡天空截空最紧，旬空次之 | Under 空亡 it distinguishes three kinds: 天空, 截空, 旬空. |
| W1 | w1_dingju_C.txt:76 (冊1 frame 55R 太微賦註解) | 〔假如甲生人正截路空亡在申傍空在酉 | For 馬遇空亡, the W1 commentary takes 空亡 as 截路空亡 by year stem. For a 甲 year it puts the 正 (main) one in 申 and the 傍空 (side one) in 酉. |
| W2 | derived-juan2.txt:536 (化科) | 但嫌截路空亡、旬空、亦畏忌天空 | Three separate items: 截路空亡, 旬空, 天空. |
| W2 | derived-juan2.txt:506 (地空 entry) | 地空乃空亡之神 | Characterizes 地空 as the spirit of 空亡. The same entry cites 限到天空而喪國, and its 入限 verse (511) begins 天空入限. W2 thus uses 天空 inside the 地空 entry. |
| W2 | derived-juan2.txt:92 | 天空地劫屬火 | List layer pairs 天空 with 地劫, as WS1 does. |
| WS1 | 卷一:491 (heading) | 问天空地劫所主若何 | The Q&A names the pair 天空+地劫. Its verse calls them 劫空. 地空 is not named in WS1. |
| W1 | w1_tongyuan_H.txt:18 (= WS3:620) | 劫空夾命為敗局〔如安命在亥宮劫在子宮空在亥宮 | Worked example of 劫空 flanking. 空 is printed 亥 in both W1 and WS3, where geometry needs 戌. That is a shared-family printing problem. INFERENCE: the 亥-centred example would be natural for an hour-based pair placed either side of 亥, but no placement rule is given. |
| T1 | p.16 §8.36 (tb:524-526) | An Thiên Không ở cung đằng trước cung đã an Thái Tuế. | T1 defines Thiên Không as Thái Tuế + 1. |
| T1 | p.16 §8.37 (tb:527) | Bộ sao Nhị Không (Tuần Trung không vong (Tuần), Triệt Lộ không vong (Triệt)) | T1 Nhị Không = Tuần, Triệt. |
| V1 | p.16 (vtl.u.txt:668-679) | thấy có thêm nhiều sao khác không ghi trong Tử Vi đẩu số toàn thư ... Địa Không | V1 commentary claims 全書's roster has Thiên Không + Địa Kiếp and lacks Địa Không and Kiếp Sát, which Vietnamese tradition added. |
| V1 | p.54 (vtl.u.txt:2348) | Sao Thiên Không con có một tên khác là Không Vong. | V1: Thiên Không = Không Vong. |

Usage samples: 7 (named-star 5, ambiguous 1, generic 1).

**Conflicts**
- For the same verse, W2:509 says 命坐地空定出家 while V1 p.74 renders Mệnh toạ Thiên Không. Either the base texts differ (天空 vs 地空) or V1 normalized (INFERENCE).
- WS1 and the W2 list layer name 天空/地劫. W2's star prose has an entry headed 地空 but quotes 天空 inside it.
- V1 p.16 holds that Địa Không is not a 全書 star. The runtime and T1 place both Thiên Không (Thái Tuế+1) and Địa Không (hour).
- In DZ, 天空 is a ring name in DZ's own system, unrelated.

**Can conclude**
- The 全書 family distinguishes several 空 operands by name (天空, 截空/截路空亡, 旬空, 傍空), and some clauses list them side by side (WS3:7, W2:536).
- W1's own commentary on 馬遇空亡 reads that 空亡 as 截路空亡 by year stem, and separates 正 from 傍空.

**Cannot conclude**
- Whether 全書 天空 is the year-based Thiên Không of T1/runtime or the hour-based Địa Không. No 全書-family witness here gives a placement rule for 天空, 地劫 or 地空.
- That 劫空/空劫 in 全書 equals runtime Địa Không + Địa Kiếp.
- That bare 空 (命空, 限空, 金空則鳴...) names a star; W1C:82-83 uses it elementally.

**Runtime mappings (observations)**
- tuviRules.mjs:226 → Thiên Không = Thái Tuế + 1: T1 p.16 defines this. No 全書-family placement rule was found.
- tuviRules.mjs:163-164 → Địa Không / Địa Kiếp by hour from Hợi: T1 p.10 Lục sát. W2 has 地空/地劫 entries without placement. V1 p.16 denies Địa Không is in 全書.
- tuviRules.mjs:263-264 trietMap → Triệt marks both palaces of a pair equally (Giáp: Thân, Dậu): Pair matches W1C:71 (甲 申/酉). W1 distinguishes 正截路空亡 (申) from 傍空 (酉); the runtime does not.
- formulaV1.mjs khong_kiep_giap_menh (1176-1186); combinations.json 2099 → 劫空夾命 → Địa Không + Địa Kiếp split flanks: W1H:13/WS3:620 give 劫空夾命 with an example, but no gloss identifying 空 with the hour-based star.
- formulaV1.mjs menh_vcd_tam_khong (1287-1294); rulesV2.json 511 → Tuần/Triệt + Thiên Không (formulaV1); rulesV2 also counts Địa Không: Vietnamese Tam Không only (T1/V1); there is no 全書 equivalent. formulaV1 itself excludes Địa Không.

**Dispositions:** B4D06: new observation. The disputed pair is 天空/地空, not only 空亡/地空. WS1 and the W2 list layer pair 天空 with 地劫, W2's star prose heads the entry 地空 but quotes 天空, and V1 p.16 states that 全書 lacks 地空. So 空 in 劫空 has two possible referents even inside the 全書 family. B4D05: W1C:71 is an edition-bound gloss for one 空亡 clause. Neither disposition is resolved.

## 空亡

Variants: 空亡, 截路空亡, 傍空, 落空亡, Không Vong, Tuần Trung không vong, Triệt Lộ không vong

| Witness | Locator | Excerpt | Reading |
| --- | --- | --- | --- |
| WS3 | 卷三:7 | 不落空亡天空截空最紧，旬空次之 | 空亡 as a class covering 天空, 截空, 旬空. |
| W1 | w1_dingju_C.txt:76 | 馬遇空亡終身奔走〔假如甲生人正截路空亡在申傍空在酉 | In this clause 空亡 = 截路空亡 (+傍空). |
| W2 | derived-juan2.txt:506 | 地空乃空亡之神 | Attribute statement about 地空; not a statement that every 空亡 = 地空. |
| V1 | p.139 (vtl.u.txt:6151-6154; 形性賦 = WS1:77) | rơi vào đất Không Vong (Thiên Không – Tuần Triệt) | V1 glosses 空亡 as Thiên Không, Tuần and Triệt. |
| V1 | p.57 (vtl.u.txt:2459-2461) | Triệt tức là Triệt lộ không vong và Tuần tức là Tuần trung không vong | V1: Tuần and Triệt are kinds of không vong. |
| DZ | 紫微斗數.txt:1912 | 天虛星，又名無實。空亡孝服 | DZ attaches 空亡 to its 天虛; a different roster. |

Usage samples: 5 (ambiguous 4, named-star 1).

**Conflicts**
- W2:671 (the 疾厄 wording) has 空劫 and 劫殺空亡 in one sentence, and WS1:853 has 空亡 and 空劫 in one gloss. If 空亡 = 地空/天空 these would repeat (INFERENCE); this tells against a universal alias but does not prove a different referent.
- V1 (Thiên Không + Tuần + Triệt) vs W1C:71 (截路空亡 only for 馬遇空亡) vs W2:506 (地空 as 空亡之神).

**Can conclude**
- In 全書 texts, 空亡 is a class word with several named members (WS3:7). One W1 clause is glossed as 截路空亡.

**Cannot conclude**
- That 空亡 = 地空, or = Thiên Không, or = Tuần/Triệt for any clause other than W1C:71.
- The referent of 劫殺空亡 in W2:671 疾厄. W1's 卷二 palace text for 疾厄 is not transcribed in the available files.

**Runtime mappings (observations)**
- formulaV1.mjs ma_lac_khong_vong tan-bien (604-617) → Thiên Mã at Mệnh with Tuần OR Triệt: T1 19.3.8. The 全書 gloss W1C:71 supports Triệt (截路) only, for the related clause 馬遇空亡, and adds 傍空.
- formulaV1.mjs ma_lac_108s (619-626); combinations.json 953 formula_text → Địa Không/Địa Kiếp (formulaV1); 'Tuần Không, Triệt Không hoặc Địa Không' (combinations.json): None from a same-source gloss. W2:506 is an attribute of 地空, not a definition of 空亡.

**Dispositions:** B4D06: the exact Tật wording is W2:671 廉貞同加劫殺空亡, and it co-occurs with 空劫 in one sentence. That co-occurrence is the new collation point. W1's Tật leaf is not available here. Not resolved.

## 耗

Variants: 耗, 大耗, 小耗, 大小耗, 耗殺, 耗使, 破耗, 文耗, 四耗, Song Hao, Thiên Hao

| Witness | Locator | Excerpt | Reading |
| --- | --- | --- | --- |
| WS1 | 卷一:352 (破軍 Q&A) | 在天为杀气在数为耗星故化气曰耗 | 耗 is the 化氣 of 破軍. |
| W2 | derived-juan2.txt:80 | 破軍屬水北鬥化耗 | Same: 破軍 化耗. |
| W2 | derived-juan2.txt:103 | 大小耗屬火小耗錢財大耗退祖 | 大耗/小耗 listed inside the 博士 ring (lines 99-110). |
| WS1 | 卷一:501, 503 (天傷天使 Q&A) | 天伤乃上天虚耗之神 ... 限至大耗号天伤 | 天傷 = 虛耗之神. A limit reaching 大耗 is called 天傷. 大耗 is thus linked to 天傷 here. |
| V1 | p.55 (vtl.u.txt:2357) | Hạn chí Thiên Hao hiệu Thiên Thương | V1 renders the 大耗 of WS1:503 as Thiên Hao. |
| V1 | p.158 (vtl.u.txt:7007-7008) | Song Hao cư Mão Dậu ... (Đại tiểu hao ở Mão và Dậu | V1: Song Hao = Đại/Tiểu Hao. |
| T1 | p.10 (tb:289-290); p.41 §3.27 | Thanh Long, Tiểu Hao, Tướng Quân ... Đại Hao, Phục Binh | T1 places the Hao in the Lộc Tồn (Bác Sĩ) ring. |

Usage samples: 6 (ambiguous 4, named-star 1, generic 1).

**Conflicts**
- For WS1:41 文耗居寅卯, T1 p.123 and V1 p.158 read 'Song Hao' at Mão/Dậu. The operand differs (文耗 vs 雙耗) and so do the branches (寅卯 vs 卯酉). By WS1:352, 耗 alone can be 破軍, making 文耗 = 文曲+破軍 (INFERENCE).
- The 夫子絕糧 anecdote is attached to 天傷 (WS1:503, 582) and to 劫空 (W2:514 劫空二限 ... 夫子在陳也絕糧).
- 耗使 (WS1:427, 436; W2:528): reading it as 天傷(虛耗)+天使 rests on WS1:501, which is INFERENCE.

**Can conclude**
- In the 全書 family, 耗 has at least three referents: 破軍 (化氣), 大耗/小耗 (the 博士-ring list in W2), and 天傷 as 虛耗之神 with 大耗 at WS1:503.
- T1 and the runtime both put Đại/Tiểu Hao in the Lộc Tồn/Bác Sĩ ring, as in the W2 list.

**Cannot conclude**
- The referent of bare 耗, 耗殺, 四耗 or 文耗 in any clause without a gloss.
- That 雙耗 is a 全書 term. It does not occur in the 全書 witnesses searched; it occurs only in T1/V1 renderings.

**Runtime mappings (observations)**
- tuviRules.mjs:139-145 bsArray → Đại Hao/Tiểu Hao in the Bác Sĩ ring from Lộc Tồn: W2:103 list layer + T1 p.10, for the star identity only.
- rulesV2.json:482-483 (Chúng Thủy Triều Đông) → Đại Hao + Tiểu Hao same palace at Mão/Dậu: T1/V1 'Song Hao Mão Dậu' only. WS1:41 reads 文耗居寅卯. formulaV1 (1164-1172) already disables it with this limitation.

**Dispositions:** B4D05: new observation. The 耗 polysemy now has same-family glosses for each sense (破軍 化氣曰耗; 博士 ring 大小耗; 天傷 虛耗之神 / 限至大耗號天傷), and the T1/V1 Song Hao rendering of 文耗 is a cross-witness conflict. Generic 耗 stays unassigned.

## 劫殺

Variants: 劫殺, 劫杀, 地劫, 劫空, 空劫, 劫, Kiếp Sát, Địa Kiếp, Không Kiếp

| Witness | Locator | Excerpt | Reading |
| --- | --- | --- | --- |
| W2 | derived-juan2.txt:499 (地劫 entry) | 地劫火，乃劫殺之神 | Characterizes 地劫 as the spirit of 劫殺; an attribute, not a name equation. |
| T1 | p.46 §3.53 (tb:1492-1495) | Kiếp Sát ... có đặc tính như Địa Kiếp, thường gọi là Địa Kiếp thứ hai | T1 treats Kiếp Sát as a separate star resembling Địa Kiếp. |
| V1 | p.16 (vtl.u.txt:677-679) | không ghi trong Tử Vi đẩu số toàn thư ... Kiếp Sát | V1 says Kiếp Sát is not a 全書 star. |
| W1 | w1_tongyuan_H.txt:17-18 (= WS3:618-620) | 劫空 / 劫空夾命為敗局 | 劫空 is a heading and operand in the W1 print. The pair is named only as 劫 + 空. |

Usage samples: 5 (ambiguous 4, named-star 1).

**Conflicts**
- W2 links 劫殺 to 地劫 by attribute; T1 makes Kiếp Sát a separate star 'like Địa Kiếp'; V1 says Kiếp Sát is not in 全書.
- W2:671 has 空劫 and 劫殺 in the same sentence, so 劫殺 = 地劫 there would duplicate 劫 (INFERENCE).

**Can conclude**
- 全書 witnesses use both 劫殺 and 地劫/劫空. Only W2's star-prose layer connects them, and only by attribute.

**Cannot conclude**
- That 劫殺 = 地劫 or = runtime Kiếp Sát in any clause.

**Runtime mappings (observations)**
- tuviRules.mjs:243-244 → Kiếp Sát placed by year-branch triad: T1 §8.28 (placement) / §3.53. No runtime formation maps 劫殺 to it. V1 denies it is a 全書 star.
- formulaV1.mjs SAT; khong_kiep_giap_menh; menh_ly_phung_khong → 劫/劫空 → Địa Kiếp (+ Địa Không): No same-source gloss of 劫空 as the hour-based pair (see 空).

**Dispositions:** B4D06: confirms the next action. The W2 Tật wording is collated (671). The only same-source link is attributive (W2:499), and two Vietnamese witnesses disagree on whether Kiếp Sát belongs to 全書. Not resolved.

## 祿

Variants: 祿存, 化祿, 雙祿, 兩重, 明祿/暗祿, 天祿, 流祿, 活祿, 祿主, Lộc, Song Lộc

| Witness | Locator | Excerpt | Reading |
| --- | --- | --- | --- |
| WS1 | 卷一:859 (定貧賤局 兩重華蓋) | 两重华盖 谓禄存化禄坐命遇空劫是也 | 兩重 (double) = 祿存 + 化祿 in this gloss. W1C:50 has the same. |
| W1 | w1_shisi_A.txt:67-68 (= B:58-59) | 論暗祿格祿存逢祿主三合照命是也俱在命宮尤妙為明祿暗祿格 | Defines 暗祿格 as 祿存 meeting 祿主 by 三合. 祿主 is left unglossed. |
| W1 | w1_shisi_A.txt:13 (= B:7, commentary) | 〔生人命在卯天机化祿此為明祿暗祿也 | The commentary fragment (its start is on the prior frame) ties a 化祿 case to 明祿暗祿. |
| WS1 | 卷一:423 | 禄为福德之神 | Says 化祿 is 福德之神 (Q&A heading 化祿). |
| V1 | p.47 (vtl.u.txt:2033-2038) | Song lộc trùng phùng ... (Thân Mệnh có Lộc Tồn thêm Hoá Lộc | V1: 雙祿 = Lộc Tồn + Hóa Lộc. |
| T1 | p.107 (tb:3976-3977) | Song Lộc thủ Mệnh ... Cung Mệnh có Lộc Tồn và Hóa Lộc tọa thủ đồng cung | T1: same, same palace. |
| DZ | 紫微斗數.txt:1614 | 天祿主祿 | DZ 天祿 is a named star of DZ's roster. |

Usage samples: 5 (ambiguous 5).

**Conflicts**
- The 呂后 anecdote is 雙祿守命 in WS3/W1 卷五 but 兩重天祿天馬 in WS1 骨髓賦, so 天祿 in the 全書 骨髓賦 overlaps with 雙祿 (INFERENCE). In DZ, 天祿 is a separate named star.

**Can conclude**
- Bare 祿 is polysemous in all witnesses. Same-family glosses support 兩重 (and, by T1/V1, 雙祿) = 祿存 + 化祿.
- T1 additionally requires 同宮 for Song Lộc thủ Mệnh.

**Cannot conclude**
- Whether bare 祿 in 科權祿, 武祿, 祿主 or 天祿 is 祿存, 化祿 or either.
- Any 全書 sense of 流祿 or 活祿 beyond context (not glossed).

**Runtime mappings (observations)**
- formulaV1.mjs LOC (line 9) used with any:true / splitPalaces → Hóa Lộc OR Lộc Tồn: Generic OR is not a source gloss. 雙祿 = both is supported (WS1:859 兩重; T1/V1).
- formulaV1.mjs song_loc_trieu_vien (412-422) → one Lộc each in Tài and Quan, neither at Mệnh: Modern 108s only; marked MODERN_VARIANT.

**Dispositions:** Outside B4D05/B4D06 scope. Lộc ambiguity is already registered in TERMINOLOGY_STANDARD; the 兩重 = 祿存化祿 gloss is the added observation.

## 刑

Variants: 刑, 天刑, 擎羊 as 刑, 刑忌, 刑囚, 刑殺, Hình, Thiên Hình

| Witness | Locator | Excerpt | Reading |
| --- | --- | --- | --- |
| WS1 | 卷一:448 (羊陀二星總論) | 羊化气曰刑，陀化气曰忌 | 刑 is the 化氣 of 擎羊. |
| W2 | derived-juan2.txt:88 | 擎羊屬金北鬥浮星化刑 | Same. |
| W1 | w1_tongyuan_D.txt:18 (= WS3:299, IZ3:249) | 紫微居午無刑忌甲丁己命至公卿〔加刑忌平常刑乃擎羊也〕 | The print's own commentary glosses this line's 刑 as 擎羊. 忌 is not glossed. |
| W1 | w1_dingju_C.txt:110-111 (太微賦註解) | 刑囚夾印刑杖惟司〔假如身命有天相却被羊貞夾之 | 刑囚夾印 = 天相 flanked by 擎羊 and 廉貞. |
| W1 | w1_dingju_C.txt:42 (定貴局; = WS1:835) | 刑囚夾印〔天刑廉貞同臨身命主武勇之人〕 | The same formation name is glossed as 天刑 with 廉貞 in the same palace (同臨), rated as noble. |
| T1 | p.231 §19.2.18 (tb:8527-8528) | Hình là tên riêng của Kình Dương, cũng như Tù là tên riêng của Liêm Trinh | T1: in 刑囚夾印, Hình = Kình. |
| T1 | p.56 (tb:1902-1903) | không bị Kình (Hình), Đà (Kỵ) xâm phạm | T1 reads 無刑忌 as Kình and Đà. |
| V1 | p.23 (vtl.u.txt:983-984) | không gặp sao Thiên Hình Ho á Kị | V1 reads the same 無刑忌 as Thiên Hình and Hóa Kỵ. |
| V1 | p.51 (vtl.u.txt:2204) | Hoá khí của Kình Dương là Hình, hoá khí của Đà La là Kị. | V1 translates WS1:448 faithfully. |
| V1 | p.158 (vtl.u.txt:7024) | nếu gặp Hình (Kình Dương) Kị | V1 also glosses Hình as Kình Dương. |
| V1 | p.142 (vtl.u.txt:6305-6306) | Hình tù hiệp ấn (Thiên Tướng thủ Mệnh Thân, có Thiên Hình Liêm Trinh hội hiệp | V1 follows the 定貴局 gloss: Thiên Hình. |
| V1 | p.158 (vtl.u.txt:7020-7022) | Hình tù hiệp Aán ... gặp Liêm Trinh, Kình Dương hội hiệp | V1 follows the 太微賦 gloss: Kình. |
| DZ | 紫微斗數.txt:194, 234 | 天刑在酉順行 / 從酉上起…至本人生月安天刑 | DZ named star 天刑 placed by month from 酉; DZ roster. |

Usage samples: 5 (named-star 3, ambiguous 2).

**Conflicts**
- W1 internal (one Ming print): 刑囚夾印 is glossed as 羊貞夾之 (太微賦註解) and as 天刑廉貞同臨 (定貴局). The two glosses differ in the star (擎羊/天刑), the relation (flank/same palace) and the valence (刑杖 vs 武勇). WS1 carries the 定貴局 version.
- T1 p.56 (Kình/Đà) vs V1 p.23 (Thiên Hình/Hóa Kỵ) on the same 骨髓賦/卷五 line. The 全書 commentary on that line (W1D:13 = WS3:299) says 刑乃擎羊也, which supports T1 for 刑.
- T1 internal: Hình = Kình (p.56, p.231), but Hình is listed beside Kình at p.185.
- V1 internal: Hình = Thiên Hình (p.23, p.142) and Hình = Kình (p.51, p.158). The task's premise that V1 reads Hình = Thiên Hình holds only for some loci.
- Witness variant in the same family: W1D:59 天相廉貞擎羊夾 vs WS3:337/IZ3:284 天相廉貞擎羊來 (W1 is a single-pass AI read; needs verification).

**Can conclude**
- For 紫微居午無刑忌, the 全書 commentary in both the W1 print and WS3/IZ3 glosses 刑 = 擎羊. This is same-source support for T1 p.56's Kình (Hình) and against V1 p.23's Thiên Hình.
- 全書 also uses 天刑 explicitly as a named star (WS1:505ff, 159; W2:235).

**Cannot conclude**
- A single referent for 刑 in 刑囚夾印. The same print gives two glosses.
- The referent of 刑 in any unglossed 刑忌, 刑殺 or 刑囚 clause.

**Runtime mappings (observations)**
- rulesV2.json:290, 301 (snapshot); combinations.json 819, 1775 → Hình → Kình Dương OR Thiên Hình: Each alternative has some same-family gloss, but for different clauses. Neither gloss licenses an OR.
- formulaV1.mjs hinh_tu_giap_an tan-bien (1032-1043) → Thiên Tướng flanked by Kình Dương and Liêm Trinh: Supported by W1C:106 太微賦註解 (羊貞夾之) and T1 p.231. Contradicted by the 定貴局 gloss (WS1:835/W1C:37: 天刑廉貞同臨).
- formulaV1.mjs hinh_tu_108s_same (1044-1048) → Liêm + Tướng + Kình same palace: The same-palace relation matches the 定貴局 同臨, but that gloss names 天刑, not 擎羊.
- tuviRules.mjs:195 → Thiên Hình = 酉 + month − 1: Matches DZ:234 (separate work). No 全書-family placement rule was found here.

**Dispositions:** Not B4D05/B4D06 directly. It reinforces their shared next action of keeping clause-specific operands: one print glosses the same named formation two incompatible ways.

## 忌

Variants: 忌, 化忌, 忌星, 陀羅 as 忌, 刑忌, 夾忌, Kỵ, Kị

| Witness | Locator | Excerpt | Reading |
| --- | --- | --- | --- |
| WS1 | 卷一:448 | 陀化气曰忌 | 忌 is the 化氣 of 陀羅. |
| W2 | derived-juan2.txt:89, 97 | 陀羅屬金北鬥助星化忌 / 化忌屬水即計都星 | W2 gives both: 陀羅 化忌 and the transformation 化忌. |
| WS1 | 卷一:433, 435 | 问化忌星所主若何 / 忌为多管之神 | 忌星 names the transformation 化忌 in the Q&A heading. |
| T1 | p.56 | Đà (Kỵ) | T1 reads 忌 in 無刑忌 as Đà La. |
| V1 | p.23 | Thiên Hình Ho á Kị | V1 reads it as Hóa Kỵ. |

Usage samples: 4 (ambiguous 3, named-star 1).

**Conflicts**
- T1 p.56 (Đà) vs V1 p.23 (Hóa Kỵ) for the same line. The 全書 commentary glosses only 刑 there.
- WS1/W2 give 忌 both as 陀羅's 化氣 and as 化忌/忌星.

**Can conclude**
- 忌 has two same-family referents (陀羅 by 化氣; 化忌).
- In 羊陀夾忌, 忌 cannot be 陀羅, because 陀 is itself one flank (structural INFERENCE).

**Cannot conclude**
- Whether 忌 in 無刑忌 is 陀羅 or 化忌. T1's Đà reading has a 化氣 basis (WS1:448), but no clause-level gloss supports it.

**Runtime mappings (observations)**
- formulaV1.mjs kinh_da_hiep_ky (567-590); combinations.json 879 → 忌 → Hóa Kỵ, flanked by Kình/Đà: Consistent with the structural inference for 羊陀夾忌 and with WS1 化忌星 naming. No explicit 化忌 gloss in the clause itself (its commentary says 忌星).
- formulaV1.mjs hinh_ky_giap_an school-kinh-da-flank (525-528) → Hình Kỵ → Kình + Đà flanking Thiên Tướng: Parallels T1 p.56 and WS1:448 化氣. No 全書 clause 刑忌夾印 was found in the searched witnesses, so the formation's source is 108s.
- rulesV2.json:290 → Kỵ → Hóa Kỵ: No clause gloss.
- formulaV1.mjs SAT → Hóa Kỵ counted among sát: None. W1A:29 and WS3 list 化忌 beside 凶殺/四殺, not within them.

**Dispositions:** Not B4D05/B4D06 directly.

## 會

Variants: 會, 會合, 嘉會, 加會, 相會, hội hợp, hội chiếu

| Witness | Locator | Excerpt | Reading |
| --- | --- | --- | --- |
| W1 | w1_shisi_A.txt:52 | 論紫府加會格三合照身命是也 | 加會 is defined as 三合照 (trine). |
| W1 | w1_tongyuan_D.txt:97 (= WS3:365) | 機梁會合善談兵居戌亦為美論〔孟子遷移戌宮有機梁〕 | The commentary example puts the stars in 遷移, the palace opposite 命 (INFERENCE that 命 = 辰). So 會合 here includes the opposite palace. |
| WS3 | 卷三:303 | 紫府得辅弼同垣及三方拱照嘉会 | 嘉會 is used alongside 同垣 and 三方拱照; it is not separately defined. |

Usage samples: 2 (generic 2).

**Conflicts**
- W1A defines 加會 as trine only; the W1D example of 會合 uses the opposite palace.

**Can conclude**
- 會-family words cover at least trine (加會) and opposite (會合 example). TERMINOLOGY_STANDARD's 'unspecified' entry stands.

**Cannot conclude**
- Whether 會 ever includes the same palace or the flank in 全書.

**Runtime mappings (observations)**
- formulaV1.mjs at: 'tam_phuong_tu_chinh' clauses → hội → three trine palaces + opposite (+ self): Broader than the W1A 加會 gloss; consistent with the W1D 會合 example.

**Dispositions:** None.

## 拱照

Variants: 拱, 照, 拱照, 守照, 拱沖, 合照, 對照, 朝, 朝垣, 沖, 沖照, 沖破

| Witness | Locator | Excerpt | Reading |
| --- | --- | --- | --- |
| WS1 | 卷一:131 (斗數發微論) | 对照兮详凶详吉，合照兮观贱观荣 | Distinguishes 對照 (opposite) from 合照 (trine). |
| W1 | w1_shisi_A.txt:56 | 論府相朝垣格三合照身命是也 | 朝垣 = 三合照. |
| W1 | w1_tongyuan_D.txt:56 (= WS3:329) | 府相朝垣千鍾食祿〔命寅申府相在財帛官祿宮朝者上格 | 朝 from 財帛/官祿 (trine palaces). |
| W1 | w1_dingju_C.txt:37 (= WS1:825) | 輔弼拱主〔紫微守命二星來拱是也夾之亦然〕 | 拱 is not 夾, but this clause accepts 夾 as well. |
| W1 | w1_dingju_C.txt:30 (= WS1:814) | 蔭印拱身〔身臨田宅梁相拱沖是也勿坐空亡〕 | Compound 拱沖; relation not further specified. |
| WS1 | 卷一:431 (化科) | 与科星拱照冲同论 | 拱照 and 沖 are given equal weight here. |
| W1 | w1_shisi_A.txt:61 (frame 63R col1) | 論仰面朝斗格子午宮安命者是也 | Here 朝斗 is a branch condition, not a relation. |

Usage samples: 2 (generic 2).

**Conflicts**
- The term is used more widely than it is defined: 朝 is trine in 府相朝垣 but a branch condition in 仰面朝斗; 拱 accepts 夾 in 輔弼拱主.

**Can conclude**
- 全書 separates 對照 from 合照 (WS1:131), and 朝垣 is glossed as 三合照 (W1A:51).

**Cannot conclude**
- A single geometric meaning for 拱 or 朝 across clauses.

**Runtime mappings (observations)**
- formulaV1.mjs 'aspect' / 'opposite' / 'menh_or_opposite' labels → structural relations: Per-clause only. Note 輔弼拱主 accepts 夾, which a pure trine encoding would miss (observation, not a proposal).

**Dispositions:** None.

## 夾

Variants: 夾, 夾命, 夾貴, 夾敗, 三夾, 六夾, 夾忌, 夾印, 夾財, giáp, hiệp

| Witness | Locator | Excerpt | Reading |
| --- | --- | --- | --- |
| W1 | w1_shisi_A.txt:21-22 (= B:12-13) | 論夾貴格者有六有紫府夾命有日月夾命有昌曲夾命有魁鉞夾命 | The six 夾貴 are 紫府, 日月, 昌曲, 魁鉞, 左右 and 科權祿 (continued in the next column). |
| W1 | w1_shisi_A.txt:30-32 (= B:21-23) | 論夾敗格者有三有劫空夾命有火鈴夾命有羊陀夾命 | The three 夾敗 are 劫空, 火鈴 and 羊陀. With 化忌 at 命 it is 夾敗. Exception: 祿存 bright at 命 with 吉星 and 羊陀 flanking counts as 吉. |
| W1 | w1_tongyuan_H.txt:27 (= WS3:631) | 〔三夾是劫空火鈴羊陀是也六夾是紫府左右昌曲魁鉞科權祿日月 | The 卷五 commentary gives the same rosters. |
| W1 | w1_tongyuan_D.txt:166 | 昌曲夾命最為奇〔假若命在丑宮文昌在寅文曲在子是也 | Geometric definition of 夾: the two palaces adjacent to 命. |
| T1 | p.231 | có Hình, Liêm giáp cung | giáp = flank. |

Usage samples: 2 (generic 1, named-star 1).

**Conflicts**
- W1 夾敗 includes 劫空夾命, but the W1/WS3 worked example prints 空 at 亥 for a 亥 命 (a shared-family misprint or transcription; see 空).
- Runtime 'Không Kiếp Giáp Mệnh' treats it as a named formation with Địa Không/Địa Kiếp. The source gives 劫空 without identifying it with the hour-based stars.

**Can conclude**
- W1 gives explicit rosters for 夾貴 (6) and 夾敗 (3), and the 卷五 commentary repeats them. 夾 means the two adjacent palaces.

**Cannot conclude**
- Which star IDs 劫空 in 劫空夾命 names (see 空/劫殺).
- Whether 科權祿夾 needs a specific pair (W1H:6 gives 祿亥權丑 as an example only).

**Runtime mappings (observations)**
- formulaV1.mjs khong_kiep_giap_menh / kinh_da_giap_menh (1176-1201) → split flanks Địa Không+Địa Kiếp; Kình+Đà: 羊陀夾 is the W1 夾敗 roster (named stars; Kình=Lộc Tồn+1 and Đà=Lộc Tồn−1 means 羊陀夾 always centres on 祿存, a DERIVED fact). The 劫空 identity is not glossed.
- formulaV1.mjs hinh_tu_giap_an / hinh_ky_giap_an anchor_flanks → see 刑/忌: see 刑/忌

**Dispositions:** B4D06: the 夾敗 roster lists 劫空 as a named pair but does not identify it with 地空/地劫, so it adds no closure.

