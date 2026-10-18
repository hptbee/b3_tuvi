# Complete domain inventory

Baseline: `origin/main` at `5c4000b` (PR #82 merged). Everything below was measured read-only from the repository. Backend files were read but not changed.

Coverage means that a documented, located record exists. It does not mean the historical text is semantically settled, and it never means a prediction is valid.

## 1. Knowledge stores

| Store | Path | Measured content |
| --- | --- | --- |
| Canonical record index | `docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json` | 31 record files; 185 records (178 star × palace, 7 non-cell); 168 indexed cells |
| Latest disposition carry-forward | `docs/knowledge/research/evidence-integration/dispositions.json` (sequence 37) | 20 open dispositions, all `resolutionClaim: false` |
| Formation research | `docs/knowledge/combination-research.json` | 63 entries (table in §4) |
| Formation decisions | `docs/knowledge/decisions/*.json` | 24 sprint-9 decisions |
| Interpretation claims | `docs/knowledge/interpretation-claims.json` + `interpretation-decisions/` (16 files) | 14 claims: all `approvedForInterpretation: true`, `releasePermission: withheld`, `expertVerified: false` |
| Pilot claims | `docs/knowledge/pilotClaims.json` | 10 formation pilot claims |
| Source registry | `docs/knowledge/sources.json` | 14 sources, 5 editions |
| Passages | `docs/knowledge/passages/` | 23 passage span files |
| Temporal research | `docs/knowledge/research/fortune/` | 5 modern packets + 4 classical decisions (§6) |
| Runtime formation data (read-only) | `backend/src/data/combinations.json` | 63 formations with `formula_text`, required stars, positions, palaces |
| Runtime star status (read-only) | `backend/src/data/starStatus.json` | 22 stars |

## 2. Major stars × palaces (14 × 12)

| Measure | Value |
| --- | ---: |
| Indexed cells | 168 |
| Contextual cells | 165 |
| Locator-only cells | 3 |
| Compared cells (including disputed) | 41 |
| Cells with conflicting research status | 7 |
| Cells with contradiction flags | 20 |
| Palaces with contextual records | 12 / 12 |

Per-star coverage is 12/12 except **tham_lang 11/12** (missing Tật Ách) and **that_sat 10/12** (missing Tài Bạch and Điền Trạch). Per-palace coverage is 14/14 except Tài Bạch, Tật Ách and Điền Trạch at 13/14.

### The three locator-only cells

| Cell | W2 iztro juan 2 | W1 Ming print, NAJ 子060-0001 (AI read) | V1 Vũ Tài Lục | T1 Tân Biên (separate profile) |
| --- | --- | --- | --- | --- |
| Thất Sát × Tài Bạch | no own entry; 七殺同 cohost only (lines 639, 642) | no own entry, 冊2 frame 11 | no entry, p.80–81 section | own entry p.193 §12.13 |
| Thất Sát × Điền Trạch | no own entry | no own entry, 冊2 frames 22–23 | no entry, p.88–89 section | own entry p.152–153 §7.13 |
| Tham Lang × Tật Ách | no own entry; 貪狼同 cohost only (668, 670) | no own entry, 冊2 frame 13 | no entry, p.90 section | own entry p.183–184 §11.2.7 |

Neither W2 nor the W1 print has these entries (W1 by AI read, pending human confirmation). V1, a downstream translation, also lacks them, but it is not a confirming witness. Quanshu chapters outside juan 2 and other editions were not checked. The coverage contract allows only a profile own entry to fill a cell, and forbids filling from a cohost mention. These cells therefore stay `LOCATOR_ONLY`. See [EVIDENCE_COMPLETION_LOG.md](EVIDENCE_COMPLETION_LOG.md#locator-only-cells).

## 3. Supporting stars

| Item | State |
| --- | --- |
| Research records for supporting-star palace entries | **none** (the index covers the 14 major stars only) |
| Source text available | W2 juan 2 has an entry in every palace section for 文昌, 文曲, 左輔, 右弼, 祿存, 擎羊, 陀羅, 火星, 鈴星, 魁鉞 and 斗君. V1 has the matching Vietnamese sections. |
| Runtime star status (read-only) | 22 stars: 14 major, Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn and the four Hóa. No entry for Kình, Đà, Hỏa, Linh, Tả, Hữu, Khôi, Việt, Không or Kiếp. |
| Supporting-star terms in disputes | B4D05 (吉星/四殺/空/耗), B4D06 (劫殺/地劫/空亡/地空) |

## 4. Formations (63)

| combination-research status | Count |
| --- | ---: |
| SOURCE_LOCATED / AI_CROSS_REVIEWED / AI_ACCEPTED | 14 |
| SOURCE_LOCATED / CROSS_REVIEW_RECORDED / CONFLICT | 9 |
| SOURCE_LOCATED / CROSS_REVIEW_RECORDED / UNRESOLVED | 1 |
| SOURCE_INACCESSIBLE / NOT_REVIEWED / PASSAGE_NOT_LOCATED | **39** |

All 63 are `expertVerified: false`. Every located entry carries the limitation "Passage hash is not a PDF page check".

The 39 unlocated entries were searched only in the extracted T1 Phú Giải spans (`readableCorpus: "docs/knowledge span files from tan-bien-retypeset-277-cover-1956"`). Every other book was recorded as "full text is not in the workspace".

**This was the largest actionable gap at baseline.** Three texts can now be read in full:
- the full T1 PDF, whose SHA-256 `941b1045…` equals the registry `contentSha256` of `tan-bien-retypeset-277-cover-1956`;
- the full V1 PDF (`38ca2325…`, registered in the PR #81 manifest as PROVISIONAL);
- W2.

Results are in [FORMATION_AUDIT.md](FORMATION_AUDIT.md).

## 5. Interpretation method

| Item | State |
| --- | --- |
| Claim model | `docs/tuvi/KNOWLEDGE_CLAIM_MODEL.md`, `docs/knowledge/provenance-contract.json` |
| Approved claims | 14, all release-withheld; 13 bound to W2, 1 to T1 |
| Method disputes | B5D11 (host/cohost/assistant exception), B5D14 (conditional scope), B8D15–B8D17 (reciprocal scope) |
| School variants | `docs/tuvi/TU_VI_SCHOOL_VARIANTS.md`, `docs/knowledge/schools.json` |
| Relation vocabulary | Not standardized. Runtime formulas use labels such as "Hội tụ" and "Toàn cục" that have no source definition. |

## 6. Temporal knowledge

| Packet | Decision | Public |
| --- | --- | --- |
| `fortune/juan2-limit-review.json` (classical đại/tiểu hạn) | INSUFFICIENT_FOR_FORMULA | no |
| `fortune/juan2-annual-star-review.json` (Tang Môn, Lưu Lộc, Thiên Đức) | DO_NOT_IMPLEMENT | no |
| `fortune/thien-duc-convention-decision.json` | BRANCH_PLACEMENT_ONLY, interpretation blocked | no |
| `fortune/nguyet-duc-decision.json` | BRANCH_PLACEMENT_ONLY, interpretation blocked | no |
| `fortune/modern-decadal` | AI_ACCEPTED (iztro-pinned, secondary) | no |
| `fortune/modern-decadal-stem` | AI_ACCEPTED | no |
| `fortune/modern-decadal-mutagen` | AI_ACCEPTED | no |
| `fortune/modern-minor` | AI_ACCEPTED | no |
| `fortune/modern-minor-stem` (T034) | incomplete source gate: no decision, no formula | no |

There is no research packet for lưu tứ hóa or for lưu tinh by year stem.

## 7. Disputes

There are 20 open dispositions:
- 11 STILL_UNRESOLVED;
- 3 SOURCE_VARIANT;
- 3 INTERPRETATION_DIFFERENCE;
- 3 TRANSCRIPTION_UNCERTAIN.

They are listed one per row in [DISPUTE_RESOLUTION_AUDIT.md](DISPUTE_RESOLUTION_AUDIT.md).

## 8. Sources and editions

| Witness | Registry | Role |
| --- | --- | --- |
| W2 iztro juan 2 | `ziwei-quanshu-iztro-transcription` / `iztro-juan2-2f00e2ab0c80` | binding edition for 13 claims |
| W1 NAJ Ming print | not registered (proposal B1, PR #81) | parallel wording witness; all readings AI-only |
| T1 Tân Biên | `thai-thu-lang-tan-bien` / 3 editions | separate authored profile; binding for 1 claim |
| V1 Vũ Tài Lục | source `vu-tai-luc-toan-thu` without an edition (proposal B1) | downstream Vietnamese translation; PROVISIONAL |
| V2 Đan Long | not registered | contains V1's text; Google Books preview only |
| H1 Hàm Số web excerpt | `nguyen-phat-loc-ham-so` without an edition | relays T1; no paginated print |
| Others | 8 registry sources | no readable text in the workspace |

## 9. Gap register

All detected gaps are listed in [KNOWLEDGE_GAP_REGISTER.json](KNOWLEDGE_GAP_REGISTER.json): 94 entries across 8 domains, with ID, target, evidence, locators, severity, missing evidence, dependency, classification, completion status, next action, owner and related decisions.
