# Interpretation method audit

## 1. What exists

| Layer | Artifact | State |
| --- | --- | --- |
| Claim model | `docs/tuvi/KNOWLEDGE_CLAIM_MODEL.md`, `docs/knowledge/provenance-contract.json` | in force |
| Approved claims | `docs/knowledge/interpretation-claims.json` (14) | all approved for interpretation, **release withheld**, `expertVerified: false`; pinned by research CI |
| Interpretation decisions | `docs/knowledge/interpretation-decisions/` (16 files) | unchanged |
| School variants | `docs/tuvi/TU_VI_SCHOOL_VARIANTS.md`, `docs/knowledge/schools.json` | vn-tam-hop-default plus documented variants |
| Host / cohost reading | Batch 7 status contract; Batch 30 cell maturity ("never filled by a cohost mention") | in force |

No claim, decision or binding changes in this audit.

## 2. Method gaps found

| ID | Gap | Evidence | Classification |
| --- | --- | --- | --- |
| FKA-MET-001 | Runtime formation positions use labels without source definitions ("Hội tụ", "Toàn cục"). Others differ from the source relation (Giáp vs hội hợp; hội chiếu vs thủ). | FORMATION_AUDIT: combo_14, 17, 21, 49, 56, 62 and others | STANDARDIZE_NOW: vocabulary published in TERMINOLOGY_STANDARD §3; mapping is CODEX_HANDOFF H-03 |
| FKA-MET-002 | Host / cohost / assistant exception for Cơ–Lương with Tả–Hữu | B5D11 | ACCESS_OR_RIGHTS_BLOCKED |
| FKA-MET-003 | 14 claims release-withheld pending expert verification | interpretation-claims.json | EXPERT_VERIFICATION_REQUIRED (HQ-05) |
| FKA-MET-004 | Historical claims about health, marriage, wealth and fate must not read as facts | approved wording already carries the disclaimer | STANDARDIZE_NOW: rule S2 in KNOWLEDGE_STANDARDIZATION |

## 3. Kinds of mismatch between runtime formulas and sources

Across the 33 formations located in this audit, the runtime formula departs from the source in these recurring ways. Each is a question for Codex and a human reviewer, not a correction.

| Kind | Formations (see each finding in FORMATION_AUDIT §2) |
| --- | --- |
| Palace condition missing or different | combo_13 (sources: Tứ Mộ or Mão; runtime: none), combo_20 (V1 Dần / T1 Mùi), combo_29 (runtime adds Thân), combo_39 (source: four branches; runtime: Ngọ) |
| Relation widened or changed | combo_13 and combo_14 (đồng cung → also hội chiếu), combo_17 (thủ → hội chiếu), combo_49 (hội hợp → Giáp) |
| Required star not in the source, or a different adverse set | combo_15 (Hóa Lộc mandatory), combo_37 (Hóa Khoa), combo_50 (Hóa Kỵ, Kình Đà), combo_44 (Kình + Hỏa vs Kình, Đà, Kỵ, Kiếp) |
| Source exclusion or qualifier not modelled | combo_16 (Kỵ, Kình), combo_20 and combo_40 ("vô sát"), combo_56 (Hóa Lộc; Cự/Cơ) |
| Scope differs | combo_21 (hạn → also Mệnh), combo_23 (Mệnh vô chính diệu not required), combo_56 (Tài Bạch not attested), combo_02 (brightness not required) |
| Structurally impossible or redundant condition | combo_62 (catalogue "đồng cung" at Tỵ/Hợi; the executable formula already uses the opposite palace), combo_04 (redundant three-star condition), combo_56 (catalogue text could read as both Hao in one palace; the executable formula is disabled) |
| Name not attested, or attested only for a different formation | combo_17, combo_20, combo_31, combo_35, combo_40, combo_42, combo_43, combo_52, combo_60 |

A formation can fall under several kinds.

## 4. Reading rules confirmed by this audit

1. A cohost line (X同 under host Y) describes Y's entry. It is never X's own entry in that palace (MAJOR_STAR_AUDIT §2).
2. A phú's gloss is the author's reading. A T1 gloss is evidence about the T1 profile, not about the Quanshu.
3. An epithet is resolved only by a gloss in the same source or an identified glossary (TERMINOLOGY_STANDARD §1).
4. Structural impossibility is a reason to flag a passage, never to emend it.
