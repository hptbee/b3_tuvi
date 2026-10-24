# Contextual Interpretation V2: reclassification of the V1 exclusions

**Status:** PROVISIONAL INTERNAL research classification. AI work (Worker A, model `claude-opus-5-5`, 2026-10-24, branch `claude/civ2-claims` from `origin/claude/contextual-interpretation-v2` @ `b9a5aeb`). It is not a human, classical-expert, board or owner approval and not a publication grant. Every entry keeps publication eligibility `WITHHELD`.

**Governing policy:** [Tử Vi interpretation and editorial policy](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (OD-INTERP-01). **Plan:** [CONTEXTUAL_INTERPRETATION_V2_PLAN](../../../planning/CONTEXTUAL_INTERPRETATION_V2_PLAN.md) §2.1.

**Data:** [RECLASSIFICATION.json](RECLASSIFICATION.json) (`b3.contextual-reclassification/1`; its `about` key documents every field). Layer A claims: [CLAIMS.json](CLAIMS.json). Baseline (frozen, unchanged): [contextual-stars-v1](../contextual-stars-v1/README.md), `PILOT_SPECS.json` revision 3, 147 candidates, 88 PILOT_READY, 59 EXCLUDED.

## 1. Method

- Every one of the 59 EXCLUDED candidates was re-read against its J2 lines (`derived-juan2.txt`, Mệnh section L125–552, palace sections L553–816), the co-host entries it cites, the J2 Mệnh seat-grade table and, where the coverage matrix lists them, the juan-3 (J3) and Ming (W1) formation lines. Every V1 J2 locator was re-hashed (LF join, no trailing LF) and matched; nothing was downloaded.
- Each entry records the nine required fields: `candidateId`, `sourceRef`, `v1Reason`, `classicalMeaning` (polarity and strength), `requiredConditions` (source-stated only), `missingConditions`, `evidenceStrength`, `revisedClassification` and `revisedReason` with `topicDriven`.
- **Rule F applied both ways.** A topic is never a reason, and no candidate was promoted because its topic is now allowed. Where an evidence or operand blocker survives the withdrawn topic, the blocker is kept and named.
- **Publication restriction is a separate field.** Kin, health, longevity and fertility content carries `publicationRestriction` whatever its classification (policy §4). `POLICY_RESTRICTED_FROM_PUBLICATION` is used only where the encoding is otherwise ready.
- **Brightness stays unapproved.** Where a candidate turns on a seat grade, the J2 Mệnh table grade is recorded as a `sourceSeatGrade` fact (C-STRICT raw label, `approved: false`, effect NONE). The V1 F-7 argument (Phá Quân with Tử Vi at Sửu/Mùi is 旺地; Thiên Tướng with Tử Vi at Thìn/Tuất is 得地) is recorded this way and is not treated as approval.
- **Polarity** follows the source. Sibling counts and a bare age (年少) are labelled `NEUTRAL`, an extension documented in the JSON `about`, because V1 labelled every kin statement MIXED and an editor must not invent a verdict the line does not give.

## 2. Before and after

**59 V1 exclusions → 23 now candidates for encoding** (eligible, conditional, disputed or policy-restricted), **33 still blocked** on evidence or operands, **3 unchanged duplicates**. 27 entries carry a publication restriction; 16 carry source seat-grade facts.

| Revised classification | Count |
| --- | ---: |
| `ELIGIBLE_CONTEXTUAL_CANDIDATE` | 2 |
| `CONDITIONAL_CANDIDATE` | 5 |
| `SOURCE_DISPUTED` | 3 |
| `POLICY_RESTRICTED_FROM_PUBLICATION` | 13 |
| `OPERAND_BLOCKED` | 28 |
| `EVIDENCE_INSUFFICIENT` | 5 |
| `UNCHANGED_DUPLICATE` | 3 |

**V1 reason against revised classification:**

| V1 reason | V1 count | ELIGIBLE | CONDITIONAL | DISPUTED | POLICY_RESTRICTED | OPERAND_BLOCKED | EVIDENCE_INSUFF. | DUPLICATE |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `BLOCKED_OPERAND_BRIGHTNESS` | 16 | · | · | · | · | 16 | · | · |
| `SENSITIVITY_KIN_COUNT` | 11 | · | 2 | 2 | 7 | · | · | · |
| `SENSITIVITY_KIN_HARM` | 8 | · | · | · | 5 | 2 | 1 | · |
| `SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT` | 4 | 2 | 2 | · | · | · | · | · |
| `DUPLICATE_OF_CLAIM` | 3 | · | · | · | · | · | · | 3 |
| `INSUFFICIENT_UNDEFINED_SET` | 3 | · | · | · | · | 3 | · | · |
| `INSUFFICIENT_FORMATION` | 2 | · | · | · | · | 2 | · | · |
| `SENSITIVITY_KIN_FERTILITY_AND_NO_SEX_OPERAND` | 2 | · | · | · | · | 2 | · | · |
| `BLOCKED_UNDEFINED_ZONE` | 1 | · | · | · | · | 1 | · | · |
| `INSUFFICIENT_NO_OPERAND` | 1 | · | · | · | · | 1 | · | · |
| `INSUFFICIENT_REFERENT` | 1 | · | · | · | · | · | 1 | · |
| `INSUFFICIENT_TEXT` | 1 | · | · | · | · | · | 1 | · |
| `NO_REACHABLE_MATCH_FOUND` | 1 | · | · | · | · | 1 | · | · |
| `SENSITIVITY_DEATH` | 1 | · | · | · | · | · | 1 | · |
| `SENSITIVITY_HARM` | 1 | · | 1 | · | · | · | · | · |
| `SENSITIVITY_HEALTH` | 1 | · | · | · | 1 | · | · | · |
| `SOURCE_CONFLICT_ON_EVERY_POSITIVE` | 1 | · | · | 1 | · | · | · | · |
| `STRUCTURALLY_UNSATISFIABLE` | 1 | · | · | · | · | · | 1 | · |
| **Total** | **59** | **2** | **5** | **3** | **13** | **28** | **5** | **3** |

Reading the table:

- All 16 brightness exclusions stay `OPERAND_BLOCKED`. Each records its source seat grade. If C-STRICT were approved, 12 would become evaluable on brightness alone (the 8 R-GRADE pairs, `thien_phu-tai_bach-04`, `thien_phu-quan_loc-05`, `tu_vi-phuc_duc-09`, `thien_phu-phuc_duc-05`: the J2 grade of the co-host seat is not 陷, or not 廟 for the timing clauses), 2 only at the seats the table grades (`thien_phu-quan_loc-01`; `tu_vi-menh-12`, which also needs a zone ruling for 無左右), and 2 would still need a quorum ruling (`thien_phu-menh-14`, `tu_vi-quan_loc-01`). The basis is not approved, so all 16 stay blocked. For the three Tham Lang pairs the J2 grade (利益) and the runtime grade (H) disagree, and the choice flips the reading between office and corrupt official, abundance and poverty, ancestral estate and leaving it (RD-06).
- Of the 28 sensitivity-coded exclusions, 22 become candidates for encoding and 6 stay blocked on a real operand or reading gap (no sex operand, an undefined auspicious set, the unresolved 二殺, the referent of 性剛者).
- No non-topic exclusion was promoted in this reclassification. The formation, undefined-set, zone, referent, text and structural gaps all stand. **Later ruling:** the Lead's DSP-55 ruling afterwards promoted two non-topic brightness exclusions, `tu_vi-phuc_duc-09` and `thien_phu-phuc_duc-05`, to ELIGIBLE (both clauses favourable, differing only in onset), so this statement holds for Worker A's reclassification only (§9, `laterRulings` in the JSON).

## 3. Promoted candidates

| Candidate | Revised | V1 reason | Restriction | Note |
| --- | --- | --- | --- | --- |
| `tu_vi-menh-04` | POLICY_RESTRICTED | `SENSITIVITY_HEALTH` | HEALTH | Encode; publication stays restricted (policy §4). |
| `tu_vi-menh-16` | CONDITIONAL | `SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT` | – | Encode with the open operand left UNRESOLVED (Worker B). |
| `tu_vi-menh-19` | ELIGIBLE | `SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT` | – | Encode as a disabled entry (Worker B). |
| `tu_vi-menh-20` | CONDITIONAL | `SENSITIVITY_HARM` | HEALTH | Encode with the open operand left UNRESOLVED (Worker B). |
| `tu_vi-menh-22` | DISPUTED | `SOURCE_CONFLICT_ON_EVERY_POSITIVE` | – | Encode both sides and report them together (REPORT_BOTH). |
| `thien_phu-menh-12` | CONDITIONAL | `SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT` | – | Encode with the open operand left UNRESOLVED (Worker B). |
| `thien_phu-menh-13` | ELIGIBLE | `SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT` | – | Encode as a disabled entry (Worker B). |
| `tu_vi-huynh_de-02` | POLICY_RESTRICTED | `SENSITIVITY_KIN_COUNT` | KIN | Encode; publication stays restricted (policy §4). |
| `tu_vi-huynh_de-03` | POLICY_RESTRICTED | `SENSITIVITY_KIN_COUNT` | KIN | Encode; publication stays restricted (policy §4). |
| `tu_vi-huynh_de-04` | DISPUTED | `SENSITIVITY_KIN_COUNT` | KIN | Encode both sides and report them together (REPORT_BOTH). |
| `tu_vi-huynh_de-05` | POLICY_RESTRICTED | `SENSITIVITY_KIN_HARM` | KIN | Encode; publication stays restricted (policy §4). |
| `tu_vi-huynh_de-06` | POLICY_RESTRICTED | `SENSITIVITY_KIN_COUNT` | KIN | Encode; publication stays restricted (policy §4). |
| `tu_vi-huynh_de-07` | POLICY_RESTRICTED | `SENSITIVITY_KIN_COUNT` | KIN | Encode; publication stays restricted (policy §4). |
| `tu_vi-huynh_de-08` | DISPUTED | `SENSITIVITY_KIN_COUNT` | KIN | Encode both sides and report them together (REPORT_BOTH). |
| `thien_phu-huynh_de-01` | POLICY_RESTRICTED | `SENSITIVITY_KIN_COUNT` | KIN | Encode; publication stays restricted (policy §4). |
| `thien_phu-huynh_de-02` | CONDITIONAL | `SENSITIVITY_KIN_COUNT` | KIN | Encode with the open operand left UNRESOLVED (Worker B). |
| `thien_phu-huynh_de-03` | POLICY_RESTRICTED | `SENSITIVITY_KIN_COUNT` | KIN | Encode; publication stays restricted (policy §4). |
| `thien_phu-huynh_de-04` | POLICY_RESTRICTED | `SENSITIVITY_KIN_COUNT` | KIN | Encode; publication stays restricted (policy §4). |
| `thien_phu-huynh_de-05` | CONDITIONAL | `SENSITIVITY_KIN_COUNT` | KIN | Encode with the open operand left UNRESOLVED (Worker B). |
| `tu_vi-phu_the-05` | POLICY_RESTRICTED | `SENSITIVITY_KIN_HARM` | KIN | Encode; publication stays restricted (policy §4). |
| `tu_vi-phu_the-08` | POLICY_RESTRICTED | `SENSITIVITY_KIN_HARM` | KIN | Encode; publication stays restricted (policy §4). |
| `tu_vi-phu_the-09` | POLICY_RESTRICTED | `SENSITIVITY_KIN_HARM` | KIN | Encode; publication stays restricted (policy §4). |
| `thien_phu-phu_the-02` | POLICY_RESTRICTED | `SENSITIVITY_KIN_HARM` | KIN | Encode; publication stays restricted (policy §4). |

## 4. Topic-driven exclusions and what each needs

29 V1 exclusions were primarily topic-driven (`topicDriven: true`): the 28 `SENSITIVITY_*` codes plus `tu_vi-menh-22`, whose `SOURCE_CONFLICT_ON_EVERY_POSITIVE` rests on the revoked counter-condition-only ruling for `tu_vi-menh-16`. The plan's baseline tally (27, counting the two kin/fertility/no-sex-operand codes as one partial) differs: here both are counted, because the topic alone sufficed for exclusion under V1 PILOT §2.5, and the surviving sex-operand gap is recorded separately. 23 of the 29 are now candidates; 6 stay blocked on evidence.

| Candidate | V1 reason | Revised | What it needs |
| --- | --- | --- | --- |
| `tu_vi-menh-04` | `SENSITIVITY_HEALTH` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `tu_vi-menh-15` | `SENSITIVITY_KIN_FERTILITY_AND_NO_SEX_OPERAND` | OPERAND_BLOCKED | A sex leaf and a defined auspicious set. Even then it stays publication-restricted (children, husband). |
| `tu_vi-menh-16` | `SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT` | CONDITIONAL | Encode with the open operand left UNRESOLVED (Worker B). |
| `tu_vi-menh-17` | `SENSITIVITY_DEATH` | EVIDENCE_INSUFF. | A source or school ruling on 二殺. Any encoding stays publication-restricted and is rendered as traditional short-life symbolism, never an age or a certain outcome (Rule G). |
| `tu_vi-menh-19` | `SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT` | ELIGIBLE | Encode as a disabled entry (Worker B). |
| `tu_vi-menh-20` | `SENSITIVITY_HARM` | CONDITIONAL | Encode with the open operand left UNRESOLVED (Worker B). |
| `tu_vi-menh-22` | `SOURCE_CONFLICT_ON_EVERY_POSITIVE` | DISPUTED | Encode both sides and report them together (REPORT_BOTH). |
| `thien_phu-menh-12` | `SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT` | CONDITIONAL | Encode with the open operand left UNRESOLVED (Worker B). |
| `thien_phu-menh-13` | `SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT` | ELIGIBLE | Encode as a disabled entry (Worker B). |
| `thien_phu-menh-16` | `SENSITIVITY_KIN_FERTILITY_AND_NO_SEX_OPERAND` | OPERAND_BLOCKED | A sex leaf (and a Thân leaf for L248), then three separate candidates. |
| `tu_vi-huynh_de-02` | `SENSITIVITY_KIN_COUNT` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `tu_vi-huynh_de-03` | `SENSITIVITY_KIN_COUNT` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `tu_vi-huynh_de-04` | `SENSITIVITY_KIN_COUNT` | DISPUTED | Encode both sides and report them together (REPORT_BOTH). |
| `tu_vi-huynh_de-05` | `SENSITIVITY_KIN_HARM` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `tu_vi-huynh_de-06` | `SENSITIVITY_KIN_COUNT` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `tu_vi-huynh_de-07` | `SENSITIVITY_KIN_COUNT` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `tu_vi-huynh_de-08` | `SENSITIVITY_KIN_COUNT` | DISPUTED | Encode both sides and report them together (REPORT_BOTH). |
| `thien_phu-huynh_de-01` | `SENSITIVITY_KIN_COUNT` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `thien_phu-huynh_de-02` | `SENSITIVITY_KIN_COUNT` | CONDITIONAL | Encode with the open operand left UNRESOLVED (Worker B). |
| `thien_phu-huynh_de-03` | `SENSITIVITY_KIN_COUNT` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `thien_phu-huynh_de-04` | `SENSITIVITY_KIN_COUNT` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `thien_phu-huynh_de-05` | `SENSITIVITY_KIN_COUNT` | CONDITIONAL | Encode with the open operand left UNRESOLVED (Worker B). |
| `tu_vi-phu_the-05` | `SENSITIVITY_KIN_HARM` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `tu_vi-phu_the-06` | `SENSITIVITY_KIN_HARM` | OPERAND_BLOCKED | A sex leaf. |
| `tu_vi-phu_the-07` | `SENSITIVITY_KIN_HARM` | OPERAND_BLOCKED | A defined auspicious set. |
| `tu_vi-phu_the-08` | `SENSITIVITY_KIN_HARM` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `tu_vi-phu_the-09` | `SENSITIVITY_KIN_HARM` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `thien_phu-phu_the-02` | `SENSITIVITY_KIN_HARM` | POLICY_RESTRICTED | Encode; publication stays restricted (policy §4). |
| `thien_phu-phu_the-04` | `SENSITIVITY_KIN_HARM` | EVIDENCE_INSUFF. | A reading ruling on 性剛者. |

## 5. Candidates kept blocked

| Candidate | Revised | Blocker | Unblock path |
| --- | --- | --- | --- |
| `tu_vi-menh-12` | OPERAND_BLOCKED | BRIGHTNESS, ZONE | Owner approval of a brightness basis (for example C-STRICT with the J2 table) plus a zone ruling for 無左右. |
| `tu_vi-menh-13` | OPERAND_BLOCKED | QUORUM, TEXT | A ruled quorum for 三合嘉會 (for example "at least N of the eight") and a reading of 極急. |
| `tu_vi-menh-14` | OPERAND_BLOCKED | UNDEFINED_SET, ZONE | A defined auspicious set with a count, and a zone ruling for 沖合. |
| `tu_vi-menh-15` | OPERAND_BLOCKED | SEX, UNDEFINED_SET | A sex leaf and a defined auspicious set. Even then it stays publication-restricted (children, husband). |
| `tu_vi-menh-17` | EVIDENCE_INSUFF. | REFERENT, ZONE | A source or school ruling on 二殺. Any encoding stays publication-restricted and is rendered as traditional short-life symbolism, never an age or a certain outcome (Rule G). |
| `tu_vi-menh-26` | OPERAND_BLOCKED | ZONE | A meeting-zone ruling (EX-2). If ruled, report the Sửu case together with L367 (REPORT_BOTH); at Dậu the L138 moral verse is a different axis, not a dispute. |
| `thien_phu-menh-09` | OPERAND_BLOCKED | UNDEFINED_SET | A defined auspicious set. |
| `thien_phu-menh-14` | OPERAND_BLOCKED | BRIGHTNESS, QUORUM | Approved brightness basis plus a ruled quorum for the liked stars. |
| `thien_phu-menh-15` | OPERAND_BLOCKED | ZONE, QUORUM | Zone and quorum ruling for the meeting list. |
| `thien_phu-menh-16` | OPERAND_BLOCKED | SEX, BODY_PALACE, ZONE | A sex leaf (and a Thân leaf for L248), then three separate candidates. |
| `tu_vi-phu_the-03` | EVIDENCE_INSUFF. | REFERENT | A reading ruling on 年少. |
| `tu_vi-phu_the-06` | OPERAND_BLOCKED | SEX | A sex leaf. |
| `tu_vi-phu_the-07` | OPERAND_BLOCKED | UNDEFINED_SET | A defined auspicious set. |
| `thien_phu-phu_the-01` | OPERAND_BLOCKED | ELEMENT_RELATION, SEX | A defined element-generation operand and a sex leaf. |
| `thien_phu-phu_the-04` | EVIDENCE_INSUFF. | REFERENT, TEMPERAMENT | A reading ruling on 性剛者. |
| `tu_vi-tai_bach-06` | OPERAND_BLOCKED | UNDEFINED_SET | A defined auspicious set. |
| `tu_vi-tai_bach-08` | OPERAND_BLOCKED | BRIGHTNESS | Owner approval of a brightness basis; under C-STRICT the J2 grade 旺地 would clear it. |
| `tu_vi-tai_bach-09` | OPERAND_BLOCKED | BRIGHTNESS | Owner approval of a brightness basis. The following remark (with Hỏa Tinh: rise and fall before thirty, sudden prosperity after thirty) may attach to the pair; record it if the candidate is re-encoded. |
| `thien_phu-tai_bach-04` | OPERAND_BLOCKED | BRIGHTNESS | Owner approval of a brightness basis. |
| `tu_vi-thien_di-04` | OPERAND_BLOCKED | ZONE | A zone ruling for 相會, or a quorum ruling for the L701 list. |
| `tu_vi-no_boc-02` | OPERAND_BLOCKED | BRIGHTNESS | Owner approval of a brightness basis. |
| `tu_vi-no_boc-04` | OPERAND_BLOCKED | BRIGHTNESS | Owner approval of a brightness basis. |
| `tu_vi-no_boc-06` | EVIDENCE_INSUFF. | TEXT | A second witness or an emendation. |
| `tu_vi-quan_loc-01` | OPERAND_BLOCKED | BRIGHTNESS, QUORUM | Approved brightness basis plus a quorum ruling. |
| `tu_vi-quan_loc-04` | OPERAND_BLOCKED | BRIGHTNESS | Owner approval of a brightness basis. |
| `tu_vi-quan_loc-05` | OPERAND_BLOCKED | BRIGHTNESS | Owner approval of a brightness basis. |
| `tu_vi-quan_loc-08` | OPERAND_BLOCKED | BRIGHTNESS | Owner approval of a brightness basis. Whatever basis is approved, the opposite clause must stay recorded (Rule E). |
| `thien_phu-quan_loc-01` | OPERAND_BLOCKED | BRIGHTNESS | Approved brightness basis. |
| `thien_phu-quan_loc-05` | OPERAND_BLOCKED | BRIGHTNESS | Owner approval of a brightness basis. |
| `tu_vi-dien_trach-06` | OPERAND_BLOCKED | BRIGHTNESS | Owner approval of a brightness basis. The entry's Hỏa/Linh remark (keeps and creates property, but beware fire burning the house) is a separate statement to record. |
| `tu_vi-phuc_duc-06` | EVIDENCE_INSUFF. | TEXT | A second witness showing the intended co-host. |
| `tu_vi-phuc_duc-09` | OPERAND_BLOCKED | BRIGHTNESS | Owner approval of a brightness basis, or a DSP-28 ruling that onset differences are not conflicts. |
| `thien_phu-phuc_duc-05` | OPERAND_BLOCKED | BRIGHTNESS | Owner approval of a brightness basis, or a DSP-28 ruling. |

Duplicates (`UNCHANGED_DUPLICATE`): `tu_vi-huynh_de-01` (claim #12 interp-quanshu-huynh-de-tu-vi-host); `tu_vi-tai_bach-07` (claim #6 interp-quanshu-tai-tuvi-pha-quan-host); `tu_vi-tai_bach-10` (claim #2 interp-quanshu-tai-bach-tu-vi-four-adverse-host (+ B3-ADJ-v1-001)). They are governed by the existing claims' gates and have no Layer A claim of their own.

## 6. New source observations

| Id | Kind | Observation | Affects |
| --- | --- | --- | --- |
| RD-01 | SOURCE_CONFLICT | Văn Khúc with Tử Vi in Mệnh at Sửu (Tân): the Văn Khúc table grades it great wealth and nobility (L406), but the Phá Quân prose says Phá Quân sharing the palace with Văn Khúc is a lifelong poor scholar (L367), and Phá Quân always sits with Tử Vi at Sửu. | tu_vi-menh-26 |
| RD-02 | TEXT | The Liêm Trinh Huynh Đệ line (L559) ends with a vernacular sentence (siblings get on well but are few). It reads as a modern vernacular gloss inside the transcription, not classical text, and must not be cited as evidence. | thien_phu-huynh_de-05 |
| RD-03 | NUMERIC | Tử Vi with Thiên Phủ in Huynh Đệ: three (Tử Vi entry, L554), six or seven with Tả/Hữu/Xương/Khúc (Thiên Phủ entry, L560), four or five with Hữu Bật and Phủ/Tướng/Tử Vi/Xương/Khúc (Hữu Bật entry, L570). The plain pair count and the support-conditioned counts may be read as refinements; where supports are present the counts disagree. | tu_vi-huynh_de-02, thien_phu-huynh_de-02 |
| RD-04 | READING_VARIANT | Tử Vi and Thiên Phủ with Tả/Hữu in Tài Bạch: J2 reads 財富之官 (an official of wealth); the juan-3 formation lines and the Ming W1 transcription read 財賦之官 (an official of revenue). | tu_vi-tai_bach-05 |
| RD-05 | STRUCTURE | Thái Dương (Tử Vi − 3) and Thái Âm (Thiên Phủ + 1) never fall in Tử Vi's tam phương tứ chính, so the L127 eight-star gathering in the three harmonies can never be complete; the "all members" reading of 三合嘉會 is unsatisfiable. | tu_vi-menh-13 |
| RD-06 | BRIGHTNESS_BASIS | Tham Lang at Mão/Dậu: the J2 Mệnh table grades it 利益 (L274); the runtime brightness table grades it H (Reviewer F2). C-STRICT (B3-ADJ-v1-018) does not use the runtime table for 全書 claims. The basis decides between opposite readings for the same chart (office vs corrupt official; abundance vs poverty; ancestral estate vs leaving it). | tu_vi-quan_loc-08, tu_vi-tai_bach-09, tu_vi-dien_trach-06 |
| RD-07 | STRUCTURE | L138 second half: with Tử Vi at Thìn/Tuất, Tham Lang sits at Dần/Thân, never at Mão/Dậu; so "meeting Tham Lang at Mão/Dậu" can only describe Tử Vi and Tham Lang together at Mão/Dậu. | tu_vi-menh-19 |
| RD-08 | TEXT | L719 助主天家: 天家 is probably a slip for 起家 (compare L731 衛主起家). | thien_phu-no_boc-02 |
| RD-09 | ATTACHMENT | The L577 clause 亦刑 (with Kình, Đà, Hỏa, Linh, also harm) sits mid-entry, after the Phá Quân sub-clause and before the Tham Lang one; 亦 echoes the 刑克 of the Phá Quân sub-clause. Entry-level (V1) and Phá Quân-pair attachments are both possible. | tu_vi-phu_the-09, tu_vi-phu_the-01, tu_vi-phu_the-03 |
| RD-10 | SEX_PERSPECTIVE | The Phu Thê section is written from a male perspective (聘, 娶, 妻). Outcomes that name an attribute of a wife (妻) or a husband (夫主) are sex-specific and need a sex operand; outcomes that only use the conventional verb (遲娶, late marriage) do not name a spouse attribute. | tu_vi-phu_the-06, thien_phu-phu_the-01, thien_phu-phu_the-02 |
| RD-11 | CORROBORATION | The juan-3 and Ming formation lines for 富奢翁 with 權祿 name only Tử Phủ with Vũ Khúc or Thiên Phủ with Vũ Khúc; the Liêm Trinh branch of L643 rests on J2 alone. | thien_phu-tai_bach-04, thien_phu-tai_bach-05 |

## 7. Notes for the SPECS author (Worker B)

- **Zone-only cases must be UNRESOLVED.** The V1 drafts of `tu_vi-menh-16` and `-20` match on a sát in Mệnh and return NO_MATCH when the sát sits only elsewhere in tam phương tứ chính; under DSP-11 that case is UNRESOLVED.
- **`thien_phu-menh-12` must not reuse the V1 union condition** (61 of 92 cohort charts). Use the intersection reading or the DSP-11 host-presence option.
- **`tu_vi-menh-22` and `tu_vi-menh-16` co-match on every positive of `-22`** (Hỏa Tinh in Mệnh). Restore the REPORT_BOTH group (former MX-04).
- **Split `thien_phu-menh-16`** into its three statements if a sex leaf is ever added.
- **Huynh Đệ** needs the CO-1 audit of the minor-star clauses (L568–L574) like every other palace; several of them state their own counts.
- **Timing coding (DSP-28).** `tu_vi-phuc_duc-09` and `thien_phu-phuc_duc-05` are blocked only because an undelayed favourable 入廟 clause is coded as running against a delayed favourable one. Dropping the two-way coding would make both evaluable without brightness; that is a modelling ruling, not a source fact.
- **Publication restriction** is advisory for the ready set too: CLAIMS.json `publicationRestrictionSuggested` marks every Phu Thê claim KIN.

## 8. Limits

- Every palace-section clause rests on one registered transcription (J2). Ming W1 lines are AI transcriptions not checked against images.
- Seat grades are raw J2 labels; no brightness profile is approved, and nothing here changes an UNRESOLVED result.
- The classification is an AI reading. The readings of 二殺, 年少, 性剛者, 相生 and 極急, and the quorum of every meeting list, remain open for a human classical reviewer.

## 9. Later rulings (after this reclassification)

These changes were made by Lead rulings or SPECS revisions after the reclassification. The entries in the JSON still record the reclassification as delivered; `laterRulings` lists the changes.

| Candidates | Ruling | Effect |
| --- | --- | --- |
| `tu_vi-phuc_duc-09`, `thien_phu-phuc_duc-05` | DSP-55 (Lead) | Two non-topic brightness exclusions (OPERAND_BLOCKED here) promoted to ELIGIBLE: the temple clause they ran against is also favourable and differs only in onset. |
| `thien_phu-huynh_de-02` | SPECS revision 3 (Reviewer D M2) | OPERAND_BLOCKED (CONDITIONAL here): Tả Phù and Hữu Bật never share Dần or Thân, so the all-four branch never matches. |
| `tu_vi-menh-16`, `-19`, `-20`, `thien_phu-menh-12`, `-13`, `tu_vi-phu_the-06` | DSP-58 (Lead), native_sex leaf (Reviewer D H1) | Scoped to male charts (男命 headers J2:135, J2:244; the wife named in J2:591). `tu_vi-phu_the-06` is no longer blocked on the sex operand. CLAIMS.json records the scope in `scopeSex`. |
