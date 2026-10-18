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

## Checkpoint 2 — supporting stars

### Checks run

| Check | Result |
| --- | --- |
| Quoted excerpts in SUPPORTING_STAR_INVENTORY.json / OPERAND_TERMINOLOGY_COLLATION.json | 345 objects. 331 verified by script; the rest checked by hand (simplified/traditional gaps in the fold table). One real error, a WS3:594 quote given as 重逢 instead of 重返, was corrected. |
| W1 line locators | the inventory and collation had been written against the transcription files before their 5-line headers were added. 52 references were shifted by +5, and the 41 locators carrying excerpts were then re-verified against the stored files (all match). One column-style reference was corrected to line 75. |
| CJK quotations in SUPPORTING_STAR_DOSSIERS.md | 456 runs checked by script; 29 unmatched runs were labels or script variants, all checked by hand |
| Runtime claims | confirmed by the independent critic and by hand: 83 engine-placed non-major stars; `starStatus.json` contents; Kình = Lộc + 1; Hóa Kỵ H in all 12 palaces; Khôi/Việt (Canh) and Lưu Hà differences from T1 |
| Research CI validator (base-anchored) and doc-link check | both PASSED at the Checkpoint 2 commit (0 problems, 0 policy changes) |

### Independent critique and handling

| # | Finding | Handling |
| --- | --- | --- |
| MAJOR-1 | "Không–Kiếp never opposite" is false: they are opposite on Dần–Thân (Mão/Dậu hours) | Corrected; re-derived (Kiếp = 11 + h, Không = 11 − h) |
| MAJOR-2 | Lộc + Mã and Đà + Mã same-palace branches ignored stem/branch parity | Corrected: Lộc + Mã only at Dần/Thân; Đà + Mã only at Tỵ/Hợi. Notes T4 and T11 qualified. |
| MAJOR-3 | W1 line numbers in the inventory/collation 5 lower than the stored files | Shifted and re-verified (above) |
| MAJOR-4 | Contract and handoff gave 刑囚夾印 a single referent | Both now record two incompatible same-print glosses, one record per clause |
| MAJOR-5 | 天空 = 地空 stated as settled | Hedged everywhere as "possibly", with its AI-only basis |
| MINOR-6 | H-S5 "matches no witness" too broad | Narrowed: Lộc all-M and Mã Hợi = H do match sources |
| MINOR-7/8 | "Copy error" stated as fact; "WS3 omits 子" false | Hedged as probable; corrected (子 is under 地) |
| MINOR-9 | Misquotations (更/吏, [酉?]/酉) | Corrected, and the dossier header no longer claims every quote passed the script |
| MINOR-10–14 | Inventory 天祿 gloss, columns, V1 page, contract denominator, AI flag | Fixed: denominator fixed before counting; ABSENT counted, NOT_APPLICABLE excluded |
| NIT-15/16 | Overstated independence; Tả/Hữu month geometry | Fixed; derived month-9/11 note added |

B4D05 and B4D06 remain STILL_UNRESOLVED. No index, schema or runtime file changed.

## Checkpoint 3 — brightness, Tứ Hóa, temporal, method

### New Ming-print transcriptions

The provenance note sits at the **end** of each file, so the line numbers cited in the CP3 documents match.

| File | sha256 |
| --- | --- |
| w1_juan5a_I.txt | `5d76db4cf5f4bd57b6dcb47d9dcdbbe94c35691d7af7c70c07e5e75841b26198` |
| w1_juan5b_J.txt | `977254af62570984acae0a38ef3078d650956e452b4d575a4700dc78f5f01a47` |
| w1_juan3_K.txt | `91ac7fe5ba50de134586d0d417b2ea2882c57ef5789cb89490414b70f5fdd5a6` |

### Checks

| Check | Result |
| --- | --- |
| Quotations in the four CP3 documents | Script plus hand checks. Three compressed quotations in the method draft were corrected to source wording (立命會在強宮…, 擎羊陀羅七殺…, 財官二宮有吉星拱照…). Two temporal attributions were fixed (traditional-character form of the 大限 rule; 挨次/挟火). Chart quotations from Wikisource 卷二 are column-wise readings of a vertical-text grid and were checked by eye. |
| Coordinator image checks | 冊1 frame 89 R (廟旺 chart cells 未/申 and row labels) and frame 76 L (四化訣, 庚 and 壬 rows): consistent with the transcription. These are AI readings, not human verification. |
| Runtime claims | `starStatus.json` = T1 §3 for all 14 major stars (critic), and 天機/天梁 by the coordinator; `tuHoaMap.json` = iztro default = T1 except 辛 |
| Research CI validator and doc-link check | PASSED at the Checkpoint 3 commit |

### Independent critique and handling

| # | Finding | Handling |
| --- | --- | --- |
| BLOCKER 1 | Wikisource 卷二 rev 1963110, already in the source set, holds the Qing 四化訣, 祿權科忌圖 and 廟旺 chart, but they were not used | Added as the Qing column (WS2/WQC) in the Tứ Hóa and brightness matrices. The 庚/壬 findings were restated: 庚 武同相 is Ming-only; 壬 天府化科 is the 全書 reading in both Ming and Qing, and 左輔 occurs only in T1/iztro/runtime. WS2's labelled chart confirmed the Ming ring assignment cell by cell. The dispute observations were restated with WQC. |
| MAJOR 2 | B4D08 overclaimed "same grade word" | Now "same polarity", with label differences and silent layers listed |
| MINOR 3–7 | 火/鈴 triads; runtime summary; WS3 locators in the method doc; missing hashes; AI re-reads counted as corroboration | Fixed; hashes above; same-model re-reads are now described as consistent re-reads, not independent confirmations |
| NIT 8–10 | Non-repo paths; quote fidelity (W2:552, 兇, 挨次/挟火); count rules | Fixed; the comparison rule for ?, / and 閑 is stated and the pair counts recomputed |

All dispositions remain open. No default brightness table is chosen. Tam Hợp, Tứ Hóa/Phi Tinh and Trung Châu are not merged.

## Checkpoint 4 — gap delta, readiness, maturity

### Checks

| Check | Result |
| --- | --- |
| Documentation link check (`node scripts/check-doc-links.mjs`) | PASSED (623 markdown files) |
| Research CI (`RESEARCH_CI_BASE=$(git rev-parse 81ac167) node scripts/research/validate-research.mjs`) | **FAIL, 1 problem:** `Research packet lacks validator: docs/knowledge/research/knowledge-wave-2`. Since PR #85, a new packet that contains JSON or MJS needs a root `validate*.mjs` and `*.test.mjs`. This wave may not implement validators, so the check is handed to Codex (CODEX_ENGINEERING_HANDOFF H-C1). CI was not weakened. |
| Frozen manifest (`node scripts/research/freeze-research.mjs`) | Before: `--check` reported `wouldAdd: 35, changedExisting: 0`. The tool was run once in this commit and appended the packet's hashes to `scripts/research/frozen-research-manifest.json`. No existing entry, code or policy was changed. Disclosed here and in H-C2. |
| `maturity-counts.mjs` | Runs from the repository root. Its output matches every scripted figure in FINAL_KNOWLEDGE_MATURITY.md. Figures marked † come from the file cited in the same row. |
| Scope (`git diff 81ac167 --stat`) | Only files in this packet, `docs/README.md`, `docs/planning/ROADMAP_KNOWLEDGE_RESEARCH.md` and the frozen manifest |
| `git diff --check` | clean |

### Independent critique and handling

| # | Finding | Handling |
| --- | --- | --- |
| M1 | 火貴格 was described as Ming-only, but WS1:665 has it | Removed from the HW-03 Ming-only list and the ROADMAP example list. HQ-09 now gives the 火貴格 locator in both WS1 and W1, and records that the combo_29 reading is unresolved (WS1:43 刑遇貪狼). |
| M2 | FKA-MAJ-002/003 were labelled RESOLVED_BY_SOURCE_EVIDENCE because batch 37 filled the cells, which breaks the packet's own rule | Both are back to HUMAN_VERIFICATION_REQUIRED, with a coverageNote that attributes the batch-37 cells to that track. FINAL §G now reads RESOLVED 1, HUMAN 17. |
| M3 | Handoff items repeated or contradicted PR #86 (null ruleIds, the combo_04 and combo_56/62 items, the combo_24 equivalence) | H-F2 and H-F4 were rewritten to state what PR #86 already did and to keep only what is new from wave 2. FKA-FOR-PAGE and FKA-SUP-003 were updated to match. |
| M4 | H-C2 claimed the freeze was already applied | H-C2 now describes the freeze as the mechanical step in this commit, and says it does not make CI pass without H-C1 |
| MINOR 1 | Wrong Sprint 9 revision IDs | Corrected. Batch 1 read revs 7913704/1963110/2268626; Sprint 9 used 全覽 oldid 850734. |
| MINOR 2 | The 29,922-character count included headers, notes and blind read B | The script now reports both figures. 23,420 distinct transcribed characters is the headline figure; the all-content figure is labelled as such. |
| MINOR 3 | "16 corrections" included two confirmations | Now "14 substantive corrections (16 entries, 2 of them confirmations)" |
| MINOR 4 | FINAL §E said "not attested in any witness" | Now "any 全書 witness". T1's start age from the Cục is noted. |
| MINOR 5 | `evidencePacket` cited the reverted `c18e4ce` | Now 80fbd84 / 6584135 / a7f33b7 |
| MINOR 6 | "60 with a Chinese governing passage" counted 4 related-pattern cases | The strict figure is 56, and 60 is qualified, in FINAL §D and docs/README.md |
| MINOR 7 | Readiness scored MET where the Ming side is an AI reading | Criteria 2, 4 and 10 are now PARTLY for the 壬, 庚 and đại hạn candidates. The totals are 0/5/2/3, 0/4/3/3 and 0/4/5/1. |
| MINOR 8 | Copy-paste "卷之四 not read" text on B4D07/B5D11 | Replaced with "none; disposition unchanged" |
| MINOR 9 | H-S5 and H-B2 disagreed on the Xương/Khúc hãm cells | H-S5 now matches H-B2 and `starStatus.json` |
| NITs | The scope, gap IDs, quotes, script output, batch-37 attribution, readiness labels, Tứ Hóa readings, brightness locators, frame counts, hashes, star geometry and AI-status checks were confirmed | No change needed |

### Repository incident

Checkpoints 1–3 reached `main` through an editor sync while this branch tracked `origin/main`. On the owner's instruction they were removed with the normal revert commit `81ac167`, whose tree equals `cb499ce`. The branch was rebuilt on `81ac167` without an upstream (H-C3). No history was rewritten on `main`.

All dispositions, the 14 approved internal claims, the 168-cell index and the runtime formation catalog are unchanged. No W1 reading is human-verified.
