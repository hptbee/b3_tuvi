# Textual variant decisions (R5)

Machine-readable source: [TEXTUAL_VARIANT_DECISIONS.json](TEXTUAL_VARIANT_DECISIONS.json). This page is generated from it and adds no content of its own except this introduction.

**What this is.** A reviewer packet for the material textual variants already flagged in the record: the four named issues (諸兇/諸吉, 叠/迭, 凋/雕, 天空/地空) and every other variant that an earlier packet marked as decision-relevant (TC-01..15, HW-05, HW-07, HW3-A-04/08, HW3-B-01/02/04/05/09, HW31-B-01/02, SA-21, HW3-A-12). Nothing is selected. No reading is chosen by frequency, and derivative copies are not counted as independent witnesses.

**Quotation rule.** No T1, V1 or H1 text. Qing text appears only as the differing characters (at most 4), short star or term names, or by locator to `source-reproducibility-v3/qing-excerpts/`. Ming W1 readings are single-pass AI transcriptions; only their differing characters are shown. Line hashes for uncommitted Qing lines are in the JSON `qingLineHashes` (others are in `citation-readiness-v1/textual-conflicts/TEXTUAL_CONFLICTS.json` → `lineHashes`).

**IDs.** `TXV-NN` (not `TV-`, which `LEGACY_MEANING_AUDIT.json` already uses for 紫微 statements). The "Existing IDs" column maps each item to the IDs it carries forward.

**Families.** A = zh.wikisource stored wikitext (WS1 7913704, WS2 1963110, WS3 2268626). B = iztro 2f00e2ab, zh_CN and zh_TW pages and the repo copies taken from zh_TW (IZ3, W2, qa-* excerpts); one witness. A and B are partly dependent (v2 EC-02). Ming W1 = NAJ 子060-0001, a separate edition, AI-read only. T1, iztro docs and the runtime are other profiles, not witnesses of the 全書 text.

## Priority table

Sorted: tier (P1 can change interpretation or rule identity; P2 quotation/label/test-gate only; P3 no effect), then whether anything in B3 touches the item today, then YES before CONDITIONAL.

| # | ID | Variant | Differing characters | Interpretation | Rule identity | B3 exposure now | State | Decision owner | Existing IDs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | TXV-01 | 諸吉 vs 諸兇/凶 in the 紫微 answer of the 卷一 Q&A | familyA: 吉; familyB: 兇 (zh_TW) / 凶 (zh_CN) | YES | NO | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | TC-01, HQ-B-01, v2 HV-04, v3 ZHU_XIONG_ZHU_JI.json |
| 2 | TXV-03 | 天空: hour-placed star (全書) vs year-placed star (T1/iztro/runtime Thiên Không) | Same name 天空 in both profiles; the difference is the placement rule, not a character. 空亡 per clause is a separate open operand. | YES | YES | yes | HUMAN_REVIEW_PENDING + OWNER_DECISION_PENDING, ENGINEERING_PENDING | DOMAIN_REVIEWER | SA-21, HW3-B-09, HW3-B-02, TC-05, X-02, CP-B4, W3-S1, T08, PROFILE_COMPATIBILITY knobs 9-10 |
| 3 | TXV-09 | 丙丁 pair of the 魁鉞 placement verse: 狗 (戌, WS2) vs 鷄 (酉, Ming AI) | qing: 狗; ming: 鷄 | YES | YES | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | HW31-B-01, HW3-B-01 (d), X-07, CP-B3, PROFILE_COMPATIBILITY knob 4, T10, v2 rows SEM:$.stars[4].placement[0] and PRF:$.knobs[3] |
| 4 | TXV-11 | 右弼 verse end point: 正月 (WS2 L46) vs 生月 (Ming AI) | qing: 正; ming: 生 | NO | YES (literal reading) | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | HW31-B-02 (輔弼), T10, PROFILE_COMPATIBILITY knob 2 |
| 5 | TXV-12 | 丙戊 (stem pair) vs 丙戌 (one sexagenary year) in the 破軍 子午 note (combo_40) and the 天同 午 verse (combo_41); co-variant 丁巳/丁[己/巳] in the 破軍 note | qing: 戌; ming: 戊; coVariantSameLocus: Qing 巳 vs Ming [己/巳] after 丁 in the 破軍 note (WS3 L530 / IZ3 L460 vs E:119) | YES | YES | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | HW-05 (丙戊/丙戌), HW3-A-04, HIGH_IMPACT_CONFLICTS.md §4 fact 2, PS-A-31, PS-A-33, CIS-A-02 |
| 6 | TXV-14 | 天同 午 verse: 貪 (Qing) vs [貪/會] (Ming AI, uncertain) as the second named star | qing: 貪; ming: 貪 or 會 (AI uncertain) | YES | YES | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | HW3-A-04 (D:88 貪 or 會) |
| 7 | TXV-15 | 巨門 子午 (石中隱玉) stem note: 主困 (Ming AI) vs 主男 (Qing) for 丙戊 births (combo_15) | qing: 男; ming: 困; secondary: Qing 子 vs Ming 丑[?] in the preceding clause (AI uncertain) | YES | CONDITIONAL | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | HW-05 (主困/主男), SA-22 (context), SA-16 (context), CIS-A-05, PS-A-12 |
| 8 | TXV-16 | 巨火 verse (combo_27): 陀 (Qing) vs 防[?] (Ming AI), and 曜 vs 限 | qing: 陀 … 曜; ming: 防[?] … 限 | YES | YES | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | HW3-A-08, HW-05 (巨火 verse) |
| 9 | TXV-17 | 左右同宮 note (combo_36): birth month for 丑, 十[?] (Ming AI) vs none/四 (Qing); name 緋 vs 羅 | qing: 羅; 四 after 丑 clause; ming: 緋; 十[?] for 丑 | YES | YES | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | HW3-B-05, HW-05 (披緋/披羅), combo_36 |
| 10 | TXV-22 | 譚星要論 first step: 命主 (Ming AI) vs 命宮 (Qing) | qing: 宮; ming: 主 | YES | NO | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | HW-07 (命主/命宮), INTERPRETATION_METHOD_COMPARISON.md:7, :30, :202, :251 |
| 11 | TXV-23 | 骨髓賦 opening: 次看惡星 (Ming AI) vs 次看眾星 (Qing) | qing: 眾; ming: 惡 | YES | NO | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | HW-07 (惡星/眾星), INTERPRETATION_METHOD_COMPARISON.md:7, :200, :210 |
| 12 | TXV-24 | 卷五 female-chart clauses: 為吉/為凶, 不佳/則佳, 七宮/七殺 | qing: 凶; 則; 殺; ming: 吉; 不; 宮 | YES | CONDITIONAL | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | HW-07 (女命 clauses), INTERPRETATION_METHOD_COMPARISON.md:37-38, :251 |
| 13 | TXV-25 | 火星 start for 亥卯未 years: 酉 (全書 Ming AI and Qing; runtime) vs 寅 (T1 text layer) | quanshu: 酉; t1TextLayer: 寅 (Dần) | YES | YES | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | HW3-B-04, HW-09 (T1 p.11), PROFILE_COMPATIBILITY knob 7 |
| 14 | TXV-30 | combo_30 retained Sprint 9C span: garbled 同宮 … 同宮 (span) vs a likely 同宮 … 對宮 reading | span: 同; likelyReading: 對 | YES | YES | yes | HUMAN_REVIEW_PENDING + OWNER_DECISION_PENDING, RIGHTS_PENDING | DOMAIN_REVIEWER | HW3-A-12, HW31-B-04, SA-20, T01 |
| 15 | TXV-02 | 地空 (W2, iztro) vs 天空 (WS2) inside the 卷二 entry on the hour-placed 空 star | familyA: 天; familyB: 地 | NO | CONDITIONAL | yes | OWNER_DECISION_PENDING + HUMAN_REVIEW_PENDING | OWNER | TC-04, HQ-B2-04, v2 REVISION_EVIDENCE.json:327-334 (地>天 ×4) |
| 16 | TXV-10 | 辛 pair order in the 魁鉞 verse: 虎馬 (WS2) vs 馬虎 (Ming AI) | qing: 虎馬; ming: 馬虎 | CONDITIONAL | CONDITIONAL | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | HW31-B-01 (辛 order), PROFILE_COMPATIBILITY knob 5, T10, v2 row PRF:$.knobs[4] |
| 17 | TXV-13 | 帶劍 vs 帶箭 in the 馬頭 formation name (combo_41) | formA: 劍; formB: 箭 | CONDITIONAL | CONDITIONAL | yes | HUMAN_REVIEW_PENDING + OWNER_DECISION_PENDING | DOMAIN_REVIEWER | HW-05 (帶劍/帶箭), HW3-A-04, HQ-10, T03, HIGH_IMPACT_CONFLICTS.md §4 |
| 18 | TXV-27 | 火鈴夾命 note: 寅申 (Qing) vs 寅宮 (Ming AI) in the worked example | qing: 申; ming: 宮 | CONDITIONAL | CONDITIONAL | yes | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | TC-15 (part), v2 row SEM:$.stars[10].relations[0] |
| 19 | TXV-08 | 日上 (W2 L51, iztro) vs 月上 (WS2 L199): starting point for the hour count in the 鐵蛇關 child-danger method | familyA: 月; familyB: 日 | NO | YES (for this method) | no | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | v2 supporting-scratch/README.md:141 ("Textual difference"), v2 REVISION_EVIDENCE.json:308-311, :334 (日>月 called an alignment artefact), TC notConflicts[0] |
| 20 | TXV-06 | 凋 vs 雕 (卷三, pine-and-cypress image) | zh_TW-derived: 雕; others: 凋 | CONDITIONAL | NO | no | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | TC-07, HQ-B2-03(a) |
| 21 | TXV-29 | 吉 (Ming AI) vs 言 (WS1 L858) in the gloss on the 君子 condition | qing: 言; ming: 吉 | CONDITIONAL | NO | no | HUMAN_REVIEW_PENDING | DOMAIN_REVIEWER | TC-12, HQ-B-01 (context) |
| 22 | TXV-05 | 迭 vs 叠 in the 羊陀 doubling term (and the Wave 3 label 疊並) | zh_TW-derived copies: 叠; all other witnesses: 迭; waveLabel: 疊 (attested in no witness) | NO | NO | yes | HUMAN_REVIEW_PENDING + OWNER_DECISION_PENDING | DOMAIN_REVIEWER | TC-03, HQ-B2-03, v2 X1 / HV-05 (DISPUTED_PAIR), v2 row WS3:546 HUMAN_REVIEW_REQUIRED, TI-13, NT-09 |
| 23 | TXV-07 | 兇 vs 凶 (general, and the de-ngo-hung-do span) | renderAndZh_TW: 兇; storedWikitextAndZh_CN: 凶 | NO | NO | yes | OWNER_DECISION_PENDING + ENGINEERING_PENDING | OWNER | TC-02, HQ-B2-02, v3 REPIN_MAP de-ngo-hung-do (REPIN_SCRIPT_VARIANT x17) |
| 24 | TXV-04 | 向 (WS2 L88) vs 回 (W1 K:61) in the 天空 placement verse | qing: 向; ming: 回 | NO | NO | yes | RESEARCH_PREPARED + HUMAN_REVIEW_PENDING | none | TC-13, HW3-B-02 (c5 direction word), v2 row SEM:$.stars[13].placement[1] |
| 25 | TXV-18 | 雙祿 formation name: 重返 (Qing) vs 重逢 (Ming AI) | qing: 重返; ming: 重逢 | NO | NO | yes | RESEARCH_PREPARED | none | HW-05 (雙祿重逢/重返), v2 row SEM:$.stars[6].relations[3], PS-A-14 note |
| 26 | TXV-19 | 貪武 line of the 骨髓賦: 威鎮 (Qing) vs 威壓 (Ming AI) | qing: 鎮; ming: 壓 | NO | NO | yes | RESEARCH_PREPARED | none | HW-05 (威壓/威鎮) |
| 27 | TXV-20 | combo_37 line of the 骨髓賦: 允矣 (Qing) vs [允/尤]美 (Ming AI) | qing: 矣; ming: 美 | NO | NO | yes | RESEARCH_PREPARED | none | HW-05 (美/矣) |
| 28 | TXV-21 | 天機 巳/酉 line: 宮 after 酉 present (Ming AI) or absent (Qing) | qing: 宮 absent; ming: 宮 present | NO | NO | yes | RESEARCH_PREPARED | none | HW-05 (天機 巳/酉 宮) |
| 29 | TXV-26 | Ming/Qing placement-verse differences with no rule effect (typos, AI uncertainty marks, rhyme word) | per subItem | NO | NO | yes | RESEARCH_PREPARED | none | TC-15 (part), v2 SUPPORTING_SCRATCH_ROWS crossEditionRepoWitness MATERIAL rows (see subItems) |
| 30 | TXV-28 | Single-family slips with no competing sense (EVIDENCE_AVAILABLE in TC) | per subItem | NO | NO | yes | RESEARCH_PREPARED | none | TC-06, TC-08, TC-09, TC-10, TC-11, TC-14, v1 SC-02, Wave 3 HIGH_IMPACT_CONFLICTS.md:43 (IZ3:338) |

**Totals.** 30 items: P1 21, P2 2, P3 7. Primary state: HUMAN_REVIEW_PENDING 21, OWNER_DECISION_PENDING 2, RESEARCH_PREPARED 7. Can change interpretation: YES 13, CONDITIONAL 5, NO 12. Can change rule identity: YES 10, CONDITIONAL 6, NO 14. Outcomes selected: 0.

## Record corrections found while preparing

- TXV-08: v2/TC "alignment artefact" label for 日>月 is a real family divergence.
- TXV-26/TXV-27 with TXV-04, -09, -10, -18: TC-15 (18 rows, not examined in TC) is now triaged by pair.

## Items

### TXV-01: 諸吉 vs 諸兇/凶 in the 紫微 answer of the 卷一 Q&A

Existing IDs: TC-01, HQ-B-01, v2 HV-04, v3 ZHU_XIONG_ZHU_JI.json. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** YES. The clause is an alternative condition joined by 或 to an adverse condition, under an adverse consequence. With 凶 it is a second adverse condition; with 吉 it reads as concessive. The polarity of the clause changes.
- **Can change rule identity:** NO. No runtime rule, predicate spec or formula cites the clause (TC-01 runtime: grep 0 hits). It bounds an audited legacy statement only.
- **Differing characters:** familyA: 吉; familyB: 兇 (zh_TW) / 凶 (zh_CN) (one character after 諸; bounded context by locator only)

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS1-7913704 | zh.wikisource 卷一 oldid 7913704 (sha1 b13e1db3…) | Qing family A (zh.wikisource stored wikitext) | WS1 L222 (line sha256 in TC lineHashes.WS1.222) | 吉 | stored wikitext |
| WS-RENDER-850734 | zh-hant render of 全覽 oldid 850734 | Qing family A (zh.wikisource stored wikitext), render-time derivative | v3 ZHU_XIONG_ZHU_JI.json witness WS-RENDER-850734-zh-hant | 吉 | rendered HTML; not independent of WS1 |
| IZ-QA-zh_TW | iztro 2f00e2ab docs/zh_TW/learn/ancientBook-qa.html (blob a0f07762…) | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | code-point offset 28903 (v3) | 兇 | pinned upstream file |
| IZ-QA-zh_CN | iztro 2f00e2ab docs/learn/ancientBook-qa.html (blob 2687e546…) | Qing family B (iztro 2f00e2ab zh_CN page; same text as zh_TW in another script) | same clause | 凶 | pinned upstream file |
| REPO-qa-ziwei | docs/knowledge/research/knowledge-first-batch-9/qa-ziwei-excerpt.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | L3 (line sha256 1961cd786f1a4c9967e5ae8ad819aaf4f3b2248636f1f4a443cdb54c33472da4; whole-file sha256 a527e1ee…) | 兇 | repo extraction of IZ-QA-zh_TW — L3 also contains 諸吉 once, in a different clause (the counterpart of WS1 L227). A plain string count cannot locate this variant; use the v3 offset. |

**Independence.** Family A and family B are partly dependent digital copy families (v2 EC-02 shared slip). zh_TW, zh_CN and the repo excerpt are one witness. No Ming reading of this answer is in the repo (TC-01: 0 hits in W1 transcriptions). Majority or frequency is not evidence here.

**Classification options** (none selected):

- `COPY_FAMILY_DIVERGENCE`. For: Both iztro pages carry the 凶-type character, so the split predates iztro script conversion and B3 extraction (v3 verdictOnOrigin). Against: Says where the split is, not which family transmits the print reading.
- `TEXTUAL_CORRUPTION`. For: Either family has slips elsewhere (family A: TC-06, TC-08; family B: TC-09, TC-10), so a slip on either side is possible. Grammar and parallelism (v3 researcherInference, forAdverseTerm) lean toward an adverse term, which would make family A the slip. Against: A concessive 諸吉 cannot be excluded on the text alone (v3 againstOrUndecided).
- `SCRIPT_CONVERSION`. For: — Against: 吉 and 凶 are different words; the 兇/凶 alternation inside family B is the only script effect (TXV-07).
- `DIFFERENT_INTERPRETATION`. For: — Against: The dispute is about which character is written, not how it is construed.

**Affected.**

- direct: knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json statement TV-06 (:300, :309)
- indirect: LEGACY_MEANING_AUDIT.json statement TV-09 (:386, :396)
- locatorOnly: LEGACY_MEANING_AUDIT.json TV-01 (:151), TV-05 (:270), TV-24 (:797); LEGACY_MEANING_AUDIT.md :74, :80, :84, :85, :88, :103; SELF_CRITIQUE.md:21; HUMAN_REVIEW_REQUESTS.md:8 (HW31-C-02)
- knowledgeRecords: KRB9-METHOD-VI-PHA-SCOPE (range qa-ziwei L1-5; range only)
- labels: source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json:354-358 (registers qa-ziwei as a copy of WS1)
- runtime: TV-06 audits a served legacy statement (backend/src/data/meanings/legacy-stars.v1.json:26), release gate WITHHELD. No runtime rule cites the clause.
- tests: none
- counts: auditStatements = 5 (distinct LEGACY_MEANING_AUDIT statement IDs citing qa-ziwei L3 (1 direct, 1 indirect, 3 locator-only)); knowledgeRecords = 1 (knowledge-first-batch-* records whose source range covers qa-ziwei L3 (recs.py)); classificationChangesExpected = 0

**Reviewer question.** In a print or image witness of the 紫微 answer (卷一 Q&A), which character follows 諸 in the clause recorded at WS1 L222 / qa-ziwei L3?

Answer format: One option, plus the witness, volume, frame or page and column read. Record what the print shows; do not correct from grammar or from either digital family. Options: 吉 / 凶 or 兇 / another character (state it) / illegible or not present in this witness.
Suggested witness: Ming W1 冊1, 卷之一 Q&A block, a frame before 0019 (estimate, unchecked; v3 HQ-B-01). Read TXV-29 in the same session.

| Answer | Consequence |
| --- | --- |
| 凶 or 兇 | TV-06 missingConditions lacks a second adverse alternative (no classification change expected). Family A L222 is recorded as the divergent reading; the SUPPORTING_SCRATCH label needs a note. |
| 吉 | The TV-06 note cites a clause whose polarity differs from how the note uses it; the bound still holds through the sha-star condition. The repo excerpt stays a faithful copy of iztro but carries the divergent reading. |
| other / illegible | Stays HUMAN_REVIEW_PENDING; seek another print (HW-11). |

Evidence gaps: No print or image witness read. W1 frame for this answer is an estimate.

### TXV-03: 天空: hour-placed star (全書) vs year-placed star (T1/iztro/runtime Thiên Không)

Existing IDs: SA-21, HW3-B-09, HW3-B-02, TC-05, X-02, CP-B4, W3-S1, T08, PROFILE_COMPATIBILITY knobs 9-10. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER (also OWNER_DECISION_PENDING, ENGINEERING_PENDING; other owners: ENGINEERING, OWNER).

- **Can change interpretation:** YES. Which charts receive a 天空-keyed reading depends on which star the name denotes (SA-21 userVisibleImpact).
- **Can change rule identity:** YES. Operand identity: a 全書 clause naming 天空 binds to runtime Địa Không under the hour reading and to runtime Thiên Không under the year reading. combo_63 uses Thiên Không and does not count Địa Không; combo_23 and combo_57 use Địa Không (SA-21 formulaReachable).
- **Differing characters:** Same name 天空 in both profiles; the difference is the placement rule, not a character. 空亡 per clause is a separate open operand.

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS2-86-90 | zh.wikisource 卷二 oldid 1963110 | Qing family A (zh.wikisource stored wikitext) | WS2 L86-90, committed at source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt:30-35 (L88 at :33) | 天空 | committed Qing excerpt — Placement by birth hour. |
| W1-K-61 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | K:60-63 (冊1 frame 77 R cols 4-7) | 天空 | AI transcription; Wave 3.1 T08 image re-read (same model family) |
| WS1-491 | zh.wikisource 卷一 oldid 7913704 | Qing family A (zh.wikisource stored wikitext) | WS1 L491 (Q&A heading pairing 天空 with 地劫), committed at qing-excerpts/excerpts/ws1-7913704.txt:38 | 天空 | committed Qing excerpt |
| T1-L525 | T1 placement rule (hash only in repo) | T1 (Vietnamese authored profile; text not reproduced) | T1 L525 (p.16) | Thiên Không at Thái Tuế + 1 | hash-only |
| RT | backend/src/engine/tuviRules.mjs | B3 runtime (not a witness of the text; shown for exposure only) | :163-164 Địa Không by hour; :226 Thiên Không at Thái Tuế + 1 | two distinct stars | runtime code |

**Independence.** WS2 and W1 are two editions of one tradition (agreement is not two authors). T1, iztro and runtime are a different profile. The question is not which copy is right.

**Classification options** (none selected):

- `DIFFERENT_TECHNICAL_IDENTITY`. For: One name, two placement rules in two profiles (TC-05; X-02). Against: —
- `DIFFERENT_SOURCE_PROFILE`. For: The year-placed star is absent from the 全書 placement chapter (SA-21 position YEAR, evidenceAgainst). Against: —
- `DIFFERENT_INTERPRETATION`. For: 空亡 inside clauses may mean Tuần, Triệt (截路) or the 天空 star, clause by clause (SA-21). Against: Applies to 空亡, not to the placement verse.
- `COPY_FAMILY_DIVERGENCE`. For: — Against: Ming and Qing agree on the name and the hour rule (T08).

**Affected.**

- combos: combo_23; combo_31; combo_57; combo_63; combo_17 (兩重華蓋 sub-pattern, X-02)
- predicateSpecs: PS-A-18 (combo_23); PS-A-39 (combo_57)
- conditionalSpecs: CIS-A-17
- sourceReview: SR-C-06 (combo_57)
- profileKnobs: knob 9 (hour 空 name); knob 10 (year 天空)
- v2Rows: 30 rows tagged TIANKONG_IDENTITY (source-reproducibility-v2/supporting-scratch/README.md:99-129)
- runtime: tuviRules.mjs:164 / :226; wave3Supporting.js:64 keeps tiankong_hour and tiankong_year distinct. Sprint 9C obligation thien_khong_aspect (sprint9cBaseline.js:75) belongs to a Vietnamese passage, not a 全書 clause.
- tests: none identified
- counts: combos = 5 (catalog combination IDs (backend/src/data/combinations.json index) listed by X-02); predicateSpecs = 2; conditionalSpecs = 1; sourceReviewCandidates = 1; v2Rows = 30 (v2 supporting-scratch rows tagged TIANKONG_IDENTITY)

**Reviewer question.** Two parts. (a) Paleography (HW3-B-02): in W1 冊1 frame 77 R cols 4-7, which star name ends the counting clause of the 天空/地劫 verse, and is the direction word 回 or 向? (b) Policy (HW3-B-09): how should 全書-profile records name the hour-placed operand?

Answer format: (a) characters read plus frame/column; (b) one option. Options: (a) 天空 | 地空 | other | illegible; 回 | 向 | other / (b-1) map 全書 天空 to the runtime Địa Không position by placement equivalence, alias recorded per clause / (b-2) keep unmapped until (a) is answered / (b-3) record under both stars.

| Answer | Consequence |
| --- | --- |
| (a) 天空 and (b-1) | Specs may map 全書 天空 clauses to Địa Không by identity ID (not by string); Thiên Không predicates (combo_63) stay T1/iztro-profile. No runtime change is made by this packet. |
| (a) 地空 | The Ming half of the identity finding fails; the Qing half (WS2 L86-90) stands alone; X-02 returns to QING_ONLY. |
| (b-2) | PS-A-18, PS-A-39, CIS-A-17 and SR-C-06 stay blocked on the operand. |
| (b-3) | Each clause carries two candidate operands; nothing is executable until a per-clause choice. |

Evidence gaps: HW3-B-02 not read by a human. 空亡 identity per clause undefined.

### TXV-09: 丙丁 pair of the 魁鉞 placement verse: 狗 (戌, WS2) vs 鷄 (酉, Ming AI)

Existing IDs: HW31-B-01, HW3-B-01 (d), X-07, CP-B3, PROFILE_COMPATIBILITY knob 4, T10, v2 rows SEM:$.stars[4].placement[0] and PRF:$.knobs[3]. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** YES. Any 全書-profile reading involving 天鉞 for 丙/丁 years moves between 戌 and 酉.
- **Can change rule identity:** YES. Placement of one star for two of ten stems. Under WS2 as printed the 丙丁 魁鉞 flank at 戌 cannot occur; under 酉 it can (X-07).
- **Differing characters:** qing: 狗; ming: 鷄

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS2-52 | zh.wikisource 卷二 oldid 1963110 | Qing family A (zh.wikisource stored wikitext) | qing-excerpts/excerpts/ws2-1963110.txt:9 (WS2 L52) | 狗 | committed Qing excerpt |
| W1-75L | docs/knowledge/research/knowledge-wave-3-1/source-conflicts/w1_frames_75_76R_B.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | :33 (冊1 frame 75 L col 8) | 鷄 | AI transcription (Wave 3.1) |
| W1-F-30 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | F:30 (a note that presupposes 亥/酉) | n/a | AI transcription — Indirect: a worked example, not the verse. |
| T1-L357 | T1 p.11 (hash only) | T1 (Vietnamese authored profile; text not reproduced) | T1 L357 | Hợi/Dậu | hash-only |
| RT | backend/src/data/vietMap.json | B3 runtime (not a witness of the text; shown for exposure only) | keys "2","3" (丙, 丁) | Dậu (per X-07) | runtime data |

**Independence.** WS2 is the only Qing witness in the repo (QING_WS2_ONLY); family B has no copy of the placement chapter. W1 is a separate edition, AI-read. T1 and runtime are other profiles and do not corroborate the 全書.

**Classification options** (none selected):

- `TEXTUAL_CORRUPTION`. For: Wave 3 judged WS2 狗 probably corrupt (knob 4); the Ming verse (AI) and the Ming note F:30 both imply 酉. Against: Not emended in any packet; only one Qing witness read.
- `DIFFERENT_HISTORICAL_EDITION`. For: The Qing text may transmit its own reading. Against: No second Qing print read.
- `AI_READING_UNCERTAINTY`. For: Ming side is AI-only. Against: The AI pass records no uncertainty mark on this glyph (HW31-B-01 notes: 5 marks, none on a placement value).

**Affected.**

- combos: combo_35 (related); 夾貴 flank (not a catalog id)
- profileKnobs: knob 4
- v2Rows: SEM:$.stars[4].placement[0].sources[0]; PRF:$.knobs[3].sources[0]
- runtime: Runtime already uses 酉 (vietMap.json); no change proposed.
- tests: none identified
- counts: v2Rows = 2 (v2 supporting rows with this pair (SUPPORTING_SCRATCH_ROWS crossEditionRepoWitness MATERIAL)); combos = 1 (catalog combination IDs (X-07))

**Reviewer question.** In W1 冊1 frame 75 L col 8, which animal follows 猪 in the 丙丁 pair?

Answer format: character read plus column Options: 鷄/雞 (酉) / 狗 (戌) / other / illegible.

| Answer | Consequence |
| --- | --- |
| 鷄 | The runtime 亥/酉 gains a verified Ming witness; WS2 狗 is recorded as a Qing-family variant (not emended). |
| 狗 | The 全書 profile places 天鉞 at 戌 for 丙丁 in both editions; the runtime value becomes T1/iztro-profile only for these stems (CONFLICT knob). |

Evidence gaps: W1 AI-read. Only one Qing witness of the verse in the repo.

### TXV-11: 右弼 verse end point: 正月 (WS2 L46) vs 生月 (Ming AI)

Existing IDs: HW31-B-02 (輔弼), T10, PROFILE_COMPATIBILITY knob 2. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** NO. No reading depends on the wording itself.
- **Can change rule identity:** YES (literal reading). Read literally, counting back to 正月 fixes 右弼 at one palace for every birth month; 生月 gives the month rule that the runtime uses. The Qing prose in the same family (WS2 L48) counts by birth month, so family A is internally inconsistent.
- **Differing characters:** qing: 正; ming: 生

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS2-46 | zh.wikisource 卷二 oldid 1963110 | Qing family A (zh.wikisource stored wikitext) | qing-excerpts/excerpts/ws2-1963110.txt:7 (WS2 L46) | 正 | committed Qing excerpt |
| WS2-48 | zh.wikisource 卷二 oldid 1963110 | Qing family A (zh.wikisource stored wikitext) | WS2 L48 prose (qingLineHashes.WS2.48) | n/a | stored wikitext; not committed — The prose counts 右弼 back by birth month (second month one palace on). |
| W1-75L | docs/knowledge/research/knowledge-wave-3-1/source-conflicts/w1_frames_75_76R_B.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | :27 (frame 75 L col 2) | 生 | AI transcription |
| RT | backend/src/engine/tuviRules.mjs:157 | B3 runtime (not a witness of the text; shown for exposure only) | huuBat from 戌 counted back by month | birth month | runtime code |

**Independence.** WS2 verse and prose are one witness; W1 is a separate edition, AI-read.

**Classification options** (none selected):

- `TEXTUAL_CORRUPTION`. For: The family-A verse contradicts its own prose (L48); the Ming verse (AI) reads 生. Against: One Qing witness; not emended.
- `DIFFERENT_HISTORICAL_EDITION`. For: Two prints. Against: A Qing reading that contradicts its own prose is unlikely to be intended (inference).
- `AI_READING_UNCERTAINTY`. For: Ming AI-only. Against: —

**Affected.**

- profileKnobs: knob 2 (QING_WS2_ONLY)
- v2Rows: SEM:$.stars[1].placement[0].sources[0] (右弼; v2 compared only frame line 26, so the pair is not in its tally)
- runtime: none (runtime uses birth month)
- tests: none
- counts: v2RowsMaterial = 0 (v2 rows that recorded this pair as MATERIAL (v2 compared the wrong frame line; T10 recorded it))

**Reviewer question.** In W1 frame 75 L col 2, does the 右弼 verse end by counting to the birth month or to the first month?

Answer format: character read Options: 生 / 正 / other / illegible.

| Answer | Consequence |
| --- | --- |
| 生 | Knob 2 can move off QING_WS2_ONLY for 右弼 with a Ming verse witness; WS2 L46 is recorded as a Qing-family slip (not emended). |
| 正 | Both prints share the verse wording; the prose remains the only stated month rule. |

Evidence gaps: W1 AI-read.

### TXV-12: 丙戊 (stem pair) vs 丙戌 (one sexagenary year) in the 破軍 子午 note (combo_40) and the 天同 午 verse (combo_41); co-variant 丁巳/丁[己/巳] in the 破軍 note

Existing IDs: HW-05 (丙戊/丙戌), HW3-A-04, HIGH_IMPACT_CONFLICTS.md §4 fact 2, PS-A-31, PS-A-33, CIS-A-02. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** YES. Who the note applies to: births in 丙 or 戊 years (two stems, 12 years in 60) vs births in the single 丙戌 year (1 in 60).
- **Can change rule identity:** YES. Predicate condition on year stem vs year stem-branch. PS-A-33 already takes Bính/Mậu as entailed by Kình at 午; CIS-A-02 records 丙戊 adverse while citing WS3:530, which reads 丙戌.
- **Differing characters:** qing: 戌; ming: 戊; coVariantSameLocus: Qing 巳 vs Ming [己/巳] after 丁 in the 破軍 note (WS3 L530 / IZ3 L460 vs E:119)

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS3-530 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L530 (破軍 子午 note) | 丙戌; 丁巳 | stored wikitext; not committed — The same note also reads 丁 + 巳 (stem + branch), not the stem pair 丁己. |
| IZ3-460 | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | IZ3 L460 | 丙戌; 丁巳 | repo extraction of iztro zh_TW |
| W1-E-119 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | E:119 (冊2 frame 57 L) | 丙戊; 丁[己/巳] | AI transcription; uncertainty mark on the glyph after 丁 |
| JUMEN-NOTE | separate 巨門 子午 note (combo_15; not the same locus) | Qing family A (zh.wikisource stored wikitext), Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy), Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | WS3 L495 / IZ3 L427 / E:77 | 丁己 (Qing); 丁[己/巳] (Ming AI) | context — The only locus read where the Qing text writes 丁 + 己 as a stem pair next to 丙戊. |
| WS3-358 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L358 (天同 午 verse) | 丙戌 | stored wikitext; not committed |
| IZ3-303 | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | IZ3 L303 | 丙戌 | repo extraction of iztro zh_TW |
| W1-D-88 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | D:88 (冊2 frame 48 R) | 丙戊 | AI transcription |
| W1-C-109 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | C:109 (冊1 frame 56 L col 5) | 丙[戊/戌] | AI transcription with an uncertainty mark (C:127) |
| W2-367 | docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | W2 L367 (卷二 破軍 entry, a parallel passage, not the same clause) | 丙戊 | repo extraction of iztro zh_TW — Parallel stem-graded wording in family B. |

**Independence.** WS3 and IZ3 agree (one Qing tradition, two partly dependent families). W1 is a separate edition, AI-read. W2 L367 is a different passage.

**Classification options** (none selected):

- `TEXTUAL_CORRUPTION`. For: 戊 and 戌 are a common graphic confusion. In the separate 巨門 子午 note (WS3 L495 / IZ3 L427 / E:77) the Qing grades by a stem list (辛癸, 丁己, 丙戊); stem-pair 丙戊 also recurs in W1 J (e.g. J:47, J:57). This parallel applies to the 巨門 note only. For the 午 pattern, Kình is at 午 only in 丙 or 戊 years (HIGH_IMPACT_CONFLICTS §4 fact 2). Against: Both Qing families read 戌 at both loci; structural arithmetic must not be used to correct a reading (reviewer rules). The 破軍 note itself reads 丁巳 (stem + branch) in both Qing families, so in the Qing it is not a stem list there. That fits a deliberate stem-branch reading (DIFFERENT_HISTORICAL_EDITION) or a paired 己/巳 + 戊/戌 slip equally; it does not favour either.
- `DIFFERENT_HISTORICAL_EDITION`. For: The Qing text may intend single stem-branch years: the same 破軍 note reads 丁巳 next to 丙戌 in both Qing families. Against: The Ming (AI) reads 丙戊 and 丁[己/巳] at the same locus; the uncertainty mark leaves the 丁 glyph open.
- `AI_READING_UNCERTAINTY`. For: C:109 carries an explicit [戊/戌] mark. Against: D:88 and E:119 carry none.

**Affected.**

- combos: combo_40 (Anh Tinh Nhập Miếu); combo_41 (Kình Dương Nhập Miếu / Mã Đầu Đới Tiễn)
- predicateSpecs: PS-A-31 (combo_40); PS-A-33 (combo_41)
- conditionalSpecs: CIS-A-02
- runtime: Not re-checked whether formulaV1 encodes the stem condition; research records the Bính/Mậu entailment only (PS-A-33).
- tests: none identified
- counts: combos = 2 (catalog combination IDs); specs = 3 (PS/CIS spec IDs citing the loci); knowledgeRecords = 0 (records whose range covers IZ3 L303 or L460 (recs.py))

**Reviewer question.** In W1 冊2 frame 57 L (破軍 子午 note), 冊2 frame 48 R (天同 午 verse) and 冊1 frame 56 L col 5, is the character after 丙 戊 or 戌? In 冊2 frame 57 L, is the character after 丁 己 or 巳?

Answer format: one character per locus and per question, with frame and column Options: after 丙: 戊 / after 丙: 戌 / after 丁 (f57 L): 己 / after 丁 (f57 L): 巳 / other / illegible.

| Answer | Consequence |
| --- | --- |
| 戊 at all loci (and 己 after 丁 at f57 L) | Specs may state stem pairs with a Ming witness; the Qing 丙戌 and 丁巳 are recorded as Qing-family variants; CIS-A-02 citation of WS3:530 needs a variant note. |
| 戊 after 丙 but 巳 after 丁 at f57 L | The Ming note mixes a stem pair and a stem-branch year; the note cannot be read as a uniform stem list in either edition. |
| 戌 at any locus | The Ming print agrees with the Qing at that locus; a single-year condition must be considered; PS-A-33 entailment argument stays structural only. |

Evidence gaps: W1 AI-read. Runtime encoding not re-checked here.

### TXV-14: 天同 午 verse: 貪 (Qing) vs [貪/會] (Ming AI, uncertain) as the second named star

Existing IDs: HW3-A-04 (D:88 貪 or 會). Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** YES. Whether Tham Lang is part of the condition.
- **Can change rule identity:** YES. Operand set of PS-A-33-type specs (Đồng + Tham + Kình vs Đồng meeting Kình/Đà). Note: Đồng and Tham never share a palace (PS-A-33 note), so the relation is already open.
- **Differing characters:** qing: 貪; ming: 貪 or 會 (AI uncertain)

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS3-358 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L358 | 貪 | stored wikitext; not committed |
| IZ3-303 | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | IZ3 L303 | 貪 | repo extraction |
| W1-D-88 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | D:88 | [貪/會] | AI transcription with uncertainty mark |
| W1-C-109 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | C:109 (prose gloss names both 天同 and 貪狼) | n/a | AI transcription |

**Independence.** Qing families agree (one tradition). The Ming gloss C:109 names 貪狼 explicitly.

**Classification options** (none selected):

- `AI_READING_UNCERTAINTY`. For: Explicit [貪/會] mark at D:88. Against: —
- `DIFFERENT_HISTORICAL_EDITION`. For: If the print reads 會, the Ming verse differs from the Qing. Against: The Ming gloss C:109 names 貪狼.

**Affected.**

- combos: combo_41
- predicateSpecs: PS-A-33
- runtime: not re-checked
- tests: none
- counts: combos = 1; specs = 1 (PS spec IDs)

**Reviewer question.** In W1 冊2 frame 48 R, is the character after 同 in the 午 verse 貪 or 會?

Answer format: character read Options: 貪 / 會 / other / illegible.

| Answer | Consequence |
| --- | --- |
| 貪 | Ming and Qing agree; operand set unchanged. |
| 會 | The Ming verse names only 天同 meeting 羊陀; a Ming-profile spec would drop Tham Lang from the verse (the gloss still names it). |

Evidence gaps: W1 AI-read.

### TXV-15: 巨門 子午 (石中隱玉) stem note: 主困 (Ming AI) vs 主男 (Qing) for 丙戊 births (combo_15)

Existing IDs: HW-05 (主困/主男), SA-22 (context), SA-16 (context), CIS-A-05, PS-A-12. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** YES. The outcome stated for 丙戊 births: hardship (困) vs a male-line/son outcome (男). The grade attached to two stems changes.
- **Can change rule identity:** CONDITIONAL. Only if a stem-graded variant of combo_15 is specified (WS3:495 grades by year stem; FORMATION_FORMULA_DISCREPANCIES.md:121).
- **Differing characters:** qing: 男; ming: 困; secondary: Qing 子 vs Ming 丑[?] in the preceding clause (AI uncertain)

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS3-495 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L495 | 主男 | stored wikitext; not committed |
| IZ3-427 | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | IZ3 L427 | 主男 | repo extraction |
| W1-E-77 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | E:77 (冊2 frame 55 L) | 主困 | AI transcription |
| PARALLEL | parallel 破軍 子午 note | Qing family A (zh.wikisource stored wikitext) and Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | WS3 L530 / IZ3 L460 / E:119 | 主困 | context — Both editions write 主困 for 丙戊/丙戌 in the parallel 破軍 note (see TXV-12). |

**Independence.** Qing families agree; W1 separate edition, AI-read.

**Classification options** (none selected):

- `TEXTUAL_CORRUPTION`. For: 困 and 男 are graphically close; the parallel 破軍 note reads 主困 in both editions. Against: Parallel wording is not proof for this locus.
- `DIFFERENT_HISTORICAL_EDITION`. For: Each print may transmit its own outcome. Against: —
- `AI_READING_UNCERTAINTY`. For: Ming AI-only. Against: No uncertainty mark on this glyph.

**Affected.**

- combos: combo_15
- conditionalSpecs: CIS-A-05
- predicateSpecs: PS-A-12
- semanticQuestions: SA-16; SA-22 (context only)
- runtime: formulaV1 grade rule for combo_15 restricts by branch, not stem (FORMATION_FORMULA_DISCREPANCIES.md:121-122); not re-checked here
- tests: none identified
- counts: combos = 1; specs = 2 (CIS/PS spec IDs citing the locus)

**Reviewer question.** In W1 冊2 frame 55 L (巨門 子午 note), what is the outcome character for 丙戊 births: 困 or 男?

Answer format: character read Options: 困 / 男 / other / illegible.

| Answer | Consequence |
| --- | --- |
| 困 | Ming and Qing differ at this locus; a stem-graded spec must name its profile (Ming 困 vs Qing 男). |
| 男 | Both editions agree; 主困 at E:77 was an AI misread. |

Evidence gaps: W1 AI-read.

### TXV-16: 巨火 verse (combo_27): 陀 (Qing) vs 防[?] (Ming AI), and 曜 vs 限

Existing IDs: HW3-A-08, HW-05 (巨火 verse). Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** YES. 惡曜 (malefic stars) vs 惡限 (a malefic period) changes what the condition is about.
- **Can change rule identity:** YES. Whether Đà La is a required operand: the formulaV1 Đà requirement rests on Qing 卷三 and T1 only if the Ming reads 防 (HW3-A-08).
- **Differing characters:** qing: 陀 … 曜; ming: 防[?] … 限

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS3-507 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L507 | 陀 / 曜 | stored wikitext; not committed |
| IZ3-439 | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | IZ3 L439 | 陀 / 曜 | repo extraction |
| W1-E-91 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | E:91 (冊2 frame 56 R) | 防[?] / 限 | AI transcription with uncertainty mark |

**Independence.** Qing families agree; W1 AI-read.

**Classification options** (none selected):

- `AI_READING_UNCERTAINTY`. For: Explicit [?] on the first glyph; the same line has a second 防 later, so an AI repetition is possible (inference). Against: —
- `DIFFERENT_HISTORICAL_EDITION`. For: If confirmed, the Ming verse lacks Đà; HW3-A-08 says both Ming loci lack Đà. Against: —

**Affected.**

- combos: combo_27
- runtime: formulaV1 Đà requirement for combo_27 (HW3-A-08); not re-checked here
- tests: none identified
- counts: combos = 1

**Reviewer question.** In W1 冊2 frame 56 R, what are the character after 擎羊 and the character after 惡 in the 巨火 verse?

Answer format: two characters read Options: 陀 / 曜 / 防 / 限 / mixed (state) / illegible.

| Answer | Consequence |
| --- | --- |
| 防 / 限 | Both Ming loci lack Đà; the Đà operand is Qing/T1-profile only. |
| 陀 / 曜 | The Ming 卷五 agrees with WS3; the AI reading was a misread. |

Evidence gaps: W1 AI-read.

### TXV-17: 左右同宮 note (combo_36): birth month for 丑, 十[?] (Ming AI) vs none/四 (Qing); name 緋 vs 羅

Existing IDs: HW3-B-05, HW-05 (披緋/披羅), combo_36. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** YES. The month list says which births qualify (緋/羅 alone changes only the formation name).
- **Can change rule identity:** YES. Under the month rule (WS2 L46-48) Tả and Hữu share a palace only at 丑 (month 10) and 未 (month 4). If the Ming note reads 十月 for 丑, it states that condition; the Qing punctuation attaches 四月 to the following 卯亥 clause.
- **Differing characters:** qing: 羅; 四 after 丑 clause; ming: 緋; 十[?] for 丑

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS3-582 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L582 | 羅 | stored wikitext; not committed |
| IZ3-501 | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | IZ3 L501 | 羅 | repo extraction |
| W1-E-170 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | E:170-171 (冊2 frame 59 L cols 4-5) | 緋; 十[?] | AI transcription with uncertainty mark |

**Independence.** Qing families agree; W1 AI-read.

**Classification options** (none selected):

- `DIFFERENT_HISTORICAL_EDITION`. For: The Ming note gives a month for 丑; the Qing does not. Against: —
- `TEXTUAL_CORRUPTION`. For: Wave 3 called the Qing note garbled (formation README row 8). Against: Reviewers must not correct from placement arithmetic.
- `AI_READING_UNCERTAINTY`. For: [?] after 十. Against: —

**Affected.**

- combos: combo_36
- supportingStars: SUPPORTING_STAR_SEMANTICS zuofu
- runtime: combo_36 matching_ok in combinations.json; formula is placement-based (not re-checked here)
- tests: none identified
- counts: combos = 1

**Reviewer question.** In W1 冊2 frame 59 L cols 4-5: the digit after 十 for the 丑 case; whether the following 卯亥 clause (sixth and twelfth months) belongs to the same note; and 緋 or 羅 in the name.

Answer format: characters read and a yes/no on the clause boundary Options: 十月 for 丑 / 十 + other digit (state) / no month for 丑 / 緋 / 羅.

| Answer | Consequence |
| --- | --- |
| 十月 for 丑 | The Ming note is the only witness stating the same-palace condition; a Ming-profile spec could cite it. |
| other | The note stays unusable as a condition; the formula rests on placement alone. |

Evidence gaps: W1 AI-read.

### TXV-22: 譚星要論 first step: 命主 (Ming AI) vs 命宮 (Qing)

Existing IDs: HW-07 (命主/命宮), INTERPRETATION_METHOD_COMPARISON.md:7, :30, :202, :251. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** YES. The first object of reading is the Mệnh chủ star (Ming) or the Mệnh palace (Qing).
- **Can change rule identity:** NO. No runtime or spec encodes the reading order (INTERPRETATION_METHOD_COMPARISON; not re-checked).
- **Differing characters:** qing: 宮; ming: 主

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS3-8 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L8 | 命宮 | stored wikitext; not committed |
| W1-I-9 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | I:8-9 (冊2 frame 29 L cols 3-4) | 命主 | AI transcription; coordinator check confirmed against the transcription only |

**Independence.** Separate editions; W1 AI-read.

**Classification options** (none selected):

- `DIFFERENT_HISTORICAL_EDITION`. For: Ming vs Qing wording. Against: —
- `TEXTUAL_CORRUPTION`. For: 主/宮 is not a graphic pair; corruption less likely (inference). Against: —
- `AI_READING_UNCERTAINTY`. For: AI-only. Against: —

**Affected.**

- ids: INTERPRETATION_METHOD_COMPARISON rows :30, :202, :243
- runtime: none identified
- tests: none
- counts: methodRows = 3 (rows in INTERPRETATION_METHOD_COMPARISON.md citing this variant)

**Reviewer question.** In W1 冊2 frame 29 L cols 3-4, does the first step name 命主 or 命宮?

Answer format: characters read Options: 命主 / 命宮 / other.

| Answer | Consequence |
| --- | --- |
| 命主 | Two prints disagree on the first step; a method profile must name its edition. |
| 命宮 | Editions agree; the AI reading is withdrawn. |

Evidence gaps: W1 AI-read.

### TXV-23: 骨髓賦 opening: 次看惡星 (Ming AI) vs 次看眾星 (Qing)

Existing IDs: HW-07 (惡星/眾星), INTERPRETATION_METHOD_COMPARISON.md:7, :200, :210. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** YES. After the formation, read the malefic stars (Ming) or all stars (Qing).
- **Can change rule identity:** NO. Reading-order guidance only.
- **Differing characters:** qing: 眾; ming: 惡

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS1-533 | zh.wikisource 卷一 oldid 7913704 | Qing family A (zh.wikisource stored wikitext) | WS1 L533 | 眾 | stored wikitext; not committed |
| W1-F-14 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | F:14 (冊1 frame 39 L col 4) | 惡 | AI transcription |
| V1-p141 | V1 p.141 (dependent translation; text not reproduced) | V1 (dependent on the 全書) | p.141 | Vietnamese wording matching the Ming term | not independent — Consistent with V1 using the Ming wording (inference, INTERPRETATION_METHOD_COMPARISON.md:210). |

**Independence.** Separate editions; V1 is dependent and not a third witness.

**Classification options** (none selected):

- `DIFFERENT_HISTORICAL_EDITION`. For: Ming vs Qing. Against: —
- `AI_READING_UNCERTAINTY`. For: AI-only. Against: —

**Affected.**

- ids: INTERPRETATION_METHOD_COMPARISON rows :7, :200, :210
- runtime: none identified
- tests: none
- counts: methodRows = 3 (rows citing this variant)

**Reviewer question.** In W1 冊1 frame 39 L col 4, is the word after 次看 惡星 or 眾星?

Answer format: characters read Options: 惡星 / 眾星 / other.

| Answer | Consequence |
| --- | --- |
| 惡星 | Editions disagree; method profiles must name the edition. |
| 眾星 | Editions agree. |

Evidence gaps: W1 AI-read.

### TXV-24: 卷五 female-chart clauses: 為吉/為凶, 不佳/則佳, 七宮/七殺

Existing IDs: HW-07 (女命 clauses), INTERPRETATION_METHOD_COMPARISON.md:37-38, :251. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** YES. Opposite verdicts on two clauses (Ming AI vs Qing), and a palace count vs a star in the last clause.
- **Can change rule identity:** CONDITIONAL. Only if a female-chart reading rule is specified from this passage; none is today.
- **Differing characters:** qing: 凶; 則; 殺; ming: 吉; 不; 宮

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS3-79 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L79 | 凶; 則; 殺 | stored wikitext; not committed |
| W1-I-67 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | I:68-69 and I:71 (冊2 frame 32 R cols 3-4, 6) | 吉; 不; 宮 | AI transcription |

**Independence.** Separate editions; W1 AI-read.

**Classification options** (none selected):

- `DIFFERENT_HISTORICAL_EDITION`. For: Ming vs Qing. Against: —
- `TEXTUAL_CORRUPTION`. For: 宮/殺 could be a slip on either side. Against: 吉/凶 and 不/則 are not graphic pairs.
- `AI_READING_UNCERTAINTY`. For: AI-only. Against: —

**Affected.**

- ids: INTERPRETATION_METHOD_COMPARISON rows :37, :38
- runtime: none identified
- tests: none
- counts: methodRows = 2 (rows citing these variants)

**Reviewer question.** In W1 冊2 frame 32 R cols 3-4 and 6, record the verdict characters of the two female clauses and the character after 七.

Answer format: characters read per clause Options: as AI-read (吉; 不; 宮) / as Qing (凶; 則; 殺) / mixed (state).

| Answer | Consequence |
| --- | --- |
| as AI-read | The editions give opposite verdicts; no female-chart rule may cite this passage without naming the edition. |
| as Qing | Editions agree; the AI reading is withdrawn. |

Evidence gaps: W1 AI-read.

### TXV-25: 火星 start for 亥卯未 years: 酉 (全書 Ming AI and Qing; runtime) vs 寅 (T1 text layer)

Existing IDs: HW3-B-04, HW-09 (T1 p.11), PROFILE_COMPATIBILITY knob 7. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** YES. Hỏa Tinh position for a quarter of birth years under the T1 profile.
- **Can change rule identity:** YES. Placement rule; affects every 火-keyed formation and 四殺 test under a T1 profile (knob 7/8).
- **Differing characters:** quanshu: 酉; t1TextLayer: 寅 (Dần)

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS2-74 | zh.wikisource 卷二 oldid 1963110 | Qing family A (zh.wikisource stored wikitext) | qing-excerpts/excerpts/ws2-1963110.txt:19 (WS2 L74) | 酉 | committed Qing excerpt |
| W1-K-50 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | K:49-50 (冊1 frame 76 L) | 酉 | AI transcription |
| T1-L329 | T1 p.11 (hash only) | T1 (Vietnamese authored profile; text not reproduced) | T1 L329 | Dần | text layer, page image unchecked |
| RT | backend/src/engine/tuviRules.mjs:168-176 | B3 runtime (not a witness of the text; shown for exposure only) | hoaStart, else branch | = 全書 per knob 7 | runtime code |

**Independence.** T1 is a separately authored profile; the 全書 sides are one tradition in two editions.

**Classification options** (none selected):

- `DIFFERENT_SOURCE_PROFILE`. For: T1 is a different profile. Against: —
- `TEXTUAL_CORRUPTION`. For: Could be a T1 printing or text-layer extraction error (HW-09). Against: Page image not checked.

**Affected.**

- combos: combo_13; combo_14; combo_21; combo_27 (via knob 8 counting direction)
- profileKnobs: knob 7; knob 8 (separate CONFLICT)
- runtime: runtime = 全書 (knob 7)
- tests: none identified
- counts: combos = 4 (catalog combination IDs listed under knobs 7-8)

**Reviewer question.** On the T1 p.11 page image, which branch starts Hỏa Tinh for Hợi/Mão/Mùi years? Is the 寅 of the text layer printed or an extraction artefact?

Answer format: branch read from the page image Options: Dần (printed) / Dậu (printed; text layer wrong) / other / illegible.

| Answer | Consequence |
| --- | --- |
| Dần printed | T1 is a real profile difference; knob 7 stays CONFLICT. |
| Dậu printed | The conflict is a text-layer artefact; knob 7 becomes SHARED. |

Evidence gaps: T1 page image unchecked.

### TXV-30: combo_30 retained Sprint 9C span: garbled 同宮 … 同宮 (span) vs a likely 同宮 … 對宮 reading

Existing IDs: HW3-A-12, HW31-B-04, SA-20, T01. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER (also OWNER_DECISION_PENDING, RIGHTS_PENDING; other owners: OWNER).

- **Can change interpretation:** YES. What the modern profile intended by the 巨門 condition.
- **Can change rule identity:** YES. As encoded the default is unsatisfiable (0/144 cells); under the same-or-opposite-palace reading one cell is reachable (Sun only) (T01).
- **Differing characters:** span: 同; likelyReading: 對. Note: second relation word; modern source, rights UNKNOWN, no further text reproduced

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| SPAN | docs/knowledge/research/sprint-9c/passages/nhat-nguyet-tang-huy.txt | Modern web source retained by Sprint 9C (rights UNKNOWN; text not reproduced beyond the differing characters) | L1 | 同 | retained capture |
| LIVE | jollen.tw/97 live page | Modern web source retained by Sprint 9C (rights UNKNOWN; text not reproduced beyond the differing characters) | AI-mediated fetch 2026-10-19 (Wave 3.1 T01) | 同 (indicated) | AI-mediated, not byte-verified |

**Independence.** The span is a capture of the same page; the AI-mediated fetch is not a second witness.

**Classification options** (none selected):

- `TEXTUAL_CORRUPTION`. For: The doubled 同宮 gives no sense; the fetch indicates the live page carries it too (source garble, not capture error). Against: Not byte-verified (HW3-A-12 open).
- `DIFFERENT_INTERPRETATION`. For: The page operationalises 見 as 同宮 (AI-indicated). Against: —

**Affected.**

- combos: combo_30
- semanticQuestions: SA-20
- runtime: formulaV1 default profile sprint9c-span (never fires)
- tests: reachability regression proposed in T01 (scoped ENGINEERING_READY there; not done here)
- counts: combos = 1

**Reviewer question.** (a) HW3-A-12: what does the cited page actually show at the 巨門 condition? (b) HW31-B-04: which profile should combo_30 follow?

Answer format: (a) characters seen plus capture date; (b) one option from HW31-B-04 Options: (a) 同 repeated in the second position (as captured) / (a) 對 in the second position / (a) other / (b) keep as unsatisfiable / (b) Sun-only widened / (b) 全書 反背 + 巨暗 / (b) chart-wide both luminaries 陷.

| Answer | Consequence |
| --- | --- |
| (a) garble confirmed | Source garble; B3 capture is faithful; (b) decides meaning. |
| (a) 對宮 on page | B3 capture error; span needs a re-capture through the citation process. |

Evidence gaps: Live page not byte-verified.

### TXV-02: 地空 (W2, iztro) vs 天空 (WS2) inside the 卷二 entry on the hour-placed 空 star

Existing IDs: TC-04, HQ-B2-04, v2 REVISION_EVIDENCE.json:327-334 (地>天 ×4). Tier P1. State **OWNER_DECISION_PENDING**, decision owner OWNER (also HUMAN_REVIEW_PENDING; other owners: DOMAIN_REVIEWER).

- **Can change interpretation:** NO. Both names refer to the one hour-placed star in this entry (TC-04; X-02; T08). The sense of the clauses does not change.
- **Can change rule identity:** CONDITIONAL. Only under a name-based mapping. Read by the family-A name 天空, these clauses would bind to the runtime Thiên Không (Thái Tuế + 1), which is a different star; W2 地空 happens to match the runtime Địa Không. Mapping by identity ID (TXV-03) removes the hazard.
- **Differing characters:** familyA: 天; familyB: 地 (first character of the star name; 5 one-to-one positions plus one W2-only heading)

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS2-1963110 | zh.wikisource 卷二 oldid 1963110 (sha1 0e567caa…) | Qing family A (zh.wikisource stored wikitext) | WS2 L1199, L1205, L1207, L1209, L1213 (line hashes in TC lineHashes.WS2) | 天空 | stored wikitext; not committed (scratch only) |
| W2 | docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt (sha256 b824c61e…; five byte-identical copies in juan2-palace/*) | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | L505 (heading), L506, L508, L509, L510, L512 | 地空 | repo extraction of iztro zh_TW ancientBook-2 — W2 also keeps 天空 at L92, L506 (second name in the line), L511, L536 and L642: the family-B renaming is partial. |
| IZ-2-zh_CN | iztro 2f00e2ab docs/learn/ancientBook-2.html (blob 7b528cd7…) | Qing family B (iztro 2f00e2ab zh_CN page; same text as zh_TW in another script) | same 6 positions (TC-04 sourceB0) | 地空 | pinned upstream file |

**Independence.** W2 and both iztro pages are one witness. WS2 is family A, partly dependent on B. No Ming witness: the Ming 卷二 palace text is not transcribed.

**Classification options** (none selected):

- `COPY_FAMILY_DIVERGENCE`. For: Both iztro pages read 地空 at the same positions, so it is not a script-conversion effect (TC-04). No WS2 line contains 地空. Against: Does not show whether iztro edited the name or copied a source that already had it.
- `DIFFERENT_TECHNICAL_IDENTITY`. For: 天空 and 地空 are distinct runtime stars; W2 uses both names inside one entry. Against: Wave 3 X-02 / Wave 3.1 T08 identify the hour-placed 全書 天空 with runtime Địa Không, so both names point to one object here.
- `TEXTUAL_CORRUPTION`. For: — Against: The substitution is systematic (5 positions plus a heading), not a slip.
- `SCRIPT_CONVERSION`. For: — Against: 天 and 地 are not script forms of each other.

**Affected.**

- attribution: knowledge-wave-3/supporting/SUPPORTING_STAR_SEMANTICS.json:2261-2275 and .md:32, :464 (tiankong_hour alias described as the W2:505 heading); SUPPORTING_STAR_SEMANTICS.json:2444, :2462-2467 and .md:485, :488 (adverse condition W2:509; family A reads 天空 at WS2 L1207); knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md:43 (knob 9 cites the iztro name); knowledge-wave-2/OPERAND_TERMINOLOGY_COLLATION.md:106, :146, :157; knowledge-wave-2/SUPPORTING_STAR_INVENTORY.md:98; SUPPORTING_STAR_DOSSIERS.md (W2:506-511 cites)
- runtime: backend/src/engine/tuviRules.mjs:163-164 places Địa Không by hour; :226 places Thiên Không at Thái Tuế + 1. No current rule maps these clauses.
- tests: none
- counts: attributionFiles = 5 (research files (paths above) whose wording attributes the iztro name to the 全書); knowledgeRecords = 0 (knowledge-first-batch-* records whose range covers W2 L505-512 (recs.py)); substitutionPositions = 5 (one-to-one 天/地 positions W2 vs WS2 (plus 1 W2-only heading))

**Reviewer question.** For a 全書-profile citation of the 卷二 hour-star entry: cite the family-A lines (WS2 L1199-1213, 天空), or cite W2 with a note that W2 and iztro read 地空?

Answer format: One option; the mapping to a runtime star is not decided here (TXV-03). Options: cite WS2 L1199-1213 as the 全書 wording / cite W2 with a variant note (地空 is the iztro wording) / cite both with the variant recorded / defer until a Ming 卷二 transcription exists.

| Answer | Consequence |
| --- | --- |
| cite WS2 | Requires committing or excerpting WS2 L1199-1213 under the existing Qing-excerpt policy (not done here). Wave 3 attribution wording would be corrected by an addendum. |
| cite W2 with note | Existing W2 citations stay; each carries a note that the name is iztro-specific. |
| both | Two locators per citation; no change to the identity finding. |
| defer | Status quo; the attribution wording in Wave 3 stays uncorrected. |

Evidence gaps: No Ming witness for this entry. WS2 L1199-1213 exists only in scratch.

### TXV-10: 辛 pair order in the 魁鉞 verse: 虎馬 (WS2) vs 馬虎 (Ming AI)

Existing IDs: HW31-B-01 (辛 order), PROFILE_COMPATIBILITY knob 5, T10, v2 row PRF:$.knobs[4]. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** CONDITIONAL. Only where a reading distinguishes 魁 from 鉞 (e.g. WS1:396).
- **Can change rule identity:** CONDITIONAL. If each pair lists 魁 first (as 甲 牛羊 = 魁丑 鉞未), Ming 馬虎 gives 辛 魁午 鉞寅 (= runtime) and WS2 虎馬 the reverse. The verse does not state the order convention (T10 structuralDeductions).
- **Differing characters:** qing: 虎馬; ming: 馬虎

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS2-52 | zh.wikisource 卷二 oldid 1963110 | Qing family A (zh.wikisource stored wikitext) | qing-excerpts/excerpts/ws2-1963110.txt:9 | 虎馬 | committed Qing excerpt |
| W1-75L | docs/knowledge/research/knowledge-wave-3-1/source-conflicts/w1_frames_75_76R_B.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | :32 (frame 75 L col 7) | 馬虎 | AI transcription |
| RT | backend/src/data/khoiMap.json / vietMap.json key "7" | B3 runtime (not a witness of the text; shown for exposure only) | 辛 | Khôi Ngọ, Việt Dần | runtime data |

**Independence.** As TXV-09.

**Classification options** (none selected):

- `DIFFERENT_HISTORICAL_EDITION`. For: Two prints, two orders. Against: —
- `DIFFERENT_INTERPRETATION`. For: The rule effect depends on an unstated order convention, not only on the characters. Against: —
- `TEXTUAL_CORRUPTION`. For: Metathesis is a common slip. Against: No evidence which side.
- `AI_READING_UNCERTAINTY`. For: Ming AI-only. Against: —

**Affected.**

- profileKnobs: knob 5
- v2Rows: PRF:$.knobs[4].sources[0]; SEM:$.stars[4].placement[0].sources[0] (same row as TXV-09)
- runtime: runtime 辛 Khôi Ngọ / Việt Dần
- tests: none
- counts: v2Rows = 2 (v2 supporting rows showing the order pair)

**Reviewer question.** (a) In W1 frame 75 L col 7, is the 辛 pair 馬虎 or 虎馬? (b) Does the verse convention list 魁 first in every pair?

Answer format: (a) characters; (b) yes / no / not determinable Options: (a) 馬虎 / (a) 虎馬 / (b) yes / (b) no / (b) not determinable.

| Answer | Consequence |
| --- | --- |
| (a) 馬虎 and (b) yes | Ming supports runtime 辛 魁午 鉞寅; WS2 order recorded as a variant. |
| (b) not determinable | Knob 5 stays PARTIAL ({寅, 午} pair only) whatever the order. |

Evidence gaps: Order convention not stated in any witness read.

### TXV-13: 帶劍 vs 帶箭 in the 馬頭 formation name (combo_41)

Existing IDs: HW-05 (帶劍/帶箭), HW3-A-04, HQ-10, T03, HIGH_IMPACT_CONFLICTS.md §4. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER (also OWNER_DECISION_PENDING; other owners: OWNER).

- **Can change interpretation:** CONDITIONAL. The two characters are homophones in Mandarin (jiàn), so the character alone does not decide sense. What matters is whether the loci name one formation or two: the Ming print uses the name for a non-午 pattern (C:39), an adverse 午 pattern (G:79) and favourable 午 patterns (C:108, D:88).
- **Can change rule identity:** CONDITIONAL. Formation identity (one catalog entry or two). formulaV1 already keeps 擎羊入廟 separate (PS-A-32); PS-A-33 is a separately named PARTIAL spec.
- **Differing characters:** formA: 劍; formB: 箭

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| W1-G-210 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | G:210 | 箭 | AI transcription |
| W1-C-108 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | C:108 | 箭 | AI transcription; Wave 3.1 re-read agrees |
| W1-C-39 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | C:39 | 劍 | AI transcription |
| W1-G-79 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | G:79 | 劍 | AI transcription |
| W1-D-88 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | D:88 | 劍 | AI transcription |
| W1-E-132 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | E:132 | 劍 | AI transcription |
| WS1 | zh.wikisource 卷一 oldid 7913704 | Qing family A (zh.wikisource stored wikitext) | WS1 L34, L584, L830 | 劍 | stored wikitext; not committed |
| WS3-542 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L542 (= IZ3 L471; counterpart of E:132) | 劍 | stored wikitext; not committed |
| WS3-358 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L358 (= IZ3 L303) | 箭 | stored wikitext; not committed |
| CATALOG | backend/src/data/combinations.json entry 41 | B3 runtime (not a witness of the text; shown for exposure only) | name | Tiễn (= 箭) | runtime catalog |

**Independence.** The split runs inside each edition (Ming: 箭 at G:210/C:108, 劍 elsewhere; Qing: 劍 in WS1, 箭 in WS3), so it is not an edition-level divergence.

**Classification options** (none selected):

- `DIFFERENT_TECHNICAL_IDENTITY`. For: The loci attach the name to different patterns with opposite polarities (T03 contradiction). Against: The same pattern (午 with 擎羊) appears under both characters.
- `TEXTUAL_CORRUPTION`. For: Homophone substitution is common; both characters occur within single editions. Against: No locus is clearly the original.
- `DIFFERENT_INTERPRETATION`. For: The 馬有刄 gloss (C:39 / WS1:830) is unreachable under 刄 = 擎羊 (HIGH_IMPACT_CONFLICTS §4 fact 1), so readers must construe 刄. Against: That is the 刄 question, separate from 劍/箭.

**Affected.**

- combos: combo_41
- predicateSpecs: PS-A-32; PS-A-33
- runtime: catalog name uses Tiễn; formulaV1 notASynonymOf Mã Đầu Đới Tiễn (Wave 3 §4)
- tests: none identified
- counts: loci = 11 (text loci (6 Ming AI lines + 5 family-A lines: WS1 L34, L584, L830, WS3 L358, L542; IZ3 counterparts not counted separately)); combos = 1

**Reviewer question.** Should B3 treat 馬頭帶劍 and 馬頭帶箭 as one formation name with a graphic/phonetic variant, or as names of distinct patterns? (Paleography of the six Ming loci first, under HW3-A-04.)

Answer format: paleography per locus, then one identity option (owner/domain lead) Options: one name, variant spelling / two formations (state which loci belong to which) / undecidable on the evidence.

| Answer | Consequence |
| --- | --- |
| one name | The catalog name can cite both spellings; the polarity conflict among loci remains (T03). |
| two formations | combo_41 needs a split under the naming policy (HW-10 / HQ-10); no runtime change here. |
| undecidable | combo_41 stays UNRESOLVED (T03). |

Evidence gaps: All Ming loci AI-read.

### TXV-27: 火鈴夾命 note: 寅申 (Qing) vs 寅宮 (Ming AI) in the worked example

Existing IDs: TC-15 (part), v2 row SEM:$.stars[10].relations[0]. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** CONDITIONAL. Whether the example covers only Mệnh at 寅 or also its mirror 申; the stated 火/鈴 branches fit 寅 only.
- **Can change rule identity:** CONDITIONAL. Only if the example is used to define the scope of the flank; the flank itself is defined by adjacency, not by this example.
- **Differing characters:** qing: 申; ming: 宮

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS3-560 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L560 | 寅申 | stored wikitext; not committed |
| IZ3-486 | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | IZ3 L486 | 寅申 | repo extraction |
| W1-E-151 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | E:151 | 寅宮 | AI transcription |

**Independence.** Qing families agree; W1 AI-read.

**Classification options** (none selected):

- `DIFFERENT_HISTORICAL_EDITION`. For: Ming vs Qing. Against: —
- `TEXTUAL_CORRUPTION`. For: 申/宮 could be a slip either way. Against: —
- `AI_READING_UNCERTAINTY`. For: AI-only. Against: —

**Affected.**

- supportingStars: SUPPORTING_STAR_SEMANTICS huoxing (火鈴夾命 relation)
- v2Rows: SEM:$.stars[10].relations[0].sources[1]
- runtime: not re-checked
- tests: none
- counts: v2Rows = 1

**Reviewer question.** In the Ming 火鈴夾命 note (E:151), is the Mệnh position 寅宮 or 寅申?

Answer format: characters read Options: 寅宮 / 寅申 / other.

| Answer | Consequence |
| --- | --- |
| 寅宮 | The Ming example is specific to 寅; Qing 寅申 recorded as variant. |
| 寅申 | Editions agree. |

Evidence gaps: W1 AI-read.

### TXV-08: 日上 (W2 L51, iztro) vs 月上 (WS2 L199): starting point for the hour count in the 鐵蛇關 child-danger method

Existing IDs: v2 supporting-scratch/README.md:141 ("Textual difference"), v2 REVISION_EVIDENCE.json:308-311, :334 (日>月 called an alignment artefact), TC notConflicts[0]. Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

**Record correction.** TC notConflicts carried v2's label "alignment artefact" without re-examination. Re-read here: it is a real one-character substitution between families. The v2 context string (REVISION_EVIDENCE.json:311) already shows it. Both iztro pages read 日; family A reads 月. The adjacent 夫>三 pair is confirmed as a heading difference (W2 L576 iztro heading vs WS2 L1345 section heading), not a body variant.

- **Can change interpretation:** NO. No interpretation in B3 uses this method.
- **Can change rule identity:** YES (for this method). The prose step that places the hour starts from the day position (W2) or from the month position (WS2); the two readings give different palaces. No catalog entry, record or runtime rule uses the method today.
- **Differing characters:** familyA: 月; familyB: 日

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS2-199 | zh.wikisource 卷二 oldid 1963110 | Qing family A (zh.wikisource stored wikitext) | WS2 L199 (line sha256 in qingLineHashes.WS2.199) | 月 | stored wikitext; not committed |
| W2-51 | docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | W2 L51 | 日 | repo extraction of iztro zh_TW |
| IZ-zh_CN-2 | iztro zh_CN ancientBook-2 (blob 7b528cd7…; scratch cr/B2/net, sha256 da55244c…) | Qing family B (iztro 2f00e2ab zh_CN page; same text as zh_TW in another script) | same sentence | 日 | pinned upstream file, read in this packet |
| VERSE | verse line preceding the prose in both families | Qing family A (zh.wikisource stored wikitext) and Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | WS2 L197 / W2 L50 | n/a | context — Both families give the verse sequence year, month, day, then hour; the verse is not in dispute. |

**Independence.** W2 and both iztro pages are one witness; WS2 is family A. No Ming transcription of this frame (W1 K:28 records only the heading, 冊1 frame 81 R).

**Classification options** (none selected):

- `COPY_FAMILY_DIVERGENCE`. For: Both iztro pages read 日; WS2 reads 月 (checked in this packet). Against: Does not say which family transmits the print.
- `TEXTUAL_CORRUPTION`. For: In family A the preceding clause in the same sentence also has 月 in this position, so a repetition slip is possible (inference). The verse in both families orders year, month, day, then hour. Against: Inference only; no print witness.
- `DIFFERENT_INTERPRETATION`. For: — Against: The characters differ; this is not a construal issue.

**Affected.**

- runtime: none (grep backend/src, frontend/src: no 鐵蛇 / Kim Tỏa / Thiết Xà hit)
- tests: none
- counts: records = 0 (knowledge records or research citations of W2 L50-51 or WS2 L197-199 (recs.py; grep)); v2Rows = 1 (v2 per-line tally entry (MATERIAL_TEXT_DIFFERENCE line inside SEM:$.meta.supersedes#WS2L36-219))

**Reviewer question.** Before any use of the child-danger method: in a print witness of 卷二 (or the Ming 冊1 frame 81 R), is the hour counted from the day position or the month position?

Answer format: character read plus frame/column Options: 日 / 月 / other / illegible / not present.

| Answer | Consequence |
| --- | --- |
| 日 | Family A L199 is recorded as divergent; W2 citations need no note. |
| 月 | W2/iztro is recorded as divergent; any spec of the method must cite family A. |
| unanswered | The method stays unspecifiable; nothing in B3 uses it today. |

Evidence gaps: No Ming transcription of frame 81 R. WS2 L199 exists only in scratch.

### TXV-06: 凋 vs 雕 (卷三, pine-and-cypress image)

Existing IDs: TC-07, HQ-B2-03(a). Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** CONDITIONAL. 凋 "wither" vs 雕 "carve" changes the sense of that sentence in the zh_TW copy. No record, claim or Wave 3/3.1 file cites the line, so no B3 interpretation changes today; it would if IZ3 L541 were quoted.
- **Can change rule identity:** NO. No rule uses the sentence.
- **Differing characters:** zh_TW-derived: 雕; others: 凋

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS3-633 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L633 | 凋 | stored wikitext; not committed |
| IZ3-541 | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | IZ3 L541 | 雕 | repo extraction of iztro zh_TW |
| IZ-zh_CN-3 | iztro zh_CN ancientBook-3 | Qing family B (iztro 2f00e2ab zh_CN page; same text as zh_TW in another script) | aligned position (1/1) | 凋 | pinned upstream file |
| W1-H-30 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | H:30 | 凋 | AI transcription |

**Independence.** As TXV-05.

**Classification options** (none selected):

- `SCRIPT_CONVERSION`. For: R1 alignment 凋→雕 1/1 in the same converter profile. Against: Tool and direction not confirmed.
- `TEXTUAL_CORRUPTION`. For: The zh_TW character changes the sense, so as a reading it is a corruption. Against: —

**Affected.**

- runtime: none
- tests: none
- counts: records = 0 (records, claims or Wave 3/3.1 files citing IZ3 L541 or WS3 L633 (TC-07 grep; recs.py))

**Reviewer question.** Bundled with TXV-05 (a): accept 雕 in IZ3 L541 as converter substitution for 凋?

Answer format: accept / reject Options: accept / reject.

| Answer | Consequence |
| --- | --- |
| accept | Any future quote of IZ3 L541 carries a note. |
| reject | Needs a print reading; no current record affected. |

Evidence gaps: W1 AI-read.

### TXV-29: 吉 (Ming AI) vs 言 (WS1 L858) in the gloss on the 君子 condition

Existing IDs: TC-12, HQ-B-01 (context). Tier P1. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER.

- **Can change interpretation:** CONDITIONAL. With 吉 the gloss combines sha stars with auspicious stars in the condition, which is context for TXV-01; with 言 it does not.
- **Can change rule identity:** NO. No rule cites the gloss.
- **Differing characters:** qing: 言; ming: 吉

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS1-858 | zh.wikisource 卷一 oldid 7913704 | Qing family A (zh.wikisource stored wikitext) | WS1 L858 (TC lineHashes.WS1.858) | 言 | stored wikitext (simplified part); not committed |
| W1-C-55 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | C:55 (冊1 frame 72 L) | 吉 | AI transcription |

**Independence.** Different editions; W1 AI-read.

**Classification options** (none selected):

- `TEXTUAL_CORRUPTION`. For: 吉 and 言 are graphically close; a slip on either side is possible. Against: —
- `DIFFERENT_HISTORICAL_EDITION`. For: Two prints. Against: —
- `AI_READING_UNCERTAINTY`. For: AI-only. Against: —

**Affected.**

- ids: TXV-01 (inference only)
- runtime: none
- tests: none
- counts: records = 0 (records citing WS1 L858 or C:55 directly (grep: only SUPPORTING_STAR_DOSSIERS.md mentions C:55))

**Reviewer question.** In W1 冊1 frame 72 L, the character after 而 in the gloss on the 君子 condition.

Answer format: character read Options: 吉 / 言 / other / illegible.

| Answer | Consequence |
| --- | --- |
| 吉 | Weak context that a 君子在野 condition can include auspicious stars (bears on TXV-01, not decisive). |
| 言 | No bearing on TXV-01. |

Evidence gaps: W1 AI-read.

### TXV-05: 迭 vs 叠 in the 羊陀 doubling term (and the Wave 3 label 疊並)

Existing IDs: TC-03, HQ-B2-03, v2 X1 / HV-05 (DISPUTED_PAIR), v2 row WS3:546 HUMAN_REVIEW_REQUIRED, TI-13, NT-09. Tier P2. State **HUMAN_REVIEW_PENDING**, decision owner DOMAIN_REVIEWER (also OWNER_DECISION_PENDING; other owners: OWNER).

- **Can change interpretation:** NO. The text defines the term in its own words (IZ3 L155 / WS3 L124), so the defined conditions do not depend on the character. Quotation fidelity and research labels do.
- **Can change rule identity:** NO. No runtime 流羊/流陀 doubling logic (TC-03 runtime grep).
- **Differing characters:** zh_TW-derived copies: 叠; all other witnesses: 迭; waveLabel: 疊 (attested in no witness)

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS3 | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L123, L124, L128, L429, L546 (x2) | 迭 | stored wikitext; not committed |
| WS1-QA | zh.wikisource 卷一 oldid 7913704 | Qing family A (zh.wikisource stored wikitext) | WS1 L311, L342 (x2) (counterparts of qa-tham_lang L3, qa-that_sat L3) | 迭 | stored wikitext; not committed |
| IZ3 | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt (sha256 bc1a8d8f…) | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | L154, L155, L161, L365, L475 (x2) | 叠 | repo extraction of iztro zh_TW |
| QA-copies | docs/knowledge/research/knowledge-first-batch-11/qa-tham_lang-excerpt.txt; knowledge-first-batch-12/qa-that_sat-excerpt.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | qa-tham_lang L3 (x1); qa-that_sat L3 (x2) | 叠 | repo extraction of iztro zh_TW |
| IZ-zh_CN | iztro 2f00e2ab zh_CN ancientBook-3 (blob c367d53e…) and ancientBook-qa (blob 2687e546…) | Qing family B (iztro 2f00e2ab zh_CN page; same text as zh_TW in another script) | all 10 aligned positions (卷三 6, Q&A 4) | 迭 | pinned upstream file |
| W1 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/ | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | I:166, I:169, I:178; E:136-137; D:173; F:168; shisi_A:17; shisi_B:14 | 迭 | AI transcription |

**Independence.** IZ3, the Q&A copies and iztro zh_TW are one witness with iztro zh_CN. WS1 L396 (更迭, committed at qing-excerpts/excerpts/ws1-7913704.txt:10) is a different word and is one of the 10 aligned positions, not a counterpart of the doubling term.

**Classification options** (none selected):

- `SCRIPT_CONVERSION`. For: R1 positional alignment: zh_CN 迭 aligned to zh_TW 叠 at 10/10 positions, equal Han lengths, deterministic map (TC converterProfile). Against: Tool and direction not confirmed. 迭 and 叠 are different words (v2 Lead ruling), so this is a lossy conversion, not a harmless script pair.
- `COPY_FAMILY_DIVERGENCE`. For: — Against: Within family B the zh_CN page agrees with family A; the split is internal to iztro conversion.
- `TEXTUAL_CORRUPTION`. For: If the conversion is regarded as an error, 叠 is a converter-introduced corruption. Against: Not a scribal slip.
- `DIFFERENT_INTERPRETATION`. For: — Against: Both characters describe the same defined doubling here.

**Affected.**

- quotesOrLabels: knowledge-wave-3/temporal/TEMPORAL_MATRIX.json:1052-1053 and .md:89 (TI-13: quotes IZ3 L155 with 叠; rule text uses 疊並); knowledge-wave-3/temporal/NATAL_TEMPORAL_INTERACTION.md:35, :49 (NT-09 label 疊並); knowledge-wave-3/supporting/SUPPORTING_STAR_SEMANTICS.json:1598, :1609 and .md:340 (WS3:546 quote with 迭); knowledge-first-batch-37/knowledge-records.json:304 and DOSSIER.md:62 (KRB37-TAT-ACH-THAM-LANG boundary note names the qa-tham_lang L3 clause)
- knowledgeRecords: KRB11-QL-THAM; KRB11-TB-THAM; KRB12-DI-SAT; KRB12-QL-SAT; KRB14-DT-THAM; KRB14-PD-THAM; KRB15-NB-SAT; KRB15-PD-SAT; KRB37-DIEN-TRACH-THAT-SAT; KRB37-TAT-ACH-THAM-LANG
- wave31LocatorOnly: TL-01; TL-06; TS-01; TS-04; TS-05
- runtime: none
- tests: none
- counts: quotesOrLabels = 4 (research items that quote or label the term (TI-13, NT-09, SUPPORTING_STAR_SEMANTICS WS3:546 row, KRB37-TAT-ACH-THAM-LANG note)); knowledgeRecords = 10 (records whose range covers qa-tham_lang L3 or qa-that_sat L3 (recs.py; none covers IZ3 L154-475 disputed lines)); repoPositionsZhTwForm = 9 (occurrences of 叠 in repo zh_TW-derived copies (IZ3 6 + qa-tham_lang 1 + qa-that_sat 2))

**Reviewer question.** (a) Accept that 叠 in IZ3 and the iztro Q&A copies is consistent with converter substitution for 迭, so any quote from those copies carries a variant note? (b) Should research labels for the doubling term use a witnessed form (迭並/迭并 per WS1 L311, L342 and WS3; 迭併 per W1) instead of the unattested 疊並?

Answer format: (a) accept / reject / need more evidence; (b) one label option. Options: (a) accept / (a) reject (state the reason) / (a) need the converter tool or table first / (b) 迭並 / (b) 迭併 / (b) keep 疊並 as a normalised label with a note / (b) other.

| Answer | Consequence |
| --- | --- |
| (a) accept | Quotes from IZ3 / qa copies carry a note; TI-13 excerpt and the KRB37 note get an addendum, not an edit (packets are frozen). |
| (a) reject | The zh_TW copies stand as their own reading; HQ-B2-03 needs a print witness. |
| (b) witnessed label | TI-13 and NT-09 labels are superseded by an addendum; no rule change. |
| (b) keep 疊並 | The label is recorded as an editorial normalisation attested in no witness. |

Evidence gaps: Converter tool and direction not confirmed. W1 AI-read.

### TXV-07: 兇 vs 凶 (general, and the de-ngo-hung-do span)

Existing IDs: TC-02, HQ-B2-02, v3 REPIN_MAP de-ngo-hung-do (REPIN_SCRIPT_VARIANT x17). Tier P2. State **OWNER_DECISION_PENDING**, decision owner OWNER (also ENGINEERING_PENDING; other owners: ENGINEERING).

- **Can change interpretation:** NO. The two forms name the same word in these phrases.
- **Can change rule identity:** NO. Not a runtime rule. It is a test-gate hazard: backend/src/knowledge/sprint9cBaseline.js:50 keys obligation aphorism_only on the literal 兇-form phrase and :90-91 matches by substring; sprint9cObligationIds is called only from backend/test/sprint9cDiscovery.test.mjs.
- **Differing characters:** renderAndZh_TW: 兇; storedWikitextAndZh_CN: 凶

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS1-45 | zh.wikisource 卷一 oldid 7913704 | Qing family A (zh.wikisource stored wikitext) | WS1 L45 (TC lineHashes.WS1.45) | 凶 | stored wikitext |
| SPAN-9C | Sprint 9C de-ngo-hung-do span (sourceDigest 06ebecaf…) = zh-hant render of 全覽 oldid 850734 | Qing family A (zh.wikisource stored wikitext), render-time conversion | v3 REPIN_MAP.json:1974-1989, :2958-2994 | 兇 | rendered view |
| W1-G-217 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | G:217-218 | 凶 | AI transcription |
| IZ-pair | iztro 2f00e2ab zh_CN vs zh_TW (all pages) | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | 289/289 aligned positions | 凶 → 兇 | R1 positional alignment |

**Independence.** The render is family A converted at view time; zh_TW is iztro converted. W1 is a separate edition, AI-read.

**Classification options** (none selected):

- `SCRIPT_CONVERSION`. For: Render and zh_TW both show 兇 where their sources show 凶 (TC-02). Against: —

**Affected.**

- deNgoHungDo: 17 occurrences REPIN_SCRIPT_VARIANT (v3 REPIN_MAP); reconciliation kept (v3 STATUS_CONSISTENCY_AUDIT 63/63 replays).
- tests: backend/test/sprint9cDiscovery.test.mjs via sprint9cBaseline.js:50, :90-91
- runtime: none
- counts: spanOccurrences = 17 (citation occurrences carrying the de-ngo-hung-do span (v3 REPIN_MAP)); testFiles = 1 (test files whose derived obligations depend on the literal 兇 form)

**Reviewer question.** For any future re-pin of de-ngo-hung-do: keep the 兇-form span with the stored-wikitext 凶 recorded as a script variant, or first make the sprint9cDiscovery gate accept a folded 兇=凶 match before any span text changes?

Answer format: one option (owner decision) Options: keep the 兇 span; record 凶 as script variant / fold first (engineering), then allow the 凶 span / defer: no re-pin of this span.

| Answer | Consequence |
| --- | --- |
| keep | No test change; the span stays a render-derived form with a recorded variant. |
| fold first | ENGINEERING_PENDING: a test-gate change outside this packet; only then may span text change, and its sourceDigest will change. |
| defer | Status quo. |

Evidence gaps: W1-G AI-read.

### TXV-04: 向 (WS2 L88) vs 回 (W1 K:61) in the 天空 placement verse

Existing IDs: TC-13, HW3-B-02 (c5 direction word), v2 row SEM:$.stars[13].placement[1]. Tier P3. State **RESEARCH_PREPARED**, decision owner none (also HUMAN_REVIEW_PENDING; other owners: DOMAIN_REVIEWER).

- **Can change interpretation:** NO. Both give the same counting direction (T08).
- **Can change rule identity:** NO. Direction is carried by 逆 in both.
- **Differing characters:** qing: 向; ming: 回

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS2-88 | zh.wikisource 卷二 oldid 1963110 | Qing family A (zh.wikisource stored wikitext) | qing-excerpts/excerpts/ws2-1963110.txt:33 | 向 | committed Qing excerpt |
| W1-K-61 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | K:61 | 回 | AI transcription; image re-read in Wave 3.1 T08 |

**Independence.** Different editions; W1 AI-read.

**Classification options** (none selected):

- `DIFFERENT_HISTORICAL_EDITION`. For: Ming and Qing are separate prints. Against: —
- `AI_READING_UNCERTAINTY`. For: The Ming reading is AI-only. Against: The T08 re-read agrees (same model family, so not independent).

**Affected.**

- ids: T08; HW3-B-02; combo_57 criterion 3 (reverted in Wave 3; CROSS_DOMAIN_CONFLICT_REGISTER X-21)
- runtime: none
- tests: none
- counts: records = 0 (knowledge records citing WS2 L88 or K:61)

**Reviewer question.** Covered by TXV-03 part (a).

Answer format: as TXV-03 (a) Options: 回 / 向 / other / illegible.

| Answer | Consequence |
| --- | --- |
| any | No rule change. A Source Review score that rested on the Ming wording (combo_57 criterion 3) may be reconsidered only through the review process. |

Evidence gaps: W1 AI-read.

### TXV-18: 雙祿 formation name: 重返 (Qing) vs 重逢 (Ming AI)

Existing IDs: HW-05 (雙祿重逢/重返), v2 row SEM:$.stars[6].relations[3], PS-A-14 note. Tier P3. State **RESEARCH_PREPARED**, decision owner none.

- **Can change interpretation:** NO. PS-A-14 note: 雙祿重逢 (E:184) names no palace; palace-stating witnesses define the formation.
- **Can change rule identity:** NO. Neither form alters an operand, branch, stem or relation.
- **Differing characters:** qing: 重返; ming: 重逢

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| QING | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L594 | 重返 | stored wikitext; not committed |
| IZ3 | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | IZ3 L512 | 重返 | repo extraction |
| W1 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | E:184 | 重逢 | AI transcription |

**Independence.** Qing families agree where both exist; W1 separate edition, AI-read.

**Classification options** (none selected):

- `DIFFERENT_HISTORICAL_EDITION`. For: Ming vs Qing wording. Against: —
- `AI_READING_UNCERTAINTY`. For: Ming AI-only. Against: —

**Affected.**

- combos: combo_17
- runtime: none (name or wording only)
- tests: none
- counts: combos = 1 (catalog combination IDs whose source note contains the locus)

**Reviewer question.** Optional confirmation under HW-05: record what W1 shows at E:184.

Answer format: characters read Options: 重逢 / 重返 / other.

| Answer | Consequence |
| --- | --- |
| any | Quotation/label note only; no rule or interpretation change. |

Evidence gaps: W1 AI-read.

### TXV-19: 貪武 line of the 骨髓賦: 威鎮 (Qing) vs 威壓 (Ming AI)

Existing IDs: HW-05 (威壓/威鎮). Tier P3. State **RESEARCH_PREPARED**, decision owner none.

- **Can change interpretation:** NO. Synonymous verbs; no condition change.
- **Can change rule identity:** NO. Neither form alters an operand, branch, stem or relation.
- **Differing characters:** qing: 鎮; ming: 壓

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| QING | zh.wikisource 卷一 oldid 7913704 | Qing family A (zh.wikisource stored wikitext) | WS1 L567 | 鎮 | stored wikitext; not committed |
| W1 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | F:163 | 壓 | AI transcription |

**Independence.** Qing families agree where both exist; W1 separate edition, AI-read.

**Classification options** (none selected):

- `DIFFERENT_HISTORICAL_EDITION`. For: Ming vs Qing wording. Against: —
- `AI_READING_UNCERTAINTY`. For: Ming AI-only. Against: —

**Affected.**

- combos: combo_12
- runtime: none (name or wording only)
- tests: none
- counts: combos = 1 (catalog combination IDs whose source note contains the locus)

**Reviewer question.** Optional confirmation under HW-05: record what W1 shows at F:163.

Answer format: characters read Options: 壓 / 鎮 / other.

| Answer | Consequence |
| --- | --- |
| any | Quotation/label note only; no rule or interpretation change. |

Evidence gaps: W1 AI-read.

### TXV-20: combo_37 line of the 骨髓賦: 允矣 (Qing) vs [允/尤]美 (Ming AI)

Existing IDs: HW-05 (美/矣). Tier P3. State **RESEARCH_PREPARED**, decision owner none.

- **Can change interpretation:** NO. Particle vs adjective; no condition change. The Ming 允/尤 is itself uncertain (F:187).
- **Can change rule identity:** NO. Neither form alters an operand, branch, stem or relation.
- **Differing characters:** qing: 矣; ming: 美

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| QING | zh.wikisource 卷一 oldid 7913704 | Qing family A (zh.wikisource stored wikitext) | WS1 L566 | 矣 | stored wikitext; not committed |
| W1 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | F:158 | 美 | AI transcription |

**Independence.** Qing families agree where both exist; W1 separate edition, AI-read.

**Classification options** (none selected):

- `DIFFERENT_HISTORICAL_EDITION`. For: Ming vs Qing wording. Against: —
- `AI_READING_UNCERTAINTY`. For: Ming AI-only. Against: —

**Affected.**

- combos: combo_37
- runtime: none (name or wording only)
- tests: none
- counts: combos = 1 (catalog combination IDs whose source note contains the locus)

**Reviewer question.** Optional confirmation under HW-05: record what W1 shows at F:158.

Answer format: characters read Options: 美 / 矣 / other.

| Answer | Consequence |
| --- | --- |
| any | Quotation/label note only; no rule or interpretation change. |

Evidence gaps: W1 AI-read.

### TXV-21: 天機 巳/酉 line: 宮 after 酉 present (Ming AI) or absent (Qing)

Existing IDs: HW-05 (天機 巳/酉 宮). Tier P3. State **RESEARCH_PREPARED**, decision owner none.

- **Can change interpretation:** NO. Same branches either way.
- **Can change rule identity:** NO. Neither form alters an operand, branch, stem or relation.
- **Differing characters:** qing: 宮 absent; ming: 宮 present

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| QING | zh.wikisource 卷三 oldid 2268626 | Qing family A (zh.wikisource stored wikitext) | WS3 L372 | 宮 absent | stored wikitext; not committed |
| IZ3 | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt | Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | IZ3 L316 | 宮 absent | repo extraction |
| W1 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | D:104 | 宮 present | AI transcription |

**Independence.** Qing families agree where both exist; W1 separate edition, AI-read.

**Classification options** (none selected):

- `DIFFERENT_HISTORICAL_EDITION`. For: Ming vs Qing wording. Against: —
- `AI_READING_UNCERTAINTY`. For: Ming AI-only. Against: —

**Affected.**

- combos: combo_47
- runtime: none (name or wording only)
- tests: none
- counts: combos = 1 (catalog combination IDs whose source note contains the locus)

**Reviewer question.** Optional confirmation under HW-05: record what W1 shows at D:104.

Answer format: characters read Options: 宮 present / 宮 absent / other.

| Answer | Consequence |
| --- | --- |
| any | Quotation/label note only; no rule or interpretation change. |

Evidence gaps: W1 AI-read.

### TXV-26: Ming/Qing placement-verse differences with no rule effect (typos, AI uncertainty marks, rhyme word)

Existing IDs: TC-15 (part), v2 SUPPORTING_SCRATCH_ROWS crossEditionRepoWitness MATERIAL rows (see subItems). Tier P3. State **RESEARCH_PREPARED**, decision owner none.

- **Can change interpretation:** NO. Each pair leaves branch, stem and star unchanged, or the Ming side is an explicit AI uncertainty mark that agrees with the Qing value in one of its alternatives.
- **Can change rule identity:** NO. See per item.
- **Differing characters:** per subItem

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| WS2/WS3 | zh.wikisource 卷二 1963110 / 卷三 2268626 | Qing family A (zh.wikisource stored wikitext) | per subItem | per subItem | committed excerpt or stored wikitext |
| W1 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/ and knowledge-wave-3-1/source-conflicts/w1_frames_75_76R_B.txt | Ming W1 (NAJ 子060-0001), single-pass AI transcription, not human-checked | per subItem | per subItem | AI transcription |

**Independence.** Separate editions; W1 AI-read.

priorRecordClass repeats the class recorded by v2 supporting-scratch or TC for each pair. It is not a decision of this packet.

| pair | qing | ming | priorRecordClass | v2Rows |
| --- | --- | --- | --- | --- |
| 戍 / 戌 | WS2 L58 (excerpt ws2-1963110.txt:11) | w1_frames_75_76R_B.txt:38 | TEXTUAL_CORRUPTION (Qing typo for the branch 戌) | SEM:$.stars[7].placement[0], PRF:$.knobs[5] |
| 居 / 在 | WS2 L58 | w1_frames_75_76R_B.txt:38-39 | DIFFERENT_HISTORICAL_EDITION (synonyms) | SEM:$.stars[7].placement[0] |
| 免 / 兔 | WS2 L52 (excerpt :9) | w1_frames_75_76R_B.txt:32 | TEXTUAL_CORRUPTION (Qing typo for 兔 = 卯) | SEM:$.stars[4].placement[0] |
| 己/巳 marks | WS2 L52, L64, L80, L166 (excerpt :9, :15, :25, :71) | w1_frames_75_76R_B.txt:32, :44; K:53; K:72 | AI_READING_UNCERTAINTY ([己/巳] marks; the Qing value is one alternative) | SEM:$.stars[4].placement[0], SEM:$.stars[6].placement[0], TUH:$.rows[5], PRF:$.knobs[10] |
| 宮/官 mark | WS2 L64 | w1_frames_75_76R_B.txt:44 | AI_READING_UNCERTAINTY | SEM:$.stars[6].placement[0] |
| 方 vs [做/方?] | WS2 L46 (excerpt :7) | w1_frames_75_76R_B.txt:26 | AI_READING_UNCERTAINTY | SEM:$.stars[0].placement[0] |
| 羅 present / absent | WS2 L70 (excerpt :17) | K:46 | DIFFERENT_HISTORICAL_EDITION (star name abbreviated) | SEM:$.stars[6].relations[0], SEM:$.stars[8].placement[0], SEM:$.stars[9].placement[0] |
| 揚 / 場 | WS2 L74 (excerpt :19) | K:49 | DIFFERENT_HISTORICAL_EDITION (rhyme word; branches equal) | SEM:$.stars[10].placement[1] |
| 安 present / absent | WS3 L7 | I:8 | DIFFERENT_HISTORICAL_EDITION | SEM:$.stars[20].relations[0] |
| 如 / [迎/?] | WS3 L107 | I:131-132 | AI_READING_UNCERTAINTY | SEM:$.stars[25].relations[0] |

**Classification options** (none selected):

- `TEXTUAL_CORRUPTION`. For: 戍, 免 are Qing typos (v2 supporting-scratch README). Against: —
- `AI_READING_UNCERTAINTY`. For: Bracketed AI marks. Against: —
- `DIFFERENT_HISTORICAL_EDITION`. For: Wording differences. Against: —

**Affected.**

- runtime: none
- tests: none
- counts: v2Rows = 13 (distinct v2 MATERIAL rows touched by these subItems (of the 18; row SEM:$.stars[4].placement[0] is shared with TXV-09/TXV-10; the other 5 rows map only to TXV-04, TXV-09, TXV-10, TXV-18, TXV-27; see tc15RowMap))

**Reviewer question.** None required. Confirm the AI uncertainty marks during HW31-B-01/02 reading.

Answer format: n/a

| Answer | Consequence |
| --- | --- |
| n/a | Labels only. |

Evidence gaps: W1 AI-read.

### TXV-28: Single-family slips with no competing sense (EVIDENCE_AVAILABLE in TC)

Existing IDs: TC-06, TC-08, TC-09, TC-10, TC-11, TC-14, v1 SC-02, Wave 3 HIGH_IMPACT_CONFLICTS.md:43 (IZ3:338). Tier P3. State **RESEARCH_PREPARED**, decision owner none.

- **Can change interpretation:** NO. The slip form gives no sense in context; quoting the slip copy without a note would mislead a reader (TC-06 quote in MAJOR_STAR_COMPARISON_MATRIX:215).
- **Can change rule identity:** NO. No rule uses the slip forms.
- **Differing characters:** per subItem

| Witness | Source / edition | Family | Locator | Reads | Layer |
| --- | --- | --- | --- | --- | --- |
| per subItem | WS1/WS3 stored wikitext; iztro-derived repo copies; W1 where noted | Qing family A (zh.wikisource stored wikitext) / Qing family B (iztro 2f00e2ab, zh_TW-derived repo copy) | per subItem | per subItem | mixed |

**Independence.** As TXV-01 / TXV-05.

priorRecordSlipIn repeats the TC finding (EVIDENCE_AVAILABLE). It is not a decision of this packet.

| tc | pair | priorRecordSlipIn | locators | affected |
| --- | --- | --- | --- | --- |
| TC-06 | 狼 / 狠 | family A | WS3 L453, L458, L460 vs IZ3 L387, L392, L394; W1 E:32 | MAJOR_STAR_COMPARISON_MATRIX.md:215 exact quote with the slip; SC-02 note proposed |
| TC-08 | 鉞 / 鉺 | family A | WS1 L267 vs qa-duong L5 | KRB10-QL-DUONG (range only); TD-06, TD-09, TD-09b locator only |
| TC-09 | 頃 / 傾 | family B | WS1 L301 vs qa-phu L7 | KRB10-NB-PHU-DEPTH, KRB10-QL-PHU, KRB19-DT-PHU, KRB19-PT-PHU (range only); TP-02, TP-07 |
| TC-10 | 羸 / 贏 | family B | WS1 L352 vs qa-pha_quan L3 (= qa-pojun L3) | KRB9-METHOD-VI-PHA-SCOPE, KRB12-QL-PHA, KRB12-TB-PHA, KRB15-DT-PHA, KRB15-PD-PHA (range only) |
| TC-11 | 內 present / absent | family B (omission) | WS1 L218 vs qa-ziwei L3 | KRB9-METHOD-VI-PHA-SCOPE (range only) |
| TC-14 | 答 present / absent | frame wording | WS1 L385 vs iztro Q&A | v2 row SEM:$.stars[1].majorInteractions[0]#WS1:385 |
| None | 未 / 末 | family B | IZ3 L338 vs WS3 L398 | Wave 3 HIGH_IMPACT_CONFLICTS.md:43 (noted as a variant) |

**Classification options** (none selected):

- `TEXTUAL_CORRUPTION`. For: The slip forms give no sense; the other family and (where read) W1 agree with the sensible form. Against: —

**Affected.**

- knowledgeRecords: KRB10-QL-DUONG; KRB10-NB-PHU-DEPTH; KRB10-QL-PHU; KRB19-DT-PHU; KRB19-PT-PHU; KRB9-METHOD-VI-PHA-SCOPE; KRB12-QL-PHA; KRB12-TB-PHA; KRB15-DT-PHA; KRB15-PD-PHA
- runtime: none
- tests: none
- counts: knowledgeRecords = 10 (distinct records whose range covers a slip line (recs.py; range only, none quotes the slip))

**Reviewer question.** None required. Low-priority confirmation of the SC-02 note.

Answer format: n/a

| Answer | Consequence |
| --- | --- |
| n/a | Quotes from a slip copy carry a note. |

## Cross-references not owned here

| IDs | Topic | Owner | Why not here |
| --- | --- | --- | --- |
| HW-01, HW31-B-03, TU_HOA_VARIANT_MATRIX 府/輔 hypothesis | Tứ Hóa 庚/壬 rows (Ming vs Qing) | R6 (tuhoa-profile/) | Profile and operand decision; not repeated here. |
| HW3-B-06 | 祿權科忌 chart 酉/戌/亥 cells (Ming vs Qing) | R6 (化 grades) / R3 (brightness) | Grade-chart reading. |
| HW-02, HW-08, HW3-B-12, HW31-B-07, 天梁 table (CLASSICAL_FORMATION_SOURCE_MAP §5), CR-02 閑/陷 | Brightness tables, 反背 lists, 陷/閑宮 | R3 (brightness-adjudication/) | Brightness questions. |
| HW3-B-03 | 長生 ring direction | none (profile question) | No Ming reading transcribed; WS2 L130 vs T1/runtime is a profile difference, not a recorded textual variant. |
| HW3-B-07, HW3-B-08, HW3-B-11, HW31-B-08, HW3-A-01..03, HW3-A-05, HW3-A-06, HW3-A-09..11, HW3-A-13 | Ming readings or construals without a recorded competing character | none here | Paleography or construal requests, not variants between witnesses. |
| HV-01 / X2 | T1-internal Tý/Tỵ anomaly (L2311 vs L2312, L2318) | none here | Internal to one modern profile; T1 text not reproduced. |
