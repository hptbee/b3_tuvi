# Explicit Claude handoff — independent adjudication audit

Baseline: `fc7278bc2d5edf849d88d8cf8efc5f52ebb911e8`. This repository artifact is the coordination channel; automatic receipt by another chat is not assumed. No runtime, approved wording, source binding, grant or approval record was changed. Recommendations remain provisional AI findings, not expert, legal or release approval.

## DOM-01: blanket R-CO exceeds the source evidence

- Severity: medium interpretive risk; confidence high that the inspected digital paragraphs do not expressly encode one universal override algorithm. Historical/philological certainty remains limited.
- Evidence: exact iztro pin `2f00e2ab0c80b1632e55bc362f2ae26e121245cb`, `docs/zh_TW/learn/ancientBook-2.html`, Tài Bạch/Tử Vi and Nô Bộc/Huynh Đệ/Phu Thê entries. [Source evidence](source-evidence.json) identifies full local contexts and access limits.
- Reproduction: read the entire Tài Bạch Tử Vi paragraph including its second HTML paragraph, then compare the trailing adverse clauses of #12–#14. The adverse clause in #2 precedes the detailed cohost branches. A favorable attribute and a later discord attribute can coexist; valence alone is not logical contradiction.
- Actual proposal: one opposite-direction/adverse-function precedence policy. Expected: label that policy as an experimental conservative-withholding choice; preserve alternative attribution/context/cohost readings instead of treating it as a source theorem.
- Required correction: in a separately owned packet/recommendation revision, expose the policy inference and its counterarguments. No production predicate change is requested or authorized here. R-CO verdict is CONTESTED; R-ZONE is supported only as a bounded engineering convention.

## DOM-02: wife-perspective does not entail owner-sex eligibility

- Severity: medium interpretive risk; confidence high in the inference gap, not a claim of expert translation.
- Evidence/locator: pinned Phu Thê/Thiên Lương full paragraph and adjacent explicitly gendered entries, `juan2/夫妻宮/天梁`. The passage describes a wife/relationship perspective; it does not expressly name the product's `gender:1` chart-owner predicate.
- Reproduction: independently evaluate `13G-male+B-host`; it gives 30 of 96 current charts. Changing sex in a real witness changes that hypothetical selector, but it supplies no new textual entailment.
- Actual recommendation introduces a necessary male-owner gate. Expected: distinguish speaker/subject/relationship perspective from owner sex; mark the necessary-condition inference CONTESTED and ABSTAIN pending a documented policy/source decision.
- Required correction: preserve alternative historical-attribution and separate adverse-tail readings; do not encode the sex gate from agreement or counts alone. A neutral rewrite would be a reconstruction requiring separate review.

## DOM-03: counts and tables do not resolve ambiguous syntax

- Severity: medium evidence risk; confidence high that the available evidence leaves competing parses.
- Exact source targets: `juan2/官祿宮/巨門` (#7's adverse tail after a debilitated-state clause), `juan2/夫妻宮/天相` (#14's Liêm/temple exemption), and `phu-giai/57` (#1's verse versus Giáp commentary).
- Actual/expected: all 61 packet counts can reproduce while tail attachment, temple subject and “Sát” identity/zone remain unresolved. A smaller lost cohort, a vacuous exemption or repeated correlated passages cannot select a grammar reading.
- Required correction: retain #7 CONTESTED and #1/#14 INSUFFICIENT_EVIDENCE; keep source confidence distinct from predicate reproducibility. No current packet was observed activating an interpretation. Brightness Q-BR-02/03/04 has no selected recommendation to approve on Claude's behalf.

## Engineering status: two fixes verified, two prior defects remain

- **SHADOW-D01 fixed for the reproduced input:** 10,000 nested JSON `not` nodes now return structured `INVALID_SCENARIO`/bounded-data rejection. New registered regression checks that exact result. This does not establish all aggregate runner inputs are bounded.
- **V1-H01 fixed for all twelve previous pilot probes:** `node backend/scripts/verificationV2Diagnostics.mjs` now exits 0 with structured malformed-relation rejection. No full claim of accessor/proxy safety follows.
- **SHADOW-D02 still FAIL**, low internal robustness severity/high confidence: an enumerable throwing `approval.reviewers` getter is executed by a caller-supplied brightness profile. Expected: descriptor-safe bounded data validation without invoking it. The current hardening test accepts some thrown errors as closed; that does not prove the original no-accessor contract.
- **SHADOW-D03 still FAIL**, medium internal approval-shape severity/high confidence: `const reviewers=['ONLY-ONE']; reviewers.length=2;` satisfies relation/brightness approval checks. The synthetic relation can acquire internal `CONTRADICTION` effect; the synthetic profile serves grade `B`. Expected: dense arrays of two actual distinct identifiers, otherwise no active effect/usable grade. JSON-null controls reject correctly.

Reproduce D01/D02/D03 with `node backend/test/fixtures/semanticShadowFindings.mjs` (exit **1** because D02/D03 remain open). Exact outputs are retained inside [engineering evidence](engineering-evidence.json). Getters/holes require in-process JavaScript objects; no public exploit, real approval or claim release was established. Required owner fixes are safe profile/approval snapshots and dense-array checks before count/distinctness. Preserve version/content/inference/edition gates and no fallback. These desired-contract failures are not hidden by registering unsafe behavior as a green test.

## PUBLIC-404-TODO — pre-existing privacy regression is still open

- Severity: medium privacy hardening; confidence high in the reproduced behavior. The caller's own requested path is reflected; no disclosure of internal claims, prose or another user's stored data is demonstrated. Accordingly this is not classified as an unauthorized interpretation release/CRITICAL finding.
- Existing `backend/test/logPrivacy.integration.test.mjs` contains a failing TODO for the behavior; full CI exits 0 despite that failed assertion. It is not a passing privacy guarantee.
- Exact reproduction: `node backend/test/fixtures/adjudicationPublic404Findings.mjs` (exit 1), `GET /AUDIT_PRIVATE_PATH_19C2`. Actual: 404 `text/html`, path echoed, no Cache-Control; captured console methods do not contain the sentinel. Expected: JSON 404 without path reflection and with no-store. This probe does not establish a quantitative response-size bound.
- Required owner fix: terminal privacy-safe 404 handling outside `/api`, followed by this probe and the existing TODO assertion as a real passing regression. Do not remove or weaken its assertion. [Machine evidence](public-404-findings.json) keeps this separate from semantic public-isolation checks. No runtime fix is made here.

## Public/default invariants and delivery recommendation

The independent literal oracle verifies 16,128 actual shadow/current decisions, splitting 14,976 adapted comparisons from 1,152 formula-delegated observations. Cohort remains 647/1,152 charts, 770 hits, fourteen withheld claims and zero releases. Formula delegation is not a second independent formula implementation. Exact empty RECORD_GRANTS and unchanged default/public output are asserted.

Real HTTP checks exercise 28 shadow records and 122 diagnostics around eighteen JSON requests, twelve activation attempts, twelve nonexistent diagnostic-route probes and six restricted-meanings probes. `/analyze` and `/ask` reveal no internal claim IDs/prose; SQLite writes and sensitive console logs remain absent in the tested boundaries. Permitted structural/time calculation provenance remains governed by the existing public contract.

There is no confirmed HIGH/CRITICAL interpretation/data exposure requiring a formal request-changes review on an open PR at this baseline. The existing 404 privacy failure is nevertheless an explicit required correction, not a global public-safety PASS. #151 is already merged; its review and required follow-ups are recorded in [PR_REVIEW.md](PR_REVIEW.md). If a new activation/adjudication Draft PR appears, review its exact SHA and source argument against these findings before changing defaults. Final recommendation: **ABSTAIN on disputed semantic activation, profile approval and public release; continue closed, source-scoped experiments and repair the two open internal boundaries and existing 404 privacy failure.**
