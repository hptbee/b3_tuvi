# Conflict reassessment (Source Reproducibility V2, Agent F)

Data: [CONFLICT_REASSESSMENT.json](CONFLICT_REASSESSMENT.json). Questions: [HUMAN_ADJUDICATION_QUESTIONS.json](HUMAN_ADJUDICATION_QUESTIONS.json).

**Boundary.** Nothing here is human-verified. Every Ming (W1) reading is a single-model AI transcription. A text match is not authenticity or corroboration, and `SOURCE_VERIFIED` is not used. R10 is not settled, and no disagreement becomes a runtime decision. No frozen file was edited, and no T1 text is reproduced.

## Results

| Item | Assessment | Ready for a human |
| --- | --- | --- |
| CR-01 R10 (TD-08, TD-09, TA-07, TA-08) | OPEN. Both positions hold at their own unit. TA-07's cited W2:74 does not support it, and no in-repo locator states 太陰 = moon verbatim (QA:am:3 only implies it). TD-08 has a clause-scope question at W2:164. | yes: HWF-01, 02, 03 |
| CR-02 陷 vs 閑宮 | OPEN. The 全書 evidence supports 閑 as an adverse, not-strong category. It does not establish 閑 = 陷 (IZ3:158 and the shared outcomes point that way), and it does not support the W2 list as the referent of verse 閑宮 for other stars. | yes: HWF-04, 05, 06 |
| CR-03 SC-04, SC-05 | Both confirmed. Each correction misses occurrences, listed below. | yes: HWF-07, 08 |
| CR-04 SR-C-03, SR-C-08 | Both Qing governing rows are scratch-only (WS2:82; WS1:843). If the scratch is lost, only Ming AI rows remain. | yes: HWF-09 |
| CR-05 B4D03, B4D08, B10D18, 庚 | All OPEN. The 全書 poles survive scratch loss. The T1 poles do not. | yes: HWF-10 to 13 |
| CR-06 parallel rows | A dependency table for the T1/WS1 rows that Agents B, C and D are checking. | — |

## New observations

1. **The 閑 list against W2's own grade rows.** None of the 15 list cells is graded 陷. Six are 得地, three 和平 and three ungraded. The other three contradict the list: 入廟 for 貪狼 辰 (W2:277) and 七殺 辰 (W2:352), and 旺地 for 紫微 亥 (W2:132). Wave 2 had recorded only 七殺 辰.
2. **The list against the Ming chart (AI).** The chart has 平和 for 7 of the 15 cells and 落陷 for none. A naive hypergeometric test gives about P≈0.0006 for this much 平和. That figure is researcher inference over AI-read cells.
3. **A Ming gloss that departs from the list.** The Ming 骨髓賦註解 (G:104, f49L c5, AI) places 武曲閑宮 at 巳亥, not at the list's 申. The Qing verse at WS1:590 has no gloss. T1 is inconsistent: its verse line L2311 reads Tý, Hợi, while only its gloss lines L2312 and L2318 read Tỵ, Hợi (t1-batch-1 row 5, which needs a human reader).
4. **Shared outcomes.** 閑宮 and 陷地 carry the same consequence for 武曲 (巧藝) and for 貪狼 (屠人).
5. **閑宮 for stars outside the list.** The verses use 閑宮 for 天同, 廉貞, 擎羊, 火鈴 and 忌星. IZ3:158 calls 擎羊 at 卯酉 閑宮, and W2:455 grades those cells 陷.
6. **SC-04 misses two places.**
   - MAJOR_STAR_COMPARISON_MATRIX.md:849 has the same wrong page.
   - The note that T1 has no female clause cites p.136 only, but the section runs from L5116 to L5137, across pp.136–137. A keyword-only scan of those lines found no such clause.
7. **SC-05 misses six places.** The same "W1-K L10" locator appears four times in EXAMPLE_PROPOSALS.json, once in example-builder.mjs:103 and once in reachability-algebra.mjs:10.
8. **The Qing 庚 list survives scratch loss.** The Qing 戌 化凶 list (天同庚) is in the repository at IZ3:237.

## Evidence receipt

**Rules followed.** No git commands were run. Files were written only to this directory and to `<scratch>/sv2/F/`. No network access was used. In round 1, Agents B, C and D's outputs were not read; round 2 is described below. A directory listing showed `t1-batch-2/`, and one grep line from it appeared incidentally; it was not used.

**Commands run (Git Bash; Python run with `-I`):**

- `sha256sum` over the inputs below and over the scratch files `w2src/ws1/紫微斗數全書_卷一.txt`, `_卷三.txt` and `dl/ws2.txt`.
- `sed -n` and `awk` reads of W2, IZ3, the W1 transcriptions, the QA excerpts and scratch WS1 (lines 305–308, 340–343, 588–592, 841–845) and WS2 (lines 74–84).
- `<scratch>/sv2/F/kw.py` is a regex search with context, run over W2, IZ3, W1 and QA.
- `<scratch>/sv2/F/chart.py` parses the K chart (K:187–201) and maps the 閑 list onto it.
- A hypergeometric computation was run with Python's `math.comb`.
- JSON fields were extracted from the matrix, the audit, the dossiers, the dispositions and the V1 inventory.
- The page-marker lines (`=====PAGE 136/137=====`) of `<scratch>/sv2/t1/tb_pypdf_regenerated.txt` were checked with `grep`.
- On T1 L2307–2314 and L5116–5137, only keyword presence was tested. No T1 text was copied.

**Inputs (sha256):**

| File | sha256 |
| --- | --- |
| source-reproducibility-v2/CONTRACT.md | 6fff0f5ef924d50a3e38e82d7983bb1c53d31066c7f26d56c35efb8be35f8467 |
| source-reproducibility-v1/R10_REEXAMINATION.json | e6d3cf55d7d3f8f115178a3ebdbeb040e559c1d97ca87de08c12ffea56302033 |
| source-reproducibility-v1/SOURCE_CORRECTIONS.json | d3f65f79f765c42006cdfdefb268ddc3b3a96909c0200bddcfddb1431589fb00 |
| source-reproducibility-v1/SOURCE_REVIEW_BLOCKERS.json | 9686f80ea8515c3e920e7b398a9d8a433a63f9396b9c6228505135a71cd73d70 |
| source-reproducibility-v1/HUMAN_VERIFICATION_REQUESTS.json | 7480fa01e7010c2a84fbb4e1255e5f492630554b79f2664b8f88894b741202e1 |
| source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json | 72a795a9478a345675af0901d350977224e25b50024e101c1b37414baa37b5f7 |
| source-reproducibility-v1/EDITION_LOCATOR_COMPARISONS.json | 4112ed01d2fdff120f65e4e2844c3d6d774add465a08223627d4e4ec3c9cbc33 |
| knowledge-wave-3-1/integration/CROSS_DOMAIN_RECONCILIATION.md | e892235dec82e5ffea2bf4344d615c832409b542775fa71cc8c10c6bbc025a67 |
| knowledge-wave-3-1/integration/HUMAN_REVIEW_QUEUE.md | 0496f2a49aa2d2185451d916f768b932e2d4d98bfd0cc5e34e498410f8898948 |
| knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json | 538df7abb4058f441efb2058f3d5a0c679c3c96fc2fb2291720babc7b827319c |
| knowledge-wave-3-1/source-review/SOURCE_REVIEW_DOSSIERS.json | 5fc0fd517bf3bbbca7739681965762b6fed579f0a9779efe3d0be0ff2cfe739b |
| knowledge-wave-3-1/source-review/EXAMPLE_PROPOSALS.json | 3d3a2b31985d43bd92b171d39cd3c6058a30d66962ac53440fe27b421b225557 |
| knowledge-wave-3-1/source-conflicts/CONFLICT_DOSSIER.json | 2d119f9635dcb1501cb4603159730b684cd5f3e169c735bf29d4271120531869 |
| knowledge-wave-3-1/source-conflicts/CONFLICT_DOSSIER.md | a622207c55e20c7ad36b07258f732eb45d6d64ea316b9210eebd17b3b622be27 |
| knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json | ab09e187796990ca0c5c3a12ab51ac1cfdd0aa20361dbea41bd76638188f1bee |
| knowledge-wave-3-1/major-stars/HUMAN_REVIEW_REQUESTS.md | 4623cf9112d7a0741b3e4481bb48a99c535e9e2bd8680eeedd298ff1ae2c3e96 |
| knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.json | 4212d5df49abe26b5afd3b3a64890f62b5f08c6add88eaa91ccbcb0be867d094 |
| knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json | e2732d56241176e51bafcfb7bdedb422c1ccb7178d3fe91a6ae142eb6169e225 |
| knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.md | f9af3e7b06f394442186ac5168b20ebb8fee135001b728091045eda3ddb5d83e |
| juan2-palace/foundational-single-star-packet/derived-juan2.txt (W2) | b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7 |
| juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt (IZ3) | bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b |
| knowledge-first-batch-10/qa-am-excerpt.txt | d1ff5b49e6eb8730c2f4a5d52485ca05e0b6c1674b47ef3e59cfc738abf94efb |
| knowledge-first-batch-10/qa-duong-excerpt.txt | f296cf3d4f1d0258b93fd173d4c303b33809157b5d4cf3a8a1bc31b07f65ddf2 |
| knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt | 91ac7fe5ba50de134586d0d417b2ea2882c57ef5789cb89490414b70f5fdd5a6 |
| knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt | d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c |
| knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt | 3e08bbca5139543d4c7c9a0f41b4fd45b460e72947fc76bfe3670ccb9041d988 |
| knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt | 5de1f92f894955a62680ccd6622f89ce5de7c881e8fb5250541a088542d486da |
| knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt | 5d76db4cf5f4bd57b6dcb47d9dcdbbe94c35691d7af7c70c07e5e75841b26198 |
| knowledge-wave-2/w1-transcriptions/w1_juan5b_J.txt | 977254af62570984acae0a38ef3078d650956e452b4d575a4700dc78f5f01a47 |
| knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt | c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a |
| fortune/modern-minor/review-context.txt | 084984efdc46adbc115fc35707f80d1dfd28d114ac26645f3c8dd561f1b1cf09 |
| evidence-integration/dispositions.json (LF-normalized) | 28b3bf2a21607220c246bd488b7fdb1824e9357c99c55321887b1dd02b172cf2 |
| backend/src/data/meanings/legacy-stars.v1.json (read only, LF-normalized) | 2cdcd9f61d4bcfa9b3ac53bd817fa37f7e5a50796f181409a38c3f2798a651be |
| scratch w2src/ws1/紫微斗數全書_卷一.txt (WS1) | 9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a |
| scratch w2src/ws1/紫微斗數全書_卷三.txt (WS3) | ed327a68253a89a6e8b2962932a16f75546826ffcdd2e9e4ac419ad0f389b03b |
| scratch dl/ws2.txt (WS2) | 1e255c6ae99e6f89ae124ab342554ef1347fc8e68fb8908cba7290d1a38cbb72 |

**Hash scope.** Two inputs, dispositions.json and legacy-stars.v1.json, are stored with CRLF line endings in the Windows working tree (core.autocrlf=true). For those two files the sha256 above is over the LF-normalized content, which equals the committed git blob, and reproduces from git and on Linux. The working-tree CRLF bytes hash differently (6dd9b1b7… and 31585f16…). All other inputs contain no CR, so their hashes are over the file bytes as stored.

All three scratch hashes match the values in V1. The T1 text layer was used only through the CONTRACT CP0 pin (`7f1b3195…`).

**Outputs:** `CONFLICT_REASSESSMENT.json`, `HUMAN_ADJUDICATION_QUESTIONS.json` and `README.md` in this directory. Scratch helpers `kw.py` and `chart.py` are in `<scratch>/sv2/F/`.

## Round 2 (Lead instructions after Agent D, reviewers R1 and R2)

No adjudication outcome changed; every item stays OPEN.

- **Agent D** (`wikisource-revisions/`, commit 00b025f; README.md sha256 `61a364db8e90cdc351a50e5ee03887cc1c8b0da482e707ad3dadf21d4444ebbf`, REVISION_EVIDENCE.json sha256 `6c260d503222fa850dd8a79b108a0c2bc1fab920f1b094e71bc001b44eae1646`). Revisions 7913704 (卷一) and 1963110 (卷二) match their MediaWiki sha1, are byte-identical to the scratch copies and are current. All 18 WS1 rows are EXACT, including WS1:590. So WS2:80/82 and WS1:843 now rest on pinned, re-fetchable revisions. They are **still not committed in the repository**. CR-04 location strings, ifScratchLost and remainingUncertainty were updated. HWF-09 now asks only the bounded-excerpt question, because HWSR-01 is done. The CR-05 ifScratchLost texts for WQC and WS2:80 were updated to match.
- **T1 rows.** The Lead reports that all 72 rows are EXACT against the hash-pinned text layer and that row 54 is on p.137. The CR-02, CR-03, CR-05 and CR-06 dependencies are marked PASSED. For row 5 only, `t1-batch-1/README.md` (sha256 `97c07a552ad6695856cea89a9ee4a691e96f49bb67e19290447876db39776a12`) and `T1_BATCH_1_VERIFICATION.json` (sha256 `b650eb5fb787235f131917631589d5b924b60e08a740942c73ca94c4e2247f9f`) were read.
- **R2 MAJOR 2.** The T1 verse line L2311 reads Tý, Hợi, and only the gloss L2312/L2318 reads Tỵ, Hợi. The "coincides with (d)" claim is now qualified in CR-02, NO-03, HWF-06 and observation 3.
- **R2 MAJOR 4.** The hashes for the two CRLF files are now LF-normalized; see Hash scope.
- **R2 MINOR 7.** The WS2 hash abbreviation now reads `1e255c6a…a38cbb72`. All abbreviated hashes in the JSON now keep at least 7 trailing characters.
- **R1 minor 4.** I1 now says "No 全書 witness read glosses 閑 as 陷", noting the T1 gloss. The README now says "does not establish 閑 = 陷".
- **R1 NIT.** Reading K:103's leading 戌為閑宮 as 天相's entry is now labelled an inference from W2:58 (CR-02 sharedFacts, NO-06).
- The script used was `<scratch>/sv2/F/patch.py`, followed by two small in-place string replacements. Both JSON files were re-validated with `json.load`.
