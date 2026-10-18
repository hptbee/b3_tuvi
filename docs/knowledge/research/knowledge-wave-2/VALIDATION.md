# Validation

## Checkpoint 1 — classical formations

### Checks run

Base `dee49e0fba1503d39c5bf2c3975b65a0253df2bc`.

| Check | Result |
| --- | --- |
| `RESEARCH_CI_BASE=<base> node scripts/research/validate-research.mjs` | PASSED: 1,704 frozen files, 185 records, 180 comparisons; new packet detected; 0 policy changes; 0 problems |
| `node scripts/check-doc-links.mjs` | PASSED |
| Chinese excerpts in FORMATION_EVIDENCE_DELTA.json found at the cited line (simplified→traditional folding) | 316 verified by script. The 11 not matched mechanically were all checked by hand: line-number prefixes inside the excerpt, ellipses across lines, or OCR spellings (T1 "Dậy" for Dậu, V1 "t hượng"). |
| W1 commentary hits (112): excerpt present verbatim in the stored transcription | verified by script (by the extracting agent); two loci re-checked by hand (冊1 frame 42 L cols 3 and 5) |
| Independent critic | every governingPassage was script-checked (281); 23 entries were checked by hand; four W1 loci were checked against the images |

### Ming-print transcriptions (`w1-transcriptions/`)

AI visual transcriptions of NAJ 內閣文庫 子060-0001 images. They are not human-verified. sha256 of each stored file:

| File | sha256 |
| --- | --- |
| w1_shisi_A.txt | `3e08bbca5139543d4c7c9a0f41b4fd45b460e72947fc76bfe3670ccb9041d988` |
| w1_shisi_B.txt | `5de1f92f894955a62680ccd6622f89ce5de7c881e8fb5250541a088542d486da` |
| w1_dingju_C.txt | `c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a` |
| w1_tongyuan_D.txt | `61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e` |
| w1_tongyuan_E.txt | `1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe` |
| w1_tongyuan_H.txt | `f9cc6f899e2f7d2d019e6deef9aae38e4671855f84bf9d6a2feb32582a1beb4b` |
| w1_gusui_F.txt | `6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7` |
| w1_gusui_G.txt | `d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c` |

Readers A and B transcribed the 一十四等訣 independently and blind. Each was instructed not to open the other's work or any other transcription of the book. Their agreement is 1,952 of 2,049 characters (95.3 %).

### Independent critique and handling

| # | Finding | Handling |
| --- | --- | --- |
| MAJOR-1 | The W1 骨髓賦註解 commentary was transcribed but not used. Entries still called the "見前批注" commentary missing (combo_18, 38, …). | A dedicated pass extracted 112 commentary hits for 57 formations, attached as `w1CommentaryEvidence`. Nine blockers are marked `NARROWED_BY_W1_AI_READING_PENDING_HUMAN_CHECK`. None is deleted. |
| MAJOR-2 | Missing variants: W1 太微賦 馬頭帶箭 vs WS1 帶劍; W1 雙祿重逢 vs WS3 重返 | Added to source map §5 and to the combo_41 and combo_17 notes |
| MAJOR-3 | combo_08: Sprint 9 had a modern Mão lead (108s.tw 225) | sprint9Lead, delta and blocker corrected |
| MAJOR-4 | The combo_53 summary re-claimed a Sprint 9 binding; the six-missing section omitted the Sprint 9 lines | Delta rephrased; a Sprint 9 line added for each of the six |
| MAJOR-5 | The W1 status said "agrees" for a character-coverage score; variant cases were mislabelled | Metric renamed `qingCharCoverage` and defined. Status vocabulary changed; 14 formations with substantive variants labelled explicitly. |
| MINOR 1–10 | 破軍 row attribution; 美/矣 with [允/尤]; combo_41 frame 72 R and 同[貪/會]; identityClass rule; observation count; T1 OCR quote; combo_39 L341; missing VALIDATION.md; 補遺 61R partly read; nits | All fixed. The identityClass rule is now stated in FORMATION_REASSESSMENT.md, and `discrepanciesTotal` is renamed `observationsTotal`. |

### Limits

- Every W1 reading is AI-only. No human paleographic check has been done.
- Only one printed witness (W1) was read. A second printed edition has not been located.
- "Located" is not "verified formula". All runtime comparisons are observations for Codex.
