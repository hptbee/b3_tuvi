# Wave 3 — Track C: temporal knowledge and Source Review preparation

Agent C, Phase 1. Research-only. Nothing outside this directory was changed. No git command was run. No `expertVerified`, no golden case, no decision change.

## Checkpoint status

- **Last completed unit:** Phase 1 complete (C0–C6): temporal matrix, profiles, natal–temporal interaction, criteria reassessment, 16 candidates rescored, 5 preliminary packs, review requests, Codex proposals, self-critique.
- **Remaining work:** Phase 2 sync with A and B (see below); Lead decisions HW3-C-03 and HW3-C-08.
- **Validation status:** both JSON files parse; matrix totals match rows; all 65 wave-2 rows (C1–C40, I1–I25) are referenced and exist; 16 candidates with consistent tallies; no CRLF; UTF-8; no file named `validate*.mjs` or `*.test.mjs`. Check script kept in the scratch directory (not in the repository).
- **Evidence paths:** wave-2 packet (cited by path and line); `docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt` (IZ3, Qing family); `docs/knowledge/research/fortune/*`; read-only runtime `backend/src/time/*.js`, `backend/src/engine/tuviRules.mjs`; NAJ 冊1 frame 79 (new AI transcription here).

## Files

| File | Content |
|---|---|
| [TEMPORAL_MATRIX.json](TEMPORAL_MATRIX.json) / [.md](TEMPORAL_MATRIX.md) | 49 calculation rows, 29 interpretation rows, 14 unsupported claims; per profile and attestation; `wave2Row` links |
| [TEMPORAL_PROFILES.md](TEMPORAL_PROFILES.md) | Profiles side by side; đại hạn start analysis; 前 = forward inside 卷三; 斗君; 喪門 |
| [NATAL_TEMPORAL_INTERACTION.md](NATAL_TEMPORAL_INTERACTION.md) | 17 natal → temporal relations with operands and A/B dependencies |
| [SOURCE_REVIEW_CRITERIA_REASSESSMENT.md](SOURCE_REVIEW_CRITERIA_REASSESSMENT.md) | 10 consistency findings, rule S1–S6, proposals to the owner |
| [SOURCE_REVIEW_CANDIDATES.json](SOURCE_REVIEW_CANDIDATES.json) / [.md](SOURCE_REVIEW_CANDIDATES.md) | 16 rescored + 3 new temporal candidates; 5 preliminary packs |
| [HUMAN_REVIEW_REQUESTS.md](HUMAN_REVIEW_REQUESTS.md) | HW3-C-01..10 |
| [CODEX_PROPOSALS.md](CODEX_PROPOSALS.md) | CX3-C-01..07 |
| [SELF_CRITIQUE.md](SELF_CRITIQUE.md) | 14 attacks; 2 fixes applied |
| [w1_juan3_f79_C.txt](w1_juan3_f79_C.txt) | New single-pass AI transcription of W1 冊1 frame 79 (四飛星, 斗君, 天德/月德/解神, 飛天三殺). Not human-verified. sha256 of this file is recorded by the Lead at commit time. |

## Key findings

1. **Đại hạn start.** The 全書 rule fixes which palace the first decade covers (父母 for 陽男陰女, 兄弟 for 陰男陽女). It does not fix the age at which counting starts. Inside 卷三, 前 always means branch-forward. The only reading with any reader support is "first decade at the adjacent palace" (T1 method 2, V1, B3's fixtures analysis). Two alternative readings are recorded as hypotheses only.
2. **陰陽 basis is not predicate-affecting.** Stem and branch parity always agree in a valid pillar. The real open point is the year boundary.
3. **Ming attestation added (AI-only)** for 斗君, the 喪門 group, 天德/月德/解神 and 飛天三殺 (frame 79). It matches the Qing text. 斗君 anchor: 全書 = 流年太歲 palace; T1 = tiểu hạn palace.
4. **喪門:** direction narrowed to forward; the count (+1 or +2) stays open in the 全書.
5. **No annual or decade Tứ Hóa** in any source; wave-2 finding confirmed, nothing invented.
6. **Source Review: BLOCKED, 0/16 eligible.** Under a stricter, consistent rule 11 candidates score lower; one criterion was raised (đại hạn c3) and flagged.

## Pending sync with A/B

| Pack / item | Status | Fields awaiting input | From |
|---|---|---|---|
| SR-C-03 (Tứ Hóa 壬 天府化科) | PRELIMINARY_AWAITING_SYNC | governingText re-check of the 壬 row; `operands.府` (is 天府 the only 府 in the roster); contradictions (T1 辛 Quyền); criterion 10 score | B |
| SR-C-04 (combo_11 Thất Sát Triều Đẩu) | PRELIMINARY_AWAITING_SYNC | operands (亦要左右魁鉞昌曲 condition/grade; 身 vs 命); contradictions (仰斗 definition); reachability | A |
| SR-C-04 | PRELIMINARY_AWAITING_SYNC | requiredModifiers (旺宮 brightness); exclusions (殺 roster, B4D05) | B |
| SR-C-05 (combo_54 Phủ Tướng Triều Viên) | PRELIMINARY_AWAITING_SYNC | operands (身命, 甲); structural note 天相 = 天府+4 | A |
| SR-C-05 | PRELIMINARY_AWAITING_SYNC | requiredModifiers (本宮吉多 roster); exclusions (殺 roster) | B |
| Candidates combo_05/07/38/41/48/55/57/61 | PRELIMINARY_AWAITING_SYNC | W3-C scores on criteria 3–6 and 10 (operands, endpoints, rosters) | A, B |
| Candidates 庚, B4D03, B4D08, B10D18 | PRELIMINARY_AWAITING_SYNC | all criteria; 庚 criterion 1 lowered by rule S3 only | B |
| NC-03 (所忌訣 branch lines) | PRELIMINARY_AWAITING_SYNC | star lines (火鈴, 羊陀, 七殺) identity | B |
| NATAL_TEMPORAL_INTERACTION NT-01..16 | awaiting | 六殺/空劫 identity, 吉 roster, brightness scale, 南北斗 membership (B); rescue-star and 七殺-triad formation semantics (A) | A, B |
| TI-29 (紅鸞天喜 age bands; W1 79R c1 [喪/喜]) | for B | supporting-star verse variant | B |
| SR-C-01, SR-C-02 | PRELIMINARY_TEMPORAL_ONLY | none from A/B; need HW3-C-01/03/06 | — |

## Open questions

HW3-C-03 (which đại hạn reading to record), HW3-C-04 (喪門 count), HW3-C-05 (斗君 anchor and leap month), HW3-C-06 (童限 handover), HW3-C-08 (criteria rule and the c3 raise), HW3-C-10 (year boundary).
