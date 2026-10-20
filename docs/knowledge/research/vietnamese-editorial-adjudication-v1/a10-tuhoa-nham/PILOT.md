# tuhoa_nham pilot: a source-specific conditional specification (A10)

Data: [DECISIONS.json](DECISIONS.json), [CANDIDATE_SPEC.json](CANDIDATE_SPEC.json), [AI_DESIGNED_CASES.json](AI_DESIGNED_CASES.json) and [ESCALATIONS.json](ESCALATIONS.json). Self-check: [counts.mjs](counts.mjs). The shared rules are in [../CONTRACT.md](../CONTRACT.md).

**Scope of these states.** Every state here describes AI research or engineering readiness. No human or expert has verified anything. The c7 gate of `tuhoa_nham` stays **NOT_MET**, c9 stays **NOT_MET**, and no Source Review score changes. None of the cases is a c9 case.

## 1. Answer in one paragraph

**Yes, a coherent source-specific specification can be proposed. It cannot be evaluated.**

- **What it says.** For a 壬 birth-year stem, natal chart only, the 全書 row assigns 化科 to 天府.
- **Where it applies.** Only inside the source-scoped evaluation mode `P-SCOPED-QUANSHU` from A2. It is never a change to the Vietnamese default `P-VN-EDITORIAL`, which keeps 左輔.
- **Expressible now.** The placement half: 天府, 左輔 and co-location predicates.
- **Not expressible.** Two parts are missing from Sprint 3B:
  - the birth-stem keying, because no stem fact exists;
  - the 化科 attribution, because only `{op:'unresolved', operand:'tu_hoa'}` exists.
- **Further blocker.** The profile identity cannot be declared, because no edition of `ziwei-quanshu-tradition` is registered.
- **Status.** The candidate is `AI_SELECTED_PROVISIONAL`, internal only. The file is `INTERNAL_OPT_IN_ONLY`. Everything that needs a new operand is `SEPARATE_PR_REQUIRED`.

## 2. Governing witness (recomputed)

| WS2 1963110 line | Committed at | Role |
| --- | --- | --- |
| 76 | `ws2-1963110.txt:21` | Heading. It keys the rows to 生年干, the birth-year stem. |
| 82 | `:27` | 壬 row 梁紫府武. The 科 slot is 府. |
| 84 | `:29` | Worked 甲 example. It fixes the slot order 祿權科忌. |
| 80, 46, 33–34, 64 | `:25`, `:7`, `:2-3`, `:15` | Context: other stems, 左輔 placement, the star series, 祿存 |

- **Hashes.** A10 recomputed all seven hashes, and each equals `EXCERPT_INDEX.json`.
- **Uncommitted lines.** Lines 77, 79, 81 and 83 are not in the repository. Their content is UNKNOWN (PQ-NHAM-03).
- **Ming witness.** It agrees, but it is AI-only (HW-01). It is not used.
- **Operand.** 府 = 天府 is inherited from A2's provisional TP-OP-01. The 府/輔 homophone is a hypothesis, not evidence.

## 3. Why only source-scoped

The claim records what one witness family says.

- **Outside a 全書-attributed clause,** it has no product meaning.
- **On displayed marks,** it would replace the Vietnamese convention on 9.16% of charts (A2).
- **Under `P-SCOPED-QUANSHU`,** displayed charts change 0 times. Only labelled 全書 clauses see 天府.

The rival 左輔 row (T1, iztro 南派, runtime) is recorded as another profile. It is never treated as an emendation.

## 4. Profile identity

The spec would declare `{sourceId: "ziwei-quanshu-tradition", editionId: null, schoolId: null}`.

- **sourceId** is registered (`sources.json:7`, `unverified_attribution`).
- **editionId** has no registered value. `sources.json` `editions[]` has nothing for Wikisource 卷二 rev 1963110 or for NAJ 子060-0001.
  - The registered `iztro-juan2-2f00e2ab0c80` has no 四化 verse (`CONFLICT_REASSESSMENT.json:257`), so declaring it would misattribute the text.
- **Effect in Sprint 3B:**
  - A null `editionId` makes the candidate INVALID_CONDITION (`contract.js:40-41`).
  - Any placeholder id gives PROFILE_MISMATCH once evidence is loaded (`evidence.js:40-42`).
- **Escalation.** A10-ESC-01 asks the OWNER whether to register the revision.

## 5. Expression: what fits Sprint 3B and what does not

| Part | Now? | Form or blocker |
| --- | --- | --- |
| 天府 in palace T | yes | `star_present(T, thien_phu)` |
| 天府 and 左輔 co-located | yes | `same_palace(T, [thien_phu, ta_phu])` |
| 左輔 not in T | yes | `star_absent(T, ta_phu)`. This is a placement fact, not "左輔 carries no 化科". |
| birth-year stem = 壬 | **no** | No stem fact exists (`chartFacts.js:41`). Needs a new fact and operand with a TP-03 convention id. |
| 化科 under the 全書 row | **no** | Only `unresolved tu_hoa` exists (`contract.js:64-66`). Needs a profile-scoped operand. |
| profile identity | **no** | No registered edition |
| evidence binding | **no** | `CONDITION_EVIDENCE_BINDING_MISSING` (`evidence.js:49`) |

**Canonical form.** This is not valid syntax today:

```
and( birth_stem([ren], natal, TP-03), tu_hoa_profile(P-QING-QUANSHU, khoa, T) )
```

**Current-syntax rendering.** `and(unresolved tu_hoa, star_present(menh, thien_phu))`. It validates, but it evaluates UNSUPPORTED on all 12 case charts.

**Forbidden constructs.** Any predicate on `hoa_khoa` is forbidden, and so is the legacy engine `tu_hoa` operator. The Hóa marks in chart facts come from `tuHoaMap.json` (`tuviRules.mjs:250`), so these predicates silently evaluate the rival 左輔 row.

- **Measured.** `star_present(menh, hoa_khoa)` returns NO_MATCH on POS-1, where the source puts 化科 in Mệnh. It returns MATCH on NEG-1, where the source does not.
- **Size of the disagreement.** Across the 壬 space, the two rows disagree at Mệnh level on 3,888 of 25,056 inputs.

**Lowered diagnostic, not bindable.** For the 壬 row, the rule reduces to placements: the 化科 palace is the 天府 palace. A 祿存-at-亥 proxy can stand in for the stem, giving 41 nodes, which is within LIMITS. This form reproduces every AI case, but it must not be bound, for three reasons:

- It hides a Tứ Hóa choice inside structural predicates.
- It imports the runtime's year boundary as a historical fact.
- It breaks wherever 祿存 placement differs.

A10-ESC-02 asks whether lowering is ever acceptable.

## 6. Reachability (measured)

- **Algebra counts.** In the 壬 space (6 years × 12 months × days 1–29 × 12 hours), 25,056 inputs:

  | Placement | Inputs |
  | --- | --- |
  | 天府 and 左輔 in different palaces | 22,968 |
  | Co-located | 2,088 |
  | Only 天府 in Mệnh | 1,980 |
  | Only 左輔 in Mệnh | 1,908 |
  | Both in Mệnh | 180 |

  These equal R7's numbers. They use the same method family, so this is **not** an independent check.
- **Placement cross-check.** A10's placement algebra matches the runtime placement on all 87,540 壬 charts from 1900 to 2099, with 0 mismatches. This compares placements only and never reads a Hóa.
- **Calendar edges.** The real calendar reaches lunar day 30 (1992-04-02) and a leap month (2012-06-05).
- **Observability.** A 全書 output cannot be observed in the runtime: there is one table and no selector.

## 7. AI-designed cases (all `AI_DESIGNED_NOT_C9`)

How the cases were built:

- Expected outputs come from WS2:82 plus an independent placement algebra, never from the runtime Tứ Hóa table.
- The runtime is recorded separately as `RUNTIME_OBSERVATION_NOT_ORACLE`.
- The cases cover all 10 R7 scenario properties.
- They must be withheld from any human c9 designer.

| Case | Input (solar, clock hour) | Under the 全書 row | Rival row (左輔) |
| --- | --- | --- | --- |
| POS-1 | 1992-05-10, 8 | 化科 天府 丑 = Mệnh | 左輔 未 (Thiên Di) |
| POS-2 | 2032-06-15, 13 | 天府 丑 (Phúc Đức) | 左輔 申 (Tử Tức) |
| POS-3 | POS-2 input; whole row | 祿 天梁 午, 權 紫微 卯, 科 天府 丑, 忌 武曲 亥 | differs only at 科 |
| NEG-1 | 1992-05-10, 20 | 左輔 in Mệnh carries no 化科; 天府 亥 | Mệnh holds 化科 |
| NEG-2 / NEG-3 | 1993-05-28, 8 (癸) / 1991-05-21, 16 (辛) | 壬 row does not fire | same |
| NEG-4 | 1990-08-15, 10 (庚), viewed in 壬子 2032 | natal-only: no 化 from the flowing-year stem | same (runtime decadal layer out of scope) |
| BND-1 | 1992-05-18, 20 | 天府 = 左輔 = Mệnh 未; palace same, star differs | — |
| BND-2a/2b | 2022-02-02 / 2023-01-25 | NOT_DETERMINED until TP-03 (Tết vs 立春 give different stems) | — |
| BND-3 | 2012-06-05, 10 (leap 4/16, 巳) | NOT_DETERMINED until TP-04. Day-15 rule: 天府 未, 左輔 申. Leap-as-normal: both 未. | — |
| BND-4 | 1992-05-10, 23 | NOT_DETERMINED until TP-05. (A) 子, same date: 天府 酉 (Quan Lộc). (B) 子 with day rollover: 天府 辰 (Huynh Đệ). (C) 亥 of the same date, the 全書-family reading: Mệnh 午, 天府 亥 (Nô Bộc). | 左輔 未 in all three (Phụ Mẫu under C) |
| BND-5 | 1992-04-02, 12 (day 30) | 天府 酉 = Mệnh | 左輔 巳 |

`sourceDefinesThisBoundary` is NO for every boundary case except BND-4. For BND-4 it is `FAMILY_TEXT_EXISTS_AI_UNVERIFIED`: 全書-family text puts 23:xx in 亥 of the same date (Ming `w1_juan5a_I.txt:95-96`, AI only; stored WS3 rev 2268626 L96; IZ3 `derived-juan3.txt:112`, a dependent copy). The 立春 dates are AI-recalled and must be confirmed by a reviewer.

The existing researcher proposals P1, N1, B1, B2 and N2 use only two distinct inputs, and none covers TP-03, TP-04, TP-05 or day 30.

## 8. Blockers

1. No registered edition, so the profile identity cannot be declared (OWNER / Lead; A10-ESC-01).
2. No source-profile-scoped `tu_hoa` operand and no birth-stem fact (SEPARATE_PR_REQUIRED; A10-ESC-02).
3. No evidence binding.
4. Several owner and human records are open:
   - HW-10.a and SA-14 (OWNER);
   - TP-OP-01 (READER_QING or PANEL);
   - TP-03, TP-04 and TP-05 (OWNER);
   - HW3-C-08;
   - HW-01, but only for a Ming claim.
5. c9 needs an independent human designer.

## 9. Disposition

| Row | Class | States |
| --- | --- | --- |
| `tuhoa_nham.c7` | SOURCE_SPECIFIC_CHOICE | AI_SELECTED_PROVISIONAL, MULTIPLE_VALID_PROFILES, ENGINEERING_SAFE_TO_PREPARE, REQUIRES_POLICY_CHANGE |

The gate stays NOT_MET, and `humanGateUnchanged` is `true`.
