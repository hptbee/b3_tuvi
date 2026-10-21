# Domain expansion v1: source-backed candidates

Append-only research packet. It changes no claim, binding, decision, `RECORD_GRANTS`, runtime code or frozen file. Nothing here is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED` or `RELEASE_AUTHORIZED`. `SAFE_TO_PREPARE` means only that a Source Review packet could be prepared; it is not an approval. No claim was created.

## Outcome

- **Phụ Mẫu, Tử Tức, Tật Ách: `NO_SAFE_CANDIDATE`.** Twelve new items were checked: 3 `POLICY_BLOCKED`, 1 `INSUFFICIENT`, 8 `HARM_BLOCKED`. The safe gain stays at 0 charts.
- **Claim-section palaces: 8 `SAFE_TO_PREPARE` candidates.** All are in the registered Juan2 edition, in Tài Bạch (5) and Điền Trạch (3). Their union adds **107** charts that have no eligible claim today, out of 1,152 (Tài Bạch 74, Điền Trạch 37, 4 shared). If every one were approved, coverage would rise hypothetically from 647 to 754. Three of the eight add 0 charts.
- **Modifiers for the 14 claims:** none is safe. The new ones are cross-edition (Juan3 and the Ming W1 transcriptions) or not attached to a claim clause.

| Class | Candidates | Union gain (charts) |
| --- | ---: | ---: |
| SAFE_TO_PREPARE | 8 | 107 |
| POLICY_BLOCKED | 31 | 461 |
| HARM_BLOCKED | 10 | 48 |
| INSUFFICIENT | 6 | 62 |
| Any class | 55 | 474 |

Gains are fixed-cohort engineering reachability, not prevalence or accuracy. The predicates ignore every operand that is unresolved, so each POLICY/HARM/INSUFFICIENT figure is an upper bound. SAFE figures apply the exclusions listed below.

## Scope and method

- **Inputs, all committed:**
  - the registered Juan2 transcription (`J2`, `iztro-juan2-2f00e2ab0c80`);
  - the unregistered Juan3 transcription (`J3`);
  - the Ming W1 AI transcriptions (`W1*`; NAJ 子060-0001, not human-verified);
  - the Qing WS1/WS2 bounded excerpts.

  `CANDIDATES.json` → `sourceFiles` gives each path and whole-file sha256. Nothing was downloaded.
- **Not repeated:**
  - the 70 Juan2 opening clauses (missing-palace-candidates-v1);
  - R1's nine entries;
  - BRIGHTNESS_PROFILES §5 rows;
  - the claim-semantics counts;
  - the board decisions.

  Where an item overlaps one of these, `priorCoverage` says so.
- **Part 1, the three missing palaces:**
  - sub-clauses of the Phụ Mẫu, Tử Tức and Tật Ách lines other than the opening;
  - Juan2 Mệnh-section lines with parent or child outcomes;
  - Juan3/W1 lines that name these palaces.
- **Part 2, conditional and multi-palace statements:**
  - every Juan2 clause in the eight claim-section palaces that is keyed to a branch, the tam phương or a "meeting" (會);
  - Juan2 natal-entry clauses that name a claim palace;
  - the Juan3 palace-keyed formation lines for those palaces.

  The Juan2 scan covered L553–599, L633–662 and L687–816, plus a regex scan of the natal entries; it found 17 keyed lines. Unconditioned single-star openings in these sections were not enumerated (see Leads).
- **Part 3, modifiers:**
  - Juan3/W1 lines that qualify a claim's host star in its palace;
  - lines that co-apply to claim hits;
  - the Juan2 閑宮 list intersected with claim hits.
- **Locators:** each one records the file key, line, LF line sha256 and character length. No source text is reproduced. Summaries name only the outcome. Han runs are at most 4 characters, except the title 紫微斗數全書, and no T1, V1 or H1 text appears.
- **Measurement:** every condition is written in the production operator syntax (`conditionTree`, plus `exclusionTree`, `variants`, `modifiers` and `perClaim` where present). It is evaluated on the fixed cohort `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1` (input sha256 `832ede7a…db630`) against current default eligibility (647 charts, 14 claims, 9 palaces).

## Classes

| Class | Rule |
| --- | --- |
| SAFE_TO_PREPARE | Text in the registered edition. The condition uses only executable, unblocked operators. The outcome is not medical, fertility, death or harm to relatives. No unmodelled preamble and no undefined operand. Opposite-direction tails are prepared as host-palace exclusions. |
| POLICY_BLOCKED | Not harm-deterministic, but needs an owner or board decision. Typical reasons: an unregistered edition, a cross-edition modifier, an undefined set (吉, 殺, 會 membership), a blocked operand (brightness, `tu_hoa`, marker), sex-differentiated or family-adjacent wording, or a discord note (decision 015). |
| HARM_BLOCKED | Health, death, fertility (including statements that presuppose children), harm to relatives, lineage or adoption. |
| INSUFFICIENT | The text does not establish a usable condition. Typical reasons: the attachment is unresolved, the palace referent differs, the witnesses disagree, it is an anecdote only, or no clause attaches. |

## Candidates

Locator = file key:line, LF line sha256 (12-hex prefix), length in characters. Witness = other committed lines with the same statement. Reach = positives / gain vs current (exclusion hits). For modifiers: hits within the claim.

| Id | Palace | Primary locator | Witnesses | Class | Reach |
| --- | --- | --- | --- | --- | --- |
| DE-P1-01 | phu_mau | J2:825 `24e16bce779c` 52 | — | POLICY_BLOCKED | 18 / 18 |
| DE-P1-02 | phu_mau | J2:830 `174944240675` 45 | — | POLICY_BLOCKED | 16 / 0 |
| DE-P1-03 | phu_mau | J2:839 `67a77ce168b5` 30 | — | POLICY_BLOCKED | 100 / 36 |
| DE-P1-04 | phu_mau | J2:828 `4d0b605a0c58` 44 | — | INSUFFICIENT | 18 / 0 |
| DE-P1-05 | tu_tuc | J2:602 `3aec212bf043` 65 | — | HARM_BLOCKED | — |
| DE-P1-06 | tat_ach | J2:685 `a7cb94d80a5f` 15 | — | HARM_BLOCKED | — |
| DE-P1-07 | phu_mau | J2:436 `ea1e60e0f3bb` 132 | — | HARM_BLOCKED | — |
| DE-P1-08 | phu_mau | J2:254 `e5131187ce10` 193 | — | HARM_BLOCKED | — |
| DE-P1-09 | tu_tuc | J2:325 `09c018377e25` 32 | — | HARM_BLOCKED | — |
| DE-P1-10 | tu_tuc | J2:361 `0b82c0488fdc` 32 | — | HARM_BLOCKED | — |
| DE-P1-11 | multi | J3:56 `8c6904bc6ccb` 28 | J3:97, W1I:14, W1I:62, W1SA:117, W1SB:113 | HARM_BLOCKED | 71 / 38 |
| DE-P1-12 | multi | J3:57 `c1c44d7b7f47` 31 | W1I:18 | HARM_BLOCKED | — |
| DE-P2-01 | tai_bach | J2:641 `b0706fd7624a` 36 | — | SAFE_TO_PREPARE | 22 / 0 (excl. 12) |
| DE-P2-02 | tai_bach | J2:651 `1c4bb93a1b37` 31 | — | SAFE_TO_PREPARE | 12 / 12 |
| DE-P2-03 | tai_bach | J2:651 `1c4bb93a1b37` 31 | — | SAFE_TO_PREPARE | 28 / 28 |
| DE-P2-04 | tai_bach | J2:652 `e61c07f80763` 40 | — | SAFE_TO_PREPARE | 16 / 16 |
| DE-P2-05 | tai_bach | J2:657 `54529a0fee17` 33 | — | SAFE_TO_PREPARE | 50 / 20 |
| DE-P2-06 | dien_trach | J2:768 `3c13ea1896d6` 55 | — | SAFE_TO_PREPARE | 12 / 0 (excl. 8) |
| DE-P2-07 | dien_trach | J2:768 `3c13ea1896d6` 55 | — | SAFE_TO_PREPARE | 6 / 0 |
| DE-P2-08 | dien_trach | J2:779 `3f231608aff6` 51 | — | POLICY_BLOCKED | 18 / 0 (excl. 4) |
| DE-P2-09 | dien_trach | J2:783 `1b522a2642c4` 29 | J2:436, J3:563, W1H:63, W1E:181, W1G:222 | SAFE_TO_PREPARE | 90 / 37 (excl. 35) |
| DE-P2-10 | quan_loc | J2:436 `ea1e60e0f3bb` 132 | — | POLICY_BLOCKED | 98 / 40 |
| DE-P2-11 | quan_loc | J2:752 `c3f9a2c4ac62` 39 | — | POLICY_BLOCKED | 10 / 10 |
| DE-P2-12 | quan_loc | J2:762 `35df573d88b7` 26 | — | POLICY_BLOCKED | 37 / 19 |
| DE-P2-13 | quan_loc | J2:744 `aad1f209d96d` 47 | — | INSUFFICIENT | 90 / 62 |
| DE-P2-14 | quan_loc | J2:746 `9a33673e8df4` 49 | — | INSUFFICIENT | 82 / 0 |
| DE-P2-15 | quan_loc | J2:739 `6e08904786d0` 50 | — | POLICY_BLOCKED | 28 / 14 |
| DE-P2-16 | quan_loc | J2:756 `2f65ec5cd7e5` 46 | — | POLICY_BLOCKED | 64 / 36 |
| DE-P2-17 | phu_the | J2:593 `dab43c45a1f5` 32 | — | POLICY_BLOCKED | 32 / 6 |
| DE-P2-18 | huynh_de | J2:566 `71a51d629f00` 32 | — | HARM_BLOCKED | 34 / 0 |
| DE-P2-19 | thien_di | J2:693 `76249e1642cd` 53 | — | HARM_BLOCKED | 16 / 10 |
| DE-P2-20 | phu_the | J2:516 `706025cd00ba` 67 | WS2X:13, J3:518, W1E:192, W1H:87 | POLICY_BLOCKED | 100 / 30 |
| DE-P2-21 | quan_loc | J2:521 `be777fb0a69f` 84 | WS1X:16 | POLICY_BLOCKED | 16 / 4 |
| DE-P2-22 | multi | J2:164 `7f3d57cd0379` 271 | — | POLICY_BLOCKED | 94 / 34 |
| DE-P2-23 | tai_bach | J3:560 `337d299f2e89` 44 | W1H:59 | POLICY_BLOCKED | 198 / 150 |
| DE-P2-24 | multi | J3:563 `3389caceaaa6` 10 | W1H:63, W1E:181, W1G:222 | POLICY_BLOCKED | 190 / 104 |
| DE-P2-25 | multi | J3:562 `31424b9edd4a` 15 | W1H:62, W1E:17 | POLICY_BLOCKED | 30 / 0 |
| DE-P2-26 | multi | J3:566 `7195a68c1760` 11 | W1H:66, W1H:23, W1F:58 | POLICY_BLOCKED | 184 / 96 |
| DE-P2-27 | multi | J3:565 `5acca56934a6` 11 | W1H:65, W1H:15, W1F:56 | POLICY_BLOCKED | 346 / 170 |
| DE-P2-28 | tai_bach | J3:556 `3a631ad62637` 38 | W1H:53, W1G:210 | POLICY_BLOCKED | 26 / 12 |
| DE-P2-29 | phu_the | J3:330 `19b236ccf5cc` 27 | W1H:86, W1D:122, W1G:222 | POLICY_BLOCKED | 18 / 6 |
| DE-P2-30 | phuc_duc | J3:363 `2b9c9da189b9` 24 | W1D:169 | POLICY_BLOCKED | 140 / 64 |
| DE-P2-31 | thien_di | J3:377 `82b5c84abbf4` 14 | W1E:16 | POLICY_BLOCKED | 68 / 50 |
| DE-P2-32 | thien_di | J3:510 `49c83bad20ba` 14 | W1H:74, W1E:182 | POLICY_BLOCKED | 24 / 14 |
| DE-P2-33 | thien_di | J3:525 `3d41af2f8f85` 82 | W1H:73, W1E:200 | POLICY_BLOCKED | 14 / 6 |
| DE-P2-34 | quan_loc | J3:321 `1d8284b027a3` 18 | W1H:80 | POLICY_BLOCKED | 20 / 0 |
| DE-P2-35 | quan_loc | J3:465 `919ee8bce981` 28 | W1H:84, W1E:124 | POLICY_BLOCKED | 20 / 0 |
| DE-P2-36 | multi | J3:500 `36478216c583` 22 | W1E:169 | POLICY_BLOCKED | 0 / 0 |
| DE-P2-37 | no_boc | J3:530 `3cc07230e8f7` 14 | W1H:16, W1H:89 | POLICY_BLOCKED | 184 / 79 |
| DE-P3-01 | thien_di | J3:299 `db38e6dc1051` 18 | W1D:84, W1H:75 | POLICY_BLOCKED | 12/96, 22/96, 96/96 of claim hits |
| DE-P3-02 | thien_di | J3:309 `00b11e62ab53` 26 | W1D:97 | INSUFFICIENT | 4/96 of claim hits |
| DE-P3-03 | quan_loc | J3:433 `50018eb60dab` 47 | W1G:132 | INSUFFICIENT | 0/4 of claim hits |
| DE-P3-04 | multi | J3:566 `7195a68c1760` 11 | W1H:66, W1F:58 | POLICY_BLOCKED | 0/22, 8/20, 0/18, 0/10 of claim hits |
| DE-P3-05 | multi | J3:565 `5acca56934a6` 11 | W1H:65, W1F:56 | POLICY_BLOCKED | 0/22, 8/20, 6/18, 0/10 of claim hits |
| DE-P3-06 | multi | J2:57 `2cd0c489785d` 19 | — | INSUFFICIENT | 0/22, 0/10, 20/96, 14/92, 6/92, 24/88, 14/96, 14/114 of claim hits |

## Part 1: Phụ Mẫu, Tử Tức, Tật Ách

- **New non-harm material is relationship tone only.**
  - DE-P1-01: Thiên Đồng + Cự Môn, lacking harmony (18 charts gained).
  - DE-P1-02: Cự Môn + Thái Dương, little harmony (0 gained).
  - DE-P1-03: Hữu Bật with auspicious stars, the parents' protection (an upper bound of 36 gained).

  All three are co-host sub-clauses inside lines whose openings MPC classified as harm. All three stay `POLICY_BLOCKED`:
  - decision 015 rejected surfacing discord notes;
  - the L818 preamble is not modelled;
  - DE-P1-03 also needs the undefined 吉星 set and a solo scope;
  - there is no family-adjacent wording policy, as for MPC-PM-L845.

  Their union is 54 charts. It counts toward POLICY, not SAFE.
- **Child-character statements** (L602 preamble; L614, L621–L623) presuppose children, so they are fertility domain under the MPC precedent. The Tật Ách "nimble" trait (L685) is part of a health clause and cannot be separated from it.
- **Juan2 Mệnh-section lines** with parent or child outcomes (L254, L325, L361, L436) are lineage, adoption, fertility or sex-gated outcomes. They lie outside the MPC ranges and are recorded here so they are not reused.
- **The three-palace monastic rule** (DE-P1-11) gains two iztro Juan3 witnesses, L56 and L97, which R1 and BRIGHTNESS_PROFILES §5 did not list. Its class stays `HARM_BLOCKED`, as §5 ruled on the W1 lines.

## Part 2: conditional and multi-palace statements

**SAFE_TO_PREPARE (Juan2, registered).** Each is a branch-keyed or co-host clause in a section with no preamble:

| Id | Condition (operators) | Exclusion prepared (host palace) | Gain |
| --- | --- | --- | ---: |
| DE-P2-01 | Liêm Trinh in Tài Bạch, branch Dần/Thân | Đại/Tiểu Hao, Địa Kiếp, Địa Không, Thiên Không (12 hits) | 0 |
| DE-P2-02 | Phá Quân in Tài Bạch, branch Tý/Ngọ | Địa Không, Địa Kiếp (0 hits) | 12 |
| DE-P2-03 | Phá Quân in Tài Bạch, branch Thìn/Tuất | same | 28 |
| DE-P2-04 | same_palace Tài Bạch [Phá Quân, Vũ Khúc] | none: same-direction tail (6 hits) | 16 |
| DE-P2-05 | Kình Dương in Tài Bạch, branch Thìn/Tuất/Sửu/Mùi | none | 20 |
| DE-P2-06 | same_palace Điền Trạch [Thái Dương, Cự Môn], branch Dần | six adverse, fail-closed for a brightness-keyed tail (8 hits) | 0 |
| DE-P2-07 | same, branch Thân | none: same-direction tail | 0 |
| DE-P2-09 | Lộc Tồn in Điền Trạch | six adverse (35 hits) | 37 |

**Open items for the SAFE set.** None of these blocks preparation, but each is open:

- **Reciprocal entries.**
  - L638, the Vũ Khúc entry, agrees with DE-P2-04.
  - L776, the Cự Môn entry, gives the Thái Dương pair a "nothing first, property later" verdict. That partly conflicts with DE-P2-06 and is a c10 item, as #10/#11 were.
  - DE-P2-09 has an agreeing natal clause (L436) and agreeing cross-edition lines (J3 L563; W1H:63, W1E:181, W1G:222).
- **Single witness.** Like the 14 claims, each SAFE clause rests on one pinned transcription. No second committed witness exists for the Juan2 palace sections (lead DE-L1).
- **DE-P2-08 was moved to POLICY_BLOCKED.** It is Phá Quân in Điền Trạch at Tý/Ngọ, and its entry-end opposite clause needs Hóa Kỵ, a blocked `tu_hoa` operand. Its gain is 0 in any case.

**POLICY_BLOCKED and INSUFFICIENT highlights:**

- **DE-P2-20, Thiên Mã in Phu Thê with Mệnh at a tomb branch.** It is a multi-palace statement in the registered edition (J2 L516). Three more editions repeat it: WS2 rev 1963110 L60, J3 L518, and W1E:192 / W1H:87.
  - The Mệnh condition is implied: it holds on 100/100 positives.
  - It is blocked by its sex-differentiated outcome (decision 013 category), the undefined 吉/殺 sets and the `tu_hoa` Quyền/Lộc branch.
  - Gain is 30, or 8 for the Quyền+Lộc variant. It overlaps #13 on 12 charts and #14 on 14.
- **DE-P2-13, Liêm Trinh in Quan Lộc with Tử Vi meeting.** The meeting condition is structurally always true: it holds on 90/90 positives. The clause's attachment is unresolved, so the class is `INSUFFICIENT` (62 gained).
- **Membership readings for 會/相遇.** DE-P2-11, -12, -14, -16 and -21 are blocked on these. The narrow "all named stars" variants reach 0 charts for DE-P2-11, -14 and -21.
- **Juan3/W1 palace formations** (DE-P2-23 to -37) are blocked by edition registration. Several also need `tu_hoa` or 吉 sets. They carry the largest upper bounds (Quyền/Lộc in Tài Bạch or Phúc Đức: 170; Vũ Khúc or Thái Âm in Tài Bạch: 150). Their only SAFE path is a registry and binding decision for the Juan3 edition.

## Part 3: modifiers for the 14 claims

- **#8 Thiên Lương in Thiên Di (DE-P3-01).** This is a new opposite-direction exclusion from other editions: with 刑忌, the reading is only ordinary. It is attested in J3 L299 and W1D:84.
  - It hits 12/96 claim charts if 刑忌 means Kình + Hóa Kỵ, or 22/96 if it means Kình + Đà. The second reading follows the 化氣 gloss at J2 L88–L89 and WS1 L448.
  - W1H:75 places the line under Thiên Di and requires Vũ Khúc to meet. Vũ Khúc meets on 0/96 claim charts, which is a cohort artefact of the four hours.
  - It is `POLICY_BLOCKED`: applying a Juan3/W1 clause to a Juan2 claim would extend decision 018 (C-STRICT) beyond brightness.
- **#3 Phúc Đức Đồng + Lương (DE-P3-04/05).** In another edition the 8/20 hits with Kiếp/Không in the host read as born poor. That is opposite in direction, and earlier audits treated it as context only. 8/20 hits have Quyền/Lộc, which reads as glory. For #5, 6/18 hits have Quyền/Lộc, opposite to its unease reading. Both rows are `POLICY_BLOCKED` because they are cross-edition, and DE-P3-05 is also blocked by `tu_hoa`.
- **閑宮 list (DE-P3-06).** Claim hits on listed idle cells:

  | Claim | Hits |
  | --- | ---: |
  | #8 | 20/96 |
  | #9 | 14/92 |
  | #11 | 6/92 |
  | #12 | 24/88 |
  | #13 | 14/96 |
  | #14 | 14/114 |
  | #2, #6 | 0 |

  The class is `INSUFFICIENT`: no claim clause keys on 閑宮, and SA-04 is open.
- **#4 (DE-P3-03)** concerns a Mệnh pattern, and its witnesses disagree on the star pair. It is already recorded as F8 in TU_HOA_RESEARCH, and it meets 0/4 claim hits. **DE-P3-02** is an anecdote that meets 4/96.

## Leads (not evidence)

| Id | Identity | Would give |
| --- | --- | --- |
| DE-L1 | Wikisource WS2 rev 1963110, sha1 `0e567caa…b400`, fetched sha256 `1e255c6a…bb72`, 1,661 lines | A Qing witness for the SAFE Juan2 palace-section lines. Only bounded excerpts are committed, and the palace sections are not among them. Needs an owner decision-2 scope extension. Same family as J2. |
| DE-L2 | Wikisource WS3 rev 2268626, sha1 `c66d7a54…371f`, fetched sha256 `ed327a68…b03b`, 671 lines | A Qing witness for the Juan3 lines. No excerpt file exists. |
| DE-L3 | Ming print NAJ 內閣文庫 子060-0001 (IIIF) | The Ming chapters that parallel the Juan2 palace sections are untranscribed. A human-verified read would be a non-Qing witness for the SAFE set. |
| — | Unconditioned single-star openings in the eight claim-section palaces | Not enumerated here; they are a separate packet's scope. |

## Independent verification notes

- **Witness independence.** J2, J3, WS1 and WS2 are one Qing-derived family. W1 is the Ming print, but every W1 line is a single-pass AI read by the same model family. Agreement between J3 and W1 means two textual witnesses, not human verification.
- **Two evaluators.** `counts.mjs` recomputes every figure with its own evaluator (branch arithmetic over star ids) and with the production `conditionEval.js`. It requires them to agree on every evaluation; recorded run: 0 disagreements.
- **Cross-check.** The figures were first produced by a separate scratch generator that used only the production evaluator.
- **Existing guard drift.** `missing-palace-candidates-v1/counts.mjs` now skips its engine recount, because the guarded backend composite has drifted from 79 to 97 files. Its locator checks still pass. This packet records the current composite `194f5d92…c05c6f`.

## Self-check

```
node docs/knowledge/research/domain-expansion-v1/counts.mjs
node docs/knowledge/research/domain-expansion-v1/validate-domain-expansion.mjs
node --test docs/knowledge/research/domain-expansion-v1/validate-domain-expansion.test.mjs
```

Recorded run: 55 candidates, 126 locators, 97 guarded files, engine recount true, 0 evaluator disagreements, no failures. The validator also blocks any SAFE candidate that is not on the registered edition, or that uses a blocked operator or a `tu_hoa` operand.

## Evidence receipt

- **Model and setting.** Model `claude-opus-5-5` (self-reported). Worker B, in an isolated worktree on branch `claude/domain-expansion` from `origin/main` `760c76b`.
- **Inputs read** (LF sha256, 12-hex prefix):

  | sha256 | File |
  | --- | --- |
  | `aea958353e51` | missing-palace-candidates-v1/README.md |
  | `14783859db07` | missing-palace-candidates-v1/CANDIDATES.json |
  | `2c4915d8266d` | targeted-closure-v1/r1-palaces/README.md |
  | `6ea98dc8e5c7` | targeted-closure-v1/r1-palaces/CANDIDATES.json |
  | `3f111218e97e` | BRIGHTNESS_PROFILES.md |
  | `a4e07385d9bd` | claim-semantics CLAIMS_01_07.md |
  | `bc79566cac7c` | claim-semantics CLAIMS_08_14.md |
  | `3da8490860f9` | adjudication-board/DECISIONS.md |
  | `952e256eb0d6` | TIME_ANALYSIS_STATUS.md |
  | `15749672a8a7` | sources.json |
  | `3b3f4587a885` | interpretation-claims.json |
  | `28a8eedc2c7f` | CONDITIONAL_OPERATORS.md |
  | `36b4a8e51e65` | TU_HOA_RESEARCH.md |
  | `cc96f9f6dff9` | qing-excerpts/README.md |
  | `fa216b153532` | BRIGHTNESS_DECISION.md |
  | `bc353176087a` | conditionEval.js (read only) |
  | `76d734e8428b` | interpretationApplicability.mjs (read only) |

  The source files are listed with their full sha256 in `CANDIDATES.json`.
- **Time-dependent lines excluded.** The Đẩu Quân lines, and the transit lines (入限), are out of scope, because time-dependent interpretation is BLOCKED_BY_OWNER_DECISION in TIME_ANALYSIS_STATUS.
- **No network, no downloads.** No file outside this packet and the frozen-research manifest was changed.
