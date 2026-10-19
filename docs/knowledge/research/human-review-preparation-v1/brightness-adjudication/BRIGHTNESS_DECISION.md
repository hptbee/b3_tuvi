# 陷 / 閑宮: one coordinated decision (SA-04, SA-05, SA-06)

Data: [BRIGHTNESS_DECISION.json](BRIGHTNESS_DECISION.json). Self-check: `node counts.mjs`.

| Item | Value |
| --- | --- |
| Question | **Q-BR-01**, one question in three parts (A, B, C) |
| Merges | SA-04 (HWF-04, HW31-C-12(a), R1), SA-05 (HWF-06, HW31-A-10, HW31-B-06), SA-06 (HW31-C-12(b)) |
| Prerequisite | HWF-05: a human reads the Ming print frames 冊1 f49L c4-5, 冊1 f65R c2, 冊2 f36L c1-2, 冊1 f81L and f82R c1-3 |
| States | Parts A and B: `HUMAN_REVIEW_PENDING`. Part C: `OWNER_DECISION_PENDING`. Downstream: `ENGINEERING_PENDING`, `INDEPENDENT_CASE_DESIGN_PENDING` |
| Selected outcome | None. No option is preferred or defaulted. |

**Why one question with two roles.** The Wave 3.1 queue asked the same thing three times (HW31-A-10 = HW31-B-06 = HW31-C-12), and citation-readiness-v1 split it into SA-04, SA-05 and SA-06. They cannot be answered separately. Part B option B-b exists only if Part A is A3. Part B option B-d exists only if Part C allows cross-profile evaluation. Parts A and B are textual readings, so a qualified human reader answers them. Part C is a project policy: whether a clause from one profile may be evaluated against another profile's grades. It affects profile choice (no default profile is approved), the runtime table label and what users are shown. A text reader cannot settle it, so the owner must. That is why the packet also carries `OWNER_DECISION_PENDING`.

**Rules for this packet.** 閑宮 and 陷 are never treated as equivalent here. No T1, V1 or H1 passage appears, and T1/V1 grades are shown as codes only (M, V, Đ, B, BT, L, H). Qing and Ming text is cited by locator. Same-family witnesses are counted once. All Ming evidence comes from one AI transcription pass.

## 1. What the sources say

### 1.1 Senses of 陷

| Id | Sense | Where |
| --- | --- | --- |
| X1 | A grade-cell term (陷, 陷地, 落陷, 失陷) | W2 grade lines; WQC last column (`ws2-1963110.txt:112`); WS3/IZ3 lists; Ming chart W1C; Ming 卷五 tables W1V |
| X2 | A condition word in a verse, prose clause or note (W2:349 is prose) | 七殺 W2:349, :358, :803; 武曲 W2:183, :742; 路上埋屍 note WS3:515, W1 E:100 (AI) |
| X3 | A generic clause sense with no branch set | W2:349, WS1:342, IZ3:99 |
| X4 | A named 陷地 branch list that may be a 反背 or phase rule | 太陰 Q&A (SA-09); 反背 lists L1-L3 (BRIGHTNESS_PROVENANCE §5) |
| X5 | A conditional use for a star that no table grades 陷 | QA:ziwei:3 (= WS1 L222) for 紫微 |

The 七殺 and 武曲 grade rows contain no 陷. This was re-checked here: 0 occurrences in W2:184-189 and W2:350-355.

### 1.2 Uses of 閑

| Use | Count (lines) | Locators |
| --- | ---: | --- |
| List block (heading + 4 entry lines, 8 stars, 15 cells) | 5 | W2:56-60; Ming K:30 heading, K:103-105 tail (head untranscribed) |
| Verse 閑宮 (落閑宮 7, 入閑宮 1, 在閑宮 1) | 9 | W2:156, :211, :228, :229, :342, :359, :459, :491, :552 |
| 清閑 compound ("leisure"), not a grade or palace term | 5 | W2:127, :332, :439, :690, :796 |
| Other 閑宮 uses | — | IZ3:158 (擎羊 卯酉); WS1:590 (武曲, no gloss); G:103-104 (Ming gloss to 巳亥, AI); A:110 / B:106 (貪狼, AI); T1 L2310 (modern gloss: nhàn cung = hãm địa) |

- **Seat.** Four of the nine verse lines attach 閑宮 to the Mệnh (命) seat: W2:211, :228, :359 and :491. Two of the nine verse lines also contain 陷: W2:229 and :552.
- **Stars off the list.** Six of the verse lines concern stars that are not on the list: 天同, 廉貞, 擎羊, 火鈴 and 忌星.
- **No 閑 grade in the charts.** Neither 7-grade chart has a 閑 column. The WQC header is at `source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt:112`. T1 §3 uses 5 categories and has no nhàn category.
- **The neighbouring rule (observation only).** The list heading W2:56 follows the palace-strength rule at W2:53-55, which sorts *function palaces* by gender. Earlier packets called W2:53-60 one "grading block". No packet has tested whether verse 閑宮 relates to that palace class, and no evidence was found either way.

**Same condition?** Not determined. The evidence for and against is in CR-02 (I1, I2, I3) and in §2.

## 2. Source comparison matrix: the 15 list cells

The columns are witnesses. Three of them come from one family: W2, WQC and WS3 are all Qing. W1C and W1V are two sections of one Ming print, read by AI. RT equals T1. W2 shows its grade-row word with the 閑 marker removed.

| Cell | W2 | WQC | WS3 | W1C | W1V | T1 | V1 | RT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 紫微 子 | (無標) | 平和 | 平 | 平和 | 平 | B | V | B |
| 紫微 辰 | 得地 | 得地 | — | 得地 | — | V | V | V |
| 紫微 亥 | **旺地** | 旺 | 旺 | 旺 | 旺 | B | V | B |
| 貪狼 寅 | 和平 | 平和 | — | 平和 | — | Đ | — | Đ |
| 貪狼 辰 | **入廟** | 廟 | 廟 | 廟 | 廟 | V | M | V |
| 天相 辰 | 得地 | 得地 | 地 | 平和 | — | V | — | V |
| 天相 戌 | 得地 | 得地 | 地 | 得地 | — | V | — | V |
| 七殺 辰 | **入廟** | 廟 | 廟 | 得地 | — | H | — | H |
| 七殺 亥 | 和平 | 平和 | 平 | 平和 | 平 | V | BT | V |
| 天梁 巳 | — | **落陷** | **陷** | 平和 | **陷** | H | H | H |
| 天梁 酉 | 得地 | 得地 | 地 | 得地 | — | H | H | H |
| 天機 巳 | 和平 | 平和 | — | 平和 | — | V | BT | V |
| 破軍 巳 | (無標) | 平和 | — | 平和 | — | H | H | H |
| 破軍 申 | 得地 | 得地 | — | — | **陷** | H | H | H |
| 武曲 申 | 得地 | 得地 | — | 得地 | — | V | — | V |

Number of the 15 cells each witness grades negative (a 陷-family word, or code H):

| Witness | W2 | WQC | WS3 | W1C | W1V | T1 | V1 | RT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cells | 0 | 1 | 1 | 0 | 2 | 5 | 4 | 5 |

**New finding.** CR-02 reported 0 陷 cells, but that holds only for W2 and for the Ming chart W1C. Two other Qing witnesses grade 天梁 巳 陷: WQC (落陷) and WS3 (陷). They are the same family as W2, so this is one data point, not corroboration. Inside the Ming print, the 卷五 tables W1V grade 天梁 巳 and 破軍 申 陷, while the Ming chart W1C does not. T1 marks 5 of the 15 cells H, so 閑 does not match the T1 hãm set either.

### 2.1 Per witness: branches graded negative for the stars in SA-05

| Star | W2 | WQC | WS3 | W1C | W1V | T1 | V1 | RT | 閑 list | Ming gloss |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 七殺 | — | — | — | — | — | 卯辰酉戌 | — | 卯辰酉戌 | 辰亥 | — |
| 武曲 | — | — | — | — | — | 巳亥 | — | 巳亥 | 申 | 巳亥 (G:104, AI) |
| 紫微 | — | — | — | — | — | — | — | — | 子辰亥 | — |
| 廉貞 | 巳亥 | 巳亥 | 巳亥 | 巳亥 | 巳亥 | 卯巳酉亥 | 卯巳酉亥 | 卯巳酉亥 | — | — |

At 丑 and 未, the only seats where 廉貞 and 七殺 share a palace, every witness grades both stars non-negative. This confirms T06 from the matrix cells.

### 2.2 Witness families and what each says

| Witness | Family | Locators | On 陷 | On 閑宮 |
| --- | --- | --- | --- | --- |
| W2 (iztro 卷二, pin 2f00e2ab) | Qing | W2:56-60, :128-134, :184-189, :350-355, verse lines | No 陷 for 七殺, 武曲, 紫微; 陷地 is used as a verse condition | 15-cell list; 9 verse lines |
| IZ3 / WS3 (卷三) | Qing | IZ3:158, :99, :288; WS3:341 (= IZ3:288), :511, :437, :297, :515 | 天梁 陷 includes 巳; WS3:515 has 陷地 as an aggravator | IZ3:158: 擎羊 卯酉 (graded 陷 at W2:455) |
| WQC (WS2 rev 1963110 L517-565) | Qing | `ws2-1963110.txt:111-160` | 落陷 column; 天梁 巳 | No 閑 column |
| WS1 / QA | Qing | WS1:590, :342; QA:ziwei:3 | Q&A presupposes that 紫微 can be 陷 | 武曲 verse, no gloss |
| W1 K / W1C | Ming (AI) | K:30, K:103-105, K:187-201 | 0 of 15 list cells are 落陷 | Same list heading; 7 of 15 list cells are 平和 |
| W1 G | Ming (AI) | G:103-104 | 貪狼 陷地 → 巳亥 | 武曲 閑宮 → 巳亥, not 申 |
| W1 A, B | Ming (AI) | A:110, B:106 | — | 貪狼 outcome shared with a 陷地 verse |
| W1 W1V, E, I | Ming (AI) | D L17, L71, L182; E L97, L116, E:100; I:174-175 | 天梁 巳, 破軍 申 陷; 紫微 prints 無陷 | I:175 parallels IZ3:158 |
| T1 (pin 941b1045…) | T1 | L1027-1214, L2309-2312, L2318, L3492, L3494-3496 | 5 categories; stem exception for 七殺 卯酉 | L2310 glosses nhàn cung as hãm địa; L2311 vs L2312/L2318 differ (Tý / Tỵ) |
| H1 | T1 relay | — | Relays T1 | Not researched |
| V1 | Dependent | V1 L919-920, L1184, L1676-1677 | H at 4 list cells; 紫微 has no hãm | Not researched |
| RT (`starStatus.json`) | Runtime (= T1) | rows of the 9 stars | Code H | No 閑 code |

### 2.3 Contradictory examples

| Id | Cell(s) | Contradiction |
| --- | --- | --- |
| KC-01 | 貪狼 辰, 七殺 辰, 紫微 亥 | On the list, but strong in the W2 grade rows (:277, :352, :132) |
| KC-02 | 七殺 辰 | Within W2 it is 閑 (:58) and 入廟 (:352). W2:349 has 陷地 in the sentence following a 辰宮 clause; whether it binds to 辰 is Part B G1. T1 gives H. |
| KC-03 | 武曲 申 vs 巳亥 | The list says 申. The Ming gloss and T1 hãm say 巳亥. The T1 verse and its gloss disagree. |
| KC-04 | 擎羊 卯酉 | Called 閑宮 (IZ3:158) and graded 陷 (W2:455). 擎羊 is not on the list. |
| KC-05 | 天梁 巳 | On the list. W2 prints no grade. WQC, WS3 and W1V grade it 陷; W1C grades it 平和. |
| KC-06 | 紫微 | The Q&A presupposes 紫微 陷, but no table grades it so. TV-24 depends on this. |
| KC-07 | 七殺 / 武曲 verses | The verses are keyed on 陷地, but the 全書 grade rows have no 陷 cell for these stars. |
| KC-08 | 廉貞 + 七殺 at 丑 / 未 | The 陷地 aggravator sits at a seat that no table grades 陷 (T06). |

## 3. The reviewer question (Q-BR-01)

Answer each part using only the cited locators.

**(A) Reader.** What does 閑宮 / 落閑 denote in 全書 clauses?

| Code | Ruling | Consequence |
| --- | --- | --- |
| A1 | Only the 15 list cells, as a label distinct from 陷 | A label exists for 8 stars. Verse 閑宮 for unlisted stars has no referent. TV-24 still needs a separate yes/no. B-b is closed. |
| A2 | A not-strong grade distinct from 陷, used only by clauses that name 閑 | Its rank among the 7 grades is not defined by any source. TV-24 → CONTRADICTED. B-b is closed. |
| A3 | The same as 陷, inside a 全書 profile | 七殺 辰亥 and 武曲 申 become candidate referents. 紫微 gains 3 陷-equivalent cells that no table gives. TV-24 → SCHOOL_SPECIFIC. Needs the conflict-cell answer. Does not allow T1 grades. |
| A4 | Layer-dependent | Each clause needs a layer tag, and no catalogue of layers exists. |
| A-U | Undeterminable | CIS-A-01, 03, 15 and 22 stay held. TV-24 stays HUMAN_REVIEW_REQUIRED. |
| A-OTHER | Another reading, with locators | Recorded only. |

Conflict cells 貪狼 辰, 七殺 辰 and 紫微 亥 (answer CC-NA if no cell set applies):

| Code | Ruling | Consequence |
| --- | --- | --- |
| CC-LIST | The list governs | These cells count as 閑. The grade rows are unchanged. |
| CC-ROW | The grade row governs | These cells are excluded from any 閑 set. |
| CC-NA | Not applicable | — |

**(B) Reader.** For each clause group, which referent of 陷地 applies?

| Group | Clauses | Specs |
| --- | --- | --- |
| G1 七殺 | W2:349, :358, :803 | CIS-A-01, CIS-A-22 |
| G2 武曲 | W2:183, :742 | CIS-A-03, CIS-A-15 |
| G3 路上埋屍 note | WS3:515; W1 E:100 (AI) | CIS-A-08; PS-A-17 (combo_20); PS-A-45 (combo_50) |

| Code | Ruling | Applies to | Consequence |
| --- | --- | --- | --- |
| B-a | Grade rows (no 陷 cell) | G1, G2, G3 | Unreachable in a 全書 profile. For G3, only 化忌 is left as an aggravator. |
| B-b | The W2 閑 list | G1, G2 | 七殺 辰亥, 武曲 申. Needs A3, and is subject to the 七殺 辰 conflict cell. |
| B-c | A non-branch clause sense | G1, G2, G3 | Historical text only; no predicate. |
| B-d | T1 hãm cells | G1, G2 | 6 runtime cells. Needs C-LABELLED or C-POLARITY, and is never a 全書 reading. |
| B-e | Ming gloss 巳亥 | G2 | 武曲 only. Needs HWF-05 first. |
| B-other | Another named star or palace | G3 | Nothing is allowed until it is named with a locator. |
| B-U | Undeterminable | G1, G2, G3 | Stays held. |

**(C) Owner.** May a clause from one profile be evaluated with another profile's brightness grades?

| Code | Ruling | Consequence |
| --- | --- | --- |
| C-STRICT | Each clause binds to its own profile's table | 全書 brightness clauses cannot be evaluated in the current runtime. Relabelling at `tuviRules.mjs:28` (CP-B1) becomes an engineering item. B-d is closed. |
| C-LABELLED | Allowed if the output names both profiles | The API returns `{text}` only, so no field carries a profile label today. At the 16 WQC-vs-T1 hard polarity cells the outcome changes. |
| C-POLARITY | Allowed only where both profiles share polarity | Disputed cells return no match. 閑, 平和, 不得地 and 利益 have no polarity. |
| C-NONE | No decision | Everything stays held. |

C sub-question: label TD-15 and TD-17 (`legacy-stars.v1.json:75-76`, `:79-80`) as **LB-T1**, **LB-LEGACY** or **LB-NONE**. This is an audit label only, and the rules column stays unserved.

**Admissibility.** If an answer breaks one of these rules, it is returned to the reviewer. It is not changed to fit.

- B-b requires A3, or A4 with a layer ruling that puts the verse in the list layer.
- B-d requires C-LABELLED or C-POLARITY.
- B-e requires the HWF-05 reading.
- A1, A3 and A4 need a CC answer.
- If HWF-05 has not been read, answers to A and B are recorded as provisional.
- C may be answered in parallel with A and B.

**Answer format.** Each answering role submits one JSON object, kept outside this packet:

```json
{
  "questionId": "Q-BR-01",
  "A": { "code": "A1|A2|A3|A4|A-U|A-OTHER", "conflictCells": "CC-LIST|CC-ROW|CC-NA", "locatorsRelied": [], "otherReading": "" },
  "B": { "G1": "B-a|B-b|B-c|B-d|B-U", "G2": "B-a|B-b|B-c|B-d|B-e|B-U", "G3": "B-a|B-c|B-other|B-U", "G3OtherOperand": "", "locatorsRelied": [] },
  "C": { "binding": "C-STRICT|C-LABELLED|C-POLARITY|C-NONE", "legacyLabel": "LB-T1|LB-LEGACY|LB-NONE" },
  "hwf05Read": false,
  "reviewerRole": "",
  "date": "",
  "rationale": ""
}
```

A blank field means undecided. The rationale gives locators and at most 4 differing characters. No reviewer identity is recorded here.

## 4. Existing rules affected

| Kind | Where | Count (unit) | Effect |
| --- | --- | --- | --- |
| Conditional specs | CONDITIONAL_INTERPRETATION_SPECS.json (inventory in ADJUDICATION_QUESTIONS.json) | 19 CIS spec records (SA-04: 4, SA-05: 5, SA-06: 16; union) | 5 depend on A or B (CIS-A-01, 03, 08, 15, 22); 14 more depend on C only |
| Predicate specs | ADJUDICATION_QUESTIONS.json predicateSpecLinks | 2 PS records (PS-A-17, PS-A-45) | G3 |
| Formula rows in scope | `formulaV1.mjs` combo_20 (DISABLED, :480-490), combo_50 (INTERNAL_ONLY, :1072-1089) | 2 rows | Neither tests 陷, 閑 or 化忌 today |
| Formula rows checked, not affected | combo_34, combo_54, combo_59 (`formulaV1.mjs:8, :17-25, :773-776, :1139-1142, :1219`) | 3 ACTIVE rows, 10 brightness clauses | T1 clauses on the T1-equal table under every option. None is keyed on 陷 or 閑. |
| Legacy brightness rules (not served) | `legacy-stars.v1.json` TV-24 (:42-43), TV-23 (:38-39), TD-15 (:75-76), TD-17 (:79-80) | 4 rule records (all in the file) | TV-24 via A; TD-15/17 via C |
| Runtime cells | `starStatus.json` | 0 cells with a 閑 code; B-d reads 6 cells; B-b names 3; A3 gives 紫微 3 | No cell changes |
| Runtime label | `tuviRules.mjs:28` | 1 code comment | CP-B1, under C-STRICT |

Linked, but decided elsewhere: combo_30 (SA-20, SA-09; 反背 lists, HW3-B-12), combo_49 (SA-16, SA-18) and SA-23.

## 5. Conditions that stay unsupported under each option

Here "unsupported" means that no cited locator states the condition. It does not mean the condition is false.

| Option | Still unsupported |
| --- | --- |
| A1 | 閑宮 for unlisted stars (W2:211, :228, :229, :459, :491, :552; IZ3:158); the G:104 placement; whether this counts as Hãm Địa for TV-24 |
| A2 | The rank of 閑 among the grades; the shared outcomes (NO-04); 天梁 巳 being 陷 in the Qing siblings |
| A3 | A source-stated equivalence (only modern T1 L2310 gives one); 紫微 陷 cells; the 3 conflict cells unless CC-ROW; 武曲 巳亥 vs 申 |
| A4 | A layer catalogue and an assignment rule |
| B-a | Any adverse reading for G1 and G2; any G3 aggravator other than 化忌 |
| B-b | G3; 七殺 辰 while CC is open; unlisted stars |
| B-c | Any branch set |
| B-d | A 全書 reading; the T1 stem exception (L3494-3496); the T1 verse/gloss gap (L2311 vs L2312/L2318) |
| B-e | 七殺; human confirmation of the AI read |
| C-STRICT | Which 全書 table (W2, WQC, WS3, W1C, W1V) a clause binds to |
| C-LABELLED | An output field for two profile labels; the 16 hard polarity cells |
| C-POLARITY | A polarity for 閑, 平和, 不得地 and 利益; an approved crosswalk |
| C-NONE | Every brightness-keyed 全書 clause |

## 6. Validation properties for a future engineer

These are properties to test once a ruling exists. They give no expected outcomes, and they are not c9 cases. c9 cases must be designed by an independent human.

- **Positive**
  - VP-P1: 閑 membership depends only on profile, star, branch and the CC answer.
  - VP-P2: under a B branch set, G1/G2 can be reached only at that set's cells, and only in the named profile.
  - VP-P3: under C-LABELLED, every cross-profile result names both profiles.
- **Negative**
  - VP-N1: a 閑 cell never satisfies a 陷 clause unless the answer is A3 (or A4 with the matching layer).
  - VP-N2: a 全書 clause never matches on T1 grades under C-STRICT or C-NONE.
  - VP-N3: an unlisted star never gets a 閑 cell from the list.
  - VP-N4: the runtime table never yields a 閑 code.
  - VP-N5: while a part is undecided, the dependent specs give no match and no adverse text.
  - VP-N6: 清閑 lines never feed a 閑 predicate.
- **Boundary**
  - VP-B1: the three conflict cells follow the CC answer and nothing else.
  - VP-B2: 七殺 辰 is a list cell, a W2 入廟 cell and a T1 H cell all at once.
  - VP-B3: 天梁 巳 depends on the bound witness table, and Qing witnesses are never pooled without a ruling.
  - VP-B4: 廉貞 + 七殺 at 丑 / 未 has no 陷 cell.
  - VP-B5: 武曲 申 and 巳亥 are disjoint sets that never fire together unless both are ruled in.
  - VP-B6: under B-d, the T1 stem exception is either modelled or the result is withheld.
  - VP-B7: combo_34, combo_54 and combo_59 are unchanged by any ruling.
