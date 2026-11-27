# Workstream A10 — Anti 1 `post_release_correction` Handoff (`75` Baseline Units)

> **Canonical Package:** [`wave24-editorial-75-baseline-remediation.v1.json`](wave24-editorial-75-baseline-remediation.v1.json)
> **Pinned `packageSha256`:** `391b1d99cb73ebdcced88f2e50a85ccfbfe9e284a08b39e4fd9427cd118dbe1d`
> **Governance Lock:** `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false` | `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false` | `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false` | `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false`.

---

## 1. Non-Conflicting Revision & QA ID Reservation Policy

- **Committed revisions on `main`:** `REVISIONS-1..31` (see `docs/knowledge/releases/v3-interpretation-units/revisions/`).
- **Reserved Wave 15 candidate:** `REVISIONS-32` stays reserved exclusively for `M3:menh:that_sat:19`.
- **Staged Wave 23 (`#991`) target:** `REVISIONS-33` paired with `V3-QA-11..26` for the `16` separate non-baseline defects (`0` overlap with these `75` units).
- **Wave 24 policy (strictly non-conflicting):** Anti 2 Wave 24 **does NOT reserve any `REVISIONS-*` file numbers or `V3-QA-*` finding IDs**. Upon landing, **Anti 1** assigns canonical `V3-QA-*` IDs strictly after `V3-QA-26` and canonical `REVISIONS-*` file numbers strictly after `REVISIONS-33`, then recomputes `editorialVersion` and `contentDigest` via `recordOf(...)` with the assigned `findingId` (leaving `publicContent`, `candidatePublicContentSha256`, `candidateEditorialSha256`, `sentenceMap` field hashes, and `sourceRevision` unchanged).

---

## 2. Five-Point Anti 1 Landing Procedure

1. **Handoff Point 1 — Land Wave 23 (`REVISIONS-33` / `V3-QA-11..26`) First (or Independently):**
   All `75` Wave 24 units have **`0` overlap** with `#991`'s `16` units. Anti 1 may land Wave 24 cohort-by-cohort (`COHORT_A1..COHORT_A5`) or in a unified wave after `REVISIONS-33`.
2. **Handoff Point 2 — Create `b3.v3-qa-finding/1` Reports (`defect_confirmed`):**
   Because all `75/75` units hold `approved` ledger decisions on their `predecessorContentDigest` and are currently `released` in [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json), every unit requires a fresh independent `b3.v3-qa-finding/1` report bound to `predecessorContentDigest` and registered in [`v3Revisions.js`](../../../../backend/src/knowledge/v3Release/v3Revisions.js) under `RECORDED_V3_QA_FINDINGS`.
3. **Handoff Point 3 — Register `REVISIONS-*` After `REVISIONS-33` (Zero Definition Mutation):**
   Apply `stagedCandidate.editorial` and `stagedCandidate.sentenceMap` (with the Anti 1-assigned `findingId`). `sourceRevision`, `servedUnder`, and `conditionVi` remain invariant on all `75` units; `ownerDecisionPrerequisite` is `none` for all `75` units.
4. **Handoff Point 4 — Fresh `b3-release-policy/3` AI Editorial Reviews:**
   Run authorized `default`-tier Gemini reviewers (`gemini-4-carbon-high` and `gemini-4-hydrogen-high` per [`OD-REV-DEFAULT-AGY-01`](../../../planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md)) on each newly computed `contentDigest`, sync `ai-ledger.json`, and run `node backend/scripts/buildV3Release.mjs --write`.
5. **Handoff Point 5 — Shrink `v3TrineDisclosureBaseline.json` (`75 -> 0`):**
   As each cohort lands and passes `b3-release-policy/3` publication, remove its remediated `unitId`s from [`v3TrineDisclosureBaseline.json`](../../../../backend/test/fixtures/v3TrineDisclosureBaseline.json) (and lower `BASELINE_CEILING` in [`v3TrineDisclosure.test.mjs`](../../../../backend/test/v3TrineDisclosure.test.mjs) accordingly) so the baseline strictly shrinks to `0`.

---

## 3. Cohort-Grouped Handoff Index (`5` Cohorts × `15` Units = `75`)

Full machine-readable predecessor digests, `candidateEditorialSha256`, `candidatePublicContentSha256`, `candidateContentSha256Preview`, and `servedUnderDecisions` for every unit are indexed under `workstreamA10HandoffIndex.cohorts` in [`wave24-editorial-75-baseline-remediation.v1.json`](wave24-editorial-75-baseline-remediation.v1.json):

| Cohort | Workstream | Units (`15` each) | Dual-Disclosure (`A07`) | Units with `servedUnder` Declarations |
| :--- | :---: | :--- | :---: | :--- |
| `COHORT_A1` | A02 | `P2:thai_duong:phuc_duc:1`, `P2:thai_duong:thien_di:1`, `P2:tu_vi:dien_trach:1`, `P2:tu_vi:huynh_de:1`, `P2:tu_vi:no_boc:1`, `P2:tu_vi:phu_mau:1`, `P2:tu_vi:phu_the:1`, `P2:tu_vi:phuc_duc:1`, `P2:tu_vi:quan_loc:2`, `P2:tu_vi:tai_bach:2`, `P2:tu_vi:tat_ach:1`, `P2:tu_vi:thien_di:1`, `P2:tu_vi:thien_di:2`, `P2:vu_khuc:phu_mau:1`, `P2:vu_khuc:tu_tuc:1` | `0` | `P2:thai_duong:phuc_duc:1` (`MDC-D3/1#L-10`, `MDC-P2SETS/1#P2-HAO`) |
| `COHORT_A2` | A03 | `P2:thien_co:dien_trach:1`, `P2:thien_co:phu_the:1`, `P2:thien_co:phuc_duc:1`, `P2:thien_co:tai_bach:1`, `P2:thien_co:tai_bach:2`, `P2:thien_co:thien_di:1`, `P2:thien_phu:dien_trach:1`, `P2:thien_phu:huynh_de:1`, `P2:thien_phu:no_boc:1`, `P2:thien_phu:no_boc:2`, `P2:thien_phu:phu_mau:1`, `P2:thien_phu:phuc_duc:1`, `P2:thien_phu:tai_bach:2`, `P2:thien_phu:tat_ach:1`, `P2:thien_phu:tu_tuc:1` | `0` | `P2:thien_phu:phuc_duc:1` (`MDC-D3/1#L-10`, `MDC-P2SETS/1#P2-HAO`) |
| `COHORT_A3` | A04 | `P2:thien_dong:dien_trach:1`, `P2:thien_dong:phuc_duc:1`, `P2:thien_dong:phuc_duc:2`, `P2:thien_dong:tai_bach:1`, `P2:thien_dong:tai_bach:2`, `P2:thien_dong:thien_di:1`, `P2:thien_tuong:dien_trach:1`, `P2:thien_tuong:no_boc:1`, `P2:thien_tuong:phu_mau:1`, `P2:thien_tuong:phu_the:1`, `P2:thien_tuong:phuc_duc:1`, `P2:thien_tuong:tai_bach:2`, `P2:thien_tuong:tai_bach:3`, `P2:thien_tuong:tat_ach:1`, `P2:thien_tuong:thien_di:1` | `1` (`tat_ach:1`) | `P2:thien_dong:dien_trach:1` (`MDC-D3/1#L-10`, `MDC-P2SETS/1#P2-KONG`), `P2:thien_tuong:tai_bach:2,3` (`MDC-D3/1#L-10`, `MDC-P2SETS/1#P2-HAO`) |
| `COHORT_A4` | A05 | `P2:cu_mon:phu_the:1`, `P2:cu_mon:phuc_duc:1`, `P2:cu_mon:tai_bach:1`, `P2:cu_mon:tai_bach:2`, `P2:cu_mon:tai_bach:3`, `P2:cu_mon:tat_ach:1`, `P2:cu_mon:thien_di:1`, `P2:cu_mon:tu_tuc:1`, `P2:that_sat:huynh_de:1`, `P2:that_sat:no_boc:1`, `P2:that_sat:phu_mau:1`, `P2:that_sat:phu_the:1`, `P2:that_sat:quan_loc:2`, `P2:that_sat:tat_ach:1`, `P2:that_sat:thien_di:5` | `5` (`cu_mon:{phu_the,thien_di}:1`, `that_sat:{huynh_de,phu_the,tat_ach}:1`) | `P2:cu_mon:tat_ach:1` (`MDC-D3/1#L-10`) |
| `COHORT_A5` | A06 | `P2:liem_trinh:dien_trach:1`, `P2:liem_trinh:dien_trach:2`, `P2:liem_trinh:phu_mau:1`, `P2:liem_trinh:phu_the:1`, `P2:liem_trinh:tu_tuc:1`, `P2:pha_quan:dien_trach:1`, `P2:pha_quan:phu_mau:1`, `P2:pha_quan:phuc_duc:1`, `P2:pha_quan:quan_loc:4`, `P2:pha_quan:tat_ach:1`, `P2:thai_am:phuc_duc:1`, `P2:thien_luong:dien_trach:1`, `P2:thien_luong:phu_the:1`, `P2:thien_luong:thien_di:1`, `P2:thien_luong:tu_tuc:1` | `4` (`liem_trinh:phu_the:1`, `pha_quan:{phu_mau,tat_ach}:1`, `thien_luong:thien_di:1`) | `P2:pha_quan:dien_trach:1` (`MDC-D3/1#L-10`, `MDC-P2SETS/1#P2-HAO`) |
