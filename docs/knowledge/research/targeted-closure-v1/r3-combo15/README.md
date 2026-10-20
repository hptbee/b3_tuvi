# r3-combo15 (R3): combo_15 Thạch Trung Ẩn Ngọc, source and grade

Worker R3 of [targeted-closure-v1](../CONTRACT.md). AI research only.
- No human or expert review took place. Nothing is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED` or `RELEASE_AUTHORIZED`. There is no c9 case and no change to `RECORD_GRANTS`.
- No code, test, table or production formula was edited. No git command was run.
- No T1, V1, H1 or Qing text is reproduced, and no Han run longer than 4 characters appears outside the title 紫微斗數全書.

## Result

`NEW_EVIDENCE_CHANGES_OUTCOME`, scoped to one fact.
- **The superseded fact.** The 108s source of the grade rule *is* captured. Sprint-9c committed a 56-code-point span of 108s info/227. Its recomputed sha256 equals the recorded `sourceDigest` `490ffee1…3884`. The served grade encodes that span's noble-grade sentence: 5 conditions are explicit, and 2 are B3 choices. The wider reading of 加會 may be the more natural one.
- **What still stands.** The rest of ESC-A8-01: not a transcription of 卷一 L663, never cite L663, owner decision, separate PR.
- **Recommendation.** Keep the grade as a **labelled B3 editorial convention** (`AI_SELECTED_PROVISIONAL`), via candidate A1 (`ENGINEERING_SAFE_TO_PREPARE`, separate PR). A1 is runtime-neutral, but it is CI-touching: it must also update the `formulaV1.mjs` binding in `docs/knowledge/formation-engineering-integration.json`.
- **Still for the owner.** Re-specifying the grade from a 全書 layer stays `UNRESOLVED_CONFLICT`. Measured cost: 126 to 2,412 of 3,600 formation charts flip, depending on the reading (36 for the degenerate trine-partner reading B-p, which no chart can meet).

## Files

| File | Content |
| --- | --- |
| [R3_COMBO15.md](R3_COMBO15.md) | Readable result: the new evidence, layer support, condition classes, over-attribution, recommendation, limits |
| [FINDINGS.json](FINDINGS.json) | Structured findings: outcome states with scope, layer table with line hashes, condition classes, behaviour, over-attribution list, label |
| [CORRECTION_PROPOSAL.md](CORRECTION_PROPOSAL.md) | Per candidate: rule shape, flip counts, met-set structure, regression scenarios (AI_DESIGNED_NOT_C9), exact pin update, knock-on effects |

## Evidence receipt

**Model id**, quoted from the worker's own system prompt (self-reported): "You are powered by the model named Opus 5.5. The exact model ID is claude-opus-5-5." The requested effort was high. The effort actually used is UNKNOWN.

**Inputs** (path, sha256 of LF content):

| Path | sha256 |
| --- | --- |
| docs/knowledge/research/targeted-closure-v1/CONTRACT.md | 575440b4047446e29731ae9016bd9ccfff7319d9e85dcdd1539c56affa4fcff9 |
| …/vietnamese-editorial-adjudication-v1/a8-engine/ENGINE_COMPATIBILITY.md | 83eb7b9beac6ee8b4467ba502a25ded257d0f4bc8be444c8ca93796f686fe974 |
| …/vietnamese-editorial-adjudication-v1/a8-engine/ESCALATIONS.json | c0e1345cc4ace8956ac90f235c9078fcddd3bf717d481dc31add670aa304ea36 |
| …/vietnamese-editorial-adjudication-v1/reviews/V1_CLASSICAL_TEXTUAL.md | 92d539fb4cf884b870ecd0e3ee8b21f5da38fd57b298e044b6184048584b0373 |
| …/vietnamese-editorial-adjudication-v1/a6-citations/CITATION_RESOLUTIONS.md | b15d0e17dcc6ac4cfdc0e1508a53633ba3afc8286b25b7404578112039ee67fe |
| …/vietnamese-editorial-adjudication-v1/escalations/ESCALATION_RULINGS.json | 44fddca678aacf7c90fe0597bc426cfb9a8eb84040f8b3b883f5f6c10b2f266c |
| docs/knowledge/research/sprint-9c/decisions/thach-trung-an-ngoc.json | fffcf95e2b3423a9bedb2f256a19c54cd04eb0dbcdf55a52bf7d944dfeb710ff |
| docs/knowledge/research/sprint-9c/reviews/thach-trung-an-ngoc/prompt-v1.txt | 0f67c8651375f88d273d3a5b1afedce5cc4b09674cd37bc6e00b5d1565120b33 |
| docs/knowledge/research/sprint-9c/reviews/thach-trung-an-ngoc/review-a.json | dde0944e7727b3eed825cd4186034f3355f3fc862b63a3aa95dd9fd4f8e91430 |
| docs/knowledge/research/sprint-9c/reviews/thach-trung-an-ngoc/review-b.json | d9ad017d1a50f0e7301116aa45b75b0259eb7c28b51663eaf8b2e87085e143cf |
| docs/knowledge/research/sprint-9c-url-verification.json | 6d2c35fe527d5e358e7fa19a7fad46fa6f0d8d0d9086cdbbf3079b23d3ae2dac |
| docs/knowledge/FORMULA_SCOPE_DIFF.md | 7106622398c88361ec84d10124ed178ecbe872a62a797c612f28d55f68583b02 |
| docs/knowledge/combination-source-matrix.json | 257823a28f85c1f84eb8080a470de1fa1767eecf5de5df6ce1823bb22119470e |
| docs/knowledge/formation-engineering-integration.json | 8fd056548c734249407002f55d2bc3dea5ea4459ffd0c141186d22014ce1705d |
| docs/knowledge/research/full-knowledge-audit/formation-evidence-supplement.json | 6e0ce489faba09e5a20aaeb2fa9020a122e2c5b3ae754e9238eb6d7d6e93e253 |
| docs/knowledge/research/knowledge-wave-3/formation/FORMATION_ADJUDICATION.json | db82d7d1d1abf15713df96f5e36dc804fe7d943b24d497cf6725b3192dcd49b4 |
| docs/knowledge/research/knowledge-wave-3/formation/PREDICATE_SPECIFICATIONS.json | f53c414751f39b6ded7d190d42fd3dae98d30e8efedff87991d00dfde47943fa |
| docs/knowledge/research/knowledge-wave-3/formation/CODEX_PROPOSALS.md | 8b17cd19eddaffa463a245ab7e07aca6ec3afe8c9b6bd42c7722c1d81ffc08b0 |
| docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt | d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c |
| docs/knowledge/UNRESOLVED_COMBINATIONS.md | 27235337a456b285f679976f614926b5c495681434ae040b5d4307a8437ea5ea |
| backend/src/data/formulaV1.mjs | 615fe1b579a113eac74b084eccb8e78088fd3acd2a818c59ebf6965b23d8af90 (equals the A8 `OBSERVED` hash) |
| backend/src/data/combinations.json | b4851dbd49ad7f51512277fa0580e2d3ccd58c32c92604a79d3489278477a96f |
| backend/src/data/rulesV2.json | d0fba077e3c00e1f7e114184a3de022985b0e460c31deab1ae351690905a4858 |
| backend/src/engine/ruleEngine.js | 231aa3318d7a99061fc9b465af110a38ef4286c892cbfc29fbc9f6b8dc032dba |
| backend/src/engine/tuviRules.mjs | 99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1 |
| backend/src/engine/normalizeChart.js | 464bda45bc775357fcc13456a612603735767635c49abae847358f3107232a3b |
| backend/src/engine/palaceRelation.js | 91ed9232b41866b74abbddb470e7bbfed48e9e5c509f5e3a7daaf229a5fe88d5 |
| backend/src/engine/combinationPublic.js | c1231346511b80aee9b69f254c5875cbb02e45bed026b024f9656040a8339707 |
| backend/src/engine/combinationMatch.js | d524b699254af55ed72bc68c8b7f827bc4d4f8d8ea8a27252fc86f285208b758 |
| backend/src/routes/combinationRoutes.js | 797fdf1bd2c7bb51f8ba8001b47b0fc356d823c4ac157e5a9c96fc21f6d260a9 |
| backend/src/interpretation/eligibility.js | 19c8f7733eed8b2715e566448fac59172dc57975e23cbb7d0e93d7dc831a6a99 |
| backend/test/vnEditorialRecommendation.test.mjs | e8d313c6f43347c68a5de610f31ec80932a6dba440d5a4fb92d1b3c981de7ec6 |
| backend/test/formulaV1.test.mjs | ce12e3a3c9e5d7f31b4b0a763271d44bca4992387f2e4ef94ad15c05edaaee59 |
| backend/test/formationIntegration.test.mjs (review-fix round) | b3d68689e7251fb65dbacd2650c22ceeeeee90f2fd51ec48f4d77e8ad5fb0c29 |
| backend/package.json (review-fix round; `test:ci`) | e012f28b77bb822f4987043db493d3e67980e3a72bb83b6d2066cde5ba6be003 |
| backend/src/interpretation/pipeline.js (review-fix round) | 3443d5007b5c3dd2c1377cf041c98ffef121cc7fc76dae3904d3c5610fa95023 |
| backend/src/routes/interpretationRoutes.js (review-fix round) | 7993ec91419131a1da260cb342986219c076ae27df51c71c41587e38f7187fa3 |
| docs/knowledge/research/human-review-preparation-v1/brightness-adjudication/counts.mjs (review-fix round) | 7b7eb519a7863043d1148cfd75d18d723d18a2ca96c863e1a2fb0fa7c2f0e269 |
| docs/knowledge/research/knowledge-wave-3/formation/counts.mjs (review-fix round) | 4bfa5de3fa320d72e5fa17777e64602e8030764efbc11047cc69e610e7b5bcdf |
| docs/knowledge/research/knowledge-first-batch-29/validate-formations.mjs (review-fix round) | 01f8ea1c510d058d9f7974ffc9df41a1c3236ed67d41718b9163ab3a176ad3a2 |

**Stored, uncommitted wikitexts.** These were read, not copied. They live in the session scratchpad `sv2/D/net`, and each raw sha256 equals the pin recorded in `a6-citations/REPRODUCTION.json`:
- rev7913704 (卷一) `9beb8038…818a`;
- rev1963110 (卷二) `1e255c6a…bb72`;
- rev2268626 (卷三) `ed327a68…b03b`.

The per-line hashes are in `FINDINGS.json` `layerSupport`. L663 recomputes to `ab5a363c…fb7a`, which equals the A6 value.

**Commands.** These are throwaway scripts in the R3 scratchpad `r3/` (path in the task brief). They import the backend read-only and write only to that directory.

| Script | sha256 (LF) | Output |
| --- | --- | --- |
| `node measure.mjs` (~48 s) | 58d63b05453897b2e00e4ee490eae21170e625871291626f3ffa90e05f37c777 | 259,200 charts; formation 3,600; today met 36; 16 readings. `measure-out.json` sha256 6f9dde661933db5bed719107e04d1fe540f0535f6ea9922168127bd0060a1ed0 |
| `node partners.mjs` | 2385f1936d334a7d0d637c94e5f59cf900f57cfd4c0f3bcd88a9e7d92e9e8388 | trine partners, either operand: 552 met / 588 differ |
| `node e6.mjs` | 6703e3d2f34262c9be2504b2d3f0b5638326e0c07d623723dac5efce9a5ca168 | Khoa added at target: 0 differ |
| `node metsets.mjs` | 3b3b4f1448bcf58ab451e88972269dc4f8ee46c7f613e4cfe4db1209237e83b0 | full met sets for A, B, C, D1, E2 and E4 (`metsets-out.json`) |
| `node scenarios.mjs` | 4600c267fd4178d56174869588978ab1ecede65e1b4fb60bb27a7e78fbc4bd72 | SC-01 to SC-10 table |
| `node existing.mjs` | e53169a3166ce33efa42b64f070248e6c278eefedabd4422b16488615abc52d5 | [2,0,9,1,9]: not_met under every candidate except B-po |
| `node than.mjs` | a24015926e2cc927a4e1e8e4bb56c1915042ca9d6e155518cfc696f6b94b09f9 | 身命 host: formation 6,600, grade 54 |

The 108s span hash was recomputed from `prompt-v1.txt:35` (56 code points → `490ffee1…3884`).

**Review-fix round 1** (Lead relay of V1 and V2 findings). The edits were applied with throwaway scripts `fix1.mjs` and `fix1b.mjs`: exact-string replacements limited to this directory, each failing on 0 or more than 1 match.
- **V2-M1.** A1 is runtime-neutral but CI-touching. Its PR must update the `formula` binding in `formation-engineering-integration.json`, which is asserted by `formationIntegration.test.mjs:15` under `npm run test:ci`.
- **V2 minors.**
  - The knock-on list is completed: the brightness `counts.mjs:26`, wave-3 `counts.mjs:55`, batch-29 `validate-formations.mjs:3`, and the stale-by-design JSON files.
  - `gradeStatus` is also served by `POST /analyze`.
- **V1 minors.**
  - "Condition for condition" is restated as 5 explicit conditions plus 2 B3 choices, noting that the wider reading of 加會 may be the more natural one.
  - The 科 claim is restricted to L663, L843 and L495.
  - The Ming commentary is relabelled as annotating the L594 couplet, and the L594 row is marked as the Qing layer.
  - The C-n row (2,412) is added to the R3_COMBO15.md §4 table.
- **Measurements.** No measurement changed, and no script in the table above was re-run.

**Not done:**
- no HTTP fetch;
- no T1 re-read;
- the A8 `counts.mjs` was not re-run (the backend hashes match its `OBSERVED` values).
