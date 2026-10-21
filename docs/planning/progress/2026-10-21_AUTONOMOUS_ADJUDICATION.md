# Progress report: Autonomous domain adjudication, semantic hardening and internal claim refinement (2026-10-21)

**Base:** `main` at `fc7278b`. This work is in a Draft PR from `claude/autonomous-adjudication` and is not on `main` until merged.

Nothing here is a human, expert or owner approval, a legal or copyright clearance, or a publication. All 14 claims stay withheld. `RECORD_GRANTS`, approved wording, Tứ Hóa and the calendar are unchanged. Default eligibility and public output are byte-identical (applicability hash f6ba17c8…).

(Note: the two earlier reports dated `2026-10-22` in this folder were misdated; their work was done on 2026-10-21.)

## Before → after

| Measure | Before | After |
| --- | --- | --- |
| Default: claims / charts with a claim / hits | 14 / 647 / 770 | Unchanged |
| Opt-in provisional profile: charts with a claim / hits | n/a | 532 / 615 (6 gained, 161 lost) |
| Disputed questions with a recorded AI-board decision | 0 of 26 open | 20 decisions: 12 PROVISIONAL, 4 ABSTAIN, 3 REJECT, 1 KEEP. Owner decisions are still open. |
| Codex defects SHADOW-D01, D02, D03 | FAIL | Fixed; the reproducer exits 0 |
| Recorded human or owner approvals | 0 | 0 |

## Per-claim provisional deltas

| Claim | Default → provisional | Reason |
| --- | --- | --- |
| #1 | 2 → 0 | Safety quarantine of the wording |
| #2 | 22 → 28 | 空劫 includes Địa Không + Địa Kiếp |
| #9 | 92 → 74 | The Thiên Cơ co-host clause withholds the note |
| #12 | 88 → 45 | Host-palace sát tail |
| #13 | 96 → 56 | Host-palace sát tail |
| #14 | 114 → 56 | Host-palace sát tail, or Vũ Khúc co-host |

Abstained:
- #7, the adverse tail;
- #14, the referent of 入廟;
- #1, the Sát star set and zone;
- Q-BR-02, registering the runtime table as Tân Biên.

Rejected:
- the owner-sex gate (owner-reserved);
- harm notes;
- a single global R-CO rule.

## Domains

| Domain | Status |
| --- | --- |
| Chart calculation | Unchanged |
| Formation matching | Unchanged |
| Internal interpretation | Default unchanged. The opt-in provisional profile shows the effect of the AI-board decisions. |
| Semantic correctness | The board ruled on all priority questions, with dissent recorded. The confidence of each provisional decision ranges from LOW to MEDIUM. |
| Source validation | No profile approved. Brightness is edition-scoped (C-STRICT). Source Review 0/19. |
| Time analysis / AI narration | Unchanged / gated |
| Public release and safety gates | Unchanged. Public output is byte-identical; nothing is served. |

## Next sprint
1. Codex challenges the decisions using [CODEX_HANDOFF.md](../../engineering/quality/adjudication-board/CODEX_HANDOFF.md).
2. Owner review of the internal wording proposals: #1 certainty, the #13/#14 perspective disclosure, and the #14 kin-marriage phrase (legal check).
3. Human Source Review (c7 panel, c9 designer) for the provisional decisions, prioritising those with LOW confidence (005, 007).
4. Decide whether the provisional profile may ever influence internal (not public) default behaviour. That is an owner decision.
