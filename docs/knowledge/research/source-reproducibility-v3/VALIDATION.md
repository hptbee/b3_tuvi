# Validation (source reproducibility v3)

## Process record

| Step | Commits |
| --- | --- |
| Contract and owner decisions (Lead) | `541a6b5` |
| Research, six agents in parallel | D `8ca6a64`, A `d208cd3`, F `71c5253`, E `c3c704d`, B `9cf2ab3`, C `9413347` |
| Fixes after R1 and R2 | A `a92f5a5`, D `f1d1e8f`, B `06d078e`, E `f08df92` (scope trim) and `507da2d` (WS1:843), F `2608053`, C `28d26e7` |
| Integration, validator and freeze (Lead) | the commit that adds this file |

Workers ran no git commands. The Lead checked each commit's scope, and every commit touched only its own directory.

## Independent reviews

### R1: textual evidence, high effort

**Result:** PASS. No BLOCKER or MAJOR finding.

**What R1 checked:**
- **Re-pin spans:** recomputed all 103 span-bearing entries, with 0 errors.
- **Sprint 9C:** replayed all 39 decisions. de-ngo-hung-do is consistent.
- **Qing excerpts:** all 430 committed lines are byte-exact against the revisions; this was checked before the scope trim.
- **T1 re-acquisition:** the hashes match.

**Findings, all fixed:**
- F was stale after E committed. F was rebuilt on E's final index.
- F's list of governing lines was incomplete. It now lists 25, of which 10 are committed.
- E's afterState mixed two tests. It now uses the stricter result.
- B cited the wrong frame. It now cites frame 72 L and the repo copy.
- B's TV-09 dependency was understated.
- **Overlong excerpt ranges.** Three ranges were longer than needed, because the ±2-line context had been merged across neighbouring citations. They were split, and E then dropped context lines altogether.
- **NITs.**
  - A: reworded the 兇/凶 note.
  - D: cites both authentication fields.

### R2: provenance, licensing and integrity, high effort

**First pass.** No BLOCKER. Two MAJOR findings, both fixed:

- **MAJOR 1: E's scope went beyond the owner's decision.** E excerpted 48 Qing rows that already had a repo copy. These came to 136 of 430 lines, including all of WS3. **The cause was the Lead's error:** the instruction to E included variant rows, which the owner had not approved. E trimmed the excerpts back to the 124 rows with no repo copy, and WS3 was removed. The 52 rows that already had a repo copy are left as owner option OD-4.
- **MAJOR 2: F's reassessment was stale.** It was rebuilt.

Minor fixes from the first pass:
- one builder hash was wrong;
- the character-count basis was unstated;
- the SR-C-01 versus SR-C-02 wording was wrong;
- B's receipt was missing a hash;
- D lacked the CRLF pin convention and its output hashes;
- B's old values were paraphrased;
- the licence background was unlabelled.

R2 independently confirmed:
- 156 hash claims;
- every REPIN_MAP locator;
- the 220 → 99 recount;
- the 96-row registry;
- no T1/V1/H1 text in the packet;
- the de-ngo-hung-do finding, backed by evidence.

**Follow-up on quotation-rights.** No BLOCKER or MAJOR finding. All 1,982 occurrences were relocated, the `sources.json` policy quotes are exact, and the option (c) blockers match the code.

The four minor fixes:
- the publicity wording is now consistent;
- "distinct" is defined: 1,111 by core hash, 1,229 by exact text;
- contiguity is now computed by exact search: 1,539 true, 441 false, 2 null;
- counts.mjs now checks the v2 reconciliation.

## Checks (final run, on `origin/main` 01eded0 + this branch)

| Check | Result |
| --- | --- |
| `validate-source-reproducibility-v3.mjs` with `B3_T1_TEXT` and `B3_V1_TEXT` set (copyright guards) | PASSED. Bibliographic names and star/formation identity labels are on an allow-list. |
| `validate-source-reproducibility-v3.test.mjs` | 7/7 |
| Each worker's `counts.mjs`, with and without `B3_SCRATCH` | exit 0 |
| `regenerate-t1-text-layer.py` on the re-downloaded PDF | pdf and text OK |
| `scripts/check-doc-links.mjs` | PASSED (720 files) |
| `RESEARCH_CI_BASE=$(git rev-parse origin/main) validate-research.mjs` | 0 problems; packetChecks 2 |
| `freeze-research.mjs` | run after this file was written: append-only, changedExisting 0 |
| `git diff --check` | flags trailing whitespace on 7 lines of `qing-excerpts/excerpts/ws2-1963110.txt`. These are **exact wikitext bytes**: the owner's decision and the revision sha1 require byte-exact copies, and `.gitattributes` declares `docs/knowledge/**/*.txt` as exact LF bytes. CI does not run `diff --check`. The bytes are kept on purpose. |
| Scope `git diff --name-only origin/main...HEAD` | only packet files and the frozen manifest; no backend, frontend or frozen packet |
| Research tests (`validate-research`, `audit-integrity`, `wave2-integrity`) | 61/62. Test 48 fails locally for the same reason recorded in v2 `CHECK_RESULTS.md`: under `core.autocrlf=true`, the test's temporary clone checks out CRLF, and the packet validators reject CR. The committed blobs are LF. **Check hosted CI before marking ready.** |

## Known limitations

- The T1 edition is unauthenticated, and the download came from the same machine and network.
- The copyright guards need text layers that are outside the repository, so CI cannot run them.
- The quote-selection judgements in the re-pin, and all boundary and contiguity labels, are AI-authored.
- The rights analysis is not legal advice.
