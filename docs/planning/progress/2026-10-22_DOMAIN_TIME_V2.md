# Progress report: Tử Vi domain expansion and time analysis V2 (2026-10-22)

**Base:** `main` at `314d334` (#156 and #157 merged). This work is in Draft PR #159 from `claude/domain-time-v2` and is not on `main` until merged. The plan is in [DOMAIN_TIME_V2_PLAN.md](../DOMAIN_TIME_V2_PLAN.md). Codex owns the frontend; no frontend file changed.

Nothing here is a human, expert or owner approval, a legal clearance or a publication.
- All 14 claims stay withheld.
- `RECORD_GRANTS`, `owner_released`, Tứ Hóa and the calendar conventions are unchanged.
- Default eligibility is unchanged: applicability sha f6ba17c8…, 647 charts / 770 hits.
- Provisional and experimental figures below are hypothetical. Every new entry is disabled.

## Before → after

| Measure | Before | After |
| --- | --- | --- |
| Candidates beyond the 14 claims | 8 SAFE_TO_PREPARE in research, none implemented | 6 internal provisional entries in `b3-domain-candidates/v1` (gate `internal-domain-candidates/v1`), **all disabled**. 2 ABSTAIN with exact blockers. Each PREPARE is conditional on board ratification of the record and of the CO-1 rule. |
| Hypothetical coverage if every entry were enabled | 647 | 667 (+20, all Tài Bạch). Reported separately; the default is unchanged. |
| Independent evidence for candidates | Packet counts only | A literal oracle over raw chart boxes, written from the source lines. It shows 0 disagreements with the packet on 77 comparisons. Two one-sided fail-closed cross-checks of the runtime against it: the cohort (1,152 charts) and 7,110 synthetic host-palace configurations. |
| Annual Thái Tuế pointer | Opt-in function, not in the time context. Rule stated as "one worked example plus 12 headings". | Delegated into the internal time context as `luu_thai_tue`. Source basis re-verified: the 12 headings in both witnesses plus Qing anchors; the worked example names no year. Every result carries `evidenceStatus` and `conventionReasons`. |
| Calendar evidence | AstroPixels instants for 2 years; a 9-row Tết table | An independent Meeus lunisolar oracle for 1800–2199: Tết, leap months and month starts. 198 of 199 core-range Tết dates agree; the one divergence (1925) and the near-boundary years are pinned. |
| Year identity on ambiguous dates | Computed silently from the converter | 12 window dates and the 1800–1899 range give UNRESOLVED; dates before 1800 give BLOCKED_SOURCE. On those dates the view year, Thiên Đức, Nguyệt Đức, the pointer and the derived age all close. |
| Public temporal fields | Thiên Đức/Nguyệt Đức branch placements | Unchanged. The pointer is **not** exposed: ruling E-A9-04 requires a policy change first. The blocker is recorded as handoff G13, and a guard test enforces it. |

## Candidate decisions

AI evaluation (Claude). These are provisional and internal, not approval. Figures are positives / exclusion hits / unresolved / net / already-eligible overlap / gain.

| Candidate | Entry | Decision | Figures | Note |
| --- | --- | --- | --- | --- |
| DE-P2-01 Liêm Trinh, Tài Bạch, Dần/Thân | B3-DC-v1-001 | PREPARE (LOW) | 22 / 12 / 6 / 4 / 4 / 0 | Own tail plus CO-1 |
| DE-P2-02 Phá Quân, Tý/Ngọ | 002 | PREPARE (LOW) | 12 / 1 / 6 / 5 / 0 / 5 | |
| DE-P2-03 Phá Quân, Thìn/Tuất | 003 | PREPARE (LOW) | 28 / 6 / 12 / 10 / 0 / 10 | L655 tail (review M1) |
| DE-P2-04 Vũ–Phá, Tỵ/Hợi | 004 | PREPARE (LOW) | 16 / 10 / 1 / 5 / 0 / 5 | Không/Kiếp intensifier (6 hits) |
| DE-P2-05 Kình Dương, tomb seats | 007 | PREPARE (LOW) | 50 / 34 / 9 / 7 / 7 / 0 | Was ABSTAIN; it adds no coverage |
| DE-P2-06 Nhật–Cự, Điền Trạch, Dần | 005, retired | ABSTAIN | — | L776 conflicts on 12 of 12 positives, and the source states no precedence |
| DE-P2-07 Nhật–Cự, Điền Trạch, Thân | 006 | PREPARE (LOW-MEDIUM) | 6 / 0 / 0 / 6 / 6 / 0 | E-1 applied |
| DE-P2-09 Lộc Tồn, Điền Trạch | — | ABSTAIN | — | E-2 is unsettled, and L436 adds an opposite-palace zone |

**CO-1** ([EVALUATION.md](../../engineering/semantic-engine/domain-candidates/EVALUATION.md) §2) is an evaluation-level fail-closed device:
- A candidate is withheld wherever the entry of a star sharing the host palace has a clause that runs against it.
- A trigger keyed to brightness, Tứ Hóa or the auspicious-star set gives UNRESOLVED.
- The runtime trees are the fail-closed union of the evaluation's reading and the oracle's independent reading. The runtime withholds wherever either reading withholds.
- It is stricter than anything applied to the 14 live claims. It is listed as a board item.

## Domains

| Domain | Status |
| --- | --- |
| Chart calculation | Unchanged. New finding H-MER: before 1968 the converter's tables follow the Chinese meridian. This is an observation, not a change ([ENGINE_CALENDAR_CONVENTIONS](../../tuvi/ENGINE_CALENDAR_CONVENTIONS.md) L5). |
| Formation matching | Unchanged |
| Internal interpretation | Default unchanged. 6 disabled candidate entries, with independent cross-checks. |
| Semantic correctness | CO-1 adopted for candidates. Their figures went from 56 to 20 gained charts under the review. |
| Source validation | No profile approved; Source Review 0/19 |
| Time analysis | The Thái Tuế pointer is in the internal time context with evidence statuses. Classical Đại hạn, Tiểu hạn, lưu Tứ Hóa, lưu Lộc, lưu tinh and Nguyệt hạn remain BLOCKED, re-checked (TSV-24 to TSV-29). |
| AI narration | Unchanged (gated) |
| Public release and safety | Unchanged. The pointer is withheld (G13); no new public field. |

## Review

**Reviewers.** Independent domain review (G) and engineering/security review (H), both AI, not human approval.
- G1 found no CRITICAL or HIGH issues: 2 MEDIUM, both fixed (the DE-P2-03 tail and the view year on window dates), and 9 LOW, all fixed.
- G2 found no CRITICAL or HIGH issues: 3 MEDIUM, all fixed (A/E tree divergence via the union, two auspicious-set clauses, and runtime sync) and 2 LOW, fixed or disclosed.
- H found no CRITICAL or HIGH issues: 1 MEDIUM (the same as G1's M2, fixed) and 12 LOW, all fixed or documented.

**Mutation checks.** These confirm that the new guards are tested:
- 10 candidate-profile mutants;
- 3 temporal mutants;
- a union-only leaf in the synthetic differential.

## Remaining blockers

- **Board:** ratification of CO-1 and of each PREPARE record. DE-P2-09's E-2 zone question. DE-P2-06 precedence. Whether CO-1 should be applied back to the 14 claims.
- **Owner:**
  - which calendar pre-1968 and 1968–1975 Southern dates should follow (H-MER);
  - accepting 1800–1899;
  - a policy change under E-A9-04 before any public Thái Tuế field;
  - the lưu niên anchor choice;
  - OD-CHART.
- **Source:** the 1925 Tết needs an external historical calendar. Brightness and Tứ Hóa stay blocked, so 34 candidate charts remain UNRESOLVED. Source Review c1–c10 and rights.
- **Engineering:** natal month-start divergence days are not flagged (TSV-23 covers year windows only). TSV-22 with an unknown hour is not flagged. The new-moon margin for 2150–2199 is thin.

## Next backend priorities

1. Board packet: CO-1 plus the six records, with the cross-check evidence.
2. Natal month-window flags (TSV-23 extension) and a ΔT-scaled margin for the far-future range.
3. Owner decision on E-A9-04; only then a public `luu_thai_tue` (the planned shape is in handoff G13).
4. Enumerate the roughly 266 unkeyed co-host clauses (errata E-3) under CO-1.
