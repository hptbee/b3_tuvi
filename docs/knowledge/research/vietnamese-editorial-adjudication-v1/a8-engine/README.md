# a8-engine (A8): conditional engine and formation compatibility

Worker A8 of [vietnamese-editorial-adjudication-v1](../CONTRACT.md). AI research only.

- No human or expert review has taken place. Nothing is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED` or `RELEASE_AUTHORIZED`.
- A source match is not expert verification, and a structural `MATCH` is diagnostic, not interpretive approval.
- c7 and c9 stay NOT_MET. `RECORD_GRANTS` and `publicRelease` are untouched.
- No code, table (`tuHoaMap.json`, `starStatus.json`), production formula, frozen file or protected text was edited or reproduced. No git command was run.
- A8 owns no backlog rows, so `dispositions` is empty.

## Scope

Maps the engineering consequences of the A1-A7 decisions on: the Sprint 3B conditional evaluator, Formula V1 (63 rows), rulesV2, the 63 formation identities, brightness operands, evidence and profile gates, and interpretation conflicts. It also settles ESC-A6-01 (does the combo_15 grade rule transcribe 卷一 L663?), ranks the decisions that unlock conditional interpretation, and lists internal-only implementation candidates.

## Files

| File | Content |
| --- | --- |
| [ENGINE_COMPATIBILITY.md](ENGINE_COMPATIBILITY.md) | Readable result. Ranked unlock list first |
| [DECISIONS.json](DECISIONS.json) | `rankedUnlocks` and 13 records with the CONTRACT fields; `dispositions` empty |
| [RUNTIME_IMPACT_MATRIX.json](RUNTIME_IMPACT_MATRIX.json) | 20 decisions × 7 engine components; the 63-row formula table with categories; measured numbers; ESC-A6-01 data; school-key data; 111 per-clause expressibility tags |
| [SAFE_IMPLEMENTATION_CANDIDATES.json](SAFE_IMPLEMENTATION_CANDIDATES.json) | 6 behaviour-neutral candidates, each with exact files and why neutral; 5 items marked not safe now |
| [ESCALATIONS.json](ESCALATIONS.json) | ESC-A8-01 to ESC-A8-04 with the V1-V3 rulings (V1: 01, V2: 02, V3: 03 and 04), cited from `../escalations/ESCALATION_RULINGS.json` |
| [counts.mjs](counts.mjs) | Read-only self-check (below) |

## Headline results

- **Unlocks.** 43 of 111 clauses in the 26 candidate specs are already expressible; the engine is not their bottleneck. The largest engine unlock (zone operators) is not gated by any of A1-A7. Of the decisions, only A3-R7/C-STRICT (6 to 7 clauses) and A7 TXV-03 (2 to 5, blocked by ESC-A8-02) unlock anything. The rest protect current behaviour (measured 0).
- **Recommended decisions change no chart and no formula output.** Alternative Tứ Hóa tables change formula output on 0.64% (T1), 1.73% (Qing) and 2.45% (Ming) of the measurement grid (rows 16, 18, 24, 37 grade, 43). A2 left this unmeasured.
- **ESC-A6-01.** The combo_15 grade rule is not a transcription of 卷一 L663. From committed evidence only the zone (Menh palace only versus tam phương) and the missing Khoa operand are firm; the Ngọ branch comes from L661; per V1's ruling the stored L663 has no 權, 祿存 or sát clause. Under bracketed readings its verdict differs on 126 to 2,844 of 3,600 formation charts. `gradeStatus` is a public DTO field. Nothing is changed. V1 ruled it a B3 engineering predicate with an uncaptured 108s source (ESC-A8-01); which reading the product follows stays UNRESOLVED_CONFLICT (owner); SEPARATE_PR_REQUIRED.
- **Defect found.** `tuan` and `triet` are accepted as star ids by the 3B contract but give wrong answers (ESC-A8-03). V3 ruled it a real defect for a separate small PR rejecting marker-category ids in contract.js; not in this PR.
- **School keys.** Only `vanTinhNham` and `chuMenhBy` affect any chart; none of the 9 keys changes any formula output.

## Measurement method

- **Universe.** 60 sexagenary years × 12 lunar months × days 1-30 × 12 hour branches = 259,200 charts, gender 1, leap false. Uniform over the grid; **not** a birth distribution and **not** A2's solar-calendar universe.
- **Scripts.** Throwaway files in the scratchpad `a8/` directory (`static.mjs`, `static2.mjs`, `measure.mjs`, `measure2.mjs`, `esc.mjs`, `school.mjs`, `cis.mjs`, probes). They import the backend read-only. Alternative Tứ Hóa tables are applied by mutating the in-memory `tuHoaMap` object only; no file is written in the repository other than this directory.
- **Formula impact** is measured through `evaluateNormalizedFormulas(..., { includeNonPublic: true })` with default formula profiles, and through every runnable variant (67) via `evaluateRule`.
- **Inherited, not re-run:** A7's alternative-placement counts (own denominators), A3's operand classification, A1's school-key measurement (re-measured here against formula output as well).

## Limits

- Clause expressibility tags are hand-assigned from each clause's `when` field. A few ambiguous clauses could change class; tallies are approximate by a few clauses.
- ESC-A6-01 uses a 6-code-point committed span of 卷一 L663 and its hash/length; 29 code points are unseen. The stored 卷一 wikitext is not committed. The 108s article cited by the rule was not re-read. The readings S_A..S_F are bracketed assumptions, not transcriptions.
- The 卷二 layer was read from the committed `derived-juan2.txt` for structure only; nothing is quoted.
- No HTTP request was executed; route facts come from code. Whether any client renders `gradeStatus` was not inspected.
- Only default formula profiles and the runnable variants were measured.
- A2's display-level percentages and A8's formula-level percentages use different universes; compare only as indications.

## counts.mjs

Run: `node docs/knowledge/research/vietnamese-editorial-adjudication-v1/a8-engine/counts.mjs`. It writes nothing and runs no git command. It exits 1 on a strict mismatch.

**Strict (research files):**
- LF, one trailing newline, UTF-8, JSON validity, allowed file names;
- record fields, vocabularies, `humanGateUnchanged`, empty dispositions, escalation links, no forbidden state;
- 63 formula rows, 7 components per decision, category counts;
- 111 clause tags align with the committed CIS specs and their profiles; tally 43 / 6 / 62.

**Drift-guarded (backend):** 15 files with recorded LF sha256 (listed in `OBSERVED`). If all match, it checks the formula inventory, the rulesV2/legacy shadowing, the combo_15 rule shape, the contract operand lists, the chart-fact limitation, the school keys, and re-derives ESC-A6-01 on a 5-day grid (lunar days 1, 8, 14, 24, 27; 43,200 charts, about 5 s). If any hash differs or a file is missing, those checks are skipped with a WARN naming the file, and the exit code stays 0. `A8_BACKEND_ROOT=<dir>` simulates drift.

**Options:** `DYN=1` also re-derives the Tứ Hóa alternative formula impact (about 60 s). `FULL=1` uses all 30 days and compares with the full-grid numbers (slow). `--print` prints measured numbers as JSON.

## Evidence receipt

Model id the worker runs as, quoted from its own system prompt (self-reported): "You are powered by the model named Sonnet 5.5. The exact model ID is claude-sonnet-5-5."

**Inputs** (path, sha256 of LF content):

| Path | sha256 |
| --- | --- |
| docs/knowledge/research/vietnamese-editorial-adjudication-v1/CONTRACT.md | 896ec94adfa7f8224405ee9a51f01d474c2c10ca63d3030aed73b84d5d0204a0 |
| …/a1-vn-practice/DECISIONS.json | bd7d86f51f8a1d8d7fee7da95476ecd88e5deda4924fd1b5b82dbf1eb858b1fb (read before the fix round; current LF sha256 = 286f451d269bffce215baa425969c5cd11e33c2566f0d7a6dc98190f4484ea82) |
| …/a2-tuhoa/DECISIONS.json | 3f31e58a879893f41e425796662f57f515c143cdc8d100042002cfb4a8b0ec14 (read before the fix round; current LF sha256 = 5f48fe14cb915c69b6fb25cf17163695ccbb3a5bba674919dc24e45774bd783c) |
| …/a2-tuhoa/PROFILE_ALTERNATIVES.json | e66f9ba3ca6d82ff0bac93410d5ac0ef6b8b01f0ff7ef5aa57d969e8bd6669ed |
| …/a3-brightness/DECISIONS.json | 4478d2a6024ad8bb4fbb4a7cbeb03730a4bdc9789abce52d09918ede742fd4ec (read before the fix round; current LF sha256 = e9c06cf22a3d415ce0bf33a08dbd63496ab192ad98bde7219e5f609133826eb7) |
| …/a3-brightness/OPERAND_SUPPORT.json | 4bf509f9d871611f695f0a05bd0aab654ca3fd668bc75825f0b31ef0f05925f6 (read before the fix round; current LF sha256 = 17b681c5436901f04c144a13bb42ffacdb5241693feea6d70e3435e302c6c11a) |
| …/a4-r10/DECISIONS.json | f01a957a4dd30d835361e5e176b33948e1877c84fe386e2bc26a887185c06f3c (read before the fix round; current LF sha256 = 11fee70ed683ec4e66262ddacc9be557a392766aca2c4ab9176ac04ff89539c5) |
| …/a6-citations/DECISIONS.json | 9d75fca1ffa1eb6dd6b093713aabbc4ede346a44e6603710ec3b23459cfc2bee (read before the fix round; current LF sha256 = fa1e7afe569202ff6cc2f2a8b1f1800e6a9477c6fe78524ac9a7db3818236538) |
| …/a6-citations/ESCALATIONS.json | 6067ca1e314cb2eb98d7f5be0a54ee378ddfc0094b2698c100a2530076f730a0 |
| …/a6-citations/REPRODUCTION.json | b395f3033c7ca8d1fcb0397e77806ac74f9b583226e141dea78802705ce73889 |
| …/a7-variants/DECISIONS.json | 72f3159b3bb41799e431a055eb5477490507267e51a424409d976f9247e04ff3 (read before the fix round; current LF sha256 = 0af14ffc450037c6ae180aa23e8686bbcab26bdbd338bb536cfa3940d9949352) |
| docs/knowledge/research/knowledge-wave-3-1/major-stars/CONDITIONAL_INTERPRETATION_SPECS.json | c52040cf2e941108563ed3d1fede44697c789b5597255488f7822fcb0ce882c7 |
| docs/knowledge/research/source-reproducibility-v3/repin-850734/REPIN_MAP.json | 6382fd1a520398aea48127045a9903750f8ec2d2b7b11edc39a6bc58c6019035 |
| docs/engineering/SPRINT_3B_CONDITIONAL_FOUNDATION.md | cfc2ce47d25a02ef9bb821d1b58decee2a1260b57ea6703e25dd5a59110b49b4 |
| docs/engineering/KNOWLEDGE_PROJECTION_CONTRACT.md | eccc9b66629f622454c724c226a0523528875d8bb5ddabc63a0a60ac83daa5a8 |
| docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt | b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7 |

Backend files read (LF sha256) are recorded in `counts.mjs` `OBSERVED`, for example `formulaV1.mjs` 615fe1b5…8af90, `contract.js` 734aa075…1552, `chartFacts.js` 17657731…0240, `tuHoaMap.json` 9701e02c…7494, `schoolProfile.js` a828a2a6…6890, `tuviRules.mjs` 99db0ae4…1ec1. The latter three equal the hashes recorded by A2 and A1.

**Commands and outputs:**
- `node static.mjs`, `static2.mjs` (scratchpad): 63 formulas, all in the catalog; Hóa/brightness/kong/marker operand usage per row.
- `FULL=1 node measure.mjs`, `node measure2.mjs` (scratchpad): 259,200 charts per profile; T1 1,650, Qing 4,476, Ming 6,354 charts changed; recommended 0.
- `node esc.mjs`: formation 3,600; code grade met 36; nine reading probes (table in ENGINE_COMPATIBILITY.md section 4).
- `node school.mjs`: 86,400 charts; `vanTinhNham` 8,640 box changes; `chuMenhBy` 73,200 label changes; formula output 0 for all keys.
- `node probe3b.mjs`, `probe3f.mjs`: marker-id hazard, unresolved-inside-OR, association absent.
- `node counts.mjs` and `DYN=1 node counts.mjs`: all strict checks passed, 0 warnings. With `A8_BACKEND_ROOT` pointing at an empty directory: WARN and exit 0.

**Review fixes (V4-01, V1-07, V4-07, V4-10).** Escalations carry the V1-V3 rulings as relayed by the Lead; the rulings file did not yet list the A8 items when this was edited, so re-check the citation. The L663 headline now states firm points only. Records 07-11 state a basis for HIGH. Records with a non-null `selected` and an unresolved state carry `statesScope`.

**Process note.** The worker rule against git commands was followed: no git command, including read-only ones, was run.
