# Public star-reading regression QA

Main baseline: `c52fb6cddd13001a6154a490a71c4c6a2421f6ce`. Inspected major-star campaign `8bdf5549ef087ad8c12b5aef26b5613fed078bbc`; supporting campaign initially matched main and advanced to `c9a7c50b6396ed09b79f05af4d1fa5b8ec9533fc` during verification. No campaign branch, runtime implementation, source packet, release artifact, ledger, decision, frozen file or shared roadmap was edited.

## Findings and test additions

These are regression-coverage gaps, not confirmed exploitable production defects. No HIGH/MEDIUM production defect was reproduced in the new cases.

- **QA-01 / MEDIUM coverage risk — covered:** existing forged query/header checks principally exercised already released Lộc Tồn. Added exact allowlist-envelope checks on **all 14 actually WITHHELD records** among 51 canonical supporting stars, alongside 37 released peers. Forged query flags, bearer/role/internal headers and HEAD must not disclose content. The index must remain byte-identical. No hard-coded cohort-size assertion or release grant was added.
- **QA-02 / MEDIUM coverage risk — covered:** unit tests rejected damaged digests, but no mounted HTTP regression paired one damaged released entry with an intact released peer. Added an isolated synthetic post-review prose mutation retaining the old digest. Individual and index routes must withhold the damaged entry and never expose its canary, while the peer still serves its complete original content. No canonical approval or content was written.
- **QA-03 / MEDIUM coverage risk — covered:** added React selection races. A client deliberately ignoring cancellation may finish a previous star's released response after selection changes; the current withheld state must remain. Already displayed content must disappear immediately, before the next star's withheld/invalid/network result arrives. Valid normalized released fixtures, visible initial content, exact terminal messages and retry-button assertions prevent empty-render false positives.

Existing coverage reused: supporting schema/digest/provenance and reviewer gates, V3 trusted authority and real-chart positive/negative/co-host/unresolved cases, functional-palace identity and server order, optional general knowledge, transport failures and privacy boundaries. General supporting knowledge is not treated as a contextual chart reading.

## Reproduction

```sh
node --test backend/test/supportingStarRoutes.integration.test.mjs
node --test backend/test/supportingStarRelease.test.mjs backend/test/v3PublicGateway.test.mjs backend/test/v3DomainServed.integration.test.mjs
node --test backend/test/aiReleasePolicy.test.mjs
npm run test --prefix frontend -- SupportingSelectionPrivacy.qa SupportingStarMeaning supportingStarKnowledge StarQuickView.test ContextualReadings.integration --maxWorkers=2 --minWorkers=1
npm run lint --prefix frontend
node --test frontend/scripts/v3-preview-security.mjs
```

## Verification and limits

Main: backend **38/38** in four files (including 8/8 HTTP cases and real-chart V3/authority regressions); frontend **195/195** in five files; approval policy **25/25**; production/private isolation **7/7**; frontend lint and documentation links PASS. Supporting-feature compatibility results are recorded in the delivery PR.

Initial failures were in the new test fixtures, not production: an unsupported shortcut prop never opened the optional general-knowledge disclosure, and two expected error strings belonged to a different component. Tests now use the real disclosure action and exact existing status messages. No production behavior, assertion strength, test timeout or security gate was relaxed.

Initial test self-review checked non-vacuous withheld/mixed-state coverage, intact released positive controls, valid normalized fixtures, immediate and late-response assertions, source-free canaries, deterministic completion, and server/component cleanup. The final independent review is recorded below; no source approval is claimed. Full-project suites, feature/chinhtinh execution, hosted CI, browser E2E, Docker and deployment were not run. The graph discovery service reported no indexed project; targeted repository reads were used.

## PR #444 final revalidation (2026-11-08)

Rebased onto supporting integration `a6dff186940d905e3b55be2ca0dbfa5af9681389`, which adds canonical Lưu Hà: **52 records, 37 RELEASED, 15 WITHHELD**. The original 51/14 counts above describe the earlier baseline. All six new regressions pass on the expanded cohort.

Three pre-existing stale expectations failed the first compatibility run: a frontend literal cohort omitted Lưu Hà; a backend missing-record error expected the former last star; a synthetic CLI check expected 51 withheld records. The original integration files contain those same expectations. The test-only correction adds the literal `luu_ha: 'Lưu Hà'` identity and preserves exact equality, checks the actual deliberately removed fixture identity, and checks the exact canonical synthetic cohort count. No assertion or timeout was relaxed.

Final affected backend **50/50**, frontend **205/205** across seven files, production/private isolation **7/7**, lint and documentation links PASS. A separate read-only security-review agent independently inspected the complete five-file diff, ran HTTP **2/2** and React **4/4**, and found no confirmed HIGH/MEDIUM correctness, privacy or security issue. This is an engineering review, not editorial/source/release authority. No runtime, production, release, research or campaign-owned implementation file changed.
