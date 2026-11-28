# Workstream D (`D01–D06`) — Beyond-`91` Published `P2` Editorial Quality Audit

> **Canonical Artifact:** [`wave25-gated-and-editorial-audit.v1.json`](wave25-gated-and-editorial-audit.v1.json)
> **Pinned `packageSha256`:** `f177b21d1628333df45ee431dbe77e694e49a37a6a55bf0e87332f9798108584`
> **Fail-Closed Posture:** `INERT` / `WITHHELD` / `AI_NO_DECISION` | `claimedReleasedDelta: 0` | **Zero direct edits to `v3-release.v1.json`** (`directEditsToV3ReleaseJson: 0`).

---

## 1. D01–D03 — `#998` & `#991` `91`-Unit Disjoint Invariants & Anti 1 Readiness

- **Exact Disjoint Partition (`16 + 75 = 91`, `0` Overlap):**
  - `#991` ([`wave23-trine-disclosure-remediation.v1.json`](../editorial-wave23-trine-disclosure-remediation/wave23-trine-disclosure-remediation.v1.json), `packageSha256: d20a3a46...`): `16` staged non-baseline units (`REVISIONS-33` / `V3-QA-11..26`).
  - `#998` (merged at `e34e5137172d375b03a55554c2c7e1b194301e0c`, [`wave24-editorial-75-baseline-remediation.v1.json`](../editorial-wave24-75-baseline-remediation/wave24-editorial-75-baseline-remediation.v1.json), `packageSha256: befa50a7...`): `75` staged baseline units across `COHORT_A1..COHORT_A5` (`65` `TRINE_ONLY` + `10` `BOTH_OPPOSITE_AND_TRINE`).
  - `0` staged drafts rewritten in Wave 25 (`stagedDraftsRewrittenCount: 0`).
- **Preserved `addedSourceRefs` & Reference Index:**
  - `4` `#998` units preserve `addedSourceRefs: ["J2-604"]`: `P2:liem_trinh:tu_tuc:1`, `P2:thien_luong:tu_tuc:1`, `P2:thien_phu:tu_tuc:1`, `P2:vu_khuc:tu_tuc:1`.
  - Adverse-star subset outside `91`: `94 / 116` test `star_present` of an adverse star in `functionPalaceId` (`6` subject-adverse + `88` non-subject-adverse), all cleanly cleared by PR #968 / trine disclosure rules (`0` trine-suppression overclaims).
- **Anti 1 Review-Response Readiness:** Land `#991` (`REVISIONS-33` / `V3-QA-11..26`) first or independently, then land `#998` cohort-by-cohort (`COHORT_A1..COHORT_A5`, assigning `V3-QA-*` after `V3-QA-26` and `REVISIONS-*` after `REVISIONS-33`), followed by `W25-D-01..04` under `gemini-4-carbon-high` + `gemini-4-hydrogen-high` (`b3-release-policy/3`, `OD-REV-DEFAULT-AGY-01`).

---

## 2. D04–D06 — Audit of All `116` Published `P2:` Records Outside the `91`

Reconciled live against [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) and `readV3Inputs(V3_LIBRARY)`:
- **Total Candidates:** `248` (`237` `released`, `11` `withheld`).
- **Published Breakdown (`237`):** `207` `P2:` + `23` `M3:` + `7` `P2M3:`.
- **Outside-`91` Published `P2:` Corpus:** **`207 - 91 = 116`** records audited (`100%` inspected programmatically and semantically).
- **Check (c) High-Risk & Rule G Scan:** **`0 / 116`** Rule G (`personalPredictionHits`) hits; **`0 / 116`** unhedged definite claims of illness, death, fertility, financial certainty, or deterministic future events (sensitive units such as `P2:luu_ha:menh:1,2`, `P2:that_sat:tu_tuc:1,2`, `P2:that_sat:phuc_duc:1`, `P2:thien_dong:tat_ach:1`, `P2:thien_co:tat_ach:1`, `P2:thai_am:tat_ach:1`, `P2:vu_khuc:tat_ach:1`, `P2:giai_than:{dien_trach,tai_bach}:1`, `P2:dia_kiep:menh:2` preserve classical content per `OD-INTERP-02` with explicit source attribution and non-certainty / non-medical `cautionVi` guards).

### Actionable Findings (`4` Units; `112 / 116` Clean)

| Finding | `unitId` | Severity | Category | Observed Defect & Proposed Minimal Revision (Zero Direct `v3-release.v1.json` Edits) |
| :--- | :--- | :---: | :--- | :--- |
| `W25-D-01` | `P2:loc_ton:thien_di:1` | `HIGH` | Scope & Predicate Contradiction | `conditionVi` claims absence of 6 adverse stars across host or `tam phương tứ chính`, contradicting `condition` AST (`loc_ton` at `thien_di` only) and `exclusionVi` (opposite/trine yields `UNRESOLVED`). **Proposed `conditionVi`:** `"Lộc Tồn tọa thủ ngay tại cung Thiên Di."` |
| `W25-D-02` | `P2:da_la:quan_loc:1` | `MEDIUM` | Omitted Exclusion / `UNRESOLVED` Gate | `exclusionVi` mentions only major-star co-occupancy and omits the `12` compared minor stars whose co-presence triggers `UNRESOLVED` (`SUP_SOLO_OTHER_MINOR_PRESENT`). **Proposed `exclusionVi`:** align with sibling `SUP_SOLO` units listing all `12` compared minor stars and disclosing `UNRESOLVED`. |
| `W25-D-03` | `P2:tham_lang:phuc_duc:2` | `MEDIUM` | Empty `sentenceMap` Citations | `sentenceMap` carries `sourceIds: []` on `exclusionVi`, `cautionVi`, `relationNoticeVi`, and `sourceDisclosureVi` despite citable `sourceRefs` (`J2-PALACE-HEADING`, `J2-800`, `J2-CONTEXT`). **Proposed:** populate citable `sourceIds` without altering prose. |
| `W25-D-04` | `P2:thien_luong:no_boc:2` | `MEDIUM` | Non-Canonical `sentenceMap` Schema | `editorialDefinition.sentenceMap` is a legacy object (`{ unitId, editorialVersion, clause, clauseSha256, fields }`) using `"paragraphs[0]"` instead of the canonical `8`-entry `Array<{ field, sha256, sourceIds }>` used by `115/116` records. **Proposed:** normalize to canonical `8`-entry array citing `definition.lineage.sourceRefs`. |
