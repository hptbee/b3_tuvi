# A7: material textual variants

Worker A7 of `vietnamese-editorial-adjudication-v1`. Scope: the 30 backlog rows TXV-01..30 assigned in [../BACKLOG_ASSIGNMENT.json](../BACKLOG_ASSIGNMENT.json). Only this directory was written. No git command was run. No backend or frontend file was edited.

This is AI research. Nothing here is human-verified, source-verified, expert-approved or release-authorized; c7 and c9 stay NOT_MET; `RECORD_GRANTS` and `publicRelease` are untouched. Every disposition carries `humanGateUnchanged: true`, so every R5 reviewer question remains open.

## What was inherited and what was redone

Inherited from R5 (`human-review-preparation-v1/textual-variant-adjudication/`): the 30 items, their tiers (P1 21, P2 2, P3 7), witness lists, classification vocabulary, affected-id lists and the corrections for TXV-08 and TXV-12. Not redone: TC and v3 conclusions (for example the TXV-01 origin before iztro conversion).

Redone independently:

- **Locators.** 112 loci were re-read. For each, the line sha256 (LF, no terminator) was recomputed and the differing characters were confirmed at that line (`wit.py`, scratch). All 112 match. The 21 lines that R5 also hashed give the same values. Whole-file hashes of the scratch Wikisource revisions equal the v2 values.
- **Reasoning.** R5's arguments were not reused as proof. Each recommendation states its own basis. The basis is always internal evidence inside one witness or edition (parallels, self-contradiction, eye-skip, dittography), a derivation step, or a documented Vietnamese convention. It is never a count of dependent copies.
- **Runtime exposure.** Measured read-only with the real engine (`impact.mjs`, scratch). The scratch copies of `tuviRules.mjs` were changed only for each simulated alternative.

## Files

| File | Content |
| --- | --- |
| [VARIANT_RESOLUTIONS.md](VARIANT_RESOLUTIONS.md) | Readable report: the priority table first, then the measured runtime exposure, one section per meaningful variant, and the low-priority dispositions |
| [SOURCE_VARIANT_RESOLUTIONS.json](SOURCE_VARIANT_RESOLUTIONS.json) | Per variant: re-checked witnesses (locator, family, line sha256, MATCH), differing characters (4 or fewer), classification and reasoning, recommendation, states, confidence, affected ids and runtime impact. It also holds the full sweep data |
| [DECISIONS.json](DECISIONS.json) | `records[]`: 22 records with the CONTRACT fields (TXV-12 and TXV-16 are split into a/b). `dispositions[]`: all 30 rows |
| [ESCALATIONS.json](ESCALATIONS.json) | `[]`. A7 runs as Opus. The open questions are the existing R5 human reviewer questions, which are unchanged |
| [counts.mjs](counts.mjs) | Read-only self-check (below) |

## Outcome

- **Dispositions:** VN_EDITORIAL_CHOICE 7 (TXV-02, 03, 09, 10, 11, 13, 25); SOURCE_SPECIFIC_CHOICE 6 (TXV-08, 14, 15, 16, 17, 27); UNRESOLVED_EVIDENCE 6 (TXV-01, 12, 22, 23, 24, 29); RIGHTS_OR_POLICY_BLOCKER 1 (TXV-30); LOW_PRIORITY_NO_PRODUCT_IMPACT 10 (TXV-04, 05, 06, 07, 18, 19, 20, 21, 26, 28).
- **Chart output today:** no recommendation changes runtime behaviour. Where the runtime already encodes the point, it already follows the recommended reading:
  - Thiên Việt at Dậu for Bính/Đinh
  - Hữu Bật by birth month
  - Hỏa start at Dậu for Hợi/Mão/Mùi years
  - Địa Không and Thiên Không kept as distinct stars
  - Đà La required in combo_27
  - Tả Hữu at Sửu/Mùi
- **Measured exposure if the alternative were adopted** (units in VARIANT_RESOLUTIONS.md):

  | Alternative | Sampled charts with changed served output | Formulas affected |
  | --- | --- | --- |
  | TXV-09: 狗 reading | 17,280 of 103,680 | thien_at_cung_menh |
  | TXV-11: literal 正月 | 2,466 of 103,680 | ta_huu_dong_cung, giap_de_dang_khoa, khoa_minh_loc_am |
  | TXV-25: Dần as printed in the 2014 T1 file | 2,334 of 129,600 | hoa_tham, cu_phung_tu_sat; non-public: cu_hoa_kinh_duong |
  | TXV-10: Khôi/Việt order swapped | 0 | none |
  | TXV-03: binding 全書 天空 to Thiên Không by name | 0 served | non-public only: 1,848 menh_vcd_tam_khong |

  For TXV-30 (combo_30), 0 of 144 (Mệnh, Tử Vi) cells match as encoded. Under the same-or-opposite reading, 1 of 144 cells matches: Mệnh Hợi with Tử Vi at Dần, Sun clause only. This independently reproduces Wave 3.1 T01.

## New, reproducible observations

These do not reopen any inherited finding; they add to it.

1. **TXV-12.** The 卷二 破軍 entry (W2 L367; stored WS2 rev 1963110 L958 reads the same) grades 破軍 at 子午 favourably for 癸甲 births and adversely for births printed as 丙戊寅 (three characters, recorded as printed). That string is ambiguous: it may be a stem list or point to sexagenary years such as 丙戌/戊寅, so it is only ambiguous support (review V1-03). With WS3 L495 it leaves a provisional, LOW-confidence stem-pair reading for the 破軍 note (12a). The 天同 verse (12b) stays unresolved.
2. **TXV-17.** The Ming note E:170-171 repeats one pattern four times. The Qing text (WS3 L582, IZ3 L501) is missing exactly one month-and-branch unit, which fits an eye-skip.
3. **TXV-11.** In the same WS2 L46 line, the 左輔 half has 生月 in the slot where the 右弼 half has 正月. This adds to R5's prose argument.
4. **TXV-08.** WS2 L199 repeats 月上. The same witness's own verse (WS2 L197) counts the hour from the day, so the repeat is a dittography within WS2.
5. **TXV-16.** The AI line E:91 would contain 防 twice. 防 and 陀 share the 阝 component, so the Ming glyph is probably 陀.
6. **TXV-14.** The Ming gloss C:109 names 貪狼 for the same 午 configuration. This supports reading 貪 in the Ming verse.
7. **TXV-24.** The last clause has one more differing pair that R5 did not list: Qing 宮 vs Ming 官 before 祿 (WS3 L79 vs I:71).

## Review fixes applied (Lead, bounded; before freeze)

- **V1-02 (TXV-25).** Review V1 checked glyph codes in the pinned 2014 T1 PDF (sha256 941b1045…, page index 10). The Hợi/Mão/Mùi Hỏa cell uses the same code as the Thân/Tý/Thìn cell and the Canh/Tân Việt cell (Dần); the Dậu cell differs. So the 2014 file prints Dần, and the extraction-error hypothesis and the diacritics argument are withdrawn. States are now TEXTUALLY_SUPPORTED (the 2014 file prints Dần; the 全書 prints 酉) and INSUFFICIENT_EVIDENCE (other printings). The row repeats the row above, which is a possible typesetting slip, unproven. The question is routed to READER_VN. The Vietnamese editorial choice (engine Dậu = 全書) is unchanged. A7 did not open the PDF; this rests on the V1 check.
- **V1-03 (TXV-12a).** W2 L367 and WS2 L958 are recorded as printing 丙戊寅. They count as ambiguous support only, and 12a confidence is now LOW. Both loci are added to the re-check (112 loci).
- **ESC-A8-02 / V1-09 (TXV-03).** The recommendation now reads as follows:
  - Use the frozen `tiankong_hour` record's recorded runtimeName (Địa Không).
  - 天空/地空 stay profile-scoped entries in `tiankong_hour.aliases[]`; no alias is added to runtime `dia_khong`.
  - `tiankong_year` stays Thiên Không.

  TEXTUALLY_SUPPORTED is scoped to the placement equivalence (W1 AI + one Qing family); the identity is an AI inference. Any executable link needs a separate PR (`implementationPermittedNow: SEPARATE_PR_REQUIRED`). Two T1 locators (hash only, per V1-09) are cited:
  - T1 L4315 renders the 全書 天空 aphorism of WS1 L576 with Kiếp/Không, which supports the binding.
  - T1 §12.55 L7318 pairs Thiên Không with Kiếp.

  Confidence is HIGH for the placement and MEDIUM for binding every clause. WS1 L576 was added to the re-check.
- **V4-10.** Records with a non-null `selected` and an unresolved state carry `statesScope`, which maps each state to HISTORICAL_READING or VN_PRODUCT_CONVENTION. These are TXV-03, 09, 10, 13, 15 and 25. counts.mjs checks this.

## Limits

- No print or page image was read for any item. Every Ming reading is a single-pass AI transcription, and every Ming-based recommendation is provisional.
- WS2 is the only Qing witness of the placement verses (TXV-09, 10, 11) in the repo.
- Only the hash of T1 is in the repo. The T1 readings come from earlier records (R5, PROFILE_COMPATIBILITY) and the review findings V1-02 and V1-09. No T1, V1 or H1 text appears here.
- The modern source behind TXV-30 has rights UNKNOWN. Only its line hash is recorded.
- Units of the sweep:
  - The sweep samples lunar day 1-30 × month 1-12 × hour 1-12 × both genders, non-leap.
  - Years are restricted per alternative (stated in SOURCE_VARIANT_RESOLUTIONS.json).
  - The counts are not population-weighted and are comparable only within one alternative.
- A recommendation labelled editorial is a Vietnamese product convention. It is not a historical finding and makes no claim about validity.

## Self-check

`node docs/knowledge/research/vietnamese-editorial-adjudication-v1/a7-variants/counts.mjs` writes nothing. It exits 1 on any research-side failure. It checks:

- **Own files.** No BOM, LF only, a trailing newline, no Han run longer than 4 characters, and no `validate*.mjs` or `*.test.mjs` file.
- **Dispositions.** Exactly the 30 A7 backlog rows, each with a disposition from the vocabulary, valid states, `humanGateUnchanged: true`, a rationale and evidence. The disposition counts recount correctly.
- **Records.** All CONTRACT fields, no numeric confidence, and a null `selected` only with INSUFFICIENT_EVIDENCE or UNRESOLVED_CONFLICT.
- **Witness hashes.** Every repo-file witness line hash is recomputed.
- **Backend facts.** These checks are strict only while each file's LF sha256 equals the recorded value. Otherwise they print a WARN and are skipped; the exit code is not affected. `B3_BACKEND_ROOT=<dir>` tests this path.
- **Optional.** `B3_SCRATCH=<dir with the rev*.wikitext files>` also re-hashes the WS lines.

| Mode | Result | Exit |
| --- | --- | --- |
| default | 1,029 checks, 0 failures, 0 warnings | 0 |
| `B3_SCRATCH=<s0>/sv2/D/net` | 1,065 checks, 0 failures, 0 warnings | 0 |
| `B3_BACKEND_ROOT=<scratch copy>`, unmodified | 1,029 checks, 0 failures, 0 warnings | 0 |
| same, with tuviRules.mjs appended to and vietMap.json removed | 1,023 checks, 0 failures, 2 warnings | 0 |

The scratch backend copy was deleted after the test.

## Evidence receipt

Run on 2026-10-20 by worker A7.

- **Scratch:** `C:\Users\NCPC\AppData\Local\Temp\claude\D--Project-b3-tuvi\f6c989f6-7a60-4a76-8a01-852d9c2a3876\scratchpad\a7\` (`<a7>`).
- **Earlier-session scratch, read only:** `C:\Users\NCPC\AppData\Local\Temp\claude\D--Project-b3-tuvi\291a8a8d-767b-4a38-b536-843048b9d2f3\scratchpad\` (`<s0>`).
- **Network:** none.

**Self-reported model id**, quoted from this worker's system prompt: "The exact model ID is claude-opus-5-5."

### Commands

```
python -I -X utf8 <a7>/wit.py > <a7>/wit.json          # 112 loci re-hashed, differing characters confirmed; exit 0, 0 failures
node <a7>/impact.mjs                                   # engine sweep on scratch copies of tuviRules.mjs; 5m57s; exit 0
python -I -X utf8 <a7>/patch_review.py                 # applies the Lead review fixes (V1-02, V1-03, ESC-A8-02/V1-09, V4-10) to build.mjs
node <a7>/build.mjs                                    # writes DECISIONS.json, SOURCE_VARIANT_RESOLUTIONS.json, ESCALATIONS.json, VARIANT_RESOLUTIONS.md
node counts.mjs ; B3_SCRATCH=<s0>/sv2/D/net node counts.mjs ; B3_BACKEND_ROOT=<copy> node counts.mjs   # table above
grep / sed / node -e (read only) over docs/knowledge/research and backend/src for locators, formula entries and spec ids
```

### Inputs (sha256 of LF content)

All paths are under `docs/knowledge/research/` unless they start with `backend/` or `<s0>`.

| File | sha256 |
| --- | --- |
| vietnamese-editorial-adjudication-v1/CONTRACT.md | `c3a1826e26bc8ca0674df38f155ec23240fe66e8359768790463d397d8691036` |
| vietnamese-editorial-adjudication-v1/BACKLOG_ASSIGNMENT.json | `7d1bee83c53b16ed1e1f4ae218a6cc6c7851cf5d942f9e680f85f6ad1e7e7dad` |
| human-review-preparation-v1/textual-variant-adjudication/TEXTUAL_VARIANT_DECISIONS.json | `77f1e3cc31dbabcf720a6fb685167b137e021493a25900187653c4f0db0c63e2` |
| human-review-preparation-v1/textual-variant-adjudication/README.md | `af8defe4e96b7b53ffeaefdb19f05454a6f8875fb9ab53338490c33c13482c7a` |
| citation-readiness-v1/textual-conflicts/TEXTUAL_CONFLICTS.json | `5d7820a58294e0352dcd273fb0b87fdb005f469247d6eb11335fb31b995007cd` |
| source-reproducibility-v3/reading-conflicts/ZHU_XIONG_ZHU_JI.json | `0bfdcbae3d1e1beb4a350c22e2ca922e3fdc12820a4d761a004ab12957af79c8` |
| source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt | `82af8a3840e2b0dab93b8faff58ac9ce40afe64691bfdcf6887ca624dd1fe7f3` |
| source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt | `e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875` |
| knowledge-wave-3-1/source-conflicts/w1_frames_75_76R_B.txt | `5a216a81ab4a9566eecf9b74689be2a52cb7686e57cb8333812e1ea46d73c4e2` |
| knowledge-wave-3-1/source-conflicts/CONFLICT_DOSSIER.json | `2d119f9635dcb1501cb4603159730b684cd5f3e169c735bf29d4271120531869` |
| knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md | `51f07c4470efc0224a8013a4c4d7f16ec2b5e39efba4a7c206528ed77115b12e` |
| knowledge-wave-3/formation/PREDICATE_SPECIFICATIONS.md | `dd278b79901c00374ac27ae92df06c96d27dd4696a635bb9ba9bc71a00080ce2` |
| juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt (IZ3) | `bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b` |
| juan2-palace/foundational-single-star-packet/derived-juan2.txt (W2) | `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7` |
| knowledge-first-batch-9/qa-ziwei-excerpt.txt | `a527e1ee5669a11444a2ea11b3cf9f4e1913de3a8b961ab98d422195e6d03867` |
| sprint-9c/passages/nhat-nguyet-tang-huy.txt (hash only; not reproduced) | `10d86396b323f21aefb0c80fc4c2714de4c2ce1a5551125100393c44dd39bfb9` |
| knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt | `c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a` |
| knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt | `61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e` |
| knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt | `1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe` |
| knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt | `6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7` |
| knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt | `d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c` |
| knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt | `f9cc6f899e2f7d2d019e6deef9aae38e4671855f84bf9d6a2feb32582a1beb4b` |
| knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt | `5d76db4cf5f4bd57b6dcb47d9dcdbbe94c35691d7af7c70c07e5e75841b26198` |
| knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt | `91ac7fe5ba50de134586d0d417b2ea2882c57ef5789cb89490414b70f5fdd5a6` |
| backend/src/engine/tuviRules.mjs | `99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1` |
| backend/src/engine/normalizeChart.js | `464bda45bc775357fcc13456a612603735767635c49abae847358f3107232a3b` |
| backend/src/engine/combinationMatch.js | `d524b699254af55ed72bc68c8b7f827bc4d4f8d8ea8a27252fc86f285208b758` |
| backend/src/data/formulaV1.mjs | `615fe1b579a113eac74b084eccb8e78088fd3acd2a818c59ebf6965b23d8af90` |
| backend/src/data/combinations.json | `b4851dbd49ad7f51512277fa0580e2d3ccd58c32c92604a79d3489278477a96f` |
| backend/src/data/khoiMap.json | `4f8aca679c2fb977a64dad35e64a348815a7f68918482a6ec0e14c0a6ead96e7` |
| backend/src/data/vietMap.json | `f8a2727d255a3a5bb7a481bf698001819cd5660553adeba6ee351e3e4d4f0b26` |
| backend/src/interpretation/pipeline.js | `3443d5007b5c3dd2c1377cf041c98ffef121cc7fc76dae3904d3c5610fa95023` |
| `<s0>`/sv2/D/net/rev7913704.wikitext (WS1; equals v2) | `9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a` |
| `<s0>`/sv2/D/net/rev1963110.wikitext (WS2; equals v2) | `1e255c6ae99e6f89ae124ab342554ef1347fc8e68fb8908cba7290d1a38cbb72` |
| `<s0>`/sv2/D/net/rev2268626.wikitext (WS3; equals v2) | `ed327a68253a89a6e8b2962932a16f75546826ffcdd2e9e4ac419ad0f389b03b` |

### Outputs

| File | sha256 (LF) |
| --- | --- |
| DECISIONS.json | `0af14ffc450037c6ae180aa23e8686bbcab26bdbd338bb536cfa3940d9949352` |
| SOURCE_VARIANT_RESOLUTIONS.json | `8a79cb61d8b15b96627e7f68c81b9fc039c8ca30387afd64085b205db32a458a` |
| VARIANT_RESOLUTIONS.md | `0c039db4f00ec0a4be2dc01832ed0228bad68d3de3b021fb57378487ee46d5db` |
| ESCALATIONS.json | `37517e5f3dc66819f61f5a7bb8ace1921282415f10551d2defa5c3eb0985b570` |
| counts.mjs | `c3a1826e26bc8ca0674df38f155ec23240fe66e8359768790463d397d8691036` |
| README.md | not self-hashed |
| `<a7>`/wit.py, impact.mjs, build.mjs, wit.json, impact.json (not committed; build.mjs and wit.py after the review patch `<a7>`/patch_review.py) | `c71e6160…`, `ec38f44a…`, `796626ff…`, `967ee3b6…`, `5476ada6…` |

All committed outputs are UTF-8 without a BOM, with LF line endings and a trailing newline. Outside committed v3 excerpt lines, which are cited by file and line only, Han text is limited to differing characters, star names, term names and short titles. No Han run is longer than 4 characters (checked by counts.mjs).
