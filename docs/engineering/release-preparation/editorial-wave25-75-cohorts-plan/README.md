# Anti 1 Wave 25 (Lane 2 — Workstream B: B01–B10) — 75 Historical Trine-Disclosure Baseline Cohorts Audit & `REVISIONS-34..38` Allocation Plan

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AWAITING_AUTHORIZED_GEMINI_4_CARBON_HIGH_REVIEW`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `editorialReviewStatus: "AWAITING_AUTHORIZED_GEMINI_4_CARBON_HIGH_REVIEW"`
> - `registeredInV3Release: false` | `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0` | `newlyReleasedCount: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false`
> - Zero mutations to `backend/src/**`, `docs/knowledge/releases/**`, `backend/test/fixtures/v3TrineDisclosureBaseline.json` (all `75` entries preserved), `backend/test/v3TrineDisclosure.test.mjs`, `docs/planning/**`, or `.b3/**`.

---

## 1. Deliverables & Canonical Digest

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`revisions34-38-allocation-plan.v1.json`](revisions34-38-allocation-plan.v1.json) | Per-cohort allocation manifest for all `75` historical baseline units across `COHORT_A1..COHORT_A5` (`REVISIONS-34..38` / `V3-QA-27..101`), predecessor digests, `REVISIONS-1..33` collision audit, B01–B08 independent verification receipts, and `91` staged vs `0` newly released reconciliation | `5bd9596f4ea72bf019f93558b612e93f4c23718323f1f401e535572ba3924c56` |
| [`README.md`](README.md) | B01–B10 findings, 5-cohort independent verification matrix, `REVISIONS-34..38` / `V3-QA-27..101` allocation plan, and `91` staged vs `0` newly released reconciliation | Pins `5bd9596f...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier validating LF-only endings, path hygiene, markdown links, `packageSha256`, `proofReceiptSha256`, 21-key governance locks, `0` ID collisions across `REVISIONS-1..33` and `V3-QA-01..26`, `0` overlap with Workstream A's `16` units, live `readV3Inputs()` / `v3-release.v1.json` digests, exact `recordOf()` recomputation with `V3-QA-27..101`, `v3TrineDisclosureBaseline.json` preservation (`75`), and `75 -> 0` isolated simulation | Deterministic check |
| [`anti1Wave25Baseline75Cohorts.test.mjs`](../../../../backend/test/anti1Wave25Baseline75Cohorts.test.mjs) | Focused `node --test` regression suite asserting B01–B10 invariants, non-colliding `REVISIONS-34..38` / `V3-QA-27..101` allocation, `0` overlap with `#991`, `4` `J2-604` `addedSourceRefs` cases, and `INERT`/`WITHHELD` locks | Focused test |

---

## 2. Workstream B01 — Consumption of PR `#998` & Upstream Reconciliation

Consumed PR `#998` ([`editorial-wave24-75-baseline-remediation/`](../editorial-wave24-75-baseline-remediation/README.md)) on `origin/main` (`ef398e6382d982b92acfb20c4f3b52db01718263`):

- **Canonical `#998` `packageSha256`:** `befa50a7c000d1bace487838874439dc6e76a2444604b78fdcf0bbff36eed2a7` (verified via `verify.mjs --check`).
- **Focused `#998` test suite reconciliation:** The Wave 25 prompt alias `anti2Wave24Editorial75Baseline.test.mjs` does not exist on `origin/main`; the actual committed `#998` test file is [`anti2Wave24Editorial75Remediation.test.mjs`](../../../../backend/test/anti2Wave24Editorial75Remediation.test.mjs) (`2/2` subtests passing).
- **Distinct baseline & Workstream A disjointness:** `75` distinct baseline units (`65` `TRINE_ONLY` + `10` `BOTH_OPPOSITE_AND_TRINE`), matching [`v3TrineDisclosureBaseline.json`](../../../../backend/test/fixtures/v3TrineDisclosureBaseline.json) (`sha256: 95775bcf05833bba31a6623eb82e267200cfc018040e3da36796a011d92e486a`) and having **`0` overlap** with Workstream A's `16` units from [`wave23-trine-disclosure-remediation.v1.json`](../editorial-wave23-trine-disclosure-remediation/wave23-trine-disclosure-remediation.v1.json) (`packageSha256: d20a3a4677023bcb9187ca34de88b5554174685982102b73ae73de8114c376f7`).
- **Predecessor revision lineage:** `60` units start at `currentRevision = 0` (`nextRevision = 1`), and `15` units start at `currentRevision = 1` (`nextRevision = 2`) with prior revisions committed in `REVISIONS-7`, `REVISIONS-10`, `REVISIONS-13`, `REVISIONS-14`, `REVISIONS-15`, `REVISIONS-16`, and `REVISIONS-25`.
- **`4` `J2-604` `addedSourceRefs` cases verified:** `P2:vu_khuc:tu_tuc:1` (`COHORT_A1`), `P2:thien_phu:tu_tuc:1` (`COHORT_A2`), `P2:liem_trinh:tu_tuc:1` (`COHORT_A5`), and `P2:thien_luong:tu_tuc:1` (`COHORT_A5`), all stemming from `REVISIONS-25.json` (`OD-REL-HD-01` / `MDC-P2SETS/1#P2-J2-604`), cumulatively preserved in `stagedRevisionPreview.preservedAddedSourceRefs` and cited in `sentenceMap` for `relationNoticeVi`.

---

## 3. Workstreams B02–B08 — Independent 5-Cohort Verification Matrix

All `75/75` units were audited independently against [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (`sha256: ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421`), `readV3Inputs()`, `ai-ledger.json`, and `#998`:

| Cohort | B-WS | Allocated Revision & QA IDs | Star Families (`15` Units Each) | Real Omissions / False Positives | AST Subset & Scope | `J2-604` `addedSourceRefs` | Editorial / Rights / Rule G |
| :--- | :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| `COHORT_A1` | B02 | `REVISIONS-34.json` / `V3-QA-27..41` | `tu_vi` (`11`), `vu_khuc` (`2`), `thai_duong` (`2`) | `15` real (`15` trine-only, `0` dual) / `0` FP | `15/15` exact AST adverse subset; `0` `tam_phuong_tu_chinh` | `1` (`P2:vu_khuc:tu_tuc:1`) | `15/15` PASS (`0` rights leaks, `<= 0` Rule G) |
| `COHORT_A2` | B03 | `REVISIONS-35.json` / `V3-QA-42..56` | `thien_phu` (`9`), `thien_co` (`6`) | `15` real (`15` trine-only, `0` dual) / `0` FP | `15/15` exact AST adverse subset; `0` `tam_phuong_tu_chinh` | `1` (`P2:thien_phu:tu_tuc:1`) | `15/15` PASS (`0` rights leaks, `<= 0` Rule G) |
| `COHORT_A3` | B04 | `REVISIONS-36.json` / `V3-QA-57..71` | `thien_tuong` (`9`), `thien_dong` (`6`) | `15` real (`14` trine-only, `1` dual) / `0` FP | `15/15` exact AST adverse subset; `0` `tam_phuong_tu_chinh` | `0` | `15/15` PASS (`0` rights leaks, `<= 0` Rule G) |
| `COHORT_A4` | B05 | `REVISIONS-37.json` / `V3-QA-72..86` | `cu_mon` (`8`), `that_sat` (`7`) | `15` real (`10` trine-only, `5` dual) / `0` FP | `15/15` exact AST adverse subset; `0` `tam_phuong_tu_chinh` | `0` | `15/15` PASS (`0` rights leaks, `<= 0` Rule G) |
| `COHORT_A5` | B06 | `REVISIONS-38.json` / `V3-QA-87..101` | `liem_trinh` (`5`), `pha_quan` (`5`), `thien_luong` (`4`), `thai_am` (`1`) | `15` real (`11` trine-only, `4` dual) / `0` FP | `15/15` exact AST adverse subset; `0` `tam_phuong_tu_chinh` | `2` (`P2:liem_trinh:tu_tuc:1`, `P2:thien_luong:tu_tuc:1`) | `15/15` PASS (`0` rights leaks, `<= 0` Rule G) |
| **Total** | **B02–B08** | **`REVISIONS-34..38` / `V3-QA-27..101`** | **All `13` major-star families in baseline** | **`75` real (`65` trine-only, `10` dual) / `0` FP** | **`75/75` exact AST & citable `sentenceMap`** | **`4/4` preserved** | **`75/75` PASS (`100%` released & approved predecessors)** |

---

## 4. Workstreams B07, B09–B10 — ID Collision Audit & `91` Staged vs `0` Newly Released Reconciliation

1. **ID Collision Audit (`0` collisions):**
   - Committed revision files on `origin/main`: `REVISIONS-1.json` .. `REVISIONS-31.json` (`31` files in `docs/knowledge/releases/v3-interpretation-units/revisions/`).
   - Committed QA & pre-publication IDs in [`v3Revisions.js`](../../../../backend/src/knowledge/v3Release/v3Revisions.js): `V3-QA-01..07`, `V3-QA-09`, `V3-QA-10` (plus skipped historical `V3-QA-08` and `V3-CORR-01..04`).
   - Reserved Wave 15 slot: `REVISIONS-32` exclusively for `M3:menh:that_sat:19`.
   - Staged Workstream A (Wave 23 `#991`) slot: `REVISIONS-33` paired with `V3-QA-11..26` for the `16` non-baseline PR `#968` defects (`0` overlap with these `75` units).
   - **Allocated Workstream B slots (strictly post-`REVISIONS-33`, `INERT` / `WITHHELD`):** `REVISIONS-34..38` paired with `V3-QA-27..101` (`15` units per cohort).
2. **`91` Staged vs `0` Newly Released Reconciliation:**
   - **Staged Total (`91`):** `16` Workstream A (`REVISIONS-33` / `V3-QA-11..26`) + `75` Workstream B (`REVISIONS-34..38` / `V3-QA-27..101`), `0` overlap.
   - **Newly Released (`0`):** Neither `REVISIONS-33` nor `REVISIONS-34..38` is committed or published on `HEAD`. Every unit carries `status: "INERT"`, `publication: "WITHHELD"`, and `editorialReviewStatus: "AWAITING_AUTHORIZED_GEMINI_4_CARBON_HIGH_REVIEW"` until independent `b3.v3-qa-finding/1` reports, `REVISIONS-34..38` registration, fresh `b3-release-policy/3` editorial reviews (`gemini-4-carbon-high` + `gemini-4-hydrogen-high` per [`OD-REV-DEFAULT-AGY-01`](../../../planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md)), `ai-ledger.json` sync, and `buildV3Release.mjs --write` complete.
   - **Baseline Fixture Preservation:** [`v3TrineDisclosureBaseline.json`](../../../../backend/test/fixtures/v3TrineDisclosureBaseline.json) retains all `75` entries untouched until governed publication of each cohort.

---

## 5. Verification Commands

```bash
node docs/engineering/release-preparation/editorial-wave25-75-cohorts-plan/verify.mjs --check
node --test backend/test/anti1Wave25Baseline75Cohorts.test.mjs backend/test/anti2Wave24Editorial75Remediation.test.mjs
node scripts/check-doc-links.mjs
```
