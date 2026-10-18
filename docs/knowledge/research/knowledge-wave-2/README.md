# Knowledge research wave 2

Continues [full-knowledge-audit](../full-knowledge-audit/KNOWLEDGE_AUDIT_REPORT.md) (PR #83). Baseline `origin/main` `dee49e0fba1503d39c5bf2c3975b65a0253df2bc`.

Baseline verified at start (`dee49e0`; later `main` changes are listed in GAP_CLOSURE_DELTA.json → postBaselineMainChanges):
- 185 canonical records;
- 165/168 contextual cells;
- 63 formations;
- 94 registered gaps;
- 20 open dispositions;
- 14 approved claims, all withheld.

This is research and documentation only. No application code, runtime data, catalog, formula, registry, validator, workflow, record file, index, disposition or claim is changed. The one file outside the packet besides the docs indexes is `scripts/research/frozen-research-manifest.json`, where the packet's file hashes are appended with the documented append-only freeze tool (disclosed in VALIDATION.md).

## Checkpoint 1 — classical Chinese formations

| File | Content |
| --- | --- |
| [CLASSICAL_FORMATION_SOURCE_MAP.md](CLASSICAL_FORMATION_SOURCE_MAP.md) | witnesses, the W1 Ming-print chapter map by frame and leaf, the sections read, blind-read collation, W1/Qing variants |
| [FORMATION_EVIDENCE_DELTA.json](FORMATION_EVIDENCE_DELTA.json) | all 63 formations: historical names, governing passages with locators, source conditions, runtime comparison, W1 check, contradictions, delta from PR #83 and Sprint 9, blockers |
| [FORMATION_REASSESSMENT.md](FORMATION_REASSESSMENT.md) | readable summary, including the six formations PR #83 could not locate |
| [FORMATION_FORMULA_DISCREPANCIES.md](FORMATION_FORMULA_DISCREPANCIES.md) | source-to-formula discrepancy list for Codex (observations only) |
| [w1-transcriptions/](w1-transcriptions/) | AI transcriptions of the W1 sections read (not human-verified) |

## Checkpoint 2 — supporting-star foundation

| File | Content |
| --- | --- |
| [SUPPORTING_STAR_INVENTORY.md](SUPPORTING_STAR_INVENTORY.md) / [.json](SUPPORTING_STAR_INVENTORY.json) | 52 star records: runtime placement (83 named non-major stars placed by the engine; 86 runtime entries including Tuần/Triệt markers and the Trường Sinh ring), source aliases and hidden identities, classifications, brightness entries, rules, gaps |
| [SUPPORTING_STAR_COVERAGE_CONTRACT.md](SUPPORTING_STAR_COVERAGE_CONTRACT.md) | research-only proposal: star × relation × context unit, coverage levels, alias and cohost rules, a denominator that keeps the 168 metric separate |
| [SUPPORTING_STAR_DOSSIERS.md](SUPPORTING_STAR_DOSSIERS.md) | six S1 dossiers (Kình/Đà, Lộc Tồn, Thiên Mã, Không/Kiếp, Hỏa/Linh, Xương/Khúc) with about 190 conditional rules |
| [OPERAND_TERMINOLOGY_COLLATION.md](OPERAND_TERMINOLOGY_COLLATION.md) / [.json](OPERAND_TERMINOLOGY_COLLATION.json) | 12 ambiguous operand terms collated per source and clause; B4D05 and B4D06 stay open |
| [CODEX_ENGINEERING_HANDOFF.md](CODEX_ENGINEERING_HANDOFF.md) | H-F (formations) and H-S (supporting stars) items |

## Checkpoint 3 — brightness, Tứ Hóa, temporal, method

| File | Content |
| --- | --- |
| [BRIGHTNESS_SOURCE_MATRIX.md](BRIGHTNESS_SOURCE_MATRIX.md) / [.json](BRIGHTNESS_SOURCE_MATRIX.json) | per-star × 12-branch brightness per witness (Ming chart and verse tables, Qing chart and tables, W2, T1, V1, H1, runtime); B4D03/B4D08/B10D18 observations; no default table |
| [TU_HOA_RESEARCH.md](TU_HOA_RESEARCH.md) / [TU_HOA_STEM_TABLE.json](TU_HOA_STEM_TABLE.json) | year-stem Tứ Hóa per witness (Ming 訣, Qing 訣, T1, iztro/runtime), interpretation rules, school separation |
| [TEMPORAL_INTERPRETATION_RESEARCH.md](TEMPORAL_INTERPRETATION_RESEARCH.md) | đại/tiểu hạn, lưu niên, lưu tinh, 斗君: calculation vs interpretation, layer labels |
| [INTERPRETATION_METHOD_COMPARISON.md](INTERPRETATION_METHOD_COMPARISON.md) | explicit method statements per source and a comparison table |
| w1-transcriptions/w1_juan5a_I.txt, w1_juan5b_J.txt, w1_juan3_K.txt | new Ming-print AI transcriptions (卷五 frames 29–45R; 卷三 placement rules and charts) |

## Checkpoint 4 — gap delta, readiness, maturity

| File | Content |
| --- | --- |
| [GAP_CLOSURE_DELTA.json](GAP_CLOSURE_DELTA.json) | delta assessment of all 94 PR #83 gaps (audit labels only), 14 substantive corrections to PR #83 (16 entries, 2 of them confirmations), post-baseline changes from batch 37 and PRs #85/#86 |
| [SOURCE_REVIEW_READINESS.md](SOURCE_REVIEW_READINESS.md) | 16 candidates scored against the ten-criterion entry standard; 0 eligible; prepared review inputs for the top six |
| [HUMAN_REVIEW_QUEUE_DELTA.md](HUMAN_REVIEW_QUEUE_DELTA.md) | HW-01…11 and changes to PR #83's queue |
| [FINAL_KNOWLEDGE_MATURITY.md](FINAL_KNOWLEDGE_MATURITY.md) + [maturity-counts.mjs](maturity-counts.mjs) | maturity by dimension, with reproducible counts |
| [CODEX_ENGINEERING_HANDOFF.md](CODEX_ENGINEERING_HANDOFF.md) | H-F, H-S, H-B/H-T/H-TM and H-C items (H-C1: the packet validator required by research CI) |
| [VALIDATION.md](VALIDATION.md) | checks and independent critiques per checkpoint |

**Base note.** This branch is based on `81ac167` (tree = `cb499ce`). Checkpoints 1–3 were briefly pushed to `main` by an editor sync and reverted there on the owner's instruction (H-C3).
