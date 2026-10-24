# Contextual Star V1: F1 engineering and release-safety review (summary)

**Reviewer.** Opus (claude-opus-5-5), an independent AI reviewer working in its own worktree. This is AI review, not human approval. It reviewed head `79ed716` of `claude/contextual-star-v1`. The reviewer delivered its findings as a report, and the Lead wrote this note from that report. The reviewer's reproduction scripts stayed in its session scratchpad and were not committed.

**Verdict.** No CRITICAL or HIGH finding. The release-safety properties hold. There were two MEDIUM latent validation defects and four LOW items; all are fixed in `5d718c9`, merged in `e2f3595`.

## Verified by reproduction

| Property | Evidence |
| --- | --- |
| Isolation | A module-resolution hook on `src/app.js`, `config/db.js`, `interpretation/pipeline.js` and `interpretation/analyze.js` resolved 97 files, none under `semantics/`. Public contract, star route, adapter-matrix and structured-analysis tests pass. |
| Docker | `.dockerignore` excludes `backend/scripts` and every research packet except `fortune` and `juan2-palace`. The contextual modules and profile JSON ship as dead code holding ids, trees and hashes only, with no prose. |
| Gate | `enabled`, `asIfEnabled` and `preview` all resisted these bypass attempts: getter, Proxy, Proxy descriptor trap, inherited value, non-enumerable value, `'true'`, `1`, `new Boolean(true)`, `__proto__` JSON. Caller profiles with `__proto__` or oversized trees are rejected; there is no prototype pollution and no input mutation. Editorial text never appears without `preview: true`, and then only on a MATCH. |
| Fail-closed charts | A null, empty, Proxy, lunar-less or inconsistent chart never yields a birth-stem MATCH. An unreadable chart makes every candidate UNRESOLVED. |
| Tứ Hóa leaf | An independent oracle checked 10 stems × 17 stars × 4 hóa × in- and off-target, plain and negated: 1,360 cases, 0 mismatches. UNRESOLVED occurs exactly on Canh Khoa, Canh Kỵ, Tân Quyền and Nhâm Khoa. Brightness is never MATCH. |
| Domain refactor | Run beside `origin/main`'s `candidateProfile.js`: 3,456 outputs identical, and 9 hostile profiles produce identical validation. |
| Determinism | Two runs, one on a structured clone of the chart, are byte-identical. There is no `Date`, randomness, locale comparison or environment path. |
| Gates | Applicability sha `f6ba17c8…`, 647/770. Star release: 0 released, 14 withheld. `--check` scripts cannot pass while stale. `verdictProvenance` is enforced. |
| Mutation | 20 mutants completed and 18 were killed. M12 and M19 survived; see L4 and L5. |

## Findings and resolution

| # | Severity | Finding | Resolution |
| --- | --- | --- | --- |
| M1 | MEDIUM | A `star_present(…, hoa_ky)` operand bypassed the school-variant abstention, because the engine places Hóa Kỵ from the runtime table alone. The linter rewarded that form. Latent: the committed profile used none. | Contextual trees reject Tứ Hóa stars as placement or brightness operands and require the `tu_hoa` leaf. `hoa_ky` was removed from `MALEFIC_STARS`. A new `namesMalefic` counts `tu_hoa{hoa_ky}` as a malefic. |
| M2 | MEDIUM | An anchor nested under `or` let a candidate match while its star was absent. Latent: every committed anchor was a direct conjunct. | The anchor must be the root or a direct conjunct of a root `and`. A resolver invariant now turns a MATCH whose star is absent into UNRESOLVED (`ANCHOR_NOT_PRESENT`). |
| L3 | LOW | A caller-supplied profile was reported as the committed one (`committedEnabled`). | `committedEnabled` is read from the committed profiles by id. `sources.*` carry `overridden`, `profileSha256` and `matchesCommitted`. |
| L4 | LOW | Mutant M12 survived: `asIfEnabled` truthy. | Gate tests for `1`, `'true'`, `{}`, inherited, non-enumerable and getter forms. M12 is killed. |
| L5 | LOW | Mutant M19 survived: the claim UNRESOLVED path was never exercised. | A stubbed-statement test (`CLAIM_BINDING_UNVERIFIED`, `CLAIM_CONDITIONS_NOT_EVALUATED`). M19 is killed. |
| L6 | LOW | The research validator skipped hashless locators and did not compare entry drafts with candidate trees. | The validator now treats hashless locators as malformed and checks draft trees and verdict, confidence and brightness vocabulary (`d84a751`). |
| — | LOW | `contextualReport` did not assert `notesLint.ok`. | It is asserted. |

Mutants M21 and M22 were re-run after the fixes and were killed. M23, a Proxy chart counted as readable, is equivalent: the snapshot itself rejects a Proxy before the guard runs.

## Not checked

The Docker image was not built and `deploy/smoke.mjs` was not run; CI's image job covers both.
