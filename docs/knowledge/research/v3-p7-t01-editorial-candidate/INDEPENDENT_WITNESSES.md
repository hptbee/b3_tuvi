# Independent applicability controls

These are **reused source-derived controls**, inherited from #226/#245 and Sprint R, not new blinded discoveries, human/expert certification, engine-generated expected values or evidence that a life prediction is valid. Source expectations are arithmetic comparisons of source-defined viewing-year branch and certified natal Mệnh facts; the current engine cannot overwrite them. Fixture coverage does not certify all calendar/natal traditions.

| Fixed fixture / viewing date | Natal physical Mệnh | Viewing lunar-year pointer | Expected source predicate |
| --- | --- | --- | --- |
| Ref001 / 2029-07-01 | Dậu 9 | Dậu 9 | MATCH |
| Ref001 / 2024-07-01 | Dậu 9 | Thìn 4 | NO_MATCH |
| F02-F03-PT / 2022-07-01 | Dần 2 | Dần 2 | MATCH |
| F02-F03-PT / 2023-07-01 | Dần 2 | Mão 3 | NO_MATCH |

Keep natal inputs unchanged within each pair. These July dates avoid Tết. Exact natal/reference lineage and source pins remain in [T01 acceptance](../v3-p7-d7-annual-ma-readiness/T01_DOMAIN_ACCEPTANCE.md), [authored controls](../v3-p7-d7-annual-ma-readiness/t01.authored.json) and [hardening evidence](../v3-p7-contract-and-source-hardening/FIXTURE_EVIDENCE.md). No birth data is copied into this packet. Current Sprint X engine observations are **not collected** here; `engineObservation: null` must remain distinguishable from source expectations. Prior Sprint R verified operands, not a temporal predicate/APPLIES result.

## Narrow adversarial expectations

| Mutation / scenario | Required result / gate |
| --- | --- |
| Wrong viewing year substituted into a retained context | Reject stale/inconsistent binding; with a newly trusted year, recompute equality and identity. |
| Ref001, 2024-02-09 versus 2024-02-10 under validated UTC+7/Tết calendar | Lunar years 2023/2024, pointer branches Mão 3/Thìn 4 respectively; both differ from natal Dậu 9. No civil-year shortcut or Lập Xuân substitution. |
| Missing year/date, uncertain lunar-year evidence, or bare civil year near Tết | NOT_EVALUABLE preparation; preserve native calendar uncertainty; do not invent a branch. |
| Wrong physical Mệnh, Thân, rotated label or foreign-chart operand | Reject binding; no arithmetic match repairs it. |
| Stale chart revision or convention/evidence digest | Reject before evaluation, even if numeric branches agree. |
| Wrong source/calculation profile, period kind/ID, or cross-context pointer | Reject; equal placement does not establish equivalent meaning. |
| One-based or Dần-first branch index, out-of-range branch | Reject; only physical Tý0 is admitted. |
| Changed source meaning, deleted original Chinese/context, missing limitation or 子/癸 qualification uncertainty | Reject fidelity/definition revision; unresolved semantic attachment stays UNRESOLVED. |
| Positive/favourable or negative/adverse year inferred from equality | Reject scope/polarity: retain MIXED / EMPHASIS_ONLY. |
| Condition NO_MATCH plus unknown/matching exclusion or live peer | DOES_NOT_APPLY under status row 2. |
| Unresolved condition plus matching exclusion | EXCLUDED; unknown exclusion with matching condition remains UNRESOLVED. |
| Omitted `none_stated` or fabricated source exclusion | Reject full-AST mismatch. |
| Missing age/sex/Cục/Hóa/brightness while both required branches are trusted | Does not block this equality. |
| Unauthorized public release or invented reviewer/decision/digest | Withhold; reject authorization claim regardless of source MATCH. |

Additional counterfactual/Rule E controls must retain side-aware neutralization, masked unresolved leaves, live declared peer precedence, inactive-peer disclosure and unknown cross-layer overlap. Synthetic attacks test contract boundaries, not independently certified real charts. Packet validation can verify those authored expectations; future canonical integration must separately test the real evaluator. Matching condition never authorizes publication.
