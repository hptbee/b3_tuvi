# AI adjudication board v1: decisions (2026-10-21)

**Authority:** these are PROVISIONAL INTERNAL B3 editorial decisions made by an AI board. None of them is a human, classical-expert or owner approval, a copyright or legal clearance, or a publication grant. All 14 claims stay withheld, and `RECORD_GRANTS` is unchanged. Default eligibility does not change; the decisions take effect only inside the opt-in profile `b3-provisional-editorial/v1`. Machine record: [DECISIONS.json](DECISIONS.json).

## Board and independence

| Member | Role | Model |
| --- | --- | --- |
| A | Primary source analyst (round 1) | claude-opus-5-5 |
| B | Edition critic (round 1) | claude-opus-5-5 |
| C | Classical domain interpreter (round 1) | claude-sonnet-5-5 |
| F | Safety, ethics and copyright (round 2) | claude-opus-5-5 |
| G | Adversarial domain review (round 2) | claude-opus-5-5 |
| Lead | Synthesis | claude-opus-5-5 |

Every member is a Claude model. "Independent" means three things only:
- each member worked in a separate context;
- round-1 members could not see each other's files or the Lead's view;
- round-2 members wrote their own assessment before reviewing the record.

The members are **not** independent model families. G notes that 11 of 12 provisional outcomes match earlier AI recommendations that every member read. The members did add evidence the earlier packets lacked.

**Decision rule:** a decision is PROVISIONAL only when at least 2 of the 3 round-1 members chose the same reading and none rejected it. Two or more abstentions make it ABSTAIN. Round 2 may downgrade a decision or narrow its record.

## Decisions

| Id | Claim | Verdict | Reading | Confidence | Effect in the provisional profile |
| --- | --- | --- | --- | --- | --- |
| 001 | #2 | PROVISIONAL | The term 空劫 means Địa Không + Địa Kiếp (I2-B) | MEDIUM | 22 → 28; wording must name both stars |
| 002 | #2 | KEEP_CURRENT | Every co-host stays in scope | LOW-MEDIUM | none |
| 003 | #9 | PROVISIONAL | The opposite-direction Thiên Cơ co-host clause withholds the note (9B); C dissents | LOW-MEDIUM | 92 → 74 |
| 004 | #12 | PROVISIONAL | Six sát in the host palace withhold the note | MEDIUM | 88 → 45 |
| 005 | #13 | PROVISIONAL | The discord tail withholds the note in the host palace (an editorial anti-selectivity rule) | LOW | 96 → 56 |
| 006 | #14 | PROVISIONAL | The harm tail withholds the note in the host palace; named reversal: a Liêm-only tail | LOW-MEDIUM | together with 007: 114 → 56 |
| 007 | #14 | PROVISIONAL | The Vũ Khúc co-host clause withholds the note; C abstains | LOW | (with 006) |
| 008 | #14 | ABSTAIN | Referent of 入廟: the Liêm clause stays unevaluated | n/a | none |
| 009 | #7 | ABSTAIN | Interim behaviour is the current one; I7-B6 is the fail-closed fallback | n/a | none (18) |
| 010 | #1 | PROVISIONAL | The verse's no-Sát condition governs the commentary; the Kình/Đà flanks are not Sát | MEDIUM | none on the cohort |
| 011 | #1 | ABSTAIN | Which stars count as Sát, and over which zone | n/a | none |
| 012 | #1 | PROVISIONAL | Certainty markers removed from the internal wording | MEDIUM | wording proposal only |
| 013 | #13, #14 | REJECT (owner-reserved, G-3) | Owner-sex gate not implemented | n/a | none |
| 014 | #13, #14 | Recommendation (owner-reserved, G-3) | Keep the predicate; add a perspective disclosure | MEDIUM | wording proposal only |
| 015 | #12–#14 | REJECT | Surfacing the tails as harm or discord notes | HIGH | none |
| 016 | #12–#14 | PROVISIONAL | The host palace is a sufficient gate; host+opposite is unresolved | MEDIUM | (scope of 004–006) |
| 017 | all | REJECT | A single global R-CO rule; precedence is decided per claim | MEDIUM | none |
| 018 | brightness | PROVISIONAL | C-STRICT: each clause reads only its own edition; raw labels; gaps stay null; no runtime-table or WQC substitution | MEDIUM | none today |
| 019 | Q-BR-02 | ABSTAIN | Register the runtime table as the Tân Biên profile | n/a | none |
| 020 | #1 | PROVISIONAL (safety) | #1 is quarantined in the provisional profile until new wording is approved | HIGH | 2 → 0 (provisional only) |

## Remaining gates (unchanged)

- Owner and human decisions.
- Source Review c1–c10, including the c7 panel and the c9 designer.
- Rights clearance.
- `owner_released` and record grants.
- A legal check of the #14 kin-marriage phrase.
