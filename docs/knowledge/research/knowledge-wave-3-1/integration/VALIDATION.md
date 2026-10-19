# Validation (knowledge-wave-3-1)

## Process record

| Step | Commit | Scope |
| --- | --- | --- |
| CP0: baseline and contract | `f7cb1ab` | `integration/` |
| CP1B: conflict dossier (Agent B) | `f32d5e0` | `source-conflicts/` |
| Merge of `origin/main` `c687009` (PR #91/#92, Codex) | `4e48078` | no packet file; clean merge |
| CP1A: major-star comparisons (Agent A) | `a604c83` | `major-stars/` |
| CP1C: legacy audit and dossiers, phase 1 (Agent C) | `0f97d39` | `source-review/` |
| CP2B / CP3B: B fixes after critique; 閑宮 qualification | `56719cf`, `ff3bde7` | `source-conflicts/` |
| CP2A: A fixes after critique | `d39941a` | `major-stars/` |
| CP3C: C phase 2 (critique plus A/B sync) | `45d52d3` | `source-review/` |
| CP3–4: integration and packet validator (Lead) | `bd439bc` | `README.md`, `integration/`, packet-root validator |
| CP4A / CP4C: track fixes after the consolidated audit | `78cf700`, `5dfc39b` | own directory only |
| CP4–5: integration fixes, validation, freeze (Lead) | the commit after `5dfc39b` | `integration/`, validator, `scripts/research/frozen-research-manifest.json` (append-only) |

**Concurrency.** A, B and C were dispatched together and ran in parallel. A usage-limit stop interrupted A, C and B's critic; all three were resumed from their saved state.

**Rules.** Agents ran no git commands. The Lead checked that each commit touched only its own directory.

**Lead error.** The under-compared cell list the Lead first gave A was wrong: every line read `undefined:undefined`, because the index uses `cellId`. Agent A rebuilt the list from the index, and `major-stars/counts.mjs` re-checks it.

## Independent critiques per track (Opus, high effort, read-only)

| Track | Blocker | Major | Handling |
| --- | ---: | ---: | --- |
| source-conflicts | 0 | 3 | HW3-A-12 kept open (the page was only AI-fetched). Duplicate CX-B31-05 removed. Frames 75/76R renumbered to 10 columns. All MINORs and NITs fixed. Algebra and the 75 L 魁鉞 reading confirmed from the image. |
| major-stars | **1** | 5 | **BLOCKER:** "陷地 verses inert" was wrong, because W2 has its own 閑宮 list; the claim is now "held". The 遷移 layers are restated, the W2 and WS3 tables are split, and the birth-year triad is added. AGREE cells are marked not independent. One partial rejection (CIS-A-25) was later reversed by the audit. |
| source-review | **1** | 1 | **BLOCKER:** the 諸星問答論 excerpts in the repo had not been read; they are now locators. The "giải ách belongs to Thiên Phủ" headline was withdrawn. SR-C-06 examples are labelled operand-dependent. |

## Consolidated audit (CP4; Opus, high effort, read-only)

The audit **failed**, with 2 BLOCKER, 4 MAJOR, 7 MINOR and 2 NIT findings. Every finding below was handled. One cross-track disagreement it found is **kept open** (R10), not resolved.

### Blockers

| # | Finding | Handling |
| --- | --- | --- |
| 1 | The freeze check failed | Freeze run as the last step of this commit (see Checks) |
| 2 | `VALIDATION.md` link was missing | This file |

### Major findings

| # | Finding | Handling |
| --- | --- | --- |
| 3 | A/C disagreement on four Mệnh statements was unrecorded | Added as R10, DISAGREEMENT, OPEN |
| 4 | R1–R4 were applied unevenly | C fixed it: VK-11 is SOURCE_SUPPORTED, CM-02 is INSUFFICIENT_EVIDENCE, no SOURCE_SUPPORTED row lists missing conditions, notes are updated, and the count is 19 reclassified plus 2 split |
| 5 | Auth labels understated runtime impact | F1, L3, L4 and M1–M3 are relabelled RUNTIME (conditional where applicable); F2 is marked a confirmation; CI is defined; the authorization list is complete |
| 6 | The validator had gaps | It now requires all six labels, recomputes served and removed counts, rejects SOURCE_SUPPORTED rows that list conditions, checks key FINAL figures, runs `example-builder --check`, and fails if the canonical index is missing. 10 tests. |

### Minor findings and nits

| # | Finding | Handling |
| --- | --- | --- |
| 7 | 魁鉞 was not in the algebra | R3 corrected |
| 8 | "inert" leftovers; the 為反背 generalisation | A fixed both |
| 9 | 庚 claim overstated and unlabelled | Restricted to the clean 戌 list (J:178), AI-labelled |
| 10 | CIS-A-25 open knob; CIS-A-17 labelled HRR=no | 0 specs ENGINEERING_READY; CIS-A-17 needs human review |
| 11 | SR-C-06 operand labelling incomplete | P1–P4 and N1/N2 marked operand-dependent |
| 12 | 111 scratch-only quote rows; quote count | Disclosed; 240 unique quotes |
| 13 | FINAL labels and request count | FINAL corrected |
| NIT | TV-23/24 line numbers; W31-L6 frozen override | Fixed / recorded |

## Checks (CP5)

The results are recorded in the commit that adds this file. The table lists the checks run.

| Check | Expected result |
| --- | --- |
| `node docs/knowledge/research/knowledge-wave-3-1/validate-wave3-1.mjs` | PASSED |
| `node --test …/validate-wave3-1.test.mjs` | 10/10 |
| `node scripts/check-doc-links.mjs` | PASSED |
| `node scripts/research/freeze-research.mjs` then `--check` | append-only, `changedExisting: 0`, then `wouldAdd: 0` |
| `RESEARCH_CI_BASE=$(git rev-parse origin/main) node scripts/research/validate-research.mjs` | 0 problems, packet checks run |
| `node --test scripts/research/*.test.mjs` | see the commit message; locally, test 48 is known to fail on Windows only (CRLF in its temp clone), as in Wave 3 |
| Scope `git diff --name-only origin/main...HEAD` | packet files plus the manifest only |

## Remaining blockers

**Engineering.** Codex review of the Lead-written validator (W31-V1).

**Human or source.** These are listed in HUMAN_REVIEW_QUEUE.md:

- the 陷/閑宮 decision;
- HW-01 together with HW31-B-03 (庚);
- the criterion-9 designer (HW31-C-10);
- the legacy-channel policy (HW31-C-01);
- R10;
- ratification of R1–R4.
