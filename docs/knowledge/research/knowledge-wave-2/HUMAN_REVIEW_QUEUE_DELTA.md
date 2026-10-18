# Human review queue — delta from PR #83

PR #83's queue ([HUMAN_EXPERT_REVIEW_QUEUE.md](../full-knowledge-audit/HUMAN_EXPERT_REVIEW_QUEUE.md)) stays in force. This file adds what wave 2 created and records how the old items changed.

Nothing in B3 has been verified by a human. Every Ming-print (W1) reading here is an AI transcription. Several now carry real weight: a Tứ Hóa variant, brightness disputes, named formations missing from the Qing text, and the blockers narrowed in Checkpoint 1.

## New items, in priority order

| ID | Priority | Task | Expertise | Exact input | Why it matters |
| --- | --- | --- | --- | --- | --- |
| HW-01 | 1 | Read the 四化訣 rows for **庚** and **壬** | classical Chinese, Ming woodblock | 冊1 frame 76 L, verse 安祿權科忌四星變化訣 (AI: 庚日武同相為首; 壬梁紫府武宿是); Qing counterpart Wikisource 卷二 rev 1963110 l.76–82 | 庚 is a Ming-only variant; 壬 天府化科 is the 全書 reading in both Ming and Qing, against the runtime's 左輔 (TU_HOA_RESEARCH; Codex H-T1) |
| HW-02 | 1 | Read the 十二宮廟旺 chart cell by cell | same | 冊1 frames 88 L and 89 R (transcription w1_juan3_K.txt) | Three dispositions (B4D03 天梁 申, B4D08 天機, B10D18 太陰 未) now rest partly on this chart. Ming and Qing charts differ in 16/161 labels, with one polarity conflict (太陰 寅). |
| HW-03 | 2 | Confirm the 一十四等訣 named-格 definitions absent from the Qing transcription | same | 冊1 frames 61–67 R (two blind AI reads, 95.3 % agreement; disagreements listed in CLASSICAL_FORMATION_SOURCE_MAP §4) | 甲第登庸格 (combo_43), 夾貴格/夾敗格 (with the 祿存 exception; combo_57/58), 日月並明格, 暗祿格 rest on this printed witness alone (火貴格 is not among them: WS1:665 has it too) |
| HW-04 | 2 | Check the 骨髓賦註解 commentary lines that narrow nine blockers | same | FORMATION_EVIDENCE_DELTA.json, blockers marked `NARROWED_BY_W1_AI_READING_PENDING_HUMAN_CHECK` (combo_05, 06, 17, 18, 23, 25, 26, 33, 38) with their frame/column | Until checked, those blockers stay narrowed, not closed |
| HW-05 | 2 | Confirm the W1 vs Qing variants | same | CLASSICAL_FORMATION_SOURCE_MAP §5 (帶劍/帶箭, 丙戊/丙戌, 主困/主男, 披緋/披羅, 雙祿重逢/重返, 天機巳宮酉宮逢, 威壓/威鎮, 美/矣, 空在亥宮) | Several bear on runtime formula conditions (combo_12, 15, 17, 36, 37, 41, 47) |
| HW-06 | 3 | Confirm 安大限訣 wording and the absence of 順行/逆行 | same | 冊1 frame 80 R | Ming attestation of the đại hạn starting palace (Codex H-TM1) |
| HW-07 | 3 | Confirm the method variants | same | 冊2 frame 29 L (第一看命主 vs Qing 命宮), 冊1 frame 39 L (次看惡星 vs 眾星), 冊2 frame 32 R (女命 clauses with opposite verdicts) | Changes what the first step of reading is (INTERPRETATION_METHOD_COMPARISON) |
| HW-08 | 3 | Ming 卷五 brightness tables with impossible branches | same | Kình/Đà tables (w1_tongyuan_E); 鈴星 and 文曲 tables vs Qing copies | Distinguish print error, transmission error and AI misreading |
| HW-09 | 3 | T1 page-image checks | Vietnamese print | T1 p.11 (Hỏa start for 亥卯未 years printed as Dần?), p.14 (辛 Quyền "Thiên Lương"?), p.88 (Cự Cơ at Dần, = PR #83 HQ-04) | Separates T1 printing errors from extraction artifacts |
| HW-10 | 4 | Policy, not paleography: decide whether B3 records formation names that no source attests, and which Tứ Hóa profile is the default | domain lead / product | FORMATION_REASSESSMENT (NOT_FOUND, MODERN_CONVENTION_ONLY, VIETNAMESE_AUTHORED_ONLY and RELATED entries); TU_HOA_STEM_TABLE | Research cannot make these choices |
| HW-11 | 4 | Locate a second printed edition of the 全書 (another Ming or early Qing print) | bibliographic | NAJ catalogue, other library holdings | W1-only readings (甲第登庸格; 庚 武同相) would then be testable |

## Changes to PR #83 items

| PR #83 item | Change |
| --- | --- |
| HQ-01 (W1 paleography) | **Extended** by HW-01 to HW-08. The number of W1 loci that matter grew from 33 image regions (PR #81) to the eleven transcription files in [w1-transcriptions/](w1-transcriptions/). |
| HQ-03 (absence of 七殺/貪狼 own entries) | unchanged |
| HQ-04 (T1 p.88) | now part of HW-09 |
| HQ-08 (default brightness table policy) | **Better informed**: BRIGHTNESS_SOURCE_MATRIX §E lists the evidence a decision would need. Still a policy question. |
| HQ-09 (formation contradictions) | **Narrowed**: combo_13 now has a tam-hợp definition 火貴格 (WS1:665 and W1) besides 貪火相逢; combo_20 has the 全書 name 雄宿朝元 at 申/未; combo_29 is 貪狼陀羅在寅宮 in the 全書 卷三/卷五 (WS1:43 also has 刑遇貪狼, unresolved); combo_30 requires 巨暗 in the 全書. Still needs judgment. |
| HQ-10 (formation identity) | **Narrowed**: combo_31 (折翅, not 折齒), combo_42, combo_52 (兩重華蓋) and combo_53 (祿 broken by 忌) now have source wording. Renaming is still a product decision. |
| HQ-02, HQ-05, HQ-06, HQ-07 | unchanged |

Reviewer rules are unchanged: record what the print shows; do not correct from AI agreement or from structural arithmetic; results enter B3 only through the established decision process.
