# Wave 3 — Track C: temporal knowledge and Source Review preparation

Agent C. Research only. Nothing outside this directory was changed. No `expertVerified`, no golden case, no decision change. Phase 2 ran no git command. (Phase 1 ended with one read-only `git status`, disclosed to the Lead.)

## Checkpoint status

- **Last completed unit:** Checkpoint 4 audit fixes (T1 斗君 split into three profiles; example reachability checked for all 48 examples; combo_57 criterion 3 reverted; see SELF_CRITIQUE). Before that, Phase 2 / Checkpoint 3. Critic findings applied (MAJOR 1–4 accepted; MAJOR 2 partly rejected for combo_38 c4; MINOR 5 partly rejected; see SELF_CRITIQUE). A/B evidence integrated. All packs finalised. Agent A's two open dependencies answered.
- **Remaining work:** none for Track C without human input. Open decisions: HW3-C-01..12.
- **Validation status:** both JSON files parse; matrix totals equal row counts; all 65 wave-2 rows (C1–C40, I1–I25) referenced; 16 + 3 candidates with consistent tallies; UTF-8, LF; no file named `validate*.mjs` or `*.test.mjs`. The check script is in the scratch directory.
- **Evidence paths:** wave-2 packet; IZ3 = `juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt`; `fortune/*`; read-only `backend/src/time/*.js`, `backend/src/engine/tuviRules.mjs`; W1 冊1 frame 79 (AI transcription here); `../formation/` (A, 9c3200a); `../supporting/` (B, 45e8659).

## Files

| File | Content |
|---|---|
| [TEMPORAL_MATRIX.json](TEMPORAL_MATRIX.json) / [.md](TEMPORAL_MATRIX.md) | 52 calculation rows, 32 interpretation rows, 16 unsupported claims |
| [TEMPORAL_PROFILES.md](TEMPORAL_PROFILES.md) | Profiles; đại hạn start; 前 in 卷三; three 斗君/lưu nguyệt anchors; 喪門 (direction IH only); §8 day/night and limit-scoped clauses |
| [NATAL_TEMPORAL_INTERACTION.md](NATAL_TEMPORAL_INTERACTION.md) | 19 relations; §5 limit-scoped formation clauses |
| [SOURCE_REVIEW_CRITERIA_REASSESSMENT.md](SOURCE_REVIEW_CRITERIA_REASSESSMENT.md) | Consistency findings, rule S1–S6, §6 Phase 2 application |
| [SOURCE_REVIEW_CANDIDATES.json](SOURCE_REVIEW_CANDIDATES.json) / [.md](SOURCE_REVIEW_CANDIDATES.md) | 16 + 3 candidates (wave 2 / Phase 1 / final), ranking, 8 packs (48 proposed examples: 18 positive, 12 negative, 18 boundary, each with a reachability check), all BLOCKED |
| [HUMAN_REVIEW_REQUESTS.md](HUMAN_REVIEW_REQUESTS.md) | HW3-C-01..12 |
| [CODEX_PROPOSALS.md](CODEX_PROPOSALS.md) | CX3-C-01..07 |
| [SELF_CRITIQUE.md](SELF_CRITIQUE.md) | Phase 1 pass + Phase 2 response to the critic |
| [w1_juan3_f79_C.txt](w1_juan3_f79_C.txt) | AI transcription of W1 冊1 frame 79; HUMAN_VERIFICATION_REQUIRED |

## Counts

- Calculation rows by attestation: Ming AI only 9, Qing only 8, Ming AI + Qing 8, T1 13, V1 1, software 7, interpretive hypothesis 2, no source 4.
- Interpretation rows: Ming AI + Qing 15, Qing 9, T1 6, Ming AI 1, IH 1.
- Source Review: 0 of 16 eligible (0 of 3 new). No criterion is MET anywhere. Shortlist (share of NOT_MET ≤ 3/8 outside criteria 7 and 9): 壬 0/5/2/3, combo_41 0/5/5/0, combo_07 0/5/5/0, combo_57 0/5/5/0, NC-01 0/5/5/0.

## Key findings

1. The 全書 đại hạn rule names the first-decade palace (父母 / 兄弟); it gives no start age. Reading A (first decade at the adjacent palace) is the only reading with human-reader support (T1 method 2, V1).
2. Stem vs branch parity cannot change 陰陽 within a pillar, but the year boundary can, so the operand stays open.
3. No witness defines day/night birth hours (TC-51). 歲限 is undefined (TC-50).
4. Limit-scoped formation clauses test the natal stars of the palace the pointer occupies; the pointer is profile-specific, and the 全書 profile alone assigns no year (TI-32, NATAL §5).
5. No annual or decade Tứ Hóa in any source (B agrees: iztro only; 流祿/羊/陀 is a 祿存 transform).

## Pending sync with A/B

All items from Phase 1 have been resolved or explicitly left open.

| Item | Result |
|---|---|
| SR-C-03 壬 | Synced with B: both 全書 editions read 府; 府 = 天府 by inference; 4 of 40 cells differ across profiles. BLOCKED on c7, c9. |
| SR-C-04 combo_11 | Synced with A/B: anchor THAN_OR_MENH, 亦要 open, generic 殺 open (A item 1). BLOCKED; not shortlisted. |
| SR-C-05 combo_54 | Synced: Mệnh = 天府 + 8 (A), 甲 grade per A but unstated in source, generic 殺 open. BLOCKED; not shortlisted. |
| SR-C-06 combo_57, SR-C-07 combo_07, SR-C-08 combo_41 | New packs using A's specs and B's rosters. BLOCKED. |
| Brightness B4D03/B4D08/B10D18 | B gives no grade-scale definition and no disposition change: still open. |
| 庚 | B: OPEN pending HW-01. Still open. |
| 南北斗 membership | B lists per-star labels from W1-K (AI); no timing rule for dual-membership stars: still open. |
| 紅鸞 [喪/喜] at W1 79R c1 | Not covered by B (B treats frame 79 as untranscribed): still open, in HW3-C-02. |
| A's day/night and limit-scope questions | Answered (TC-51, TI-32, NATAL §5); unresolved parts in HW3-C-11/12. |
