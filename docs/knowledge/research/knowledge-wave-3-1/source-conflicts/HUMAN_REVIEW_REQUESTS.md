# Human review requests (Wave 3.1, Agent B)

Earlier requests stay in force and are not repeated:

- wave 2: HW-01 … HW-11;
- Wave 3: HW3-A-01 … 13, HW3-B-01 … 12, HW3-C-*.

Frames are NAJ 子060-0001 IIIF frames (冊1 = v1.list, 冊2 = v2.list).

Reviewer rules are unchanged:

- Record what the print shows.
- Do not correct a reading from placement arithmetic, from agreement with the Qing text, or from AI agreement.
- Results enter B3 only through the established decision process.

| ID | Priority | Kind | Exact frame or object | What to read or decide | Candidate readings | Consequence | Extends |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HW31-B-01 | 1 | paleography | 冊1 frame 75 L, cols 6–9 (`w1_frames_75_76R_B.txt`) | 安天魁天鉞訣: the 庚 pair, the 丙丁 pair, the 辛 pair order | 庚 牛羊 (丑/未) or another pair; 丙丁 猪**鷄** (亥/酉) or 猪**狗** (亥/戌); 辛 馬虎 or 虎馬 | Decides whether the runtime 庚 丑/未 and 丙丁 亥/酉 have a verified Ming witness (X-06, X-07). Also shows whether WS2's 狗 and 虎馬 are Qing variants. | supersedes the paleography part of HW3-B-01 |
| HW31-B-02 | 2 | paleography | 冊1 frame 75 R cols 1–10 (col 6 is an ink block); 75 L cols 1–5; 76 R cols 1–10 (羊陀 verse = col 10) | 安南北斗諸星; 昌曲 (does the verse have a fourth hemistich, or does the ink block of 75 R col 6 replace it?); 輔弼 (逆至**生**月 vs 正月); 天馬 triad; 祿存 stem list; 羊陀 verse | as transcribed, or a different glyph at any placement value | Confirms that the placement operands used in combo_17, 19, 35, 41 and 59 have a Ming witness. PROFILE_COMPATIBILITY knobs 1 and 2 would move off QING_WS2_ONLY, and knob 6 (MIXED) would gain the Ming verse. | HW3-B-01, X-16 |
| HW31-B-03 | 1 | paleography | 冊2 frame 44 R cols 4–8 (戌 化凶 list); frame 39 R col 8; frame 40 L col 7; frame 42 R col 10; frame 43 R col 3; frame 43 L col 4. Read together with 冊1 frame 76 L col 10 (HW-01). | The stem printed after 天同 in each 化凶 list; the stem after 天相 at 43 L c4 | 天同**庚** as AI-read, or another stem | If 天同庚 is confirmed while 76 L still reads 日武同相, the Ming print is internally inconsistent on 庚. The 四化訣 row then reads as a print-specific variant, not as the table the 卷五 compiler used. Research would still choose no table. | HW-01 |
| HW31-B-04 | 1 | policy (domain) | combo_30, formulaV1 default `sprint9c-span` | Is a never-firing default acceptable? If not, which profile should govern? | (a) Keep the modern article's profile and record it as unsatisfiable. (b) A Sun-only widened reading (Cự opposite or in tam phương; reachable only for Sun Hợi or Tý). (c) The 全書 profile 反背 + 巨暗 (needs HW3-B-12 for the list and a definition of 巨暗). (d) The former chart-wide rule (both luminaries hãm). | Decides what combo_30 means in B3. Research shows that no reading revives the Moon clause. | HW3-A-12 stays open: an AI-mediated fetch only indicates that the live page is garbled and operationalises 見 as 同宮; a human page check is still needed |
| HW31-B-05 | 2 | policy (domain) | combo_48 | Is the loose reading of 羊貞夾 acceptable? It means Liêm with Tướng, and Kình beside. | (a) No: only the 定貴局 same-palace form (PS-A-35) and the 108s form are specifiable. (b) Yes: then, for the Mệnh anchor, on every such chart Lộc Tồn is in Mệnh and Kình/Đà flank it, so combo_58 (Mệnh-only) also fires. The combo_48 Quan Lộc anchor has no combo_58 counterpart. | Under (b), a policy is needed for two formations firing on the same charts with different polarity. | HW3-A-05 |
| HW31-B-06 | 2 | domain | combo_20 / combo_50; WS3:515; W1 E:100 (冊2 frame 56 L col 6, AI) | What does 陷地 refer to in 若陷地加化忌尤凶? | (a) The grade of Liêm/Sát at the seat. Structurally inert: no table grades either 陷 at Sửu/Mùi. (b) Another star or palace, e.g. the 遷移 clause. (c) A generic phrase. | Under (a) or (c), 路上埋屍 at Mùi is aggravated only by 化忌 (Bính years for Liêm). This supports reading (c) of HW3-A-02. | HW3-A-02 |
| HW31-B-07 | 3 | paleography + locating | 冊1 frame 55 L col 2 (W1 C:83, 反背 note L2); the Ming 卷一 Q&A frame for 太陰 (WS1:307), not yet located | The 月 list in C:83, then locate and read the Ming Q&A sentence 以卯辰巳午未為陷地 | 卯辰巳午未 as AI-read, or another list; the Q&A with or without 未 | Settles whether the Ming print supports the 未-negative side of B10D18 in two sections or one | HW3-B-12, B10D18 |
| HW31-B-08 | 3 | paleography (layout) | 冊1 frame 72 R col 6 (W1 C:39) | Reading order of the double-column note under 馬頭帶劍 | 謂馬有刄是也不是居午格 (right sub-column, then left) or another order | Confirms that the 定貴局 itself excludes the Ngọ pattern from 馬頭帶劍 | HW3-A-04 |

## Notes for reviewers

- **HW31-B-01 and 02.** The new transcription is one AI pass. It records 5 uncertain marks, none on a placement value. Check every placement value regardless.
- **HW31-B-03.** This is a reading request. Do not count it as evidence for either table until it is read. The statistical argument (39/95 Qing-table and 35/95 Ming-table pairs; only the 戌 list is clean) is in CONFLICT_DOSSIER T07.
- **HW31-B-04 and 05.** These are domain and policy questions. Research cannot decide them.
