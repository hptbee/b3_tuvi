# Validation (source reproducibility v2)

## Process record

| Step | Commits |
| --- | --- |
| CP0: contract and T1 local-copy hash check (Lead) | `e80d105` |
| Research, run in parallel. Agents A–F were dispatched together; B and C started at once because the Lead had already regenerated the text layer. | A `afd3cd4`, C `6595c34`, B `bb1e91f`, D `00b025f`, F `b584a78`, E `9377f32` |
| R1 phase 1 fixes (T1 tracks) | `00525c3` |
| R1 phase 2 and R2 fixes | T1 `1d84413`, F `5d8e03d`, D `33e7cf5`, E `546b08a` |
| Integration, validator and freeze (Lead) | the commit that adds this file |

Workers ran no git commands. The Lead checked the scope of every commit, and each one touched only its own directory.

## Independent reviews

### R1: textual and historical evidence

Run at high effort, in two phases.

- **Phase 1 (T1 tracks): 0 BLOCKER, 2 MAJOR.**
  - Human-review triage was applied inconsistently between the batches. It now follows one rule: 11 + 8 rows flagged.
  - AI judgements were not labelled as such. They are now declared AI-authored and unreviewed, and EXACT is scoped to the text layer.
  - R1 re-derived **all 72 T1 rows** itself.
- **Phase 2 (D, E, F): 0 BLOCKER, 2 MAJOR.**
  - E's QING_WS2_ONLY claim was overstated. It is corrected to 11 of 22.
  - F's text was stale against D's results and has been updated.
  - R1 also confirmed with one live request that revision 1963110 matches, and confirmed which file reads 諸兇 and which reads 諸吉.
  - Rejected false positives are listed in its report, for example the 850734 count, which is correct within its stated scope.

### R2: provenance and integrity

**0 BLOCKER, 5 MAJOR, all fixed:**

1. F was stale against D.
2. F and B contradicted each other on Tý/Tỵ at L2311.
3. D and E classified 叠/迭 differently. It is now a `DISPUTED_PAIR`.
4. Some hashes had been computed over CRLF working-tree bytes. They are now computed over the LF-normalised content.
5. Classifications lacked a reference axis. `referenceAxis` has been added.

R2 also fixed several minors: count errors, wrong abbreviated hashes, and a stray CR in B's line hashes.

What R2 independently confirmed:

- every input hash, and about 1,000 locators;
- the 72 T1 ids, in V1 order;
- the full recomputed PAGE_MODEL;
- that only packet files changed;
- that every blob is LF.

## Checks (final run)

| Check | Result |
| --- | --- |
| `validate-source-reproducibility-v2.mjs` | see the commit message |
| `… with B3_T1_TEXT=<regenerated layer>` (T1 copyright guard) | see the commit message |
| `validate-source-reproducibility-v2.test.mjs` | see the commit message |
| `build-matrix.mjs --check` | matrix and inventory reproduce |
| `supporting-scratch/counts.mjs` | exit 0 |
| `regenerate-t1-text-layer.py` | PDF and text-layer hashes OK |
| `scripts/check-doc-links.mjs` | see the commit message |
| `RESEARCH_CI_BASE=$(git rev-parse origin/main) validate-research.mjs` | see the commit message |
| `freeze-research.mjs` then `--check` | see the commit message |
| `git diff --check` and scope | see the commit message |
| Research test suite | see the commit message, including the Windows test-48 note |

## Known limitations

- The T1 PDF was not re-downloaded: the served bytes are unhashed (OD-02).
- The T1 copyright guard needs the external text layer. CI cannot run it, because the text is not in the repository.
- The boundary and context labels are AI judgements.
- The Ming readings are AI-only.
