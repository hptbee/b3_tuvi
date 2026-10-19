# repin-adjudication (B1 — re-pin verification)

This folder holds the B1 verification of `source-reproducibility-v3/repin-850734/REPIN_MAP.json`:

- independent review of the 37 entries flagged `humanReviewRequired`;
- a mechanical re-check of all 137 entries.

It is an AI review only, and **no human review has taken place**. Nothing in it rewrites a frozen record, applies a citation replacement or authorizes release. Nothing is SOURCE_VERIFIED.

## Files

| File | Content |
| --- | --- |
| `REPIN_ADJUDICATION.json` | All 137 entries. Each has its mechanical re-check, `locatorFinding`, `triageLabel`, `status` and `releaseAuthorized: NO`. The 37 flagged entries also carry a full `review` block: witness identity, claim paraphrase, supporting and conflicting evidence, confidence and its basis, `uniquelyDetermined` with proof, `claimSupported`, `humanAdjudicationStillNecessary` with `humanAdjudicationScope` (beyond OD-1 only; `false` is not approval) and next action. It also has `counts`, `resolutionProofs` (P1–P5, with P4b/P4c) and `sectionHeadings`. |
| `ADJUDICATION.md` | Concise assessment and open human questions. |
| `counts.mjs` | Read-only re-check, described under "What counts.mjs checks" below. |

## What counts.mjs checks

- **Without `B3_SCRATCH`:**
  - recomputes the counts;
  - checks the entry set and carried-over fields against REPIN_MAP;
  - checks the label and status vocabulary and that the review fields are complete;
  - checks that no cited passage of 4 or more characters appears in this folder;
  - checks that `850734` sits at every recorded line and column.
- **With `B3_SCRATCH=<session scratch root>`, it also:**
  - re-hashes the four wikitexts and the zh-hant render;
  - re-checks every span: literal and folded hits, matched line, boundary, the near-match search that does not use the pair table, clause parallels, and render counts;
  - re-checks the section attributions and the resolution proofs.

## No passage text

No passage text appears in this folder. Spans are identified by REPIN_MAP occurrenceId and span index, sha256, length and locator. Proof tokens are slices of REPIN_MAP spans, identified by sha256. Section names and single script-pair characters do appear.

## Evidence receipt

**Commands.** No git commands were run and no network requests were made.

1. `python -I -X utf8 <scratch>/cr/B1/check.py <repo> <scratch> <scratch>/cr/B1/check_out.json`
   - This is the independent re-check.
   - **Revisions.** All four revisions re-hash to the v2 values. The render sha256 also matches.
   - **Spans.** All span counts agree with REPIN_MAP.
   - **Failures.** 0, apart from 1 file-hash drift (`scripts/research/frozen-research-manifest.json`).
2. `python -I -X utf8 <scratch>/cr/B1/build.py <repo> <scratch> <scratch>/cr/B1/check_out.json REPIN_ADJUDICATION.json` wrote the JSON.
3. `node counts.mjs` gave exit 0 and `errors: []`.
4. `B3_SCRATCH=<scratch> node counts.mjs` gave exit 0: `spanChecks: 111`, `proofChecks: 10`, `errors: []`.
5. **Negative controls.** `python -I -X utf8 <scratch>/cr/B1/neg.py` built copies under `<scratch>/cr/B1/neg/`, each with one change, then ran `counts.mjs` with `B3_SCRATCH` on each. Each control exited 1 with the expected error:

| Control | Change | Result |
| --- | --- | --- |
| m1 | span hit count altered | exit 1 |
| m2 | proof lines altered | exit 1 |
| m3 | passage pasted into ADJUDICATION.md | exit 1 |
| m4 | triage label altered without updating the counts | exit 1 |
| m5 | false section attribution | exit 1 |

Node v22.23.2 and Python 3.10.0 were used. `<scratch>` is the session scratchpad root; the wikitexts are at `<scratch>/sv2/D/net/`.

**Inputs**

All values are sha256 over LF content. Wikitexts are hashed as raw bytes, the convention of the recorded pin.

| Input | sha256 |
| --- | --- |
| `citation-readiness-v1/CONTRACT.md` | `22b5296c16707b61b8cca33c986058f0ff00716cf95d5d5a6b0e3f7edbe2d1df` |
| v3 `repin-850734/REPIN_MAP.json` | `6382fd1a520398aea48127045a9903750f8ec2d2b7b11edc39a6bc58c6019035` |
| v3 `repin-850734/README.md` | `48880447b5de7c4f06b13e80b1b0595ac2df18b8d3375dad3c107b01ccb6428e` |
| v3 `repin-850734/counts.mjs` | `680b09baa1464df6cd35f094b7d4498a6fbe6fe7dafe98e703e04d463025aaa4` |
| v3 `HUMAN_VERIFICATION_QUEUE.md` | `71ae50394f57c41cbe774df2402b3d55b545f95e53ac56c486684e31d17df8c7` |
| v2 `REVISION_EVIDENCE.json` | `82475f7d7e0a2cf6c40dad3122e90a6da9adb502fafc99e76204305ffb113f26` |
| v2 `TRANSCLUSION_850734.json` | `e77b081b02de488421642bfdef76f4f05c60f1e5b862bfccd06b5e0120c1ea15` |
| `B3_S9_ADJUDICATION_EVIDENCE_21.json` | `92f101f0f675b2e0fdd7fa5242c2437ec2f6b84371e3976a6102bf1f713889cf` |
| `docs/archive/prompts/B3_S9_ADJUDICATION_EVIDENCE_21.md` | `2ffe580afec37bf6a6866ffcb6e49585d2e5c18cecc27699f64b1c2b9f48b1b6` |
| `scripts/research/frozen-research-manifest.json` (now; differs from REPIN_MAP `files[]`) | `1b1ae43563bfbe5525c7def02f7276ad079a013862f568237d26b176b98489a8` |
| `rev7913704.wikitext` 卷一 (sha1 `b13e1db3…`) | `9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a` |
| `rev1963110.wikitext` 卷二 (sha1 `0e567caa…`) | `1e255c6ae99e6f89ae124ab342554ef1347fc8e68fb8908cba7290d1a38cbb72` |
| `rev2268626.wikitext` 卷三 (sha1 `c66d7a54…`) | `ed327a68253a89a6e8b2962932a16f75546826ffcdd2e9e4ac419ad0f389b03b` |
| `rev850734.wikitext` 全覽 (sha1 `2c7366e0…`) | `6eb372ff69b77069e4604194e0f484338db1a4e3a3512d3922ffd408eea040eb` |
| `rendered_850734_zh-hant.html` (context only, not a pin) | `0f7bed43db5c8f16eebd306ae88be05b9762c213a3c5a492bca77799c1d66d1c` |
| The other 60 cited files | as listed in REPIN_MAP `files[]`. All 60 match; only the manifest drifted. |

**Scratch scripts and intermediate data (not committed)**

| File | sha256 |
| --- | --- |
| `cr/B1/check.py` | `9e988010f23a39e3fe85275cbfcc8102368260babe3b88a312cc505dc7a2a767` |
| `cr/B1/build.py` | `fe42c9e25e55d3fc98bdac0cb9e4f23f3ef84a2786d38901e081045372395d7c` |
| `cr/B1/patch_r1.py`, `cr/B1/patch_md.py` (R1 fixes) | `e31c53c7358548d4ef7577d4f123a3d733731da2ae3e13c048151549d7e4d76b`, `b2d56a38e56d18dd88a6e32b23c439c080a1c15b78fad00af62052cb1d7716b7` |
| `cr/B1/neg.py` | `55669749c2203d74990e27987c7905410b5c4a7e3afb4fe69664f47592f884b3` |
| `cr/B1/check_out.json` | `33b9e32d6e74a68e1d56873dd9cfeda7e5b7fe117f604fba71c5b39620a21912` |

**Outputs**

| Output | sha256 |
| --- | --- |
| `REPIN_ADJUDICATION.json` | `fcb956ef8438b1a2e1be207c9f2886ee15dd722354b09cce5dd251bd710cf410` |
| `ADJUDICATION.md` | `1583912d774dd7bbf2720b7b0a65fdd8e3c4e0f2d5890cf722d1e5583ebff72c` |
| `counts.mjs` | `e7dd95ce3e0d0ec352252b6d0c651a5b2754323ce47913b0ca5e6b87bbbe578b` |

## Revision after reviewer R1

Reviewer R1 (an AI reviewer, not a human) raised one MINOR item and four NITs. All five were applied, with no change to any label or count:

- The Thạch Trung entries now say what each extra line does: support, widen or conflict.
- A `humanAdjudicationScope` field qualifies `humanAdjudicationStillNecessary`: it holds beyond OD-1 only and is not approval.
- The P4 limitation is stated, and the widened proofs P4b and P4c are added.
- R850734-106 now has its own paraphrase. R850734-107/108/109 share one corrected paraphrase, because all three records quote the same full sentence.
- P1 now cites the 太微賦 section attribution.

Both counts.mjs modes and the five negative controls were re-run.

## Limits

- **Folding.** It uses REPIN_MAP's hand-made pair table, which is not a full converter. The near-match search does not depend on the table and adds coverage, but cannot rule out every parallel. The table is known to lack 並/并.
- **Parallels.** The search covers span clauses of 4 or more characters plus the pattern names used in the proofs. It does not cover every paraphrase.
- **Claim judgments.** `claimSupported` judges only whether the cited passage supports the record's textual claim. Interpretation belongs to semantic adjudication.
- **Unflagged entries.** These were re-checked mechanically only; their `claimSupported` is NOT_ASSESSED.
- **Secondary sources.** The 108s pages and other secondary sources were not re-read.
