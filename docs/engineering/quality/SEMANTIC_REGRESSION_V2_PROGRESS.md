# Independent validation progress — V2, 2026-10-21

This is a verification-progress report, not a domain correctness percentage or a roadmap decision. Baseline: latest fetched main `1e82fb9e19eabecdae6b2ea4703ccf4c6740410d`. The [plan](SEMANTIC_REGRESSION_V2_PLAN.md), [handoff](semantic-regression-v2/CLAUDE_HANDOFF.md), [candidate data](semantic-regression-v2/candidates.json) and [mutation data](semantic-regression-v2/mutation.json) retain detailed evidence. The prior [V1 report](INDEPENDENT_VALIDATION_REPORT.md) remains historical.

## 1. Chart calculation correctness

Baseline: V1 has 1,600 seeded structural/purity charts spanning each year 1800–2199, rule-derived palace/Cục/major-star/Tứ Hóa checks and full-range calendar continuity. The newly merged semantic/brightness/source-review PRs do not change `backend/src` relative to V1.

New work: 70 independent UTC+7 month-start/adjacent-day expectations and a mutation of month-start inclusivity. Existing rule and age regressions run as combined-main integration checks; they are not relabelled as new independent sources.

Measurement: 0 → 70 new UTC+7 date-boundary expectations; no calculation discrepancy found on them. Proposed verification focus 1800–2199 does not alter the accepted input range. Full backend CI execution coverage changes from prior V1 95.38% lines / 91.36% branches to V2 95.39% / 91.49%; coverage is not correctness.

Reliability/gaps: exact astronomical examples do not independently verify every day, month label, leap label, historical civil-time convention, brightness cell or full chart. Pre-1800 table corruption and pre-1582 input-calendar disagreement remain known owner decisions.

Next: obtain independently attributable Vietnamese calendar tables and source-accepted minor-star fixtures, especially year/century and leap-label boundaries. Preserve disputed school profiles separately.

## 2. Formation validation

Baseline: two direct host conjunctions have genuine both/first-only/second-only/neither cases; existing audit independently checks two catalog predicates, not all 63 definitions.

New work: eight synthetic nested-host combinations independently evaluate multi-star conjunction, any-of support and exclusion. A missing-support axis makes clause bypass detectable. Existing source-scoped formation identity tests remain intact.

Measurement: direct conjunction coverage is retained; an additional complex-clause boundary is assertion-detected. Initial bypass-of-null-check mutation crashes and remains incomplete in its preserved sample; a distinct whole-clause-block bypass is assertion-killed in the final sample.

Reliability/gaps: synthetic logic proves structural operators, not classical formation meaning, grading, or all catalog formula conditions. No runtime formula was corrected.

Next: select further catalog formulas with independent source-scoped operands and nontrivial genuine negative witnesses rather than simply increasing execution counts.

## 3. Claim eligibility

Baseline: 14 literal independently stated predicates, 16,128 cohort decisions, 647/1,152 charts with any claim and 770 claim hits.

New work: repeat those decisions within a richer cohort pass that also records candidate context, cohosts, host/related-zone exclusions, branch/stem near misses and gender scope. No registry tree generates an expected outcome.

Measurement: 16,128 → 16,128 confirmed decisions at a newer integrated baseline, zero mismatches. Current applicability remains 647/1,152; nine palaces have claims. Phụ Mẫu, Tật Ách and Tử Tức remain without claims. This is an engineering cohort, not prevalence.

Reliability/gaps: eligibility execution is checked relative to observed chart placements. It does not independently authenticate placements or expand the scope of approved source statements.

Next: once an exact decision changes a predicate, promote its real gained/lost witness inputs to tests of the approved new version and report cohort discrepancies explicitly.

## 4. Semantic validation

Baseline: seven claims (#1/#2/#7/#9/#12/#13/#14) require owner adjudication in Claude's merged audits. Suspected over/under-match is not confirmed merely by a context count.

New work: 16 test-only counterfactual filters quantify adverse scope, alias, cohost, branch and gender alternatives. Each records before/after membership and witness inputs. One outside-cohort latent example is kept out of cohort totals. Real complementary #2/#6 cofire remains noncontradictory; synthetic conflict declarations remain unresolved and separate from eligibility.

Measurement: 0 → 16 executable hypothetical selections, 0 → 0 activated semantic changes. One confirmed metadata-validator defect is reproduced in twelve shape probes; no new confirmed source-semantic bug is asserted. PR #139's framework is accessible but is not part of baseline main.

Reliability/gaps: filters express hypothetical set operations, not approved source readings; Liêm exemption scenarios do not substitute engine brightness for source brightness. Source disagreement, alias identity and specific-over-general precedence remain owner/panel questions.

Next: Claude should adjudicate those seven exact scopes and correct metadata shape handling. Integrate #139 explicitly if required; align its cohost/rendering wording with the merged semantic audit.

## 5. Calendar oracle coverage

Baseline: eight published HKO 2024 cells, correctly scoped to Hong Kong UTC+8; historical in-repo fixtures are provisional, not expert goldens.

New work: manually transcribed 24 UTC new-moon instants from Fred Espenak's original [2007](https://www.astropixels.com/almanac/almanac01/almanac2007gmt.html) and [2023](https://www.astropixels.com/almanac/almanac21/almanac2023gmt.html) astronomical almanacs. Apply the documented rule that a lunar month begins on the local civil day containing the new moon, with explicit +7-hour arithmetic. This supplies 48 first/second-day and 22 independently length-derived preceding-day checks. One selected start (17 February 2007) falls on different civil dates at UTC+7 and UTC+8.

Measurement: eight retained UTC+8 comparator cells plus 24 new instants / 70 UTC+7 expectations. All 70 match. The leap-month transition months of 2023 are included as starts, but their independent month/leap labels are not established by new-moon instants alone.

Evidence class/confidence: `INDEPENDENT_SOURCE_ORACLE` for published ephemeris instants, `RULE_DERIVED_ORACLE` for the UTC+7 day expectations. High confidence in transcription/arithmetic and these boundaries; the closest selected instant is 23 minutes from local midnight. This is independent computed astronomy, not an official Vietnamese calendar table or expert chart review. Hồ Ngọc Đức's [authored rule article, mirror](https://honguyenviet.com/amlich/calrules.html) supports the convention; the canonical Leipzig host was inaccessible. Historical application remains `UNVERIFIED`: [Reingold/Dershowitz's notes, p.102](https://www.cs.tau.ac.il/~nachum/calendar-book/second-edition/errata.pdf) explicitly distinguish pre-1968 +8 and later +7. No historical 1800–1967 +7 assumption is silently imposed.

Next: acquire authenticated Vietnamese tables and independently resolve month numbering/leap status from solar terms and solstice anchors. Do not generalize HKO agreement to Vietnam or claim an absolute full-range oracle.

## 6. Mutation effectiveness

Baseline: ten selected semantic mutations, all assertion-killed in V1. This is not a full-engine score.

New work: extend to Boolean/NOT precedence, exclusion, source-profile mismatch, complex formation clauses, public projection, unresolved contradiction winner and month-start boundaries. The original ten remain unchanged. Production files are transformed only in bounded child loaders, never written; source/detector hashes and application markers are recorded.

Measurement: initial V2 sample generated 19, killed 18, survived 0, invalid 0, incomplete 1. The incomplete mutant bypassed a null-check and caused a TypeError; it was not counted as killed. The final **changed sample** replaces that entry with a whole-clause-block bypass: generated 19, killed 19, survived 0, invalid 0, incomplete 0. [Initial evidence](semantic-regression-v2/mutation-initial.json) is preserved. This is not an improved kill of the same crashing mutant.

Reliability/gaps: positive unmutated baselines, parse checks, hook confirmation, finite child timeouts and assertion evidence guard against false scores. Crashes and infrastructure failures are incomplete. Selected samples do not measure ungenerated mutants, every profile/table cell, or source truth.

Next: prioritize operators or formulas with independently justified unmet boundaries; retain survivors/incomplete outcomes honestly rather than selecting only easy kills.

## 7. Source verification

Baseline: Source Review 0/19 research candidates; fourteen claim packages are AI evidence preparation, not panel scores or independent c9 validation. Rights/edition/human gates are unchanged.

New work: compare Claude's merged semantic audits and readiness packages with executable literal predicates; record source questions in a dedicated handoff. Verify frozen data and exact base-anchored research integrity without changing claims, manifests or approvals.

Measurement: zero additional source approvals, zero grants, zero real contradiction declarations. Integrity: 2,169 frozen files, 187 records, 182 comparisons, zero problems and zero policy changes at the checked baseline. These counts measure integrity, not authenticity.

Reliability/gaps: cohort agreement cannot replace source review. The malformed relation validator is a confirmed engineering defect, while semantic alias/precedence issues remain unresolved. #139's missing main ancestry prevents claiming every requested PR is integrated.

Next: fix metadata shape validation without altering actual relations; complete exact owner decisions and source-review prerequisites through the canonical process.

## 8. Public release safety

Baseline: all 14 claims withheld, public allowlist projection, null prose, internal-only derived-age opt-in and strict API validators.

New work: compare public DTOs before/after synthetic support/context/contradiction metadata on four target palaces. Internal claims, source links, eligibility, prose and synthetic sentinels cannot affect public output. Verify unresolved handling never invents a winner; profile tests distinguish chart truth from release/evidence reasons.

Measurement: public projection equality holds in all tested cases; public claim-ID leak and invented-winner mutants are assertion-killed. Existing HTTP/privacy/derived-age/source-binding integration suite remains green. No publication or release state changed.

Reliability/gaps: structural/public unit checks complement real HTTP regressions; they do not certify deployed ingress, legal rights, hosting, browser behavior or product release readiness. Mismatched-profile tests assert reasons and withholding in the absence of trusted release evidence; missing evidence is independently sufficient to withhold.

Next: preserve DTO invariance and HTTP negative cases for every approved semantic change. Hosted CI and deployment status must be observed separately; no deployment is authorized here.
