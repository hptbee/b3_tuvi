# Full knowledge audit — report

Baseline: `origin/main` `5c4000b`. Branch: `claude/full-knowledge-audit-standardization`. Four checkpoints:
- CP1: inventory;
- CP2: standardization;
- CP3: evidence;
- CP4: handoff.

This is research and documentation only. No application code, runtime data, validator, workflow, approved claim, decision, disposition, record file, index or source registry changed. Backend files were read, never written.

## 1. Domain audit

| Domain | Baseline | After this audit | Main remaining gap | Next owner |
| --- | --- | --- | --- | --- |
| Major stars × palaces | 165/168 contextual, 3 locator-only, 41 compared | **unchanged counts.** The 3 locator-only cells have no own entry in W2 or in the W1 print (AI read, frames 11, 13, 22–23, pending human confirmation), nor in V1 (dependent). T1 separate-profile entries were located. | W1 readings are AI-only; 41/168 cells cross-compared | human (HQ-01, HQ-03) |
| Supporting stars | no records | scoped: sources located, structural facts documented, terminology hazards listed | no coverage contract | Claude (R3), after an index-policy decision |
| Formations | 24 located, 39 PASSAGE_NOT_LOCATED | **33 of 39 located** (23 not dependent-only, 10 with a defining passage only in V1). 6 searched without result. All 24 earlier locators page-resolved. | all 33 have runtime differences for review, 16 also have open name, identity or source-condition questions; 6 need the Quanshu formation chapters | Codex (H-02), human (HQ-09/10), Claude (R1) |
| Interpretation method | claim model in force; 14 claims withheld | relation vocabulary standardized; runtime mismatch kinds catalogued | expert verification of claims | human (HQ-05), Codex (H-03) |
| Temporal | modern profile AI_ACCEPTED, classical insufficient | assessed; T1 hạn timing rule located (p.254) | lưu tứ hóa / lưu tinh have no evidence | Claude (R5), human (HQ-02) |
| Disputes | 20 open | **20 open, unchanged**. 4 gain observations (B4D03, B4D06, B4D08, B10D18). B4D08's Hàm Số brightness table is identical to T1 §3.6, which is consistent with a relay of T1. | identified print pages; human reading | human |
| Sources and editions | 14 sources, 5 editions | roles standardized; T1 hash re-confirmed; W1/V1 registration restated as review-only | juan 1/3 absent; V1 year unknown | Codex (H-01), human (HQ-06/07) |
| Terminology | not standardized | standard published (epithets with T1 glosses, branches, relations, 24 same-palace pairs) | runtime label mapping | Codex (H-03) |

## 2. Evidence gained

1. **Formations.**
   - 33 previously unlocated formations now have located passages, with locators in the hash-matched T1 edition, in V1 or in W2. This came from searching the full texts rather than extracted spans.
   - Key sources were T1 §19 Phân Cục (p.229–233), T1 Phú Giải pages, and V1's numbered phú (p.152–162) and Cách Cục list (p.141–143).
   - W2 gives the Quanshu definition of 石中隱玉格.
2. **Formation conflicts and identity problems** that were invisible before:
   - Tham Hỏa: Tứ Mộ (T1) vs Mão (V1).
   - Phong Lưu Thái Trượng: two V1 readings, one structurally impossible.
   - Several runtime names are attested only for different formations: Lưỡng Trùng Hoa Cái, not Thiên Mã; Tài Ấn Giáp Lộc, not Giao Trì; "chiết sí", not "chiết xỉ".
3. **Locator-only cells.** No own entry exists in W2 or in the W1 print (AI read, with exact frames; human confirmation pending). V1, a dependent translation, also has none. On the available witnesses the Quanshu profile cannot reach 168/168, but Quanshu chapters outside juan 2 and other editions were not checked.
4. **Brightness.** H1's tables for Thiên Cơ and Thiên Lương are identical to T1 §3, which is consistent with H1 relaying T1. This suggests B4D08 is effectively Quanshu vs the T1 profile.
5. **Structure.** The 24 same-palace pairs, the Kình–Đà = Lộc Tồn equivalence and the Song Hao opposition expose:
   - one catalogue-text option that can never apply (combo_62; the executable formula already avoids it);
   - one redundant three-star condition (combo_04);
   - one structurally impossible T1 gloss (p.88);
   - one impossible V1 gloss (no.98).
6. **W1 財帛** has new order and wording variants against W2.

## 3. Standardization

- [TERMINOLOGY_STANDARD.md](TERMINOLOGY_STANDARD.md): canonical names, epithets with source glosses, branch spellings, relation vocabulary and derived structural facts.
- [KNOWLEDGE_STANDARDIZATION.md](KNOWLEDGE_STANDARDIZATION.md): six evidence levels; coverage vs semantics vs prediction; formation, cell, dispute and quotation rules; historical claims treated as text, not fact.
- [SOURCE_AND_EDITION_AUDIT.md](SOURCE_AND_EDITION_AUDIT.md): witness roles and independence.

## 4. Engineering handoff

There are nine items in [CODEX_ENGINEERING_HANDOFF.md](CODEX_ENGINEERING_HANDOFF.md). The highest value are:
- H-02: integrate the formation evidence supplement through review;
- H-04: confirm the structural checks against the engine;
- H-03: map runtime labels;
- H-01: W1/V1 edition records, with separate authorization.

H-07 discloses that this packet appended its own file hashes to the frozen research manifest using the documented tool.

## 5. Maturity

| Dimension | Major stars | Formations (63) | Supporting stars | Temporal |
| --- | --- | --- | --- | --- |
| **Document coverage** (located, attributed passage) | 165/168 (3 with no own entry in W1/W2) | 57/63 with a located passage (24 decided + 33 here). Of these, 47 are not dependent-only and 10 have a defining passage only in V1. | none recorded | modern profile documented; classical insufficient |
| **Semantic completeness** (conditions collated across witnesses; identity settled) | 41/168 compared; 20 flagged | low: 10 CONFLICT/UNRESOLVED decisions; all 33 newly located entries differ from the runtime in some condition, 16 with open name or identity questions; 0 expert-verified | none | partial (modern only) |
| **Prediction validity** | not measured | not measured | not measured | not measured |

No B3 artifact measures prediction validity, and none should be read as doing so. Source completeness cannot be claimed (SOURCE_AND_EDITION_AUDIT §4).

## 6. Files

| File | Purpose |
| --- | --- |
| [COMPLETE_DOMAIN_INVENTORY.md](COMPLETE_DOMAIN_INVENTORY.md) | measured baseline |
| [KNOWLEDGE_GAP_REGISTER.json](KNOWLEDGE_GAP_REGISTER.json) | 94 gaps with classification, owner and status |
| [SOURCE_AND_EDITION_AUDIT.md](SOURCE_AND_EDITION_AUDIT.md) | witnesses and editions |
| [TERMINOLOGY_STANDARD.md](TERMINOLOGY_STANDARD.md) | vocabulary |
| [MAJOR_STAR_AUDIT.md](MAJOR_STAR_AUDIT.md) | 14 × 12 |
| [SUPPORTING_STAR_AUDIT.md](SUPPORTING_STAR_AUDIT.md) | supporting stars |
| [FORMATION_AUDIT.md](FORMATION_AUDIT.md) + [formation-evidence-supplement.json](formation-evidence-supplement.json) | formations |
| [INTERPRETATION_METHOD_AUDIT.md](INTERPRETATION_METHOD_AUDIT.md) | method |
| [TEMPORAL_KNOWLEDGE_AUDIT.md](TEMPORAL_KNOWLEDGE_AUDIT.md) | temporal |
| [DISPUTE_RESOLUTION_AUDIT.md](DISPUTE_RESOLUTION_AUDIT.md) | 20 dispositions |
| [KNOWLEDGE_STANDARDIZATION.md](KNOWLEDGE_STANDARDIZATION.md) | rules |
| [EVIDENCE_COMPLETION_LOG.md](EVIDENCE_COMPLETION_LOG.md) | what was read and done |
| [HUMAN_EXPERT_REVIEW_QUEUE.md](HUMAN_EXPERT_REVIEW_QUEUE.md) | human tasks |
| [CODEX_ENGINEERING_HANDOFF.md](CODEX_ENGINEERING_HANDOFF.md) | engineering proposals |
| [NEXT_RESEARCH_PRIORITIES.md](NEXT_RESEARCH_PRIORITIES.md) | research plan |
| [VALIDATION.md](VALIDATION.md) | checks run and independent review |
