# Source Review dossier: tuhoa_nham (SR-C-03)

**State: RESEARCH_PREPARED.** This dossier prepares the candidate for a real Source Review session. It does not change any score or gate, and no gate is MET. The candidate is not eligible, and the overall count stays at 0 of 19 eligible. No panel decision, reviewer identity or signature has been recorded, and none is invented here. None of the scenario properties below is a c9 case.

The machine-readable version is [DOSSIER.json](DOSSIER.json), and [counts.mjs](counts.mjs) checks it.

---

## 1. Standard

- **Criteria c1–c10** come from `knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md:13-22`:
  - c7, profile compatibility: `:19`
  - c8, provenance and rights: `:20`
  - c9, independent reachable designs: `:21`
  - c10, ambiguity: `:22`
- **Scoring rule:** W3-C strict S1–S6 in `knowledge-wave-3/temporal/SOURCE_REVIEW_CRITERIA_REASSESSMENT.md:32-37`. The recorded gates were scored under it. Under S6 (`:37`), c7 and c9 stay NOT_MET until a recorded decision or an independent design exists.
  - **This rule is an unadopted proposal, not an amendment** (`:30`). Adopting it is HW3-C-08, which belongs to the standard owner (`knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md:14`) and is still open. It is listed as OWNER prerequisite PRE-7.
- **No separate release-policy file** governs Source Review. The batch-36 preflight is the operative contract (`citation-readiness-v1/source-review-readiness/READINESS.md` §Standard).
- **Roles:** OWNER, PANEL, DESIGNER, READER_MING, READER_QING and LEAD, as defined in `READINESS.json` `roles`.

## 2. Candidate identity and intended scope

| Item | Value |
| --- | --- |
| id / pack | `tuhoa_nham` / `SR-C-03` |
| Title | Tứ Hóa 壬: 天府化科 (全書 row; Ming = Qing) |
| Records | `READINESS.json:3337`; Wave 3 `SOURCE_REVIEW_CANDIDATES.json:1369`, `.md:68-103`; Wave 3.1 `SOURCE_REVIEW_DOSSIERS.json:17`, `.md:30`; semantic item SA-14 (`DECISION_TABLES.md:248-262`) |
| Proposed profile name | `QUANSHU_TU_HOA`. This is a proposed name only; it has not been chosen or approved. |
| Known locator error | The frozen dossier cites the Ming row as "W1-K L10". The correct file line is `w1_juan3_K.txt:54`, with the heading at `:51`. "10" is the print column (f76L c10). See v1 SC-05. |

**Scope as recorded.** The candidate covers the 壬 row of the 全書 四化訣, keyed to the birth-year stem and limited to the natal chart. It is recorded as a separately named profile variant:

- 祿: 天梁
- 權: 紫微
- 科: 天府
- 忌: 武曲

Only the 科 cell differs from the runtime, iztro and T1 rows, which all have 左輔 there.

**Operands are not yet accepted.** The row prints one-character abbreviations: 梁, 紫, 府 and 武. Expanding them to 天梁, 紫微, 天府 and 武曲 is a convention that is pending TP-OP-01, R6's operand item and the c3 gloss item.

**The rival row has no decided label.** "南派" is iztro's own label for its table. The label to be used in the c7 record is HW-10.b, an OWNER decision.

**Out of scope:**
- other stems (庚 is the separate candidate `tuhoa_canh`);
- temporal 四化;
- the meaning of 化科;
- formation consumers (combo_16, combo_18, combo_43);
- choosing a default profile;
- any change to `tuHoaMap.json` or any other runtime binding.

## 3. Sources and editions

| Witness | Identity | Repository form | Human reading |
| --- | --- | --- | --- |
| **WS2** (Qing, governing) | Chinese Wikisource 紫微斗數全書/卷二, revid 1963110 (2020-09-04), MediaWiki sha1 `0e567caa…b400`. The print base is UNKNOWN. | Lines 76, 78, 80, 82 and 84 are committed in `source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt:21, :23, :25, :27, :29`. Lines 77, 79, 81 and 83 are **not** in the repository, and their content is UNKNOWN. | Not needed for the glyphs; this is a digital text. |
| **W1** (Ming) | NAJ 内閣文庫 子060-0001, 冊1 frame 76 L c7–c10 and 77 R c1–3. IIIF 冊1: `https://www.digital.archives.go.jp/img/4468520` | AI transcription only: `knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt:51, :54, :57, :58`. No committed region hash for frame 76 was found among the 33 re-acquired regions. | **None (HW-01 is open)** |
| Rival: iztro doc (self-labelled 南派; decided label is HW-10.b) | `fortune/modern-minor/review-context.txt:2533` gives the 壬 row with 左輔. `:2535` labels the table 南派 and notes that schools differ. | Repository copy. The iztro code is the same profile, not a second witness. | — |
| Rival: T1 | T1 §8.23 p.13–14. This is a locator only; the text is protected and is never quoted. | — | — |
| Runtime | `backend/src/data/tuHoaMap.json:50`, key "8" (Tả Phù). This is an engineering observation, not evidence. | — | — |

The work's registry entry is `ziwei-quanshu-tradition` (`docs/knowledge/sources.json:7`, `unverified_attribution`). `sources.json` has no edition entry for WS2 revid 1963110 or for NAJ 子060-0001.

## 4. Evidence: reproducible vs provisional

In this section, "reproducible" means a fact that can be checked mechanically in the repository. **No human has accepted any of these items as Source Review evidence.**

**Reproducible** (not AI-only):

| id | Fact | Locator |
| --- | --- | --- |
| EV-R01 | WS2:76 (heading) and WS2:82 (壬 and 癸 rows) are committed from revid 1963110. | `ws2-1963110.txt:21`, `:27`; line sha256 values in DOSSIER.json |
| EV-R02 | WS2:78, :80 and :84 are committed through other ranges (other stems and the 甲 worked example). | `ws2-1963110.txt:23, :25, :29` |
| EV-R03 | Revision 1963110 matches its MediaWiki sha1. | v3 `EXCERPT_INDEX.json` `revisions.WS2`; v2 CR-04 |
| EV-R04 | iztro labels its 四化 table 南派, and its 壬 row has 左輔. | `review-context.txt:2529-2535` |
| EV-R05 | The runtime 壬 row has 左輔 and there is no profile selector. This is an engineering observation. | `tuHoaMap.json:50` |

**Provisional** (every item is AI-only):

| id | Claim | Why it is provisional |
| --- | --- | --- |
| EV-P01 | The Ming 壬 row reads 府 | Single-pass AI transcription, re-read only by the same model family. HW-01 is open. |
| EV-P02 | The Ming and Qing editions agree on the 壬 row | Depends on EV-P01. |
| EV-P03 | 府 = 天府 | An inference from the roster; there is no gloss (c3). |
| EV-P04 | The row is keyed to the birth stem only (natal) | An interpretation of the heading 論生年干. The two headings differ in 2 characters (WS2 挟火 vs W1-AI 挨次). The researcher's proposal N2 cites the W1 AI heading. |
| EV-P05 | No witness states a flowing-year or decadal 四化 | A negative search finding (`TU_HOA_RESEARCH.md:89-95`). |
| EV-P06 | 府 and 輔 may be confused because they are homophones | **A hypothesis only, not evidence.** |
| EV-P07 | Counts: 25,056 壬 inputs; in 22,968 (91.7%) the two stars are in different palaces, and in 2,088 they share a palace | Computed with the researcher's verse algebra, with no engine. The space excludes day 30 and leap months. R7 re-ran the same algebra and got the same counts, but that is not an independent check. |
| EV-P08 | The researcher proposals P1, N1, B1, B2 and N2 | `NOT_A_CRITERION_9_DESIGN`. They must be withheld from the c9 designer. |
| EV-P09 | Rights terms for NAJ, Wikisource and iztro | `EVIDENCE_AVAILABLE`: AI-observed by C2 and not recorded by the owner. |

## 5. Gates

The recorded values are copied unchanged from `READINESS.json`, where they equal the Wave 3 `finalScores`, the v3 `currentScores` and the Wave 3.1 `wave31Score`.

| Gate | Recorded | What would satisfy it (requirement only; nothing is done here) | Pending states |
| --- | --- | --- | --- |
| c1 identity | PARTLY | The PANEL accepts the WS2 1963110 pin as the Qing identity. It also states whether a pinned digital transcription with an unidentified print base is enough for a Qing-scoped claim (preflight `:3`, `:13`). A Ming claim needs HW-01 first. An edition id for the revision is needed for the record, and none is registered. | HUMAN_REVIEW, PANEL_DECISION |
| c2 governing text | PARTLY | The recorded act is "ratify WS2:76–84". The PANEL either ratifies only the committed lines 76, 78, 80, 82 and 84 and records why lines 77, 79, 81 and 83 cannot affect the 壬 row, or asks for those lines to be re-observed (committing them needs a new OWNER decision). It also rules on the WS2:84 slot order (PQ-NHAM-04). | PANEL_DECISION |
| c3 operands | PARTLY | TP-OP-01: a READER_QING gloss that 府 = 天府, or explicit PANEL acceptance of the inference. The other expansions (梁/紫/武) are conventions pending TP-OP-01. The homophony hypothesis is excluded. | HUMAN_REVIEW, PANEL_DECISION |
| c4–c6 | N_A | Nothing is needed while the scope stays star-per-化 for 壬. These gates would become applicable if the scope widened to palace relations or consumers. | — |
| **c7 profile** | **NOT_MET** | A recorded PANEL decision on the c7 form (§6), made after the OWNER records HW-10.a and SA-14, plus TP-03 for the year boundary. Without the SA-14 record, SR-C-03 stays BLOCKED on this point. | OWNER_DECISION, PANEL_DECISION, ENGINEERING |
| c8 rights | PARTLY | The OWNER records the NAJ terms (OD-5 = R-5), the Wikisource licence and share-alike handling, and the iztro MIT notice if the 南派 row is cited. Public use needs permission. | RIGHTS, OWNER_DECISION |
| **c9 designs** | **NOT_MET** | Independent human cases on the c9 form (§7). | INDEPENDENT_CASE_DESIGN |
| c10 ambiguity | PARTLY | HW-01: a human reads 冊1 f76L c10 on the image. The PANEL then accepts a bounded reading of the 科 star and of the heading variant (PQ-NHAM-06). | HUMAN_REVIEW, PANEL_DECISION |

Seven gates are unmet: c1, c2, c3, c7, c8, c9 and c10. Of these, only c7 and c9 are NOT_MET. The rank share is 0.

## 6. c7: what the panel must decide and record (blank form)

The record is filed on R9 **TPL-C7**. `relationToRuntimeProfile`, `witnessBasis`, `rivalReadings` and `c10Bounding` are the optional TPL-C7 slots that R9 is adding. Every value below stays blank until a real panel records it.

**Preconditions:**
- **PRE-1: HW-10.a.** An OWNER record (TPL-OWNER) on whether a separately named, source-scoped Tứ Hóa profile may exist beside the runtime row.
  - Yes: c7 becomes decidable.
  - No: SA-14 is limited to labelled substitution or hold.
  - Defer: c7 stays NOT_MET (`tuhoa-profile/TUHOA_PROFILE_DECISIONS.md:142`).
- **PRE-2: TP-OP-01.** The c3 record: a TPL-ADJ gloss or explicit PANEL acceptance, covering every expansion in the row.
- **PRE-3: HW-01.** A TPL-ADJ record, needed only if the decision names the Ming witness. Otherwise the decision says it is Qing-only.
- **PRE-4: COI.** Every member files TPL-COI, and no member authored this scope's research (IND-08).
- **PRE-5: SA-14.** An OWNER record (TPL-OWNER) answering one question: do 全書 clauses that test 壬 化科 use 天府 or 左輔?
  - Without it, SR-C-03 stays BLOCKED on this point (`ADJUDICATION_QUESTIONS.json:1394` SA-14 decisionTable; `DECISION_TABLES.md:248-262`).
  - Option 1 needs HW-10.a and TP-OP-01.
  - R6 lists SA-14 as a dependency of tuhoa_nham.c7.
- **PRE-6: TP-03.** An OWNER record, with DOMAIN_REVIEWER input, on the year boundary that fixes the birth-year stem. It is linked to the temporal question HW3-C-10. The panel cites this record and does not decide the boundary.
- **PRE-7: HW3-C-08.** A standard-owner record on whether S1–S6 is adopted. This is needed for any later scoring addendum.
- **PRE-8: HW-10.b.** An OWNER record of the runtime row's name, used only as a label.

**Fields to record:**

| Field | Guidance |
| --- | --- |
| scope.subject | The whole 壬 row, or only the 科 cell (PQ-NHAM-01) |
| scope.profileName | Must be consistent with HW-10.a |
| relationToRuntimeProfile (optional slot) | From HW-10.a, with the rival named by the HW-10.b label. This is not a correction of 左輔 (SA-14). |
| witnessBasis (optional slot) | `QING_ONLY`, or `MING_AND_QING`, which needs HW-01 |
| scope.governingLocators | WS2:76 and :82, cited by committed file and line, plus the rulings on lines 77–84 (PQ-NHAM-03) and on the :84 slot order (PQ-NHAM-04) |
| scope.editionIds | `ziwei-quanshu-tradition` plus an edition or revision id |
| scope.wording | The exact approved wording, in project words |
| acceptedConditions.natalOnly / .yearBoundary / .operands | Birth stem only. The year boundary is cited from TP-03, or recorded as excluded. Operands cite TP-OP-01. |
| rivalReadings (optional slot) | Cites the SA-14 OWNER record and the HW-10.b label. PQ-NHAM-09 is routed to the OWNER, so the panel records this field rather than deciding it. |
| c10Bounding (optional slot) | The bounded reading of the 科 star and of the heading variant |
| outcome / dissent | Use the vocabulary of R9 TPL-C7 and TPL-DISAGREE. This dossier presumes no outcome. |
| doesNotAuthorize (fixed) | Runtime change, `tuHoaMap.json` edits, a selector, a default profile, release, and any change to a gate score |

## 7. c9: independent human case-design requirements

Cases are filed on R9 **TPL-C9**, with **TPL-REACH** for reachability. Boundary rows fill `sourceDefinesThisBoundary`.

**Who may design.** A human DESIGNER who meets all of these conditions:
- did not write any research packet (wave 2, wave 3, wave 3.1, source-reproducibility v1–v3, citation-readiness-v1 or this packet);
- is not an AI;
- is not a voting panel member for this scope (IND-03, IND-06).

R9 defines IND-01 to IND-10.

**Independence conditions:**
1. **Timing.** Design starts only after the c3 (TP-OP-01) acceptance is recorded (IND-04). R7 also recommends waiting until the c7 profile name is recorded. That is an R7 recommendation, not part of IND-04.
2. **Allowed inputs.** The designer works only from the source text (the committed WS2 lines, cited by file and line, and the NAJ image) and the accepted operands (IND-03).
3. **Withheld material.** The designer does not see P1, N1, B1, B2 or N2 (IND-05). R7 also recommends withholding §8 of this dossier until the design is submitted.
4. **No runtime oracle.** Expectations come from the source rule, not from running the runtime. The runtime's table row is the rival under review (IND-02).
5. **Separate reachability check.** A different person confirms reachability without using the runtime table as the oracle (IND-07).

**Each case must specify:**
- case id, type, designer and COI reference;
- the input in runtime form: solar date (years 1200–2199), clock hour 0–23 and gender;
- the input in lunar form: stem-branch year, month, leap flag, day and hour branch, plus the calendar used;
- the conventions assumed: year boundary (TP-03), leap month (TP-04) and 子 hour (TP-05);
- the source locator (file and line) and the TP-OP-01 record;
- the expected star and palace for each named 化;
- for discriminating cases, the rival row's outcome and the fact that separates the two;
- for boundary cases, `sourceDefinesThisBoundary`;
- reachability evidence and its TPL-REACH reference;
- what the case does not test.

**Minimum set:**
- at least one reachable positive;
- at least one valid negative;
- every boundary partition the PANEL requires;
- at least one positive that discriminates between the 全書 row and the runtime/iztro row.

## 8. Reachability and discriminating facts; scenario properties

**Inputs can be reached, but a 全書 output cannot be observed in the runtime.** Every lunar month has days 1–29, and 壬 years fall inside the accepted solar range. However, the runtime has one table (`tuHoaMap.json:50`, 左輔) and no selector, and `modernMajorMutagenBinding.js:389` pins the default table. A 全書 positive can therefore be designed and its expected result derived from the source, but executing it needs separate engineering authorization (TP-ENG-01, ENGINEERING_PENDING).

**Facts that discriminate between the profile options:**

| id | Fact |
| --- | --- |
| DF-1 | Where 天府 sits relative to 左輔. 天府 depends on the lunar day and the Cục, which comes from the Mệnh stem-branch. 左輔 depends on the placement month. If they are in different palaces, the 化科 palace differs between profiles; if they share a palace, it does not. |
| DF-2 | Output granularity. At palace level, only DF-1 discriminates. At star-association level (`normalizeChart.js:60-75`), every 壬 chart discriminates. |
| DF-3 | Year boundary. This is a convention (TP-03, linked to HW3-C-10). The runtime takes the stem from the lunar year (`lunar.js:103-127`). A 立春 boundary would reclassify births near the change. |
| DF-4 | Leap month. This is a convention (TP-04). For a leap-month day ≥ 15, the runtime shifts the placement month (`tuviRules.mjs:22-25`), which moves both 左輔 and Mệnh. |
| DF-5 | 子 hour. This is a convention (TP-05). Clock hours 23 and 0 both map to 子, with no date rollover (`hourBranch.js`, `chartRoutes.js:22-38`). |
| DF-6 | Mệnh visibility. In 1,980 inputs 天府 is in Mệnh and 左輔 is elsewhere; in 1,908 it is the reverse; in 180 both are in Mệnh. These counts are AI-derived. |

The two stars share a palace in every lunar month. For months 1–12 the counts are 96, 108, 120, 132, 156, 180, 228, 228, 240, 216, 216 and 168, a total of 2,088. These counts are AI-derived.

**Scenario properties.** Every one is labelled `AI_PROPOSAL_NOT_C9`. They contain no inputs and are not cases; they are for the PANEL to check coverage after the design is submitted. No boundary below is stated by the source row, so `sourceDefinesThisBoundary` is NO for each of them. SP-BND-2, -3 and -4 are convention partitions.

| id | Kind | Property | Discriminating |
| --- | --- | --- | --- |
| SP-POS-1 | positive | A 壬 birth stem under the TP-03 boundary, with 天府 and 左輔 in different palaces. 化科 falls on 天府's palace, not 左輔's. | yes |
| SP-POS-2 | positive | The 祿 天梁, 權 紫微 and 忌 武曲 cells. This applies only if the whole row is in scope. The expansions 梁→天梁, 紫→紫微 and 武→武曲 are conventions pending TP-OP-01. | no |
| SP-NEG-1 | negative | A 壬 birth stem with 左輔 away from 天府. 左輔 carries no 化科. | yes |
| SP-NEG-2 | negative | A non-壬 birth stem in a 壬 flowing year or decade. The natal-only profile applies no 化 here. Do not confuse this with the runtime's modern decadal projection (`modernMajor.js:72`). | no |
| SP-NEG-3 | negative | A 癸 or 辛 birth stem. The 壬 row does not fire. | no |
| SP-BND-1 | boundary (placement-derived; sourceDefinesThisBoundary NO) | 天府 and 左輔 in the same palace. The palace-level outcome is the same; only the star differs. | star-association level only |
| SP-BND-2 | boundary (**convention partition**; NO) | A birth near the year boundary where the stem could change between 辛/壬 or 壬/癸. The expected row is NOT_DETERMINED until TP-03 is decided. | depends on TP-03 |
| SP-BND-3 | boundary (**convention partition**; NO) | A leap-month birth on day ≥ 15 where the month shift moves 左輔. Use only once TP-04 is recorded. | depends on TP-04 |
| SP-BND-4 | boundary (**convention partition**; NO) | Clock hour 23 under a day-rollover convention. Use only once TP-05 is recorded. | depends on TP-05 |
| SP-BND-5 | boundary (calendar partition; NO) | Lunar day 30, which is outside the algebra space. Reachability must come from a real calendar. | as SP-POS-1/BND-1 |

## 9. Dependencies

**How R6's ids map onto this dossier:**
- HW-10 is split into HW-10.a (PRE-1) and HW-10.b (the rival label).
- The c3 gloss is TP-OP-01.
- The birth-year boundary is TP-03, linked to HW3-C-10.
- The leap month is TP-04, and the 子 hour is TP-05.
- Engineering is TP-ENG-01.
- SA-14 is a c7 dependency.
- OD-5 is the same item as the Lead's R-5.

| id | Who | What | Gates | State |
| --- | --- | --- | --- | --- |
| **HW-01** | READER_MING (DOMAIN_REVIEWER) | Read 冊1 f76L c10 on the NAJ image (府 or 輔). Only the 壬 cell matters here; the 庚 half is SA-12. `HUMAN_REVIEW_QUEUE_DELTA.md:11` | c10; c1 and c7 if the Ming witness is in scope | HUMAN_REVIEW_PENDING |
| **HW-10.a** | OWNER | May a separately named, source-scoped profile exist? `TUHOA_PROFILE_DECISIONS.md:142` | c7 (PRE-1) | OWNER_DECISION_PENDING |
| HW-10.b | OWNER | The name of the runtime row. `:143` | c7 label (PRE-8) | OWNER_DECISION_PENDING |
| **SA-14** | OWNER | Do 全書 clauses on 壬 化科 use 天府 or 左輔? Without it, SR-C-03 stays BLOCKED. `DECISION_TABLES.md:248-262`; R6 `:119` | c7 (PRE-5) | OWNER_DECISION_PENDING |
| TP-OP-01 | READER_QING (DOMAIN_REVIEWER) or PANEL | 府 = 天府 and the other expansions. R6 is extending this list. `:117` | c3; c9 starts after it (IND-04) | HUMAN_REVIEW_PENDING |
| TP-03 | OWNER, with DOMAIN_REVIEWER input | The year boundary for the birth-year stem. `:121` | c7 condition (PRE-6); SP-BND-2 | OWNER_DECISION_PENDING |
| HW3-C-10 | OWNER, with DOMAIN_REVIEWER input | The year boundary for temporal rules. It is linked to TP-03 but is a separate question. `HUMAN_REVIEW_REQUESTS.md:16` | linked only | OWNER_DECISION_PENDING |
| TP-04 / TP-05 | OWNER (R6 ids) | The leap-month and 子-hour conventions | SP-BND-3 / SP-BND-4 | OWNER_DECISION_PENDING |
| HW3-C-08 | OWNER (standard owner) | Whether S1–S6 is adopted. It is currently an unadopted proposal. | scoring rule (PRE-7) | OWNER_DECISION_PENDING |
| OD-5 = R-5 | OWNER | Record the NAJ reuse terms. `HUMAN_VERIFICATION_QUEUE.md:29` | c8 | RIGHTS_PENDING |
| TP-ENG-01 | OWNER authorizes; engineering does the work later | There is no profile selector, and `releasePolicy.js:20, :30` grants no sourceReview. This is not needed for a named-scope review. | after approval | ENGINEERING_PENDING |
| R9 `human-review-protocol/` | worker | TPL-C7 with its optional slots, TPL-C9, TPL-REACH, TPL-ADJ, TPL-OWNER, TPL-COI, and IND-01 to IND-10 | c7, c9 | read |
| R1 `rights-policy/` | worker | Rights and quotation policy for c8 | c8 | not read |

## 10. Rights restrictions

No legal conclusion is made here. The statuses come from `RIGHTS_MATRIX.json`.

- **WS2.** Qing text may be quoted only as committed in v3 `qing-excerpts`, cited by file and line.
  - A site-wide CC BY-SA 4.0 footer has been observed. The 2020 revision may fall under version 3.0 instead.
  - Attribution and share-alike handling are open OWNER decisions (entry WS-CONTRIB).
- **NAJ.** No image bytes are stored in the repository; the HW-01 reader views the image at NAJ.
  - If an image is ever shown, crediting 国立公文書館所蔵 is recommended.
  - The terms have not been recorded by the owner (entry NAJ-IMAGES, OD-5 = R-5).
- **iztro.** The MIT notice must accompany any committed span. The footer conflict ("all rights reserved") is unresolved (`sources.json` L248, L267).
- **T1, V1 and H1.** They are never quoted. Panel materials cite locators only.
- **Effect on c8.** c8 stays PARTLY, and any expanded or public use needs permission.

## 11. Draft panel questions

Each question is routed to the actor who decides it. Where the actor is the OWNER, the panel only cites the owner's record.

| id | Gate | Routed to | Question |
| --- | --- | --- | --- |
| PQ-NHAM-01 | c7 | PANEL | Is the subject the whole 壬 row, or only the 科 cell? |
| PQ-NHAM-02 | c1/c7/c10 | PANEL | Is the claim Qing-only, or Ming and Qing (which needs HW-01 first)? |
| PQ-NHAM-03 | c2 | PANEL | Can ratification cover only the committed lines, or must lines 77, 79, 81 and 83 be observed first? |
| PQ-NHAM-04 | c2/c3 | PANEL | Does the WS2:84 worked example fix the slot order for the 壬 row? |
| PQ-NHAM-05 | c3 | PANEL, or READER_QING via TP-OP-01 | Are 府 = 天府 and the other expansions accepted on the roster inference, or is a gloss required? |
| PQ-NHAM-06 | c10 | PANEL | Does the 2-character heading variant affect the birth-stem keying? |
| PQ-NHAM-07 | c7 | PANEL | Given the HW-10.a and SA-14 records, under which exact name and runtime relation, if any, is the scope compatible? |
| PQ-NHAM-08 | c7/c9 | **OWNER** (TP-03, with DOMAIN_REVIEWER input) | Which year boundary defines a 壬 birth, or is the boundary excluded from cases? |
| PQ-NHAM-09 | c7 | **OWNER** (SA-14; label HW-10.b) | How is the 左輔 row of T1, iztro and the runtime recorded: as another profile rather than an emendation? |
| PQ-NHAM-10 | c9 | PANEL | Are outcomes stated at star level, palace level, or both? |
| PQ-NHAM-11 | c9 | PANEL | Which boundary partitions are required: co-location, year boundary (TP-03), leap month (TP-04), 子 hour (TP-05), day 30? |
| PQ-NHAM-12 | c8 | PANEL (the owner records R-5 and the Wikisource items) | Which rights records must exist before the session, as distinct from before release? |
| PQ-NHAM-13 | scope | PANEL | Are formation consumers (combo_16, 18, 43) and temporal 四化 confirmed as out of scope? |

## 12. What a final approval record must contain

1. **Record header:** record id, type, and template id and version (R9 TPL-C7). Gate scoring is a separate, later addendum.
2. **Candidate:** `tuhoa_nham` / `SR-C-03`.
3. **Evidence packet:** packet id, commit sha and manifest sha256.
4. **Scope:** subject and profile name, plus `relationToRuntimeProfile` and `witnessBasis` (optional TPL-C7 slots).
5. **Source binding:** source id; edition or revision ids (WS2 revid 1963110 plus its sha1, and the NAJ frame and column if the Ming witness is used); and governing locators with their committed line hashes.
6. **Wording:** the approved wording, with no protected text.
7. **Accepted conditions:** natal only, the year boundary (TP-03 record), the operands (TP-OP-01 record id) and the slot order.
8. **Scope limits:** exclusions and the out-of-scope list.
9. **Rival readings and ambiguity:** `rivalReadings` and `c10Bounding` (optional TPL-C7 slots), citing SA-14 and HW-10.b.
10. **References for each gate:**
    - c1 and c2 ratification;
    - TP-OP-01 (c3);
    - HW-01;
    - HW-10.a, HW-10.b, SA-14 and TP-03;
    - HW3-C-08;
    - the c8 owner rights records (R-5 and the Wikisource items);
    - the c9 case designs;
    - TPL-REACH;
    - the c10 bounded reading.
11. **Panel:** member identifiers, roles and qualifications; the chair; COI references; attendance; each member's position; and any dissent.
12. **Decision:** the outcome and the reasons for it.
13. **Signatures:** `recordedAt`, plus the signature method and value for each member.
14. **AI assistance:** a disclosure of any AI assistance.
15. **Corrections:** what this record supersedes, and its correction chain.
16. **Limits:** a `doesNotAuthorize` list covering runtime change, `tuHoaMap.json` edits, a selector, a default profile (HW-10.c) and release. Engineering binding needs separate authorization (TP-ENG-01).
