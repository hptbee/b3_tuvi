# Decision tables (semantic and conditional adjudication, Agent B3)

Data: [ADJUDICATION_QUESTIONS.json](ADJUDICATION_QUESTIONS.json). One table per question. **No outcome is selected.** "Permits" states what an outcome would make technically possible in a later, separately authorized step; it is not an authorization. Every row is `HUMAN_REVIEW_NEEDED` or `OWNER_DECISION_NEEDED`; `ENGINEERING_READY` is NO and `RELEASE_AUTHORIZED` is NO throughout.

| Question | Topic | Merges | Status | Executable | Formula reachability |
| --- | --- | --- | --- | --- | --- |
| [SA-01](#sa-01) | R10: whole-entry vs attribute-level support | HWF-01, HWSR-08, HW31-C-06, R10 | OWNER_DECISION_NEEDED | NO | NOT_A_FORMULA |
| [SA-02](#sa-02) | R10 sub-question: clause scope of the 太陽 trait in W2:164 | HWF-03 | HUMAN_REVIEW_NEEDED | NO | NOT_A_FORMULA |
| [SA-03](#sa-03) | R10 sub-question: TA-07 lexical identity without a stating locator | HWF-02 | OWNER_DECISION_NEEDED | NO | NOT_A_FORMULA |
| [SA-04](#sa-04) | 陷 vs 閑宮: what 閑宮 / 落閑 means in 全書 clauses | HWF-04, HW31-C-12(a), R1 | HUMAN_REVIEW_NEEDED | NO | NOT_MODELLED |
| [SA-05](#sa-05) | 陷地 referent where the 全書 grade rows have no 陷 (七殺, 武曲, 廉殺 seat) | HWF-06, HW31-A-10, HW31-B-06 | HUMAN_REVIEW_NEEDED | NO | NOT_REACHABLE_IN_RUNTIME |
| [SA-06](#sa-06) | Brightness conditions: may a clause from one profile be evaluated with another profile's grades? | HW31-C-12(b) | OWNER_DECISION_NEEDED | NO | PARTLY |
| [SA-07](#sa-07) | Branch-specific interpretation vs brightness: 天梁 at 申 (B4D03) | HWF-10, B4D03 | HUMAN_REVIEW_NEEDED | NO | MARK_ONLY |
| [SA-08](#sa-08) | Brightness conditions: 天機 Ming chart cells (B4D08) | HWF-11, B4D08 | HUMAN_REVIEW_NEEDED | NO | MARK_ONLY |
| [SA-09](#sa-09) | Brightness conditions: 太陰 at 未 and whether a 陷地 list is a grade or a 反背 / phase rule (B10D18) | HWF-12, B10D18 | HUMAN_REVIEW_NEEDED | NO | MARK_ONLY |
| [SA-10](#sa-10) | Brightness conditions: 太陰 at 寅 (W2 internal dispute; Ming–Qing polarity) | HW31-A-11 | HUMAN_REVIEW_NEEDED | NO | MARK_ONLY |
| [SA-11](#sa-11) | Brightness conditions: day/night birth and its precedence over the branch grade | HW3-C-11 | HUMAN_REVIEW_NEEDED | NO | NO_BIRTH_TIME_OPERAND |
| [SA-12](#sa-12) | Tứ Hóa 庚: Ming 四化訣 row vs Ming 卷五 lists | HWF-13, HW-01, HW31-B-03, R4 | HUMAN_REVIEW_NEEDED | NO | CONSUMERS_CHANGE_IF_TABLE_CHANGED |
| [SA-13](#sa-13) | Tứ Hóa 辛: T1 text-layer 化權 cell | HW-09 | HUMAN_REVIEW_NEEDED | NO | NO_RUNTIME_CHANGE |
| [SA-14](#sa-14) | Tứ Hóa 壬: 全書 天府化科 vs T1/iztro/runtime 左輔 | T07 (壬 half) | OWNER_DECISION_NEEDED | NO | YES |
| [SA-15](#sa-15) | Source-specific exceptions that presuppose a Tứ Hóa cell no table provides | HW31-A-02(b), R5 | HUMAN_REVIEW_NEEDED | NO | NO |
| [SA-16](#sa-16) | Branch-specific interpretation vs brightness: 巨門 at 辰戌 (grade, stem exception, 四殺 clause) | HW3-A-06 (陷 scope part) | HUMAN_REVIEW_NEEDED | PARTLY | REACHABLE_WITHOUT_GRADE |
| [SA-17](#sa-17) | Branch-specific interpretation vs brightness: 貪狼 子午卯酉 with the birth-year triad note | — (new) | HUMAN_REVIEW_NEEDED | STRUCTURALLY_SPECIFIABLE_UNDER_EITHER | NOT_MODELLED |
| [SA-18](#sa-18) | Conditional specs blocked by unresolved operands: 殺 / 刑殺 / 羊殺 / 大耗 / 破耗 / 四殺 | HW31-A-08, HW3-A-06 (quantifier part) | HUMAN_REVIEW_NEEDED | NO | YES (runtime set differs) |
| [SA-19](#sa-19) | Conditional specs blocked by unresolved operands: 遷移 modifier layers and the scope of 會 | HW31-A-09, R6 | HUMAN_REVIEW_NEEDED | NO | NOT_MODELLED |
| [SA-20](#sa-20) | Conditional specs blocked by unresolved operands: combo_30 日月藏輝 (反背 list, 巨暗, 逢) | HW31-B-04, HW3-A-12, HW3-B-12 | OWNER_DECISION_NEEDED | NO | NEVER_FIRES |
| [SA-21](#sa-21) | Conditional specs blocked by unresolved operands: 天空 / 空亡 identity | HW3-B-02, HW3-B-09, R2 | HUMAN_REVIEW_NEEDED | NO | OPERAND_DEPENDENT |
| [SA-22](#sa-22) | Source-specific exceptions: scope of the Thạch Trung Ẩn Ngọc base/advanced ("two-tier") claim | B1 R850734-002, B1 R850734-004, B1 R850734-020 | HUMAN_REVIEW_NEEDED | NO | YES (base and grade encoded) |
| [SA-23](#sa-23) | Source-specific exceptions: Nhật Lệ Trung Thiên base/grade split and the stem conditions at 卷三 L380 | B1 R850734-013, B1 R850734-029 | HUMAN_REVIEW_NEEDED | NO | YES (no stem condition) |
| [SA-24](#sa-24) | Source-specific exceptions: Thủy Trừng Quế Ngạc "needs only" scope and 卷三 L386 (stem and night-birth note) | B1 R850734-014, B1 R850734-030, B1 R850734-035 | HUMAN_REVIEW_NEEDED | NO | YES (no stem or birth-time condition) |

## SA-01

**R10: whole-entry vs attribute-level support**

- Existing IDs merged: HWF-01, HWSR-08, HW31-C-06, R10. Linked: HW31-C-02, R9, CR-01, HW31-C-01.
- Minimum human question: Is the unit of legacy-meaning classification the single attribute, the whole palace entry, or both recorded side by side?
- Executable: NO. A classification-standard question, not a predicate. Even an entry flag would need a brightness profile (SA-06) and a day/night definition (SA-11) before any chart-level use.
- Formula reachability: NOT_A_FORMULA. The two entries are SERVED_BY_API (LEGACY_MEANING_AUDIT.json apiExposure for TD-08/TD-09/TA-07/TA-08) on every chart with that star in Mệnh, independent of brightness. formulaV1.mjs has no rule over these entries.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| (a) Attribute only | Keeping TD-08, TD-09 and TA-08 SOURCE_SUPPORTED (TA-07 still subject to SA-03); recording R10 as answered at attribute level. | Any edit of legacy-stars.v1.json or change to what the API serves. |
| (b) Entry only | Reclassing the two entries (:68, :91) as flattening conditions and recomputing audit totals with the audit builder. | Withholding or rewriting served text (HW31-C-01 governs that). |
| (c) Both side by side | Adding an entry-level flag ENTRY_OMITS_ADVERSE_BRANCH to the audit schema while attribute classes stay; R10 closes as two labels. | Using the flag as a runtime predicate; the flag records an omission, not a chart condition. |
| (d) No decision | Nothing; R10 stays OPEN and both labels stay in their tracks. | Reporting "0 contradicted" or SOURCE_SUPPORTED as settled. |

## SA-02

**R10 sub-question: clause scope of the 太陽 trait in W2:164**

- Existing IDs merged: HWF-03. Linked: TD-08, SA-01.
- Minimum human question: In W2:164, is the trait clause within the scope of 太陽入廟?
- Executable: NO. Reading question.
- Formula reachability: NOT_A_FORMULA. Affects only the TD-08 class.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| In scope | Recording W2:164 as a 入廟-conditioned layer; under R3 TD-08 stays SOURCE_SUPPORTED via QA:duong:7; under the HW31-C-02 most-restrictive rule it becomes WITH_CONDITIONS. | Treating QA:duong:7 as conditioned. |
| General description | Citing W2:164 as a second unconditioned layer for TD-08. | Changing the entry-level finding of SA-01 (the 陷 branch is still omitted). |
| Undeterminable | Citing only QA:duong:7 for TD-08. | Citing W2:164 as unconditioned support. |

## SA-03

**R10 sub-question: TA-07 lexical identity without a stating locator**

- Existing IDs merged: HWF-02. Linked: TA-07, R10.
- Minimum human question: May a lexical identity stay SOURCE_SUPPORTED with a locator that implies but does not state it?
- Executable: NO. Locator policy question.
- Formula reachability: NOT_A_FORMULA. TA-07 is SERVED_BY_API.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Yes, with a replacement locator | Replacing W2:74 with QA:am:3 or W2:265 in a new record (frozen records are not edited). | Claiming the replacement states the identity verbatim. |
| Convention class | A lexical-convention label with no source locator. | SOURCE_SUPPORTED wording. |
| No | Reclassing TA-07 to INSUFFICIENT_EVIDENCE in a new audit run. | Changing served text. |

## SA-04

**陷 vs 閑宮: what 閑宮 / 落閑 means in 全書 clauses**

- Existing IDs merged: HWF-04, HW31-C-12(a), R1. Linked: HWF-05, HW31-A-10, HW31-B-06, HW3-B-12, CR-02, TV-24.
- Minimum human question: In 全書 clauses, is 閑宮 (i) only the W2:56-60 list cells, (ii) a not-strong grade distinct from 陷, (iii) the same as 陷, or (iv) layer-dependent; and at 貪狼辰, 七殺辰 and 紫微亥, does the list or the grade row govern a 閑-keyed clause?
- Prerequisites: HWF-05.
- Executable: NO. No definition of 閑 exists that a predicate could test; even reading (i) gives cells only for eight stars and nothing for verse uses of unlisted stars.
- Formula reachability: NOT_MODELLED. formulaV1.mjs has no 閑 grade. Its only brightness gate is BRIGHT = M/V/Đ (formulaV1.mjs:8) read from starStatus.json (T1 profile) in combo_34 (hostAspect, :773-776), combo_54 (hostAspect, :17-25, :1127-1145) and combo_59 (Tử Vi, :1204-1224). starStatus.json grades 紫微 子 B, 辰 V, 亥 B; 七殺 辰 H, 亥 V; 武曲 申 V. The legacy Tử Vi Hãm Địa rule (TV-24, legacy-stars.v1.json:42-43) is NOT_SERVED_BY_API.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| (i) List cells only | A 閑 label on the 15 list cells for the eight list stars, as its own label (not 陷). Verse 閑宮 for unlisted stars stays undefined. TV-24 still needs a separate yes/no on whether this label counts as Hãm Địa. | Satisfying a 陷-keyed clause with a 閑 cell. |
| (ii) Distinct not-strong grade | A distinct grade token 閑 in a 全書 profile, usable only by clauses that name 閑. TV-24 maps to CONTRADICTED under the HW31-C-12 option list. | Using 閑 cells as 陷 referents (SA-05 options b would be closed). |
| (iii) Same as 陷 | 閑 cells satisfying 陷-keyed clauses inside a 全書 profile only; 七殺 辰亥 and 武曲 申 become candidate referents for SA-05; TV-24 maps to SCHOOL_SPECIFIC. Requires the conflict-cell sub-decision. | Evaluating with T1 grades (SA-06) or treating the equivalence as source-stated. |
| (iv) Layer-dependent | Per-layer definitions; each clause would carry a layer tag before any spec. | A single global 閑 predicate. |
| Conflict cells: list governs | 閑 at 貪狼辰, 七殺辰, 紫微亥 for 閑-keyed clauses. | Changing the W2 grade rows. |
| Conflict cells: grade row governs | Excluding those three cells from any 閑 set. | Dropping them from the list record. |
| No decision | Held clauses stay held (CIS-A-01, 03, 15, 22). | Any 閑- or 陷-keyed predicate for these stars. |

## SA-05

**陷地 referent where the 全書 grade rows have no 陷 (七殺, 武曲, 廉殺 seat)**

- Existing IDs merged: HWF-06, HW31-A-10, HW31-B-06. Linked: HW3-A-02, R1, T06, SA-04, HW31-A-07.
- Minimum human question: For the 七殺 and 武曲 陷地 verses and the 路上埋屍 note, which referent of 陷地 applies: grade rows, the 閑 list, a non-branch clause sense, T1 hãm, or the Ming 巳亥 gloss (武曲 only)?
- Prerequisites: SA-04, HWF-05.
- Executable: NO. No referent is defined. Under (a) or (c) there is nothing to test; under (b), (d) or (e) a branch set exists but needs SA-04 or SA-06 first.
- Formula reachability: NOT_REACHABLE_IN_RUNTIME. CIS-A-01, 03, 15 and 22 hold these clauses (runtimeAuthorization NONE). formulaV1 combo_50 lo_bang_mai_thi is INTERNAL_ONLY, publicEligible false, same-palace only, and adds no 化忌 or 陷 (formulaV1.mjs:1072-1089). combo_20 hung_tu_trieu_vien is DISABLED (:480-490). Under the runtime T1 table starStatus.json gives 七殺 H at 卯辰酉戌 and 武曲 H at 巳亥, so a T1-graded evaluation would be reachable, but these are 全書 clauses.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| (a) Grade rows | Recording these clauses as structurally unreachable in a 全書 profile. | Any adverse reading from them. |
| (b) 閑 list | Referents 七殺 辰亥 and 武曲 申, only if SA-04 permits 閑 to satisfy 陷-keyed clauses, and subject to the 七殺 辰 conflict cell. | Extending the list to unlisted stars. |
| (c) Clause sense | Keeping the text as historical, non-executable. | A branch predicate. |
| (d) T1 hãm | Cross-profile evaluation only if SA-06 allows it, labelled as T1-graded: 七殺 卯辰酉戌, 武曲 巳亥. | Calling the result a 全書 reading. |
| (e) Ming gloss 巳亥 (武曲) | A 武曲-only referent, AI-only until HWF-05 is read. | Applying it to 七殺. |
| combo_20/50 (a) or (c) | Treating the aggravator as 化忌 only (丙 years for 廉貞), which favours HW3-A-02 (c). | An unconditional adverse 路上埋屍 reading at 未. |
| combo_20/50 (b) | Nothing until the other star or palace is named. | Guessing the operand. |

## SA-06

**Brightness conditions: may a clause from one profile be evaluated with another profile's grades?**

- Existing IDs merged: HW31-C-12(b). Linked: HQ-08 (STRICT option), HW-02, HW-10, HW31-A-10, CP-B1 (BRIGHTNESS_PROVENANCE), PROFILE_COMPATIBILITY knob "Brightness (14 majors)".
- Minimum human question: May a clause sourced to one profile be evaluated with brightness grades from another profile, and if so under which labelling or cell restriction?
- Executable: NO. A policy question. No predicate is proposed.
- Formula reachability: PARTLY. formulaV1 reads brightness only through BRIGHT = M/V/Đ (formulaV1.mjs:8) in combo_34, combo_54 and combo_59, all defaultProfile tan-bien, so they are T1 clauses on a T1 table (consistent binding). starStatus.json marks are also shown in chart output (BRIGHTNESS_PROVENANCE §2, tuviRules.mjs:114-116). The legacy rules column (TD-15, TD-17, TV-23, TV-24) is NOT_SERVED_BY_API.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Strict binding | Evaluating 全書 clauses only against a 全書 table; recording them as unevaluable in the current runtime; relabelling the runtime table as T1 (CP-B1) as a separate engineering decision. | Choosing which 全書 table, or a default profile. |
| Mixing with labels | Evaluating a 全書 clause with T1 grades if the output names both profiles. | Presenting the result as a 全書 reading. |
| Polarity-agreeing cells only | Cross-profile evaluation at cells where both profiles share polarity; disputed cells return no match. | Treating 閑, 平和, 不得地 or 利益 as either polarity (BRIGHTNESS_PROVENANCE :7). |
| HW31-C-12(b): label legacy rules T1 | Tagging TD-15/TD-17 as T1-profile statements in the audit. | Serving the rules column. |
| No decision | Every brightness-keyed 全書 clause stays held. | Any cross-profile evaluation. |

## SA-07

**Branch-specific interpretation vs brightness: 天梁 at 申 (B4D03)**

- Existing IDs merged: HWF-10, B4D03. Linked: HW-02, HQ-08, CR-05.
- Minimum human question: Does W2:341 grade 天梁 入廟 at 申, or name the branches where the 機日昌 configuration counts as 入廟?
- Executable: NO. Under FORMATION a predicate would need the 機日昌 relation, which is unstated.
- Formula reachability: MARK_ONLY. starStatus.json 天梁 申 = V (T1). No formulaV1 rule tests 天梁 brightness; combo_39 tho_tinh_nhap_mieu tests 子午 only (formulaV1.mjs:869-885).

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Grade | Recording a 全書-internal conflict at 申 (table 陷 vs verse 入廟). | Choosing either pole as default (HQ-08). |
| Formation branches | Recording the 全書 as uniformly 陷 at 申; the runtime vượng becomes a pure T1 profile difference; a formation spec would first need the relation operand. | Writing that formation spec now. |
| Undeterminable | Keeping B4D03 OPEN as is. | Narrowing B4D03. |

## SA-08

**Brightness conditions: 天機 Ming chart cells (B4D08)**

- Existing IDs merged: HWF-11, B4D08. Linked: HW-02, HQ-08.
- Minimum human question: In the Ming 十二宮廟旺 chart (冊1 f89R), is 机 under 廟 or 旺 at 酉, and does any 未 cell contain 机?
- Executable: NO. Reading question; the semantic decision (profile) is HQ-08 and is not asked.
- Formula reachability: MARK_ONLY. starStatus.json 天機: 丑 Đ, 未 Đ, 酉 M, 寅 H, 亥 H. No formulaV1 rule tests 天機 brightness.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| 酉 廟 | Recording a same-polarity grade-word difference Ming vs Qing (not a hard conflict, R2). | Any polarity claim. |
| 酉 旺 | Recording Ming = Qing at 酉. | — |
| 机 found in a 未 cell | Filling the Ming 未 cell with the grade printed. | Changing the 全書-vs-T1 polarity finding at 丑未 unless the grade differs. |
| Illegible | Keeping the cells AI-only. | — |

## SA-09

**Brightness conditions: 太陰 at 未 and whether a 陷地 list is a grade or a 反背 / phase rule (B10D18)**

- Existing IDs merged: HWF-12, B10D18. Linked: HW31-B-07, HW3-B-12, SA-20.
- Minimum human question: Is the Q&A list of 太陰 陷地 branches a branch grade comparable with W2:257, or a phase / 反背 rule of another kind?
- Prerequisites: HW31-B-07.
- Executable: NO. If 反背 is a separate category, a predicate needs a chosen 反背 list (HW3-B-12: L1, L2, L3 differ).
- Formula reachability: MARK_ONLY. starStatus.json 太陰 未 = Đ. combo_30's Moon clause is unsatisfiable under every reading (T01; formulaV1.mjs:687-716), so no formula outcome changes.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Branch grade | Recording a 全書-internal conflict at 未 (list 陷 vs grade line 利益 / chart 得地). | Choosing a pole. |
| Phase / 反背 rule | A separate 反背 category for clauses that name 反背, once a list is chosen (HW3-B-12). | Using it to satisfy 陷-keyed clauses. |
| Human states 反背 = 陷 | 陷-keyed 全書 clauses could take the list as referent inside a 全書 profile. | Applying it under T1. |
| Undeterminable | B10D18 stays OPEN. | — |

## SA-10

**Brightness conditions: 太陰 at 寅 (W2 internal dispute; Ming–Qing polarity)**

- Existing IDs merged: HW31-A-11. Linked: HW-02, CIS-A-07, CIS-A-18.
- Minimum human question: Is the W2:255 寅 entry a copying problem, and does the Ming 卷五 row print 陷 at 寅?
- Executable: NO. CIS-A-07 holds the 寅 clause.
- Formula reachability: MARK_ONLY. starStatus.json 太陰 寅 = H. No formulaV1 rule tests 太陰 brightness.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| W2:255 is a copy problem | Recording the Qing side as WS3 旺 only; W2 is internally consistent with its verse. | Editing W2. |
| Not a copy problem | Recording W2 as internally inconsistent at 寅. | — |
| Ming prints 陷 | Recording a cross-edition polarity conflict at 寅. | Choosing a pole. |
| Ming prints otherwise | Correcting the Ming AI cell in a new record. | — |

## SA-11

**Brightness conditions: day/night birth and its precedence over the branch grade**

- Existing IDs merged: HW3-C-11. Linked: TD-16, CIS-A-06, PS-A-07, PS-A-42, HWF-03, SA-24.
- Minimum human question: Which hours count as day and night birth for these clauses, and does the day/night condition replace, combine with, or stand apart from the branch grade?
- Executable: NO. Birth-hour boundary undefined.
- Formula reachability: NO_BIRTH_TIME_OPERAND. formulaV1 combo_09 nguyet_lang_thien_mon (tan-bien, formulaV1.mjs:235-250) and combo_61 thuy_trung_que_ngac (classical, :1241-1256) test branch + 太陰 only. The proposals PS-A-07 and PS-A-42 carry NIGHT from the 全書 notes (W1 一十四等訣; WS3:386); for PS-A-42 the scope of the WS3 note is open (SA-24), and WS1:40 itself has no night condition. The legacy "(ban ngày)" qualifier (TD-16) is NOT_SERVED_BY_API.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| (a) Sourced list found | A birthTime operand with that source's list, inside that profile. | Using it for other profiles. |
| (b) Named convention | A labelled B3 convention as an operand. | Labelling it as source-stated; using 六陽時/六陰時. |
| (c) Unevaluable | Recording night-keyed specs as non-executable; noting that combo_09/61 runtime forms are not the 全書 forms. | Adding a night gate to combo_09/61. |
| Precedence: replaces / combines / separate | Encoding the 太陽 day/night clause accordingly once a boundary exists. | Inferring precedence from W2:164 prose. |

## SA-12

**Tứ Hóa 庚: Ming 四化訣 row vs Ming 卷五 lists**

- Existing IDs merged: HWF-13, HW-01, HW31-B-03, R4. Linked: T07, HW-10, HW-11, CR-05.
- Minimum human question: If the print reads 同相 at f76L c10 and 天同庚 in the 戌 list, is 同相 a print variant of this edition rather than the table its 卷五 compiler used?
- Prerequisites: HWF-13 reading.
- Executable: NO. A table cell question. No table change is authorized; the default table is HW-10 and not asked.
- Formula reachability: CONSUMERS_CHANGE_IF_TABLE_CHANGED. tuHoaMap.json key "6" = Thái Dương, Vũ Khúc, Thái Âm, Thiên Đồng (= 陰同). 化科 consumers combo_16, combo_18, combo_43 would move from 太陰 to 天同 for 庚 under a Ming row. combo_22 would not become reachable by a table change alone: its school-tuong-hoa-ky variant is marked unsupported (formulaV1.mjs:529-538), resolveRuntime returns evaluable false for unsupported variants (:1327-1334), and combo_22 has defaultProfile null (:520). Under a Ming row only the stated reason for unsupported would no longer hold.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Reads 同相 + 天同庚; judged a print variant | A MING_W1 column labelled "print variant, inconsistent with own 卷五". | Changing tuHoaMap.json or choosing a default (HW-10). |
| Reads 同相 + 天同庚; judged the edition's table | Recording the Ming print as internally inconsistent with no preferred row. | Same. |
| Reads 陰同 | Recording the AI read as a misreading after Lead recording; the 庚 variant disappears from the matrix. | — |
| Reads 同相, list not 天同庚 | Recording a consistent Ming edition variant. | Changing the runtime. |
| Illegible | Keeping the cell AI-only (HW-11 would test it). | — |

## SA-13

**Tứ Hóa 辛: T1 text-layer 化權 cell**

- Existing IDs merged: HW-09. Linked: TU_HOA_VARIANT_MATRIX 辛權, SA-15 (F7).
- Minimum human question: Does T1 p.14 print 天梁 or 太陽 as the 辛 化權 star, and if 天梁, is it a printing error?
- Executable: NO. Reading question.
- Formula reachability: NO_RUNTIME_CHANGE. tuHoaMap.json key "7" = Cự Môn, Thái Dương, Văn Khúc, Văn Xương (= 全書 = iztro). No outcome changes the runtime unless a T1-only Tứ Hóa profile is adopted (HW-10).

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Prints 太陽 | Recording the cell as a text-layer error; all profiles agree at 辛. | — |
| Prints 天梁; printing error | Recording a T1 erratum. | A T1 profile cell. |
| Prints 天梁; T1 profile cell | A T1 column value distinct from the runtime. | Changing the runtime. |

## SA-14

**Tứ Hóa 壬: 全書 天府化科 vs T1/iztro/runtime 左輔**

- Existing IDs merged: T07 (壬 half). Linked: SR-C-03, HWSR-04, HWF-09, HW-10, HW-01, PROFILE_COMPATIBILITY knob "Tứ Hóa table".
- Minimum human question: For 全書-sourced clauses that test 化科 on 壬 births, is 化科 carried by 天府 (the 全書 row) or by the runtime table's 左輔?
- Executable: NO. Binding question; no table change.
- Formula reachability: YES. tuHoaMap.json key "8" = Thiên Lương, Tử Vi, Tả Phù, Vũ Khúc. combo_16 tam_ky_gia_hoi, combo_18 khoa_minh_loc_am and combo_43 giap_de_dang_khoa read Hóa Khoa (formulaV1.mjs:395-409, :425-443, :937-955), so on 壬 charts they follow 左輔.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Source-scoped: 天府 for 全書 clauses | Evaluating those clauses with the 全書 row inside a 全書 profile only; runtime marks unchanged. | Changing tuHoaMap.json. |
| Runtime table for all | Evaluating 全書 clauses with 左輔, labelled as a profile substitution. | Calling the output a 全書 reading. |
| Emend one side | Nothing without a witness that states the emendation. | Using the homophone hypothesis. |
| No decision | SR-C-03 stays BLOCKED on this point. | — |

## SA-15

**Source-specific exceptions that presuppose a Tứ Hóa cell no table provides**

- Existing IDs merged: HW31-A-02(b), R5. Linked: CIS-A-09, CIS-A-21, CIS-A-05, TU_HOA F3, F6, F7, SA-16.
- Minimum human question: In clauses that name a 化 the birth stem cannot produce, is the 化 word a generic outcome, a non-natal transformation, or a textual variant?
- Prerequisites: HW31-A-02 paleographic part for F6.
- Executable: NO. Not computable under any table as worded.
- Formula reachability: NO. No formulaV1 rule encodes these clauses; tuHoaMap.json gives 丁 天同 化權, 辛 巨門 化祿, and no 太陽 化科.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Generic outcome word | Re-keying the clause on branch + stem only (e.g. 天同戌 + 丁), as the Qing 反背/化吉 wording already does. | Testing a natal 化忌/化科 cell. |
| Non-natal 化 | Nothing natal; the clause becomes temporal and waits on the temporal profile (HQ-02). | Natal evaluation. |
| Textual variant | Recording the Qing wording as the computable form and the Ming wording as a variant. | Emending the Ming record. |
| Not computable | Recording the three clauses as held permanently. | Any predicate. |

## SA-16

**Branch-specific interpretation vs brightness: 巨門 at 辰戌 (grade, stem exception, 四殺 clause)**

- Existing IDs merged: HW3-A-06 (陷 scope part). Linked: CIS-A-05, PS-A-36, combo_49, SA-15 (F7), SA-18, PROFILE_COMPATIBILITY knob "四殺 roster".
- Minimum human question: In the 巨門 四殺 clause, is 陷 巨門's own grade at its seat or the outcome, and does the 辰戌 stem exception override that clause?
- Prerequisites: SA-18.
- Executable: PARTLY. The stem exception names branch + stem only (structurally specifiable). The 四殺 clause needs the 陷 scope, a profile table (SA-06) and the 四殺 roster (SA-18). No predicate is proposed here.
- Formula reachability: REACHABLE_WITHOUT_GRADE. formulaV1 combo_49 cu_phung_tu_sat (VARIANT, sprint9c-span, formulaV1.mjs:1052-1071) has no brightness gate and fires at any 巨門 Mệnh branch with the three groups. starStatus.json 巨門: 丑 H, 辰 H, 巳 H, 未 H, 戌 H. combo_15 thach_trung_an_ngoc tests 子午 only (:370-394).

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Own grade | A 陷 gate bound to one profile table: WS3 辰戌; W2 none (inert); T1 丑辰巳未戌 only under SA-06 mixing. | Adding a gate to combo_49 in this packet. |
| Outcome | Recording the clause with no brightness gate (as the current combo_49 default already is). | — |
| Exception overrides | 辛/癸 at 辰戌 excluded from the adverse clause. | Inferring 化祿 as the exception's condition (it names the stem only). |
| Both apply | Two opposite-polarity readings on the same chart, needing a display policy (cf. HW31-B-05). | — |

## SA-17

**Branch-specific interpretation vs brightness: 貪狼 子午卯酉 with the birth-year triad note**

- Existing IDs merged: none (new question). Linked: CIS-A-04, SELF_CRITIQUE M4 (major-stars).
- Minimum human question: Is the birth-year triad note under the 貪狼 子午卯酉 verse a required condition or an illustration?
- Executable: STRUCTURALLY_SPECIFIABLE_UNDER_EITHER. Branch and year-branch triad are defined operands. Not activated; held until the scope is read.
- Formula reachability: NOT_MODELLED. No formulaV1 rule. starStatus.json 貪狼: 子 H, 午 H, 卯 H, 酉 H (T1), so under T1 grade and branch coincide; under 全書 they diverge at 子午.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Gate | A spec with branch AND matching triad, inside the 全書 profile. | Applying it to the 太微賦 line. |
| Illustration | A branch-only spec, recorded as overriding the favourable 子午 grade. | Reading the grade as adverse. |
| Undeterminable | CIS-A-04 stays held. | — |

## SA-18

**Conditional specs blocked by unresolved operands: 殺 / 刑殺 / 羊殺 / 大耗 / 破耗 / 四殺**

- Existing IDs merged: HW31-A-08, HW3-A-06 (quantifier part). Linked: PROFILE_COMPATIBILITY knob "四殺 roster", CIS-A-02, 05, 08, 12, 14, 16, PS-A-01, PS-A-17, PS-A-36.
- Minimum human question: In these verses, which stars does each of 殺, 刑殺, 羊殺, 大耗 and 破耗 denote?
- Executable: NO. Operand roster undefined.
- Formula reachability: YES (runtime set differs). formulaV1.mjs:10 SAT = Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp, Hóa Kỵ; used as exclusions in the grade rules of combo_15 (:384) and combo_37 (:832). combo_49 uses three groups including 空劫 (:1066-1068).

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| 殺 = 七殺 | Specs with 七殺 as the operand (e.g. 廉貞 無殺 = no 七殺). | Changing formulaV1 SAT. |
| 殺 = 羊陀火鈴 | A 全書 四殺 roster of four, distinct from the runtime seven. | Same. |
| 殺 = 殺星 in general | Nothing until a roster is named. | — |
| Per-term answers for 刑殺 / 羊殺 / 大耗 / 破耗 | Unblocking CIS-A-12, 14, 16 operand fields. | Activating them. |

## SA-19

**Conditional specs blocked by unresolved operands: 遷移 modifier layers and the scope of 會**

- Existing IDs merged: HW31-A-09, R6. Linked: CIS-A-23, CIS-A-24.
- Minimum human question: Does 會 include the 三方 here, and which layer's modifier set governs the 遷移 reading?
- Executable: NO. Layer precedence and 會 scope undefined.
- Formula reachability: NOT_MODELLED. No formulaV1 rule for 遷移 廉殺. formulaV1 policy elsewhere excludes death interpretation (e.g. combo_50 limitation, formulaV1.mjs:1083).

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| 會 includes 三方 | Recording the verse condition as structurally always met when the three stars are present, so only the palace-text modifiers discriminate. | Any death interpretation. |
| 會 excludes 三方 | A narrower relation in the verse spec. | Same. |
| Layer precedence chosen | Specs carrying only that layer's modifiers, labelled by layer. | Merging layers. |

## SA-20

**Conditional specs blocked by unresolved operands: combo_30 日月藏輝 (反背 list, 巨暗, 逢)**

- Existing IDs merged: HW31-B-04, HW3-A-12, HW3-B-12. Linked: T01, PS-A-24, SA-09.
- Minimum human question: Is a never-firing default acceptable for combo_30, and if not, which reading governs?
- Prerequisites: HW3-A-12, HW3-B-12 reading.
- Executable: NO. Default unsatisfiable; replacements need operands.
- Formula reachability: NEVER_FIRES. formulaV1.mjs:686-716 default sprint9c-span requires 太陽 + 巨門 or 太陰 + 巨門 in Mệnh at listed branches; 太陰 and 巨門 are always two palaces apart.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| (a) | Flagging the default unsatisfiable and adding a reachability regression (T01 ENGINEERING_READY scope). | A replacement predicate. |
| (b) | A labelled widened modern variant (Sun Hợi, or Sun Hợi/Tý). | Reviving the Moon clause. |
| (c) | A 全書-profile spec once a 反背 list and 巨暗 are defined. | Using T1 hãm as 反背 (SA-09). |
| (d) | Restoring a chart-wide variant under its own label. | Calling it the source definition. |

## SA-21

**Conditional specs blocked by unresolved operands: 天空 / 空亡 identity**

- Existing IDs merged: HW3-B-02, HW3-B-09, R2. Linked: PROFILE_COMPATIBILITY knobs 9-12, CIS-A-17, PS-A-18, PS-A-39, SR-C-06, T08.
- Minimum human question: For each 全書 clause naming 天空 or 空亡, which star or void does it denote?
- Prerequisites: HW3-B-02.
- Executable: NO. Operand identity per clause undefined.
- Formula reachability: OPERAND_DEPENDENT. SR-C-06 S1/B1 reachable only under the year-star reading (2,900 / 145 inputs; R2). formulaV1 combo_23 and combo_57 use Địa Không; combo_63 uses Thiên Không and does not count Địa Không (formulaV1.mjs:1277-1297).

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Hour star | Mapping 全書 天空 clauses to runtime Địa Không in specs. | Using Thiên Không for them. |
| Year star | Mapping to Thiên Không, labelled iztro/T1 profile. | Calling it the 全書 operand. |
| 空亡 per clause | Per-clause operand fields (Tuần / Triệt / 天空). | A global substitution. |

## SA-22

**Source-specific exceptions: scope of the Thạch Trung Ẩn Ngọc base/advanced ("two-tier") claim**

- Existing IDs merged: B1 R850734-002, B1 R850734-004, B1 R850734-020. Linked: combo_15, SA-18, OD-1.
- Minimum human question: Does the Thạch Trung base/advanced reading survive 卷一 L594, 卷二 L843 and 卷三 L495, and is the 卷二 condition an exclusion or a grade?
- Executable: NO. A record-scope question. The 卷二 negative condition would also need the 殺 roster (SA-18), since the runtime SAT set has seven members.
- Formula reachability: YES (base and grade encoded). combo_15 thach_trung_an_ngoc (toan-thu, ACTIVE, formulaV1.mjs:369-394): base 巨門 Mệnh 子/午; grade rule 子 only, absence of SAT (7 members) in tam phương, plus Hóa Lộc/Hóa Quyền/Lộc Tồn. No stem condition is encoded.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Two-tier framing survives | Recording B1 occurrences -002/-004/-020 as context-checked with no scope change. | Rewriting the frozen record. |
| Narrowed: L843 is an exclusion | An addendum noting a negative condition on the base form; a later spec would need the 殺 roster. | Changing combo_15 here. |
| Narrowed: L843 is a grade | An addendum adding it to the grade tier. | Same. |
| Layered | Scoping the record's claim to 卷一 and listing 卷二/卷三 as other layers. | Merging the layers. |
| No decision | B1 entries stay CONTEXT_REVIEW_REQUIRED. | — |

## SA-23

**Source-specific exceptions: Nhật Lệ Trung Thiên base/grade split and the stem conditions at 卷三 L380**

- Existing IDs merged: B1 R850734-013, B1 R850734-029. Linked: combo_55, SA-06.
- Minimum human question: Should the stem-conditioned formulation at 卷三 L380 be part of the Nhật Lệ base/grade split, or recorded as a separate layer?
- Executable: NO. Record-scope question; any stem-gated variant would be a new proposal.
- Formula reachability: YES (no stem condition). combo_55 nhat_le_trung_thien (modern-108s, ACTIVE, formulaV1.mjs:1146-1161): 太陽 same palace, Mệnh 午; grade note says brightness and supporting stars are grade.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| Grade detail | Adding the stems to the record's grade tier in an addendum. | A stem gate on combo_55. |
| Separate 卷三 condition | A separate 卷三-layer proposal with a stem condition. | Activating it. |
| Out of scope | Recording the record as 卷一-scoped; B1 occurrences closed as context-checked. | — |

## SA-24

**Source-specific exceptions: Thủy Trừng Quế Ngạc "needs only" scope and 卷三 L386 (stem and night-birth note)**

- Existing IDs merged: B1 R850734-014, B1 R850734-030, B1 R850734-035. Linked: SA-11, combo_61, PS-A-42, HW3-C-11.
- Minimum human question: Is 卷三 L386 (stems and night-birth note) a condition of the formation, a grade note, or a separate formulation that the "needs only" records must mention?
- Executable: NO. Scope of the note open; night boundary undefined (SA-11).
- Formula reachability: YES (no stem or birth-time condition). combo_61 thuy_trung_que_ngac (classical, VARIANT, formulaV1.mjs:1241-1256): 太陰 same palace, Mệnh 子.

| Outcome | Would technically permit | Would not permit |
| --- | --- | --- |
| "Needs only" holds (卷一-scoped) | Keeping the wording with an explicit 卷一 scope; PS-A-42 NIGHT stays tied to the 卷三 layer only. | Adding a night gate to combo_61. |
| Third definition to mention | An addendum naming 卷三 L386 as a further definition. | Rewriting the frozen record. |
| Condition of the formation | A proposal with stem and night conditions, executable only after SA-11. | Activation. |
| Grade note | Recording stems/night as grade detail. | Treating them as required. |

## Conditional specs and their blockers

| Spec | Cell | Existing blockers | Questions | Unresolved operands or definitions |
| --- | --- | --- | --- | --- |
| CIS-A-01 | menh:that_sat | HW31-A-10 | SA-05, SA-04, SA-06 | 陷地 referent; brightness profile; relation scope of 會 for the 朝斗 verse (no existing ID) |
| CIS-A-02 | menh:pha_quan | HW31-A-01 | SA-18, SA-06 | Ming 破軍 grade row reading; 殺 operand |
| CIS-A-03 | menh:vu_khuc | HW31-A-07, HW31-A-10 | SA-05, SA-04, SA-06 | 陷/閑 referent; relation scope of 沖破 (no existing ID) |
| CIS-A-04 | menh:tham_lang | — | SA-17, SA-06 | triad note scope |
| CIS-A-05 | menh:cu_mon | — | SA-16, SA-18, SA-15, SA-06 | 陷 scope; 四殺 roster; 會 scope for 科權祿 (no existing ID) |
| CIS-A-06 | menh:thai_duong | HW31-A-07 | SA-11, SA-06, SA-01 | day/night boundary and precedence |
| CIS-A-07 | menh:thai_am | HW31-A-11 | SA-10, SA-11, SA-06 | 寅 grade; night condition at 子 |
| CIS-A-08 | menh:liem_trinh | HW31-A-08 | SA-18, SA-05 | 殺 operand; combo_20 branch identity |
| CIS-A-09 | menh:thien_dong | HW31-A-02 | SA-15, SA-12, SA-14, SA-06 | 丁 化忌 wording; Tứ Hóa table |
| CIS-A-10 | menh:thien_tuong | HW31-A-03 | — | 夾 vs 来 (paleographic; also HW31-B-05) |
| CIS-A-11 | quan_loc:thai_duong | HW31-A-05, HW31-A-06 | SA-06 | relation of 羊陀火鈴 (同宮 vs 會; no existing ID) |
| CIS-A-12 | quan_loc:liem_trinh | HW31-A-08 | SA-18 | 殺 / 刑 / 大耗 operands; 同 / 居 / 會 relation |
| CIS-A-13 | quan_loc:that_sat | — | SA-06 | W2 includes 辰戌 among 廟旺 where T1 grades hãm: profile binding only |
| CIS-A-14 | quan_loc:tham_lang | HW31-A-08 | SA-18, SA-06 | 破耗 operand |
| CIS-A-15 | quan_loc:vu_khuc | HW31-A-10 | SA-05, SA-04 | 陷宮 referent |
| CIS-A-16 | quan_loc:pha_quan | HW31-A-01, HW31-A-08 | SA-18, SA-06 | 耗 operand |
| CIS-A-17 | tai_bach:vu_khuc | T08 (空亡 identity) | SA-21 | 空亡 identity per clause |
| CIS-A-18 | tai_bach:thai_am | HW31-A-11 | SA-10, SA-06 | 寅 grade |
| CIS-A-19 | tai_bach:thai_duong | — | SA-06 | layer precedence palace text vs 諸星問答 (no existing ID) |
| CIS-A-20 | tai_bach:tham_lang | — | SA-06 | brightness profile only |
| CIS-A-21 | phuc_duc:thien_dong | HW31-A-02 | SA-15 | 天同 陷 list reading |
| CIS-A-22 | phuc_duc:that_sat | HW31-A-10, HW31-A-04 | SA-05, SA-04 | 陷地 referent |
| CIS-A-23 | thien_di:that_sat | HW31-A-09 | SA-19 | layer precedence; 會 scope |
| CIS-A-24 | thien_di:liem_trinh | HW31-A-09 | SA-19 | layer precedence |
| CIS-A-25 | phu_the:liem_trinh | — | — | relation of 加 (同宮 vs 會; no existing ID) |
| CIS-A-26 | phu_the:tham_lang | — | SA-06 | brightness profile only |

| Predicate spec | Formation | Questions | Blocked by |
| --- | --- | --- | --- |
| PS-A-07 | combo_09 | SA-11 | birthTime NIGHT undefined |
| PS-A-13 | combo_16 | SA-12, SA-14 | Hóa Khoa host differs by Tứ Hóa table for 庚/壬 |
| PS-A-17 | combo_20 | SA-18, SA-05 | 殺 exclusion operand |
| PS-A-18 | combo_23 | SA-21 | 天空 operand |
| PS-A-24 | combo_30 | SA-20, SA-09 | 反背 list, 巨暗, 逢 |
| PS-A-36 | combo_49 | SA-16, SA-18 | 陷 scope; 四殺 quantifier and relation |
| PS-A-39 | combo_57 | SA-21 | 空 operand |
| PS-A-42 | combo_61 | SA-11 | birthTime NIGHT undefined |
| PS-A-45 | combo_50 | SA-05 | 陷地 + 化忌 aggravator referent |
