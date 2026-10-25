# R-P1-3: Migration decisions for the V3 InterpretationUnit model

**Date:** 2026-10-25. **Status:** DOMAIN RULING (AI research by Claude, claude-opus-5-5). Not the migration: Codex performs H-P1-3.

**Data:**

| File | Contents |
| --- | --- |
| [migration-rulings.json](migration-rulings.json) | Authored: scope rules, a disposition for every field of each record family, value maps, decisions M-D1…M-D16 |
| [migration-register.json](migration-register.json) | Derived by `build-migration.mjs`: one row per record, plus checks M1–M8 |

## 1. Coverage

| Family | Records | V3 scope |
| --- | ---: | --- |
| Contextual candidates (SPECS) | 242: 161 profile entries + 81 SPEC_ONLY | STAR_PLACEMENT (S1 host-only 99; S2 co-host 143) |
| Internal claims | 14 | 13 STAR_PLACEMENT (S4), 1 FORMATION (S3: Tử Phủ đồng cung) |
| Main-star records (star-library-v2) | 14 | STAR_IDENTITY (S5) |
| Supporting-star records (supporting-stars-v1) | 12 | STAR_IDENTITY (S5) |
| Formations (combination-research.json) | 63 | FORMATION (S6) |
| SPECS duplicates | 3 | none: provenance of the canonical unit (S7) |

No existing record maps to PALACE_SYNTHESIS, CHART_SYNTHESIS or TEMPORAL. None exists (audit A-15, A-44). Delayed onsets (晚年) are natal statements with `timing: PERIOD_BOUND`, never TEMPORAL units (M-D12).

## 2. Mapping decisions

The full field-by-field table is in migration-rulings.json `fieldDispositions`; the decisions are below.

| Id | Decision | Lossless | Needs the owner |
| --- | --- | --- | --- |
| M-D1 | Research `confidence`, theme `strength`/`confidence` and `evidenceScore` go to **provenance only** (researchConfidence, evidenceExplicitness). They are **never** the strength of a traditional prediction and never public. | yes | — |
| M-D2 | `governs` is a STAR_IDENTITY fact (e.g. Tử Vi governs Quan Lộc; Thiên Phủ DSP-04) and **never** a placement operand | yes | — |
| M-D3 | Claim #1 is a FORMATION. Its wording promises certainty ("chắc chắn … hưởng phúc trọn đời") and is quarantined by B3-ADJ-v1-020; it migrates WITHHELD with the quarantine | yes | — |
| M-D4 | All 155 brightness leaves (94 units) are kept (SCHOOL_RULE + SCH.BRIGHTNESS); the 17 sourceSeatGrade facts stay `approved:false`. Engine brightness is SCHOOL_SPECIFIC (14 main stars) or UNSOURCED (8 rows) | yes | D-1, D-6 |
| M-D5 | Tứ Hóa variants stay UNRESOLVED (DSP-01/02/03); none is resolved by migration | yes | D-3 |
| M-D6 | Mệnh statements are never reused elsewhere (check M1). Mệnh-derived identity sentences stay attributed STAR_IDENTITY text | yes | — |
| M-D7 | A star property is not a personal prediction (contentKind general_educational, personalized false) | yes | — |
| M-D8 | Co-host clauses are never standalone (check M2). Whether the generic opening also applies with a co-host is SCOPE-1 (R-P2-1, escalated): the encoded solo gate and its SCOPE-1 tag migrate unchanged | yes | D-8a |
| M-D9 | `publicationRestriction` becomes provenance.historicalRestriction; it restricts nothing (A-22) | yes | — |
| M-D10 | KIN_COUNT (18, all in Huynh Đệ) gives domains {KIN}, kinRole SIBLINGS. None is about children. | yes | — |
| M-D11 | CSI-v2-thien_dong-menh-28 and -29 are SEAT_GRADE statements | yes | — |
| M-D12 | DELAYED gives PERIOD_BOUND with an onsetNote; never TEMPORAL | yes | — |
| M-D13 | A formation whose decision is not located, unresolved or in conflict can never be APPLIES (dispute IDENTITY or CODING) | yes | D-2 |
| M-D14 | The 26 TREE-LIMIT nodes (10 coarsened roots) migrate as recorded; a full re-encode comes after the limit is lifted | as recorded | — |
| M-D15 | Duplicates become provenance; relations naming them stay as history | yes | — |
| M-D16 | The 13 host claims migrate as STAR_PLACEMENT units with their encoded host gate. Only claim #9 encodes a co-host precedence (B3-ADJ-v1-003 9B, the DIRECTIONAL reading of SCOPE-1); the other 12 are host-gate-only (ADD-like). Recorded as a convention, not resolved; their limitations (`direct_host_only`, `cohost_branches_preserved_not_evaluated`, …) are copied unchanged | yes | D-8a |

**Value maps:**
- `statement.domain`: 35 SPECS values, each mapped to an atomic set. A value not in the map is a migration error; check M8 passes.
- Valence, with a polarity cross-check (check M7 passes).
- Classification to research status. POLICY_RESTRICTED becomes ENCODABLE with a historical label.
- Timing and limitation codes.

## 3. Automated checks (build-migration.mjs)

| Check | Asserts | Result |
| --- | --- | --- |
| M1 | Every condition leaf targets the unit's own function palace. Exception: inside a declared zone convention (DSP-59/64/65/11, FDEF, EX-2), a target in the unit's own tam phương tứ chính is allowed | **pass** |
| M2 | Each co-host unit names all its pair stars in its condition | **pass** |
| M3 | No node reads a `governs` fact | **pass** |
| M4 | Every brightness node belongs to a migrated unit | **pass** |
| M5 | No STAR_IDENTITY record is personalized | **pass** |
| M6 | No research-confidence field maps outside provenance | **pass** |
| M7 | Valence and polarity agree on every unit | **pass** |
| M8 | Every domain value is mapped | **pass** |

M1 first flagged two units. Both are legitimate meetings in tam phương tứ chính: Thiên Phủ/Mệnh -15 (DSP-65 權祿) and Thiên Đồng/Mệnh -32 (the bare malefic list with its EX-2 zone arm). That finding corrected the classification of the bare-list rule (rule-classes C25 now also carries EX-2).

## 4. Explicit verifications the brief requires

| Requirement | How it is met |
| --- | --- |
| `governs` never means `occupies` | M-D2, check M3 |
| A Mệnh statement is not reused in another palace without source support | M-D6, check M1 |
| An ordinary star property is not treated as a personal prediction | M-D7, check M5 |
| A co-host interpretation is not treated as standalone | M-D8, check M2; the base-clause scope stays an open convention (SCOPE-1, M-D16) |
| Brightness uncertainty is preserved | M-D4, check M4; R-P1-1 SCH.BRIGHTNESS |
| Unresolved Tứ Hóa variants stay unresolved | M-D5; R-P1-1 SCH.TU_HOA |
| Research confidence is not a strength of traditional predictions | M-D1, check M6 |

## 5. Unresolved mappings (documented, not forced)

- **The KIN_COUNT kin role** is decided (SIBLINGS). Any future Tử Tức count unit must be decided per unit (CHILDREN); it is never inferred.
- **TREE-LIMIT nodes:** their full form is not reconstructible from the profile (M-D14).
- **SPEC_ONLY candidates** (81) migrate as units with research status SPEC_ONLY. They are evaluable, but their OPERAND_BLOCKED or EVIDENCE_INSUFFICIENT state stays visible.
- **The 22 UNVERIFIED_LINT relations** (R-P1-2-Q) migrate fail-closed.
- **SCOPE-1** (R-P2-1): the contextual entries (REPLACE), claim #9 (DIRECTIONAL) and the other host claims (host gate only, ADD-like) disagree. Migration keeps each as encoded and tags SCOPE-1; it does not harmonise them (D-8a).
