# Reviewer D1-B: independent adversarial review (AI, not a human review)

- Agent id: `a25a980a4da3ea07d` (fresh Claude Opus subagent, separate from D1-A, read-only). Date 2026-11-09. Base `b6b31da4`.
- Input: the package and evidence only (same set as D1-A; it did not see D1-A's report). It ran `simulate-d1b.mjs --check`: `{"pass":1,"fail":29,"sha256":"752e73…"}`.
- Recorded below as returned (lightly formatted).

**Verdict: accept D1-B, no blocking defects.** Safe, but alone it releases almost nothing (1/30 cells grade-decidable, 0 releases).

## a. W2 faithfulness
All 14 W2 rows compared with `derived-juan2.txt` seat lines; no mis-transcription found: 紫微 J2:129,131-134 (子 J2:128, 卯酉 J2:130 unmarked); 天機 J2:148-153; 太陽 J2:165-170; 武曲 J2:184-189; 天同 J2:202-207; 廉貞 J2:220-225; 天府 J2:239-243; 太陰 J2:255-258; 貪狼 J2:273-278; 巨門 J2:294-299; 天相 J2:314-319; 天梁 J2:334-338; 七殺 J2:350-355; 破軍 J2:369-374 (巳亥 unmarked). Open caveats: AI-read, not human-verified; edition not authenticated.

## b. INF-W2-FOLD-01
All four steps polarity-safe: 入廟→廟; 旺地/旺宮→旺 (旺宮 only 巨門 巳亥, J2:297); 陷地/陷宮→陷; 和平→平和 (the prose 若然入廟可和平 J2:302 is never read; matching is by cell identity). 不得地 is not folded and longest-match prevents reading it as 得地. Fold stays gated by `covers` plus `foldDependency`.

## c. BR_CONTEST completeness
Complete: 天梁 申 (J2:338 vs J2:341); 太陰 酉戌亥 (J2:258 vs J2:260); 貪狼 辰戌丑未 (table vs J2:282). Other grade words agree with the table (J2:341 子午寅, J2:377, J2:201); J2:164 handled by DN; J2:302/343/359 carry no seat grade.

## d. Runtime safety (`d1Brightness.js`)
- T1 cannot leak: `star.brightness` is read only in `attributionOf().displayedGrade`.
- A contested cell cannot decide when candidates disagree (CONTESTED unless every normalised candidate gives the same leaf result).
- Fold-less approval cannot decide (approval digest APPROVAL_STALE, recomputed pin, fold refusal).
- Non-blocking: approval is excluded from the content hash; digest binding rests on `approval.contentSha256` (disclose).

## e. Rulings
- DN-COMBINED (S2): **ADOPT** (J2:164 + J2:165-170; decides only at 子/午 hours and only when seat grade and birth time agree; other hours DN_BOUNDARY_OPEN).
- Q-BR-01a 閑: **LEAVE_UNRESOLVED** (never glossed as a grade; J2:359 落閑宮 is prose).
- Cross-line contest preference: **LEAVE_UNRESOLVED** (no J2 text ranks the lines).
- NO_REFERENT: **ADOPT as UNRESOLVED** (keep R13, never borrow another table).
- UNKNOWN_CELL: **ADOPT as UNRESOLVED** (9 unmarked cells, no fill).
- 利/利益: **LEAVE_UNRESOLVED** (J2 uses both, never glosses).
- WQC: **LEAVE_UNRESOLVED** (Q-BR-03, INF-WQC-01).
- DK.D1 extension to P2 palace units: **LEAVE_UNRESOLVED** (`evaluateSeatLabel` hard-codes `menh`; needs code and per-palace simulation first).

**D1-B VERDICT: accept D1-B; statements S1, S4 (D1) and S1+S2 (DN-COMBINED); NO_REFERENT→UNRESOLVED, UNKNOWN_CELL→UNRESOLVED; must-stay-UNRESOLVED: Q-BR-01a 閑, cross-line preference, 利/利益, WQC, P2 extension; blocking defects: none.**
