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
- **Scoring rule:** W3-C strict S1–S6 in `knowledge-wave-3/temporal/SOURCE_REVIEW_CRITERIA_REASSESSMENT.md:32-37`. Under S6 (`:37`), c7 and c9 stay NOT_MET until a recorded decision or an independent design exists.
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

Only the 科 cell differs from the runtime, 南派 and T1 rows, which all have 左輔 there.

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
| Rival: 南派 (iztro doc) | `fortune/modern-minor/review-context.txt:2533` gives the 壬 row with 左輔. `:2535` labels the table 南派 and notes that schools differ. | Repository copy. The iztro code is the same profile, not a second witness. | — |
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
| c2 governing text | PARTLY | The recorded act is "ratify WS2:76–84". The PANEL either ratifies only the committed lines 76, 78, 80, 82 and 84 and records why lines 77, 79, 81 and 83 cannot affect the 壬 row, or asks for those lines to be re-observed (committing them needs a new OWNER decision). It also rules on the WS2:84 slot order (PQ-04). | PANEL_DECISION |
| c3 operands | PARTLY | A READER_QING gloss that 府 = 天府, or explicit PANEL acceptance of the inference. The homophony hypothesis is excluded. | HUMAN_REVIEW, PANEL_DECISION |
| c4–c6 | N_A | Nothing is needed while the scope stays star-per-化 for 壬. These gates would become applicable if the scope widened to palace relations or consumers. | — |
| **c7 profile** | **NOT_MET** | A recorded PANEL decision on the c7 form (§6), made after the OWNER records HW-10. | OWNER_DECISION, PANEL_DECISION, ENGINEERING |
| c8 rights | PARTLY | The OWNER records the NAJ terms (OD-5), the Wikisource licence and share-alike handling, and the iztro MIT notice if the 南派 row is cited. Public use needs permission. | RIGHTS, OWNER_DECISION |
| **c9 designs** | **NOT_MET** | Independent human cases on the c9 form (§7). | INDEPENDENT_CASE_DESIGN |
| c10 ambiguity | PARTLY | HW-01: a human reads 冊1 f76L c10 on the image. The PANEL then accepts a bounded reading of the 科 star and of the heading variant (PQ-06). | HUMAN_REVIEW, PANEL_DECISION |

Seven gates are unmet: c1, c2, c3, c7, c8, c9 and c10. Of these, only c7 and c9 are NOT_MET. The rank share is 0.

## 6. c7: what the panel must decide and record (blank form)

The record is filed on R9 **TPL-C7**. Every value below stays blank until a real panel records it.

**Preconditions:**
- **PRE-1:** an HW-10 OWNER record (R9 TPL-OWNER) on whether a separately named 全書 Tứ Hóa profile may exist beside the runtime 南派 row.
- **PRE-2:** an accepted c3 record (TPL-ADJ gloss or PANEL acceptance).
- **PRE-3:** an HW-01 record (TPL-ADJ). This is needed only if the decision names the Ming witness; otherwise the decision says it is Qing-only.
- **PRE-4:** TPL-COI from every member. No member may have authored this scope's research (IND-08).

**Fields to record:**

| Field | Guidance |
| --- | --- |
| scope.subject | The whole 壬 row, or only the 科 cell (PQ-01) |
| scope.profileName | Must be consistent with the HW-10 record |
| scope.relationToRuntimeProfile | For example, a separately named variant. It is not a correction of 左輔 (SA-14). |
| scope.witnessBasis | `QING_ONLY` or `MING_AND_QING` (the latter needs HW-01) |
| scope.governingLocators | WS2:76 and :82, cited by committed file and line, plus the rulings on 77–84 and the :84 slot order |
| scope.editionIds | `ziwei-quanshu-tradition` plus an edition or revision identifier |
| scope.wording | The exact approved wording, in project words |
| acceptedConditions.natalOnly / .yearBoundary / .operands | Birth stem only. The year boundary is lunar new year, 立春, or excluded (HW3-C-10). Operands cite the c3 record. |
| rivalReadings | How the 左輔 row is recorded |
| c10Bounding | The bounded reading of the 科 star and of the heading variant |
| outcome / dissent | Use the vocabulary of R9 TPL-C7 and TPL-DISAGREE. This dossier presumes no outcome. |
| doesNotAuthorize (fixed) | A runtime change, a `tuHoaMap.json` edit, a profile selector, a default profile, release, or any change to a gate score |

## 7. c9: independent human case-design requirements

The cases are filed on R9 **TPL-C9**, with **TPL-REACH** for reachability.

**Who may design.** A human DESIGNER who meets all of these conditions:
- did not write any research packet (wave 2, wave 3, wave 3.1, source-reproducibility v1–v3, citation-readiness-v1 or this packet);
- is not an AI;
- is not a voting panel member for this scope (IND-03, IND-06).

**Independence conditions:**
1. Design starts only after the c3 acceptance and the c7 profile name are recorded (IND-04).
2. The designer works only from the source text (the committed WS2 lines, cited by file and line, and the NAJ image) and the accepted operands.
3. The designer does not see P1, N1, B1, B2 or N2, or §8 of this dossier, before submitting (IND-05).
4. Expected outcomes are derived from the source rule, never by running the runtime. The runtime's table row is the rival under review (IND-02).
5. A different person confirms reachability without using the runtime table as the oracle (IND-07).

**Each case must specify:**
- case id, type, designer and COI reference;
- the runtime-form input: solar date (years 1200–2199), clock hour 0–23 and gender;
- the lunar-form input: stem-branch year, month, leap flag, day and hour branch, plus the calendar used for conversion;
- the assumed conventions for the year boundary, the leap month and the 子 hour;
- the source locator (file and line) and the c3 record;
- the expected star and palace for each named 化;
- for discriminating cases, the rival row's outcome and the fact that separates the two;
- the reachability evidence and its TPL-REACH reference;
- what the case does not test.

**Minimum set:**
- at least one reachable positive;
- at least one valid negative;
- every boundary partition the PANEL requires;
- at least one positive that discriminates between the 全書 and 南派 rows.

## 8. Reachability and discriminating facts; scenario properties

**Inputs can be reached. A 全書 output cannot be observed in the runtime.** Every lunar month has days 1–29, and 壬 years fall inside the accepted solar range. However, the runtime has one table (`tuHoaMap.json:50`, 左輔) and no selector, and `modernMajorMutagenBinding.js:389` pins the default table. A 全書 positive case can therefore be designed and its expectation derived from the source, but executing it needs separate engineering authorization (ENGINEERING_PENDING).

**Facts that discriminate between the profile options:**

| id | Fact |
| --- | --- |
| DF-1 | Where 天府 sits relative to 左輔. 天府 depends on the lunar day and the Cục, which comes from the Mệnh stem-branch. 左輔 depends on the placement month. If they are in different palaces, the 化科 palace differs between profiles; if they share a palace, it does not. |
| DF-2 | Output granularity. At palace level, only DF-1 discriminates. At the level of star association (`normalizeChart.js:60-75` `association.sourceName`), every 壬 chart discriminates. |
| DF-3 | Year boundary. The runtime takes the stem from the lunar year (`lunar.js:103-127`). A 立春 boundary would reclassify births near the change (HW3-C-10). |
| DF-4 | Leap month. For a leap-month day ≥ 15, the runtime shifts the placement month (`tuviRules.mjs:22-25`), which moves both 左輔 and Mệnh. |
| DF-5 | 子 hour. Clock hours 23 and 0 both map to 子, with no date rollover (`hourBranch.js`, `chartRoutes.js:22-38`). |
| DF-6 | Mệnh visibility (AI-derived counts from the algebra). In 1,980 inputs 天府 is in Mệnh and 左輔 is elsewhere; in 1,908 it is the reverse; in 180 both are in Mệnh. |

The two stars share a palace in every lunar month: 96, 108, 120, 132, 156, 180, 228, 228, 240, 216, 216 and 168 inputs for months 1–12 (total 2,088). These counts are AI-derived.

**Scenario properties. Every one is labelled `AI_PROPOSAL_NOT_C9`.** They contain no inputs and are not cases. They are for the PANEL to check coverage after the design is submitted.

| id | Kind | Property | Discriminating |
| --- | --- | --- | --- |
| SP-POS-1 | positive | A 壬 birth stem with 天府 and 左輔 in different palaces. 化科 falls on 天府's palace, not 左輔's. | yes |
| SP-POS-2 | positive | The 祿 天梁, 權 紫微 and 忌 武曲 cells. Needed only if the whole row is in scope. | no |
| SP-NEG-1 | negative | A 壬 birth stem with 左輔 away from 天府. 左輔 carries no 化科. | yes |
| SP-NEG-2 | negative | A non-壬 birth stem in a 壬 flowing year or decade. The natal-only profile applies no 化 here. Do not confuse this with the runtime modern decadal projection (`modernMajor.js:72`). | no |
| SP-NEG-3 | negative | A 癸 or 辛 birth stem. The 壬 row does not fire. | no |
| SP-BND-1 | boundary | 天府 and 左輔 in the same palace. The outcome is the same at palace level; only the star differs. | association level only |
| SP-BND-2 | boundary | A birth near the year boundary where the 辛/壬 or 壬/癸 classification could change. | depends on HW3-C-10 |
| SP-BND-3 | boundary | A leap-month birth on day ≥ 15 where the month shift moves 左輔. | depends on the convention |
| SP-BND-4 | boundary | Clock hour 23 under a day-rollover convention. | depends on the convention |
| SP-BND-5 | boundary | Lunar day 30, which is outside the algebra space. Its reachability must come from a real calendar. | as SP-POS-1/BND-1 |

## 9. Dependencies

| id | Who | What | Gates | State |
| --- | --- | --- | --- | --- |
| **HW-01** | READER_MING | Read 冊1 f76L c10 on the NAJ image (府 or 輔). HW-01 also covers 庚 (SA-12); only the 壬 cell matters here. `knowledge-wave-2/HUMAN_REVIEW_QUEUE_DELTA.md:11` | c10; c1 and c7 if the Ming witness is in scope | HUMAN_REVIEW_PENDING |
| **HW-10** | OWNER | The Tứ Hóa profile policy: whether a separately named `QUANSHU_TU_HOA` may exist beside the 南派 runtime row. `HUMAN_REVIEW_QUEUE_DELTA.md:20` | c7 (PRE-1) | OWNER_DECISION_PENDING |
| c3 gloss | READER_QING / PANEL | 府 = 天府 | c3, then c9 | HUMAN_REVIEW_PENDING |
| OD-5 | OWNER | Record the NAJ reuse terms. `source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md:29` | c8 | RIGHTS_PENDING |
| HW3-C-10 | OWNER / domain lead | The year boundary. This is an R7 observation; it is not listed in the tuhoa_nham record. | c7 conditions, c9 boundary | OWNER_DECISION_PENDING |
| ENG-SELECTOR | separate authorization | There is no profile selector, and `releasePolicy.js:20, :30` grants no sourceReview. | after approval | ENGINEERING_PENDING |
| **R6** `tuhoa-profile/` | worker | The HW-10 packet, profile naming and the 府 = 天府 operand question. The directory was absent when this dossier was written. The Lead must reconcile it with PRE-1, PRE-2, PQ-01, PQ-05 and PQ-07. | c3, c7 | — |
| **R9** `human-review-protocol/` | worker | TPL-C7, TPL-C9, TPL-REACH, TPL-ADJ, TPL-OWNER, TPL-COI and IND-01–09. These ids are as observed in R9's draft and must be re-checked by the Lead. | c7, c9 | — |
| R1 `rights-policy/` | worker | Rights and quotation policy for c8. R7 did not read it. | c8 | — |

## 10. Rights restrictions

No legal conclusion is made here. The statuses come from `RIGHTS_MATRIX.json`.

- **WS2.** Qing text may be quoted only as committed in v3 `qing-excerpts`, cited by file and line.
  - A site-wide CC BY-SA 4.0 footer has been observed. The 2020 revision may fall under version 3.0 instead.
  - Attribution and share-alike handling are open OWNER decisions (entry WS-CONTRIB).
- **NAJ.** No image bytes are stored in the repository; the HW-01 reader views the image at NAJ.
  - If an image is ever shown, crediting 国立公文書館所蔵 is recommended.
  - The terms have not been recorded by the owner (entry NAJ-IMAGES, OD-5).
- **iztro.** The MIT notice must accompany any committed span. The footer conflict ("all rights reserved") is unresolved (`sources.json` L248, L267).
- **T1, V1 and H1.** They are never quoted. Panel materials cite locators only.
- **Effect on c8.** c8 stays PARTLY, and any expanded or public use needs permission.

## 11. Draft panel questions

| id | Gate | Question |
| --- | --- | --- |
| PQ-01 | c7 | Is the subject the whole 壬 row, or only the 科 cell? |
| PQ-02 | c1/c7/c10 | Is the claim Qing-only, or Ming and Qing (which needs HW-01 first)? |
| PQ-03 | c2 | Can ratification cover only the committed lines, or must lines 77, 79, 81 and 83 be observed first? |
| PQ-04 | c2/c3 | Does the WS2:84 worked example fix the slot order for the 壬 row? |
| PQ-05 | c3 | Is 府 = 天府 accepted on the roster inference, or is a gloss required? |
| PQ-06 | c10 | Does the 2-character heading variant affect the birth-stem keying? |
| PQ-07 | c7 | Given HW-10, under which exact name and runtime relation, if any, is the scope compatible? |
| PQ-08 | c7/c9 | Which year boundary defines a 壬 birth, or is the boundary excluded from cases? |
| PQ-09 | c7 | How is the 左輔 row of T1, iztro and the runtime recorded: as another profile rather than an emendation? |
| PQ-10 | c9 | Are outcomes stated at star level, palace level, or both? |
| PQ-11 | c9 | Which boundary partitions are required: co-location, year boundary, leap month, 子 hour, day 30? |
| PQ-12 | c8 | Which rights records must exist before the session, as distinct from before release? |
| PQ-13 | scope | Are formation consumers (combo_16, 18, 43) and temporal 四化 confirmed as out of scope? |

## 12. What a final approval record must contain

1. **Record header:** record id, type, and template id and version (R9 TPL-C7). Gate scoring is a separate, later addendum.
2. **Candidate:** `tuhoa_nham` / `SR-C-03`.
3. **Evidence packet:** packet id, commit sha and manifest sha256.
4. **Scope:** subject, profile name, relation to the runtime profile, and witness basis.
5. **Source binding:** source id; edition or revision ids (WS2 revid 1963110 plus its sha1, and the NAJ frame and column if the Ming witness is used); and governing locators with their committed line hashes.
6. **Wording:** the approved wording, with no protected text.
7. **Accepted conditions:** natal only, the year boundary, the operands (c3 record id) and the slot order.
8. **Scope limits:** exclusions and the out-of-scope list.
9. **Rival readings:** how each is recorded.
10. **References for each gate:**
    - c1 and c2 ratification;
    - c3;
    - HW-01;
    - HW-10;
    - the c8 owner rights records;
    - the c9 case designs;
    - TPL-REACH;
    - the c10 bounded reading.
11. **Panel:** member identifiers, roles and qualifications; the chair; COI references; attendance; each member's position; and any dissent.
12. **Decision:** the outcome and the reasons for it.
13. **Signatures:** `recordedAt`, plus the signature method and value for each member.
14. **AI assistance:** a disclosure of any AI assistance.
15. **Corrections:** what this record supersedes, and its correction chain.
16. **Limits:** a `doesNotAuthorize` list covering runtime change, `tuHoaMap.json` edits, a selector, a default profile and release. Engineering binding needs separate authorization.
