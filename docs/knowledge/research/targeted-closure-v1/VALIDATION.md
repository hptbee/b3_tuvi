# Validation (Lead, before the freeze)

These are the actual results on the packet content as committed. They cover structure, integrity and licensing checks only: no human or expert review, no MET gate, no release.

**Environment:** Windows 11, Node from the local checkout, branch `claude/tuvi-targeted-research-closure`, base `origin/main` = `a3e34e2`.

| Check | Command (from the repository root) | Result |
| --- | --- | --- |
| Packet validator, copyright guards off | `node docs/knowledge/research/targeted-closure-v1/validate-targeted-closure.mjs` | PASSED |
| Packet validator, copyright guards on | the same, with `B3_T1_TEXT` and `B3_V1_TEXT` set to local text layers (not committed) | PASSED (T1, V1) |
| Validator tests | `node --test docs/knowledge/research/targeted-closure-v1/validate-targeted-closure.test.mjs` | 4 pass, 0 fail |
| Worker self-checks | run by the validator (`r1-palaces/counts.mjs`, `r5-repin/counts.mjs`) | exit 0 |
| Whitespace | `git diff --check` | clean |
| Documentation links | `node scripts/check-doc-links.mjs` | PASSED (843 files) |
| Research CI | `RESEARCH_CI_BASE=<origin/main sha> node scripts/research/validate-research.mjs` | PASSED; problems 0; new packet validated: targeted-closure-v1 |
| Freeze dry-run | `node scripts/research/freeze-research.mjs --check` | wouldAdd 30, changedExisting 0 |
| Research regression suites, after a trial freeze, in an LF clone (`core.autocrlf=false`) | `node --test scripts/research/*.test.mjs scripts/check-doc-links.test.mjs <packet test>` | 68 pass, 0 fail |
| The same suites in the Windows CRLF working copy | as above | 63 of 64 pass. The clone-based test "real base-anchored CLI rejects manifest-blessed in-place evidence" fails under CRLF line endings. This is a known local artefact; it passes in the LF clone and on hosted CI. |

**After a trial freeze**, the research CI and `freeze-research --check` (wouldAdd 0, changedExisting 0) also passed in the LF clone. The trial commit was then reset locally. It was never pushed.

**Not run here:**
- **Backend `npm run test:ci`.** This packet changes no file under `backend/` or `frontend/`; hosted CI runs it.
- **H1 copyright guard.** No H1 corpus was available.

This file is written before the final freeze, and it is frozen with the packet. Hosted CI results are reported in the pull request, not here.
