# Reviewer D1-A: primary source-grounded analysis (AI, not a human review)

- Agent id: `a8687825c973c9fd4` (fresh Claude Opus subagent, read-only). Date 2026-11-09. Base `b6b31da4`.
- Input: the package and evidence only (`chinhtinh-d1/`, `chinhtinh-d1-ready/`, `M3_DECISION_CONTRACT_D1_D6.md`, `m3-domain-decisions.v1.json`, `contracts.js`, `d1Brightness.js`, `sourceBrightness/`, brightness profiles, `D_BRIGHTNESS.md`, `BRIGHTNESS_SOURCE_MATRIX.md`, editorial policy).
- Recorded below as returned (lightly formatted).

## Strongest option: D1-B

J2 clauses graded by J2's own W2 table with INF-W2-FOLD-01, plus BR-BIND/1, BR-CONTEST/1, BR-ATTRIBUTION/1.

- Only option grading a J2 clause by grades J2 itself states (policy: attribute to source; encode only what the source supports).
- Package §2: 18 hard contradictions; in 17 W2 and WQC agree against T1 (school difference, not transcription error), e.g. Thất Sát Tuất J2 入廟 vs T1 H; Thiên Cơ Sửu/Mùi J2 陷地 vs T1 Đ.
- D1-C (T1 universal) reverses J2 polarity in those cells and contradicts J2 on 280/1048 decided real leaves (§4). D1-C' (WQC) has the same defect; Sun/Moon cells INFERRED (INF-WQC-01), edition unregistered (Q-BR-03). D1-AGREE unlocks 5. D1-D needs school records that do not exist.
- The fold is required: without it D1-B decides 0/1378 seats (§3, D1-B').
- Risk: display (T1, "theo Tân Biên") differs from evaluation on ~27% of real seats; BR-ATTRIBUTION/1 must show both with sources and suppress neither (OD-INTERP-02). W2 cells are AI transcriptions of an unauthenticated edition.

## Rulings

1. **DN-COMBINED (S2): ADOPT, decisive only where both lines agree.** J2:164 (夜生陷日生廟旺) and J2:165-170 are both J2; seat-only, birth-only and half rules each drop a source line (contract lines 77-78). COMBINED is a B3 convention, not a source fact; reading 廟旺 as {廟, 旺} is an interpretation and must be stated. Requires D1 (contracts.js:96).
2. **Q-BR-01a 閑 overlay: LEAVE_UNRESOLVED.** J2 never defines its effect (contract line 158); the 13 overlay cells stay OVERLAY_PENDING_QBR01A (lines 84, 179).
3. **Cross-line contest preference: LEAVE_UNRESOLVED.** No J2 line says which line governs (e.g. Thiên Lương Thân 陷地 vs J2:341 入廟). Agreement-only is the only source-supported rule.
4. **NO_REFERENT: LEAVE_UNRESOLVED.** No seat to test; filling from T1/WQC is a forbidden crosswalk (line 19, R13 line 90).
5. **UNKNOWN_CELL: LEAVE_UNRESOLVED.** 9 cells (line 50); no fallback (line 88).
6. **利 vs 利益, WQC registration: LEAVE_UNRESOLVED.** Treating 利 as 利益 is a forbidden assumption (line 100); WQC only as attributed witness.
7. **Extending DK.D1 to P2 palace units: LEAVE_UNRESOLVED for now.** Scope/safety question; needs a separate wiring PR with pinned policy differences (line 169); tokenizer may attribute co-host grades to the host (package §7).

Statement mapping: D1 = S1 + S4; DN-COMBINED = S1 + S2, requires D1. S3 (D6) not recommended.

**D1-A VERDICT: D1-B + S1, S2, S4** (S2 only under COMBINED, decisive only where J2:164 and J2:165-170 agree; rulings 2-7 stay UNRESOLVED).
