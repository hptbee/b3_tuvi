# Owner decision packet: D-1 brightness profile, for the Quan Lộc palace

**Date:** 2026-11-06. **Status:** NO DECISION IS RECORDED HERE. This is a preparation packet by the Quan Lộc session (AI). The recommendation is an AI recommendation, not an owner decision. Nothing is adopted until the product owner records a decision through the lightweight procedure in AGENTS.md (decision record, affected pins, PR, independent check).

Base text: [OWNER_DECISION_OPTIONS.md](../../../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md) section D-1. This packet adds only the Quan Lộc effect.

## 1. What D-1 decides

Several Quan Lộc clauses are keyed to a seat grade (入廟, 陷, 旺, 不得地). Today no profile is active, so every such leaf is UNRESOLVED (fail-closed). Evidence:

- The runtime grades equal Tân Biên (T1) in 168/168 main-star cells, with 16 hard polarity conflicts against the Qing 7-grade chart (WQC).
- J2 (the source of our Quan Lộc text) states some seat grades inside its own entries, e.g. J2:239.

## 2. Options (from OWNER_DECISION_OPTIONS.md)

| Option | What it does | Effect on Quan Lộc |
| --- | --- | --- |
| D1-A | No profile (current) | No grade-keyed Quan Lộc leaf can resolve. Everything blocked on R-GRADE stays blocked. |
| **D1-B** (AI recommendation) | Same-profile binding: a J2 clause is checked only against grades J2 itself states; T1 clauses use T1; no crosswalk. Cells J2 does not grade stay UNRESOLVED. | Clears R-GRADE only where J2 states the grade of the cell in question. Partial by design. |
| D1-C | One table (T1 or WQC) for every clause | Clears every leaf mechanically, but forces one school's grades onto another's text. This is the known source of polarity errors (16 conflicts). |
| D1-D | School-selectable profile | Needs school records (D-3 style) and a per-chart choice. Largest scope. |

## 3. Quan Lộc units that depend on D-1

D-1 is necessary but not sufficient for most. Column "also needs" lists the other open decisions from PROGRESS_MATRIX.md.

| Unit / star | Grade-keyed clause blocking it | Also needs |
| --- | --- | --- |
| `P2:that_sat:quan_loc:2` (r2) | Liêm Trinh opening 廉貞入廟…不耐久 (J2:744), a grade leaf under R-GRADE/DSP-54 | Nothing else known after review. This is the closest unit to release. |
| `P2:liem_trinh:quan_loc:2` | Pair-atomic with that_sat:2; reviewers disagree on the J2:744 opening | Fresh review after D-1 |
| `P2:thai_duong:quan_loc:1` | Thái Âm 陷 clause J2:746 (and 陷宮胥更論 J2:743) | CO-1 (D-8) |
| `P2:thai_am:quan_loc:1` | 陷 clauses J2:746 and J2:743 | CO-1 (D-8) |
| Thiên Lương (J2:752) | Co-host clauses: Đồng 陷宮胥更論, Cơ 陷宮退官失職; whether 廟午 is a grade or a branch condition | D-8/D-8a (EX-1), DSP-48 for the Đồng pair |
| Thiên Đồng (J2:743) | 巨門同先小後大 tail 陷宮胥更論 (T1 hãm vs W2/WQC 不得地) | D-8/D-8a, DSP-48 |
| Thiên Phủ (J2:745) | Every clause is 入廟-keyed or meets a co-host grade clause | D-8/D-8a, CO-1, DSP-34, DSP-12 |
| Thất Sát #1, Liêm Trinh #1, Cự Môn 太陽同有進退 | Grade-keyed counter-arms | D-8/D-8a, CO-1 |

Unchanged by D-1: Tử Vi, Thiên Cơ, Tham Lang and Phá Quân #3 are blocked mainly by other items (Phá Quân #3 by R2 紫微會三方).

## 4. What I have NOT checked

- I have not run any unit under D1-B. Whether J2 states the Liêm Trinh seat grades needed for J2:744 is not verified. If it does not, D1-B leaves `that_sat:2` UNRESOLVED and only D1-C or D1-D would clear it.
- The consequence of each option for the already released Thiên Tướng `:5` has not been re-evaluated. D1-C could change what it shows on some charts.
- No test or witness was produced for any profile. There is no profile mechanism activation to test; the mechanism exists with `NONE` active (H-P2-2).

## 5. Recommendation (AI, not a decision)

D1-B. It is the only option that does not impose one school's grades on another school's text, and it matches the fail-closed policy. Cost: it will unblock fewer Quan Lộc units than D1-C. Before the owner decides, the cheap and useful step is a read-only audit of which Quan Lộc grade leaves have a J2-stated grade for each of the 12 branches. I can run that audit next; it changes no file other than a report.

## 6. Steps after a decision

1. Owner records the choice (D-1 option, and the separate D-3 Hóa Kỵ position if the unit needs it).
2. Activate the profile through the existing mechanism, in its own PR.
3. Re-encode only the affected Quan Lộc units, with real engine witnesses (positive, negative, UNKNOWN).
4. Fresh independent review of each unit (two independent reviewers for pair units), then registered approval and release only if the gates pass.

## 7. Audit result (2026-11-06, read-only)

Method: read the committed profile files in `backend/src/data/brightness-profiles/` (`w2-iztro-juan2.v1.json` = J2's own grades; `rt-engine-convention` = T1; `wqc-qing-ws2`). Branch index 1..12 = Tý..Hợi (Liêm Trinh 入廟 at 3 and 9 = Dần and Thân, 陷 at 6 and 12 = Tị and Hợi, which fits). No code was run against a chart; this is a table reading only.

**Liêm Trinh (the blocker of `that_sat:quan_loc:2`).** Liêm–Thất Sát can only share a palace at Sửu (2) or Mùi (8). In every profile:

| Profile | Liêm Trinh at Sửu | at Mùi | Opening 廉貞入廟 (J2:744) |
| --- | --- | --- | --- |
| W2 / J2 (D1-B) | 利 | 利 | **UNRESOLVED** (`LI_LIYI_OPEN`: 利 is not resolved against 利益; the D-1 adoption draft keeps 利 cells UNRESOLVED) |
| T1 runtime (D1-C) | Đ (đắc) | Đ | NO_MATCH, so the opening does not fire and the unit can resolve |
| WQC | 利益 | 利益 | Same open 利益 question |

**Consequence: D1-B does not unblock `that_sat:quan_loc:2` or `liem_trinh:quan_loc:2`.** Both stay UNRESOLVED on every Liêm–Sát chart. Only D1-C (T1) would, and that is the option the AI recommendation rejects. A different route is a separate owner ruling on the reading of 利 (the `LI_LIYI_OPEN` item), which the D-1 draft leaves open.

**Thái Âm (`thai_duong:1`, `thai_am:1`).** Thái Dương–Thái Âm sits at Sửu or Mùi. W2 gives Thái Âm 入 at Sửu (the 陷 clause is NO_MATCH, resolved) and 利 at Mùi (UNRESOLVED). So D1-B resolves the Sửu half only; these units still need CO-1.

**Cells that D1-B leaves UNRESOLVED by themselves** (W2 UNRESOLVED / 閑 overlay), relevant to Quan Lộc hosts: Thiên Phủ at Tý and Ngọ; Thiên Lương at Tị and Hợi; Phá Quân at Tị and Hợi; Tử Vi at Tý, Mão and Dậu; plus every 利 cell and every 閑 overlay cell. 利 occurs for Liêm Trinh at 2, 5, 8, 11, Thiên Đồng at 3, Thiên Cơ at 5 and 11, Vũ Khúc at 4 and 10, Tham Lang at 4 and 10.

## 8. Correction: main has moved (checked 2026-11-06, local `origin/main` 5c30b488; a fetch failed offline)

- This branch is 28 commits behind `origin/main`. Sections 3 and the matrix still say D-8a is open. On main, the owner adopted **D-8a (M3-DFR-D8A/1, statements S1 and S2)** on 2026-11-05 (`docs/planning/adoption/M3-D8A.adoption.json`). I have not read S1/S2 or re-evaluated any Quan Lộc unit under it; treat every "needs D-8a" cell in this packet and the matrix as stale until that is done.
- D-1 itself is still only a proposal (`M3-D1-D6.adoption.proposed.json`, status not adopted; the draft recommends the W2 same-profile binding, i.e. D1-B in this packet, with the reviewer prerequisite R6 for the W2 profile approval).
- D-8 (CO-1/EX-1) and D-3 are still `PROPOSED_NOT_ADOPTED` in the files I saw.

## 9. Re-evaluation after merging main (2026-11-06)

- Merged `origin/main` (5c30b488) into this branch. Conflicts were in the release artifact and three fixtures; the artifact was regenerated with `buildV3Release.mjs --write`.
- **What D-8a is.** `MDC-D8A/1` is the SCOPE-1 decision (does an opening clause apply when another main star co-hosts the palace). Adopted statements S1 and S2: on a solo-host chart SCOPE-1 is non-decisive; on a co-hosted chart it stays UNRESOLVED.
- **Effect on Quan Lộc.** The matrix and this packet used "D-8/D-8a" for the EX-1 tail attachment and CO-1, which belong to D-8 (not adopted), not to D-8a. The Quan Lộc P2 units are already co-host clauses, so SCOPE-1 does not unblock them. I found no Quan Lộc unit whose remaining blocker is D-8a alone. The "D-8a" wording in the matrix is a mislabel for D-8 (EX-1/CO-1) and should be read that way.
- **Consequence of the merge.** Main released `M3:menh:thien_dong:04a`. My `V3_PUBLIC_RIGHTS_WORDING` gate withholds it again because its public text states the rights status (OD-REL-03). Released count on this branch is therefore 29, not main's 30, until 04a's wording is fixed by the Mệnh session. The owner should decide before merge whether to keep the gate (recommended) or fix 04a first.
