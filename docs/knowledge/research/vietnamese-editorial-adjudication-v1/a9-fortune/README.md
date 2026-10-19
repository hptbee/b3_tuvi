# A9: fortune and calendar convention compatibility

Scope: Vietnamese product conventions for birth year vs viewing year, Tết vs 立春, leap month, age (tuổi mụ) and the Tý hour; rows TP-03, TP-04, TP-05, HW3-C-10, HW3-C-05 of [BACKLOG_ASSIGNMENT.json](../BACKLOG_ASSIGNMENT.json) under [CONTRACT.md](../CONTRACT.md).

| File | Content |
| --- | --- |
| [FORTUNE_CONVENTIONS.md](FORTUNE_CONVENTIONS.md) | Implemented / recommended / unapproved table first, measured impact, reasoning |
| [DECISIONS.json](DECISIONS.json) | 7 records with the contract fields, 5 dispositions |
| [ESCALATIONS.json](ESCALATIONS.json) | 4 questions, each marked resolved-by-E1 (with residual unresolved parts) and linked to ../escalations/ESCALATION_RULINGS.json |
| [counts.mjs](counts.mjs) | Read-only impact measurement, drift-guarded |

## Limits

- No git commands, no engine or data edits. `counts.mjs` only calls existing engine functions.
- T1 text is never copied. It is cited by page marker and text-layer line of the pypdf text file, with hashes below. Absence of a term in that text layer is not proof about the printed book.
- The Ming W1 reading is an AI transcription and the Qing line is the committed excerpt; neither is human verified.
- The 立春 windows use a low-precision solar-longitude estimate. The repository has no solar-term table.
- Time zone, true solar time and historical Vietnam time zone changes are not modelled and are UNKNOWN.
- No human or expert verification, no SOURCE_VERIFIED, no change to c7/c9, RECORD_GRANTS or publicRelease. `humanGateUnchanged: true` everywhere.

## Evidence receipt

Inputs (sha256 of LF content):

| Input | sha256 |
| --- | --- |
| docs/knowledge/research/vietnamese-editorial-adjudication-v1/CONTRACT.md | 896ec94adfa7f8224405ee9a51f01d474c2c10ca63d3030aed73b84d5d0204a0 |
| docs/knowledge/research/vietnamese-editorial-adjudication-v1/BACKLOG_ASSIGNMENT.json | 7d1bee83c53b16ed1e1f4ae218a6cc6c7851cf5d942f9e680f85f6ad1e7e7dad |
| docs/engineering/SPRINT_12_TIME_CONTEXT_FOUNDATION.md | f57875b17b5623306d45fb73064827ec7809a679ae9d1372660db29d854bbc8e |
| backend/src/engine/lunar.js | b0eebeaed01abdf0e3808c36c17195bffa9794372af14a186b9a934c94a0d4dc |
| backend/src/engine/tuviRules.mjs | 99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1 |
| backend/src/engine/schoolProfile.js | a828a2a63abd5ffb9b17fb84b07e5a339510205a4be41eab44fa763f76be6890 |
| backend/src/engine/hourBranch.js | c9e4c30c2939c64bdab3a98d378200f2be8ecbf801bb33446a74fc262827d625 |
| backend/src/engine/chartInput.js | df1bb9ff0c0286998229199311e1b625a326851470dd1ce9aa6062f3db633866 |
| backend/src/routes/chartRoutes.js | 02165f819007213fb4cbc38b42aab4cdaff5a71908e1e31a2b34a6f9c6affb63 |
| backend/src/time/modernMajor.js | dd44fd407ac85f4b9214a7e7135e7634a049b7f319af56ae413b4015771364be |
| backend/src/time/modernMinor.js | b02aecf753c0df8ce8653d9def38f7a0fede3b2fd490811c210e65d032394d85 |
| backend/src/time/timeContext.js | 374e5eb539629bf8ddc6941a033121bc6f8467b98967f093470ef414b2d67405 |
| backend/src/time/timeEngine.js | 7ca8e2e705c0d44f8d07c095043736fd1fedf8cb4ffc595ff9a9c65a137e0d3c |
| docs/tuvi/TU_VI_SCHOOL_VARIANTS.md | a84e8881102bd7d659d45b256f45e004316b158c3d548065b71313d70039193e (read before the Lead's later edit; current LF sha256 = 7e5b3f177c7dbd34bc36c3e1543a759624e98cc75245ed20df94d6c680de624b) |
| docs/tuvi/MODERN_MAJOR_PROFILE.md | 04fb573bf3b6fb8af4392728f95aefe21e7a43066250308d04ad6dc8b5cb7566 |
| docs/tuvi/MODERN_MINOR_PROFILE.md | be03a83284122fda8c7bcaba539fe59a8dd2c868bb620d01739a196b8adb5d32 |
| docs/knowledge/schools.json | b1cbabc3a87195073ed6ae3c5b4d1116f68d92824d32148c92336c8d3dc483ce |
| docs/knowledge/research/knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md | 16d487191a49594bb9c9cecc6c84d2c457f47ce7ce9a2514f00df11045cef2a7 |
| docs/knowledge/research/knowledge-wave-3/temporal/TEMPORAL_PROFILES.md | 62595d7b339f832b01452b8bda4acf0df2a12c841282dcbf7e6eae24d99fd7af |
| docs/knowledge/research/human-review-preparation-v1/tuhoa-profile/TUHOA_PROFILE_DECISIONS.json | af912e5e1649fbea541072dfbf5c2da987fce01f4f838883623a2935df783089 |
| docs/knowledge/research/human-review-preparation-v1/nc01-review/DOSSIER.md | b8da28dea57c884d4cf80f1727f6d46b6238173b69bc00a86b5b1c40d852b688 |
| docs/knowledge/research/fortune/modern-decadal/source-analysis.md | 3bea5d101c65d47d7955ba218e7a9473b02d8b33c5998c3cb57bac7031dac30d |
| docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt | e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875 |
| docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt | 5d76db4cf5f4bd57b6dcb47d9dcdbbe94c35691d7af7c70c07e5e75841b26198 |
| T1 text layer `tb_pypdf_regenerated.txt` (10,413 lines; page markers `=====PAGE n=====`) | LF 38b8908746b8e705d3d77e450d36b3730ba7b0abbfd3eab03d581267ceadb74c; raw 7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024 |
| Output: counts.mjs (LF) | de2e374f21f02aa265c58558d742f0bfa3a9ab83ee465d498a776e5d10647fc4 |

Commands and outputs:

- `node docs/knowledge/research/vietnamese-editorial-adjudication-v1/a9-fortune/counts.mjs` (about 48 s, exit 0). Printed: year boundary 1,486 of 73,414 days, 35,664 of 35,664 tested charts changed; leap 74 months, 2,170 days, 27,216 / 24,864 / 1,776 of 52,080 changed; hour 23, 146,826 of 146,826 changed by each alternative; age 6,924 of 73,049 dates differ (9.48%). These numbers are copied into DECISIONS.json.
- T1 keyword searches over the text layer (term lists only, results recorded as line numbers): no hit for âm lịch, dương lịch, Tết, Lập Xuân, tuổi mụ, tháng nhuận. "nhuận" hits at lines 2700, 3432, 4274 are the unrelated word for fresh skin. Hour table at p.6 lines 170-177; Đại hạn p.20-21 lines 610-631; lưu niên tiểu hạn p.22 lines 666-684; lưu nguyệt hạn p.23 lines 703-719; Đẩu Quân p.16 lines 518-521.
- Throwaway scripts lived in the session scratchpad only; `counts.mjs` is the committed, drift-guarded measurement.

Revision: bounded review fixes applied (V2-02, V2-04, V4-10, E1 rulings cited); DECISIONS.json, ESCALATIONS.json and FORTUNE_CONVENTIONS.md changed, counts.mjs unchanged (LF sha256 above) and re-run exit 0. Added input: docs/knowledge/research/vietnamese-editorial-adjudication-v1/escalations/ESCALATION_RULINGS.json (LF sha256 fb77d4f875cffd82e94e699bba5a52027277e49c23734ea2c8ab4ad0ada499fb).

Model id (self-reported, quoted from the system prompt): "The exact model ID is claude-sonnet-5-5" (named "Sonnet 5.5").
