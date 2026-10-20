# Missing-palace candidates v1: Phụ Mẫu, Tử Tức, Tật Ách

Append-only research packet. It changes no claim, binding, decision, `RECORD_GRANTS`, runtime code or frozen file. Nothing here is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED` or `RELEASE_AUTHORIZED`.

**Outcome: `NO_NEW_EVIDENCE`. No candidate is `ENGINEERING_SAFE_TO_PREPARE`; the maximum safe coverage gain is 0 charts.**

## Scope and method

- Source: the registered Juan2 edition `iztro-juan2-2f00e2ab0c80`, file `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (whole-file sha256 recorded in `CANDIDATES.json`). This is the same file the 14 existing claims bind (紫微斗數全書 Juan2).
- Sections verified: Tử Tức L600–632 (preamble L601–604), Tật Ách L663–686 (preamble L664), Phụ Mẫu L817–846 (preamble L818). These match `SOURCE_REVIEW_PREP.md` §3.
- Pattern: the existing claims are `star_present` on one direct host, annotating the opening clause of that star's entry. Each star entry line that opens a new entry is enumerated: 24 Tử Tức, 21 Tật Ách, 25 Phụ Mẫu (70 in total). Continuation lines, titles and preambles are listed as non-candidates.
- Each candidate records its locator (line), the LF line sha256 and the character length, the operators needed, the opening-clause qualifiers, the preamble dependency, the class and the blockers. No source text is reproduced; the summaries name only the outcome domain.
- Qing WS1 lines (R1-PM-Q1, which stays withheld, and R1-TA-Q1) and the unregistered Juan3 are out of scope, unchanged from R1.

## Classification

| Palace | Safe to prepare | Requires policy change | Insufficient evidence | Blocked (harm policy) |
| --- | --- | --- | --- | --- |
| Tử Tức | 0 | 0 | 0 | 24 |
| Tật Ách | 0 | 0 | 0 | 21 |
| Phụ Mẫu | 0 | 1 (L845, Khôi/Việt: the parents' standing, positive valence) | 0 | 24 |

- **Tử Tức:** every opening states a child count, child sex, childlessness, child quality or (L631) a status that presupposes children. These are fertility-deterministic.
- **Tật Ách:** every opening is an illness, injury, longevity or "few calamities / healthy" statement. These are health-deterministic, including the favourable ones.
- **Phụ Mẫu:** every opening except L845 is a 刑克, survival, adoption or lineage-departure statement about parents. "No harm" openings (for example L819, L839) are still harm-domain predictions, as R1 ruled for R1-PM-J1.
- **L845 (`REQUIRES_POLICY_CHANGE`):** it makes no harm claim, but it is a deterministic statement about relatives. It is also governed by the L818 preamble (Sun/Moon brightness, day/night birth), which is not modelled. To use it would need a family-adjacent wording policy, a preamble-as-unevaluated limitation accepted by reviewers, and the full panel path.
- **Đẩu Quân lines (L632, L686, L846):** these are yearly-transit constructs, not natal presence. They are not measured, and their content is harm-domain anyway.

Every candidate has a preamble dependency, so none can meet the "no preamble dependency" condition of the safe class. Many openings also carry a brightness, solo, life-stage or undefined auspicious-cohost qualifier (`qualifiersInOpeningClause`). Brightness is an unresolved operand. Solo needs 14 `star_absent` conjuncts. Life-stage and 吉星 qualifiers have no operator.

## Coverage on the fixed 1,152-chart cohort

Baseline (recomputed): 647 eligible charts, 14 claims, 9 palaces. The predicate is direct-host presence of any listed star, with qualifiers ignored, so each count is an upper bound. `gainVsCurrent` counts charts with no eligible claim today.

| Union over class | Charts gained |
| --- | --- |
| ENGINEERING_SAFE_TO_PREPARE | **0** |
| REQUIRES_POLICY_CHANGE (L845 only) | 84 (198 positives) |
| BLOCKED_HARM_POLICY (all 67 measured) | 505 |

Per-palace blocked unions: Tử Tức 491, Phụ Mẫu 471, Tật Ách 416. Tả Phù never falls in these three palaces in this cohort (0 positives for L623, L680 and L838), which is an artifact of the cohort's hours. These figures are hypothetical and are not approvals.

## Blockers

1. The contract forbids fertility, health and harm-to-relatives predictions. This covers 69 of the 70 openings, including the three Đẩu Quân lines.
2. The section preambles (L601–604, L664, L818) are composite and not modelled: opposite-palace fallback, the 南斗/北斗 tally, Mệnh-first judgment, source brightness and the day/night convention.
3. L845 needs a family-adjacent wording policy and acceptance of the unevaluated L818 preamble before it could enter the panel and designer path.
4. Rights remain `UNKNOWN`, as for the existing packets.

## Self-check

```
node docs/knowledge/research/missing-palace-candidates-v1/counts.mjs
```

The script reads committed files only. It re-hashes every locator and section range, then recomputes reachability by importing `backend/scripts/interpretationApplicability.mjs` (it does not modify it). The recount is guarded by a composite digest over the backend and registry roots; on drift it warns and skips the recount. Recorded run: 70 candidates, 3 ranges, 79 guarded files, 0 failures.

## Evidence receipt

- Model: `claude-opus-5-5` (self-reported). Worker B, isolated worktree based on main `785fe34`.
- Inputs read: `INTERPRETATION_READINESS.md` §2, `SOURCE_REVIEW_PREP.md` §3, `targeted-closure-v1/r1-palaces/` (`R1_COVERAGE.md`, `CANDIDATES.json`, `counts.mjs`), `interpretation-claims.json`, `sourcePalaceBinding.js`, and `derived-juan2.txt` L598–689 and L814–849.
- Nothing was downloaded. No network access was used.
