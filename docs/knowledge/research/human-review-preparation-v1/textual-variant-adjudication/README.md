# Textual variant adjudication (R5)

Reviewer-ready decisions for the material textual variants that earlier packets already flagged as decision-relevant. Preparation only: no reading, classification or outcome is selected, no reading is chosen by frequency, and derivative copies are not counted as independent witnesses. Nothing here is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED` or `RELEASE_AUTHORIZED`. Only this directory was written. One read-only git status call was run by mistake (disclosed in the evidence receipt).

## Scope

- **Named issues.** 諸兇/諸吉 (TXV-01), 叠/迭 (TXV-05, with the unattested label 疊並), 凋/雕 (TXV-06), 天空/地空 in the 卷二 entry (TXV-02) and the 天空 identity across profiles (TXV-03 = SA-21 / HW3-B-09 / HW3-B-02).
- **Other variants already flagged in the record.** All 15 TC items of `citation-readiness-v1/textual-conflicts/`; the wave-2 HW-05 list (帶劍/帶箭, 丙戊/丙戌, 主困/主男, 披緋/披羅, 重逢/重返, 威壓/威鎮, 美/矣, the 天機 宮 line, the 巨火 verse) and HW-07 (method variants); HW3-A-04, HW3-A-08, HW3-A-12; HW3-B-01 (d), HW3-B-04, HW3-B-05; HW31-B-01, HW31-B-02; and the 18 TC-15 rows that the TC packet did not examine.
- **Not owned here** (listed under `crossReferencesNotOwned`): Tứ Hóa 庚/壬 (R6), brightness tables, 反背 lists and 陷/閑宮 (R3), the 長生 direction (a profile question with no transcribed Ming reading), and paleography requests that record no competing character.

## Files

| File | Content |
| --- | --- |
| [TEXTUAL_VARIANT_DECISIONS.json](TEXTUAL_VARIANT_DECISIONS.json) | 30 items TXV-01..30. Each has: the existing IDs it carries (`mapsTo`), whether it can change an interpretation and a rule identity (YES / CONDITIONAL / NO, with the reason), the differing characters only, the witnesses (source or edition, family, locator, reading, reading layer), independence, classification options with evidence for and against, affected IDs with recomputed counts and their units, the reviewer question and answer format, the consequence of each answer, and the workflow state. Also: the classification and state vocabularies, line hashes of uncommitted Qing lines, the TC-15 row map and the cross-references |
| [TEXTUAL_VARIANT_DECISIONS.md](TEXTUAL_VARIANT_DECISIONS.md) | Reviewer packet generated from the JSON: priority table first (interpretation- or rule-changing items first), then one section per item |
| [counts.mjs](counts.mjs) | Read-only self-check (below) |

**ID scheme.** `TXV-NN`, not `TV-NN`: `LEGACY_MEANING_AUDIT.json` already uses TV-01..TV-24 for 紫微 statements, so `TV` would collide. Existing IDs map as follows: TC-01 → TXV-01; TC-02 → TXV-07; TC-03 → TXV-05; TC-04 → TXV-02; TC-05, SA-21, HW3-B-09, HW3-B-02 → TXV-03; TC-06, 08, 09, 10, 11, 14 → TXV-28; TC-07 → TXV-06; TC-12 → TXV-29; TC-13 → TXV-04; TC-15 → TXV-04, 09, 10, 18, 26, 27 (`tc15RowMap`); HQ-B-01 → TXV-01; HQ-B2-02 → TXV-07; HQ-B2-03 → TXV-05/06; HQ-B2-04 → TXV-02.

**Classification options.** COPY_FAMILY_DIVERGENCE, SCRIPT_CONVERSION, TEXTUAL_CORRUPTION, DIFFERENT_TECHNICAL_IDENTITY, DIFFERENT_HISTORICAL_EDITION and DIFFERENT_INTERPRETATION, as the brief asks. Two supplementary options are added because many items need them: AI_READING_UNCERTAINTY (the Ming side exists only as a single-pass AI transcription) and DIFFERENT_SOURCE_PROFILE (one side is T1, the iztro docs or the runtime, not a copy of the text).

## Result

- **30 items.** P1 (can change interpretation or rule identity under at least one answer) 21; P2 (quotation, label or test gate only) 2; P3 (no effect) 7.
- **Primary states.** HUMAN_REVIEW_PENDING 21, OWNER_DECISION_PENDING 2, RESEARCH_PREPARED 7. Secondary states add OWNER_DECISION_PENDING, ENGINEERING_PENDING (TXV-03, TXV-07) and RIGHTS_PENDING (TXV-30, a modern web source).
- **Can change interpretation:** YES 13, CONDITIONAL 5, NO 12. **Can change rule identity:** YES 10, CONDITIONAL 6, NO 14.
- **Highest-impact items** (YES on rule identity and touching B3 today): TXV-03 天空 identity; TXV-09 狗/鷄 (天鉞 for 丙丁: 戌 vs 酉); TXV-11 正月/生月 (右弼); TXV-12 丙戊/丙戌 (combo_40, combo_41); TXV-14 貪/會 (combo_41 operand); TXV-16 陀/防 (combo_27 operand); TXV-17 month list (combo_36); TXV-25 酉/寅 (火星 start, T1 vs 全書); TXV-30 (combo_30 span garble).
- **The four named issues.** 諸兇/諸吉 can change interpretation (polarity of a clause), not rule identity. 天空/地空 in the 卷二 entry changes rule identity only under name-based mapping; the 天空 identity itself (TXV-03) does change operands. 叠/迭 changes quotation fidelity and labels, not the defined term. 凋/雕 changes the sense of one sentence in the zh_TW copy, but no B3 record cites it.

### Record corrections found while preparing

1. **TXV-08.** v2 (`REVISION_EVIDENCE.json:334`) labelled the W2/WS2 日>月 pair an alignment artefact, and TC carried that label without re-examination (`notConflicts`). Read directly, it is a real one-character substitution: WS2 L199 reads 月 where W2 L51 and the iztro zh_CN page read 日. It sits in the prose of the 鐵蛇關 child-danger method and changes where the hour count starts. No record, catalog entry or runtime rule uses the method. The neighbouring 夫>三 pair is a heading difference, as v2 said.
2. **TC-15.** The 18 v2 Ming-vs-Qing MATERIAL rows are now triaged by pair (`tc15RowMap`): 5 rows map to TXV-04, 09, 10, 18 and 27, and 13 rows to TXV-26 (typos, AI uncertainty marks, a rhyme word). One row (the 魁 placement row) is shared between TXV-09, TXV-10 and TXV-26.
3. **TXV-01 locator.** qa-ziwei L3 contains 諸吉 once, in a different clause, as well as the variant 諸兇. A plain string count cannot find the variant; the v3 code-point offset must be used.
4. **TXV-12.** CIS-A-02 records the 破軍 子午 stem note as 丙戊 while citing WS3:530, which reads 丙戌 (IZ3 L460 too). This is recorded as an affected citation; nothing is edited. The same 破軍 note reads 丁巳 (stem + branch) in both Qing families, while the Ming AI reads 丁[己/巳]; this co-variant is recorded at the same locus. 丁己 as a stem pair is attested only in the separate 巨門 note (WS3 L495 / IZ3 L427 / E:77), so the stem-list argument is limited to that note, and the 丁巳 point is listed against TEXTUAL_CORRUPTION (it fits an edition reading or a paired 己/巳 + 戊/戌 slip equally). The reviewer question now also asks for the glyph after 丁 in 冊2 f57 L.
5. **TXV-11.** v2 recorded the 右弼 row as SCRIPT_VARIANT because it compared only frame line 26; the 正/生 difference is at frame line 27 (Wave 3.1 T10 had it).

## What counts.mjs checks

`node docs/knowledge/research/human-review-preparation-v1/textual-variant-adjudication/counts.mjs` writes nothing and exits 1 on any failure. It checks:

1. **Own files.** No BOM, LF only, trailing newline, no Han run longer than 4 characters, no `validate*.mjs` or `*.test.mjs`.
2. **JSON.** 30 items in order; required fields; states in the contract vocabulary; `decisionOwner` equals the role for the primary state (DOMAIN_REVIEWER for HUMAN_REVIEW_PENDING, OWNER for OWNER_DECISION_PENDING, none for RESEARCH_PREPARED); `outcomeSelected` false and `releaseAuthorized` NO everywhere; no `selected`/`chosen`/`canonical` flag set true; tier consistent with the canChange values; options in the vocabulary; summary recounts; every TC-01..15 mapped.
3. **Repository facts (research files, strict).** The 叠/雕 positions in IZ3 and the Q&A copies; 地空 and 天空 lines in W2; W2 L51; every Ming W1 and IZ3 line the packet cites for a differing character (including the TXV-12 丁巳 / 丁[己/巳] / 丁己 loci); the qa-ziwei L3 line hash; the committed Qing excerpt lines.
   **Backend observations (hash-guarded).** `sprint9cBaseline.js:50`, `tuviRules.mjs:157/164/226`, the khoiMap/vietMap values and the combo_41 catalog name are checked strictly only while each backend file's LF sha256 equals the value observed for this packet (recorded in counts.mjs `BACKEND_OBSERVED`; the same values as the input table). If a file differs or is missing, its checks are skipped and a `WARN` names the file and both hashes; the exit code is not affected. `B3_BACKEND_ROOT=<dir>` reads the backend files from another root, used only to test this path. Research-only checks stay strict.
4. **Record ranges.** Knowledge records whose source range covers a disputed line: TXV-01 = 1, TXV-05 = 10 (exact list), TXV-28 = 10, and 0 for TXV-02, TXV-06, TXV-08, TXV-12.
5. **Audit citations.** 5 LEGACY_MEANING_AUDIT lines cite qa-ziwei L3.
6. **TC-15.** The v2 rows with a MATERIAL cross-edition comparison are exactly the 18 `tc15RowMap` keys; 13 involve TXV-26.
7. **Optional.** With `B3_SCRATCH=<scratch root holding sv2/D/net/rev*.wikitext>`, it re-hashes every `qingLineHashes` line.

Last runs (after the review fixes):

| Mode | Result | Exit |
| --- | --- | --- |
| default | 1,079 checks, 0 failures, 0 backend warnings | 0 |
| `B3_SCRATCH=<s0>` | 1,102 checks, 0 failures, 0 backend warnings | 0 |
| `B3_BACKEND_ROOT=<r5>/backend-override`, unmodified copies of the 5 backend files | 1,079 checks, 0 failures, 0 backend warnings | 0 |
| same, with tuviRules.mjs appended to and combinations.json removed | 1,075 checks, 0 failures, 2 backend warnings (current hash `ff94ca39…` and `MISSING`) | 0 |
| same, plus vietMap.json value changed | 1,074 checks, 0 failures, 3 backend warnings | 0 |

The override directory was a temporary copy in scratch and was deleted after the runs; `backend/` was not edited. A research-file mismatch still exits 1 (seen during development, before a selector fix).

## Limits

- Every Ming W1 reading is a single-pass AI transcription. Wave 3.1 image re-reads come from the same model family and do not count as independent.
- No print or image witness was read for any item. The suggested frames are those recorded by earlier packets.
- Runtime exposure was re-checked only where stated (tuviRules.mjs, sprint9cBaseline.js, khoiMap/vietMap, combinations.json). Whether formulaV1 encodes the stem conditions behind TXV-12 and TXV-15, or the operands behind TXV-14 and TXV-16, was not re-checked; the packet cites the research record instead.
- The converter tool and direction behind 叠 and 雕 are still unconfirmed (TC converterProfile).
- WS1/WS2/WS3 lines not committed in v3 `qing-excerpts/` are cited by locator and line hash only; the scratch revision files are not committed.
- Item counts use units stated next to each number. They are not comparable across items.

## Evidence receipt

Run on 2026-10-19 by worker R5. Scratch: `C:\Users\NCPC\AppData\Local\Temp\claude\D--Project-b3-tuvi\f6c989f6-7a60-4a76-8a01-852d9c2a3876\scratchpad\r5\` (`<r5>`). Earlier-session scratch read (read only): `C:\Users\NCPC\AppData\Local\Temp\claude\D--Project-b3-tuvi\291a8a8d-767b-4a38-b536-843048b9d2f3\scratchpad\` (`<s0>`). No network request was made.

**Contract deviation (disclosed).** One read-only `git -C <repo> status --short | head -0` was appended to a final listing command by mistake. It printed nothing, changed nothing and was not used as evidence. No other git command was run.

### Commands

```
python -I <r5>/recs.py docs/knowledge/research <r5>/recs_out.json      # record ranges covering disputed lines
python -I -X utf8 <r5>/build.py <this dir>                                # writes TEXTUAL_VARIANT_DECISIONS.json
python -I -X utf8 <r5>/md.py <this dir>                                   # writes TEXTUAL_VARIANT_DECISIONS.md from the JSON
python -I -X utf8 <r5>/lfhash.py <repo> <extra files>                     # sha256 of LF content (table below)
node counts.mjs ; B3_SCRATCH=<s0> node counts.mjs                         # self-check
cp backend/src/{knowledge/sprint9cBaseline.js,engine/tuviRules.mjs,data/vietMap.json,data/khoiMap.json,data/combinations.json} -> <r5>/backend-override/backend/src/...
B3_BACKEND_ROOT=<r5>/backend-override node counts.mjs                      # unmodified copy, then after editing/removing copies (table above)
python -I -X utf8 <r5>/patch2.py                                         # review fixes applied to build.py / md.py, then build.py and md.py re-run
inline python (read only): character positions in IZ3, W2, qa copies; WS1/WS2/WS3 lines and line hashes from <s0>/sv2/D/net;
  the 日/月 sentence in <s0>/cr/B2/net/zh_CN_ancientBook-2.html; v2 SUPPORTING_SCRATCH_ROWS cross-edition rows;
  spec IDs citing each locus in PREDICATE_SPECIFICATIONS / CONDITIONAL_INTERPRETATION_SPECS / SUPPORTING_STAR_SEMANTICS
grep / sed (read only) over docs/knowledge/research, backend/src, frontend/src for the locators, IDs and terms cited
sha256sum on the scratch revision files and the outputs
```

### Inputs (sha256 of LF content)

All paths are under `docs/knowledge/research/` unless they start with `backend/` or `<s0>`.

| File | sha256 |
| --- | --- |
| human-review-preparation-v1/CONTRACT.md | `fcb8a3ce7a53858ce2b6647f2001e6853adfa19c3b929c7f470710307756f333` |
| citation-readiness-v1/textual-conflicts/TEXTUAL_CONFLICTS.json | `5d7820a58294e0352dcd273fb0b87fdb005f469247d6eb11335fb31b995007cd` |
| citation-readiness-v1/textual-conflicts/CONFLICTS.md | `7e48e7cb6d78d0786678bbe2f43b647adfc3729bcddfa12f6fcfa5c935cf608b` |
| citation-readiness-v1/textual-conflicts/README.md | `6b161a37ca515a74d8546235927637a28ea1a5f927f485b041bdfd40d7f475f9` |
| citation-readiness-v1/semantic-adjudication/ADJUDICATION_QUESTIONS.json | `a5abc17aa9575acd151b2d05ec71e233f3f777d702d5169bf63029b50d18727c` |
| source-reproducibility-v3/reading-conflicts/ZHU_XIONG_ZHU_JI.json | `0bfdcbae3d1e1beb4a350c22e2ca922e3fdc12820a4d761a004ab12957af79c8` |
| source-reproducibility-v3/reading-conflicts/HUMAN_QUESTIONS.json | `73e15fd71044f1bb3edb3e1af530e27f034e35459ef63ec0325e2f7424030a29` |
| source-reproducibility-v3/qing-excerpts/README.md | `cc96f9f6dff93bbe1b38d711b76d8b89e805b74e6320c64908574e8e05fd3031` |
| source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt | `82af8a3840e2b0dab93b8faff58ac9ce40afe64691bfdcf6887ca624dd1fe7f3` |
| source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt | `e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875` |
| source-reproducibility-v2/CROSS_SOURCE_CONFLICT_REGISTER.md | `207a049ab0b8a99bee8de003d7cae9669b8c13c63b9f2d562a3c2b9df439ea67` |
| source-reproducibility-v2/supporting-scratch/README.md | `57fbd35bbf8378d49a7b71a48aa10c4ece892d01212a63e3cde686b17c38c65b` |
| source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json | `311db7ab354eb070aa2066ddcdb55fecd33cd942d883dc1f09663e0f333e3478` |
| source-reproducibility-v2/wikisource-revisions/REVISION_EVIDENCE.json | `82475f7d7e0a2cf6c40dad3122e90a6da9adb502fafc99e76204305ffb113f26` |
| knowledge-wave-3/supporting/HUMAN_REVIEW_REQUESTS.md | `c52e24e67c555a9478e0934a64e3fe7a955fe3720c288ba877377d19bbd13160` |
| knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md | `51f07c4470efc0224a8013a4c4d7f16ec2b5e39efba4a7c206528ed77115b12e` |
| knowledge-wave-3/formation/HUMAN_REVIEW_REQUESTS.md | `c45987e15584eca94e6ccf7ab054dc18903aa3e106a1660fb0de452ed877277f` |
| knowledge-wave-3/formation/HIGH_IMPACT_CONFLICTS.md | `6b00c34efab2f20eaa80d9ba972dc964e7f00723aeccb28f16b9bf170ab8b7c9` |
| knowledge-wave-3/formation/PREDICATE_SPECIFICATIONS.md | `dd278b79901c00374ac27ae92df06c96d27dd4696a635bb9ba9bc71a00080ce2` |
| knowledge-wave-3/formation/PREDICATE_SPECIFICATIONS.json | `f53c414751f39b6ded7d190d42fd3dae98d30e8efedff87991d00dfde47943fa` |
| knowledge-wave-3/integration/CROSS_DOMAIN_CONFLICT_REGISTER.md | `bfa9dd23749a5cca28cffb44c17283e29283090231a843a1bc6ff04d211372cc` |
| knowledge-wave-3-1/source-conflicts/CONFLICT_DOSSIER.json | `2d119f9635dcb1501cb4603159730b684cd5f3e169c735bf29d4271120531869` |
| knowledge-wave-3-1/source-conflicts/CONFLICT_DOSSIER.md | `a622207c55e20c7ad36b07258f732eb45d6d64ea316b9210eebd17b3b622be27` |
| knowledge-wave-3-1/source-conflicts/HUMAN_REVIEW_REQUESTS.md | `2fe2081d19c847ace42ea6b42bab61f5e96a481bfe8ae552901b063ea4b5ad89` |
| knowledge-wave-3-1/source-conflicts/w1_frames_75_76R_B.txt | `5a216a81ab4a9566eecf9b74689be2a52cb7686e57cb8333812e1ea46d73c4e2` |
| knowledge-wave-3-1/major-stars/CONDITIONAL_INTERPRETATION_SPECS.md | `750c245c14430a173fad412d121dd204e1bd1c674e40b09c1b493f9d6df355de` |
| knowledge-wave-3-1/major-stars/CONDITIONAL_INTERPRETATION_SPECS.json | `c52040cf2e941108563ed3d1fede44697c789b5597255488f7822fcb0ce882c7` |
| knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json | `538df7abb4058f441efb2058f3d5a0c679c3c96fc2fb2291720babc7b827319c` |
| knowledge-wave-2/CLASSICAL_FORMATION_SOURCE_MAP.md | `2596340e127756c0315c1bb60ac71faf3467c385b044aa74def15b2250e7d4ad` |
| knowledge-wave-2/HUMAN_REVIEW_QUEUE_DELTA.md | `d8c8d91c6501d16570dbfc09a62084b23c63558c386b2984c199e4abff5cedc6` |
| knowledge-wave-2/INTERPRETATION_METHOD_COMPARISON.md | `97c374e54f9100df437b920f541a600b1cac85d1d75b50c5576bb1e2e84aa66b` |
| knowledge-wave-2/FORMATION_FORMULA_DISCREPANCIES.md | `316ddc7c781c820298601ee88fe1c15087b3ec8555737127662f757e1cc9d7dd` |
| knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt | `c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a` |
| knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt | `6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7` |
| knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt | `d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c` |
| knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt | `91ac7fe5ba50de134586d0d417b2ea2882c57ef5789cb89490414b70f5fdd5a6` |
| knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt | `5d76db4cf5f4bd57b6dcb47d9dcdbbe94c35691d7af7c70c07e5e75841b26198` |
| knowledge-wave-2/w1-transcriptions/w1_juan5b_J.txt | `977254af62570984acae0a38ef3078d650956e452b4d575a4700dc78f5f01a47` |
| knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt | `3e08bbca5139543d4c7c9a0f41b4fd45b460e72947fc76bfe3670ccb9041d988` |
| knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt | `5de1f92f894955a62680ccd6622f89ce5de7c881e8fb5250541a088542d486da` |
| knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt | `61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e` |
| knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt | `1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe` |
| knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt | `f9cc6f899e2f7d2d019e6deef9aae38e4671855f84bf9d6a2feb32582a1beb4b` |
| juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt (IZ3) | `bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b` |
| juan2-palace/foundational-single-star-packet/derived-juan2.txt (W2; the 4 other juan2-palace copies are byte-identical) | `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7` |
| knowledge-first-batch-9/qa-ziwei-excerpt.txt | `a527e1ee5669a11444a2ea11b3cf9f4e1913de3a8b961ab98d422195e6d03867` |
| knowledge-first-batch-11/qa-tham_lang-excerpt.txt | `cbfdd890129bf32c0ba913c44eae34a657824f0354efbf5774ca233589f7e52d` |
| knowledge-first-batch-12/qa-that_sat-excerpt.txt | `cba30372363c78feb47803cfb042e16906e0c492dc331e610c61ec6b18241ae6` |
| knowledge-first-batch-*/knowledge-records.json (36 files; digest = sha256 over the sorted lines "path sha256\n") | `a889bfbf3c4fd62c5940e387f1a15b3b818589003ca46ac42fef6ece304b8b93` |
| backend/src/engine/tuviRules.mjs (LF hash) | `99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1` |
| backend/src/knowledge/sprint9cBaseline.js (LF hash) | `9c3ae11256b397194b1756c2507777e3c3e1db511e6da9ad5184d0e7104b417b` |
| backend/src/data/khoiMap.json | `4f8aca679c2fb977a64dad35e64a348815a7f68918482a6ec0e14c0a6ead96e7` |
| backend/src/data/vietMap.json | `f8a2727d255a3a5bb7a481bf698001819cd5660553adeba6ee351e3e4d4f0b26` |
| backend/src/data/combinations.json | `b4851dbd49ad7f51512277fa0580e2d3ccd58c32c92604a79d3489278477a96f` |
| `<s0>`/sv2/D/net/rev7913704.wikitext (WS1; equals v2) | `9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a` |
| `<s0>`/sv2/D/net/rev1963110.wikitext (WS2; equals v2) | `1e255c6ae99e6f89ae124ab342554ef1347fc8e68fb8908cba7290d1a38cbb72` |
| `<s0>`/sv2/D/net/rev2268626.wikitext (WS3; equals v2) | `ed327a68253a89a6e8b2962932a16f75546826ffcdd2e9e4ac419ad0f389b03b` |
| `<s0>`/cr/B2/net/zh_CN_ancientBook-2.html (iztro zh_CN 卷二; equals TC newNetworkEvidence) | `da55244c3fe30c0294247f326649c51c52833aa6e751310ca507c13d9bbbb745` |

### Outputs

| File | sha256 |
| --- | --- |
| TEXTUAL_VARIANT_DECISIONS.json | `77f1e3cc31dbabcf720a6fb685167b137e021493a25900187653c4f0db0c63e2` |
| TEXTUAL_VARIANT_DECISIONS.md | `149f78dd774d8e6fedafc83fcc8ec26c45bd1d2ddc3d4b9a262effc1843ab013` |
| counts.mjs | `9fc376e0c194ff5440c813a380619c7326147b319303c49e3afdc5db9744d528` |
| README.md | not self-hashed |
| `<r5>`/recs.py, build.py, md.py, lfhash.py, patch2.py (not committed) | `d1e7d4cf…`, `db0a9519…`, `e1123680…`, `486ad865…`, `2c3a4049…` |
| `<r5>`/recs_out.json (not committed) | `d374a971…` |

All committed outputs are UTF-8 without BOM, LF, with a trailing newline. Outside the committed v3 excerpts (cited by file and line only), Han text in this directory is limited to differing characters, star and term names and short titles, with no run longer than 4 characters (checked by counts.mjs). No T1, V1 or H1 text appears.
