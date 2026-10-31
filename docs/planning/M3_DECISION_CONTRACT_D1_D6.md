# M3 decision contract D-1/D-6: brightness binding and engine brightness display

| Field | Value |
| --- | --- |
| **Contract id / version** | `MDC-D1-D6/1` |
| **Status** | **RECOMMENDED_PENDING_OWNER_ADOPTION.** Nothing here is adopted. It records no owner decision, approval, reviewer or authorization. |
| Prepared by | AI domain analyst (Claude, Workstream A), from a delegated task |
| Prepared on | 2026-10-31, from `main` at `3ea8ec01` |
| Revised | 2026-10-31, applying the independent A4 domain review (M1–M3, L3, L4, L8). See the [index](M3_DECISION_CONTRACTS_INDEX.md#independent-review-a4). |
| Evaluates | [OD-D1-D6](OD_D1_D6_BRIGHTNESS_DECISION.md) §6 (proposed text); [M3 decision package §3.2, §3.10](M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md); [D1_D6_IMPLEMENTATION_SPEC](../engineering/D1_D6_IMPLEMENTATION_SPEC.md) |
| Index | [M3_DECISION_CONTRACTS_INDEX](M3_DECISION_CONTRACTS_INDEX.md) |

## 1. Recommendation

**Adopt OD-D1-D6 §6 items 1–6 (D-1, source-bound brightness) with two amendments.** D-6 (item 7) is a separate statement; this contract also recommends it.

| Item | Recommendation |
| --- | --- |
| D-1 items 1–6 | Adopt as drafted. J2 clauses are evaluated only against `w2-iztro-juan2` v1, pinned at content hash `f5bfb1c5…99555`. There is no crosswalk and no runtime fallback. UNKNOWN, 閑, no-referent and 利/利益 cells stay `UNRESOLVED`. |
| **Amendment A1: cross-line contest** | Item 3 makes a cell `CONTESTED` only when "the bound table grades it twice". Extend it: a cell is also `CONTESTED` when another J2 line may grade it differently, under an open reading of that line, even if the profile prints one grade. Known case: **天梁 申**. J2:338 grades 申 as 陷地 (申宮陷地), and the profile prints 陷地. J2:341 (子午寅申為入廟) may list 申 as 入廟, depending on the open reading of J2:341 (`M3W2A-341-READING`: SEAT_LIST against GRADE_TEMPLE). The cell stays `CONTESTED` until HWF-10 / B4D03 decides whether J2:341 is a grade statement. |
| **Amendment A2: Thái Dương** | No Thái Dương grade leaf or seat-label condition of a J2 Mệnh clause is wired under D-1 alone. Each stays `UNRESOLVED` (`DN_GRADE_OPEN`) until M3W2C-DN-GRADE is adopted. For that sub-decision, recommend **COMBINED**, defined at leaf level in §1.1. COMBINED is computable only after `day_night_birth` is adopted with the DN all-candidates-agree rule ([package §3.10](M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md)). |
| D-6 item 7 | Adopt D6-B. The 14 major-star grades are labelled "theo Tân Biên". The 8 unsourced rows show "chưa có nguồn". No runtime value changes. |
| **Attribution rule (D-1 with D-6)** | Every brightness-dependent reading names the grade it used and the source of that grade (J2, through the Toàn Thư iztro transcription `w2-iztro-juan2`). It never implies that it used the Tân Biên grade displayed on the chart. The chart displays Tân Biên (T1) grades while clause evaluation uses J2, and the two differ on at least one branch in 37 of 50 Wave 1 units (OD-D1-D6 R2). |

### 1.1 COMBINED, defined (a B3 convention, not a source fact)

Inputs for a Thái Dương grade leaf at Mệnh seat *s*:
- the **seat grade** g(s) from J2:165–170 as printed in the profile (Tý/Sửu/Hợi/Tuất 陷; Dần/Thìn/Tị/Ngọ 旺; Mão 廟; Mùi/Thân 得地; Dậu 和平);
- the **birth-time grade set** B from J2:164 (夜生陷日生廟旺): a day birth gives B = {廟, 旺}, reading the compound 廟旺 as the set of its members; a night birth gives B = {陷}.

Rule:
1. Day or night is taken from `day_night_birth` under the DN all-candidates-agree rule. If the DN candidates disagree, or the hour is unknown, the leaf is `UNRESOLVED`.
2. **Grade agreement.** If g(s) ∉ B, the leaf is `UNRESOLVED` (`DN_GRADE_DISAGREE`). So a 得地 seat (Mùi, Thân) or the 和平 seat (Dậu) is always `UNRESOLVED`, and so is a day birth at a 陷 seat or a night birth at a 旺 or 廟 seat.
3. **Leaf agreement.** Otherwise evaluate the leaf under g(s) and under every member of B. The leaf is determinate only when all these results are identical; otherwise it is `UNRESOLVED` (`DN_GRADE_DISAGREE`).

Examples:
- Day birth at Ngọ (g = 旺, B = {廟, 旺}). A 陷 leaf is `NO_MATCH` under all three grades, so it is determinate `NO_MATCH`. A 入廟 leaf (thai_duong:02a 太陽入廟形貌堂堂) is `NO_MATCH` under 旺 and `MATCH` under 廟, so it is `UNRESOLVED`.
- Night birth at Tý (g = 陷, B = {陷}). Every leaf is determinate.
- Day birth at Tý (陷 ∉ {廟, 旺}): `UNRESOLVED`.

Conventions inside this definition: reading 廟旺 as the set {廟, 旺}; requiring grade agreement as well as leaf agreement; and the DN boundary rule. A recorded, less strict alternative is leaf agreement alone (step 2 dropped). It would make some leaves determinate at 得地 and 和平 seats, for example a 陷 leaf at Mùi. This contract does not recommend it: at those seats the two lines grade the seat differently, so a determinate result would rest on B3's leaf structure, not on agreement of the source lines.

**DN boundary qualification.** The DN all-candidates-agree rule agrees over DN-A…DN-D. DN-E (sunrise to sunset) is not computable without the birthplace and is left out. Leaving it out is safe only at hours where DN-E's phase is analytically fixed (for example 子 and 午). At any other hour the day/night rule must show that DN-E cannot differ, or return `UNRESOLVED`. The day/night decision (package §3.10) settles this; COMBINED inherits it.

## 2. Source evidence (verified for this contract)

| Claim | Check | Result |
| --- | --- | --- |
| `w2-iztro-juan2` v1 content hash `f5bfb1c5202d5c0e…399555` | Recomputed with `profileContentSha256` from `backend/src/knowledge/semantics/brightnessProfiles.js` | **Match.** `approval.status` is `unapproved`, reviewers `[]`. |
| W2 cell classes: 159 DOCUMENTED, 9 UNRESOLVED, 15 閑 overlays, 0 double-graded cells | Counted from the profile JSON | **Verified.** The UNRESOLVED cells: tu_vi Tý/Mão/Dậu; thien_phu Tý/Ngọ; thien_luong Tị (`OVERLAY_ONLY`) and Hợi (`NOT_LISTED`); pha_quan Tị/Hợi. |
| Frozen wave-2 matrix SHA-256 `1b9a6511…8fca86` | File hash, and the pin in `scripts/research/frozen-research-manifest.json` | **Match** |
| J2:239 卯宮入廟，酉宮旺地 (Thiên Phủ) | J2 line text | **Verified** |
| 天梁 申: J2:338 寅宮入廟申宮陷地 against J2:341 子午寅申為入廟 | J2 line text; profile thien_luong[9] = 陷地 | **Verified.** The profile follows J2:338 only. |
| Thái Dương: J2:164 夜生陷日生廟旺 against J2:165–170 seat grades | J2 line text; the profile matches J2:165–170 (Tý/Sửu/Hợi/Tuất 陷, Dần/Thìn/Tị/Ngọ 旺, Mão 廟, Thân/Mùi 得地, Dậu 和平) | **Verified.** J2:164 is the only 夜生/日生 statement in the Mệnh section. The others, J2:604 and J2:818, are in other sections. |
| Targeted test `backend/test/brightnessSourceProfile.test.mjs` | Run alone | 24/24 pass |

**Source fact or convention.**
- Source facts: the J2 seat grades and the J2:164 sentence.
- Project conventions:
  - binding J2 clauses to the W2 profile;
  - the INF-W2-FOLD-01 fold;
  - the 閑 set rule (R12);
  - the no-referent rule (R13);
  - COMBINED for Thái Dương (§1.1), with the 廟旺 set reading and the DN boundary rule it needs.
- **Provenance limits of the profile.** The profile label reads "AI-read into the wave-2 matrix, not human-verified" (`backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json`). In `docs/knowledge/sources.json`, edition `iztro-juan2-2f00e2ab0c80` has `authenticated: false` and `originalEditionAuthenticated: false`. So "J2 seat grades" in this contract means the grades of an unauthenticated transcription as read by AI, not of an authenticated edition.
- These conventions are why the binding needs an owner statement. The binding is by edition, not checked passage by passage for stars outside the four Wave 1 stars (OD-D1-D6 R5).

## 3. Competing readings

| Option | Assessment |
| --- | --- |
| **Source-bound (D1-B, recommended with A1 and A2)** | Keeps each school's grades with its own text and needs no crosswalk. Its cost is more `UNRESOLVED` leaves. |
| One universal table (T1 or WQC; D1-C) | **Rejected.** It changes 37 of 50 Wave 1 outcomes and imposes one school's grades on another's text. No source glosses the grade vocabularies onto each other (R3). |
| School-selectable profile (D1-D) | **Rejected for now.** It needs D-3-style school records and a choice per chart. |
| No adoption (D1-A) | Fail-closed, but leaves 165 units withheld. The evidence supports more than that. |
| D-1 as drafted, without A1 | **Rejected.** The profile would decide 天梁 申 as 陷, silently choosing J2:338 over J2:341. The W2A packet already keeps 申 `CONTESTED` under SEAT_LABELS (B4D03). The six units with Thiên Lương brightness leaves (05a, 05b, 07b, 07c, 09, 13) carry the M3W2A-341-READING / HWF-10 blocker, and so does thien_luong:15; the seat-label rows 08, 10, 11 and 12 do not. Without A1, the binding would contradict that packet for any future Thiên Lương 申 leaf outside these units. |
| D-1 as drafted, without A2 | **Rejected.** J2:164 is a source statement that grades Thái Dương by birth time. Wiring seat grades alone would ignore it, which is the SEAT_TABLE_GOVERNS option. The package leaves open whether D-1 alone may wire Thái Dương (§6.2). Fail-closed answer: no. |
| DN-GRADE: SEAT_TABLE_GOVERNS / BIRTH_TIME_GOVERNS / SEAT_HALF | Each ignores a source line or needs an undefined seat set. COMBINED is recommended because it gives weight to both J2:164 and J2:165–170 and is determinate only where they agree. That is B3's argument for a B3 convention (§1.1), not a source fact. |
| "Reject source-bound because its grades differ from the displayed Tân Biên grades" | **Not a reason to reject.** The divergence is real (37 of 50 Wave 1 units), but the attribution rule (§1) handles it; binding J2 to T1 would not. [MDC-D3](M3_DECISION_CONTRACT_D3.md) §3 treats the same argument the same way. |

## 4. Runtime behaviour

**Allowed after adoption:**
- A J2 brightness leaf evaluates against the pinned W2 cell. Only DOCUMENTED cells give `MATCH` or `NO_MATCH`, and only when the cell has no pending 閑, no-referent or 利 dependency and, for a folded cell, the approval covers INF-W2-FOLD-01. 13 DOCUMENTED cells carry 閑 overlays (for example tu_vi 5/12, thien_luong 10, that_sat 5/12) and fall under R12. The 111 folded cells return `FOLD_NOT_APPROVED` unless the approval covers INF-W2-FOLD-01.
- Every brightness-dependent reading names the grade it used and its source (attribution rule, §1).
- Reasons:
  - `PROFILE_NOT_BOUND` for a clause from any other source, Tân Biên included;
  - `UNKNOWN_CELL` for an ungraded cell;
  - `OVERLAY_PENDING_QBR01A` for a 閑 seat (R12 set rule);
  - `NO_REFERENT` for a grade word with no seat in the host's own table (R13);
  - `LI_LIYI_OPEN` for 利 against 利益;
  - `CONTESTED`: the leaf result for a contested cell, including A1 cells;
  - `FOLD_NOT_APPROVED` for a folded cell outside the approval;
  - `DN_GRADE_OPEN` / `DN_GRADE_DISAGREE` for Thái Dương (A2, §1.1).
- Chart display (D-6): the 14 major-star grades are labelled "theo Tân Biên"; the 8 unsourced rows show "chưa có nguồn".

**Disallowed:**
- Any crosswalk between grade scales.
- Filling a cell from T1, WQC or the runtime table.
- Treating 落陷 as 陷, or 利 as 利益.
- Wiring Thái Dương grade leaves before DN-GRADE.
- Using the frozen Wave 1 `SEAT_LABEL_OWN_TABLE` projections (R17).
- Changing a runtime brightness value.
- A reading that shows or implies the displayed Tân Biên grade when its clause was evaluated on the J2 grade.

**UNRESOLVED handling:** every case above stays `UNRESOLVED` and never collapses to `NO_MATCH`. A negated leaf (不入廟) uses the R12 set rule. An edit to the profile hash makes the binding `UNRESOLVED` until it is pinned again.

## 5. Affected units and recalculated unlock counts

**Claims checked:**
- **D-1-tagged units: 165** (W1A 23, W1B 27, W2A 26, W2B 27, W2C 62). Reproduces the claim exactly.
- 108 units carry `D-1 (SCH.BRIGHTNESS)`. 67 carry the seat-label form `D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION)`, plus 1 with the shorter string `D-1 (seat label…)`. 23 carry bare `D-1`. Units with more than one form are counted once.
- **Unlockable on D-1 alone, package rule: 20.** Reproduced:
  - pha_quan:08, 19, 24b; vu_khuc:03b, 06a, 07a;
  - cu_mon:10, 12, 16, 22;
  - thien_co:10;
  - liem_trinh:07, 21; that_sat:17a;
  - thai_duong:17;
  - thai_am:06b, 08;
  - tham_lang:05b, 10, 17.

**Under this contract (A2), the count is 19.** `thai_duong:17` (J2:169 戌宮陷反背孤寡) is a seat-label condition at a Thái Dương seat, so DN-GRADE also gates it. All 25 Thái Dương D-1 units wait for DN-GRADE:
thai_duong 02a, 06a, 06b, 06c, 07a, 07b, 07c, 07d, 08a, 08b, 08c, 08d, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 22a, 23a, 23b.

**Partial determinacy:**
- Of the 19, six Wave 1 units are fully determinate per [D-1 spec §9](../engineering/D1_D6_IMPLEMENTATION_SPEC.md): pha_quan:19, vu_khuc:03b, 07a, cu_mon:10, 12, 16.
- pha_quan:08, 24b, vu_khuc:06a and cu_mon:22 have Q-BR-01 reader dependencies.
- thien_co:10, that_sat:17a, thai_am:06b, tham_lang:05b and tham_lang:17 contain 閑 seats.
- So "unlock" means the tag is lifted. These units stay `UNRESOLVED` on some charts.

**Joint counts with A2 applied** (tag-level; D-8 is assumed resolved for both registry and packet-local rulings, as in the package):

| Resolved together | Package | With A2 |
| --- | ---: | ---: |
| D-1 | 20 | 19 |
| D-1 + D-3 | 22 | 21 |
| D-1 + D-8 | 87 | 83 |
| D-1 + D-3 + D-8 | 122 | 114 |
| D-1 + D-3 + D-8 + D-8a | 165 | 152 |
| … + day/night (DN-GRADE COMBINED + `day_night_birth`) | 170 | 170 |

If D-8 covers the registry only ([MDC-D8](M3_DECISION_CONTRACT_D8.md)), D-1 + D-8 gives 35 and D-1 + D-3 + D-8 gives 44 (34 and 43 if PVE is not adopted).

**All 165 D-1-tagged units:**
- **W1A (23):** pha_quan 08, 09, 10b, 11, 13, 15, 16, 17, 18, 19, 21c, 24b; vu_khuc 03b, 06a, 06b, 07a, 07b, 08, 09, 10, 11, 12, 13.
- **W1B (27):** cu_mon 02a, 02b, 02c, 08a, 08b, 09, 10, 11, 12, 13, 14, 15, 16, 17, 19, 21a, 21b, 21c, 22; thien_tuong 05a, 06, 07, 08, 09, 10, 11, 12.
- **W2A (26):** thien_co 02a, 02b, 03b, 05, 07, 08, 09, 10, 11, 12, 13, 14a, 14b, 15; thien_luong 05a, 05b, 07b, 07c, 08, 09, 10, 11, 12, 13, 14b, 16.
- **W2B (27):** liem_trinh 03a, 03b, 07, 14c, 16, 17, 18, 19, 20, 21, 22, 23, 26a, 26b; that_sat 03a, 03b, 08b, 09a, 09b, 10, 11, 12, 13, 14, 15, 17a, 17b.
- **W2C (62):** thai_duong (the 25 above); thai_am 03b, 03c, 04, 06b, 07, 08, 09, 10a, 10b, 11a, 11b, 12, 14a, 14b, 15b, 16; tham_lang 02a, 02b, 02c, 03, 04a, 04b, 04c, 05b, 05c, 06, 07, 08a, 08b, 09, 10, 11, 12, 15a, 15b, 16b, 17.

**Affected predicates:**
- The brightness leaf (`brightness` on the host).
- Seat-label conditions (`SCH.BRIGHTNESS/GRADE_AS_CONDITION`).
- In future, `brightness_any_palace` / `brightness_at_star`. These are not covered here (AM-BRIGHTNESS-LOCATION).

## 6. Disputes kept open and visible

- **閑 (Q-BR-01 A).** Its meaning needs a human reader.
- **Referents of 陷 where the host's own table has no 陷 seat (Q-BR-01 B).** Affects 七殺 and 武曲, plus a new group for 巨門 / 天府 / 紫微.
- **利 against 利益.**
- **天梁 申 (B4D03 / HWF-10; A1).** J2:338 grades 申 as 陷地; J2:341 may list 申 as 入廟, depending on the open reading of J2:341 (SEAT_LIST / GRADE_TEMPLE). It stays `CONTESTED` in the chart reading, with a label that names one source and two lines, for example "hai câu trong cùng nguồn (J2:338, J2:341) có thể ghi khác nhau".
- **DN-GRADE (A2).** J2:164 and J2:165–170 grade Thái Dương on different bases. COMBINED (§1.1) keeps both visible.
- **Tradition differences.** The 13 tradition-difference cells and the 7 `INSUFFICIENT_EVIDENCE` cells (HWF-05).

## 7. Backward compatibility and migration

| Area | Effect |
| --- | --- |
| D-1 adoption | Changes no chart output. Interpretation output changes only after a separate wiring PR by the P2 runtime owner, which must pin the new literal policy differences. Wave 1 and Wave 2 `SCH.BRIGHTNESS` alternatives stay research projections. |
| `chartRef.brightnessProfile` | Stays `null`. The profile follows the clause, not the chart (R16). |
| D-6 | A visible display change. The current values are kept; only the label and the hidden rows change. |

## 8. Test requirements

1. Profile hash pin. Mutating the hash makes the binding `UNRESOLVED`.
2. One fixture each for:
   - a DOCUMENTED match;
   - an UNKNOWN cell;
   - a 閑 seat under the R12 set rule, including a negated leaf;
   - a no-referent 陷 leaf for 七殺 / 武曲 / 巨門;
   - 利 against 利益;
   - a synthetic double-graded cell giving `CONTESTED`.
3. **A1:** a Thiên Lương 申 leaf returns `CONTESTED` / `UNRESOLVED`, never `MATCH` or `NO_MATCH` on 陷.
4. **A2:** every Thái Dương grade or seat-label leaf returns `UNRESOLVED` (`DN_GRADE_OPEN`) until DN-GRADE is wired. After COMBINED (§1.1) is wired:
   - day birth at Ngọ (seat 旺), leaf 陷: `NO_MATCH`;
   - day birth at Ngọ (seat 旺), leaf 入廟 (thai_duong:02a): `UNRESOLVED`;
   - night birth at Tý (seat 陷), leaf 陷: `MATCH`;
   - day birth at Tý (seat 陷), any leaf: `UNRESOLVED`;
   - day or night birth at Mùi, Thân (得地) or Dậu (和平), any leaf: `UNRESOLVED`;
   - an unknown hour, or DN candidates that disagree: `UNRESOLVED`.
5. No-crosswalk guard: a T1 clause returns `PROFILE_NOT_BOUND`.
6. **Attribution:** on a chart where the T1 grade and the W2 grade differ at the Mệnh seat, a brightness-dependent reading names the J2 grade and its source, and does not show or imply the displayed T1 grade.
7. Folded and 閑 cells: a folded cell without INF-W2-FOLD-01 approval returns `FOLD_NOT_APPROVED`; a DOCUMENTED cell with a 閑 overlay follows R12.
8. Display (D-6): the 8 unsourced rows show "chưa có nguồn", and the 14 values are byte-identical to `starStatus.json`.

## 9. Adoption prerequisites

1. **Owner records the adoption.** The owner records the §6 text of OD-D1-D6 with A1 and A2 in a record that names itself as the adoption.
2. **Reviewers (R6).** The `w2-iztro-juan2` approval validator requires at least two distinct reviewers, `decisionRef: Q-BR-04`, the version, the hash and coverage of INF-W2-FOLD-01.
   - The owner names reviewers who actually reviewed the table.
   - Whether a registered AI reviewer may count toward R6 is the owner's call. This contract presumes neither.
   - No agent may create the approval record.
3. **Wiring.** A separate wiring PR by the `interpretationV3` runtime owner. This contract changes no file under `backend/src/knowledge/semantics/interpretationV3/`.
4. **Cross-line scan for A1.** A J2 scan for other verse-against-table grade conflicts, such as J2:341 against J2:338. Only one is known, so others are unverified.

## 10. Adversarial self-review

| Attack | Result |
| --- | --- |
| "A1 invents a contest: J2:341 is a verse (賦) that may list approximate seats, not a grade table." | **Partly holds.** That is exactly the SEAT_LIST reading. But no source tells verse and table apart for grading. Treating J2:341 as non-grading would itself be a choice between two J2 lines. Fail-closed `CONTESTED` keeps both visible. A1 stands. |
| "COMBINED is underspecified; an implementer could pick the seat grade." | **Accepted and fixed.** §1.1 defines it at leaf level, with grade agreement and leaf agreement, and names the conventions inside it. |
| "A2 over-blocks: J2:164 may describe temperament, not grade." | **Rejected.** The sentence reads 夜生陷日生廟旺, which uses grade words (陷, 廟旺). It sits in the same paragraph as 第一廟所. Reading it as non-grading would be the SEAT_TABLE_GOVERNS choice made silently. A2 costs one tag unlock (thai_duong:17). |
| "Source-bound brightness binds by edition, not by passage, for 9 of 13 stars." | **Holds.** OD-D1-D6 R5 records it as a known limit. Mitigation: the binding is pinned to the edition id and line-hashed units. It is disclosed in the adoption text. |
| "Picking source-bound to unlock units." | **Checked.** The universal-table option would make more leaves determinate than source-bound, yet it is rejected. So the choice is not driven by unlock count. |
| "The 20 → 19 reduction understates or overstates." | **Recounted.** Only thai_duong:17 among the 20 is a Thái Dương unit. |
