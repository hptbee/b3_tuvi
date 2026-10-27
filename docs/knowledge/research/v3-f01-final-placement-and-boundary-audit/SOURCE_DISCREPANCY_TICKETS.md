# Reproducible engineering discrepancy ticket

## N-LH-01 — Lưu Hà source table at Đinh/Canh/Tân

State: REPRODUCED_SOURCE_PROFILE_DISCREPANCY; DEFAULT_AUTHORITY_UNRESOLVED. This is not a claim of a universal/default engine defect and authorizes no formula change. Earlier Wave2 already noted the table differences; this successor adds independently calculated real controls and exact working-PDF verification.

Source: Vân Đằng Thái Thứ Lang, *Tử Vi đẩu số tân biên*, working edition `tan-bien-retypeset-277-cover-1956`, p16 §8.31 (`N-T1-STEM`; exact LF hash in sources.authored.json). PDF SHA256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`. The rendered table and Đinh→Thìn example agree. Expectation profile: T1_TANBIEN, literal ten-stem table. Observed default: `vn-tam-hop-default`, baseline `7f5da6802fa8d1602e6006d824ef8b02e644fe45`; complete current-code hashes/capture are pinned.

| Minimal existing real control | Lunar birth year | T1 expected branch (Tý0) | Engine observed |
|---|---|---|---|
| K-DING:1997-05-10 08:00, male, UTC+7 | Đinh Sửu | Thìn4 | Thân8 |
| CANH-PROFILE:1990-02-01 02:00, male, UTC+7 | Canh Ngọ | Thân8 | Mão3 |
| KV-GONG-CONTRAST:1991-02-18 16:00, male, UTC+7 | Tân Mùi | Mão3 | Thìn4 |

Reproduce with the source-only calculator plus `observe-engine.mjs`; inspect the six regular-cohort Lưu Hà mismatch rows in final-audit.json. Hour/sex are explicit real inputs, but this particular rule reads only the birth-year stem. Changing an irrelevant hour must not alter the source expectation.

Requested engineering triage:

1. Recover and pin independent authority for the current three cells, or identify the exact pre-existing product-convention authority. An engine table alone is not its own source.
2. Preserve T1's literal values and the existing default separately. Do not relabel the difference SCHOOL_VARIANT without an actual alternative rule and do not resolve an owner choice through a code patch.
3. If a later authorized source/profile contract requires a correction, use these three real inputs as focused regression cases, retain expected source values and recompute semantic dependencies through existing resolvers.

Current exact P2/P3 structured endpoints for `luu_ha` are empty; this does not discard aliases, future source clauses, chart display effects or named-set dependencies. P4/P5 gain no direct interpretation from this ticket. It supplies no temporal Lưu Hà rule for P7.

A separate external issue may link this reviewed ticket; none should be described as a confirmed universal bug. Thiên Quý's ambiguity is a research blocker, not a formula-fix ticket. Thiên Trù's fully evidenced source variant is a profile-selection handoff, not an unexplained defect.
