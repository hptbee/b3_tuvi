# Explicit repository handoff to Claude — semantic engine V1 validation

Baseline `0161af342d5b2fb962c12c8a491dc8f5f2afa80c`. This document is the coordination artifact; delivery to another chat is not assumed. No production predicate, source decision, research manifest or approval policy was changed. Full evidence and oracle limitations are in the [report](../SEMANTIC_ENGINE_V1_VALIDATION_REPORT.md).

## V1-H01: pilot relation validation remains defective

- Severity medium; confidence high; scope internal knowledge validation, with no established public HTTP exploit.
- Exact input: start with the valid live bundle, set `pilot.claims[0].contradicts` or `.supports` to each of `1`, `{}`, `true`, `0`, `false`, `''`. Run `node backend/scripts/verificationV2Diagnostics.mjs` (intentional exit 1). [Twelve cases](pilot-metadata-findings.json) preserve actual/expected outputs.
- Actual: first three per field throw TypeError; last three per field are accepted as empty relations.
- Expected: a provided nonarray field returns structured validation errors. Missing optional metadata is a separate valid case.
- Oracle: synthetic shape contract for list-valued relation metadata; not a real contradiction or source judgment.
- Required fix: shape/item validation before the existing pilot relation iteration in `backend/src/knowledge/validateKnowledge.js`. Keep source decisions and public release gates closed. Duplicate/self-edge policies require explicit scope, not inference from this defect.
- Unresolved assumption: production HTTP exposure is not demonstrated. This report does not label source ambiguities as vulnerabilities.

## V1-H02: integration scope and opt-in #145 evidence

- Prior missing #139 framework is closed: head `9b0d7e2` is on main through #141. Original stacked merge `ecc0c03` is not an ancestor, which does not negate the head's actual integration. Framework/test contents are identical.
- #145 merge `536be447fea0c012b61f33df91bd7fbe2112fc6e` targets `claude/land-contradiction-framework`, not main. Severity low for bookkeeping; high confidence from Git/PR metadata. Integrate explicitly if the sprint requires it on main.
- Exact snapshot reproduction: detached worktree at that SHA, install backend dependencies, copy this branch's `backend/scripts/verificationInterpretationLinkCompatibilityV1.mjs` into its scripts folder, run it plus `node backend/test/claimSemanticsContract.test.mjs` and backend `npm run test:ci`.
- Actual/expected: all ten existing contract cases and 26 malformed/self/dangling per-field boundaries reject or accept as specified; valid references and default bundle parity pass. Full snapshot backend CI passes. These are synthetic structural oracles. The CLI is intentionally not registered as a baseline-main test, where the opt-in path is absent.
- This snapshot is not a combined-main overlay; the new V1 scenario/reliability suite was not copied into it. Inactive contract keys do not establish an executable source grammar or repair H01's separate pilot path.
- Minor documentation fix: PR #145 body says 6 complementary + 5 different-context + 8 unresolved candidates; machine data/tests are 6 + 4 + 8 = 18. Correct the body to match actual artifacts. Confidence high; no runtime change requested.

## Seven-claim results for the owner

Run `node backend/test/semanticScenarioV1.test.mjs`; add `--report` to regenerate [domain evidence](domain-evidence.json). All 61 packet readings, 311 positive/negative examples and ten optional-note counts independently agree; there are zero packet discrepancies to correct. Evidence includes exact gained/lost/positive/negative inputs and source digests.

- #1: adverse set and host/related/flank scope remain distinct source decisions.
- #2: alias membership, cohost exclusion and sole-major attachment remain distinct hypotheses.
- #7: Mão scope is preserved; brightness/source binding remains unresolved.
- #9: optional Cơ note and mandatory cohost exclusion are separate; no precedence decision is fabricated.
- #12: mandatory exclusions and optional notes do not silently interchange.
- #13: combined `13G-male+B-host` has 30 eligible charts, versus 96 current.
- #14: combined `14P-T+male` has 29, versus 114 current. Liêm/Vũ alternatives explicitly bracket assumptions; neither computes source brightness.

Classification: independent literal selection mathematics relative to engine placements. Confidence is high for computed packet comparisons, unresolved for the source interpretation choice. Required next step is a named owner/source decision, not adopting a filter because its count agrees. Keep seven owner-unselected records and one source-unresolved record unresolved until that decision exists.

## Review and release invariants

Review fixed a test-only defect: unknown/malformed/sparse star operands now return `UNRESOLVED`, and experiments cannot be relabelled as canonical current behavior. Nine operand/four relabelling boundaries pass, with unchanged counts. No production patch is requested for this corrected fixture issue.

Fourteen claims remain withheld; 647/1,152 charts, 770 internal hits and zero public releases remain unchanged. Selected mutation evidence is 24 killed, zero survived/invalid/incomplete; not exhaustive engine assurance. Calendar additions are selected modern instants and event dates, not expert chart goldens or historical calendar approval. Preserve those distinctions when citing this evidence.
