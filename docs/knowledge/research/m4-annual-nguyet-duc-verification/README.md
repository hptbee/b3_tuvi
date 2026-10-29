# M4: annual Nguyệt Đức page-image verification

**Scope.** One question from the M4 roadmap (task 3; CURRENT_STATUS F-11): is the annual (lưu-niên) Nguyệt Đức start branch 子 in 紫微斗數全書 a transcription error of 巳? If it were, annual Nguyệt Đức would not always equal the Thái Tuế branch.

This is a versioned addendum. It does not extend or replace the historical `research/fortune/` records (`nguyet-duc-decision.json`, `juan2-annual-star-review.json`, `thien-duc-convention-decision.json`).

**Result: `VERIFIED_CORRECT`** against the page-verified classical witness. The transcription-error hypothesis is refuted.

- **The Ming woodblock print reads 子.** The print is 新鋟希夷陳先生紫微斗数全書, 南陽堂, National Archives of Japan, 内閣文庫 子060-0001, 冊1, IIIF frame 79, left page. It reads 「月德星從子上起子順数至流年太歲上是也」, which is exactly the Wikisource transcription. A second, independent review session re-read the same image and confirmed 子.
- **The code is faithful to that witness.** `backend/src/time/thienDuc.js` implements this page-verified reading.
- **No annual variant is established.** One modern web text starts from 巳, but it names no edition and its year operand is ambiguous. It is recorded as a possible, unverified variant.
- **The natal star is a different layer.** The engine's natal Nguyệt Đức (`tuviRules.mjs`) starts from Tị and counts on the birth-year branch.

**No formula change.** No owner decision is needed to keep the current behaviour. Serving another school for annual Nguyệt Đức would need the owner to name that school and its source, under a separate, named profile.

**Limits.**
- The page was read by an AI model from the archive's IIIF image, not by an expert palaeographer.
- Source authentication and rights stay UNRESOLVED.
- No image is copied into the repository; `VERIFICATION.json` carries the exact IIIF locators.

| File | Role |
| --- | --- |
| `VERIFICATION.json` | `b3.source-verification/1`: witnesses, locators, transcription, rule distinction and decision |
| `validate-m4-annual-nguyet-duc.mjs` | Shape and consistency checks of the record |
| `validate-m4-annual-nguyet-duc.test.mjs` | The validator on the record plus negative cases |

Runtime regression: `backend/test/nguyetDucSourceVerification.test.mjs` derives the 12-branch tables from this record's transcription.
