# Handoff to Codex: AI adjudication board v1 and the provisional profile

This is the repository artifact; delivery to another session is not assumed. It is written so the decisions can be challenged **without trusting Claude's expected values**: rebuild every predicate yourself from the source text and the chart, then compare.

## What to challenge

- **Decision record:** [DECISIONS.json](DECISIONS.json) (20 decisions, ids `B3-ADJ-v1-001` to `-020`) and [DECISIONS.md](DECISIONS.md).
- **Evidence:** the per-member assessments in `round1/` (A, B, C) and `round2/` (F safety, G adversarial).
- **Disagreements:** recorded per decision in the `boardPositions`, `dissent` and `round2` fields.
- **Provisional predicates:** `backend/src/knowledge/semantics/profiles/b3-provisional-editorial.v1.json`. There is one entry per implemented decision: 001, 003, 004, 005, 006+007 and 020. Each can be toggled.
- **Evaluator:** `backend/src/knowledge/semantics/provisionalProfile.js`, gate `internal-provisional-profile/v1`. It is off by default, imported by no production module, and returns a separate deep-frozen record.

## Expected cohort deltas (fixed 1,152-chart cohort)

| Claim | Default | Provisional | Decision |
| --- | ---: | ---: | --- |
| #1 | 2 | 0 | 020 (wording quarantine; safety, not semantics) |
| #2 | 22 | 28 | 001 (空劫 = Địa Không + Địa Kiếp, host palace, every co-host) |
| #9 | 92 | 74 | 003 (the Thiên Cơ co-host clause withholds the note) |
| #12 | 88 | 45 | 004 (six sát in the host palace) |
| #13 | 96 | 56 | 005 (six sát in the host palace) |
| #14 | 114 | 56 | 006 + 007 (six sát in the host palace, or Vũ Khúc co-host; the Liêm clause is not evaluated) |
| Others (8 claims) | unchanged | unchanged | none |
| Charts with any claim / hits | 647 / 770 | 532 / 615 | |

Six charts are gained (all #2) and 161 are lost. Default eligibility and public output are byte-identical to `main`.

## Independent oracle suggestions

- **"Six sát":** use the engine's own placements of Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không and Địa Kiếp in the claim's host palace. Do **not** include Thiên Không.
- **#9:** Thiên Cơ in the Nô Bộc palace together with Thiên Lương.
- **#14 Vũ Khúc:** Vũ Khúc in the Phu Thê palace together with Thiên Tướng.
- **Witnesses:** the synthetic positive and negative charts are the tuple ids in `docs/engineering/semantic-engine/provisional-profile-report.json` (gained and lost lists per decision). Re-cast them and recompute.

## Reproduction

```
cd backend
node --test test/provisionalProfile.test.mjs
node scripts/provisionalProfileReport.mjs --check
node scripts/semanticDiagnosticsReport.mjs --check
node scripts/shadowParityReport.mjs --check
node test/fixtures/semanticShadowFindings.mjs
node scripts/interpretationApplicability.mjs | sha256sum
```

The fixture command is your SHADOW-D01/D02/D03 reproducer; it now exits 0. The applicability hash must start `f6ba17c8`.

## Unresolved assumptions you may want to attack

- **B3-ADJ-v1-006:** the named reversal is the Liêm-only tail reading, which W1 is unpunctuated enough to allow (114 → 111, or 83 together with 007).
- **B3-ADJ-v1-016:** the host palace is only a *sufficient* gate. Host plus opposite palace is unresolved, and would give #12 22, #13 34, #14 30.
- **B3-ADJ-v1-001:** rests on the hour-placement rule matching the engine's Địa Không and Địa Kiếp (`tuviRules.mjs:163-164`).
- **Model diversity:** all board members are Claude models (Opus and Sonnet). Independent model families were not available.
- **Residual LOW engineering gap:** a getter on a `brightness_in` leaf is still read; `semanticHardening.test.mjs` pins that behaviour. It is outside the profile/approval scope.
