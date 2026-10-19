# Tứ Hóa profile and operand decisions (R6)

Data: [TUHOA_PROFILE_DECISIONS.json](TUHOA_PROFILE_DECISIONS.json). Self-check: [counts.mjs](counts.mjs).

This packet is for the project owner, the domain reviewer and the Source Review panel. It lists the decisions they must make before any executable Tứ Hóa specification could be authorized.

- **No profile, default, table cell or outcome is selected.** Every decision lists its options; none is marked chosen.
- **The Ming witness is AI-only.** It is four reads by one model family (W1 transcription K), and no human has read the image. It is never treated as human-verified here.
- **No protected text.** Readings are star names. T1 appears only as locators. Qing text is cited by the committed excerpt file `source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt` and line.
- **States** are workflow states only: `OWNER_DECISION_PENDING`, `HUMAN_REVIEW_PENDING`, `PANEL_DECISION_PENDING`, `ENGINEERING_PENDING`, and `INDEPENDENT_CASE_DESIGN_PENDING` for the test requirements.

## 1. What the runtime does today (read only)

- `backend/src/data/tuHoaMap.json` is one 10 × 4 table.
  - It equals the iztro default (self-labelled 南派) in **40 of 40** cells.
  - It equals the Qing 全書 row except at **壬科**.
  - It equals the T1 text layer except at **辛權**.
  - It differs from the Ming AI row at **庚科, 庚忌 and 壬科**.
- There is **no profile selector**. `schools.json` lists `phi-tinh` as a research school only (`calculationApplied: false`).
- Placement logic: `engine/tuviRules.mjs:249-257` marks every palace that holds a listed star, keyed on `canYearIndex`.
- **The table is shared.** `knowledge/modernMajorMutagenBinding.js:389` closes the modern decadal mutagen binding if the natal table differs from the iztro default. Changing the natal table therefore also changes or closes the decadal layer (decision **TP-02**).
- A string scan of `formulaV1.mjs` found these formulas mentioning a Hóa star:
  - Hóa Khoa: 16, 18, 43
  - Hóa Quyền: 15, 16, 43
  - Hóa Kỵ: 15, 22, 24, 25, 37, 50, and 51 (in limitation text only)
  - The `SAT` roster also includes Hóa Kỵ.
- The combo_22 note says the table "never assigns Hóa Kỵ to Thiên Tướng". That holds for every column except the Ming AI 庚 row.

## 2. Witnesses

| Witness | Era / family | Edition and locator | Independence |
| --- | --- | --- | --- |
| MING_W1_K | Ming 全書 print | NAJ 子060-0001, 冊1 f76L c7–10, f77R c1–3; `w1_juan3_K.txt` L51–58 | **AI-only (4 reads, one model family), not human-verified.** A potentially independent edition. |
| MING_W1_J | same Ming copy, 卷五 lists | 冊2 f44R c4–8 etc.; `w1_juan5b_J.txt` J:132, 164, 165, 177–181 | AI-only; indirect (adverse star–stem lists, not a table) |
| QING_WS2 | Qing 全書 family | Wikisource 卷二 oldid 1963110; `ws2-1963110.txt`:21 (heading), :23, :25, :27, :29 | One Qing family (= WS1/WS3/W2/IZ3); underlying print not identified |
| QING_IZ3 | Qing 全書 family | iztro 卷三 transcription at 2f00e2ab0c80; `derived-juan3.txt`:237 | Same family as WS2; indirect list |
| T1_TANBIEN | modern Vietnamese | `tan-bien-retypeset-277-cover-1956`, §8.23 p.13–14, text layer L432, L438–449 | Separate profile; page image unchecked |
| IZTRO_DOC | modern software docs | `fortune/modern-minor/review-context.txt`:2529–2536 (南派 label :2535) | Same profile as IZTRO_CODE |
| IZTRO_CODE | modern software | `iztro-modern-2f00e2ab0c80`; `fortune/modern-decadal-mutagen/source-span.txt`:35–87 | Same profile as IZTRO_DOC |
| RUNTIME | — | `tuHoaMap.json` | **Comparison only. Not a witness.** |

## 3. Source/profile decision matrix (the four differing cells)

36 of the 40 cells agree across every column. The other four are below. **AI** marks an AI-only Ming reading. **ind.** marks indirect list evidence, not a table row.

### 庚科 (6 rows)

| Row | Witness | Reading | Locator |
| --- | --- | --- | --- |
| M-01 | MING_W1_K **AI** | 天同 | K:54; f76L c10 |
| M-02 | QING_WS2 | 太陰 | ws2-1963110.txt:25 |
| M-03 | T1_TANBIEN | 太陰 | T1 L444 p.14 |
| M-04 | IZTRO_DOC | 太陰 | review-context.txt:2532 |
| M-05 | IZTRO_CODE | 太陰 | source-span.txt:69 |
| M-06 | RUNTIME | Thái Âm | key 6 [2] |

### 庚忌 (9 rows)

| Row | Witness | Reading | Locator |
| --- | --- | --- | --- |
| M-07 | MING_W1_K **AI** | 天相 (the only witness for Hóa Kỵ on 天相) | K:54; f76L c10 |
| M-08 | MING_W1_J **AI, ind.** | 戌 list pairs 天同 with 庚; consistent with 天同 化忌 | J:178 (f44R c4–8) |
| M-09 | MING_W1_J **AI, ind.** | 酉 list pairs 天相 with 甲, 庚; weak | J:165 |
| M-10 | QING_WS2 | 天同 | ws2-1963110.txt:25 |
| M-11 | QING_IZ3 *ind.* | 戌 list pairs 天同 with 庚 | derived-juan3.txt:237 |
| M-12 | T1_TANBIEN | 天同 | T1 L444 p.14 |
| M-13 | IZTRO_DOC | 天同 | review-context.txt:2532 |
| M-14 | IZTRO_CODE | 天同 | source-span.txt:69 |
| M-15 | RUNTIME | Thiên Đồng | key 6 [3] |

**The Ming copy disagrees with itself on 庚** (wave-3.1 T07). Its 四化訣 row (AI) gives 天相 for 化忌. Its single clean 戌 list (AI) fits 天同, which is the Qing reading.

### 辛權 (6 rows)

| Row | Witness | Reading | Locator |
| --- | --- | --- | --- |
| M-16 | MING_W1_K **AI** | 太陽 | K:54 |
| M-17 | QING_WS2 | 太陽 | ws2-1963110.txt:25 |
| M-18 | T1_TANBIEN | 天梁 (text layer; page unchecked) | T1 L445 p.14; L627–638 |
| M-19 | IZTRO_DOC | 太陽 | review-context.txt:2532 |
| M-20 | IZTRO_CODE | 太陽 | source-span.txt:75 |
| M-21 | RUNTIME | Thái Dương | key 7 [1] |

### 壬科 (7 rows)

| Row | Witness | Reading | Locator |
| --- | --- | --- | --- |
| M-22 | MING_W1_K **AI** | 天府 (expanded from 府) | K:54; f76L c10 |
| M-23 | MING_W1_J **AI, ind.** | no clean test: favourable at 未, adverse at 酉 | J:132, J:164 |
| M-24 | QING_WS2 | 天府 (expanded from 府; the gloss is an inference) | ws2-1963110.txt:27 |
| M-25 | T1_TANBIEN | 左輔 | T1 L446 p.14 |
| M-26 | IZTRO_DOC | 左輔 | review-context.txt:2533 |
| M-27 | IZTRO_CODE | 左輔 | source-span.txt:81 |
| M-28 | RUNTIME | Tả Phù | key 8 [2] |

**Totals.** 28 rows: 7 AI-only Ming rows and 4 runtime comparison rows.

The idea that 府 and 輔 are homophones is a hypothesis. It is not evidence for either reading.

### Other documented divergences (no star cell differs)

| ID | What | Goes to |
| --- | --- | --- |
| OD-TH-01 | 戊科 is written 弼 without 左/右 in both 全書 editions; the others write 右弼 | TP-OP-01 |
| OD-TH-02 | In the Ming print the 己 stem glyph can also be read 巳; star cells are unaffected | HW-01 (optional) |
| OD-TH-03 | The heading gloss differs: Ming 挨次, Qing 挟火. Both key the table to 生年干 | none |
| OD-TH-04 | In the 乙, 丁 and 戊 rows, 太陰 is written 月 in the 全書 and 陰 in iztro. The 全書 庚 (Qing) and 癸 rows already use 陰 (ws2-1963110.txt:25, :27; K:57) | TP-OP-01 |
| OD-TH-05 | Tả Phụ (T1) vs Tả Phù (runtime): spelling only | none |

## 4. Decisions

| ID | Decision | Who | State | Depends on | Unblocks |
| --- | --- | --- | --- | --- | --- |
| **HW-01** | Read f76L c10 on the image: 庚 科/忌 (AI 同/相; Qing 陰/同) and 壬 科 (AI 府; modern 左) | DOMAIN_REVIEWER, role READER_MING | HUMAN_REVIEW_PENDING | — | SA-12; tuhoa_canh c1/c2/c10; tuhoa_nham c10; the whole Ming column |
| **SA-12** (= HWF-13, HW31-B-03, R4) | 庚: is the print variant, the edition's table, or an AI misread? | DOMAIN_REVIEWER | HUMAN_REVIEW_PENDING | HW-01 | Whether a Ming 庚 column exists; tuhoa_canh c10 |
| **SA-13** (= HW-09 辛 part) | 辛: does T1 p.14 print 天梁 or 太陽 for 化權? | DOMAIN_REVIEWER, role READER_VN | HUMAN_REVIEW_PENDING | — | The T1 column at 辛 |
| **TP-OP-01** (new; collects tuhoa_nham c3 and tuhoa_canh c3; = R7 c3-gloss) | Gloss, or explicit panel acceptance, for each of the 18 abbreviations in §4.1 | DOMAIN_REVIEWER, role READER_QING, or PANEL | HUMAN_REVIEW_PENDING | — | c3 for both candidates; the operand list for tests |
| **HW-10** (Tứ Hóa half) | Profile policy, in three parts (below) | OWNER | OWNER_DECISION_PENDING | — | c7 for both candidates; SA-14 option 1; any runtime change |
| **SA-14** | 壬: do 全書 clauses that test 化科 use 天府 (全書 row) or 左輔 (runtime)? | OWNER | OWNER_DECISION_PENDING | HW-10.a, TP-OP-01 | tuhoa_nham c7 |
| **TP-02** (new) | If the natal profile changes, which table do the decadal and annual layers use? | OWNER | OWNER_DECISION_PENDING | HW-10.c | TP-ENG-01 |
| **TP-03** (new; cross-linked with HW3-C-10, a related but different question) | Which year boundary fixes the birth-year stem for natal Tứ Hóa? | OWNER, with DOMAIN_REVIEWER input | OWNER_DECISION_PENDING | — | TR-G2; c3 completeness |
| **TP-04** (new; cross-linked with HW3-C-05) | Leap-month convention for the birth month. 左輔 and 右弼 (the runtime 化科 hosts for 壬 and 戊) are placed by month; the runtime uses a day-15 split (`tuviRules.mjs`:22–26, :157) | OWNER, with DOMAIN_REVIEWER input | OWNER_DECISION_PENDING | — | TR-G7; tuhoa_nham boundary properties |
| **TP-05** (new) | 子-hour / day-rollover convention (`schools.json` registers the non-default variant calc-ty-hour-next-day; R7 SP-BND-4 depends on it) | OWNER, with DOMAIN_REVIEWER input | OWNER_DECISION_PENDING | — | TR-G8; R7 SP-BND-4 |
| **SA-15** | Clauses naming a 化 that no stem produces (F3, F6, F7) | DOMAIN_REVIEWER | HUMAN_REVIEW_PENDING | HW31-A-02 (F6) | CIS-A-05/09/21 wording |
| **tuhoa_nham.c7** | Panel decision on the named scope 壬 化科 = 天府 (全書, natal) | PANEL | PANEL_DECISION_PENDING | HW-10.a, SA-14, TP-OP-01 (and HW-01 for any Ming claim) | One of seven unmet gates (R7 owns the dossier) |
| **tuhoa_canh.c7** | Panel decision on a Ming 庚 scope, if one survives | PANEL | PANEL_DECISION_PENDING | HW-01, SA-12, HW-10.a, TP-OP-01 | tuhoa_canh c7 |
| **HW-11** | Commission a search for a second 全書 print? (non-blocking) | OWNER | OWNER_DECISION_PENDING | — | Tests a Ming-only reading beyond one copy |
| **TP-ENG-01** (new; = R7 ENG-SELECTOR) | Engineering prerequisites (below) | OWNER authorizes | ENGINEERING_PENDING | HW-10, c7, TP-02 | Any executable specification |

TP-ENG-01 covers:

- a selector or a source-scoped evaluation path;
- coherence with the decadal binding;
- profile labels on outputs;
- the combo_22 note;
- reconciling the formula consumer list.

**Counts.** 15 decisions: OWNER 8, DOMAIN_REVIEWER 5, PANEL 2. Six are new: TP-OP-01, TP-02, TP-03, TP-04, TP-05 and TP-ENG-01. TP-ENG-01 is the same decision as R7's ENG-SELECTOR.

The other IDs are reused as recorded, with one exception. **HW-10** covers two questions in wave-2 (`knowledge-wave-2/HUMAN_REVIEW_QUEUE_DELTA.md`:20): whether to record formation names that no source attests, and which Tứ Hóa profile is the default. Only the Tứ Hóa half is prepared here, split into parts .a, .b and .c for the owner form. The formation-name half is out of scope here and stays as recorded.

**Calendar conventions (Lead ruling a).** TP-03 is related to HW3-C-10 (the year boundary for temporal rules) but is not the same question, and TP-04 is related to HW3-C-05 in the same way. All four IDs are kept. One owner session is recommended for TP-03, TP-04, TP-05, HW3-C-10 and HW3-C-05.

### 4.1 TP-OP-01 operand list

Each abbreviation was checked against the committed Qing rows (`ws2-1963110.txt`:23, :25, :27) and the Ming AI rows (K:52–54, :57). The star given for each is the **conventional expansion submitted for a gloss or panel acceptance**. It is not a decision. Rows are given as stem and slot.

| Abbreviation | Conventional star | Rows | Note |
| --- | --- | --- | --- |
| 廉 | 廉貞 | 甲 祿 | Written in full as 廉貞/廉贞 in the 丙 row. |
| 破 | 破軍 | 甲 權, 癸 祿 |  |
| 武 | 武曲 | 甲 科, 己 祿, 庚 權, 壬 忌 |  |
| 陽 / 阳 | 太陽 | 甲 忌, 辛 權 |  |
| 日 | 太陽 | 庚 祿 |  |
| 機 / 机 | 天機 | 乙 祿, 丙 權, 丁 科, 戊 忌 |  |
| 梁 | 天梁 | 乙 權, 己 科, 壬 祿 |  |
| 紫 | 紫微 | 乙 科, 壬 權 |  |
| 月 | 太陰 | 乙 忌, 丁 祿, 戊 權 | Only these three rows; see OD-TH-04. |
| 陰 / 阴 | 太陰 | 庚 科 (Qing only), 癸 科 | The Ming AI 庚 row has no 陰 (HW-01). |
| 同 | 天同 | 丙 祿, 丁 權, 庚 忌 (Qing), 庚 科 (Ming AI) |  |
| 相 | 天相 | 庚 忌 (Ming AI only) | Depends on HW-01. |
| 昌 | 文昌 | 丙 科, 辛 忌 |  |
| 曲 | 文曲 | 己 忌, 辛 科 | 曲 could name 文曲 or 武曲. The 己 row also has 武 (= 武曲) in its 祿 slot, so the expansion must be stated, not assumed. |
| 巨 | 巨門 | 辛 祿, 癸 權 | Written in full as 巨門/巨门 in the 丁 row. |
| 貪 / 贪 | 貪狼 | 戊 祿, 己 權 | Written in full as 貪狼/贪狼 in the 癸 row. |
| 弼 | 右弼 | 戊 科 | No 左/右 printed; OD-TH-01. |
| 府 | 天府 | 壬 科 | The modern profiles read 左輔 here (SA-14); HW-01 asks the Ming glyph. |

Stars written in full in the rows: 廉貞 (丙 忌), 巨門 (丁 忌), 貪狼 (癸 忌). Only the 甲 row is glossed in full by both editions (`ws2-1963110.txt`:29; K:58).

### HW-10 owner form (Tứ Hóa half only)

| Part | Question | Options (none selected) | Consequence |
| --- | --- | --- | --- |
| HW-10.a | May a separately named, source-scoped Tứ Hóa profile exist beside the runtime row? | Yes / No / Defer | **Yes:** the panel can decide tuhoa_nham c7 and SA-14 option 1. **No:** SA-14 is limited to labelled substitution or hold, and tuhoa_nham c7 cannot accept its proposed scope (a separately named 全書 profile). The panel can only reject or return it, so c7 stays NOT_MET unless the candidate is re-scoped. **Defer:** c7 stays NOT_MET. |
| HW-10.b | What is the runtime row called? | iztro default (南派) / T1-based (equal except 辛權) / composite with witnesses per cell / Defer | Fixes the label used in c7 records; no cell changes |
| HW-10.c | Which profile is the natal default, if any? | P-RUNTIME / P-QING / P-MING (only after HW-01 and SA-12) / P-T1 (only under one SA-13 outcome) / no default, every output labelled / Defer | P-QING: 壬科 moves to 天府; READINESS records the 化科 palace differing in 22,968 of 25,056 壬 inputs. P-MING also changes 庚科 and 庚忌. Both affect the decadal binding (TP-02). |

HW-10.c is **not** needed for a named-scope Source Review. It is needed before any runtime table change.

### Recommended order

1. In parallel: HW-01, SA-13, TP-OP-01, HW-10.a, HW-10.b, TP-03, TP-04, TP-05. TP-03, TP-04 and TP-05 can share one owner session with HW3-C-10 and HW3-C-05.
2. Then SA-12 (after HW-01), SA-14 (after HW-10.a and TP-OP-01), and SA-15.
3. Then the panel: tuhoa_nham.c7 and tuhoa_canh.c7.
4. Only before a runtime change: HW-10.c, TP-02, TP-ENG-01.
5. Optional: HW-11.

## 5. Conditions that need a chosen profile

| ID | Condition | Where the columns split | Decisions |
| --- | --- | --- | --- |
| CP-01 | Rules testing 化科 or 化忌 for 庚 births | Ming AI vs all others | HW-01, SA-12, HW-10 |
| CP-02 | Rules testing 化科 for 壬 births, or 化科 on 天府 or 左輔 | 全書 vs T1/iztro/runtime | SA-14, TP-OP-01, HW-10 |
| CP-03 | Rules testing 化權 for 辛 births | T1 text layer vs all others | SA-13 |
| CP-04 | Hóa Kỵ on 天相 (the combo_22 school variant) | Ming AI 庚 row only | HW-01, SA-12, TP-ENG-01 |
| CP-05 | Decadal or annual stem 四化 | Modern iztro only; no classical or T1 witness | TP-02, HQ-02 |
| CP-06 | Flying or palace-stem 四化 | No witness read | none here |
| CP-07 | A 化 the birth stem cannot produce (F3, F6, F7) | Not computable under any column | SA-15 |
| CP-08 | Births near the year boundary | Decides which row applies at all | TP-03, HW3-C-10 |
| CP-09 | Births in a leap lunar month | Which month places 左輔/右弼 and the other month-keyed stars | TP-04, HW3-C-05 |
| CP-10 | Births in the 子 hour (clock 23:00–00:59) | Which day and hour place the day- and hour-keyed host stars | TP-05 |

## 6. Test requirements for a future human-designed set

State: `INDEPENDENT_CASE_DESIGN_PENDING`. These are properties, not c9 cases. No engine was run and no outcome is stated beyond what the witnesses list. The case-design protocol belongs to R9.

**General properties**

- **TR-G1 (row completeness).** For each stem, exactly the four stars the named profile lists carry the four Hóa, in 祿, 權, 科, 忌 order, using the operands accepted in TP-OP-01.
- **TR-G2 (year boundary).** Include births on both sides of the TP-03 boundary. Their expected rows are NOT_DETERMINED until TP-03 is decided.
- **TR-G3 (natal scope).** A natal test asserts nothing about decadal or annual 四化.
- **TR-G4 (invariance).** Switching profile changes none of the 36 agreeing cells.
- **TR-G5 (F3/F6/F7).** No case encodes these as computable unless SA-15 decides them.
- **TR-G6 (attachment).** The Hóa is reported in the palace that holds the listed star.
- **TR-G7 (leap month).** Include leap-month births on both sides of any split day TP-04 names. Host-palace expectations are NOT_DETERMINED until TP-04 is decided.
- **TR-G8 (子 hour).** Include births at clock hours 23 and 0. Expectations are NOT_DETERMINED until TP-05 is decided.

**Per profile option**

| Option | Positive | Negative | Boundary |
| --- | --- | --- | --- |
| P-QING | 壬: 天府 carries 化科 (if TP-OP-01 accepts 府 = 天府) | 壬: 左輔 does not carry 化科; other stems = runtime | 天府 and 左輔 in the same palace (2,088 of 25,056 壬 inputs per READINESS) vs in separate palaces |
| P-MING | 庚: 天同 化科, 天相 化忌; 壬: 天府 化科. Only after HW-01 and SA-12 | 庚: 太陰 is not 化科 and 天同 is not 化忌 | Competing hosts in the same palace (天同/太陰, 天相/天同, 天府/左輔). The designer computes reachability; it is not computed here. |
| P-T1 | 辛: 天梁 化權, only under the SA-13 outcome "T1 profile cell" | Under the other SA-13 outcomes, no 辛 case expects 天梁 | 天梁 and 太陽 in the same palace |
| P-SCOPED | A 全書 clause on a 壬 chart is evaluated with 天府 | Displayed marks stay 左輔 化科; clauses from other sources do not use the 全書 row | The same input under a 全書 clause and a non-全書 clause; labels show which row was used |
| P-RUNTIME | Every cell equals tuHoaMap.json | A 全書 clause evaluated with this row is never labelled a 全書 reading | The decadal result is unchanged when only the natal label changes (TP-02) |

## 7. Uncertainties

- **The whole Ming column is AI-only.** Until HW-01, any Ming–Qing agreement (for example 壬 天府) is the agreement of two editions with one side unverified.
- **The 府 = 天府 and 同/相 expansions are conventions**, not glosses (TP-OP-01).
- **The T1 辛 cell rests on the text layer only** (SA-13).
- **The year boundary is open.** No input read states it for the Tứ Hóa stem, and it is not among the recorded gates of either candidate (TP-03).
- **The formula consumer list here is a string scan.** It differs from the wave-3 list at 45, 15, 25, 37 and 51 and is not a reachability analysis.
- **The co-location counts for 庚 and 辛 were not computed.** The 壬 figures (22,968 and 2,088 of 25,056) are quoted from READINESS.json.
