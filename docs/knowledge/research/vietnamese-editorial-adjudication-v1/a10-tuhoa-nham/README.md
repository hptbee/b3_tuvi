# a10-tuhoa-nham: tuhoa_nham pilot (A10)

This is part of `vietnamese-editorial-adjudication-v1`. The binding rules are in [../CONTRACT.md](../CONTRACT.md). For a readable summary, start with [PILOT.md](PILOT.md).

## Scope

This packet covers one backlog row: `tuhoa_nham.c7`, the profile-compatibility decision for the named scope 壬 化科 = 天府 (全書 row, natal only).

It inherits the following work and does not redo it:

- R7 `human-review-preparation-v1/tuhoa-nham-review/DOSSIER.json` and `.md`, which provide:
  - the recorded gates;
  - the c7 preconditions;
  - the c9 requirements;
  - the 10 scenario properties;
  - reachability and the counts.
- A2 `a2-tuhoa/`, which provides:
  - `P-VN-EDITORIAL` as the VN convention;
  - `P-QING-QUANSHU` and `P-SCOPED-QUANSHU`;
  - its SA-14 and TP-OP-01 records.

It adds the following:

- an independent assessment of the governing witness, with hashes recomputed;
- the profile dependency and the profile identity;
- Sprint 3B expressibility;
- an internal-only candidate specification;
- 13 AI-designed cases.

It does **not** cover:

- other stems;
- temporal 四化;
- the meaning of 化科;
- formation consumers;
- calendar conventions (A9);
- the Ming reading (HW-01).

## Files

| File | Content |
| --- | --- |
| [DECISIONS.json](DECISIONS.json) | `evidenceIndex` (17 ids), 10 `records` with every CONTRACT field, and 1 disposition (`tuhoa_nham.c7`, gate NOT_MET, `humanGateUnchanged: true`) |
| [CANDIDATE_SPEC.json](CANDIDATE_SPEC.json) | Internal candidate (`AI_SELECTED_PROVISIONAL`, `INTERNAL_OPT_IN_ONLY`). It contains: <ul><li>scope, profile dependency and profile identity;</li><li>governing lines with their hashes, and operands;</li><li>a canonical expression that needs new operands;</li><li>the valid-but-UNSUPPORTED current-syntax rendering;</li><li>a lowered diagnostic that is not bindable;</li><li>forbidden constructs, the new-operand requirements (SEPARATE_PR_REQUIRED) and blockers.</li></ul> |
| [AI_DESIGNED_CASES.json](AI_DESIGNED_CASES.json) | 13 cases (3 positive, 4 negative, 6 boundary). Every case is labelled `AI_DESIGNED_NOT_C9` and has: <ul><li>runtime and lunar input forms;</li><li>TP-03, TP-04 and TP-05 handling;</li><li>source locators;</li><li>the expected outcome under the source row;</li><li>the rival-row outcome;</li><li>a separate runtime observation marked as not an oracle.</li></ul> |
| [ESCALATIONS.json](ESCALATIONS.json) | Two OWNER/Lead questions: edition registration, and whether lowering is acceptable |
| [PILOT.md](PILOT.md) | Readable pilot |
| [counts.mjs](counts.mjs) | Read-only self-check (see below) |

## Limits

- **AI only.** Nothing here is human or expert verified.
  - No c7, c9, panel or owner record is created or presumed.
  - No Source Review score changes. c7 and c9 stay NOT_MET.
- **The cases are not c9.** They were designed by the same AI that wrote the spec. They must be withheld from any human c9 designer, like P1, N1, B1, B2 and N2.
- **Placement rules.** 安命, 五虎遁, 納音 局, the 紫微 position and the 天府 mirror have no committed Qing line.
  - They are applied by an independent AI algebra.
  - Agreement with the runtime placement (0 mismatches over 87,540 壬 charts) shows consistency, not historical correctness.
- **The 壬 counts reproduce R7** (22,968 / 2,088 / 1,980 / 1,908 / 180) by the same method family, so this is not an independent check.
- **立春 dates.** The dates for 2022 and 2023 used in BND-2a and BND-2b are AI-recalled. They were not computed in the repository, and a reviewer must confirm them.
- **Qing text** appears only as committed in `source-reproducibility-v3/qing-excerpts/`, cited by file and line. No T1, V1 or H1 text appears.
- **No edits outside this directory.**
  - No code, registry, frozen file or runtime table was edited.
  - No git command was run.

## Self-check (counts.mjs)

Run from the repository root: `node docs/knowledge/research/vietnamese-editorial-adjudication-v1/a10-tuhoa-nham/counts.mjs`.

**Strict checks** (exit 1 on mismatch):

- CONTRACT record fields and vocabularies;
- disposition coverage against `BACKLOG_ASSIGNMENT.json`;
- forbidden claims;
- seven Qing line hashes against `EXCERPT_INDEX.json`;
- candidate-spec permissions;
- the registry source entry;
- the 壬 algebra counts;
- re-derivation of every case's placement facts and 化科 expectation by an embedded algebra that reads no backend file;
- case labels (`sourceDefinesThisBoundary` is NO, except `FAMILY_TEXT_EXISTS_AI_UNVERIFIED` for BND-4);
- BND-4 partition C.

**Drift-guarded backend reads:** `tuHoaMap.json`, `contract.js`, `chartFacts.js`, `evidence.js` and `tuviRules.mjs`.

- **Hash matches:** the observation is checked strictly.
- **Hash differs, or the file is missing:** `WARN`, the check is skipped, and the exit code is unaffected.
- **Simulating drift:** set `A10_BACKEND_ROOT=<dir>`.

## Evidence receipt

### Inputs (sha256 of LF-normalized content)

| sha256 | Path |
| --- | --- |
| 896ec94adfa7f8224405ee9a51f01d474c2c10ca63d3030aed73b84d5d0204a0 | docs/knowledge/research/vietnamese-editorial-adjudication-v1/CONTRACT.md |
| 7d1bee83c53b16ed1e1f4ae218a6cc6c7851cf5d942f9e680f85f6ad1e7e7dad | docs/knowledge/research/vietnamese-editorial-adjudication-v1/BACKLOG_ASSIGNMENT.json |
| 462139e14d54533f0908b075cb752e9b4d88a9e127ecb12381920d1e81810109 | docs/knowledge/research/human-review-preparation-v1/tuhoa-nham-review/DOSSIER.json |
| f10998d5b6957040b88c5e496622c00615597e5205b3df19832996d3c84f0078 | docs/knowledge/research/human-review-preparation-v1/tuhoa-nham-review/DOSSIER.md |
| 3f31e58a879893f41e425796662f57f515c143cdc8d100042002cfb4a8b0ec14 | docs/knowledge/research/vietnamese-editorial-adjudication-v1/a2-tuhoa/DECISIONS.json |
| e66f9ba3ca6d82ff0bac93410d5ac0ef6b8b01f0ff7ef5aa57d969e8bd6669ed | docs/knowledge/research/vietnamese-editorial-adjudication-v1/a2-tuhoa/PROFILE_ALTERNATIVES.json |
| e45328d1decc797d5e50b3625b8aa67d9ceaa52382fe1ecbdd76127a19828c0a | docs/knowledge/research/vietnamese-editorial-adjudication-v1/a2-tuhoa/TUHOA_RESOLUTION.md |
| 0af647d0dd45580cae692c16ec4b902fb3266ef17aa068c40eec609e7374af0a | docs/knowledge/research/vietnamese-editorial-adjudication-v1/a2-tuhoa/README.md |
| 9e48eb9b326b229fae34830d98ad7147267acdc384a8b937fa1e0e198d7c51c5 | docs/knowledge/research/vietnamese-editorial-adjudication-v1/a2-tuhoa/ESCALATIONS.json |
| e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875 | docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt |
| f9a2f776180bd9abf2b9acd6e15af31fcf12c22ef33c370151aad72c65a16443 | docs/knowledge/research/source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json |
| 3e5e57ad5cca901903cabe5458e0b8213a9251efb59164b38458eb222790ea2f | docs/knowledge/research/source-reproducibility-v2/conflict-reassessment/CONFLICT_REASSESSMENT.json |
| 3d3a2b31985d43bd92b171d39cd3c6058a30d66962ac53440fe27b421b225557 | docs/knowledge/research/knowledge-wave-3-1/source-review/EXAMPLE_PROPOSALS.json |
| 63a266bb1eeb7bf97be7ec7374f87b7c0dcd7c8633c847a2edbbad60bc759014 | docs/knowledge/research/citation-readiness-v1/semantic-adjudication/DECISION_TABLES.md |
| 084984efdc46adbc115fc35707f80d1dfd28d114ac26645f3c8dd561f1b1cf09 | docs/knowledge/research/fortune/modern-minor/review-context.txt |
| 15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671 | docs/knowledge/sources.json |
| b1cbabc3a87195073ed6ae3c5b4d1116f68d92824d32148c92336c8d3dc483ce | docs/knowledge/schools.json |
| cfc2ce47d25a02ef9bb821d1b58decee2a1260b57ea6703e25dd5a59110b49b4 | docs/engineering/SPRINT_3B_CONDITIONAL_FOUNDATION.md |
| 734aa075e8b2d1f8732ecddcd4b57f91a3c86fe7878d3ab47415dd5025ce1552 | backend/src/knowledge/conditional/contract.js (read only) |
| 176577319bf7021f63e396904ddbb7deab88bb1091f22f1ad4b6ee8d02770240 | backend/src/knowledge/conditional/chartFacts.js (read only) |
| 27935fe4cfc2204673d48d8c189eaf9faf01f48ea314d4f24eed70511abb08e1 | backend/src/knowledge/conditional/evidence.js (read only) |
| 6484c808f3968c16306698e35f82d241f18e6696d4f02aaf2e2756b5d6de9c01 | backend/src/knowledge/conditional/evaluate.js (read only) |
| 9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494 | backend/src/data/tuHoaMap.json (read only) |
| 99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1 | backend/src/engine/tuviRules.mjs (read only; imported by scratch) |
| b0eebeaed01abdf0e3808c36c17195bffa9794372af14a186b9a934c94a0d4dc | backend/src/engine/lunar.js (read only; imported by scratch for date conversion) |
| c9e4c30c2939c64bdab3a98d378200f2be8ecbf801bb33446a74fc262827d625 | backend/src/engine/hourBranch.js (read only; imported) |
| 464bda45bc775357fcc13456a612603735767635c49abae847358f3107232a3b | backend/src/engine/normalizeChart.js (read only) |
| bc353176087ab66dd9fa8f1367e17fc4e1d910b71faa2352956331367b7255f4 | backend/src/engine/conditionEval.js (read only) |
| 5fc308599204b76e6a801a8ecbef1967b297f14514fde8d67c03be4f17188317 | backend/src/engine/starCatalog.js (read only; star ids) |
| dd44fd407ac85f4b9214a7e7135e7634a049b7f319af56ae413b4015771364be | backend/src/time/modernMajor.js (read only) |
| 5d76db4cf5f4bd57b6dcb47d9dcdbbe94c35691d7af7c70c07e5e75841b26198 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt (locator :95-96 for BND-4 reading C, cited from the V2-03 review; AI transcription, not quoted) |
| bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt (locator :112, dependent copy; not quoted) |

### Commands and outputs

All commands were read-only, apart from writing the seven files in this directory and the scratch files. Scratch directory: session scratchpad `f6c989f6…/a10`; the scripts were not committed.

1. **Qing hashes.** A `node -e` recomputation of `ws2-1963110.txt` lines 2–3, 7, 15, 21, 25, 27 and 29. All seven equal `EXCERPT_INDEX.json` ranges 33-34, 46, 64, 76, 80, 82 and 84.
2. **Algebra and placement cross-check.** Command: `node alg.mjs D:/Project/b3_tuvi cases.json`.
   - The 壬 counts are 25,056 total, 22,968 different, 2,088 same palace, 1,980 天府 only in Mệnh, 1,908 左輔 only, and 180 both. Same-palace counts by month: 96, 108, 120, 132, 156, 180, 228, 228, 240, 216, 216, 168.
   - Placement vs runtime: 87,540 壬 charts from 1900 to 2099 × 12 hours, 0 mismatches.
   - The command also produced the per-case derivations and observations (`cases-out.json`).
3. **Case search and alternative conventions.** Commands: `node find.mjs D:/Project/b3_tuvi` and `node alt.mjs`. Results:
   - Inputs were found for each property.
   - TP-03 partitions: 2022-02-02 is lunar 壬寅 1/2 and 2023-01-25 is lunar 癸卯 1/4. Tết fell on 2022-02-01 and 2023-01-22.
   - TP-04 partition (BND-3): placement month 5 gives 天府 未 and 左輔 申; month 4 gives both at 未.
   - TP-05 partition (BND-4): (A) 子, day 8 gives 天府 酉; (B) 子 with rollover, day 9 gives 天府 辰.
   - Review fix V2-03: `node altC.mjs` adds BND-4 partition (C), 23:xx = 亥 of the same date (the 全書-family reading). Lunar 4/8, placement month 4, hour 亥 gives Mệnh 午 (丙午, 局 2), 紫微 巳, 天府 亥 (Nô Bộc) and 左輔 未 (Phụ Mẫu). This equals the reviewer's figures, recomputed from the algebra, not from the runtime. BND-4 `sourceDefinesThisBoundary` is now `FAMILY_TEXT_EXISTS_AI_UNVERIFIED`, and counts.mjs re-derives partition C. PILOT BND-3 now states clock hour 10 (巳). Review fix V4-10: A10-R08 gains `statesScope` (MULTIPLE_VALID_PROFILES → VN_PRODUCT_CONVENTION, UNRESOLVED_CONFLICT → HISTORICAL_READING).
4. **Sprint 3B probes.** Command: `node proxy.mjs`.
   - The current-syntax rendering validates, with `unsupported` = `UNRESOLVED_TU_HOA`. It evaluates UNSUPPORTED on every case chart, and `release.allowed` is false.
   - The lowered diagnostic validates at 41 nodes. It returns MATCH for POS-1, BND-1 and BND-5 and NO_MATCH for NEG-1, NEG-2 and NEG-3.
   - `star_present(menh, hoa_khoa)` returns NO_MATCH on POS-1 and MATCH on NEG-1, which is the rival row's answer.
   - The legacy operator shape `{op:'tu_hoa', target, hoa, source}` gives INVALID_CONDITION.
5. **Generation.** Command: `node gen.mjs x <this dir> cases-out.json`. It wrote `AI_DESIGNED_CASES.json`.
6. **Self-check.** `node docs/knowledge/research/vietnamese-editorial-adjudication-v1/a10-tuhoa-nham/counts.mjs` exits 0 and prints: `OK: 10 records, 1 disposition (tuhoa_nham.c7 SOURCE_SPECIFIC_CHOICE), 13 cases (7 化科 expectations re-derived), 2 escalations; Qing hashes ok; algebra counts ok; backend checks 5/5 strict.`
7. **Drift-guard runs** (scratch only):

   | Run | Result |
   | --- | --- |
   | Byte copy of the backend files | 5/5 strict, exit 0 |
   | Tả Phù → Thiên Phủ table copy | WARN with recorded 9701e02c… and current efabab98…; 4/5 strict; exit 0 |
   | Missing table | WARN, current MISSING; exit 0 |
   | Mirror with a case relabelled | FAIL ×14; exit 1 |
   | Mirror with POS-1 化科 branch altered | FAIL `A10-POS-1: expected 化科`; exit 1 |

### Scratch files (sha256 of LF content)

| sha256 | File |
| --- | --- |
| 3f96eee212b6c8ded973969d5b2e4b46e7be7c3241abea29160f341faeb3e9c6 | alg.mjs |
| 7c853d2bb33f84c105d3101ce7b05fa1aa75f1dd6f1d1d610374738f4c06a064 | find.mjs |
| 66a9048f9ec9ce6edd4517f40599beb85d0d983ac9b03895ba409eb50bb9d962 | alt.mjs |
| 01520479a45313bf6b94179d7efbd2d6c6932018f1b3c568b38d332f77d5308b | proxy.mjs |
| efb79f7f55e5705b8caf288bd513b2de5febef30ec6cea043b43b1cf5584fefd | gen.mjs |
| 3a5faf499466a8d9a8e211f53a0d3331c53f9f47606418ee3eab2b486d9e4f76 | cases.json |
| 141e9ec6bd1fe22d8f043351a495da45a8205640b5f137a5b061fa3cfcaf6ef1 | altC.mjs |
| ce6d1e53f0ac6d589c45aa38180d143118b4d98e4240dfd4c2bd3ed9552327dd | cases-out.json |

### Outputs (sha256 of LF content)

| sha256 | File |
| --- | --- |
| 51f9ee319b0f2afc40170055d985312366b0b47d50902a65e51d3be28538067b | DECISIONS.json |
| 701bc73c9b3d142ecb0e3cb78dbaeb1319e18ca49dcfe54a2e0d732df7d61f61 | CANDIDATE_SPEC.json |
| f210543fb613dee8250bccb68eb7f815b50daf3d0f8f328b1fe6ba7d84ebb3c2 | AI_DESIGNED_CASES.json |
| 7fbf0a5ab7695c2dc81a573da30ac927d8b6bd9b35f8d874268957c1af1c770a | ESCALATIONS.json |
| 49732605b4ca8721038f218b07a1777acce2c8e244f5afc03b8fbf9aa71c1e9f | counts.mjs |
| d1779cd261f21e131f5154a11778b7bec30d43e1155f5c9bf1fcbc105c6f80f9 | PILOT.md |

README.md is not hashed here, because it would contain its own hash.

### Model

Self-reported, quoted from this worker's system prompt: "You are powered by the model named Opus 5.5. The exact model ID is claude-opus-5-5."
