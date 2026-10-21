# Explicit repository handoff to Claude — validation V2

Baseline main: `1e82fb9e19eabecdae6b2ea4703ccf4c6740410d`. Findings distinguish executable defects from source/owner questions. No runtime formula, claim, source decision, research manifest or publication grant was changed. This file is the requested coordination artifact; it does not claim delivery to a separate chat.

## V2-Q01 — confirmed relation-metadata validation defect

- Severity: medium; confidence: high. Scope: internal knowledge metadata validation, not an established public HTTP vulnerability.
- File/function: `backend/src/knowledge/validateKnowledge.js`, `validateKnowledgeBundle`, relation loop around line 299.
- Reproduction: `node backend/scripts/verificationV2Diagnostics.mjs`. It starts with the valid live knowledge bundle and replaces one pilot claim's `contradicts` or `supports` value with `1`, `{}`, `true`, `0`, `false` or an empty string. Twelve independent desired-contract probes are retained in [metadata-findings.json](metadata-findings.json). Exit 1 is intentional evidence of the unresolved defect, not a passing check.
- Actual: noniterable truthy values throw `TypeError`; falsy nonarray values silently become an empty list and are accepted. No production file is written.
- Expected: a provided relation field that is not an array of claim-ID strings is rejected through the validator's structured error result. Optional absence is distinct from a provided malformed value.
- Oracle: documented claim-link fields are lists; the validator already returns `malformed_json` for malformed top-level collections and `broken_reference` for missing link targets. These are synthetic engineering cases, not real contradiction declarations or a source decision.
- Recommended correction: validate field shape and item types before iteration, then validate references. Add focused tests for truthy/falsy nonarrays, empty/invalid items, optional absence and valid/dangling lists. Decide duplicate/self-edge policy separately; it is not assumed by this finding. Extend interpretation-registry validation only under an explicit ownership decision. Preserve release gates and avoid inventing relations.

## V2-I01 — confirmed #139 integration gap

- Severity: medium; confidence: high. Scope: main's integration and evidence inventory.
- GitHub PR #139 reports merged to `claude/claim-semantics-08-14`, merge `ecc0c036d4992c6c5b96970231b126a6cef29f38`. `git merge-base --is-ancestor ecc0c03 1e82fb9` exits 1. The framework document and original test are absent from main. All other requested PRs #128–#138 and #140 are in the baseline history.
- Expected: if the sprint requires #139 on main, integrate its four files through an explicit PR and run the relevant checks. Do not equate GitHub `merged` into another branch with main ancestry.
- V2 tests independently cover the existing runtime's unresolved-edge behavior and add public-projection invariance. They do not silently copy #139 or change its ownership.

## V2-D01 — #139 framework precision (documentation)

- Severity: low; confidence: high for textual mismatch, not a semantic adjudication.
- Accessible target: `git show ecc0c03:docs/engineering/CONTRADICTION_FRAMEWORK.md`, section 2, claim #9.
- Actual: the framework asserts that textual scope includes cohost charts; the merged semantic audit [CLAIMS_08_14](../claim-semantics/CLAIMS_08_14.md), section 2, explicitly distinguishes absence of an exclusion from proof of inclusion. Both leave precedence to the owner.
- Expected/recommendation: retain that distinction in the framework. It also describes rendering both sentences without stating the internal opt-in boundary. Qualify rendering as internal and retain the public-withholding statement. No source question is resolved by editing this wording.

## Seven adjudication targets — executable preparation, not approved changes

[Candidate evidence](candidates.json) preserves before/after membership and first real gained/lost/retained/negative witnesses. `backend/test/fixtures/semanticCandidatesV2.mjs` contains only test filters. `backend/test/semanticRegressionV2.test.mjs` executes them while separately confirming all 14 current predicates and release withholding.

- #1: current 2 hits; excluding six adverse stars in host or tam phương removes 0; including flanks removes both. Outside-cohort `7/2/1984 h0 g1` is a separately labelled host-adverse latent example. Owner must settle commentary/verse authority, adverse membership and scope.
- #2: 22 current hits; six-star alias hypothesis gives 28 (+6). All six gains are cohost charts. Sole-major restriction gives 5 (−17). Alias meaning and attachment across cohost clauses remain undecided.
- #7: 18 Mão hits; host-six exclusion gives 14 (−4). Real Dậu near miss remains false for #7 and belongs to the separately scoped #4; source-brightness is not inferred from runtime brightness.
- #9: 92 current hits; excluding Cơ cohost gives 74 (−18). Whether the specific clause supersedes the opening is an owner decision, not a declared contradiction.
- #12: 88 current hits; host-six exclusion gives 45, adding Thiên Không gives 38, broadening to tam phương gives 15. These are competing scope/alias hypotheses, not interchangeable definitions of the source tail.
- #13: 96 current hits; host-six exclusion gives 56; male-perspective-only gives 48. These are separate scenarios, not a combined or approved restriction.
- #14: 114 current hits; host-six exclusion gives 62; union with Vũ gives 56; union with Vũ and Liêm gives 41; male-perspective-only gives 57. The two union scenarios bracket a Liêm exemption assumption but do not execute source-brightness logic or prove either reading.

Adoption after approval: identify the exact owner/source decision and reviewed operands; version the approved claim and its bindings through the canonical source gates; convert the selected scenario's gained/lost real witnesses into assertions against that approved runtime version; rerun the independent cohort and public boundary checks. Do not activate a filter simply because its count matches an audit.
