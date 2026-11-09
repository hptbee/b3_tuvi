# D-1 delegated decision record (AI_DELEGATED_DOMAIN_DECISION), prepared for Lead selection

**Kind:** `AI_DELEGATED_DOMAIN_DECISION` (PR #496). **This is not an Owner adoption.** The machine record is `docs/planning/adoption/M3-D1-D6.ai-delegated.json`. Its LF sha256 is appended to `adoptionPins.json`. It takes effect only after the Owner (CODEOWNERS) merges it into `main`. Until then the runtime keeps it inactive: the trusted base is `origin/main`.

## (a) Owner delegation (verbatim; chat with Claude Code session; 2026-11-09; no signature)

> Complete the QA and coverage work autonomously. I do not have sufficient Tử Vi domain expertise to personally adjudicate classical interpretations. Delegate specialist analysis and review to independent Claude sub-agents, make evidence-based recommendations and decisions, and do not repeatedly ask me for approval.

This is a general delegation. It does not adopt any specific profile.

## (b) Analyses

| Role | Agent id | File |
| --- | --- | --- |
| Primary source-grounded analysis (D1-A) | `a8687825c973c9fd4` | `REVIEW_D1A.md` |
| Independent adversarial review (D1-B) | `a25a980a4da3ea07d` | `REVIEW_D1B.md` |

Both reviewers were fresh Opus subagents, given only the package and the evidence. Neither saw the other's report.

## (c) Selection

**Lead selection (2026-11-09, at PR #497 review; the Lead is the campaign coordinator, a Claude agent, not a human reviewer):** D1-B with S1, S2, S4. DN-COMBINED is decisive only where J2:164 and J2:165-170 agree. Q-BR-01a, the cross-line contest, NO_REFERENT, UNKNOWN_CELL, 利/利益, WQC and the P2 hook extension stay UNRESOLVED. Lead's rationale: both independent reviews concur, no blocking defect, 0 released units changed. The machine record's `leadSelection` carries the same text (record sha256 `77007cff…`).

### As prepared for the Lead

**Option D1-B.** Statements S1, S2 and S4 activate:
- `MDC-D1-D6/1#D1`: BR-BIND/1, BR-CONTEST/1 (agreement only) and BR-ATTRIBUTION/1;
- `MDC-D1-D6/1#DN-COMBINED`: DN-AGREE/1 + COMBINED.

The W2 profile approval covers exactly INF-W2-FOLD-01. It is applied in memory and the profile file is unchanged.

**Rationale.**
- Both reviews independently select D1-B, and D1-B (the adversarial review) finds no blocking defect.
- D1-B is the only option that grades J2 text by J2's own table. In 17 of the 18 hard contradictions, J2 and WQC agree against T1.
- Both reviews support DN-COMBINED from J2:164 together with J2:165-170. It is decisive only at 子/午 hours and only when the seat grade agrees with the birth-time grade.

The Lead makes the final selection at PR review.

## (d) Scope

- **Active:** D1 and DN-COMBINED. D6 (S3, display labels) is not active.
- **Left UNRESOLVED** (both reviews):
  - the Q-BR-01a 閑 overlay;
  - any cross-line contest preference (BR-CONTEST cells stay CONTESTED when their candidates disagree);
  - NO_REFERENT;
  - UNKNOWN_CELL;
  - 利 vs 利益;
  - WQC registration (Q-BR-03 / INF-WQC-01);
  - extending the DK.D1 hook to P2 palace units. `evaluateSeatLabel` only handles Mệnh, so this needs code and a per-palace simulation first.

## Effect (re-run of the #493 simulation with this decision set)

On the `d1bPlusDnCombined` tally of `chinhtinh-d1-ready/simulation.generated.json`, the same rule as `simulate-d1b.mjs` (every grade leaf decided on every chart, and no non-D-1 operand) gives **1 of 30** cells source-ready: `no_boc:cu_mon`.

- That cell never APPLIES as a solo unit (#493 README).
- `no_boc:thai_duong` and `tai_bach:thai_duong` stay UNRESOLVED. The grid charts carry no hour (`HOUR_UNKNOWN`), and even with an hour only 子/午 decide.
- The remaining 27 cells keep the #493 reasons: NO_REFERENT, CROSS_LINE_GRADE_CONTEST, OVERLAY_PENDING_QBR01A, UNKNOWN_CELL, and non-D-1 operands.

Released readings: none of the released M3 units has a D-1 blocker; the activation test checks that their outcomes are unchanged. Six results change indirectly (Rule E peer, CONTESTED→APPLIES_UNDER_CONVENTION, unreleased); see the PR body for unit ids.

## Limits

- W2 is an AI transcription of an unauthenticated edition; no source authentication or rights clearance is claimed.
- Approval digest binding rests on `approval.contentSha256` (D1-B note).
