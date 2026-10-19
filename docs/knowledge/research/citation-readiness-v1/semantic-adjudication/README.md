# Semantic and conditional adjudication (citation readiness v1, Agent B3)

Data: [ADJUDICATION_QUESTIONS.json](ADJUDICATION_QUESTIONS.json). Tables: [DECISION_TABLES.md](DECISION_TABLES.md).

**Boundary.** This packet asks questions and lists what each possible answer would technically permit. It selects no outcome, chooses no default profile, activates no predicate and changes no runtime or frozen file. Nothing here is human-reviewed. No AI reading is a human reading. `ENGINEERING_READY` is NO and `RELEASE_AUTHORIZED` is NO for every item. No T1, V1 or H1 passage is reproduced. Qing text is cited by locator only, and Chinese appears only as star names, branch names, formation names and single grade terms.

## Result

There are 24 adjudication records, SA-01 to SA-24 (round 2 added SA-22 to SA-24).

- 5 need an owner or standard decision (`OWNER_DECISION_NEEDED`): SA-01, SA-03, SA-06, SA-14 and SA-20.
- 19 need a domain or reading judgement (`HUMAN_REVIEW_NEEDED`).
- **Novelty.**
  - 20 records restate or merge existing IDs. This includes SA-22 to SA-24, which merge the CONTEXT_REVIEW_REQUIRED questions that B1 routed to B3.
  - 2 are new: SA-14 (semantic binding for 壬 化科) and SA-17 (scope of the 貪狼 triad note).
  - 2 are partially new:
    - SA-06 (cross-profile brightness binding) merges HW31-C-12(b), and its STRICT option corresponds to HQ-08.
    - SA-16 (巨門 辰戌) merges the 陷-scope part of HW3-A-06; only the stem-exception precedence is new.
- **References.**
  - The records reference **48 distinct existing question IDs**: earlier-queue IDs HWF-, HWSR-, HW31-, HW3-, HW-, HQ-, R<n> and OD-, with qualifiers such as "(a)" stripped. They are listed in `existingQuestionIds`.
  - They also cite **8 B1 occurrence IDs**: R850734-002, -004, -013, -014, -020, -029, -030 and -035.
  - The other 61 `mergeMap` keys are not counted as questions. They are this packet's own SA IDs, spec IDs, dispute and dossier IDs, and descriptive references.
  - No existing ID is merged into two records. HW3-A-06 is split by part: its 陷-scope part goes to SA-16 and its quantifier part to SA-18.
- All 26 conditional interpretation specs (CIS-A-01 to CIS-A-26) are inventoried with their blockers. 9 brightness- or operand-related predicate specs (PS-A-*) are linked.

**Scheduling.** The Wave 3.1 queue (`knowledge-wave-3-1/integration/HUMAN_REVIEW_QUEUE.md:23`) schedules HW31-A-10 = HW31-B-06 = HW31-C-12 as one question. SA-04, SA-05 and SA-06 carry those IDs, so they must be scheduled together, with HWF-05 read first. SA-11 and SA-24 should also be scheduled together.

| Priority topic | Records |
| --- | --- |
| R10: whole entry vs single attribute | SA-01, with sub-questions SA-02 (HWF-03) and SA-03 (HWF-02) |
| 陷 vs 閑宮 | SA-04 (what 閑 means; HWF-04 + HW31-C-12(a) + R1) and SA-05 (陷地 referent; HWF-06 = HW31-A-10 + HW31-B-06) |
| Brightness conditions | SA-06 (profile binding), SA-08 (天機), SA-09 (太陰 未 / 反背), SA-10 (太陰 寅), SA-11 (day/night) |
| Tứ Hóa 庚 / 辛 / 壬 | SA-12, SA-13 and SA-14 |
| Branch-specific interpretation vs brightness | SA-07 (天梁 申), SA-16 (巨門 辰戌) and SA-17 (貪狼 子午卯酉) |
| Source-specific exceptions | SA-15 (clauses that presuppose a Tứ Hóa cell no table gives: F3, F6, F7), SA-16, and B1's routed scope questions: SA-22 (Thạch Trung: 卷一 L594, 卷二 L843, 卷三 L495), SA-23 (Nhật Lệ: 卷三 L380) and SA-24 (Thủy Trừng "needs only": 卷三 L386; linked to SA-11 and combo_61) |
| Conditional specs blocked by unresolved operands | SA-18 (殺 family), SA-19 (遷移 layers and the scope of 會), SA-20 (combo_30), SA-21 (天空 / 空亡), plus `conditionalSpecInventory` |

## Observations from the read-only runtime

These are engineering observations, not findings about the sources.

1. **Where formulaV1 reads brightness.** It reads brightness only through `BRIGHT` = M/V/Đ (formulaV1.mjs:8), in three formulas: combo_34 (hostAspect, :773-776), combo_54 and combo_59. All three are `tan-bien` profile, so they are T1 clauses evaluated on the T1 table (`starStatus.json`). No formula has a 閑 grade.
2. **combo_09 (tan-bien) and combo_61 (classical) have no birth-time operand** (formulaV1.mjs:235-250, :1241-1256). The proposals PS-A-07 and PS-A-42 carry NIGHT from the 全書 notes. PS-A-42 carries it from the WS3:386 note, and that note's scope is open (SA-24). WS1:40 itself has no night condition. The night condition is not treated as settled (SA-11).
3. **combo_49 has no brightness gate** (formulaV1.mjs:1052-1071). The 全書 clause it parallels has an open 陷 scope (SA-16).
4. **The runtime Tứ Hóa table.** `tuHoaMap.json` keys 6/7/8 (庚/辛/壬) hold the iztro rows. On 壬 charts, the 化科 consumers combo_16, 18 and 43 follow 左輔, and a Ming 庚 row would move 庚 化科 to 天同. A Ming 庚 row would **not** by itself make combo_22 reachable:
   - its school-tuong-hoa-ky variant is `unsupported` (formulaV1.mjs:529-538);
   - `resolveRuntime` returns not evaluable for unsupported variants (:1327-1334);
   - combo_22 has `defaultProfile` null (:520).

   Only the stated reason for `unsupported` would stop holding.
5. **combo_15, combo_55 and combo_61 encode none of the further in-book conditions that B1 found** (SA-22, SA-23, SA-24): the 卷二 L843 negative condition, and the 卷三 stem and night notes.
6. **Nothing in the 閑 / 陷地 family reaches users today.**
   - The dependent CIS clauses are held.
   - combo_50 is `INTERNAL_ONLY` and adds no 陷 or 化忌.
   - combo_20 is `DISABLED`.
   - The legacy Tử Vi "Hãm Địa" rule is not served by the API.

## Positions not changed

- R10 stays OPEN. R1 stays OPEN_HUMAN.
- B4D03, B4D08 and B10D18 stay OPEN. The 庚 question stays UNRESOLVED.
- The 壬 question stays a SOURCE_PROFILE_DIFFERENCE.

Established counts carried over in CONTRACT.md were not recomputed and are unchanged. HWF-09 is recorded as answered by source-reproducibility-v3, which committed the Qing excerpts. Because of that, SA-12 and SA-14 now cite WS2 L80/L82 at `qing-excerpts/excerpts/ws2-1963110.txt:25, :27`.

## Evidence receipt

**Rules followed:**

- No git commands were run.
- Files were written only to this directory and to the scratch directory `<scratch>/cr/B3/`.
- No network access was used.
- In round 1, no other worker's output was read. In round 2, at the Lead's instruction, B1's `repin-adjudication/ADJUDICATION.md` and `REPIN_ADJUDICATION.json` were read, for their CONTEXT_REVIEW_REQUIRED entries only.

**Commands (Git Bash):**

- `cat`, `sed -n`, `grep -n` and `head` reads of the inputs below.
- `node -e` field extraction from the JSON inputs: CONFLICT_REASSESSMENT items, CIS specs, CONFLICT_DOSSIER T01/T06/T07/T09, PREDICATE_SPECIFICATIONS, LEGACY_MEANING_AUDIT statements, PROFILE_COMPATIBILITY knobs and the starStatus rows.
- `grep -n` over formulaV1.mjs for `catalogIndex`, `BRIGHT`, `SAT` and row boundaries.
- `tr -d '\r' | sha256sum` for the hashes.
- `node <scratch>/cr/B3/build.mjs <this dir>` writes both data files. After round 2 it reports these counts: 24 questions, of which 2 are new and 2 partially new; 5 owner and 19 human; 26 CIS and 9 PS; 48 distinct existing question IDs and 8 B1 occurrence IDs. Round 2 was applied with `<scratch>/cr/B3/patch1.mjs`, and the round 1 builder is kept as `build.v1.mjs`.

**Inputs (sha256).** Each hash is taken over the LF-normalized content. For the two files marked CRLF, the working-tree bytes hash differently because of core.autocrlf; the raw-byte hash is also given for those. `legacy-stars.v1.json` was not opened. Its statements are cited through LEGACY_MEANING_AUDIT.json.

| File (under docs/knowledge/research/ unless it starts with backend/) | sha256 (LF) | Note |
| --- | --- | --- |
| citation-readiness-v1/CONTRACT.md | 22b5296c16707b61b8cca33c986058f0ff00716cf95d5d5a6b0e3f7edbe2d1df | |
| knowledge-wave-3-1/integration/CROSS_DOMAIN_RECONCILIATION.md | e892235dec82e5ffea2bf4344d615c832409b542775fa71cc8c10c6bbc025a67 | |
| knowledge-wave-3-1/integration/HUMAN_REVIEW_QUEUE.md | 0496f2a49aa2d2185451d916f768b932e2d4d98bfd0cc5e34e498410f8898948 | |
| knowledge-wave-3-1/major-stars/CONDITIONAL_INTERPRETATION_SPECS.json | c52040cf2e941108563ed3d1fede44697c789b5597255488f7822fcb0ce882c7 | |
| knowledge-wave-3-1/major-stars/HUMAN_REVIEW_REQUESTS.md | 4623cf9112d7a0741b3e4481bb48a99c535e9e2bd8680eeedd298ff1ae2c3e96 | |
| knowledge-wave-3-1/major-stars/SELF_CRITIQUE.md | e1c325924af97d9652dc2663c725b84adc354f47ae17eb4530b4ad50ce5460b2 | |
| knowledge-wave-3-1/source-conflicts/CONFLICT_DOSSIER.json | 2d119f9635dcb1501cb4603159730b684cd5f3e169c735bf29d4271120531869 | |
| knowledge-wave-3-1/source-conflicts/HUMAN_REVIEW_REQUESTS.md | 2fe2081d19c847ace42ea6b42bab61f5e96a481bfe8ae552901b063ea4b5ad89 | |
| knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json | 538df7abb4058f441efb2058f3d5a0c679c3c96fc2fb2291720babc7b827319c | |
| knowledge-wave-3-1/source-review/HUMAN_REVIEW_REQUESTS.md | 7e0b9f498837ac8f12b83337124d582fe034ec6623e4a55f27bd7c488ae7e770 | |
| source-reproducibility-v2/conflict-reassessment/CONFLICT_REASSESSMENT.json | 3e5e57ad5cca901903cabe5458e0b8213a9251efb59164b38458eb222790ea2f | |
| source-reproducibility-v2/conflict-reassessment/HUMAN_ADJUDICATION_QUESTIONS.json | d0086a7aabb9a99eb37618509ece765f068f24fbd92740ec1c7858a7c8852ad2 | |
| source-reproducibility-v2/conflict-reassessment/README.md | 9041ff71b00fa3a6506ec3abd90f8714fdde82e08274b0ce4fca8c6ff5df89f2 | |
| knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.json | 4212d5df49abe26b5afd3b3a64890f62b5f08c6add88eaa91ccbcb0be867d094 | |
| knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.md | e71401a88421790f45c968d3615f7a9042cf874e32f22b365635979045afe29b | |
| knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json | e2732d56241176e51bafcfb7bdedb422c1ccb7178d3fe91a6ae142eb6169e225 | |
| knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.md | a8a9921f4dbfdac09fb6acabd02b08a8e19a38ac0b19bdd3d19eea0480b92c51 | |
| knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.json | 7bdccc7480953b5e22c3f4c0f6ba6f6dab8732efb1a15cd4e8c5b290d22a6d7a | |
| knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md | 51f07c4470efc0224a8013a4c4d7f16ec2b5e39efba4a7c206528ed77115b12e | |
| knowledge-wave-3/supporting/HUMAN_REVIEW_REQUESTS.md | c52e24e67c555a9478e0934a64e3fe7a955fe3720c288ba877377d19bbd13160 | |
| knowledge-wave-3/formation/PREDICATE_SPECIFICATIONS.json | f53c414751f39b6ded7d190d42fd3dae98d30e8efedff87991d00dfde47943fa | |
| knowledge-wave-3/formation/HUMAN_REVIEW_REQUESTS.md | c45987e15584eca94e6ccf7ab054dc18903aa3e106a1660fb0de452ed877277f | |
| knowledge-wave-2/HUMAN_REVIEW_QUEUE_DELTA.md | d8c8d91c6501d16570dbfc09a62084b23c63558c386b2984c199e4abff5cedc6 | |
| knowledge-wave-2/TU_HOA_RESEARCH.md | 36b4a8e51e653b3a65198a34fda2e433b52ebbffab02bd5e627830bb45268488 | rows F3, F6 and F7 only |
| full-knowledge-audit/HUMAN_EXPERT_REVIEW_QUEUE.md | 2f5dc2b1fe81fc841e1b7dcbab6e590e7ab41e36c5df03c094266f863c1ce124 | HQ IDs |
| source-reproducibility-v1/HUMAN_VERIFICATION_REQUESTS.json | 7480fa01e7010c2a84fbb4e1255e5f492630554b79f2664b8f88894b741202e1 | HWSR-08 |
| citation-readiness-v1/repin-adjudication/ADJUDICATION.md | 1583912d774dd7bbf2720b7b0a65fdd8e3c4e0f2d5890cf722d1e5583ebff72c | round 2, as read |
| citation-readiness-v1/repin-adjudication/REPIN_ADJUDICATION.json | fcb956ef8438b1a2e1be207c9f2886ee15dd722354b09cce5dd251bd710cf410 | round 2, as read; CONTEXT_REVIEW_REQUIRED entries |
| knowledge-wave-3/integration/HUMAN_REVIEW_QUEUE.md | 255801df3b046909b5a6603865d05c456066a8ae4b01ad8dbd3c749c9571ec58 | round 2; HW3-B-09 at :50 |
| source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md | 71ae50394f57c41cbe774df2402b3d55b545f95e53ac56c486684e31d17df8c7 | HWF-09 status |
| source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt | 82af8a3840e2b0dab93b8faff58ac9ce40afe64691bfdcf6887ca624dd1fe7f3 | line map only |
| source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt | e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875 | line map only |
| backend/src/data/starStatus.json | 2e354de35dd18d3157ba197b0f2339bcc094247987ad3a0bef043f1276b8be3f | read only |
| backend/src/data/tuHoaMap.json | 9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494 | read only; CRLF, raw 917bc260bb62fb7b5a1b61481914a83a5e098210eaa0808bd71220fd770b5ab1 |
| backend/src/data/formulaV1.mjs | 615fe1b579a113eac74b084eccb8e78088fd3acd2a818c59ebf6965b23d8af90 | read only; CRLF, raw 3ba75d2963a63b32ceb3a5e6f878c1b30120b5fdb79176dd19b43f34b9faf944 |

**Outputs** (this directory; UTF-8, LF line endings, trailing newline): `ADJUDICATION_QUESTIONS.json`, `DECISION_TABLES.md` and `README.md`. The output hashes are reported to the Lead in the hand-off. The builder `build.mjs` stays in `<scratch>/cr/B3/`.
