# tuhoa_nham Source Review dossier (R7)

This directory follows [../CONTRACT.md](../CONTRACT.md). It prepares the first shortlisted candidate, `tuhoa_nham` (SR-C-03, Tứ Hóa 壬: 天府化科), for a real Source Review session.

**State: RESEARCH_PREPARED.**

- No score or gate has changed, and no gate is MET. The candidate is not eligible, and the overall count stays at 0 of 19 eligible.
- No panel decision, reviewer identity or signature exists, and none is invented here.
- Every scenario property is labelled `AI_PROPOSAL_NOT_C9`.
- The files contain no T1, V1 or H1 text. Qing text is cited by committed file and line only, and no Qing passage is copied.

## Files

| File | Content |
| --- | --- |
| [DOSSIER.json](DOSSIER.json) | Machine-readable dossier. It covers: identity and scope; sources and editions; evidence (reproducible vs provisional, with AI-only flags, locators and hashes); gates c1–c10, with the recorded status copied unchanged from `READINESS.json` plus what would satisfy each gate; the c7 form spec and c9 requirements; reachability and discriminating facts; scenario properties; dependencies; rights; panel questions; approval-record fields; states; inputs; and engineering observations. |
| [DOSSIER.md](DOSSIER.md) | The same dossier, written for reviewers. |
| [counts.mjs](counts.mjs) | Read-only self-check. It writes nothing; exit 0 means pass. |

## Scope and limits

- **Governing standard.** The criteria are in `knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md:13-22`. Scoring follows S1–S6 in `knowledge-wave-3/temporal/SOURCE_REVIEW_CRITERIA_REASSESSMENT.md:32-37`.
- **Dependencies on other workers:**
  - **R6** (`tuhoa-profile/`): the HW-10 and operand outputs. That directory was absent when this dossier was written, so the dossier uses HW-10 and the c3 item exactly as they stand in `READINESS.json`. The Lead reconciles them through PRE-1, PRE-2, PQ-01, PQ-05 and PQ-07.
  - **R9** (`human-review-protocol/`): the template and independence-rule ids (TPL-C7, TPL-C9, TPL-REACH, TPL-ADJ, TPL-OWNER, TPL-COI, IND-01–09). These were taken from R9's draft `PROTOCOL.json`, so the Lead should re-check them.
  - **R1** (`rights-policy/`): not read.
- **Engineering observations.** The `backend/` files were read only to describe the runtime's inputs and outputs. They are not evidence, and nothing in them was changed.
- **Uncertainties:**
  - The content of WS2 lines 77, 79, 81 and 83 is UNKNOWN, because those lines are not in the repository.
  - No committed image hash for NAJ 冊1 frame 76 was found. The search covered the 33 regions in `evidence-integration/naj-region-reacquisition.json` and was not exhaustive.
  - The year-boundary item HW3-C-10 is linked here as an R7 observation. It is not part of the tuhoa_nham record.
  - The reachability counts come from the researcher-written algebra, re-run by R7. That re-run is not an independent check.

## Observations for the Lead (not acted on)

1. **READINESS.md hash.** The LF sha256 of `citation-readiness-v1/source-review-readiness/READINESS.md` is now `296d4b47…7865`. Its own README receipt records `59f26acb…88d4ae`. The C3 `counts.mjs` still exits 0, because it does not hash READINESS.md.
2. **No registered edition.** `docs/knowledge/sources.json` has no edition entry for WS2 revid 1963110 or for NAJ 子060-0001. An approval record will need an edition or revision identifier.
3. **Heading difference.** The WS2:76 heading and the W1 AI heading differ in 2 characters. The researcher's proposal N2 bases its natal-only rationale on the W1 AI heading. This is raised as PQ-06.

## Evidence receipt

**Commands** (run from the repository root; `<scratch>` is the session scratchpad; no git command and no network request was used):

```
node <scratch>/r7/build-dossier.mjs        # writes DOSSIER.json only; sha256 87beb68c969314a730bfa4706d34b08eefe36769168ddf1c566cbf254cb4389d
node <scratch>/r7/reach.mjs                # re-runs knowledge-wave-3-1 reachability-algebra.mjs; sha256 56615e2b2b6c322517dc8a412571cc8d716c29c07a7ae12ba292eb19b6f9d210
                                           # output: nham 25056, same 2088, diff 22968, per-month co-location counts, Mệnh counts
node docs/knowledge/research/human-review-preparation-v1/tuhoa-nham-review/counts.mjs   # exit 0, problems []
node docs/knowledge/research/citation-readiness-v1/source-review-readiness/counts.mjs   # exit 0, problems [] (read-only check of the input packet)
tr -d '\r' < <file> | sha256sum            # LF hashes below
```

**Inputs.** Each hash is a sha256 over the LF content. Paths are relative to `docs/knowledge/research/` unless they start with `docs/` or `backend/`.

| Input | sha256 (LF) |
| --- | --- |
| human-review-preparation-v1/CONTRACT.md | `fcb8a3ce7a53858ce2b6647f2001e6853adfa19c3b929c7f470710307756f333` |
| citation-readiness-v1/source-review-readiness/READINESS.json | `af49bfac9fb1eac3460672a6ba50c32315217b651c455e7b28d08942f422bc90` |
| citation-readiness-v1/source-review-readiness/READINESS.md | `296d4b47744c1e48ef7dfd288ee2fbcea8920a5a2f198420cd382bfcfd297865` |
| knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md | `3b41774558a25c5a9091efeb6e9939433aa4711a675f9c8f629f88e1b54f27ca` |
| knowledge-wave-3/temporal/SOURCE_REVIEW_CRITERIA_REASSESSMENT.md | `a17d4e13caa78ed63ae72f60160372f9bbb68e376f05491d79833ea50c54120f` |
| knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.md | `ba1851bf37b17fa38e4b84346ce26eb563d06f541d5745d6a9ad0197ab74d88c` |
| knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.json | `da04f42a33acd51e5707452193b8f4430c3403f7e3eb712c8400ec3ab16b164f` |
| knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md | `16d487191a49594bb9c9cecc6c84d2c457f47ce7ce9a2514f00df11045cef2a7` |
| knowledge-wave-3-1/source-review/SOURCE_REVIEW_DOSSIERS.json | `5fc0fd517bf3bbbca7739681965762b6fed579f0a9779efe3d0be0ff2cfe739b` |
| knowledge-wave-3-1/source-review/EXAMPLE_PROPOSALS.json | `3d3a2b31985d43bd92b171d39cd3c6058a30d66962ac53440fe27b421b225557` |
| knowledge-wave-3-1/source-review/reachability-algebra.mjs | `980eed6767346d1faae943a30741eef3830d89bebc3fddf04a21b2d8d73dfc08` |
| source-reproducibility-v3/source-review-update/CANDIDATE_REASSESSMENT.json | `b7e2c87cb6780ffb0106cf5270e2877b28a5750e0d9096473daa5c451d97181c` |
| source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json | `f9a2f776180bd9abf2b9acd6e15af31fcf12c22ef33c370151aad72c65a16443` |
| source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt | `e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875` |
| source-reproducibility-v3/qing-excerpts/LICENSE_AND_ATTRIBUTION.md | `6456a01482f38b4d846476cd5da90b22899bd55c3981e8542358679bccfe0aff` |
| source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md | `71ae50394f57c41cbe774df2402b3d55b545f95e53ac56c486684e31d17df8c7` |
| source-reproducibility-v1/SOURCE_REVIEW_BLOCKERS.json | `9686f80ea8515c3e920e7b398a9d8a433a63f9396b9c6228505135a71cd73d70` |
| citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json | `144efdc1809b83f8d12f2530f82c304a0916105afa4d6914bfdbb01b0b1b1a4b` |
| citation-readiness-v1/semantic-adjudication/DECISION_TABLES.md | `63a266bb1eeb7bf97be7ec7374f87b7c0dcd7c8633c847a2edbbad60bc759014` |
| citation-readiness-v1/HUMAN_DECISION_PACKET.md | `f7d1fc9edcf6e0f286231474fc0969d0705ad8554de4290fb9059cba31b80f7f` |
| knowledge-wave-2/SOURCE_REVIEW_READINESS.md | `a766d2711ecd10e81837b0ea6b4c3c98c0a74ac02f928b031ebbf3ca3c586e69` |
| knowledge-wave-2/TU_HOA_RESEARCH.md | `36b4a8e51e653b3a65198a34fda2e433b52ebbffab02bd5e627830bb45268488` |
| knowledge-wave-2/HUMAN_REVIEW_QUEUE_DELTA.md | `d8c8d91c6501d16570dbfc09a62084b23c63558c386b2984c199e4abff5cedc6` |
| knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt | `91ac7fe5ba50de134586d0d417b2ea2882c57ef5789cb89490414b70f5fdd5a6` |
| knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.md | `a8a9921f4dbfdac09fb6acabd02b08a8e19a38ac0b19bdd3d19eea0480b92c51` |
| knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md | `51f07c4470efc0224a8013a4c4d7f16ec2b5e39efba4a7c206528ed77115b12e` |
| fortune/modern-minor/review-context.txt | `084984efdc46adbc115fc35707f80d1dfd28d114ac26645f3c8dd561f1b1cf09` |
| evidence-integration/source-identity.json | `f5e64b486427b8342ea404f808b242af8020ee478f09b57b514cd3b501cfe666` |
| evidence-integration/naj-region-reacquisition.json | `657b46179df26af5830361f1762009e65abe8193b95fe5b5489af90b69078331` |
| docs/knowledge/sources.json | `15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671` |
| human-review-preparation-v1/human-review-protocol/PROTOCOL.json (R9 draft) | `06aa85a0f6537d87d6070bccdfe8689a68ecacfd949e59a01ac80ee9d8ab1129` |
| backend/src/data/tuHoaMap.json | `9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494` |
| backend/src/engine/tuviRules.mjs | `99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1` |
| backend/src/engine/normalizeChart.js | `464bda45bc775357fcc13456a612603735767635c49abae847358f3107232a3b` |
| backend/src/engine/lunar.js | `b0eebeaed01abdf0e3808c36c17195bffa9794372af14a186b9a934c94a0d4dc` |
| backend/src/routes/chartRoutes.js | `02165f819007213fb4cbc38b42aab4cdaff5a71908e1e31a2b34a6f9c6affb63` |
| backend/src/engine/hourBranch.js | `c9e4c30c2939c64bdab3a98d378200f2be8ecbf801bb33446a74fc262827d625` |
| backend/src/engine/chartInput.js | `df1bb9ff0c0286998229199311e1b625a326851470dd1ce9aa6062f3db633866` |
| backend/src/knowledge/projection/releasePolicy.js | `18ead30e71f193e6d76b9802bbda2728c00bf92d65d5d2597965339498d0ac8a` |
| backend/src/knowledge/modernMajorMutagenBinding.js | `b569002cc84306793b8bf667f2a526232596e415041059d51428f9cb69e9e044` |
| backend/src/time/modernMajor.js | `dd44fd407ac85f4b9214a7e7135e7634a049b7f319af56ae413b4015771364be` |
| docs/engineering/KNOWLEDGE_PROJECTION_CONTRACT.md | `eccc9b66629f622454c724c226a0523528875d8bb5ddabc63a0a60ac83daa5a8` |

**What `counts.mjs` checks:**

- every recorded gate, state and work item equals `READINESS.json`, and so do `finalScores`, `finalTally` and `unmetGates`;
- c7 and c9 are NOT_MET, no gate is MET, and every state uses the contract vocabulary;
- the candidate and the overall count stay ineligible;
- every scenario property is labelled `AI_PROPOSAL_NOT_C9` and carries no input;
- the c7 form fields are blank;
- the commit flags and line hashes for WS2 76–84 are re-derived from `EXCERPT_INDEX.json`;
- the hashes of the research inputs (this packet's CONTRACT.md is skipped, because the Lead may still edit it; backend files are not checked);
- the directory contains only the allowed files, with LF line endings and trailing newlines;
- no 8-character run of the committed WS2 76–84 lines appears in this directory.

**Outputs.** README.md is not hashed, because it contains this table.

| File | sha256 (LF) |
| --- | --- |
| DOSSIER.json | `6e783b053dd8e5b5d008637f446bb13e15ce1beede3acfd950903b3f388032db` |
| DOSSIER.md | `4842eee23882e06cb6f77595e561c76cb59391b0ddc8b24b89551842cddbafc4` |
| counts.mjs | `e4cf0a775fdb3151e6b8d9b6916d117d730ba55ac68ac3080f550a1eb7bfd9f3` |
