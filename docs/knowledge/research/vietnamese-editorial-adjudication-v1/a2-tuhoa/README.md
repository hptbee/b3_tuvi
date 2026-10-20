# a2-tuhoa: Tứ Hóa source and profile resolution (A2)

This is part of `vietnamese-editorial-adjudication-v1`. The binding rules are in [../CONTRACT.md](../CONTRACT.md). For a readable summary, start with [TUHOA_RESOLUTION.md](TUHOA_RESOLUTION.md).

## Scope

This packet covers the natal Tứ Hóa table keyed to the birth-year stem. It covers:

- the four differing cells: 庚科, 庚忌, 辛權 and 壬科;
- the 11 A2 backlog rows: HW-01, HW-10, SA-12, SA-13, SA-14, SA-15, TP-OP-01, TP-02, TP-ENG-01, tuhoa_canh.c7 and HW-11;
- the HW-10 parts .a, .b and .c, as separate records.

It inherits the following work and does not redo it:

- R6 `human-review-preparation-v1/tuhoa-profile/`;
- R7 `tuhoa-nham-review/DOSSIER.json`;
- SA-12 to SA-15;
- the v3 Qing excerpts;
- wave-2 `TU_HOA_RESEARCH.md`.

It does **not** cover:

- the calendar conventions TP-03, TP-04 and TP-05, which are not A2 rows;
- the brightness of the Hóa stars;
- non-natal or flying 四化;
- the formation-name half of HW-10.

## Files

| File | Content |
| --- | --- |
| [DECISIONS.json](DECISIONS.json) | `evidenceIndex` (20 ids), 18 `records` with every CONTRACT field, and 11 `dispositions`. Each record also has `historicalReadings`, `vnConvention` and `runtime`. |
| [PROFILE_ALTERNATIVES.json](PROFILE_ALTERNATIVES.json) | Six named profiles: cells, family, whether each is a labelled synthesis, `differsFromRuntime`, measured chart impact and distinct stars per slot |
| [ESCALATIONS.json](ESCALATIONS.json) | Two items that need human readers (T1 辛權 in other copies; 壬 左輔 provenance) |
| [TUHOA_RESOLUTION.md](TUHOA_RESOLUTION.md) | Readable resolution |
| [counts.mjs](counts.mjs) | Read-only self-check. It exits 1 on any research mismatch. The single backend read is drift-guarded. |

## Limits

- **The Ming witness is AI-only.** Nothing is selected for HW-01, SA-12 or tuhoa_canh.c7.
- **T1 is one file, the 2014 InDesign rebuild.** No T1 text appears in this packet; it is cited only by locators, line sha256 and font-code hashes. A2 read the text layer only to locate cells. The glyph-code comparison is an **AI machine check, not a human reading**. The 1956 printing and the 2012 and 2017 copies are not collated.
- **T1 is the only Vietnamese table witness available.** V1 and the H1 excerpt have no stem table. Two web searches on 2026-10-20 found nothing usable, and no web content is used as evidence.
- **`P-VN-EDITORIAL` is a labelled editorial synthesis.** It is not the table of any single Vietnamese print.
- **The chart impact assumes uniform weighting** over days 1900–2099 and over the 12 hour branches. Formula-level impact was not executed.
- **No runtime file, code or frozen packet was edited.** No git command was run. `implementationPermittedNow` is `SEPARATE_PR_REQUIRED` for any table change. Source-labelled metadata may only be `INTERNAL_OPT_IN_ONLY`.
- **State scope (V4-10 fix).** Records A2-CELL-TAN-QUYEN, SA-13, SA-15 and HW-11 have a non-null `selected` and also an unresolved or insufficient-evidence state. Each now carries `statesScope`, which maps every state to `HISTORICAL_READING` or `VN_PRODUCT_CONVENTION`. `counts.mjs` enforces this for any such record.
- **States describe AI research only.** Nothing is SOURCE_VERIFIED, HUMAN_VERIFIED, EXPERT_APPROVED or RELEASE_AUTHORIZED. c7 and c9 stay NOT_MET. Every disposition has `humanGateUnchanged: true`.

## Drift guard (counts.mjs)

`counts.mjs` reads `backend/src/data/tuHoaMap.json`. The LF sha256 it expects is recorded at `PROFILE_ALTERNATIVES.json` `runtimeTable.sha256Lf`.

- **Hash matches:** the comparisons against the runtime table run strictly.
- **Hash differs, or the file is missing:** a `WARN` line is printed, the runtime comparisons are skipped, and the exit code is not affected.
- **Simulating drift:** set `A2_TUHOA_RUNTIME_PATH=<file>`.

Every other check is strict:

- record fields and vocabularies;
- disposition coverage against `BACKLOG_ASSIGNMENT.json`;
- Qing line hashes against `EXCERPT_INDEX.json`;
- profile diffs and distinctness;
- the SA-15 cells;
- the TP-OP-01 15/16/17 correspondence.

## Evidence receipt

### Inputs (sha256 of LF content)

| sha256 | Path |
| --- | --- |
| 896ec94adfa7f8224405ee9a51f01d474c2c10ca63d3030aed73b84d5d0204a0 | docs/knowledge/research/vietnamese-editorial-adjudication-v1/CONTRACT.md |
| 7d1bee83c53b16ed1e1f4ae218a6cc6c7851cf5d942f9e680f85f6ad1e7e7dad | docs/knowledge/research/vietnamese-editorial-adjudication-v1/BACKLOG_ASSIGNMENT.json |
| af912e5e1649fbea541072dfbf5c2da987fce01f4f838883623a2935df783089 | docs/knowledge/research/human-review-preparation-v1/tuhoa-profile/TUHOA_PROFILE_DECISIONS.json (equals R6's recorded output hash) |
| 9cc537b0f9b7ef0a54af942577843e543261ce7eb2b11a496937fe080b007876 | docs/knowledge/research/human-review-preparation-v1/tuhoa-profile/TUHOA_PROFILE_DECISIONS.md (equals R6's recorded output hash) |
| df3faca991d4cac5fb560149320e89a26dba1232e37ebf810b8f5d0c51f451ba | docs/knowledge/research/human-review-preparation-v1/tuhoa-profile/README.md |
| 462139e14d54533f0908b075cb752e9b4d88a9e127ecb12381920d1e81810109 | docs/knowledge/research/human-review-preparation-v1/tuhoa-nham-review/DOSSIER.json |
| a5abc17aa9575acd151b2d05ec71e233f3f777d702d5169bf63029b50d18727c | docs/knowledge/research/citation-readiness-v1/semantic-adjudication/ADJUDICATION_QUESTIONS.json |
| e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875 | docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt |
| f9a2f776180bd9abf2b9acd6e15af31fcf12c22ef33c370151aad72c65a16443 | docs/knowledge/research/source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json |
| 80a617cbc1e366f8d4bc065f582ea508e052e243faaa0b892be1d52371697a03 | docs/knowledge/research/source-reproducibility-v3/t1-reacquisition/README.md |
| 36b4a8e51e653b3a65198a34fda2e433b52ebbffab02bd5e627830bb45268488 | docs/knowledge/research/knowledge-wave-2/TU_HOA_RESEARCH.md |
| 91ac7fe5ba50de134586d0d417b2ea2882c57ef5789cb89490414b70f5fdd5a6 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt |
| 977254af62570984acae0a38ef3078d650956e452b4d575a4700dc78f5f01a47 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5b_J.txt |
| 084984efdc46adbc115fc35707f80d1dfd28d114ac26645f3c8dd561f1b1cf09 | docs/knowledge/research/fortune/modern-minor/review-context.txt |
| 93fe46cdcf03529c47c7bda24b1081922d582da204cdaf449673482162e0acdf | docs/knowledge/research/fortune/modern-decadal-mutagen/source-span.txt |
| 15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671 | docs/knowledge/sources.json |
| 9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494 | backend/src/data/tuHoaMap.json (read only) |
| 99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1 | backend/src/engine/tuviRules.mjs (read only; imported by the scratch measurement) |
| b0eebeaed01abdf0e3808c36c17195bffa9794372af14a186b9a934c94a0d4dc | backend/src/engine/lunar.js (read only; imported) |
| e2e57372c9df9e4c5bce9c6082260421901bb8d9cbb09341d08e1a37b9586417 | backend/src/engine/starNames.js (read only; imported) |
| c9e4c30c2939c64bdab3a98d378200f2be8ecbf801bb33446a74fc262827d625 | backend/src/engine/hourBranch.js (read only) |
| 02165f819007213fb4cbc38b42aab4cdaff5a71908e1e31a2b34a6f9c6affb63 | backend/src/routes/chartRoutes.js (read only; argument mapping) |

**Out-of-repository inputs** (session scratchpad 291a8a8d…; never copied):

| sha256 | Input |
| --- | --- |
| 7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024 | T1 text layer `sv2/t1/tb_pypdf_regenerated.txt`, raw CRLF bytes. This equals the v3 pin. Its LF sha256 is 38b8908746b8e705d3d77e450d36b3730ba7b0abbfd3eab03d581267ceadb74c. |
| 941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458 | T1 PDF. The three scratch copies are identical and equal the `sources.json`:285 pin. |
| — | V1 and H1 scratch text layers, searched for a stem table and not quoted |

### Commands and outputs

All commands were read-only, apart from writing the six files in this directory and scratch files.

1. **Inheritance check.** `node -e` sha256 recomputation of `ws2-1963110.txt` lines 21, 23, 25, 27 and 29. All five equal the `EXCERPT_INDEX.json` WS2 ranges 76, 78, 80, 82 and 84.
2. **T1 locating.** `awk` over text-layer L428–450 and a `grep` for stem and Hóa lines. Only locators and line hashes were recorded:

   | Line | LF sha256 |
   | --- | --- |
   | L444 | b3bcd619… |
   | L445 | 31003825… |
   | L446 | f8e415eb… |

   The R6 locator "L627–638" refers to the separate scrambled extraction `vn/tb/tb.txt`. A2 confirmed that the 權 column there also carries 天梁 at the 辛 position.
3. **Glyph check.** `python -I glyphcheck.py <T1 pdf>` (scratch; script sha256 f925f3c3…). Results:
   - The 辛權 cell has the same code string as the 乙權, 己科 and 壬祿 cells (prefix faa826b598864b11).
   - It differs from the 庚祿 and 甲忌 cells (prefix 16552559543ae37f).
   - The 庚科 cell equals the 癸科 cell, and the 庚忌 cell equals the 丙祿 cell.
   - 50 cells were located. The output is in scratch `glyphcheck-out.txt`, sha256 86654f8c….
4. **Impact.** `node impact.mjs <repo> 1900 2099` (scratch; script sha256 92a91e03…; output sha256 80e089f0…). It ran in about 27 s over 876,588 charts. Results:

   | Profile | Star-level | Palace-level | Mệnh-level |
   | --- | --- | --- | --- |
   | QING | 87,540 | 80,264 | 13,587 |
   | MING-AI | 175,416 | 168,140 | 34,199 |
   | T1 | 87,528 | 74,422 | 11,624 |
   | VN / IZTRO | 0 | 0 | 0 |

5. **Profile file.** `node gen-profiles.mjs <repo> <out> impact-out.txt` (scratch; script sha256 f6897ff6…) generated `PROFILE_ALTERNATIVES.json`.
6. **Self-check.** `node docs/knowledge/research/vietnamese-editorial-adjudication-v1/a2-tuhoa/counts.mjs` exits 0 with: `OK: 18 records, 11 dispositions (UNRESOLVED_EVIDENCE 3, VN_EDITORIAL_CHOICE 3, SOURCE_SPECIFIC_CHOICE 2, VALID_ALTERNATIVE 1, LOW_PRIORITY_NO_PRODUCT_IMPACT 2), 6 profiles (differsFromRuntime 0/0/1/1/3/0), 2 escalations; Qing hashes ok; TP-OP-01 15/16/17 ok; runtime checks run.`
7. **Drift-guard runs** (scratch only):

   | Run | Result |
   | --- | --- |
   | Byte copy of the table | exit 0, runtime checks run |
   | Tả Phù → Thiên Phủ copy | WARN with recorded 9701e02c… and current efabab98…; exit 0 |
   | Missing file | WARN, current MISSING; exit 0 |
   | Scratch mirror with P-MING-AI-READ `differsFromRuntime` set to 2 | FAIL ×2; exit 1 |

### Outputs (sha256 of LF content)

| sha256 | File |
| --- | --- |
| 5f48fe14cb915c69b6fb25cf17163695ccbb3a5bba674919dc24e45774bd783c | DECISIONS.json |
| e66f9ba3ca6d82ff0bac93410d5ac0ef6b8b01f0ff7ef5aa57d969e8bd6669ed | PROFILE_ALTERNATIVES.json |
| 9e48eb9b326b229fae34830d98ad7147267acdc384a8b937fa1e0e198d7c51c5 | ESCALATIONS.json |
| 2f76a7578fde0b3b52cafb408272987dbe41e927982e29d9faf472d51fcdd32c | counts.mjs |
| e45328d1decc797d5e50b3625b8aa67d9ceaa52382fe1ecbdd76127a19828c0a | TUHOA_RESOLUTION.md |

README.md is not hashed here, because it would contain its own hash.

### Model

Self-reported, quoted from this worker's system prompt: "You are powered by the model named Opus 5.5. The exact model ID is claude-opus-5-5."
