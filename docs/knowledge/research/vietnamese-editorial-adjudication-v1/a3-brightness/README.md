# a3-brightness (A3): 陷, 閑宮 and the Vietnamese grade Hãm

Worker A3 of [vietnamese-editorial-adjudication-v1](../CONTRACT.md). It owns these backlog rows:
- Q-BR-01.A
- Q-BR-01.B
- Q-BR-01.C
- HWF-05

The readable result is in [BRIGHTNESS_RESOLUTION.md](BRIGHTNESS_RESOLUTION.md).

## Scope

**In scope**
- Whether 陷, 閑宮 and the Vietnamese grade Hãm are equivalent, overlap in part, or are separate. This is answered per witness, as a historical reading.
- How the Vietnamese product should represent these distinctions. This is a product convention.
- Which brightness-keyed operands and clauses are supported.
- The measured runtime impact of each option.

**Out of scope**
- Any scientific claim.
- The 反背 lists and combo_30 (SA-20 and SA-09).
- 巨門 陷 scope (SA-16).
- Default profile choice.
- c9 case design.
- Any edit to code, `starStatus.json` or frozen packets.

This work inherits R3 ([../../human-review-preparation-v1/brightness-adjudication/](../../human-review-preparation-v1/brightness-adjudication/)) without redoing it. R3 is reopened only where new, reproducible evidence is cited (`DECISIONS.json` `findingsBeyondR3`).

## Files

| File | Content |
| --- | --- |
| `DECISIONS.json` | <ul><li>The three-question split</li><li>The conclusion</li><li>Measured counts</li><li>Re-verified locator hashes</li><li>Findings beyond R3</li><li>9 records with every CONTRACT field</li><li>4 dispositions, one per A3 row</li></ul> |
| `OPERAND_SUPPORT.json` | <ul><li>12 operands, each classed `SUPPORTED_VN_GRADE`, `SOURCE_SPECIFIC` or `UNSUPPORTED`, with a reason and the rules it affects</li><li>81 clause entries: the 80 clauses of the 19 linked CIS specs, plus the CIS-A-08 G3 link</li><li>10 runtime clause groups</li></ul> |
| `ESCALATIONS.json` | `[]`. The open items are existing human gates (Parts A and B, HWF-05) and an owner decision (Part C). They are not new escalations. |
| `BRIGHTNESS_RESOLUTION.md` | The readable resolution |
| `counts.mjs` | Read-only self-check, described below |

## Results

| Pair | Historical reading |
| --- | --- |
| 陷 vs Hãm | Partial overlap |
| 閑 list vs 陷 | Separate cell sets |
| Verse 閑宮 vs 陷 | Unresolved |
| 閑宮 vs Hãm | Equated only by T1 |

**Product convention.**
- The Vietnamese M/V/Đ/B/H scale stays the only runtime and display scale.
- 全書 陷 and 閑 are kept as source-labelled metadata.
- Clauses keyed to unresolved operands stay blocked.
- T1 clauses run on the T1-equal table.

**Measured runtime change of the recommendation:** 0.

## counts.mjs

Run from anywhere: `node docs/knowledge/research/vietnamese-editorial-adjudication-v1/a3-brightness/counts.mjs`. It writes nothing. It exits 1 on any strict mismatch.

**Strict checks on research files:**
- **Hygiene:** LF line endings and a trailing newline in every file. No `validate*.mjs` or `*.test.mjs` files.
- **W2:** the 15 list cells re-parsed from W2:57-60, and the W2 閑 line counts.
- **WQC:** the range hash against EXCERPT_INDEX, the re-parsed 7-grade chart, and the list-by-WQC distribution.
- **Ming AI transcription:** presence checks on the Ming lines.
- **Locator hashes:** every locator hash in `DECISIONS.json`.
- **Records and dispositions:** CONTRACT fields, vocabularies, and coverage of exactly the A3 rows.
- **Operand classes:** each class is consistent with the clause profiles in the CIS file.
- **No protected text:** no 8-character run of W2 text appears in any A3 file.

**Optional checks.** If the scratch T1 text layer exists (default path, or `B3_T1_TEXT=<file>`), counts.mjs also:
- re-hashes the T1 locators;
- checks the 3 nhàn cung → hãm địa gloss positions;
- checks that no 16-character run of T1 text appears in any A3 file.

If the file is absent, these checks are skipped with a warning.

**Drift-guarded checks.**
- **Files covered:** 12 backend files and 1 frontend file, each with a recorded LF sha256 in `OBSERVED`.
- **When the hash matches,** the dependent checks run strictly:
  - RT counts;
  - polarity cells;
  - the S1 and S3 flips;
  - formula row states and lines;
  - rulesV2 shadowing;
  - the conditional contract;
  - the legacy rule lines;
  - the label lines.
- **When the hash differs or the file is missing,** those checks are skipped with a warning that names the file, and the exit code stays 0.
- **Override:** `A3_BACKEND_ROOT=<dir>` reads these files from `<dir>/...`, to simulate drift.

## Limits

- **Ming evidence:** all of it comes from a single AI transcription pass. HWF-05, the human reading, is still required. An AI cannot supply it.
- **Inherited cells:** WS3 and W1V cells come from R3 and the wave-2 matrix. Only WQC and the W2 list were re-derived here.
- **T1:** read only in a scratch PDF text layer, to find line numbers. Its lines are hashed, but no T1 text is committed, and the layer was not compared with page images. V1 and H1 were not researched.
- **Flip counts:** counted per cell, not per chart. S1 and S3 are counterfactuals, not proposals.
- **No claims:** nothing is human-verified or `SOURCE_VERIFIED`. No Source Review gate is met (c7 and c9 stay NOT_MET). No `RECORD_GRANTS` or `publicRelease` change is made.

## Evidence receipt

**Self-reported model:** `claude-opus-5-5`. This is quoted from the worker's system prompt ("The exact model ID is claude-opus-5-5") and is self-reported.

### Inputs read

SHA-256 values are taken over LF content.

| Path | sha256 |
| --- | --- |
| `docs/knowledge/research/vietnamese-editorial-adjudication-v1/CONTRACT.md` | `896ec94adfa7f8224405ee9a51f01d474c2c10ca63d3030aed73b84d5d0204a0` |
| `docs/knowledge/research/vietnamese-editorial-adjudication-v1/BACKLOG_ASSIGNMENT.json` | `7d1bee83c53b16ed1e1f4ae218a6cc6c7851cf5d942f9e680f85f6ad1e7e7dad` |
| `docs/knowledge/research/human-review-preparation-v1/brightness-adjudication/BRIGHTNESS_DECISION.json` | `3995541cf280496f633fb3ebe842612041ca195ef575134275e22379f305498c` |
| `docs/knowledge/research/human-review-preparation-v1/brightness-adjudication/BRIGHTNESS_DECISION.md` | `fa216b153532103e82826ce5088dd1bdd6b7029144609df311ad254e2fb1c046` |
| `docs/knowledge/research/knowledge-wave-3-1/major-stars/CONDITIONAL_INTERPRETATION_SPECS.json` | `c52040cf2e941108563ed3d1fede44697c789b5597255488f7822fcb0ce882c7` |
| `docs/knowledge/research/citation-readiness-v1/semantic-adjudication/ADJUDICATION_QUESTIONS.json` | `a5abc17aa9575acd151b2d05ec71e233f3f777d702d5169bf63029b50d18727c` |
| `docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt` (W2) | `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7` |
| `docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt` (IZ3) | `bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b` |
| `docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt` (WQC) | `e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875` |
| `docs/knowledge/research/source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json` | `f9a2f776180bd9abf2b9acd6e15af31fcf12c22ef33c370151aad72c65a16443` |
| `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt` | `d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c` |
| `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt` | `91ac7fe5ba50de134586d0d417b2ea2882c57ef5789cb89490414b70f5fdd5a6` |
| `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt` | `5d76db4cf5f4bd57b6dcb47d9dcdbbe94c35691d7af7c70c07e5e75841b26198` |
| `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt` | `61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e` |
| `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt` | `1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe` |
| `backend/src/data/starStatus.json` | `2e354de35dd18d3157ba197b0f2339bcc094247987ad3a0bef043f1276b8be3f` |
| `backend/src/data/formulaV1.mjs` | `615fe1b579a113eac74b084eccb8e78088fd3acd2a818c59ebf6965b23d8af90` |
| `backend/src/data/meanings/legacy-stars.v1.json` | `2cdcd9f61d4bcfa9b3ac53bd817fa37f7e5a50796f181409a38c3f2798a651be` |
| `backend/src/engine/tuviRules.mjs` | `99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1` |
| `backend/src/data/rulesV2.json` | `d0fba077e3c00e1f7e114184a3de022985b0e460c31deab1ae351690905a4858` |
| `backend/src/engine/combinationMatch.js` | `d524b699254af55ed72bc68c8b7f827bc4d4f8d8ea8a27252fc86f285208b758` |
| `backend/src/knowledge/conditional/contract.js` | `734aa075e8b2d1f8732ecddcd4b57f91a3c86fe7878d3ab47415dd5025ce1552` |
| `backend/src/knowledge/conditional/evaluate.js` | `6484c808f3968c16306698e35f82d241f18e6696d4f02aaf2e2756b5d6de9c01` |
| `backend/src/data/combinations.json` | `b4851dbd49ad7f51512277fa0580e2d3ccd58c32c92604a79d3489278477a96f` |
| `backend/src/engine/starNames.js` | `e2e57372c9df9e4c5bce9c6082260421901bb8d9cbb09341d08e1a37b9586417` |
| `backend/src/engine/starCatalog.js` | `5fc308599204b76e6a801a8ecbef1967b297f14514fde8d67c03be4f17188317` |
| `backend/src/engine/ruleEngine.js` | `231aa3318d7a99061fc9b465af110a38ef4286c892cbfc29fbc9f6b8dc032dba` |
| `frontend/src/components/TuViChart.jsx` | `0b1594ceaae8d364d748a953e4d2a05e16c26445caa1202d4f53556b4fe23036` |
| T1 text layer, scratch only: `sv2/t1/tb_pypdf_regenerated.txt` in session `291a8a8d…`. Used for locating; never copied. | `38b8908746b8e705d3d77e450d36b3730ba7b0abbfd3eab03d581267ceadb74c` |

The 4 backend hashes that R3 also recorded (starStatus.json, formulaV1.mjs, legacy-stars.v1.json, tuviRules.mjs) are unchanged since R3.

### Commands

No git command of any kind was run.

- **Read-only inspection:** `grep`, `sed -n`, `sha256sum` over LF content (`tr -d '\r' < FILE | sha256sum`), and one-off `python` readers that print booleans and counts.
- **Scratch analysis:** `node analyze.mjs` in the session scratchpad `a3/`. It imports `formulaV1.mjs` read-only, and its output is reproduced in `DECISIONS.json` `measured`. Key output lines:
  - `WQC 落陷 cells 21 RT H cells 50 both 18 WQC-only 3 RT-only 32`
  - `hard polarity 16 WQC+/RT- 13 WQC-/RT+ 3`
  - `list by RT {"B":2,"V":7,"Đ":1,"H":5} list by WQC {"平和":5,"得地":6,"旺":1,"庙":2,"落陷":1}`
  - `rulesV2 brightness rules 4 … all shadowed-by-formulaV1`
  - `matchLegacyCombinations refs backend\src\engine\combinationMatch.js`
  - `contract unresolved list incl xian_gong true`
- **Generators:** the scratch scripts `build.py` and `decisions.py` (not committed) wrote `OPERAND_SUPPORT.json`, `DECISIONS.json` and `ESCALATIONS.json`. The two Markdown files and `counts.mjs` were written by hand.
- **Lead review fixes** (V1-12, V4-10; made through the scratch generators and by hand in the MD and counts.mjs; no git):
  - E:97 prints （無）（陷） as two separate brackets, so reading it as 無陷 is now marked as an interpretation in OP-05, CIS-A-01 c1, the Q-BR-01.B evidence and rationale, and BRIGHTNESS_RESOLUTION §2. counts.mjs now checks for the separate brackets.
  - The one record with a non-null `selected` and an INSUFFICIENT_EVIDENCE state (Q-BR-01.B) now has `statesScope`, also mirrored on its disposition: INSUFFICIENT_EVIDENCE → HISTORICAL_READING, AI_SELECTED_PROVISIONAL → VN_PRODUCT_CONVENTION. counts.mjs enforces this.
- **Self-check:** `node …/a3-brightness/counts.mjs` printed `counts.mjs: 526 checks passed; all recorded backend/frontend hashes match`. See "Self-check runs" below.

### Self-check runs

- **Strict path, repository files:** `counts.mjs: 526 checks passed; all recorded backend/frontend hashes match`, exit 0. The T1 text layer was present, so the T1 checks ran.
- **Mutation:** `measured.rtHCells` was set to 49 in `DECISIONS.json`. The run printed `RT H cells: got 50, expected 49` and `1 of 526 checks failed`, exit 1. The file was then restored from a byte copy, and `cmp` confirmed it was identical.
- **Drift path:** run with `A3_BACKEND_ROOT=<scratch>/drift`.
  - Setup: the scratch copy of `starStatus.json` had one cell changed, `formulaV1.mjs` was absent, and the other files were identical copies.
  - Two warnings were printed: one for `starStatus.json`, naming both hashes, and one for `formulaV1.mjs` (MISSING).
  - Result: `495 checks passed; runtime-derived checks skipped for 2 drifted or missing file(s)`, exit 0.
- **Drift plus a research-side mutation** (`xianListCells` set to 14): `1 of 495 checks failed` in the original round, exit 1. The file was restored and `cmp` confirmed it was identical.
- **statesScope mutation** (`statesScope` removed from record Q-BR-01.B): `Q-BR-01.B: statesScope required (V4-10)`, `1 of 526 checks failed`, exit 1. The file was restored and `cmp` confirmed it was identical. The final run passed 526 checks, exit 0.

### Outputs

SHA-256 values are taken over LF content. README.md is excluded because it cannot hash itself.

| Path | sha256 |
| --- | --- |
| `docs/knowledge/research/vietnamese-editorial-adjudication-v1/a3-brightness/DECISIONS.json` | `e9c06cf22a3d415ce0bf33a08dbd63496ab192ad98bde7219e5f609133826eb7` |
| `docs/knowledge/research/vietnamese-editorial-adjudication-v1/a3-brightness/OPERAND_SUPPORT.json` | `17b681c5436901f04c144a13bb42ffacdb5241693feea6d70e3435e302c6c11a` |
| `docs/knowledge/research/vietnamese-editorial-adjudication-v1/a3-brightness/ESCALATIONS.json` | `37517e5f3dc66819f61f5a7bb8ace1921282415f10551d2defa5c3eb0985b570` |
| `docs/knowledge/research/vietnamese-editorial-adjudication-v1/a3-brightness/BRIGHTNESS_RESOLUTION.md` | `6b7e746e1d293ee287322619cba081fa05cd6e25394ddbeccb170f2fd530e48c` |
| `docs/knowledge/research/vietnamese-editorial-adjudication-v1/a3-brightness/counts.mjs` | `2c198cc54d4f926ff5eb32901b086ea6b44c18aac284234379da12eef3e49c48` |
