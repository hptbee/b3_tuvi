# tuhoa-profile (R6): Tứ Hóa profile and operand decisions

Part of `human-review-preparation-v1`; the shared contract is [../CONTRACT.md](../CONTRACT.md). This is preparation only. It selects no profile, default, table cell or decision outcome, and it grants nothing.

## Scope

Natal Tứ Hóa keyed to the birth-year stem. The packet covers:

- the 庚, 辛 and 壬 variants;
- HW-01 (the Ming 庚/壬 cell, f76L c10);
- HW-10 (the Tứ Hóa half);
- explicit naming of source profiles;
- conditions that cannot be evaluated until a profile is chosen;
- Ming, Qing and modern disagreements, laid out as a witness matrix;
- property-level test requirements for a future human-designed test set.

Non-natal layers (TP-02) and the calendar conventions are covered only as decisions that sit next to the table. The conventions are the year boundary (TP-03), the leap month (TP-04) and the 子 hour (TP-05).

**Out of scope, with the owner of each:**

| Topic | Owner |
| --- | --- |
| The tuhoa_nham Source Review dossier | R7, `../tuhoa-nham-review/` |
| Rights decisions such as OD-5 | R1 |
| The case-design protocol | R9 |
| Brightness of the Hóa stars (`starStatus.json` Hóa rows; wave-2 TU_HOA §E2, §F.4) | Not prepared here |
| The formation-name half of HW-10 (`knowledge-wave-2/HUMAN_REVIEW_QUEUE_DELTA.md`:20) | Out of scope; stays as recorded |

## Files

| File | Content |
| --- | --- |
| [TUHOA_PROFILE_DECISIONS.json](TUHOA_PROFILE_DECISIONS.json) | Machine-readable data: witnesses, runtime observation, 28 matrix rows, 5 other divergences, 15 decisions (HW-10's Tứ Hóa half in 3 parts), an 18-item TP-OP-01 operand list, decision order, minimum sets before an executable spec, 10 conditions that need a profile decision, 5 profile options (none selected), test requirements, counts |
| [TUHOA_PROFILE_DECISIONS.md](TUHOA_PROFILE_DECISIONS.md) | Packet for reviewers and the owner, with the matrix and the HW-10 owner form |
| [counts.mjs](counts.mjs) | Read-only self-check. Paths come from `import.meta.url`. It exits 1 on any mismatch. |

## ID reconciliation

- **Reused as recorded:** HW-01, HW-11, SA-12 (which merges HWF-13, HW31-B-03 and R4), SA-13 (which merges HW-09, 辛 part), SA-14, SA-15, and the gate IDs `tuhoa_nham.c7` and `tuhoa_canh.c7`.
- **HW-10 (not unchanged):**
  - Only the Tứ Hóa half is prepared, split into `HW-10.a`, `.b` and `.c` for the owner form. The decision ID stays `HW-10`.
  - The formation-name half (`knowledge-wave-2/HUMAN_REVIEW_QUEUE_DELTA.md`:20) is out of scope here and stays as recorded.
- **Reviewer roles:**
  - HW-01: READER_MING.
  - SA-13: READER_VN (the role R9 is adding).
  - TP-OP-01: READER_QING, or the PANEL.
  - The decision class stays DOMAIN_REVIEWER for all three.
- **Aliases (Lead ruling b):** TP-OP-01 = R7 `c3-gloss`; TP-ENG-01 = R7 `ENG-SELECTOR`.
- **New, flagged `newQuestion: true`:**
  - `TP-OP-01` (operand expansion). It collects `tuhoa_nham.c3` and `tuhoa_canh.c3`.
  - `TP-02` (cross-layer table coherence).
  - `TP-03` (year boundary for the birth-year stem). It is cross-linked to HW3-C-10, which asks the boundary for temporal rules: related, but not the same question (Lead ruling a).
  - `TP-04` (leap-month convention for natal placement). It is cross-linked to HW3-C-05 (leap-month gap for monthly layers).
  - `TP-05` (子-hour / day-rollover convention).
  - `TP-ENG-01` (engineering prerequisites).
- **Calendar conventions:** TP-03, TP-04 and TP-05 have owner OWNER, with DOMAIN_REVIEWER input, and state OWNER_DECISION_PENDING. Nothing is selected. One owner session is recommended for these three together with HW3-C-10 and HW3-C-05.

## Limits

- **Every Ming reading is an AI transcription** (W1 K and J), read four times by one model family. It is marked `aiOnly: true`, and `humanVerified` is false for every witness.
- **`visual-collation/` has no Ming Tứ Hóa evidence.** It holds a T1 p.230 glyph check only, so no Ming image evidence beyond the AI transcription was available.
- **No protected text.** No T1, V1 or H1 text appears. Qing text is cited only by `ws2-1963110.txt` line. Chinese appears only as star names, stem and slot characters, and differing characters of four or fewer per item.
- **The formula consumer list is a string scan,** not a reachability analysis. Co-location counts for 庚 and 辛 were not computed. The 壬 figures are quoted from READINESS.json.
- **No runtime file was modified,** and no engine or test was run.
- **Runtime drift guard.** `counts.mjs` reads one backend file, `backend/src/data/tuHoaMap.json`, for the four runtime comparison rows. `TUHOA_PROFILE_DECISIONS.json` records the LF sha256 of every backend file read, under `runtimeObservation.observedBackendFiles`.
  - **Hash matches:** the runtime checks run strictly.
  - **Hash differs, or the file is missing:** those checks are skipped and a `WARN` line names the file and both hashes. The exit code is not affected.
  - **Research-file checks stay strict** in both cases.
  - **Simulating drift:** `TUHOA_PROFILE_RUNTIME_PATH=<file>` reads that file instead of the backend table, which is never touched.
  - **After drift, rows M-06, M-15, M-21 and M-28 still describe the table as observed** when this packet was written.

## Evidence receipt

### Inputs read (sha256 of LF-normalised content)

| sha256 | Path |
| --- | --- |
| fcb8a3ce7a53858ce2b6647f2001e6853adfa19c3b929c7f470710307756f333 | docs/knowledge/research/human-review-preparation-v1/CONTRACT.md |
| 36b4a8e51e653b3a65198a34fda2e433b52ebbffab02bd5e627830bb45268488 | docs/knowledge/research/knowledge-wave-2/TU_HOA_RESEARCH.md |
| d8c8d91c6501d16570dbfc09a62084b23c63558c386b2984c199e4abff5cedc6 | docs/knowledge/research/knowledge-wave-2/HUMAN_REVIEW_QUEUE_DELTA.md |
| 91ac7fe5ba50de134586d0d417b2ea2882c57ef5789cb89490414b70f5fdd5a6 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt |
| 977254af62570984acae0a38ef3078d650956e452b4d575a4700dc78f5f01a47 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5b_J.txt |
| a8a9921f4dbfdac09fb6acabd02b08a8e19a38ac0b19bdd3d19eea0480b92c51 | docs/knowledge/research/knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.md |
| e2732d56241176e51bafcfb7bdedb422c1ccb7178d3fe91a6ae142eb6169e225 | docs/knowledge/research/knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json |
| 51f07c4470efc0224a8013a4c4d7f16ec2b5e39efba4a7c206528ed77115b12e | docs/knowledge/research/knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md |
| 16d487191a49594bb9c9cecc6c84d2c457f47ce7ce9a2514f00df11045cef2a7 | docs/knowledge/research/knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md |
| a622207c55e20c7ad36b07258f732eb45d6d64ea316b9210eebd17b3b622be27 | docs/knowledge/research/knowledge-wave-3-1/source-conflicts/CONFLICT_DOSSIER.md |
| 0496f2a49aa2d2185451d916f768b932e2d4d98bfd0cc5e34e498410f8898948 | docs/knowledge/research/knowledge-wave-3-1/integration/HUMAN_REVIEW_QUEUE.md |
| f7d1fc9edcf6e0f286231474fc0969d0705ad8554de4290fb9059cba31b80f7f | docs/knowledge/research/citation-readiness-v1/HUMAN_DECISION_PACKET.md |
| a5abc17aa9575acd151b2d05ec71e233f3f777d702d5169bf63029b50d18727c | docs/knowledge/research/citation-readiness-v1/semantic-adjudication/ADJUDICATION_QUESTIONS.json |
| 63a266bb1eeb7bf97be7ec7374f87b7c0dcd7c8633c847a2edbbad60bc759014 | docs/knowledge/research/citation-readiness-v1/semantic-adjudication/DECISION_TABLES.md |
| af49bfac9fb1eac3460672a6ba50c32315217b651c455e7b28d08942f422bc90 | docs/knowledge/research/citation-readiness-v1/source-review-readiness/READINESS.json |
| 144efdc1809b83f8d12f2530f82c304a0916105afa4d6914bfdbb01b0b1b1a4b | docs/knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json |
| d0086a7aabb9a99eb37618509ece765f068f24fbd92740ec1c7858a7c8852ad2 | docs/knowledge/research/source-reproducibility-v2/conflict-reassessment/HUMAN_ADJUDICATION_QUESTIONS.json |
| 9041ff71b00fa3a6506ec3abd90f8714fdde82e08274b0ce4fca8c6ff5df89f2 | docs/knowledge/research/source-reproducibility-v2/conflict-reassessment/README.md |
| e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875 | docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt |
| bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt |
| 084984efdc46adbc115fc35707f80d1dfd28d114ac26645f3c8dd561f1b1cf09 | docs/knowledge/research/fortune/modern-minor/review-context.txt |
| 93fe46cdcf03529c47c7bda24b1081922d582da204cdaf449673482162e0acdf | docs/knowledge/research/fortune/modern-decadal-mutagen/source-span.txt |
| b1fa5cf82b04c58c780e8a9ab1b2139f7624d24d707758ed43377e1ee7286b29 | docs/knowledge/research/visual-collation/page-230-collation.json |
| b1cbabc3a87195073ed6ae3c5b4d1116f68d92824d32148c92336c8d3dc483ce | docs/knowledge/schools.json |
| 15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671 | docs/knowledge/sources.json |
| 9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494 | backend/src/data/tuHoaMap.json (read only) |
| 615fe1b579a113eac74b084eccb8e78088fd3acd2a818c59ebf6965b23d8af90 | backend/src/data/formulaV1.mjs (read only) |
| 99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1 | backend/src/engine/tuviRules.mjs (read only) |
| 464bda45bc775357fcc13456a612603735767635c49abae847358f3107232a3b | backend/src/engine/normalizeChart.js (read only) |
| b569002cc84306793b8bf667f2a526232596e415041059d51428f9cb69e9e044 | backend/src/knowledge/modernMajorMutagenBinding.js (read only) |
| dd44fd407ac85f4b9214a7e7135e7634a049b7f319af56ae413b4015771364be | backend/src/time/modernMajor.js (read only) |
| 4d6c4d0cab2a367ff3a0596d22b1ad5d77200d4976a97a5e4b9a635de8d1be89 | docs/knowledge/research/human-review-preparation-v1/tuhoa-nham-review/DOSSIER.md (R7 work in progress; read once for SP-BND-4, may change) |

### Commands

All commands were read-only, apart from writing the four files in this directory.

- **Searches:** `grep`, `sed -n` and `awk` over the inputs above, for HW-01, HW-10, 庚, tuHoa and Tứ Hóa.
- **JSON inspection:** `node -e` over READINESS.json, ADJUDICATION_QUESTIONS.json, TU_HOA_VARIANT_MATRIX.json, schools.json, sources.json and RIGHTS_MATRIX.json.
- **Formula scan:** `node --input-type=module`, importing `backend/src/data/formulaV1.mjs` and string-scanning its `FORMULAS` export for Hóa star names. Nothing was evaluated or written.
- **Review-fix inputs:** for TP-04, `backend/src/engine/tuviRules.mjs`:22–26 and :157, and the `schools.json` variants (read only). For TP-05, `human-review-preparation-v1/tuhoa-nham-review/DOSSIER.md` SP-BND-4 (R7, a single grep line).
- **Input hashes:** a `node -e` sha256 over CRLF→LF-normalised content of the inputs.
- **Self-check:** `node docs/knowledge/research/human-review-preparation-v1/tuhoa-profile/counts.mjs`.
- **Drift-guard verification** (every scratch file lives in the session scratchpad, and backend/ was not edited):

  | Run | How | Result |
  | --- | --- | --- |
  | (a) Normal | plain run | exit 0, runtime checks run |
  | (b) Identical copy | `TUHOA_PROFILE_RUNTIME_PATH` set to a byte copy of tuHoaMap.json | exit 0, runtime checks run |
  | (c) Drift | override set to a copy with Tả Phù replaced by Thiên Phủ | WARN with recorded hash 9701e02c… and current hash efabab98…; exit 0 |
  | (d) Missing | override set to a nonexistent file | WARN, current hash MISSING; exit 0 |
  | (e) Strictness | scratch mirror of this directory plus its two research inputs, with `counts.matrixRows` changed to 29 | FAIL `counts.matrixRows 29 != 28`, exit 1. The missing backend also gave a WARN, as expected. |
  | (f) Operand coverage | scratch mirror with a byte copy of tuHoaMap.json; the 曲 item renamed | FAIL `TP-OP-01 operandList lacks abbreviation 曲`, exit 1 |

### Outputs

| sha256 (LF) | File |
| --- | --- |
| af912e5e1649fbea541072dfbf5c2da987fce01f4f838883623a2935df783089 | TUHOA_PROFILE_DECISIONS.json |
| 9cc537b0f9b7ef0a54af942577843e543261ce7eb2b11a496937fe080b007876 | TUHOA_PROFILE_DECISIONS.md |
| f2a4e526c0cc7499f3db18528b1600f1d231dd0a18e4b87ad4e1d16d65f48907 | counts.mjs |

Self-check result (exit 0): `OK: 15 decisions (DOMAIN_REVIEWER 5, OWNER 8, PANEL 2), 28 matrix rows (壬科 7, 庚忌 9, 庚科 6, 辛權 6), nothing selected; runtime checks run.`

README.md is not hashed here (it would contain its own hash).
