# escalations/ — E1 escalation adjudication

## Scope

E1 is the Opus escalation adjudicator. It rules only on the escalation ids the Lead routed:

- A1: ESC-A1-01, -02, -03, -04
- A4: E-A4-01
- A9: E-A9-01, -02, -03, -04
- A5: E-A5-02, E-A5-03

E-A5-01 is excluded, because A5 is resolving it from A3's findings. For each id, E1 checked the primary evidence the worker cited. Where it was available, E1 also checked additional in-repo evidence the worker had not used.

Files:
- [ESCALATION_RULINGS.json](ESCALATION_RULINGS.json): one object per id, with `statesScope` saying what each state covers.
- [ESCALATION_RULINGS.md](ESCALATION_RULINGS.md): readable summary.

## Limits

- **AI research only.** This is not human, expert or source verification. Every human gate is unchanged. Nothing claims SOURCE_VERIFIED, HUMAN_VERIFIED, EXPERT_APPROVED or RELEASE_AUTHORIZED, and c7 and c9 stay NOT_MET. RECORD_GRANTS and publicRelease are untouched.
- **No repository changes outside this directory.** E1 ran no git commands and edited no code or worker files. Runtime measurements used a throwaway read-only script in the session scratchpad.
- **No protected text.**
  - T1 was used for locating only, through the text layer named below. It is cited by line number and paraphrased in a few words.
  - Chinese appears only as short terms (four characters or fewer) taken from committed files.
  - Qing text is cited only from `source-reproducibility-v3/qing-excerpts/` or other committed files, by file and line.
- **Some evidence is unverified AI transcription.** Several decisive loci are single-pass AI transcriptions of the Ming print (W1), which are not human-verified. The rulings say so wherever they rely on them.
- **Unread sources.** H1 and V1 were not read. No Vietnamese manual other than T1 was consulted.

## Evidence receipt

The sha256 values below are of LF-normalised content; the line count follows each hash.

| sha256 | lines | path |
| --- | --- | --- |
| 896ec94adfa7f8224405ee9a51f01d474c2c10ca63d3030aed73b84d5d0204a0 | 133 | docs/knowledge/research/vietnamese-editorial-adjudication-v1/CONTRACT.md |
| b802055680bac07ebb7ee4d07212b37dca119c951197358048c31987c42c71a2 | 72 | …/a1-vn-practice/ESCALATIONS.json |
| 6f3e7e88850a42b2d7f1a8824ef99e7bdd99707bb2b0c4c37ed645ee0c73be54 | 25 | …/a4-r10/ESCALATIONS.json |
| 1744dc802ab9dfbca5c491fd66a7350882bebc1a9e629801da21f80b289418c2 | 108 | …/a9-fortune/ESCALATIONS.json |
| 043226607c8b41471229c638c72029a26a74ca0da7fb977e02c085556c716742 | 56 | …/a5-terminology/ESCALATIONS.json |
| bd7d86f51f8a1d8d7fee7da95476ecd88e5deda4924fd1b5b82dbf1eb858b1fb | 437 | …/a1-vn-practice/DECISIONS.json |
| f01a957a4dd30d835361e5e176b33948e1877c84fe386e2bc26a887185c06f3c | 87 | …/a4-r10/DECISIONS.json |
| 04cc71a0c66d2d0a6a3dc6896bcf24d327446be862790c1a5472d848f0d33207 | 326 | …/a5-terminology/DECISIONS.json |
| d3397e0309f19b2238da793011ee257df16a067a3c4c99b8281657099eb443aa | 415 | …/a9-fortune/DECISIONS.json |
| a84e8881102bd7d659d45b256f45e004316b158c3d548065b71313d70039193e | 37 | docs/tuvi/TU_VI_SCHOOL_VARIANTS.md |
| a828a2a63abd5ffb9b17fb84b07e5a339510205a4be41eab44fa763f76be6890 | 31 | backend/src/engine/schoolProfile.js |
| 99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1 | 275 | backend/src/engine/tuviRules.mjs |
| c9e4c30c2939c64bdab3a98d378200f2be8ecbf801bb33446a74fc262827d625 | 9 | backend/src/engine/hourBranch.js |
| b0eebeaed01abdf0e3808c36c17195bffa9794372af14a186b9a934c94a0d4dc | 128 | backend/src/engine/lunar.js |
| 4f8aca679c2fb977a64dad35e64a348815a7f68918482a6ec0e14c0a6ead96e7 | 12 | backend/src/data/khoiMap.json |
| f8a2727d255a3a5bb7a481bf698001819cd5660553adeba6ee351e3e4d4f0b26 | 12 | backend/src/data/vietMap.json |
| bb2bb5adf28c94489331cc66efa5fcb3e9bcb0d4f0578021dc544672149c28f9 | 64 | backend/src/engine/palaceCatalog.js |
| 374e5eb539629bf8ddc6941a033121bc6f8467b98967f093470ef414b2d67405 | 201 | backend/src/time/timeContext.js |
| 7ca8e2e705c0d44f8d07c095043736fd1fedf8cb4ffc595ff9a9c65a137e0d3c | 73 | backend/src/time/timeEngine.js |
| b02aecf753c0df8ce8653d9def38f7a0fede3b2fd490811c210e65d032394d85 | 55 | backend/src/time/modernMinor.js |
| e3509065270dfd2f17e3c37e9929109a3862cdf87050a7616459e344a806d58d | 292 | backend/src/knowledge/modernMinorBinding.js |
| 02165f819007213fb4cbc38b42aab4cdaff5a71908e1e31a2b34a6f9c6affb63 | 60 | backend/src/routes/chartRoutes.js |
| 82ee058ef64c95bd02051c55a42b65636193b216d7d7649c86043a3656d2c3dc | 76 | backend/src/interpretation/analyze.js |
| 04ed494a17e57d7e258ae2915705d399951175696526e595cb7fbc4e6fcd967a | 444 | frontend/src/components/StructuredAnalysis.jsx |
| 2a18c61298fbd1eb9ff3c9ba368d877209ed55401c3d3a8a61f4eced0ff27760 | 34 | frontend/src/components/CenterInfo.jsx |
| b1cbabc3a87195073ed6ae3c5b4d1116f68d92824d32148c92336c8d3dc483ce | 96 | docs/knowledge/schools.json |
| 15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671 | 368 | docs/knowledge/sources.json |
| 38b8908746b8e705d3d77e450d36b3730ba7b0abbfd3eab03d581267ceadb74c | 10414 | T1 text layer `…/291a8a8d-…/scratchpad/sv2/t1/tb_pypdf_regenerated.txt` (outside repo; locating only) |
| e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875 | 160 | docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt |
| 82af8a3840e2b0dab93b8faff58ac9ce40afe64691bfdcf6887ca624dd1fe7f3 | 50 | docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt |
| 5d76db4cf5f4bd57b6dcb47d9dcdbbe94c35691d7af7c70c07e5e75841b26198 | 204 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt |
| 91ac7fe5ba50de134586d0d417b2ea2882c57ef5789cb89490414b70f5fdd5a6 | 227 | docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt |
| bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b | 570 | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt (IZ3) |
| b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7 | 850 | docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt (W2) |
| f296cf3d4f1d0258b93fd173d4c303b33809157b5d4cf3a8a1bc31b07f65ddf2 | 17 | docs/knowledge/research/knowledge-first-batch-10/qa-duong-excerpt.txt |
| 538df7abb4058f441efb2058f3d5a0c679c3c96fc2fb2291720babc7b827319c | 7631 | docs/knowledge/research/knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json |
| 62595d7b339f832b01452b8bda4acf0df2a12c841282dcbf7e6eae24d99fd7af | 105 | docs/knowledge/research/knowledge-wave-3/temporal/TEMPORAL_PROFILES.md |
| 3bea5d101c65d47d7955ba218e7a9473b02d8b33c5998c3cb57bac7031dac30d | 38 | docs/knowledge/research/fortune/modern-decadal/source-analysis.md |
| ec445067020c392a2187fe2261e9c8ec53eb1cb679795d50acaed7febcca2321 | 1310 | docs/knowledge/research/fortune/modern-decadal/review-context.txt |
| 79d04f5ffd791af967d94212a939863f81c378aff8ae58e5fc4f7cf67cec9ff8 | 831 | docs/knowledge/research/fortune/modern-decadal/derived/bounded-source-context.txt |

Here "…" stands for `docs/knowledge/research/vietnamese-editorial-adjudication-v1`. The hashes of schoolProfile.js, tuviRules.mjs and w1_juan5a_I.txt equal the values the workers recorded.

### Commands and outputs

- **Re-measurement of A1's figures.** A throwaway read-only script, `scratchpad/e1/m.mjs`, imports `backend/src/engine/tuviRules.mjs`. It runs 60 stem-branch years × 12 months × days {1,8,15,22,29} × 12 hours × 2 sexes × 2 leap flags. Output: `{"total":172800,"diffMenh":146400,"pct":"84.7","diffAnyBox":0,"inertDiff":0}`. Setting `chuMenhBy='menhChi'` changes the chuMenh label in 146,400 charts and no box. Setting all seven unwired keys to non-default values changes 0 charts.
- **Grep over the repo for profile keys** (excluding node_modules, coverage, dist and docs), for `schoolProfile|resolveSchool|DEFAULT_SCHOOL|chuMenhBy|thienThuongSwap|vanTinhNham|tyHour|ducBy|phaToaiBy|duongPhuBy|chuThanNgo|leapMonth`. Readers are found only at tuviRules.mjs:221 and :268. Production callers of `calculateTuVi(` pass 7 arguments.
- **Greps over committed witnesses:**
  - for 命主: found W1 juan3_K:89-92;
  - for 交友: 0 hits;
  - for 奴仆 / 子女 / 子息: found W2:54-55, 600, 712 and ws2:37;
  - for 上五刻 and 亥時: found w1_juan5a_I:95-96 and derived-juan3:112;
  - for 小限 / 流年: found w1_juan5a_I:142-154, w1_juan3_K:83 and ws2:53-84;
  - for 閏 / 闰: 0 hits in the Qing excerpts and T1; iztro only.
- **T1 text layer, NFC-normalised line search** (locating only): Mệnh chủ / Chủ Mệnh, nhuận, tiểu hạn, lưu niên, Nô Bộc, Tử Tức, Giao Hữu, Tử Nữ. Section headings were located at §4 L171, §5 L180, §8.10 L350, §8.21 L425, §8.31 L503, §8.35 L520, §10.3 L666 and §10.4 L702.
- **Outputs** are generated by `scratchpad/e1/gen.mjs` (JSON) and written directly (MD, README):
  - ESCALATION_RULINGS.json: sha256 `fb77d4f875cffd82e94e699bba5a52027277e49c23734ea2c8ab4ad0ada499fb`
  - ESCALATION_RULINGS.md: sha256 `ec6d3339791db5f03286c3462ec64fd9f11eec6e2bc662a6a46d741b5bcbffe8`

### Model

Self-reported, quoted from E1's system prompt: "You are powered by the model named Opus 5.5. The exact model ID is claude-opus-5-5."
