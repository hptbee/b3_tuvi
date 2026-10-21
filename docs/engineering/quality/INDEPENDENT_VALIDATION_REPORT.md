# Independent verification and test engineering — 2026-10-21

## 1. Baseline and scope

Fetched `origin/main`: `681fcdbeb80673b3c1f875f71ee3c7c7ae8e4d2f`, merge of PR #128, with #129–#134 in its ancestry. Implementation uses the requested `D:/Project/b3_tuvi-integ` worktree on `codex/independent-engine-validation`. The previous clean `claude/evidence-integration-research-ci` branch is preserved.

The [implementation plan](INDEPENDENT_VALIDATION_PLAN.md) records discovery, constraints and acceptance. Changes are test code, an opt-in mutation tool, fixture classification and evidence documents. No production formula, supported input range, claim registry, research manifest, source decision, grant or publication policy changed. No merge or deployment occurred.

## 2. Golden-case validation and provenance

Eight manually transcribed cells from the [Hong Kong Observatory 2024 conversion table, page 1](https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/2024e.pdf), accessed 2026-10-21, match: 9–11 February (New Year boundary), 29 February, 9–10 March (month boundary), 30–31 December (month boundary). Expectations live in `backend/test/fixtures/independentContracts.mjs`; no engine output generated them.

Evidence class: `INDEPENDENT_SOURCE_ORACLE` **for the published Hong Kong calendar cells only**. These comparisons are not a universal Vietnamese-calendar oracle: Hong Kong uses UTC+8, Vietnam UTC+7, and differences are possible. They do not establish a full chart or expert verification.

The existing calculation audit detectors were rerun to challenge their assumptions with semantic mutations and to check integration: independent written rules for palace placement, Cục, 14 major stars, selected minor stars, P-VN-EDITORIAL Tứ Hóa, Tuần/Triệt and two formation predicates. Their expectations are `RULE_DERIVED_ORACLE` within documented conventions. Existing historical Tết/leap-month fixtures remain provisional: source authenticity/exact historical calendar application is `UNVERIFIED`. Existing leap-day-15 and Zi-hour tests lock engine conventions, not an authenticated classical rule.

No expert-verified golden chart was established. No `CROSS_IMPLEMENTATION_ORACLE` is promoted to expert validation. Modern published cells and rule checks do not provide an independent absolute calendar oracle for every date from 1800–2199. Brightness, disputed Tứ Hóa alternatives and the unverified minor-star tables remain source/owner gaps described in [CALCULATION_AUDIT](CALCULATION_AUDIT.md).

## 3. Properties and metamorphic checks

`backend/test/independentProperties.test.mjs` passes four tests. Seed `0xb3c0ffee` produces four valid civil inputs per year for all 400 years 1800–2199, 1,600 charts total, with all 10 stems, 12 lunar months and 12 hour branches observed. API genders are exactly −1 and +1. Each failure includes the seed and exact input.

Checks cover 12 distinct physical palace IDs and 12 distinct function IDs, valid branch names/IDs, exactly one Thân overlay, 14 unique major stars, four unique Hóa with colocated source associations, frozen caller input/chart/profile, repeated-call equality, explicit/default school parity, repeated normalization and lossless JSON round trip. Cardinalities are literal structural contracts; default parity, associations, determinism and serialization are `SELF_CONSISTENCY_ONLY`, not absolute placement oracles. No unsupported invariant of constant total minor-star count was introduced.

Mathematical age examples cover every valid age 1–125 at four natal years, year-translation invariance and invalid/reversed/out-of-range years. They are `RULE_DERIVED_ORACLE` for the provisional opt-in convention. Synthetic public-validator negatives cover Gregorian leap-century boundaries, nonexistent dates, nonfinite/fractional/out-of-range hours and unsupported genders. These do not assert that low-level calendar helpers validate API payloads.

## 4. Independent eligibility and formation findings

`backend/test/independentEligibility.test.mjs` compares **16,128 decisions** (14 claims × 1,152 actual charts) to literal host-star/branch/stem contracts, independently of registry condition trees and the runtime evaluator. There are zero discrepancies. Every claim has real positive and negative witnesses. Public release is checked separately and remains withheld; statement prose remains null. [Machine-readable counts and witnesses](independent-validation/eligibility.json) retain the first positive and negative input per claim.

Positive counts in registry order are 2, 22, 20, 4, 18, 10, 18, 96, 92, 98, 92, 88, 96, 114. This validates execution of the approved narrowed predicates relative to observed chart placements. It does not independently authenticate those placements, prove source completeness, or harmonize unevaluated modifiers/exclusions.

The mutation experiment exposed a **detector gap**, not a production defect: the existing calculation-audit detector missed changing the direct `samePalace` rule from all stars to any star. New `backend/test/independentFormation.test.mjs` exercises genuine cohort charts for both/first-only/second-only/neither. Counts are Tử Vi/Thiên Phủ 14/76/78/984 and Thiên Cơ/Cự Môn 26/96/76/954. The altered conjunction now fails at `15/1/1984, hour 0, gender −1`. Formation expectations are independently literal `left && right`; they do not grant source approval to a formula.

## 5. Bounded mutation experiment

Run `cd backend` then `npm run test:mutation:verification`. It uses Node module hooks in child processes; production files are never written. It requires passing unmutated detectors, one exact anchor, changed valid source/JSON, actual hook application and assertion evidence for a kill. Each child has a 30-second timeout. Crashes, missing application and tool failures remain incomplete. Synthetic real-loader controls prove an altered age result is observed, with both successful and assertion-failing child outcomes.

[Initial detector report](independent-validation/mutation-initial.json): 10 generated, 9 killed, 1 surviving, 0 invalid, 0 incomplete. The survivor is specific to its selected detector, **not proof that the complete existing suite misses the mutation**. After adding the direct conjunction boundaries, the [final report](independent-validation/mutation-final.json) records 10 generated, 10 killed, 0 surviving, 0 invalid, 0 incomplete, with detector/source hashes and application flags.

Selected semantic changes cover Tết inclusivity, leap day 15, Mệnh hour direction, Giáp Hóa Lộc source, formation conjunction, conditional flank orientation, claim conjunction/stem restrictions, newborn age and age-125 boundary. Detection is 10/10 for this deliberately selected sample; it is not an exhaustive mutation score for the engine. The experiment does not cover every calendar-table cell, profile, formation, predicate operand or source-specific modifier. Early tool-development failures (Windows native `--import` path and an absent source anchor) were corrected and never counted as kills.

## 6. Cohort and coverage

The independent cohort construction has SHA-256 `832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630`. Reproduced applicability is **647/1,152 = 56.163194%**, 770 claim hits, 123 charts with two claims and 505 with none. There is no discrepancy from the stated reference and no attempt to increase it.

- Chart calculation: all 1,152 cohort charts normalize, plus 1,600 structural-property charts. This is execution/structural coverage, not independent astronomy.
- Formation rules: two independently checked conjunctions added; existing audit has two catalog predicate oracles. This is not independent coverage of all 63 formula definitions. Mutation confirms one direct conjunction and selected operator boundaries.
- Internal eligibility: all 14 identities, both outcomes each, 16,128 independently expected decisions.
- Palaces: all 12 physical/function palaces checked; claims occupy nine. Phụ Mẫu, Tật Ách and Tử Tức still have zero claims.
- Independent oracle: eight published calendar cells with Hong Kong scope, mathematical age examples and explicit predicate/conjunction contracts. Full historical/brightness/source truth remains unverified.
- Mutation effectiveness: selected detector sample improved 9/10 to 10/10; no remaining survivor in that sample.
- Source verification: unchanged. Roadmap reports Source Review 0/19 research candidates; the 14 claims are unscored by that process. No expert verification or additional source decision was created.

Selected [execution coverage metrics](independent-validation/coverage.json) are retained separately from the eligibility and mutation reports.

## 7. Claude handoff: reproduced semantic gaps, no runtime correction

An independent read-only reviewer reproduced the following existing [claim-audit](CLAIM_QUALITY_AUDIT.md) contexts using the fixed cohort. Inputs are civil day/month/year, integer clock hour, gender −1. These are pending domain-owner handoff notes; they were not sent to an unidentified Claude session or turned into production changes.

1. **Medium, source completeness; claim #2.** `15/3/1984, hour 0`: Tài Bạch at Hợi contains Tử Vi, Thất Sát, Địa Không and Địa Kiếp, but none of Kình/Đà/Hỏa/Linh. Actual current eligibility is false. The source audit identifies 空劫 in the broader adverse list; extending that list would make six cohort charts relevant. Oracle: source-scoped clause analysis in the existing audit; **broader eligibility remains UNVERIFIED pending alias/scope adjudication**, whereas false is correct for the approved four-star subset. Claude should adjudicate scope/aliases, not treat this as authority to broaden the rule.
2. **Medium, cohost context; claim #9.** `15/11/1986, hour 0`: Nô Bộc at Thìn has Lương+Cơ and the opening-note predicate is eligible. The audit records a distinct adverse Cơ cohost branch; 18 eligible cohort charts carry that context. Oracle: existing source-audit branch distinction. Expected integrated interpretation is unresolved; opening-note eligibility is unchanged.
3. **Medium, branch/cohost context; claim #11.** `15/12/1988, hour 12`: Điền Trạch at Dậu has Cơ+Cự and is eligible. Ten eligible charts have that Dậu cohost context, with a distinct source branch. Expected integrated interpretation is unresolved.
4. **Medium, cohost context; claim #14.** `15/1/1984, hour 18`: Phu Thê at Dần has Tướng+Vũ and is eligible. The audit records 28 such cohost hits and an adverse cohost clause. Expected integrated interpretation is unresolved.
5. **Medium, verse vs approved commentary; claim #1.** `15/2/1994, hour 0`: Mệnh at Dần has Tử Phủ/Giáp and is eligible; flanks have Đà+Hỏa and Kình+Linh. Both eligible cohort charts share flanking adverse context. The verse's no-sát condition is outside the approved commentary sentence. The exact scope remains a semantic decision; no unapproved exclusion was enforced.

No new confirmed production bug was established in the selected independent contracts. Previously documented pre-1800 corruption and pre-1582 Julian/Gregorian mismatch remain owner-controlled; this work does not change support policy. Source-context discrepancies are reproducible gaps for Claude, not automatic failing tests against intentionally narrowed claims.

## 8. Local verification and integration

Local Windows, Node `v22.23.2`, npm `10.9.8`. Backend unit tests run first in the existing runner, followed by integration tests and coverage-floor checks. No second test framework or browser test was added.

- Focused new property, eligibility, formation, loader-control and fixture-classification checks: PASS.
- Final bounded mutation command: PASS, 10/10 selected mutants killed.
- Backend `npm run test:ci`: PASS again after formation/loader controls, 95.38% lines / 91.36% branches. Coverage floors hold. Selected line/branch execution coverage: lunar 100/97.91%, placement 100/99.31%, condition evaluator 94.02/84.79%, rule engine 85.82/88.62%, combination matcher 96.14/86.85%, eligibility 98.96/94.38%, age helper 100/100%. These percentages are not independent domain correctness.
- Frontend `npm run test:ci`: PASS, 17 files / 413 tests, 98.19% lines / 92.67% branches. `npm run lint` and `npm run build`: PASS.
- Root `npm run docs:links:test` and `npm run docs:links`: PASS with this report, 828 Markdown files scanned.
- `RESEARCH_CI_BASE=681fcdbeb80673b3c1f875f71ee3c7c7ae8e4d2f node scripts/research/validate-research.mjs`: PASS, 2,169 frozen files, 187 records, 182 comparisons, zero problems and zero policy changes.
- `node scripts/research/freeze-research.mjs --check`: PASS, zero additions/changed existing files.
- `node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs scripts/research/citation-remediation/planner.test.mjs scripts/research/citation-remediation/plan.integration.test.mjs`: 85 tests, 84 PASS, zero failures, one existing platform symlink test explicitly skipped on Windows. That behavior remains unverified here, not a PASS.

The existing integrated suites exercise default chart behavior, internal operators, opt-in age/default non-derivation, HTTP withholding, allowlist DTOs, source-binding integrity and real API contracts. No hosted result is inferred from local checks. Browser E2E was not run: these changes introduce no browser-specific risk. Container/staging/deployment checks were not run; deployment is outside the request's permitted scope.

Environment recovery: sandbox npm installation failed with `Exit handler never called`; locked dependency installation succeeded with required access. Sandboxed backend/research tests could not create temporary `.git/config`; both succeeded on rerun with access as recorded above. A first local research command used a short base SHA and was rejected; rerun with the required full SHA passed. No assertion, threshold or test was weakened.

## 9. Independent review and delivery

Independent read-only reviewer examined contracts, properties, harness, source provenance and fixture classification. Confirmed issues: Windows preload URL, leap mutation anchor and synthetic fixture grouping. All three were fixed and independently rechecked. Reviewer independently reproduced zero mismatches over all 16,128 eligibility decisions, verified actual loader mutation application and verified the added formation detector. Written report and evidence artifacts were reviewed with no remaining blocker. Dimensions covered correctness, tests/provenance, tool security/reliability, light performance, maintainability and residue; there is no production runtime/UI change. Delivery identifiers are recorded with the final delivery.

Implementation/evidence commit: `3ac12c435d97c4af66f21b07e5c118b81b630656`. A final documentation commit records delivery state. The [Draft PR description](independent-validation/DRAFT_PR.md) is prepared locally for `hptbee/b3_tuvi`, head `codex/independent-engine-validation`, base `main`.

No PR URL exists: automatic approval review rejected `git push -u origin codex/independent-engine-validation`, citing source/evidence export and insufficient authorization/destination trust. No push or external PR creation occurred; explicit user approval is required to proceed with that rejected action. No workaround was attempted.

Hosted status: NOT RUN for this local branch. GitHub CLI authentication reports an invalid token. The connector's baseline combined-status response contained no statuses, which is insufficient to establish baseline CI success. No hosted CI success is claimed here.

## 10. Remaining gaps and outcome

The selected executable contracts pass, but broad domain verification remains **UNKNOWN / INCOMPLETE**: no expert goldens, no independent full-range Vietnamese calendar oracle, no exhaustive mutation analysis, no oracle for every formation/minor-star/brightness rule, no source-modifier adjudication and no release approval. The Windows symlink check and hosted CI are unverified. This evidence does not make the product release-ready.
