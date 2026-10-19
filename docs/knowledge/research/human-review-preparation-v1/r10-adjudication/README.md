# r10-adjudication (worker R2)

This folder prepares R10 for a human decision. R10 asks whether source support for a legacy star meaning is judged on the **whole palace entry** or on **each attribute**. It now lives as SA-01, which merges HWF-01, HWSR-08 and the unit part of HW31-C-06.

The folder only prepares the decision. It does not resolve R10, choose a default, select any outcome, or edit anything outside this folder.

**State:** `HUMAN_REVIEW_PENDING` and `OWNER_DECISION_PENDING`. The record classes the question as a classification-standard decision; R10_DECISION.md explains why.

## Files

| File | Content |
| --- | --- |
| [R10_DECISION.json](R10_DECISION.json) | Machine-readable record. It holds the three documented positions (A entry, C attribute, P both) with evidence for and against by locator, linked non-positions (HW31-C-02, clause scope), affected records with counts and units, the impact on conditional specs, the reviewer question with its answer format, a four-row decision table (every row `selected: false`), linked IDs and uncertainties. |
| [R10_DECISION.md](R10_DECISION.md) | Reviewer packet, with the decision table. |
| [counts.mjs](counts.mjs) | Read-only self-check. It recomputes every count from the Wave 3.1 audit and the Track A matrix, re-hashes the cited W2/QA lines, checks that no row is selected and that states use the contract vocabulary, and checks this folder for LF line endings and a trailing newline. It exits 1 on any mismatch. |

## Scope and method

1. I searched the repository for `R10` and kept only the hits that are this question. These unrelated hits were dropped:
   - W1 region IDs `W1-R10`;
   - quotation-classification rules `R10a/b`;
   - `FKA-FOR-10` and `MINOR-10` in `knowledge-wave-2/`, `knowledge-wave-3/` and `full-knowledge-audit/`.
2. R10 originates in `knowledge-wave-3-1/integration/` (VALIDATION.md:48), not in Wave 2. `R10_REEXAMINATION.json` is in `source-reproducibility-v1/`, not v2.
3. I read every R10 record in order: Wave 3.1 tracks A and C, the integration, src-repro v1, v2 and v3, then citation-readiness v1.
4. I read the cited W2 and QA lines and checked that the locators exist. No Qing text is reproduced; lines are cited by locator, sha256 and code-point length.
5. I recomputed the affected sets from `LEGACY_MEANING_AUDIT.json` (statement unit) and `MAJOR_STAR_COMPARISON_MATRIX.json` (entry unit).

## Limits

- **The extra entries.** The "general rule reach" set (5 entries, 14 statements, 7 SS) is recomputed from data. No R10 record names the three extra entries (store lines 69, 106 and 93), or the SS statements TD-07, VK-11 and TA-14. They are listed as within reach of a general ruling, not as in scope.
- **Unjudged entries.** Track A has an entry-level result for 16 of the 29 palace entries. That an entry has no result does not show that it does not flatten conditions.
- **No new totals.** No totals are computed for an ENTRY ruling. The record leaves that to the audit builder.
- **Unresolved discrepancies.** These are recorded but not resolved:
  - who decides (domain lead or standard owner);
  - the HW31-C-02 count (8 statements in the request, 5 in SELF_CRITIQUE);
  - SA-01 is missing from CIS-A-07.
- **One source family.** All governing evidence is one Qing family under one iztro pin. Statement splits and term mappings are researcher inference, and nothing here is human-verified.

## Evidence receipt

**Inputs.** All were read only. Each sha256 is over LF-normalised content (CR stripped).

| sha256 | Path |
| --- | --- |
| fcb8a3ce7a53858ce2b6647f2001e6853adfa19c3b929c7f470710307756f333 | docs/knowledge/research/human-review-preparation-v1/CONTRACT.md |
| a5abc17aa9575acd151b2d05ec71e233f3f777d702d5169bf63029b50d18727c | docs/knowledge/research/citation-readiness-v1/semantic-adjudication/ADJUDICATION_QUESTIONS.json |
| 63a266bb1eeb7bf97be7ec7374f87b7c0dcd7c8633c847a2edbbad60bc759014 | docs/knowledge/research/citation-readiness-v1/semantic-adjudication/DECISION_TABLES.md |
| b34350830f34c8e24b599c58a2ceed4a3a4fe33889396962dd8a18865fb47770 | docs/knowledge/research/citation-readiness-v1/semantic-adjudication/README.md |
| f7d1fc9edcf6e0f286231474fc0969d0705ad8554de4290fb9059cba31b80f7f | docs/knowledge/research/citation-readiness-v1/HUMAN_DECISION_PACKET.md |
| bf45dbd1998ff5e7285f9f0d3dbf558e41c21beadad46c415425d352d5eabaca | docs/knowledge/research/citation-readiness-v1/FINAL_ASSESSMENT.md |
| 4bed76baa3db064b07d3b734c932aa4226cbcc4d4aee528dceb4375c23c80891 | docs/knowledge/research/citation-readiness-v1/CROSS_TRACK_RECONCILIATION.md |
| 3e5e57ad5cca901903cabe5458e0b8213a9251efb59164b38458eb222790ea2f | docs/knowledge/research/source-reproducibility-v2/conflict-reassessment/CONFLICT_REASSESSMENT.json |
| d0086a7aabb9a99eb37618509ece765f068f24fbd92740ec1c7858a7c8852ad2 | docs/knowledge/research/source-reproducibility-v2/conflict-reassessment/HUMAN_ADJUDICATION_QUESTIONS.json |
| 207a049ab0b8a99bee8de003d7cae9669b8c13c63b9f2d562a3c2b9df439ea67 | docs/knowledge/research/source-reproducibility-v2/CROSS_SOURCE_CONFLICT_REGISTER.md |
| 906f1ae29321a2cf385511db0fe809c6c2177226be6d1e33afb490e412c5783f | docs/knowledge/research/source-reproducibility-v2/FINAL_ASSESSMENT.md |
| e6d3cf55d7d3f8f115178a3ebdbeb040e559c1d97ca87de08c12ffea56302033 | docs/knowledge/research/source-reproducibility-v1/R10_REEXAMINATION.json |
| d552aea69884b306dc1837a89bcfc5a69ec234f358a77d00512851e5f5c98c96 | docs/knowledge/research/source-reproducibility-v1/README.md |
| 7480fa01e7010c2a84fbb4e1255e5f492630554b79f2664b8f88894b741202e1 | docs/knowledge/research/source-reproducibility-v1/HUMAN_VERIFICATION_REQUESTS.json |
| e03c2d9776f8217de2ffa6949a7c44eb2e14af9669f05544332b8de16e794c91 | docs/knowledge/research/source-reproducibility-v1/SELF_CRITIQUE.md |
| 6916650181ebd10e3328b1fcd85d1bcf7fbfbc42a65761e96743a51291672aa8 | docs/knowledge/research/source-reproducibility-v3/CONTRACT.md |
| e892235dec82e5ffea2bf4344d615c832409b542775fa71cc8c10c6bbc025a67 | docs/knowledge/research/knowledge-wave-3-1/integration/CROSS_DOMAIN_RECONCILIATION.md |
| 9d6fd5f933ff7dc0ed1ef554fbcb2da0edbed3275719b4faadea1cd108dd9710 | docs/knowledge/research/knowledge-wave-3-1/integration/FINAL_ASSESSMENT.md |
| 83b81df8f54e55f92b0fbd07a3d4f916637e510b1fad0ca583d92898ccba9b6d | docs/knowledge/research/knowledge-wave-3-1/integration/VALIDATION.md |
| 0496f2a49aa2d2185451d916f768b932e2d4d98bfd0cc5e34e498410f8898948 | docs/knowledge/research/knowledge-wave-3-1/integration/HUMAN_REVIEW_QUEUE.md |
| 538df7abb4058f441efb2058f3d5a0c679c3c96fc2fb2291720babc7b827319c | docs/knowledge/research/knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json |
| 7e0b9f498837ac8f12b83337124d582fe034ec6623e4a55f27bd7c488ae7e770 | docs/knowledge/research/knowledge-wave-3-1/source-review/HUMAN_REVIEW_REQUESTS.md |
| 68633deea1dd4d2c1fdc35630174394f070e1d80cb0133cee917609848ff3685 | docs/knowledge/research/knowledge-wave-3-1/source-review/README.md |
| 101e02be758cacdc6610e53c514c69c27c16d6f0dc9c95d206ded2512339c797 | docs/knowledge/research/knowledge-wave-3-1/source-review/SELF_CRITIQUE.md |
| ab09e187796990ca0c5c3a12ab51ac1cfdd0aa20361dbea41bd76638188f1bee | docs/knowledge/research/knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json |
| c52040cf2e941108563ed3d1fede44697c789b5597255488f7822fcb0ce882c7 | docs/knowledge/research/knowledge-wave-3-1/major-stars/CONDITIONAL_INTERPRETATION_SPECS.json |
| b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7 | docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt |
| f296cf3d4f1d0258b93fd173d4c303b33809157b5d4cf3a8a1bc31b07f65ddf2 | docs/knowledge/research/knowledge-first-batch-10/qa-duong-excerpt.txt |
| d1ff5b49e6eb8730c2f4a5d52485ca05e0b6c1674b47ef3e59cfc738abf94efb | docs/knowledge/research/knowledge-first-batch-10/qa-am-excerpt.txt |
| 2cdcd9f61d4bcfa9b3ac53bd817fa37f7e5a50796f181409a38c3f2798a651be | backend/src/data/meanings/legacy-stars.v1.json |

Two of these hashes agree with values already recorded elsewhere:

- `legacy-stars.v1.json` matches `source-reproducibility-v2/conflict-reassessment/CONFLICT_REASSESSMENT.json:27`.
- `HUMAN_VERIFICATION_REQUESTS.json` matches `citation-readiness-v1/semantic-adjudication/README.md:112`.

**Commands.** All were read-only. No git command was run, and nothing outside this folder was written.

- `grep -rn "R10"` over `docs/knowledge`, followed by targeted greps for HWF-01..03, HWSR-08, HW31-C-01/02/06, CR-01, TD-08, TA-07, SA-01..03, `LEGACY_FLATTENS_CONDITIONS` and `ENTRY_OMITS`.
- `node -e` read-only queries over `LEGACY_MEANING_AUDIT.json`, `MAJOR_STAR_COMPARISON_MATRIX.json` and `CONDITIONAL_INTERPRETATION_SPECS.json`. These covered statement classes, store lines and A results.
- `sed -n` and `grep -n` to confirm the cited line numbers. sha256 over the cited W2/QA lines and over the input files (CR stripped).
- `node docs/knowledge/research/human-review-preparation-v1/r10-adjudication/counts.mjs` produced:
  `r10-adjudication counts: OK (recorded scope 4 statements in 2 entries; 5 A-flattened entries, 14 statements, 7 SOURCE_SUPPORTED; 13/29 palace entries without an entry-level result)`, exit 0.
- **Mutation check.** On a temporary edit of R10_DECISION.json (one count changed, one row set `selected: true`), `counts.mjs` exited 1 and reported both problems. The file was then restored from a scratchpad copy, and `counts.mjs` was re-run with exit 0.

- **Review fix V2-13 (from the Lead).** Two edits:
  - CIS-A-07 blockers in R10_DECISION.md:67 and R10_DECISION.json `decisionTable[0].stillBlocked` now match the inventory: questions SA-10, SA-11 and SA-06, plus the existing blocker HW31-A-11 (`citation-readiness-v1/semantic-adjudication/ADJUDICATION_QUESTIONS.json:2550-2566`, `DECISION_TABLES.md:435`).
  - The decider note now records that the Lead will settle routing at integration.

  `counts.mjs` was re-run after both edits (exit 0, same output).

**Outputs:** `R10_DECISION.json`, `R10_DECISION.md`, `counts.mjs`, `README.md`. All are in this folder, UTF-8 with LF line endings and a trailing newline.
