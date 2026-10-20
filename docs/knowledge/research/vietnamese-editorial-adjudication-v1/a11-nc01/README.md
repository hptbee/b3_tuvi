# A11: NC-01 pilot (Tiểu hạn anchor and direction, 全書)

Worker A11 of `vietnamese-editorial-adjudication-v1`. It covers six rows: NC01-SCOPE, NC01-AGE-CONV, NC01-WV-1, NC01-WV-2, NC-01.c7 and HW3-C-06. Start with [PILOT.md](PILOT.md).

| File | Content |
| --- | --- |
| [DECISIONS.json](DECISIONS.json) | Eight records (A11-01..08) with the CONTRACT fields, six dispositions, five observations, and the recorded gate vector copied from READINESS.json |
| [CANDIDATE_SPEC.json](CANDIDATE_SPEC.json) | Internal-only candidate spec for scope S-B: profile identity, operands, outputs, structural assumptions, calendar dependencies, expressibility |
| [AI_DESIGNED_CASES.json](AI_DESIGNED_CASES.json) | 26 cases (12 positive, 6 negative, 8 boundary), each labelled `AI_DESIGNED_NOT_C9` |
| [ESCALATIONS.json](ESCALATIONS.json) | `[]`. No item needed routing. The ambiguous readings (WV-1, HW3-C-06) are left for human readers. |
| [counts.mjs](counts.mjs) | Read-only self-check, drift-guarded for backend reads |

## Scope and limits

The packet reuses the R8 dossier (`human-review-preparation-v1/nc01-review/`) as its starting point. It adds only new evidence that can be measured again.

- **Recommendation.** S-B (anchor and direction only), `AI_SELECTED_PROVISIONAL`. The PANEL chooses the scope.
- **No values invented.** The packet invents no age, step, formula or operand.
- **AI-designed cases.** Expected values come from the WS2 table, not from a runtime. They are not c9 designs.
- **Rival outcomes.** One is AI-constructed (the exclusive 自 reading in A11-N-04) and is labelled as having no witness.
- **Gates.** No gate status changes and nothing is marked N_A. c7 and c9 stay NOT_MET, and `humanGateUnchanged: true` holds throughout.
- **Never claimed.** Nothing is SOURCE_VERIFIED, HUMAN_VERIFIED, EXPERT_APPROVED or RELEASE_AUTHORIZED.
- **No code or registry edits.** No backend, registry, frozen packet or R8 file was edited, and no git command was run.
- **Errata.** The observations OBS-A11-1..3 note small errata in inherited files (a byte-vs-code-point label, a line locator, and the converter's lower edge). They are recorded only.
- **Quoted text.** Qing text is cited only as committed in `source-reproducibility-v3/qing-excerpts/`, by file and line, and no T1, V1 or H1 text appears. Ming AI-transcription and iztro characters appear only as the differing characters (at most 4 per item).

## Evidence receipt

Inputs, as sha256 of LF content. Paths are repository-relative.

| Input | sha256 (LF) |
| --- | --- |
| docs/knowledge/research/vietnamese-editorial-adjudication-v1/CONTRACT.md | 896ec94adfa7f8224405ee9a51f01d474c2c10ca63d3030aed73b84d5d0204a0 |
| docs/knowledge/research/vietnamese-editorial-adjudication-v1/BACKLOG_ASSIGNMENT.json | 7d1bee83c53b16ed1e1f4ae218a6cc6c7851cf5d942f9e680f85f6ad1e7e7dad |
| docs/knowledge/research/human-review-preparation-v1/nc01-review/DOSSIER.json | 1b73e4cfd8af1d9b6fcfa281aa3be43b598dc6c2015b690faf2928761d8cf8d8 |
| docs/knowledge/research/human-review-preparation-v1/nc01-review/DOSSIER.md | b8da28dea57c884d4cf80f1727f6d46b6238173b69bc00a86b5b1c40d852b688 |
| docs/knowledge/research/citation-readiness-v1/source-review-readiness/READINESS.json | af49bfac9fb1eac3460672a6ba50c32315217b651c455e7b28d08942f422bc90 |
| docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt | e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875 |
| docs/knowledge/research/source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json | f9a2f776180bd9abf2b9acd6e15af31fcf12c22ef33c370151aad72c65a16443 |
| docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt | 91ac7fe5ba50de134586d0d417b2ea2882c57ef5789cb89490414b70f5fdd5a6 |
| docs/knowledge/research/knowledge-wave-3/temporal/TEMPORAL_MATRIX.md | 72e8afd3cddd1dbbe5160354ded198ae13c428d47266de241b9a94e124f4d632 |
| docs/knowledge/research/knowledge-wave-3/temporal/TEMPORAL_PROFILES.md | 62595d7b339f832b01452b8bda4acf0df2a12c841282dcbf7e6eae24d99fd7af |
| docs/knowledge/research/knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md | 16d487191a49594bb9c9cecc6c84d2c457f47ce7ce9a2514f00df11045cef2a7 |
| docs/knowledge/research/knowledge-wave-3/temporal/SOURCE_REVIEW_CRITERIA_REASSESSMENT.md | a17d4e13caa78ed63ae72f60160372f9bbb68e376f05491d79833ea50c54120f |
| docs/knowledge/research/fortune/modern-minor/review-context.txt | 084984efdc46adbc115fc35707f80d1dfd28d114ac26645f3c8dd561f1b1cf09 |
| docs/knowledge/research/juan2-palace/README.md | b85d9e87c2bc1c1f44986656ac82ee179c3683186f7e9a53d005a402976424ef |
| docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt | b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7 |
| docs/knowledge/research/human-review-preparation-v1/human-review-protocol/templates/c9-case-design.template.json | 017c86f242a15ecc095ba651d5cc23f1fd23561c847f52bdc36a651c49f9b899 |
| docs/knowledge/research/vietnamese-editorial-adjudication-v1/a9-fortune/DECISIONS.json | d3397e0309f19b2238da793011ee257df16a067a3c4c99b8281657099eb443aa (read before the fix round; current LF sha256 = 73243e3d119e68683a7bd397e4b1f4595c65e0fd2ee5d01dbab909f43448c7a7) |
| docs/knowledge/research/vietnamese-editorial-adjudication-v1/a9-fortune/FORTUNE_CONVENTIONS.md | 74cd93e3ac779218d13d0d2c90cc3bb31a76bab8ac706fb4759af5baa2261296 (read before the fix round; current LF sha256 = 6dc8aeefbbc97661c3de603b46981a9db7f6939f2ea4604327ce5d5b35e25b19) |
| docs/knowledge/sources.json | 15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671 |
| docs/knowledge/schools.json | b1cbabc3a87195073ed6ae3c5b4d1116f68d92824d32148c92336c8d3dc483ce |
| docs/engineering/SPRINT_12_TIME_CONTEXT_FOUNDATION.md | f57875b17b5623306d45fb73064827ec7809a679ae9d1372660db29d854bbc8e |
| docs/engineering/SPRINT_3B_CONDITIONAL_FOUNDATION.md | cfc2ce47d25a02ef9bb821d1b58decee2a1260b57ea6703e25dd5a59110b49b4 |
| backend/src/engine/lunar.js | b0eebeaed01abdf0e3808c36c17195bffa9794372af14a186b9a934c94a0d4dc |
| backend/src/engine/hourBranch.js | c9e4c30c2939c64bdab3a98d378200f2be8ecbf801bb33446a74fc262827d625 |
| backend/src/engine/tuviRules.mjs | 99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1 |
| backend/src/engine/normalizeChart.js | 464bda45bc775357fcc13456a612603735767635c49abae847358f3107232a3b |
| backend/src/engine/constants.js | 849e69d15a2709e7350f09b673fe558774db9eb3d02116a1b5c23a0d38da18ef |
| backend/src/engine/chartInput.js | df1bb9ff0c0286998229199311e1b625a326851470dd1ce9aa6062f3db633866 |
| backend/src/time/modernMinor.js | b02aecf753c0df8ce8653d9def38f7a0fede3b2fd490811c210e65d032394d85 |
| backend/src/time/thienDuc.js | 52f2f896a4af98bc8e751f46832e9edbcfb587cd5bf65de499ba0fa54310446c |
| backend/src/time/timeEngine.js | 7ca8e2e705c0d44f8d07c095043736fd1fedf8cb4ffc595ff9a9c65a137e0d3c |
| backend/src/time/timeContext.js | 374e5eb539629bf8ddc6941a033121bc6f8467b98967f093470ef414b2d67405 |
| backend/src/knowledge/modernMinorBinding.js | e3509065270dfd2f17e3c37e9929109a3862cdf87050a7616459e344a806d58d |
| backend/src/knowledge/conditional/contract.js | 734aa075e8b2d1f8732ecddcd4b57f91a3c86fe7878d3ab47415dd5025ce1552 |
| backend/src/knowledge/conditional/chartFacts.js | 176577319bf7021f63e396904ddbb7deab88bb1091f22f1ad4b6ee8d02770240 |

Outputs, as sha256 of LF content at the time of writing. README.md is not listed because it cannot contain its own hash.

| Output | sha256 (LF) |
| --- | --- |
| a11-nc01/DECISIONS.json | 93a4e74fa5e1dbbe51b5ff9da141aadec873153a7a3a5854da6905794bedd271 |
| a11-nc01/CANDIDATE_SPEC.json | b43e8e81d1901ce284cdb9027595f901141cafc0a0869166837c4085d1c4ed98 |
| a11-nc01/AI_DESIGNED_CASES.json | 44f34b81a7e1bfd88bb8dc163a6c0cd46cad2fc0fe4f20cc30bd514b85daa933 |
| a11-nc01/ESCALATIONS.json | 37517e5f3dc66819f61f5a7bb8ace1921282415f10551d2defa5c3eb0985b570 |
| a11-nc01/PILOT.md | e1c639a45ce552832ba729db159150f8cc42f77eef137e2c52f0c784a69aec11 |
| a11-nc01/counts.mjs | f353b4dd605ec58540946eb876db98bbce7c7780abc6dec86ce727c0f429676e |

Hashes recomputed by A11, all equal to the R8/v3 values:

- WS2 governing lines: L82 `dbfea513…f454`, L84 `7660dcc2…56d2`, L82–84 `f8375e3e…13d9`.
- Range L78–84: `ed499990…b17f`.

### Commands and outputs

**Self-check.** Run from the repository root:

```
node docs/knowledge/research/vietnamese-editorial-adjudication-v1/a11-nc01/counts.mjs
```

It exited 0 and printed `A11 counts.mjs: ok`:

- **Gates.** `PARTLY,PARTLY,PARTLY,PARTLY,NOT_MET,NOT_MET,NOT_MET,PARTLY,NOT_MET,NOT_MET`, equal to READINESS.json.
- **Rows.** 6 dispositions.
- **Cases.** 26, all with expectations taken from the WS2 table.
- **Registry.** 5 editions, none of them Wikisource.
- **Backend: modern profile.** At nominalAge 1 it agrees with WS2 on 24 of 24 combinations, and its direction agrees on 24 of 24.
- **Backend: engine.** The function-palace layout matched in 24 of 24 charts, covering 12 birth-year branches. The classical `tieu_han` is blocked in 24 of 24.
- **Backend: year boundary.** The civil year differs from the Tết year on 6,963 of 18,139 January–March days, and the triad differs on all 6,963.
- **Backend: Sprint 3B probes.** `valid, UNKNOWN_OPERATOR, INVALID_CONDITION, INVALID_CONDITION, INVALID_CONDITION`.
- **Backend: case inputs.** All 26 reproduce through the converter.
- **Backend: observation only.** For 24 of 24 non-null case expectations, the start branch equals the modern profile's at age 1.

**Throwaway scripts.** These were run read-only from the session scratchpad (`…/scratchpad/a11/`) and are not committed:

- `measure.mjs` printed the same numbers.
- `cases.mjs` checked the converter for each case date and gave the low-precision 立春 estimate of 2024-02-04 15:22 UTC+7.
- `gen-cases.mjs` wrote AI_DESIGNED_CASES.json from the WS2 lookup table.

**Lead review fixes.** `fix-review.mjs` (scratchpad) applied V2-07, V4-09 and V4-10 and rewrote DECISIONS.json with uniform 2-space formatting. A second round (F05, F04) replaced the quoted verse in the A11-05 topic with its locator, and annotated the two A9 inputs above, which changed after A11 read them. The changes:

- **V2-07.** S-B is now described as the widest scope the text states without invented values, not as the "narrowest".
- **V4-09.** WS2 quotes now use the committed bytes, and counts.mjs checks them. The W1 quote is marked as an AI transcription. The HW3-C-06 clauses are labelled as Ming W1 lines (w1_juan3_K.txt:87-88).
- **V4-10.** A `statesScope` field was added to A11-03 and A11-08.

counts.mjs was rerun afterwards: it exited 0 and printed `A11 counts.mjs: ok`.

A one-off engine query measured the function-palace offsets from Mệnh as 父母 +1, 福德 +2, 官祿 +4, 疾厄 +7, 財帛 +8 and 夫妻 +10 (24 of 24 charts).

### Model id

Self-reported, quoted from the system prompt: "The exact model ID is claude-opus-5-5" (named "Opus 5.5").
