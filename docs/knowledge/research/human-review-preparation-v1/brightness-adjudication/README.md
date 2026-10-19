# brightness-adjudication (R3)

This directory holds one coordinated human decision process for 陷 / 閑宮. It merges SA-04, SA-05 and SA-06, which together carry HW31-A-10, HW31-B-06 and HW31-C-12 (a) and (b). The work is preparation only.

- No outcome is selected.
- No runtime file is edited.
- No protected text is reproduced.

## Scope

**In scope**

- What 陷 and 閑宮 mean in the texts.
- Whether the two terms describe the same condition. This packet does not assume they do.
- How they relate to the brightness grades.
- Which palaces and branches they apply to.
- Which profile defines what.
- Contradictory examples.
- Decision options and their consequences.
- The existing rules each option would affect.
- Conditions that stay unsupported under each option.
- One reviewer question.
- Validation properties for a future engineer.

**Out of scope**

- The 反背 lists and combo_30: SA-20 and SA-09.
- 巨門 陷 scope: SA-16.
- Default profile choice: HQ-08 and HW-10, which are not asked.
- c9 case design.
- Any predicate, relabel or runtime change.

## Files

| File | Content |
| --- | --- |
| `BRIGHTNESS_DECISION.json` | Machine-readable data: <ul><li>states</li><li>linked ids</li><li>textual findings</li><li>the 15-cell cross-witness matrix and the SA-05 per-star matrix</li><li>the 丑/未 seat matrix</li><li>the source comparison matrix</li><li>contradictory examples</li><li>options for parts A, B and C, with admissibility rules</li><li>affected rules</li><li>unsupported conditions</li><li>reviewer question Q-BR-01 and its answer format</li><li>validation properties</li></ul> |
| `BRIGHTNESS_DECISION.md` | Reviewer-ready packet built from the same content |
| `counts.mjs` | Read-only self-check. It re-derives every count from the repository inputs and checks packet hygiene. Run it with `node docs/knowledge/research/human-review-preparation-v1/brightness-adjudication/counts.mjs`. It exits 1 on any mismatch in a strict check. Runtime-derived checks are guarded by pinned backend hashes (see Limits). |
| `README.md` | This file |

## States

| Part | State | Why |
| --- | --- | --- |
| A: meaning of 閑宮 | `HUMAN_REVIEW_PENDING` | Textual reading |
| B: 陷地 referent per clause group | `HUMAN_REVIEW_PENDING` | Textual reading |
| C: cross-profile binding | `OWNER_DECISION_PENDING` | Policy that touches profile choice, the runtime label and user-visible output; a text reader cannot settle it |
| HWF-05: human reading of the Ming frames | `HUMAN_REVIEW_PENDING` | Should be done first |

After any ruling, the work moves to `ENGINEERING_PENDING`, and c9 cases move to `INDEPENDENT_CASE_DESIGN_PENDING`.

## Findings beyond earlier packets

1. **The "0 陷 of 15 list cells" result (CR-02 NO-01) holds only for W2 and the Ming chart W1C.** Two other Qing witnesses grade 天梁 巳 陷: WQC (落陷, re-derived from the committed excerpt `ws2-1963110.txt`) and WS3. The Ming 卷五 tables W1V grade 天梁 巳 and 破軍 申 陷. These witnesses share a family with W2, so the WQC and WS3 readings count as one data point.
2. **T1 does not match the list either.** T1 and the runtime grade 5 of the 15 list cells H. So 閑 is not the T1 hãm set.
3. **Five W2 lines use 閑 only in the compound 清閑** (W2:127, :332, :439, :690, :796). This is not a grade or palace term. These lines are now listed so they are not miscounted.
4. **The rule next to the list sorts function palaces, not cells.** W2:53-55 classifies function palaces by gender. Earlier packets called W2:53-60 a "grading block". This is recorded as an observation only.
5. **The CIS link union is 19 spec records:** SA-04 links 4, SA-05 links 5 and SA-06 links 16.

## Limits

- All Ming evidence comes from a single AI transcription pass. G:104 and the untranscribed list head are the weakest points, so HWF-05 should come first.
- The W2, IZ3, WS1, WS2/WQC and WS3 witnesses are one family. T1 is modern and may depend on a commented 全書. H1 relays T1, and V1 is a dependent translation.
- Cells from WS3, W1C, W1V, T1 and V1 come from the wave-2 BRIGHTNESS_SOURCE_MATRIX.json and were not re-read from their sources. WQC was re-derived from the committed excerpt, and W2 was re-read.
- V1 and H1 were not researched for 閑 / nhàn.
- T1, V1 and H1 grade words appear only as codes. No T1, V1 or H1 passage appears anywhere.
- Chinese text appears only as star, branch and palace names, single grade or category terms, and four source titles.
- **Runtime drift guard.** counts.mjs reads three backend files: `backend/src/data/starStatus.json`, `formulaV1.mjs` and `meanings/legacy-stars.v1.json`.
  - The constant `BACKEND_OBSERVED` in counts.mjs records the sha256 of each file's LF content (CR removed), as observed when this packet was written. The values are the same as in the input table below.
  - If a file's current hash matches, the checks derived from it run strictly.
  - If it differs, or the file is missing, those checks are skipped. A warning names the file and gives both hashes. The exit code is not affected.
  - The skipped checks are: the RT column of the matrices, the starStatus row/code/B-d counts, the formulaV1 row and clause checks, and the legacy rule count.
  - Every check that uses only research files stays strict.
  - So a passing run after backend drift shows only that the research-side counts hold. It does not re-confirm the runtime counts.
  - The test hook `R3_BACKEND_ROOT=<dir>` reads backend files from `<dir>/backend/...`. It is used only to simulate drift and writes nothing.

## Evidence receipt

### Inputs read

SHA-256 values are taken over LF content.

| Path | sha256 |
| --- | --- |
| `docs/knowledge/research/human-review-preparation-v1/CONTRACT.md` | `fcb8a3ce7a53858ce2b6647f2001e6853adfa19c3b929c7f470710307756f333` |
| `docs/knowledge/research/citation-readiness-v1/semantic-adjudication/ADJUDICATION_QUESTIONS.json` | `a5abc17aa9575acd151b2d05ec71e233f3f777d702d5169bf63029b50d18727c` |
| `docs/knowledge/research/citation-readiness-v1/semantic-adjudication/DECISION_TABLES.md` | `63a266bb1eeb7bf97be7ec7374f87b7c0dcd7c8633c847a2edbbad60bc759014` |
| `docs/knowledge/research/citation-readiness-v1/HUMAN_DECISION_PACKET.md` | `f7d1fc9edcf6e0f286231474fc0969d0705ad8554de4290fb9059cba31b80f7f` |
| `docs/knowledge/research/citation-readiness-v1/FINAL_ASSESSMENT.md` | `bf45dbd1998ff5e7285f9f0d3dbf558e41c21beadad46c415425d352d5eabaca` |
| `docs/knowledge/research/citation-readiness-v1/CROSS_TRACK_RECONCILIATION.md` | `4bed76baa3db064b07d3b734c932aa4226cbcc4d4aee528dceb4375c23c80891` |
| `docs/knowledge/research/knowledge-wave-3-1/integration/HUMAN_REVIEW_QUEUE.md` | `0496f2a49aa2d2185451d916f768b932e2d4d98bfd0cc5e34e498410f8898948` |
| `docs/knowledge/research/knowledge-wave-3-1/integration/CROSS_DOMAIN_RECONCILIATION.md` | `e892235dec82e5ffea2bf4344d615c832409b542775fa71cc8c10c6bbc025a67` |
| `docs/knowledge/research/knowledge-wave-3-1/integration/FINAL_ASSESSMENT.md` | `9d6fd5f933ff7dc0ed1ef554fbcb2da0edbed3275719b4faadea1cd108dd9710` |
| `docs/knowledge/research/knowledge-wave-3-1/major-stars/HUMAN_REVIEW_REQUESTS.md` | `4623cf9112d7a0741b3e4481bb48a99c535e9e2bd8680eeedd298ff1ae2c3e96` |
| `docs/knowledge/research/knowledge-wave-3-1/source-conflicts/HUMAN_REVIEW_REQUESTS.md` | `2fe2081d19c847ace42ea6b42bab61f5e96a481bfe8ae552901b063ea4b5ad89` |
| `docs/knowledge/research/knowledge-wave-3-1/source-conflicts/CONFLICT_DOSSIER.md` | `a622207c55e20c7ad36b07258f732eb45d6d64ea316b9210eebd17b3b622be27` |
| `docs/knowledge/research/knowledge-wave-3-1/source-review/HUMAN_REVIEW_REQUESTS.md` | `7e0b9f498837ac8f12b83337124d582fe034ec6623e4a55f27bd7c488ae7e770` |
| `docs/knowledge/research/knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json` | `538df7abb4058f441efb2058f3d5a0c679c3c96fc2fb2291720babc7b827319c` |
| `docs/knowledge/research/knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.md` | `e71401a88421790f45c968d3615f7a9042cf874e32f22b365635979045afe29b` |
| `docs/knowledge/research/knowledge-wave-3/formation/HUMAN_REVIEW_REQUESTS.md` | `c45987e15584eca94e6ccf7ab054dc18903aa3e106a1660fb0de452ed877277f` |
| `docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.md` | `f9af3e7b06f394442186ac5168b20ebb8fee135001b728091045eda3ddb5d83e` |
| `docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json` | `1b9a65110fb8a051978d96786902af6b6f56cfc92d1868ab56b130e89d8fca86` |
| `docs/knowledge/research/source-reproducibility-v2/conflict-reassessment/CONFLICT_REASSESSMENT.json` | `3e5e57ad5cca901903cabe5458e0b8213a9251efb59164b38458eb222790ea2f` |
| `docs/knowledge/research/source-reproducibility-v2/conflict-reassessment/HUMAN_ADJUDICATION_QUESTIONS.json` | `d0086a7aabb9a99eb37618509ece765f068f24fbd92740ec1c7858a7c8852ad2` |
| `docs/knowledge/research/source-reproducibility-v2/conflict-reassessment/README.md` | `9041ff71b00fa3a6506ec3abd90f8714fdde82e08274b0ce4fca8c6ff5df89f2` |
| `docs/knowledge/research/source-reproducibility-v2/CROSS_SOURCE_CONFLICT_REGISTER.md` | `207a049ab0b8a99bee8de003d7cae9669b8c13c63b9f2d562a3c2b9df439ea67` |
| `docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt` | `e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875` |
| `docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt` | `82af8a3840e2b0dab93b8faff58ac9ce40afe64691bfdcf6887ca624dd1fe7f3` |
| `docs/knowledge/research/source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json` | `f9a2f776180bd9abf2b9acd6e15af31fcf12c22ef33c370151aad72c65a16443` |
| `docs/knowledge/research/source-reproducibility-v3/reading-conflicts/ZHU_XIONG_ZHU_JI.json` | `0bfdcbae3d1e1beb4a350c22e2ca922e3fdc12820a4d761a004ab12957af79c8` |
| `docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt` | `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7` |
| `docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt` | `bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b` |
| `backend/src/data/starStatus.json` | `2e354de35dd18d3157ba197b0f2339bcc094247987ad3a0bef043f1276b8be3f` |
| `backend/src/data/formulaV1.mjs` | `615fe1b579a113eac74b084eccb8e78088fd3acd2a818c59ebf6965b23d8af90` |
| `backend/src/data/meanings/legacy-stars.v1.json` | `2cdcd9f61d4bcfa9b3ac53bd817fa37f7e5a50796f181409a38c3f2798a651be` |
| `backend/src/engine/tuviRules.mjs` | `99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1` |

The scratch-only witnesses (T1, V1, H1, and the WS1/WS3 lines outside the v3 excerpts) were not opened. They are cited only through the locators already recorded in the inputs above.

### Commands

The working directory was the repository root. Exactly one git command was run, against the contract's no-git rule. During the drift-guard round, the last line of a verification command ran a read-only `git -C /d/Project/b3_tuvi status --porcelain backend`. Its output was discarded and it changed nothing. No other git command was run.

- **Read-only inspection:** `grep`, `sed -n`, `wc`, and `python` one-off readers over the inputs above.
  - Classified the 閑 and 閑宮 occurrences in W2 and IZ3.
  - Checked for 陷 in W2:184-189 and W2:350-355.
  - Counted the CIS and PS links.
- **Generator:** a scratch-only Python script (not committed) assembled `BRIGHTNESS_DECISION.json` from BRIGHTNESS_SOURCE_MATRIX.json, `starStatus.json` and hand-written analysis.
- **Self-check:** `node docs/knowledge/research/human-review-preparation-v1/brightness-adjudication/counts.mjs` printed `counts.mjs: 256 checks passed` and exited 0.
- **Mutation test:** the JSON union was temporarily set to 18. counts.mjs reported `1 of 256 checks failed` and exited 1. The JSON was then regenerated and re-checked, and it passed.
- **Drift guard verification.** Copies were made in a scratch directory; `backend/` was not edited.
  - **Strict path, repository files:** `256 checks passed; all 3 backend files match the observed hashes`, exit 0.
  - **Drift path:** `R3_BACKEND_ROOT=<scratch>`, with the starStatus.json copy changed in one cell, formulaV1.mjs absent and legacy-stars.v1.json an identical copy.
    - Two warnings were printed: one for starStatus.json, naming both hashes, and one for formulaV1.mjs (MISSING).
    - Result: `223 checks passed; runtime-derived checks skipped for 2 drifted or missing backend file(s)`, exit 0.
  - **Override with identical copies:** 256 passed, exit 0.
  - **Drift plus a research-side mutation** (JSON union set to 18): `1 of 248 checks failed`, exit 1. Research checks stay strict under drift.
  - The JSON was restored from a byte copy. Its sha256 at that point was unchanged (`474da104…`).
- **Lead review fixes** (V1-03, V1-04, V2-12; edited through the scratch generator and by hand in the MD; no git command was run in this round):
  - The 陷 count now reads "Two of the nine verse lines" (W2:229, :552).
  - WS3:341 (= IZ3:288) was added to the §2.2 IZ3 / WS3 row.
  - KC-02 was reworded: W2:349 has 陷地 in the sentence following a 辰宮 clause, and whether it binds to 辰 is Part B G1.
  - X2 and the W2 matrix row now mark W2:349 as prose.
  - counts.mjs was re-run afterwards: 256 checks passed, exit 0.
- **Hashes:** `tr -d '\r' < FILE | sha256sum` for every hash in this receipt.

### Outputs

SHA-256 values are taken over LF content. README.md is excluded because it cannot hash itself.

| Path | sha256 |
| --- | --- |
| `BRIGHTNESS_DECISION.json` | `3995541cf280496f633fb3ebe842612041ca195ef575134275e22379f305498c` |
| `BRIGHTNESS_DECISION.md` | `fa216b153532103e82826ce5088dd1bdd6b7029144609df311ad254e2fb1c046` |
| `counts.mjs` | `7b7eb519a7863043d1148cfd75d18d723d18a2ca96c863e1a2fb0fa7c2f0e269` |
