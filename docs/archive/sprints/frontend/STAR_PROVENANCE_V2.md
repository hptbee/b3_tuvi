# Star knowledge provenance compatibility

Baseline: `da73e209ca51bb90ef988f59d76e395d1f7eb6d9`. PRs182/186/187/188 are merged; no open PRs at discovery. Existing legacy worktrees were inspected and left intact. Runtime changes are frontend-only; one existing backend first-release test is tightened to the requested mandatory-provenance contract.

Plan: (1) require the exact shared Governance V2 provenance shape for released records, preserve it through main/supporting normalization and final presentation guards; (2) render the unverified sentence once near the meaning, preserving complete prose; (3) honor the owner's preceding desktop centering request with a compact nonmodal star inspector, preserving mobile sheet and separate palace overview; (4) update synthetic fixtures, add malformed/provenance/identity/state coverage; (5) run frontend tests/lint/build, first-release backend checks, a few browser geometry/disclosure checks and independent UX/engineering reviews; (6) open focused PR A targeting main.

PR B will independently integrate contextual palace readings against merged PR188. Both PRs use the identical small public provenance normalizer so each remains independently buildable from main; neither PR contains the other's adapter or presentation feature. The shared file addition becomes a no-op for the second PR after either merges.

Contracts: `RELEASE_GOVERNANCE_V2.md` section9.2 and public API sections12–13. Released records require exactly authenticated status without note, or unverified status with the exact canonical public sentence. No publication or research inputs are modified.

## Implementation

`publicProvenance.js` accepts exactly the two public shapes, snapshots/freeze returns and rejects wrong values, missing/extra fields or altered disclosure. Both adapters require it for released content and retain `record.provenance`; withheld remains concise and drops content. Final presentation guards also require valid provenance. `PublicProvenanceNote` displays the exact unverified note once in Quick View, with shared complete reading suppressing a duplicate. Standalone main/supporting full reading also shows it once. Authenticated/withheld states show none. No model, reviewer, rights, digest or research metadata reaches presentation data.

Desktop `kind="star"` uses a compact centered nonmodal inspector (420px maximum), honoring the owner's immediately preceding request. Palace side inspector and mobile sheet remain distinct. Focus, Escape/Back, progressive detail and print exclusion stay intact. Synthetic released fixtures now include explicit valid provenance; no live grant, artifact or ledger was edited.

## Verification

- Full frontend: `npm run test:ci -- --maxWorkers=1 --minWorkers=1`: **969/969 tests,45 files**. Coverage98.43% statements/lines,94.35% branches,95.07% functions. No configuration/floor changes.
- Focused provenance/adapter/render checks:223 tests pass, independently rechecked. Product review independently ran80 focused tests; overlapping results are not summed.
- `npm run lint` and `npm run build`: PASS. Build JS426.83kB/133.95kB gzip; CSS99.36kB/18.52kB gzip (sizes, not runtime-performance measurements).
- Required backend `node --test test/starReleaseRuntime.test.mjs test/supportingStarRelease.test.mjs`: **21/21 PASS**. One obsolete test expected a released envelope without provenance to be available. It now asserts invalid_response without provenance, requires available with exact valid provenance, and preserves all committed-release blockers. No backend release evaluator/runtime changed.
- Focused browser: `npx playwright test --config=playwright.provenance.config.js --workers=1`: **2/2 PASS**. Real mounted backend plus route-local synthetic released/withheld fixtures; desktop1280/mobile390, exact note count, full adverse paragraphs, center geometry,200% text, Escape. The entire E2E suite was not expanded/run for this task.
- Docs link tests/check and `git diff --check`: PASS. Initial concurrent broad runs suffered unrelated timeout cascades; the sequential final run passed without increasing timeouts or changing assertions.
- Initial sandboxed build could not read the isolated checkout; rerunning with workspace access passed. This was not counted as a build pass until rerun.

## Independent reviews and visual evidence

The owner explicitly approved the narrow correction to PR188's existing backend test after its ownership was identified. That exception covers only the test assertion; no PR188 backend runtime file is changed.

Separate Product/UX and Engineering/Security passes, followed by fresh rechecks, found no remaining confirmed HIGH/MEDIUM implementation findings. The obsolete contract-test expectation was resolved and reverified. Product review inspected `.b3/autodev/star-provenance-v2/released-1280.png` and `released-390.png`; these local ignored screenshots show centered compact desktop reading, readable single disclosure and mobile continuation with stable controls.

Limits: synthetic released text demonstrates engineering compatibility, not source authentication or astrology. Chromium only; no physical touch, Safari/Firefox or live screen-reader run. No publication, release activation, merge or deployment. PR B stays separate and is based on merged PR188.
