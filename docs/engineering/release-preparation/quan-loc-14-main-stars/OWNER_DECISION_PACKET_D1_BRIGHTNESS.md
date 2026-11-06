# Owner decision packet: D-1 brightness profile, for the Quan Lộc palace

**Date:** 2026-11-06. **Status:** NO DECISION IS RECORDED HERE. This is a preparation packet by the Quan Lộc session (AI). The recommendation is an AI recommendation, not an owner decision. Nothing is adopted until the product owner records a decision through the lightweight procedure in AGENTS.md (decision record, affected pins, PR, independent check).

Base text: [OWNER_DECISION_OPTIONS.md](../../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md) section D-1. This packet adds only the Quan Lộc effect.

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
